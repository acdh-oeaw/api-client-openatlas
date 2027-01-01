/**
 * Strict schemas for the hand-written 0.4 types, to find fields which are missing in the types.
 *
 * Every schema is checked at compile time to be identical to its type, see `assertSame`.
 */

import * as v from "valibot";

import type {
	ChainedEvent,
	EntityDetails,
	NetworkResponse,
	QueryEntitiesResponse,
} from "../../src/v0/index.ts";

const string = v.string();
const number = v.number();
const boolean = v.boolean();
const nullableString = v.nullable(string);
const value = v.nullable(v.union([number, string]));

const coordinates = v.array(number);
const geometries = [
	{ type: v.literal("Point"), coordinates },
	{ type: v.literal("LineString"), coordinates: v.array(coordinates) },
	{ type: v.literal("Polygon"), coordinates: v.array(v.array(coordinates)) },
] as const;

const geometry = v.variant("type", [
	v.strictObject(geometries[0]),
	v.strictObject(geometries[1]),
	v.strictObject(geometries[2]),
]);

const annotations = {
	title: string,
	description: string,
	shapeType: string,
	placeId: number,
	locationId: v.exactOptional(number),
};
const annotatedGeometries = [
	v.strictObject({ ...geometries[0], ...annotations }),
	v.strictObject({ ...geometries[1], ...annotations }),
	v.strictObject({ ...geometries[2], ...annotations }),
] as const;
const annotatedGeometry = v.variant("type", [...annotatedGeometries]);

const dateRange = v.strictObject({
	earliest: nullableString,
	latest: nullableString,
	comment: nullableString,
});
const timespan = v.strictObject({ start: dateRange, end: dateRange });
const timespans = v.strictObject({ timespans: v.array(timespan) });

const feature = v.strictObject({
	type: v.literal("Feature"),
	geometry,
	properties: v.strictObject({
		title: string,
		description: string,
		shapeType: string,
		entityId: number,
		locationId: v.exactOptional(number),
	}),
});
const features = v.nullable(
	v.variant("type", [
		feature,
		v.strictObject({ type: v.literal("FeatureCollection"), features: v.array(feature) }),
	]),
);

const externalReference = v.strictObject({
	id: string,
	type: string,
	identifier: string,
	referenceSystem: string,
	resolverURL: string,
	referenceURL: string,
});

const relatedEntity = v.strictObject({
	id: number,
	systemClass: string,
	title: string,
	description: nullableString,
	aliases: v.array(string),
	geometries: features,
	when: timespan,
	standardType: v.strictObject({ id: number, title: nullableString }),
	relationTypes: v.array(
		v.strictObject({
			property: string,
			relationTo: number,
			type: nullableString,
			description: nullableString,
			when: timespan,
		}),
	),
});

export const entityDetails = v.strictObject({
	id: number,
	uuid: string,
	systemClass: string,
	viewClass: string,
	title: string,
	description: nullableString,
	aliases: v.array(string),
	geometries: features,
	when: timespan,
	types: v.array(
		v.strictObject({
			id: number,
			title: string,
			descriptions: nullableString,
			isStandard: boolean,
			typeHierarchy: v.array(
				v.strictObject({ label: string, descriptions: nullableString, identifier: string }),
			),
			value,
			unit: nullableString,
		}),
	),
	externalReferenceSystems: v.array(externalReference),
	references: v.array(
		v.strictObject({
			id: number,
			systemClass: string,
			title: string,
			type: nullableString,
			typeId: number,
			citation: nullableString,
			pages: nullableString,
		}),
	),
	files: v.array(
		v.strictObject({
			id: number,
			title: string,
			license: string,
			creator: string,
			licenseHolder: string,
			publicShareable: boolean,
			mimetype: string,
			url: string,
			fromSuperEntity: boolean,
			IIIFManifest: string,
			IIIFBasePath: string,
			mainImage: boolean,
			overlay: v.unknown(),
		}),
	),
	relations: v.record(string, v.array(relatedEntity)),
});

export const network = v.strictObject({
	results: v.array(
		v.strictObject({
			id: number,
			label: string,
			systemClass: string,
			typeIds: v.nullable(v.array(number)),
			relations: v.array(number),
		}),
	),
});

export const chainedEvent: v.GenericSchema<unknown, ChainedEvent> = v.strictObject({
	id: number,
	name: string,
	system_class: string,
	geometries: v.array(annotatedGeometry),
	children: v.array(v.lazy(() => chainedEvent)),
});

const linkedPlaceFeature = v.strictObject({
	"@id": string,
	type: v.literal("Feature"),
	crmClass: string,
	systemClass: string,
	viewClass: string,
	properties: v.strictObject({ title: string }),
	descriptions: v.nullable(v.array(v.strictObject({ value: nullableString }))),
	geometry: v.nullable(
		v.variant("type", [
			...annotatedGeometries,
			v.strictObject({
				type: v.literal("GeometryCollection"),
				geometries: v.array(annotatedGeometry),
			}),
		]),
	),
	when: v.exactOptional(timespans),
	types: v.exactOptional(
		v.nullable(
			v.array(
				v.strictObject({
					identifier: string,
					label: string,
					descriptions: nullableString,
					hierarchy: string,
					typeHierarchy: v.array(
						v.strictObject({ identifier: string, label: string, description: nullableString }),
					),
					value,
					unit: nullableString,
				}),
			),
		),
	),
	relations: v.exactOptional(
		v.nullable(
			v.array(
				v.strictObject({
					label: string,
					relationTo: string,
					relationType: string,
					relationTypeLabel: string,
					relationSystemClass: string,
					relationDescription: nullableString,
					type: nullableString,
					when: timespans,
				}),
			),
		),
	),
	names: v.exactOptional(v.nullable(v.array(v.strictObject({ alias: string })))),
	links: v.exactOptional(v.nullable(v.array(externalReference))),
	depictions: v.exactOptional(
		v.nullable(
			v.array(
				v.strictObject({
					"@id": string,
					title: string,
					license: string,
					licenseHolder: string,
					creator: string,
					publicShareable: boolean,
					url: string,
					mimetype: string,
					IIIFBasePath: string,
					IIIFManifest: string,
					mainImage: boolean,
				}),
			),
		),
	),
});

export const queryEntitiesResponse = v.strictObject({
	results: v.array(
		v.strictObject({
			"@context": string,
			type: v.literal("FeatureCollection"),
			features: v.array(linkedPlaceFeature),
		}),
	),
	pagination: v.strictObject({
		entities: v.nullable(number),
		entitiesPerPage: number,
		index: v.array(v.strictObject({ page: number, startId: number })),
		totalPages: v.nullable(number),
	}),
});

/** Fails to compile unless both types are assignable to each other. */
function assertSame<A extends B, B extends C, C = A>(): void {}

assertSame<v.InferOutput<typeof entityDetails>, EntityDetails>();
assertSame<v.InferOutput<typeof network>, NetworkResponse>();
assertSame<v.InferOutput<typeof queryEntitiesResponse>, QueryEntitiesResponse>();
