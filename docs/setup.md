# Local Setup & Verification

## Prerequisites

- **Node.js**: `>=22.13.0` (`.nvmrc` pins `24.2.0`)
- **Package manager**: `npm` with `package-lock.json` (single lockfile; do not mix lockfiles)

## Clean Install

```sh
npm run install:ci
```

`npm run install:ci` executes `npm ci` with `--workspaces=false --include=dev --include=optional --no-audit --no-fund` via `scripts/install-ci.mjs`.

## Build & Local D1 Bootstrap

Build the bundled client/worker/CSS assets and Cloudflare Worker output:

```sh
npm run build
```

Bootstrap a **fresh, disposable local D1 database** once (inspect existing tables before ever running on an existing machine; never replay `CREATE TABLE` over populated tables):

```sh
npm run db:local:setup
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_jittery_blue_marvel.sql
```

## Running Locally

- **Development server** (with live rebuilds of `src/client`, `src/shared`, `src/styles`):
  ```sh
  npm run dev
  ```
- **Local production Worker preview** (Wrangler + local D1 in `.wrangler/state`):
  ```sh
  npm start
  ```

## Verification Commands

- Lint: `npm run lint`
- Typecheck: `npm run typecheck`
- Client bundle only: `npm run build:client`
- Unit & local D1/DOM tests: `npm test`
- Full CI check: `npm run verify:ci`

## Execution Profiles

`scripts/execution-profile.mjs` checks `.sites-runtime/execution-profile.json` and defaults to `portable` on clean checkouts (using `vinext` directly). When `managed-linux` is configured by a host runner, `scripts/run-framework.mjs` delegates builds to `scripts/build-verified.sh` and `vite`.

## Environment Keys & Bindings (Names Only)

Do not commit secret values or live credentials.

| Name | Kind | Purpose |
| --- | --- | --- |
| `DB` | Cloudflare D1 binding | Required database binding for the `enquiries` table (`db/index.ts`). |
| `RATE_LIMITER` | Cloudflare Rate Limiting binding (optional) | Edge rate-limiter hook checked in `src/server/enquiries/rate-limit.ts`. |
| `CONNECTORS` | Cloudflare Service binding (optional) | Request-scoped connector context preserved by `worker/index.ts`. |
| `SITES_RUNTIME_ROOT` | Environment variable (optional) | Overrides local `.sites-runtime` path for Wrangler/Miniflare state. |
| `XDG_CONFIG_HOME` | Environment variable (optional) | Defaults to `<SITES_RUNTIME_ROOT>/xdg-config` in `scripts/tool-environment.mjs`. |
| `SITE_ORIGIN` | Optional config passed to `renderSiteHtml` | Must be a valid `https://` origin to emit `<link rel="canonical">`. |
| `PUBLIC_LAUNCH_APPROVED` | Optional config passed to `renderSiteHtml` | Only when explicitly `true` are `noindex, nofollow` robots directives omitted. |
| `VERCEL` / `FRAMEWORK_TARGET` | Deployment target selector | Set automatically by Vercel (`VERCEL=1`), switching `scripts/run-framework.mjs` to `next build` (`.next/`) instead of Cloudflare `vinext build` (`dist/`). |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_D1_DATABASE_ID`, `CLOUDFLARE_API_TOKEN` | Environment variables (optional, Vercel) | Used by `lib/cf-workers-vercel-shim.ts` when running on Vercel/Node to forward D1 queries over the Cloudflare D1 HTTP API. Without them, `POST /api/enquiries` and `POST /api/contact` fail closed with `503`. |
