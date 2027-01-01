import { defineEndpoint, path, type NoParams } from "../endpoint.ts";
import type { Paths } from "./types.generated.ts";

type Types = Paths["/api/1/vocabulary"];
type Type = Paths["/api/1/vocabulary/{id}"];
type TypeTree = Paths["/api/1/vocabulary/tree"];
type TypeTreeByClass = Paths["/api/1/vocabulary/tree/{openatlas_class}"];
type StandardTypes = Paths["/api/1/vocabulary/standard/{openatlas_class}"];
type TypeExport = Paths["/api/1/vocabulary/{id}/skos.{ext}"];

export type GetTypeParams = Type["params"];
export interface GetTypeTreeByClassParams {
	entityClass: TypeTreeByClass["params"]["openatlas_class"];
}
export interface GetStandardTypesParams {
	/** Filter types by case study id. */
	caseStudy?: StandardTypes["params"]["caseStudy"];
	entityClass: StandardTypes["params"]["openatlas_class"];
}
export type ExportTypeParams = TypeExport["params"];

/** All types, by id. */
export const getTypes = /* @__PURE__ */ defineEndpoint<NoParams, Types["response"]>(() => {
	return { method: "GET", path: "/api/1/vocabulary", responseType: "json" };
});

export const getType = /* @__PURE__ */ defineEndpoint<GetTypeParams, Type["response"]>(({ id }) => {
	return { method: "GET", path: path`/api/1/vocabulary/${id}`, responseType: "json" };
});

/** All types as trees, by category. */
export const getTypeTree = /* @__PURE__ */ defineEndpoint<NoParams, TypeTree["response"]>(() => {
	return { method: "GET", path: "/api/1/vocabulary/tree", responseType: "json" };
});

/** Types available for a class as trees, by category. */
export const getTypeTreeByClass = /* @__PURE__ */ defineEndpoint<
	GetTypeTreeByClassParams,
	TypeTreeByClass["response"]
>(({ entityClass }) => {
	return { method: "GET", path: path`/api/1/vocabulary/tree/${entityClass}`, responseType: "json" };
});

/** Tree of the standard types of a class. */
export const getStandardTypes = /* @__PURE__ */ defineEndpoint<
	GetStandardTypesParams,
	StandardTypes["response"]
>(({ caseStudy, entityClass }) => {
	return {
		method: "GET",
		path: path`/api/1/vocabulary/standard/${entityClass}`,
		searchParams: { caseStudy },
		responseType: "json",
	};
});

/** SKOS serialization of a type and its subtypes: JSON-LD, Turtle, RDF/XML, or N-Triples. */
export const exportType = /* @__PURE__ */ defineEndpoint<ExportTypeParams, string>(
	({ ext, id }) => {
		return { method: "GET", path: path`/api/1/vocabulary/${id}/skos.${ext}`, responseType: "text" };
	},
);
