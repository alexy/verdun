# Verdun Public Surface

Verdun's reusable app contract is intentionally smaller than its repository tree. External apps should import only the package subpaths and Rust SDK facade listed here. Other files are implementation detail unless they are promoted into this document and `package.json` exports together.

For the full app-package shape, see `EXTERNAL_APP.md`.

## JavaScript, TypeScript, and CSS Exports

These package subpaths are the supported external app surface:

- `@querygraph/verdun/frontend/auth-ui`: framework-neutral DOM authentication UI. `mountVerdunAuth` owns the generic `Sign up` / `Log in` intent and method flow, including email registration, password login, existing-account email-code login, challenge completion, and an optional app-mounted provider control. `mountVerdunProviderAuth` offers a single provider-only sign-in flow with loading, retry, duplicate submission prevention, and cancellation on teardown. Apps inject the provider control, credential exchange, product continuation copy, error mapping, and post-authentication behavior. See [the consumer guide](EXTERNAL_APP.md#provider-only-sign-in) for the adapter contract.
- `@querygraph/verdun/frontend/auth-style.css`: scoped styles for the framework-neutral authentication UI.
- `@querygraph/verdun/frontend/photo-upload`: dependency-free browser photo picker, with file/paste/drop, accessible preview/description/removal, and serializable `PhotoDraft` values. `mountPhotoPicker` accepts `photo`, `onChange`, optional `onError` (empty string clears errors), and `onBusyChange`; its controller exposes `getPhoto`, `isBusy`, and `destroy`. JPEG/PNG/WebP inputs up to 20 MiB become metadata-free JPEG drafts of at most 1 MiB and 2048 pixels on either edge. A newer selection, removal, or destruction cancels delivery of older asynchronous results.
- `@querygraph/verdun/frontend/photo-style.css`: scoped styles for the framework-neutral photo picker.
- `@querygraph/verdun/media/photo`: server-side `normalizePhotoDataUrl`, `normalizePhotoAlt`, and `PhotoValidationError`. Strict base64 JPEG/PNG/WebP input is limited to 2 MiB and 40 million pixels; actual format validation and decoding precede orientation correction and WebP re-encoding (2048-pixel edge, metadata removed, at most 2 MiB). The result includes `buffer`, `contentType`, `width`, `height`, `bytes`, and `sha256`. Apps install the optional `sharp` peer and own authentication, authorization, rate limits, storage, URLs, and deletion.
- `@querygraph/verdun/frontend/workbench-ui`: shared Vue workbench controls.
- `@querygraph/verdun/frontend/workbench-view`: shared workbench filtering/count/coverage composable and TypeScript workbench types.
- `@querygraph/verdun/frontend/workbench-style.css`: shared workbench shell and component CSS.
- `@querygraph/verdun/frontend/ontology-ui`: the reusable Vue three-tier topic chooser (`TopicTierPicker`) over `@querygraph/ontology`'s navigator.
- `@querygraph/verdun/frontend/ontology-view`: the `useTopicNavigator` composable and re-exported navigator types. Ontology data engineering (normalization, matching, seed, extraction) lives in `@querygraph/ontology`; Verdun owns only the interactive selection layer (see that repo's ONTOLOGY.md).
- `@querygraph/verdun/accounts/account-types`: reusable account, tier, capability, and usage-window types for Verdun-backed apps.
- `@querygraph/verdun/accounts/email-auth`: email/password registration and sign-in, one-time link-or-code verification, passwordless sign-in, password reset, rate limiting, and verified-email identity linking.
- `@querygraph/verdun/accounts/google`: Google Identity Services credential verification for Google account bootstrap.
- `@querygraph/verdun/accounts/http`: Verdun account session cookie helpers and account-tier parsing.
- `@querygraph/verdun/accounts/plan-email`: application-owned plan-transition confirmation delivery through Verdun's transactional email transport, backed by claimable transition delivery state.
- `@querygraph/verdun/accounts/plan-store`: SQL-backed application and plan-family catalog operations, prices and billing customers, manual and provider subscriptions, ordered/idempotent provider events, effective-plan lookup, transition history, and transition-delivery claims.
- `@querygraph/verdun/accounts/plan-types`: reusable application, plan-family, plan, price, billing-customer, subscription, provider-event, transition, entitlement, and delivery-state types.
- `@querygraph/verdun/accounts/store`: `withVerdunAccountTransaction(env, run)` runs dependent parameterized queries on one Neon connection. Its `VerdunQuery` adapter supports the plan store and application SQL and rolls everything back if the callback throws. Use the HTTP client for independent calls. SQL-backed account, linked-identity, session, usage, and bootstrap-admin store operations, plus the `VerdunAccountRow` SQL row type consumed by `verdunAccountFromRow`.
- `@querygraph/verdun/accounts/workspaces`: application-scoped workspace, membership, invitation, acceptance, and generic role persistence primitives. `createVerdunWorkspaceCodeStore` supports [explicit one-use codes](EXTERNAL_APP.md#code-based-workspaces), scoped revocation and membership grants in compatible app-owned tables. Apps define role meaning and feature authorization.
- `@querygraph/verdun/domains/vercel`: dependency-free Vercel project-domain client with explicit configuration/fetch injection, attach/refresh/detach operations, paginated project-domain listing, provider-neutral snapshots/DNS records, and typed errors. It always addresses projects by immutable ID, does not infer ownership from cross-project conflicts, and confirms the configured project before treating a detach `not_found` response as idempotent success.
- `@querygraph/verdun/api/public/http`: reusable Vercel-style request/response helpers. `sendJson`/`sendText` take an optional `{ cache: 'public' | 'private' | false }` option — the default keeps the shared-cache header (`s-maxage=15, stale-while-revalidate=60`), `'private'` sends `private, no-store` for authenticated responses, and `false` sets no cache-control header.
- `@querygraph/verdun/api/public/workbench-local-adapter`: local fallback adapter registration types.
- `@querygraph/verdun/email`: provider-agnostic transactional email transport (`EmailSender`, authenticated SMTP/STARTTLS adapter, Resend adapter, log fallback, `getEmailSender`/`emailConfigured`/`emailFrom`/`maskEmailAddress`). Apps own templates, recipients, and purpose-specific From addresses. Forced providers fail closed when their credentials are incomplete; unforced configuration prefers SMTP, then Resend, then masked development logging. See `A-SENDMAIL.md` for the reusable Sendmail deployment pattern.
- `@querygraph/verdun/svix`: dependency-free Svix webhook signature verification (e.g. for Resend webhooks), with replay protection via a timestamp tolerance window (default 300s; override with `verifySvixSignature(..., { toleranceSeconds })`).
- `@querygraph/verdun/db/public/account-migrations`: reusable Verdun account, linked-identity, email-auth, session, usage, application/plan-family catalog, subscription, provider-event, and plan-transition migration manifest.
- `@querygraph/verdun/db/public/workbench-migrations`: generic workbench migration manifest.
- `@querygraph/verdun/scripts/public/check-deployed`: deploy/readiness checker entrypoint for external app wrappers.
- `@querygraph/verdun/scripts/public/database-reload-handoff`: redacted database reload handoff writer plus shared cargo export and Node SQL apply command constructors for generic and app-specific loaders.
- `@querygraph/verdun/scripts/public/deploy-workbench-database`: generic workbench database deploy/preflight entrypoint with handoff artifact support.
- `@querygraph/verdun/scripts/public/deploy-profile-contract`: deploy-check profile validator for external app profile modules.
- `@querygraph/verdun/scripts/public/test-loader`: TypeScript compatibility-smoke loader contract.
- `@querygraph/verdun/scripts/public/workbench-apply-sql`: generic workbench SQL validation/apply entrypoint for external app wrappers.
- `@querygraph/verdun/scripts/public/workbench-api-modules`: generic workbench API module manifest for app compatibility smokes.
- `@querygraph/verdun/package.json`: package metadata for tools that need to locate the installed Verdun package root.

The implementation directories behind those exports are still Verdun-owned. Apps should not import `@querygraph/verdun/src/core/`, `@querygraph/verdun/api/core/`, `@querygraph/verdun/db/core/`, `@querygraph/verdun/scripts/core/`, or raw component files directly.

The legacy `verdun_account.tier` field remains part of the account compatibility contract for existing consumers. New commercial state should use application- and family-scoped plans and subscriptions instead, so one account can hold independent plans across products and plan families. Treat application authorization roles as app-owned state rather than inferring administrative authority from a paid plan.

## Rust Crawler SDK

External crawler crates should depend on `verdun-crawler` and import through:

- `verdun_crawler::sdk`

The SDK facade re-exports the stable crawler instance registration, runtime, source adapter, source-run reporting, artifact inventory, run-manifest, cache, HTTP fetch, and generic snapshot contracts. The crate's `core`, `instances`, and `runtime` modules are internal.

## Rust CLI

External Rust CLIs can depend on the public `verdun-cli` crate and import `verdun_cli`. It provides the neutral persisted-token profile format, config read/write helpers, bearer-authenticated JSON requests, and database/crawler/account report mapping. The `verdun` binary uses `/api/workbench/health` by default, which is the public health contract already implemented by the generic workbench. Product CLIs retain product-specific routes and commands; Suffix uses these persistence and authenticated-request primitives rather than duplicating them.

Consumers must declare an exact released dependency from crates.io (for example, `verdun-cli = "=0.1.0"`), not a sibling-path dependency. That fixed crate boundary means a Verdun regression cannot change an already-resolved Suffix build; upgrading Verdun is an explicit consumer change.

## Module boundaries

The package surface is a set of independent modules; importing one must not
force the runtime footprint of another:

- **accounts / plans / email / domains** — server-side; no UI dependencies.
- **auth frontend** (`frontend/auth-ui`, `frontend/auth-style.css`) —
  browser-only and framework-neutral; it has no Vue, ontology, or server-account
  dependency and calls only app-injected adapters.
- **photo frontend** (`frontend/photo-upload`, `frontend/photo-style.css`) —
  browser-only, dependency-free, and framework-neutral. It does not import
  server image processing, accounts, Vue, or the ontology.
- **photo media** (`media/photo`) — server-only, with the optional `sharp`
  peer required only by apps that normalize photo uploads. Accounts-only
  and frontend-only consumers do not install it. It does not own storage
  credentials, routes, authentication, or app-specific media records.
- **workbench frontend** (`frontend/workbench-*`) — Vue; `vue` is an optional
  peer dependency, required only by apps that mount Verdun UI.
- **ontology frontend** (`frontend/ontology-ui`, `frontend/ontology-view`) —
  Vue plus `@querygraph/ontology`, both optional peers. Apps that use the
  topic chooser declare and pin `@querygraph/ontology` themselves (exact
  commit or release); accounts-only or workbench-only consumers never
  install it.
- **api/db/scripts public helpers** — server-side, dependency-light.

No Verdun module may import across these boundaries (for example, ontology UI
must not touch accounts, and accounts must not import Vue components). New
exports declare which module they belong to in this document.

## Consumer Rule

External apps consume this surface as a package dependency. App behavior, routes, crawler instances, deploy profiles, publishing workflows, generated data, and compatibility SQL remain app-owned.

- `@querygraph/verdun/scripts/public/traffic-defense`: `readRateLimitRule` builds reviewable fixed-window GET/HEAD route rules with explicit prefixes, thresholds, counting keys, and optional persistent actions. Defaults to GET and log-only evaluation. `crawlerDefenseRules` returns an ordered repeat-crawler rate rule followed by a product-token deny rule; apps supply the crawler tokens. Tokens are deny signals, never verified identities or bypass credentials. Persistent bans are IP-wide, so reserve them for identified crawler cohorts. `invalidQueryRule` rejects present malformed query values on explicit public read routes; apps supply anchored patterns and must preserve legitimate navigation. Apps own thresholds, provider feature checks, managed AI category settings, existing-rule reconciliation, and publication. Never supplies a blanket root match, credentials, or network deny lists.
- `@querygraph/verdun/traffic/public-read-cache`: bounded per-process public reads with coalescing, freshness, bounded stale-on-transient-error fallback, and retry cooldown. Never use for private or account-dependent results. Callers provide isolated canonical keys and classify retryable failures. Capacity rejection is `PublicReadCapacityError`; apps map it to a temporary-unavailable response. This supplements distributed limits and CDN caching.
