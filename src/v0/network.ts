import { defineEndpoint, path } from "../endpoint.ts";
import type { SystemClass } from "./types.ts";

export interface NetworkNode {
	id: number;
	label: string;
	systemClass: SystemClass;
	typeIds: Array<number> | null;
	/** Ids of related entities. */
	relations: Array<number>;
}

export interface NetworkResponse {
	results: Array<NetworkNode>;
}

export interface GetNetworkParams {
	excludeSystemClasses?: Array<SystemClass>;
	/** Only include entities linked to these ids, e.g. of a case study. */
	linkedToIds?: Array<number>;
}

export interface GetEgoNetworkParams extends GetNetworkParams {
	id: number;
	/**
	 * Number of hops from the entity. Higher values can be slow.
	 *
	 * @default 1
	 */
	depth?: number;
}

/** All entities and their relations. Not paginated, so this can be slow. */
export const getNetwork = /* @__PURE__ */ defineEndpoint<GetNetworkParams, NetworkResponse>(
	({ excludeSystemClasses, linkedToIds }) => {
		return {
			method: "GET",
			path: "/api/0.4/network_visualisation/",
			searchParams: { exclude_system_classes: excludeSystemClasses, linked_to_ids: linkedToIds },
			responseType: "json",
		};
	},
);

/** Network around an entity. Responds with an empty list when the entity does not exist. */
export const getEgoNetwork = /* @__PURE__ */ defineEndpoint<GetEgoNetworkParams, NetworkResponse>(
	({ depth, excludeSystemClasses, id, linkedToIds }) => {
		return {
			method: "GET",
			path: path`/api/0.4/ego_network_visualisation/${id}`,
			searchParams: {
				depth,
				exclude_system_classes: excludeSystemClasses,
				linked_to_ids: linkedToIds,
			},
			responseType: "json",
		};
	},
);
