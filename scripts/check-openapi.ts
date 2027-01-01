/**
 * Compares the upstream OpenAPI document of api v1 with the committed snapshot, which the types are
 * generated from.
 *
 * Usage:
 *   node scripts/check-openapi.ts            # print the diff, exit with 1 if there is one
 *   node scripts/check-openapi.ts --update   # overwrite the snapshot with the upstream document
 *
 * Uses the instance in `OPENATLAS_API_BASE_URL`, by default the development demo.
 */

import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

const baseUrl = process.env.OPENATLAS_API_BASE_URL ?? "https://demo-dev.openatlas.eu";
const documentUrl = new URL("/api/1/docs/openapi.json", baseUrl);
const snapshotFilePath = join(import.meta.dirname, "..", "openapi", "openatlas-v1.json");

/** Without `servers`, which has the url of the instance, and is not part of the contract. */
function normalize(document: Record<string, unknown>): string {
	const { servers: _servers, ...rest } = document;
	return JSON.stringify(rest, null, "\t") + "\n";
}

const { values } = parseArgs({ options: { update: { type: "boolean", default: false } } });

const response = await fetch(documentUrl, { headers: { accept: "application/json" } });
if (!response.ok) {
	throw new Error(`Failed to fetch OpenAPI document: ${String(response.status)}.`);
}
const upstream = normalize((await response.json()) as Record<string, unknown>);

if (values.update) {
	await writeFile(snapshotFilePath, upstream, { encoding: "utf-8" });
	console.log(`Updated ${snapshotFilePath}.`);
} else {
	const directory = await mkdtemp(join(tmpdir(), "openapi-"));
	try {
		const upstreamFilePath = join(directory, "upstream.json");
		await writeFile(upstreamFilePath, upstream, { encoding: "utf-8" });
		const snapshot = await readFile(snapshotFilePath, { encoding: "utf-8" });
		if (snapshot === upstream) {
			console.log("The upstream OpenAPI document matches the snapshot.");
		} else {
			spawnSync("git", ["diff", "--no-index", "--", snapshotFilePath, upstreamFilePath], {
				stdio: "inherit",
			});
			process.exitCode = 1;
		}
	} finally {
		await rm(directory, { force: true, recursive: true });
	}
}
