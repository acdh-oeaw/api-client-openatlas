/**
 * Error details from API error responses.
 *
 * The backend responds with different error bodies:
 *
 * - most errors: `{ title, message, status, timestamp, url, details? }`
 * - validation errors in v1 (422): `[{ type, loc, msg, input, url, ctx? }]`. Note that the OpenAPI
 *   document calls the first field `type_`.
 * - validation errors in 0.4 (400): `{ message: { [param]: message } }`
 * - errors from a proxy, e.g. an html page
 */

import { HttpError } from "@acdh-oeaw/lib";

export interface FieldError {
	/** Error code, e.g. "int_parsing", `null` in 0.4. */
	code: string | null;
	/** Name of the invalid param, e.g. "limit". */
	field: string;
	message: string;
}

export interface ErrorDetails {
	/** Validation errors, empty for other errors. */
	fieldErrors: Array<FieldError>;
	/** Error message, `null` for validation errors and empty error responses. */
	message: string | null;
	status: number;
	/** Short summary of the error, e.g. "Entity not found", `null` when the response has none. */
	title: string | null;
	/** Raw response body, parsed as JSON if possible. */
	body: unknown;
}

/**
 * Reads the error details of an `HttpError`, returns `null` for other errors.
 *
 * `HttpError` only includes the first 4 KiB of the response body. Longer bodies cannot be parsed, and
 * are returned as text.
 *
 * @example
 * ```ts
 * try {
 *   await searchEntities(config, { limit: 1000 });
 * } catch (error) {
 *   const details = getErrorDetails(error);
 *   details?.fieldErrors; // [{ field: "limit", code: "less_than_equal", message: "..." }]
 * }
 * ```
 */
export function getErrorDetails(error: unknown): ErrorDetails | null {
	if (!(error instanceof HttpError)) return null;

	const { body: text, status } = error;
	const details: ErrorDetails = { body: null, fieldErrors: [], message: null, status, title: null };

	if (text.trim() === "") return details;

	let body: unknown;
	try {
		body = JSON.parse(text);
	} catch {
		return { ...details, body: text, message: text };
	}

	if (Array.isArray(body)) {
		return { ...details, body, fieldErrors: body.filter(isRecord).map(toFieldError) };
	}

	if (!isRecord(body)) return { ...details, body };

	const { message, title } = body;

	return {
		...details,
		body,
		fieldErrors: isRecord(message)
			? Object.entries(message).map(([field, value]) => ({
					code: null,
					field,
					message: typeof value === "string" ? value : JSON.stringify(value),
				}))
			: [],
		message: typeof message === "string" && message !== "" ? message : null,
		title: typeof title === "string" && title !== "" ? title : null,
	};
}

function toFieldError(error: Record<string, unknown>): FieldError {
	const { loc, msg, type } = error;
	return {
		code: typeof type === "string" ? type : null,
		/** Starts with the name of the param, followed by e.g. the tried type of a union. */
		field: Array.isArray(loc) && loc.length > 0 ? String(loc[0]) : "",
		message: typeof msg === "string" ? msg : "",
	};
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
