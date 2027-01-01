import { defineEndpoint, path } from "../endpoint.ts";
import type {
	AnnotatedGeometry,
	Geometry,
	ShapeType,
	SystemClass,
	Timespan,
	ViewClass,
} from "./types.ts";

/* Entity details. */

export interface EntityFeature {
	type: "Feature";
	geometry: Geometry;
	properties: {
		title: string;
		description: string;
		shapeType: ShapeType;
		entityId: number;
		locationId?: number;
	};
}

export interface EntityFeatureCollection {
	type: "FeatureCollection";
	features: Array<EntityFeature>;
}

export interface EntityType {
	id: number;
	title: string;
	descriptions: string | null;
	isStandard: boolean;
	typeHierarchy: Array<{ label: string; descriptions: string | null; identifier: string }>;
	/** Only set for value types, e.g. measurements. */
	value: number | string | null;
	unit: string | null;
}

export interface ExternalReference {
	id: string;
	/** Precision of the match, e.g. "closeMatch" or "exactMatch". */
	type: string;
	identifier: string;
	referenceSystem: string;
	resolverURL: string;
	referenceURL: string;
}

export interface EntityReference {
	id: number;
	systemClass: SystemClass;
	title: string;
	type: string | null;
	typeId: number;
	citation: string | null;
	pages: string | null;
}

export interface EntityFile {
	id: number;
	title: string;
	license: string;
	creator: string;
	licenseHolder: string;
	publicShareable: boolean;
	mimetype: string;
	url: string;
	fromSuperEntity: boolean;
	/** Empty string when not available. */
	IIIFManifest: string;
	/** Empty string when not available. */
	IIIFBasePath: string;
	mainImage: boolean;
	/**
	 * Only set with the `mapOverlay` param. Not typed, because no public instance had overlays to
	 * verify the actual shape with.
	 */
	overlay: unknown;
}

export interface EntityRelation {
	/** CIDOC CRM property code, e.g. "P46" or "P46i". */
	property: string;
	relationTo: number;
	type: string | null;
	description: string | null;
	when: Timespan;
}

export interface RelatedEntity {
	id: number;
	systemClass: SystemClass;
	title: string;
	description: string | null;
	aliases: Array<string>;
	geometries: EntityFeature | EntityFeatureCollection | null;
	when: Timespan;
	standardType: { id: number; title: string | null };
	relationTypes: Array<EntityRelation>;
}

export interface EntityDetails {
	id: number;
	uuid: string;
	systemClass: SystemClass;
	viewClass: ViewClass;
	title: string;
	description: string | null;
	aliases: Array<string>;
	geometries: EntityFeature | EntityFeatureCollection | null;
	when: Timespan;
	types: Array<EntityType>;
	externalReferenceSystems: Array<ExternalReference>;
	references: Array<EntityReference>;
	files: Array<EntityFile>;
	/** Related entities by system class. */
	relations: Record<string, Array<RelatedEntity>>;
}

/** Without `remove_empty_values`, which would make every field of the response optional. */
export interface GetEntityDetailsParams {
	id: number;
	/** Add the center of polygons and lines to the geometries. */
	centroid?: boolean;
	/** Add map overlays of images. */
	mapOverlay?: boolean;
	/** Include relations of all places in the hierarchy of the entity. Can be slow. */
	placeHierarchy?: boolean;
}

export const getEntityDetails = /* @__PURE__ */ defineEndpoint<
	GetEntityDetailsParams,
	EntityDetails
>(({ centroid, id, mapOverlay, placeHierarchy }) => {
	return {
		method: "GET",
		path: path`/api/0.4/entity_presentation_view/${id}`,
		searchParams: { centroid, map_overlay: mapOverlay, place_hierarchy: placeHierarchy },
		responseType: "json",
	};
});

/* Query. */

export interface LinkedPlaceTimespans {
	timespans: Array<Timespan>;
}

export interface LinkedPlaceType {
	identifier: string;
	label: string;
	descriptions: string | null;
	/** Labels of the parent types, as a single string. */
	hierarchy: string;
	typeHierarchy: Array<{ identifier: string; label: string; description: string | null }>;
	value: number | string | null;
	unit: string | null;
}

export interface LinkedPlaceRelation {
	label: string;
	/** Url of the related entity. */
	relationTo: string;
	relationType: string;
	relationTypeLabel: string;
	relationSystemClass: SystemClass;
	relationDescription: string | null;
	type: string | null;
	when: LinkedPlaceTimespans;
}

export interface LinkedPlaceDepiction {
	"@id": string;
	title: string;
	license: string;
	licenseHolder: string;
	creator: string;
	publicShareable: boolean;
	url: string;
	mimetype: string;
	/** Empty string when not available. */
	IIIFBasePath: string;
	/** Empty string when not available. */
	IIIFManifest: string;
	mainImage: boolean;
}

export interface LinkedPlaceGeometryCollection {
	type: "GeometryCollection";
	geometries: Array<AnnotatedGeometry>;
}

/** Optional fields are missing when not requested via the `show` param. */
export interface LinkedPlaceFeature {
	"@id": string;
	type: "Feature";
	crmClass: string;
	systemClass: SystemClass;
	viewClass: ViewClass;
	properties: { title: string };
	/** `null` when not requested. */
	descriptions: Array<{ value: string | null }> | null;
	/** `null` when not requested. */
	geometry: AnnotatedGeometry | LinkedPlaceGeometryCollection | null;
	when?: LinkedPlaceTimespans;
	types?: Array<LinkedPlaceType> | null;
	relations?: Array<LinkedPlaceRelation> | null;
	names?: Array<{ alias: string }> | null;
	links?: Array<ExternalReference> | null;
	depictions?: Array<LinkedPlaceDepiction> | null;
}

/** An entity in the Linked Places format, which is a GeoJSON feature collection with one feature. */
export interface LinkedPlace {
	"@context": string;
	type: "FeatureCollection";
	features: Array<LinkedPlaceFeature>;
}

export interface QueryEntitiesResponse {
	results: Array<LinkedPlace>;
	pagination: {
		/** Total number of entities. Can be `null` without results. */
		entities: number | null;
		entitiesPerPage: number;
		index: Array<{ page: number; startId: number }>;
		/** Can be `null` without results. */
		totalPages: number | null;
	};
}

export type SearchCategory =
	| "beginFrom"
	| "beginTo"
	| "endFrom"
	| "endTo"
	| "entityAliases"
	| "entityCidocClass"
	| "entityDescription"
	| "entityID"
	| "entityName"
	| "entitySystemClass"
	| "relationToID"
	| "typeID"
	| "typeIDWithSubs"
	| "typeName"
	| "valueTypeID";

export type SearchOperator =
	| "equal"
	| "greaterThan"
	| "greaterThanEqual"
	| "lesserThan"
	| "lesserThanEqual"
	| "like"
	| "notEqual";

export interface SearchCriterion {
	operator: SearchOperator;
	values: Array<number | string>;
	/**
	 * How to combine `values`.
	 *
	 * @default "and"
	 */
	logicalOperator?: "and" | "or";
}

export type SearchFilter = Partial<Record<SearchCategory, Array<SearchCriterion>>>;

/** At least one of `cidocClasses`, `entities`, `systemClasses` or `viewClasses` is required. */
export interface QueryEntitiesParams {
	/** Add the center of polygons and lines to the geometries. */
	centroid?: boolean;
	/** CIDOC CRM class codes, e.g. "E18", or "all". */
	cidocClasses?: Array<string>;
	/**
	 * Sort by this column.
	 *
	 * @default "name"
	 */
	column?:
		| "begin_from"
		| "begin_to"
		| "cidoc_class"
		| "end_from"
		| "end_to"
		| "id"
		| "name"
		| "system_class";
	/** Entity ids. */
	entities?: Array<number>;
	/** Start with this entity id. */
	first?: number;
	/** Start after this entity id. */
	last?: number;
	/**
	 * Results per page, 0 for all.
	 *
	 * @default 20
	 */
	limit?: number;
	/** Include all entities linked to these entity ids. */
	linkedEntities?: Array<number>;
	/**
	 * Language of system labels.
	 *
	 * @default "en"
	 */
	locale?: string;
	page?: number;
	/** Only include relations with these CIDOC CRM property codes. */
	relationType?: Array<string>;
	search?: Array<SearchFilter>;
	/** Fields to include, all by default. */
	show?: Array<
		| "depictions"
		| "description"
		| "geometry"
		| "links"
		| "names"
		| "none"
		| "relations"
		| "types"
		| "when"
	>;
	/** @default "asc" */
	sort?: "asc" | "desc";
	/** System classes, or "all". */
	systemClasses?: Array<SystemClass>;
	/** Only include entities with these type ids, or linked to them. */
	typeId?: Array<number>;
	/** View classes, or "all". */
	viewClasses?: Array<ViewClass>;
}

/**
 * Queries entities including geometries and relations, e.g. for a map. Use `searchEntities` from v1
 * when those are not needed.
 */
export const queryEntities = /* @__PURE__ */ defineEndpoint<
	QueryEntitiesParams,
	QueryEntitiesResponse
>((params) => {
	return {
		method: "GET",
		path: "/api/0.4/query/",
		searchParams: {
			centroid: params.centroid,
			cidoc_classes: params.cidocClasses,
			column: params.column,
			entities: params.entities,
			first: params.first,
			format: "lpx",
			last: params.last,
			limit: params.limit,
			linked_entities: params.linkedEntities,
			locale: params.locale,
			page: params.page,
			relation_type: params.relationType,
			search: params.search?.map((filter) => JSON.stringify(filter)),
			show: params.show,
			sort: params.sort,
			system_classes: params.systemClasses,
			type_id: params.typeId,
			view_classes: params.viewClasses,
		},
		responseType: "json",
	};
});
