# @acdh-oeaw/api-client-openatlas

## 0.2.0

### Minor Changes

- [#2](https://github.com/acdh-oeaw/api-client-openatlas/pull/2)
  [`7ad6394`](https://github.com/acdh-oeaw/api-client-openatlas/commit/7ad63940c6671a33e8fa8386ba1dcd1cd8e94c56)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - upgrade to `@acdh-oeaw/lib` v2, and
  require node.js 26.12

  - narrow errors with `error instanceof HttpError` instead of `HttpError.is(error)`. `HttpError`
    has `status`, `headers` and `body` instead of `response`
  - `getErrorDetails` is synchronous
  - `timeout` includes retries, and `attemptTimeout` limits each attempt
  - only safe methods are retried
  - export `RequestError`, `ParseError` and `isServiceUnavailableError`

## 0.1.0

### Minor Changes

- [`e858603`](https://github.com/acdh-oeaw/api-client-openatlas/commit/e858603e2d69cbad54fdbc20094d3661a5552b68)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - initial release, with api v1 and the
  0.4 endpoints which are still missing in v1
