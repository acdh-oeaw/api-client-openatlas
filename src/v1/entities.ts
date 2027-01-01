import { defineEndpoint, path } from "../endpoint.ts";
import type { Paths } from "./types.generated.ts";

type Search = Paths["/api/1/search"];
type EntityExport = Paths["/api/1/entity/{uuid}.{ext}"];

export type SearchEntitiesParams = Search["params"];
export type ExportEntityParams = EntityExport["params"];

/** Searches entities by name, and filters by class, type, case study and date. */
export const searchEntities = /* @__PURE__ */ defineEndpoint<
	SearchEntitiesParams,
	Search["response"]
>(({ caseStudy, endDate, entityClass, limit, page, search, sort, sortBy, startDate, typeId }) => {
	return {
		method: "GET",
		path: "/api/1/search",
		searchParams: {
			caseStudy,
			endDate,
			entityClass,
			limit,
			page,
			search,
			sort,
			sortBy,
			startDate,
			typeId,
		},
		responseType: "json",
	};
});

/** Linked open data serialization: JSON-LD ("json"), Turtle, RDF/XML ("xml"), or N-Triples. */
export const exportEntity = /* @__PURE__ */ defineEndpoint<ExportEntityParams, string>(
	({ ext, uuid }) => {
		return { method: "GET", path: path`/api/1/entity/${uuid}.${ext}`, responseType: "text" };
	},
);
