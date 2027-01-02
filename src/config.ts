export interface Config {
	/** @example "https://demo.openatlas.eu" */
	baseUrl: URL | string;
	/**
	 * Timeout for each attempt in milliseconds, so an unresponsive server does not use up the whole
	 * `timeout`, leaving no time for retries.
	 */
	attemptTimeout?: number;
	/**
	 * Custom `fetch` implementation, e.g. to add authentication, caching or framework-specific
	 * options, or for mocking in tests.
	 *
	 * @default globalThis.fetch
	 */
	fetch?: typeof globalThis.fetch;
	/** Headers sent with every request. */
	headers?: HeadersInit;
	/**
	 * Retries for network errors, attempt timeouts, and http 408, 429, 500, 502, 503 and 504.
	 *
	 * @default 0
	 */
	retries?: number;
	/**
	 * Timeout for the whole request in milliseconds, including retries and reading the response.
	 *
	 * @default 10_000
	 */
	timeout?: number | false;
}

/** Per-request options, override the corresponding `Config` values. */
export interface RequestOptions {
	attemptTimeout?: number;
	headers?: HeadersInit;
	retries?: number;
	signal?: AbortSignal;
	timeout?: number | false;
}
