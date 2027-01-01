import * as assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";

import * as client from "../index.ts";
import type { RequestDescriptor } from "../request.ts";

interface Parameter {
	in: string;
	name: string;
}

const document = JSON.parse(
	await readFile(new URL("../../openapi/openatlas-v1.json", import.meta.url), {
		encoding: "utf-8",
	}),
) as { paths: Record<string, { get: { parameters?: Array<Parameter> } }> };

const paging = { limit: 2, page: 3 };

/** Every endpoint with all params, by path in the OpenAPI document. */
const requests: Record<string, RequestDescriptor<unknown>> = {
	"/api/1/agents": client.getAgents.request(),
	"/api/1/agents/{id}": client.getAgent.request({ id: 1 }),
	"/api/1/case-studies": client.getCaseStudies.request(),
	"/api/1/case-studies/{id}": client.getCaseStudy.request({ id: 1 }),
	"/api/1/entity/{uuid}.{ext}": client.exportEntity.request({ ext: "ttl", uuid: "1" }),
	"/api/1/files/entity/{id}": client.getEntityFiles.request({ id: 1, ...paging }),
	"/api/1/files/overlays": client.getOverlayFiles.request(paging),
	"/api/1/files/public": client.getPublicFiles.request(paging),
	"/api/1/files/{id}/display": client.getFileImage.request({ download: true, id: 1 }),
	"/api/1/files/{id}/thumbnail": client.getFileThumbnail.request({ download: true, id: 1 }),
	"/api/1/search": client.searchEntities.request({
		...paging,
		caseStudy: 1,
		endDate: "1500",
		entityClass: "person",
		search: "x",
		sort: "asc",
		sortBy: "name",
		startDate: "1400",
		typeId: 1,
	}),
	"/api/1/system/classes": client.getSystemClasses.request({ locale: "de" }),
	"/api/1/system/count/entities": client.getEntityCounts.request({ caseStudy: [1, 2] }),
	"/api/1/system/crm-properties": client.getCrmProperties.request(),
	"/api/1/system/info": client.getSystemInfo.request(),
	"/api/1/vocabulary": client.getTypes.request(),
	"/api/1/vocabulary/standard/{openatlas_class}": client.getStandardTypes.request({
		caseStudy: 1,
		entityClass: "person",
	}),
	"/api/1/vocabulary/tree": client.getTypeTree.request(),
	"/api/1/vocabulary/tree/{openatlas_class}": client.getTypeTreeByClass.request({
		entityClass: "person",
	}),
	"/api/1/vocabulary/{id}": client.getType.request({ id: 1 }),
	"/api/1/vocabulary/{id}/skos.{ext}": client.exportType.request({ ext: "ttl", id: 1 }),
};

/** Deliberately not covered by the client. Remove from this list when adding an endpoint. */
const uncovered = [
	/** Index and health check. */
	"/api/1/",
	"/api/1/health",
	/** Same as the variants with file extension, but with content negotiation. */
	"/api/1/entity/{uuid}",
	"/api/1/vocabulary/{id}/skos",
	/** Collections of linked open data, without schema. */
	"/api/1/entities/{entity_class}",
	/** Linked Art. */
	"/api/1/linked-art/entities/{entity_class}",
	"/api/1/linked-art/entity/{uuid}",
	"/api/1/linked-art/entity/{uuid}.{ext}",
	/** Used by IIIF viewers directly. */
	"/api/1/iiif/annotation/{id}",
	"/api/1/iiif/{id}/annotation-page",
	"/api/1/iiif/{id}/canvas",
	"/api/1/iiif/{id}/georeference",
	"/api/1/iiif/{id}/image",
	"/api/1/iiif/{id}/manifest",
];

describe("v1 endpoints", () => {
	it("cover every path in the openapi document, except the listed ones", () => {
		assert.deepEqual(
			[...Object.keys(requests), ...uncovered].toSorted(),
			Object.keys(document.paths).toSorted(),
		);
	});

	it("are all tested", () => {
		const endpoints = Object.values(client).filter((value) => "request" in value);
		assert.equal(Object.keys(requests).length, endpoints.length);
	});

	for (const [path, descriptor] of Object.entries(requests)) {
		it(`requests ${path}`, () => {
			const pattern = path
				.replaceAll(".", String.raw`\.`)
				.replaceAll(/\{\w+\}/g, String.raw`[^/.]+`);
			assert.match(descriptor.path, new RegExp(`^${pattern}$`));

			const searchParams = (document.paths[path]?.get.parameters ?? [])
				.filter((parameter) => parameter.in === "query")
				.map((parameter) => parameter.name);
			assert.deepEqual(
				Object.keys(descriptor.searchParams ?? {}).toSorted(),
				searchParams.toSorted(),
			);
		});
	}
});
