import * as assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";

import { Ajv2020 } from "ajv/dist/2020.js";

import * as client from "../../src/index.ts";
import { config } from "./config.ts";

interface ObjectSchema {
	additionalProperties?: unknown;
	properties?: unknown;
}

const document = JSON.parse(
	await readFile(new URL("../../openapi/openatlas-v1.json", import.meta.url), {
		encoding: "utf-8",
	}),
) as { components: { schemas: Record<string, ObjectSchema> } };

/** Disallow undocumented fields, to find out when the document is incomplete. */
for (const schema of Object.values(document.components.schemas)) {
	if (schema.properties != null) schema.additionalProperties ??= false;
}

const ajv = new Ajv2020({ allErrors: true, strict: false, validateFormats: false });
ajv.addSchema(document, "openapi");

function assertSchema(name: string, data: unknown): void {
	const validate = ajv.getSchema(`openapi#/components/schemas/${name}`);
	assert.ok(validate, `Missing schema ${name}`);
	assert.ok(validate(data), ajv.errorsText(validate.errors));
}

describe("v1 api", { concurrency: 4 }, () => {
	it("system", async () => {
		const [info, classes, counts, properties] = await Promise.all([
			client.getSystemInfo(config),
			client.getSystemClasses(config, { locale: "de" }),
			client.getEntityCounts(config),
			client.getCrmProperties(config),
		]);
		assertSchema("SystemInfoResponse", info.data);
		assertSchema("SystemClassesResponse", classes.data);
		assertSchema("EntityCountResponse", counts.data);
		assertSchema("SystemPropertiesResponse", properties.data);
	});

	it("case studies", async (t) => {
		const { data } = await client.getCaseStudies(config);
		assertSchema("CaseStudyListResponse", data);

		const id = data.data?.[0]?.id;
		if (id == null) {
			t.skip("The instance has no case studies.");
			return;
		}
		assertSchema("CaseStudyItem", (await client.getCaseStudy(config, { id })).data);
	});

	it("agents", async () => {
		const { data } = await client.getAgents(config);
		assertSchema("AgentListResponse", data);

		const id = data.data?.[0]?.id;
		assert.ok(id != null);
		assertSchema("AgentItem", (await client.getAgent(config, { id })).data);
	});

	it("types", async () => {
		const [types, tree, treeByClass, standard] = await Promise.all([
			client.getTypes(config),
			client.getTypeTree(config),
			client.getTypeTreeByClass(config, { entityClass: "place" }),
			client.getStandardTypes(config, { entityClass: "place" }),
		]);
		assertSchema("VocabularyFlatResponse", types.data);
		assertSchema("VocabularyTreeResponse", tree.data);
		assertSchema("VocabularyTreeResponse", treeByClass.data);
		assertSchema("VocabularyStandardResponse", standard.data);

		const id = Number(Object.keys(types.data.data)[0]);
		const [type, turtle] = await Promise.all([
			client.getType(config, { id }),
			client.exportType(config, { ext: "ttl", id }),
		]);
		assertSchema("VocabularyFlatItem", type.data);
		assert.match(turtle.data, /@prefix skos:/);
	});

	it("search", async () => {
		const { data } = await client.searchEntities(config, { entityClass: "place", limit: 2 });
		assertSchema("SearchResponse", data);
		assert.equal(data.data.length, 2);
		assert.ok(data.data.every((entity) => entity.systemClass === "place"));

		const next = await client.searchEntities(config, { entityClass: "place", limit: 2, page: 2 });
		assert.notEqual(next.data.data[0]?.id, data.data[0]?.id);

		const entity = data.data[0];
		assert.ok(entity);
		const [jsonld, turtle] = await Promise.all([
			client.exportEntity(config, { ext: "json", uuid: entity.uuid }),
			client.exportEntity(config, { ext: "ttl", uuid: entity.uuid }),
		]);
		assert.doesNotThrow(() => JSON.parse(jsonld.data) as unknown);
		assert.match(turtle.data, /@prefix/);
	});

	it("files", async () => {
		const [files, overlays] = await Promise.all([
			client.getPublicFiles(config, { limit: 2 }),
			client.getOverlayFiles(config, { limit: 2 }),
		]);
		assertSchema("PublicFileOverviewResponse", files.data);
		assertSchema("PublicFileOverviewResponse", overlays.data);

		const id = files.data.data.find((file) => file.mimetype?.startsWith("image/"))?.id;
		assert.ok(id != null);
		const [image, thumbnail, entityFiles] = await Promise.all([
			client.getFileImage(config, { id }),
			client.getFileThumbnail(config, { id }),
			client.getEntityFiles(config, { id, limit: 2 }),
		]);
		assert.match(image.data.type, /^image\//);
		assert.match(thumbnail.data.type, /^image\//);
		assertSchema("PublicFileOverviewResponse", entityFiles.data);
	});

	it("errors", async () => {
		const notFound: unknown = await client
			.getType(config, { id: 999999999 })
			.catch((e: unknown) => e);
		const notFoundDetails = await client.getErrorDetails(notFound);
		assert.equal(notFoundDetails?.status, 404);
		assert.ok(notFoundDetails.message);
		assert.ok(notFoundDetails.title);

		const invalid: unknown = await client
			.searchEntities(config, { limit: 1000 })
			.catch((e: unknown) => e);
		const invalidDetails = await client.getErrorDetails(invalid);
		assert.equal(invalidDetails?.status, 422);
		assert.equal(invalidDetails.fieldErrors[0]?.field, "limit");
		assert.equal(invalidDetails.fieldErrors[0].code, "less_than_equal");
	});
});
