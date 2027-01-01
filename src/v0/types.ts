/** Known values, while allowing others, because instances can have additional ones. */
type Known<T extends string> = T | (string & {});

export type SystemClass = Known<
	| "acquisition"
	| "activity"
	| "administrative_unit"
	| "artifact"
	| "bibliography"
	| "creation"
	| "edition"
	| "event"
	| "external_reference"
	| "feature"
	| "file"
	| "group"
	| "human_remains"
	| "modification"
	| "move"
	| "person"
	| "place"
	| "production"
	| "reference_system"
	| "source"
	| "stratigraphic_unit"
	| "text"
	| "type"
>;

export type ViewClass = Known<
	| "actor"
	| "artifact"
	| "event"
	| "file"
	| "item"
	| "place"
	| "reference"
	| "reference_system"
	| "source"
	| "source_translation"
	| "type"
>;

/** "centerpoint" is a point, "polyline" a line, "area" and "shape" are polygons. */
export type ShapeType = Known<"area" | "centerpoint" | "polyline" | "shape">;

export interface Point {
	type: "Point";
	coordinates: Array<number>;
}

export interface LineString {
	type: "LineString";
	coordinates: Array<Array<number>>;
}

export interface Polygon {
	type: "Polygon";
	coordinates: Array<Array<Array<number>>>;
}

export type Geometry = LineString | Point | Polygon;

/** Geometry with the metadata, which GeoJSON has in the `properties` of a feature. */
export type AnnotatedGeometry = Geometry & {
	title: string;
	description: string;
	shapeType: ShapeType;
	placeId: number;
	locationId?: number;
};

/** ISO datetimes without timezone, e.g. "1481-05-16T00:00:00". */
export interface DateRange {
	earliest: string | null;
	latest: string | null;
	comment: string | null;
}

export interface Timespan {
	start: DateRange;
	end: DateRange;
}
