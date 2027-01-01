import * as assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
	getChainedEvents,
	getEgoNetwork,
	getEntityDetails,
	getNetwork,
	queryEntities,
	resolveUrl,
	type RequestDescriptor,
} from "./index.ts";

function toUrl(descriptor: RequestDescriptor<unknown>): string {
	return decodeURIComponent(String(resolveUrl({ baseUrl: "https://api.test" }, descriptor)));
}

describe("v0 endpoints", () => {
	it("map params to the names used by the api", () => {
		assert.equal(
			toUrl(
				getEntityDetails.request({ centroid: true, id: 1, mapOverlay: true, placeHierarchy: true }),
			),
			"https://api.test/api/0.4/entity_presentation_view/1?centroid=true&map_overlay=true&place_hierarchy=true",
		);
		assert.equal(
			toUrl(getNetwork.request({ excludeSystemClasses: ["type", "custom"], linkedToIds: [1, 2] })),
			"https://api.test/api/0.4/network_visualisation/?exclude_system_classes=type&exclude_system_classes=custom&linked_to_ids=1&linked_to_ids=2",
		);
		assert.equal(
			toUrl(getEgoNetwork.request({ depth: 2, id: 1 })),
			"https://api.test/api/0.4/ego_network_visualisation/1?depth=2",
		);
		assert.equal(
			toUrl(getChainedEvents.request({ id: 1 })),
			"https://api.test/api/0.4/chained_events/1",
		);
	});

	it("sends every search filter as json, and keeps a limit of 0", () => {
		const url = resolveUrl(
			{ baseUrl: "https://api.test" },
			queryEntities.request({
				limit: 0,
				search: [
					{ entityName: [{ operator: "like", values: ["a"] }] },
					{ entityID: [{ operator: "equal", values: [1] }] },
				],
				viewClasses: ["place"],
			}),
		);
		assert.equal(url.searchParams.get("format"), "lpx");
		assert.equal(url.searchParams.get("limit"), "0");
		assert.deepEqual(url.searchParams.getAll("search"), [
			'{"entityName":[{"operator":"like","values":["a"]}]}',
			'{"entityID":[{"operator":"equal","values":[1]}]}',
		]);
	});
});
