import * as assert from "node:assert/strict";
import { describe, it } from "node:test";

import * as v from "valibot";

import * as client from "../../src/v0/index.ts";
import { config } from "./config.ts";
import { chainedEvent, entityDetails, network, queryEntitiesResponse } from "./v0-schemas.ts";

function assertSchema(schema: v.GenericSchema, data: unknown): void {
	const result = v.safeParse(schema, data);
	if (!result.success) {
		const issues = result.issues.slice(0, 5);
		assert.fail(issues.map((i) => `${v.getDotPath(i) ?? "."}: ${i.message}`).join("\n"));
	}
}

function toId(url: string): number {
	return Number(url.split("/").at(-1));
}

describe("0.4 api", { concurrency: 4 }, () => {
	it("query", async () => {
		const { data } = await client.queryEntities(config, { limit: 20, viewClasses: ["all"] });
		assertSchema(queryEntitiesResponse, data);
		assert.equal(data.results.length, 20);

		const places = await client.queryEntities(config, {
			centroid: true,
			limit: 20,
			show: ["geometry"],
			systemClasses: ["place"],
		});
		assertSchema(queryEntitiesResponse, places.data);
		const features = places.data.results.flatMap((result) => result.features);
		assert.ok(features.some((feature) => feature.geometry != null));
		assert.ok(features.every((feature) => !("relations" in feature)));
	});

	it("query with search filters", async () => {
		const { data: all } = await client.queryEntities(config, {
			limit: 1,
			show: ["none"],
			systemClasses: ["place"],
		});
		const feature = all.results[0]?.features[0];
		assert.ok(feature);
		const { data } = await client.queryEntities(config, {
			search: [{ entityID: [{ operator: "equal", values: [toId(feature["@id"])] }] }],
			systemClasses: ["place"],
		});
		assertSchema(queryEntitiesResponse, data);
		assert.deepEqual(
			data.results.map((result) => result.features[0]?.["@id"]),
			[feature["@id"]],
		);

		const { data: none } = await client.queryEntities(config, {
			search: [{ entityName: [{ operator: "equal", values: ["does-not-exist"] }] }],
			systemClasses: ["place"],
		});
		assertSchema(queryEntitiesResponse, none);
		assert.equal(none.results.length, 0);
	});

	it("entity details", async () => {
		const { data } = await client.queryEntities(config, {
			limit: 3,
			show: ["none"],
			viewClasses: ["place", "actor", "event"],
		});
		const ids = data.results.flatMap((r) => r.features.map((feature) => toId(feature["@id"])));
		assert.equal(ids.length, 3);
		for (const id of ids) {
			const entity = await client.getEntityDetails(config, {
				centroid: true,
				id,
				mapOverlay: true,
				placeHierarchy: true,
			});
			assertSchema(entityDetails, entity.data);
			assert.equal(entity.data.id, id);
		}
	});

	it("network", async () => {
		const { data } = await client.getNetwork(config, { excludeSystemClasses: ["type", "file"] });
		assertSchema(network, data);
		assert.ok(data.results.every((node) => node.systemClass !== "type"));

		const node = data.results.find((node) => node.relations.length > 0);
		assert.ok(node);
		const ego = await client.getEgoNetwork(config, { depth: 1, id: node.id });
		assertSchema(network, ego.data);
		assert.ok(ego.data.results.some((n) => n.id === node.id));

		const unknown = await client.getEgoNetwork(config, { id: 999999999 });
		assert.deepEqual(unknown.data, { results: [] });
	});

	it("chained events", async () => {
		const { data } = await client.queryEntities(config, {
			limit: 1,
			show: ["none"],
			systemClasses: ["move"],
		});
		const feature = data.results[0]?.features[0];
		assert.ok(feature);
		const { data: event } = await client.getChainedEvents(config, { id: toId(feature["@id"]) });
		assertSchema(chainedEvent, event);

		const error: unknown = await client
			.getChainedEvents(config, { id: 999999999 })
			.catch((e: unknown) => e);
		assert.equal((await client.getErrorDetails(error))?.status, 404);
	});

	it("errors", async () => {
		const error: unknown = await client
			.queryEntities(config, { show: ["nope" as "none"], systemClasses: ["place"] })
			.catch((e: unknown) => e);
		const details = await client.getErrorDetails(error);
		assert.equal(details?.status, 400);
		assert.equal(details.fieldErrors[0]?.field, "show");
	});
});
