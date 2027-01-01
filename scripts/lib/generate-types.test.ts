import * as assert from "node:assert/strict";
import { describe, it } from "node:test";

import { generateTypes, type OpenApiDocument, type Schema } from "./generate-types.ts";

function createDocument(
	schemas: Record<string, Schema>,
	paths: OpenApiDocument["paths"] = {},
): OpenApiDocument {
	return { components: { schemas }, info: { version: "1" }, paths };
}

describe("generateTypes", () => {
	it("generates types for schemas", () => {
		const output = generateTypes(
			createDocument({
				Kind: { enum: ["a", "b"], type: "string" },
				Item: {
					type: "object",
					required: ["id"],
					properties: {
						id: { description: "The</br>id.", type: "integer" },
						kind: { anyOf: [{ $ref: "#/components/schemas/Kind" }, { type: "null" }] },
						"@tags": { default: [], items: { type: "string" }, type: "array" },
						labels: { additionalProperties: { type: "string" }, type: "object" },
					},
				},
			}),
		);
		assert.ok(output.includes('export type Kind = "a" | "b";'));
		assert.ok(
			output.includes(
				[
					"export interface Item {",
					"\t/** The id. */",
					"\tid: number;",
					"\tkind?: Kind | null;",
					"\t/** @default [] */",
					'\t"@tags"?: Array<string>;',
					"\tlabels?: Record<string, string>;",
					"}",
				].join("\n"),
			),
		);
	});

	it("generates params and responses for paths", () => {
		const output = generateTypes(
			createDocument(
				{ Item: { type: "object" } },
				{
					"/items/{id}": {
						get: {
							parameters: [
								{ in: "path", name: "id", required: true, schema: { type: "integer" } },
								{ in: "query", name: "page", schema: { type: "integer" } },
							],
							responses: {
								"200": {
									content: {
										"application/json": { schema: { $ref: "#/components/schemas/Item" } },
									},
								},
							},
						},
					},
				},
			),
		);
		assert.ok(output.includes("\t\t\tid: number;\n\t\t\tpage?: number;\n"));
		assert.ok(output.includes("\t\tresponse: Item;\n"));
	});

	it("throws on everything it does not support", () => {
		const unsupported: Array<[Schema, RegExp]> = [
			[{ oneOf: [] } as Schema, /Unsupported keyword "oneOf" in X/],
			[{ $ref: "#/$defs/Missing" }, /Unresolvable reference/],
			[{ $ref: "#/components/schemas/Missing" }, /Unresolvable reference/],
			[{ type: "tuple" }, /Unsupported type "tuple" in X/],
			[{}, /Unsupported type "undefined" in X/],
			[{ type: "array" }, /Missing array items/],
		];
		for (const [schema, message] of unsupported) {
			assert.throws(() => generateTypes(createDocument({ X: schema })), message);
		}
		assert.throws(
			() => generateTypes(createDocument({}, { "/x": { post: { responses: {} } } })),
			/Expected only a get operation in \/x/,
		);
	});
});
