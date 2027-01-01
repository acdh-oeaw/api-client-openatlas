import type { Config } from "../../src/index.ts";

export const config: Config = {
	baseUrl: process.env.OPENATLAS_API_BASE_URL ?? "https://demo-dev.openatlas.eu",
	retries: 1,
	timeout: 30_000,
};
