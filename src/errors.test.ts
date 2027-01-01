import * as assert from "node:assert/strict";
import { describe, it } from "node:test";

import { HttpError } from "@acdh-oeaw/lib";

import { getErrorDetails } from "./errors.ts";

function createError(body: string, status: number): HttpError {
	const request = new Request("https://api.test");
	return new HttpError(request, new Response(body, { status }));
}

describe("getErrorDetails", () => {
	it("returns null for other errors", async () => {
		assert.equal(await getErrorDetails(new Error("nope")), null);
	});

	it("reads message and title", async () => {
		const body = {
			message: "The requested entity does not exist.",
			status: 404,
			title: "Not found",
		};
		const error = createError(JSON.stringify(body), 404);
		assert.deepEqual(await getErrorDetails(error), {
			body,
			fieldErrors: [],
			message: "The requested entity does not exist.",
			status: 404,
			title: "Not found",
		});
		assert.deepEqual(await error.response.json(), body);
	});

	it("reads validation errors in v1", async () => {
		const body = [
			{
				input: "x",
				loc: ["caseStudy", "int"],
				msg: "Not an integer",
				type: "int_parsing",
				url: "",
			},
		];
		const details = await getErrorDetails(createError(JSON.stringify(body), 422));
		assert.deepEqual(details?.fieldErrors, [
			{ code: "int_parsing", field: "caseStudy", message: "Not an integer" },
		]);
		assert.equal(details.message, null);
	});

	it("reads validation errors in 0.4", async () => {
		const body = { message: { show: "nope is not a valid choice." } };
		const details = await getErrorDetails(createError(JSON.stringify(body), 400));
		assert.deepEqual(details?.fieldErrors, [
			{ code: null, field: "show", message: "nope is not a valid choice." },
		]);
		assert.equal(details.message, null);
	});

	it("handles empty and non-json bodies", async () => {
		assert.equal((await getErrorDetails(createError("", 500)))?.message, null);
		assert.equal((await getErrorDetails(createError("Bad gateway", 502)))?.message, "Bad gateway");
		assert.equal((await getErrorDetails(createError("null", 500)))?.body, null);
	});
});
