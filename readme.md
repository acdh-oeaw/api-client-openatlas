# @acdh-oeaw/api-client-openatlas

TypeScript client for the [OpenAtlas](https://openatlas.eu) API.

- `@acdh-oeaw/api-client-openatlas`: API v1, currently a beta upstream.
- `@acdh-oeaw/api-client-openatlas/v0`: read-only endpoints of the 0.4 API which have no equivalent
  in v1 yet: entity details, network, ego network, chained events, and querying entities with
  geometries. Each will be removed when v1 supports it.

## Usage

```ts
import { getErrorDetails, searchEntities, type Config } from "@acdh-oeaw/api-client-openatlas";
import { getEntityDetails } from "@acdh-oeaw/api-client-openatlas/v0";

const config: Config = { baseUrl: "https://demo.openatlas.eu" };

try {
	const { data } = await searchEntities(config, { entityClass: "place", search: "vienna" });
	const entity = await getEntityDetails(config, { id: data.data[0].id });
} catch (error) {
	const details = getErrorDetails(error);
}
```

`endpoint.request(params)` returns a plain description of the request without sending it. It can be
used as query key, or with `resolveUrl` to get the url, e.g. for images:

```ts
useQuery({
	queryKey: [searchEntities.request(params)],
	queryFn: ({ signal }) => searchEntities(config, params, { signal }),
});

const src = String(resolveUrl(config, getFileThumbnail.request({ id })));
```

Failed requests throw a `RequestError`, e.g. `error instanceof HttpError && error.status === 404`.
The default timeout of 10 seconds includes retries and downloading the response, so increase it for
large responses, like `getNetwork`, or `queryEntities` without limit.

## Development

The v1 types are generated from a snapshot of the OpenAPI document
([`openapi/openatlas-v1.json`](./openapi/openatlas-v1.json)) with a minimal generator, which throws
on everything it does not support. The endpoint functions are hand-written.

The 0.4 types are hand-written based on actual responses, because the 0.4 OpenAPI document does not
match them.

When the v1 API changes:

1. `pnpm run openapi:check` compares the upstream OpenAPI document with the snapshot.
2. `pnpm run openapi:update` updates the snapshot and the types.
3. `pnpm run validate` fails when an endpoint or a query param is missing in the client.
4. `pnpm run test:integration` checks actual responses, including for undocumented fields.

Steps 1 and 4 use `https://demo-dev.openatlas.eu`, or the instance in `OPENATLAS_API_BASE_URL`. The
"API drift" workflow runs both on demand.
