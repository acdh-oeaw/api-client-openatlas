import { defineEndpoint, type NoParams } from "../endpoint.ts";
import type { Paths } from "./types.generated.ts";

type SystemInfo = Paths["/api/1/system/info"];
type SystemClasses = Paths["/api/1/system/classes"];
type EntityCounts = Paths["/api/1/system/count/entities"];
type CrmProperties = Paths["/api/1/system/crm-properties"];

export type GetSystemClassesParams = SystemClasses["params"];
export type GetEntityCountsParams = EntityCounts["params"];

/** Version and configuration of the instance. */
export const getSystemInfo = /* @__PURE__ */ defineEndpoint<NoParams, SystemInfo["response"]>(
	() => {
		return { method: "GET", path: "/api/1/system/info", responseType: "json" };
	},
);

export const getSystemClasses = /* @__PURE__ */ defineEndpoint<
	GetSystemClassesParams,
	SystemClasses["response"]
>(({ locale }) => {
	return {
		method: "GET",
		path: "/api/1/system/classes",
		searchParams: { locale },
		responseType: "json",
	};
});

/** Number of entities by system class. */
export const getEntityCounts = /* @__PURE__ */ defineEndpoint<
	GetEntityCountsParams,
	EntityCounts["response"]
>(({ caseStudy }) => {
	return {
		method: "GET",
		path: "/api/1/system/count/entities",
		searchParams: { caseStudy },
		responseType: "json",
	};
});

/** CIDOC CRM properties, with labels in all available languages. */
export const getCrmProperties = /* @__PURE__ */ defineEndpoint<NoParams, CrmProperties["response"]>(
	() => {
		return { method: "GET", path: "/api/1/system/crm-properties", responseType: "json" };
	},
);
