# Nock + Cloudflare Workers Incompatibility Reproduction

This is a minimal reproduction case for the incompatibility between `nock` and Cloudflare Workers when using `@cloudflare/vitest-pool-workers`.

## Issue

When trying to use `nock` in a Cloudflare Workers project with vitest, the following error occurs:

```
[vitest-pool-workers] Failed to require "/path/to/node_modules/nock/lib/@mswjs/interceptors/presets/node" from "/path/to/node_modules/nock/lib/intercept.js?mf_vitest_no_cjs_esm_shim". To resolve this, try bundling the relevant dependency with Vite. For more details, refer to https://developers.cloudflare.com/workers/testing/vitest-integration/known-issues/#module-resolution

workerd/server/fallback-service.c++:152: error: Fallback service failed to fetch module

Error: No such module "/path/to/node_modules/nock/lib/@mswjs/interceptors/presets/node".
```

## Reproduction Steps

**Note: This reproduction requires pnpm. npm fails with a module resolution error.**

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Run the test:
   ```bash
   pnpm test
   ```

3. Observe the error related to `@mswjs/interceptors/presets/node` module not being found.

## Expected Behavior

The test should run successfully with nock mocking the HTTP request.

## Actual Behavior

The test fails to run due to nock's dependency on Node.js-specific modules that are not available in the Cloudflare Workers runtime environment.

## Environment

- nock: ^14.0.10
- @cloudflare/vitest-pool-workers: ^0.9.3
- vitest: 3.2.4
- Runtime: Cloudflare Workers (workerd)
