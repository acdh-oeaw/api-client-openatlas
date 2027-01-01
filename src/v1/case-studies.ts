import { defineEndpoint, path, type NoParams } from "../endpoint.ts";
import type { Paths } from "./types.generated.ts";

type CaseStudies = Paths["/api/1/case-studies"];
type CaseStudy = Paths["/api/1/case-studies/{id}"];
type Agents = Paths["/api/1/agents"];
type Agent = Paths["/api/1/agents/{id}"];

export type GetCaseStudyParams = CaseStudy["params"];
export type GetAgentParams = Agent["params"];

export const getCaseStudies = /* @__PURE__ */ defineEndpoint<NoParams, CaseStudies["response"]>(
	() => {
		return { method: "GET", path: "/api/1/case-studies", responseType: "json" };
	},
);

export const getCaseStudy = /* @__PURE__ */ defineEndpoint<
	GetCaseStudyParams,
	CaseStudy["response"]
>(({ id }) => {
	return { method: "GET", path: path`/api/1/case-studies/${id}`, responseType: "json" };
});

/** Persons and institutions involved in the project, e.g. as creators or license holders. */
export const getAgents = /* @__PURE__ */ defineEndpoint<NoParams, Agents["response"]>(() => {
	return { method: "GET", path: "/api/1/agents", responseType: "json" };
});

export const getAgent = /* @__PURE__ */ defineEndpoint<GetAgentParams, Agent["response"]>(
	({ id }) => {
		return { method: "GET", path: path`/api/1/agents/${id}`, responseType: "json" };
	},
);
