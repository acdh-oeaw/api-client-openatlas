---
"@acdh-oeaw/api-client-openatlas": minor
---

upgrade to `@acdh-oeaw/lib` v2, and require node.js 26.12

- narrow errors with `error instanceof HttpError` instead of `HttpError.is(error)`. `HttpError` has
  `status`, `headers` and `body` instead of `response`
- `getErrorDetails` is synchronous
- `timeout` includes retries, and `attemptTimeout` limits each attempt
- only safe methods are retried
- export `RequestError`, `ParseError` and `isServiceUnavailableError`
