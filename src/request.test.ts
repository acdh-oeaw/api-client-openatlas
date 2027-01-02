import * as assert from "node:assert/strict";
import { describe, it } from "node:test";

import { HttpError, TimeoutError } from "@acdh-oeaw/lib";

import type { Config } from "./config.ts";
import { send, type RequestDescriptor } from "./request.ts";

const descriptor: RequestDescriptor<unknown> = { method: "GET", path: "/x", responseType: "json" };

function createConfig(respond: (init: RequestInit, count: number) => Response): Config {
	let count = 0;
	return {
		baseUrl: "https://api.test",
		async fetch(_input, init = {}) {
			return respond(init, ++count);
		},
	};
}

describe("send", () => {
	it("returns blobs with the content type of the response", async () => {
		const config = createConfig(
			() => new Response("abc", { headers: { "content-type": "image/png" } }),
		);
		const { data } = await send<Blob>(config, {
			method: "GET",
			path: "/x",
			responseType: "blob",
		});
		assert.ok(data instanceof Blob);
		assert.equal(data.type, "image/png");
		assert.equal(await data.text(), "abc");
	});

	it("returns the requested response headers", async () => {
		const config = createConfig(() => Response.json({}, { headers: { "x-a": "1", "x-b": "2" } }));
		const { headers } = await send(config, { ...descriptor, responseHeaders: ["x-a", "x-c"] });
		assert.deepEqual(headers, { "x-a": "1", "x-c": null });
	});

	it("merges headers, where options override the descriptor and config", async () => {
		const config = createConfig((init) => {
			return Response.json(Object.fromEntries(new Headers(init.headers)));
		});
		const { data } = await send(
			{ ...config, headers: { a: "config", b: "config", c: "config" } },
			{ ...descriptor, headers: { b: "descriptor", c: "descriptor" } },
			{ headers: { c: "options" } },
		);
		assert.deepEqual(data, {
			a: "config",
			accept: "application/json",
			b: "descriptor",
			c: "options",
		});
	});

	it("sends json and form data", async () => {
		const bodies: Array<unknown> = [];
		const config = createConfig((init) => {
			bodies.push(init.body);
			return Response.json(null);
		});
		const formData = new FormData();
		await send(config, { ...descriptor, body: { a: 1 }, method: "POST" });
		await send(config, { ...descriptor, body: formData, method: "POST" });
		assert.deepEqual(bodies, ['{"a":1}', formData]);
	});

	it("throws http errors, and retries when configured", async () => {
		const respond = (_init: RequestInit, count: number) => {
			return count === 1 ? new Response("busy", { status: 503 }) : Response.json("ok");
		};
		await assert.rejects(send(createConfig(respond), descriptor), (error) => {
			assert.ok(error instanceof HttpError);
			assert.equal(error.status, 503);
			assert.equal(error.body, "busy");
			return true;
		});
		const { data } = await send(createConfig(respond), descriptor, { retries: 1 });
		assert.equal(data, "ok");
	});

	it("applies the timeout to reading the response", async () => {
		const config: Config = {
			baseUrl: "https://api.test",
			async fetch(_input, init) {
				return new Response(
					new ReadableStream({
						start(controller) {
							init?.signal?.addEventListener("abort", () => {
								controller.error(init.signal?.reason);
							});
						},
					}),
				);
			},
			timeout: 20,
		};
		await assert.rejects(send(config, descriptor), TimeoutError);
	});
});
