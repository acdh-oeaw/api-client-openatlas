/**
 * Generates `src/v1/types.generated.ts` from the committed snapshot of the OpenAPI document.
 *
 * Only supports what the document currently uses, and throws on everything else, so a schema is never
 * silently typed wrong. Extend `toType` when that happens.
 *
 * Usage:
 *   node scripts/generate-types.ts           # write the types
 *   node scripts/generate-types.ts --check   # exit with 1 when the committed types are outdated
 */

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { generateTypes, type OpenApiDocument } from "./lib/generate-types.ts";

const root = join(import.meta.dirname, "..");
const snapshotFilePath = join(root, "openapi", "openatlas-v1.json");
const outputFilePath = join(root, "src", "v1", "types.generated.ts");

const { values } = parseArgs({ options: { check: { type: "boolean", default: false } } });

const document = JSON.parse(
	await readFile(snapshotFilePath, { encoding: "utf-8" }),
) as OpenApiDocument;
const output = generateTypes(document);

if (values.check) {
	const current = await readFile(outputFilePath, { encoding: "utf-8" });
	if (current !== output) {
		console.error("The generated types are outdated, run `pnpm run types:generate`.");
		process.exitCode = 1;
	}
} else {
	await writeFile(outputFilePath, output, { encoding: "utf-8" });
	console.log(`Generated ${outputFilePath}.`);
}
