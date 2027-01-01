import { defineEndpoint, path } from "../endpoint.ts";
import type { AnnotatedGeometry, SystemClass } from "./types.ts";

export interface ChainedEvent {
	id: number;
	name: string;
	system_class: SystemClass;
	geometries: Array<AnnotatedGeometry>;
	/** Events following this event. */
	children: Array<ChainedEvent>;
}

export interface GetChainedEventsParams {
	id: number;
}

/** The chain of events an event is part of, starting with the first. */
export const getChainedEvents = /* @__PURE__ */ defineEndpoint<
	GetChainedEventsParams,
	ChainedEvent
>(({ id }) => {
	return { method: "GET", path: path`/api/0.4/chained_events/${id}`, responseType: "json" };
});
