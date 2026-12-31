# Changelog

Entries are keyed by package version from `0.1.1` onward; the dated entries under the `0.1.0` heading predate version-keyed releases.

## Unreleased

## 0.9.0 (2026-12-30)

- Added a framework-neutral provider sign-in panel with retry, cancellation and duplicate submission handling.
- Added a workspace store for single-use invitations and scoped member grants in application-owned tables. Existing email-based workspaces remain independent.
- Added interactive account transactions for atomic plan transitions and application writes. Plan operations accept a parameterized query interface.
- Included public traffic rule builders and a bounded cache for anonymous reads in the package contract.

## 0.8.0 (2026-10-02)

- Added a dependency-free photo picker with shared file/paste/drop interaction, preview, replacement, removal, descriptions, stable file inputs, and guarded asynchronous selection. Browser drafts are oriented, stripped of metadata, and bounded to 1 MiB/2048 pixels for app-owned local persistence.
- Added the independent `media/photo` server module: strict base64 and real-format validation, 2 MiB/40-million-pixel input limits, orientation correction, metadata stripping, WebP output, and content hashes. `sharp` is an optional peer, leaving accounts-only and browser-only imports independent.
- Added real-decoder and browser interaction smokes covering image formats, malformed/spoofed input, size limits, EXIF/GPS removal, orientation, and stale selection/removal behavior.

## 0.7.3 (2026-08-31)

- Kept keyboard focus inside the framework-neutral auth flow across intent, method, pending, error, and email-challenge renders; challenge screens now focus the code field and pending screens retain an Escape-capable focus target.

## 0.7.2 (2026-08-31)

- Published the framework-neutral auth entrypoint as compiled JavaScript plus declarations, so NodeNext consumers can import it without compiling TypeScript from `node_modules`; the public-surface smoke now imports the packaged subpath directly.

## 0.7.1 (2026-08-31)

- Kept an unavailable provider control hidden while an email authentication request is pending, avoiding an empty provider hint and divider during the immediate progress state.

## 0.7.0 (2026-08-31)

- Added `@querygraph/verdun/frontend/auth-ui` and `@querygraph/verdun/frontend/auth-style.css`: a framework-neutral, scoped DOM authentication flow with canonical `Sign up` and `Log in` intents, email registration, password and existing-account login-code methods, privacy-safe challenge completion, immediate pending states, optional Google mounting, and app-injected adapters and continuation copy.
- Changed passwordless authentication email action copy from “Sign in” to the canonical “Log in” terminology without changing protocol purpose identifiers or server function names.
- Added optional Vue ontology navigator exports for shared three-tier topic selection without coupling account-only consumers to Vue or `@querygraph/ontology`.
- Added LinkedIn as a verified identity provider with normalized-email account linkage alongside Google and email identities.
- Added authenticated SMTP delivery with mandatory-by-default STARTTLS,
  purpose-specific From addresses, explicit envelope alignment, fail-closed
  provider configuration, and a generalized Sendmail/Vercel operations runbook.
- Added a committed FirstPair contract for non-replacing desktop and mobile
  vault candidates using Verdun's existing builders and strict validators.
- Exposed the mobile validator at the repository publishing boundary so shared
  publication dry runs cannot silently omit the mobile semantic gate.

## 0.5.1 (2026-08-01)

- Made administrator Vercel domain attachment retries idempotent when Vercel returns either `400` or `409`: neither response proves ownership, and Verdun still requires an exact hostname lookup whose project ID matches the configured immutable project before accepting the existing attachment.

## 0.5.0 (2026-07-17)

- Added `@querygraph/verdun/accounts/workspaces`: application-scoped workspace ownership, generic role memberships, email-bound invitations, and authenticated invitation acceptance.
- Added `0007_workspaces.sql` to the public account migration manifest. Applications define their own roles and permissions while reusing Verdun identity, membership, and invitation state.

## 0.4.0 (2026-07-15)

- Added `@querygraph/verdun/domains/vercel`, a dependency-free Vercel project-domain client with explicit configuration and fetch injection, neutral snapshots/DNS records/errors, attach/refresh/detach, and automatic cursor pagination for project-domain lists.
- Preserved fail-closed domain safety: projects are addressed and response-checked by immutable ID; `409`/`403` conflicts never prove ownership; attach retries accept an existing domain only after an exact project-domain lookup; detach `404/not_found` is idempotent only after an independent project identity check.
- Added `smoke:vercel-domains` for live-response-shape simulation covering recommended A/TXT/CNAME records, pending verification, conflicts, detach scope validation, response mismatch rejection, and multi-page listing.

## 0.3.0 (2026-07-14)

- Added `@querygraph/verdun/accounts/plan-types`, `@querygraph/verdun/accounts/plan-store`, and `@querygraph/verdun/accounts/plan-email` for application/family plan catalogs, prices and billing customers, manual and provider subscriptions, effective-plan lookup, transition history, and claimable confirmation delivery.
- Added `0006_application_plans.sql` to the public account-migration manifest. It stores application-scoped plan families and entitlements, provider-event idempotency and ordering, one subscription per account/application/family, and durable plan-transition delivery state.
- Kept `verdun_account.tier` unchanged as an existing-consumer compatibility surface. New products can hold independent plans across applications and plan families without coupling paid-plan changes to app-owned authorization roles.
- Added `smoke:plans` and expanded the public-surface smoke to cover the plan exports, migration manifest, schema contract, manual assignment transaction, default resolution, provider event ordering, and confirmation delivery.

## 0.2.0 (2026-07-14)

- Added `@querygraph/verdun/accounts/email-auth` for email/password registration and sign-in, passwordless sign-in, password reset, and one-time verification by either a link or six-digit code. Challenges are short-lived, attempt-limited, rate-limited, superseded after reissue, and consumed atomically with session creation.
- Added linked Google and email identities. A newly verified provider identity joins the existing account only when its normalized verified email matches; an existing provider subject presented with a different email, or two accounts competing for one identity, is rejected as an identity conflict.
- Added the `0005_multi_identity_auth.sql` account migration to the public account-migration manifest, including linked identities, hashed authentication challenges, and hashed rate-limit buckets.
- Email-auth consumers must supply a stable `VERDUN_AUTH_PEPPER` of at least 32 characters. Production email delivery should set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, and a verified `EMAIL_FROM`; the automatic log sender remains a development fallback only.

## 0.1.1 (2026-07-03)

- Licensed the package under MIT (`LICENSE`, `package.json`, `Cargo.toml`).
- Hardened `@querygraph/verdun/svix`: `verifySvixSignature` now rejects webhooks whose `svix-timestamp` differs from the current time by more than a tolerance window (default 300 seconds, matching the official Svix libraries; too-old and too-far-future both fail), closing a webhook replay hole. Override via the new optional `{ toleranceSeconds }` options argument (backward compatible).
- Hardened `@querygraph/verdun/email`: `getEmailSender()` now throws `email_provider_misconfigured` when `EMAIL_PROVIDER=resend` is forced without `RESEND_API_KEY` (auto-detection without `EMAIL_PROVIDER` still falls back to the log sender gracefully); the log sender masks recipient addresses (`a***@domain.com`, helper exported as `maskEmailAddress`); the Resend fetch aborts after 15s (`resend_send_timeout`) instead of hanging.
- Exported `VerdunAccountRow` from `@querygraph/verdun/accounts/store` — the SQL row shape consumed by `verdunAccountFromRow`, previously private, so consuming apps no longer re-declare it.
- `sendJson`/`sendText` in `@querygraph/verdun/api/public/http` accept an optional `{ cache: 'public' | 'private' | false }` option: default preserves the historical `s-maxage=15, stale-while-revalidate=60` header, `'private'` sends `private, no-store` for authenticated responses, `false` sets no cache-control header. Backward compatible.
- Moved `vue` from `dependencies` to `peerDependencies` (`^3.5.0`, with a devDependency copy for the repo's demo app and builds) so consuming apps never risk a duplicate Vue copy. `@lucide/vue` stays a regular dependency (leaf icon library, no singleton hazard).
- Slimmed the published tarball: dropped the demo app shell (`src/App.vue`, `src/main.ts`, `src/components/AppHeader.vue`) and repo-only scripts/smokes; kept everything the exports map, declaration maps, and public script entrypoints reference (including `scripts/smoke-account-store.mjs`, the public account-store contract smoke, and `scripts/smoke-generic-loader-sql.mjs`, invoked by the exported `workbench-apply-sql`). `CHANGELOG.md` now ships in the tarball.
- Fixed the public-surface smoke: `expectedExports` now includes the `./email` and `./svix` package exports, so `smoke:public-surface` passes again on main.

## 0.1.0 "Allendale" (2026-06-26)

First public npm release (`@querygraph/verdun@0.1.0`): the app-neutral workbench/accounts/email/svix package surface. The dated entries below record the work that led up to it.

## 2026-06-21

- Added SDK-exported crawler progress events (`CrawlerProgressSink`, `CrawlerProgressEvent`) with default JSONL/latest files plus optional pretty stderr progress bars for long-running app crawlers.
- Added SDK-exported crawler checkpoint state (`CrawlerCheckpointStore`, `CrawlerCheckpointState`, `CrawlerCheckpointUnit`) so app crawlers can persist completed unit payloads and resume after timeouts.
- Reworked active Verdun smokes to assert generic demo-only bundled surfaces instead of carrying app-specific migration-era names, and cleaned stale app-instance directories from the working tree.
- Hardened Verdun's public-surface smoke around the reusable account exports, including the expected account type, Google auth, session cookie, SQL store symbols, and `smoke:account-store` package command.

## 2026-06-19

- Added public JavaScript reload command constructors (`cargoRunCommand`, `nodeApplySqlCommand`) so generic and app-specific database deploy wrappers can share redacted command envelopes in handoff artifacts.
- Added Rust SDK database reload handoff types (`DatabaseReloadHandoff`, `DatabaseReloadCommandSet`) so app-owned Rust loaders can emit redacted reload receipts with the same shape as Verdun's JS deploy tooling.
- Extracted the redacted database reload handoff helpers into the public `verdun/scripts/public/database-reload-handoff` surface so generic and app-specific database loaders can share handoff writing and database URL redaction.
- Added lower-level generic source-run constructors `SourceRun::new` and `SourceRun::with_counts` so external app crawlers can reuse Verdun's source-run shape even when their source metadata does not come directly from `SourceConfig`.
- Added the first generic source-adapter SDK contract: `SourceAdapter`, `SourceAdapterContext`, `SourceAdapterOutput`, `SourceRun::from_records`, `SourceRun::error`, `SourceRun::skipped`, and `project_counts_for_records`; Verdun's demo crawler now uses this public adapter contract instead of a private demo-only trait.
- Added generic crawler artifact inventory support: `ArtifactSpec`, `ArtifactInventory`, `ArtifactInventoryEntry`, `ArtifactInventorySummary`, and `CrawlerRunManifest.artifact_inventory` now let app crawlers report required output existence, byte counts, modified times, and missing-required counts in shared run manifests.
- Added generic workbench database reload handoff support: `deploy-workbench-database --handoff-out` writes redacted snapshot/SQL/migration/deployed-check metadata, and public script subpaths now expose generic DB deploy/apply helpers to external apps.
- Added generic HTTP fetch metadata helpers: `HttpFetchMetadata`, `HttpFetch<T>`, text/JSON fetch helpers, status-preserving fetch helpers, and `probe_http_status`; Verdun demo adapters now use them for HTTP JSON and status diagnostics.
- Added generic JSON cache audit SDK primitives: `CacheNamespacePolicy`, `JsonCacheNamespaceAudit`, `JsonCacheAudit`, `audit_json_cache`, and `is_cache_metadata_path`, covering payload/metadata/temp/corrupt-file counts, metadata coverage, byte counts, age summaries, and app-supplied namespace freshness policies.
- Added generic crawler freshness assessment support: `FreshnessStatus`, `FreshnessPolicy`, `FreshnessAssessment`, and `collect --fresh-after-hours` now let app crawlers report `snapshot_freshness` in shared run manifests.
- Added generic crawler run manifest support: `CrawlerRunManifest`, `CrawlerOutputPaths`, `SourceRunSummary`, and `collect --run-manifest-out` now let external app crawlers emit shared lifecycle metadata for instance/config/output paths, run mode, record counts, source-run status counts, and collection-plan counts.
- Added SDK-exported crawler cache/output primitives: `JsonDiskCache`, `CacheRead`, `write_pretty_json`, and `write_text`, with tests covering deterministic cache paths, miss/hit behavior, and parent-directory creation.
- Switched Verdun crawler runtime collection/export output writes to the shared artifact helpers, giving external app crawlers a concrete cache/output SDK surface before Example property app adopts the generic crawler registration path.

## 2026-06-18

- Updated Verdun docs to state the completed core/app ownership split plainly: Verdun owns the reusable demo core, while Example publication app and Example property app own their app, crawler, deploy, and compatibility behavior as external consumers.
- Removed the deleted bundled-proof module export from the public workbench API module manifest and added public-surface smoke coverage so external apps cannot consume Verdun instance-proof internals.
- Replaced Verdun's bundled Example property app crawler proof with a neutral `demo` crawler instance and fixtures, leaving Example property app crawling parent-owned under `apps/example_property_app/`.
- Removed the bundled Example property app frontend instance, deploy-check profile, Vercel route, and workbench smoke from Verdun; Example property app app/deploy behavior now belongs to the parent `@example_property_app/instance` package.
- Added a neutral bundled `demo` workbench instance and deploy profile at `/demo/`, making Verdun's default proof app generic instead of Example property app-specific.
- Documented that Example property app now has an external parent-workspace crawler crate/config/fixture copy registered through the Verdun crawler SDK.
- Documented that Example property app now has an external parent-workspace Vite app/pilot snapshot copy using Verdun public frontend subpaths.
- Added `frontend/workbench-view.ts` as the public frontend view-model/type export for external apps that want Verdun filtering, counts, coverage, and `WorkbenchSnapshot` contracts without importing `src/*` internals.
- Documented that Example property app's deploy-check profile now has an app-owned parent workspace copy.
- Noted the new parent-owned `apps/example_property_app/` extraction anchor in Verdun app-state docs, so core-side resumption points at the externalization checklist.
- Added `EXTERNAL_APP.md` as the reusable app-package guide for Verdun consumers, covering frontend, API, database, deploy-profile, crawler, and check ownership boundaries.
- Added `scripts/public/deploy-profile-contract.mjs` so external apps can validate Verdun deploy-check profile metadata through a public package subpath, and made the shared profile registry apply the same validator to bundled and external profiles.
- Trimmed Example publication app publication operations out of Verdun's README so the core docs now focus on reusable workbench, deployment, database, crawler, and public-surface contracts.
- Added `PUBLIC_SURFACE.md` plus `smoke:public-surface` so Verdun's documented external package subpaths, real exported files, and `package.json` exports stay aligned.
- Added neutral `verdun-crawler` package metadata and documented that final publishing still needs a repository and license/license-file decision.
- Updated Verdun app-state docs to match Example publication app's app-owned runtime env boundary: `GARBAGE_*` names are app controls and Verdun-prefixed names are bridge internals only.
- Made `verdun-crawler` expose its reusable Rust API through the `verdun_crawler::sdk` facade only, keeping `core`, `instances`, and `runtime` as crate-internal modules and routing the bundled binary through the SDK.
- Corrected top-level Verdun docs to describe Example publication app as an external parent-workspace app package rather than a resident Verdun proof instance, with smoke coverage rejecting the stale wording.
- Corrected Verdun README/APP legacy Example publication app publication compatibility examples to use the app-owned `/tmp/example_publication_app-publication-load.sql` path, and added smoke coverage rejecting the old Verdun-named publication temp path in active docs.
- Added `db/public/workbench-migrations.mjs` as the external app migration manifest for Verdun's reusable workbench database schema, leaving `db/core` as an internal source of truth.
- Added package `exports` for Verdun's public JS/CSS app surface so external apps can import `verdun/frontend/*`, `verdun/api/public/*`, `verdun/db/public/*`, and `verdun/scripts/public/*` subpaths instead of filesystem-relative paths.
- Added `crawler/README.md` to document Verdun's reusable crawler SDK/runtime boundary and the external app registration pattern.
- Added `scripts/public/test-loader.mjs`, `scripts/public/workbench-api-modules.mjs`, and `scripts/public/check-deployed.mjs` as external app entrypoints, leaving `scripts/core` as the internal implementation layer for reusable test/deploy helpers.
- Removed the remaining Verdun smoke-script reads of `../apps/example_publication_app/*`; Example publication app-specific crawler and browser-smoke ownership checks now belong to the external app verifier.
- Added `crawler/src/sdk.rs` as the public Rust crawler SDK facade for external app crawlers, re-exporting the stable instance, runtime, and generic snapshot contract without requiring consumers to import `core` or `instances` internals.
- Added `api/public/http.ts` and `api/public/workbench-local-adapter.ts` as external app API entrypoints, so consumers do not import Verdun `api/core/*` internals directly.
- Added `frontend/workbench-ui.ts` and `frontend/workbench-style.css` as external app entrypoints for shared workbench presentation, so consumers do not import Verdun `src/core/*` frontend files directly.
- Documented Example publication app-owned runtime environment names (`GARBAGE_STATIC_SNAPSHOT_FILE`, `GARBAGE_LOCAL_STATE_FILE`, and `GARBAGE_DEPLOYED_URL`) as the app-facing controls, with Verdun-prefixed names treated as compatibility fallbacks.
- Added `scripts/public/workbench-api-modules.mjs` as the external manifest for compatibility smokes that need Verdun workbench API module paths without hardcoding internal filenames in external apps.
- Added `scripts/public/test-loader.mjs` as the external test-loader contract for apps that need to run compatibility smokes against Verdun TypeScript while supplying their own Vite/module resolution.
- Added `scripts/public/check-deployed.mjs` as the external entrypoint for apps that reuse Verdun deployment checks.
- Added `db/public/workbench-migrations.mjs` as the external migration manifest for Verdun's reusable workbench database schema.
- Added `api/public/workbench-local-adapter.ts` as the external type entrypoint for apps that register local workbench fallback adapters without importing Verdun workbench internals.
- Added core frontend reuse entrypoints for shared workbench UI and CSS (`src/core/workbench-ui.ts` and `src/core/workbench-style.css`) so external apps can import Verdun workbench presentation without reaching into raw component/style files.
- Corrected README/APP publishing-path docs so Example publication app Grust audits, source-gap reviews, and Ulysses exports point at parent-owned `apps/example_publication_app/data/` outputs instead of legacy Verdun `crawler/data/` paths.
- Removed tracked Example publication app crawler/publication artifacts from Verdun `crawler/data/` and `public/data/`, ignored those legacy paths, and added smoke coverage to reject their return.
- Changed standalone `smoke:db-apply` and `smoke:db-deploy` to generate the default demo generic snapshot and SQL instead of falling back to a missing or Example publication app-shaped static snapshot.
- Refreshed `README.md` and `APP.md` to describe Verdun as the neutral demo bundled core and Example publication app as an external app-owned consumer for frontend, API, crawler, and deployment checks.
- Exported `verdun-crawler` as a library/runtime, made Verdun's crawler binary a thin wrapper, and removed the hardcoded Example publication app external crawler include.
- Changed Verdun's bundled crawler registry to demo-only; Example publication app now owns `apps/example_publication_app/crawler/Cargo.toml` and registers its crawler against Verdun from the app package.
- Changed external deploy-profile discovery from a hardcoded Example publication app path to `VERDUN_EXTERNAL_DEPLOY_CHECK_PROFILE_MODULES`; Example publication app now owns its deployed-check wrapper.
- Moved the Example publication app feed-content smoke into the parent app package and removed the Verdun `smoke:feed-content` command.
- Regenerated Verdun `vercel.json` for the Example property app default profile and updated `smoke:all` to avoid assuming a Example publication app/static default snapshot.
- Removed resident Verdun Example publication app API route and local-adapter shims under `api/example_publication_app` and `api/instances/example_publication_app`; Example publication app now owns its Vercel publication API route files under `apps/example_publication_app/api/example_publication_app/publication/`.
- Changed the bundled workbench adapter manifest to stop importing a Example publication app local adapter, leaving Verdun generic workbench fallback behavior to bundled generic proof instances.
- Updated Example publication app API smokes to exercise package-owned route/store modules instead of Verdun API shims.
- Removed resident Verdun Example publication app frontend shim files under `src/instances/example_publication_app` and removed the external frontend registration modules, so Example publication app owns its app entrypoint outside Verdun.
- Kept shared Verdun frontend app and instance registries convention-based for bundled generic proof instances only.
- Updated Example property app/frontend smoke coverage and the parent Example publication app manifest verifier to reject resident Example publication app frontend shim or registration files returning.
- Added deploy-profile command-runner metadata for the parent Example publication app package, so shared Verdun smoke orchestration can execute profile-declared Example publication app commands through the external `@example_publication_app/instance` workspace.
- Removed Verdun-local `example_publication_app:*` package scripts; Example publication app commands are now parent/package-owned through external package registration.
- Changed `smoke:all` and `smoke:browser` to route instance-owned commands through deploy-profile command-runner metadata instead of assuming every profile command is a Verdun package script.
- Updated deploy-check smoke coverage to reject reintroducing Example publication app commands in Verdun `package.json`.
- Added an external deploy-profile module registry and removed the resident Example publication app deploy-profile, deployed-check fixture, and deployed-draft/readiness hook shims; Example publication app deploy hooks now load directly from `apps/example_publication_app/scripts/`.
- Removed the remaining resident Example publication app publishing/smoke script shims under `scripts/instances/example_publication_app/`; shared smokes now validate parent-owned `apps/example_publication_app/scripts/` implementations directly.
- Added an external crawler registration module and removed the resident Example publication app crawler module; Verdun now compiles the parent-owned Example publication app crawler through `crawler/src/instances/external.rs`.
- Added the parent `apps/example_publication_app/` instance-package anchor with `verdun.instance.json`, documenting the Example publication app API, crawler, SQL, and publishing paths that must stay app-owned or become explicit external package imports.
- Documented the parent Example publication app `@example_publication_app/instance` command facade as the external package surface for app-owned commands.
- Documented the next facade step: Example publication app publishing entrypoints now live in the parent package while still importing bundled Verdun publication modules, and only operational compatibility smokes remain delegated.
- Documented that the Example publication app publication draft builder and ontology copy have moved into the parent package publishing surface, leaving runtime/data assumptions as the remaining publishing boundary.
- Documented that parent publishing scripts no longer change cwd into Verdun and now use explicit Verdun data fallbacks during extraction.
- Documented that parent publishing scripts import package-owned TypeScript directly with Node instead of using Verdun's Vite runner.
- Documented that parent Example publication app publishing defaults now use package-owned data under `apps/example_publication_app/data/`.
- Documented that parent Example publication app now owns the publication-to-generic-workbench projection and workbench projection smoke coverage.
- Changed the bundled Example publication app API workbench adapter to import the parent-owned `apps/example_publication_app/src/workbench.ts` projection instead of the resident Verdun projection.
- Changed the Example publication app view-model smoke to exercise the parent-owned `apps/example_publication_app/src/workbench.ts` projection, with generic workbench smoke coverage guarding that import.
- Removed the duplicate resident `src/instances/example_publication_app/workbench.ts` projection file and added smoke coverage that fails if it reappears.
- Changed the bundled Example publication app API store, workbench adapter, app registration, instance registration, and resident publication compatibility module to import parent-owned `apps/example_publication_app/src/config.ts`; removed the duplicate resident `src/instances/example_publication_app/config.ts` file while keeping legacy static/local state fallback paths for the current bundled runtime.
- Moved Example publication app default workbench instance registration metadata to parent-owned `apps/example_publication_app/src/instance-registration.ts`; resident Verdun now keeps only a glob-discovery shim and smoke coverage rejects redefining the metadata there.
- Changed resident Example publication app UI components, composables, the API draft route, and compatibility scripts to import parent-owned `apps/example_publication_app/src/publication.ts` and `apps/example_publication_app/src/ontology.ts`; removed duplicate resident publication and ontology files.
- Moved Example publication app browser snapshot normalization to parent-owned `apps/example_publication_app/src/snapshot.ts`, changed the resident snapshot composable to import it, removed duplicate resident `src/instances/example_publication_app/snapshot.ts`, and added smoke coverage that fails if it reappears.
- Documented that parent Example publication app Ulysses export smoke coverage now lives in the parent package rather than Verdun's Example publication app smoke scripts.
- Documented that parent Example publication app Grust watchlist audit commands now live in the parent package while the crawler config remains bundled during extraction.
- Documented that parent Example publication app crawler dedupe and provenance smoke commands now live in the parent package while the Rust crawler remains bundled during extraction.
- Documented that parent Example publication app source-gap review smoke coverage now lives in the parent package rather than Verdun's Example publication app smoke scripts.
- Documented that parent Example publication app draft smoke coverage now lives in the parent package rather than Verdun's Example publication app smoke scripts.
- Documented that parent Example publication app URL snapshot draft smoke coverage now lives in the parent package rather than Verdun's Example publication app smoke scripts.
- Documented that parent Example publication app publishing-readiness smoke coverage now lives in the parent package rather than Verdun's Example publication app smoke scripts.
- Documented that parent Example publication app Ghost smoke coverage now lives in the parent package rather than Verdun's Example publication app smoke scripts.
- Documented that parent Example publication app draft API and publication health smoke coverage now live in the parent package while the API implementation remains bundled during extraction.
- Documented that parent Example publication app local API smoke coverage now lives in the parent package while the API implementation remains bundled during extraction.
- Added `VERDUN_STATIC_SNAPSHOT_FILE` support to the Example publication app publication API static fallback so parent package API smokes can use package-owned snapshot data without changing cwd into Verdun.
- Documented that parent Example publication app public snapshot coverage smoke now lives in the parent package while the crawler config remains bundled during extraction.
- Documented that parent Example publication app snapshot recency smoke now lives in the parent package rather than Verdun's Example publication app smoke scripts.
- Documented that parent Example publication app manual-source freshness smoke now lives in the parent package while the Rust crawler remains bundled during extraction.
- Documented that parent Example publication app crawler query-plan smoke now lives in the parent package while the Rust crawler remains bundled during extraction.
- Added `crawler/src/instances/bundled.rs` as the bundled Rust crawler registration manifest, so the generic crawler resolver no longer declares or references resident Example publication app/Example property app modules directly.
- Added `api/instances/bundled-workbench-adapters.ts` as the bundled API fallback adapter manifest, so the generic local workbench adapter registry no longer imports the resident Example publication app adapter directly.
- Changed deploy-profile discovery to import profile modules by absolute file URL, preserving convention-based discovery when Vite temp-loads config modules during builds.
- Changed deploy-check profile registration to discover `scripts/instances/*/deploy-checks.mjs` modules by convention, removing explicit Example publication app/Example property app imports from shared deployment tooling.
- Moved Example publication app deploy-check profile metadata and hook implementations to parent-owned `apps/example_publication_app/scripts/deploy-checks.mjs`, `apps/example_publication_app/scripts/deployed-check-smoke-fixture.mjs`, and `apps/example_publication_app/scripts/deployed-draft-checks.mjs`; resident Verdun now keeps only deploy-profile discovery/hook shims with smoke coverage preventing full Example publication app bodies from returning there.
- Changed frontend app and instance registries to discover bundled `src/instances/*/app.ts` and `src/instances/*/instance.ts` registration modules by convention, removing explicit Example publication app/Example property app imports from the shared frontend registries.
- Moved crawler item payload, source-run, and editorial-state default paths onto the `CrawlerInstance` trait so Example property app and future instances do not share Example publication app's `crawler/data/*` CLI defaults.
- Removed default-instance resolution from `api/workbench/_db.ts`; generic workbench database helpers now require explicit `WorkbenchInstance` arguments, leaving default app selection to the route/registry layer.
- Renamed Rust crawler instance statics to neutral per-module `CRAWLER_INSTANCE` exports, so the shared crawler registry no longer consumes Example publication app/Example property app-named static symbols.
- Renamed instance-owned deployment profile exports to neutral `deployCheckProfile` symbols, so shared Vercel/deployment tooling no longer consumes Example publication app/Example property app-named deploy profile exports.
- Renamed instance-owned app and workbench instance registration exports to neutral `workbenchAppRegistration` and `workbenchInstanceRegistration` symbols, so shared frontend registries no longer consume Example publication app/Example property app-named registration exports.
- Moved local workbench adapter type definitions into `api/workbench/local-adapter-types.ts` and changed the Example publication app fallback adapter to export neutral registration metadata, so the shared adapter resolver no longer owns instance adapter contracts or consumes a Example publication app-named adapter symbol.
- Moved Example publication app publication/publishing/ontology CSS into `src/instances/example_publication_app/style.css` and imported it from `Example publication appApp.vue`, leaving root `src/style.css` focused on shared shell/workbench layout.
- Moved Example publication app publication database migrations under `db/instances/example_publication_app/migrations/`, made `db/migrations/0003_generic_workbench_tables.sql` define only generic workbench tables/views, and changed database apply/deploy helpers to resolve profile-declared migration paths so Example property app preflights do not load Example publication app compatibility SQL.
- Moved Example publication app deployed draft API validation and publishing-readiness checks into `scripts/instances/example_publication_app/deployed-draft-checks.mjs`; shared `scripts/check-deployed.mjs` now invokes deploy-profile hooks instead of embedding publication throughline, upvote, and draft-manifest assumptions.
- Split workbench API smoke coverage so shared `smoke:workbench` uses neutral generic database fixtures plus Example property app route checks, while Example publication app default fallback and compatibility-table assertions now run through `example_publication_app:smoke:workbench-compat`.
- Moved Example publication app crawler dedupe, provenance, and query-plan smokes under `scripts/instances/example_publication_app/`, exposed them as `example_publication_app:smoke:crawler-dedupe`, `example_publication_app:smoke:crawler-provenance`, and `example_publication_app:smoke:queries`, and removed the old shared crawler smoke commands from `smoke:all`.
- Moved the Example publication app browser app and responsive UI smokes under `scripts/instances/example_publication_app/`, exposed them as `example_publication_app:smoke:app` and `example_publication_app:smoke:responsive`, and changed `smoke:browser` to invoke UI smoke commands from deploy-profile metadata.
- Moved the Example publication app local publication API smoke and manual-source freshness smoke under `scripts/instances/example_publication_app/`, exposed them as `example_publication_app:smoke:api` and `example_publication_app:smoke:manual-source`, and removed the old shared `smoke:api` / `smoke:manual-source` commands from `smoke:all`.
- Moved the Example publication app publication snapshot composable smoke under `scripts/instances/example_publication_app/` and exposed it as `example_publication_app:smoke:snapshot`, with the shared `smoke:all` runner picking it up from Example publication app deploy-profile metadata instead of a shared `smoke:snapshot` command.
- Moved the Example publication app publication view-model smoke under `scripts/instances/example_publication_app/` and exposed it as `example_publication_app:smoke:view`, with `smoke:all` picking it up from Example publication app deploy-profile metadata instead of a shared `smoke:view` command.
- Generalized `scripts/smoke-check-deployed-readiness.mjs` around default and secondary deploy profiles, so the shared deployed-check smoke harness no longer names Example publication app/Example property app profile variables or reads their profile source files directly.
- Changed `npm run smoke:all` to compose instance-specific compatibility SQL, custom generic SQL collection/export, and app smoke commands from deploy-profile metadata instead of hard-coding Example publication app publication and Example property app workbench checks in the shared smoke runner.
- Moved Example publication app smoke, removed generic alias, and publishing command expectations into the Example publication app deploy profile so shared deployed-check smoke coverage validates command ownership from instance metadata instead of inline command lists.
- Moved the Example property app deployed-check smoke fixture under `scripts/instances/example_property_app/` and exposed it through deploy-profile metadata, so the shared deployed-check smoke harness no longer embeds Example property app listing/diagnostic records directly.
- Moved the Example publication app-specific deployed-check smoke draft/status fixture under `scripts/instances/example_publication_app/` and exposed it through deploy-profile metadata, leaving the shared deployed-check smoke harness to route through instance-owned fixture behavior without importing Example publication app fixture paths directly.
- Changed `verdun-crawler export-sql --target` from a shared `publication`/`generic` enum to a generic string target: `generic` stays built into the shared CLI, while compatibility targets such as `publication` are resolved by the selected crawler instance.
- Moved legacy publication SQL export and compatibility snapshot loading behind optional crawler instance trait hooks, so shared crawler CLI code no longer imports the Example publication app crawler module directly for those compatibility paths.
- Refreshed `README.md` and `APP.md` to describe Verdun as the reusable core-in-extraction, Example publication app as the publication instance, and Example property app as an instance proof with local, HTTP, browser-diagnostic, Redfin-shaped, and Zillow-shaped crawler adapters.
- Removed the remaining root `scripts/example_publication_app-*.mjs` publishing wrappers; `example_publication_app:*` package commands now call instance-owned publishing scripts under `scripts/instances/example_publication_app/` directly.
- Moved the Grust watchlist audit and its smoke test under `scripts/instances/example_publication_app/`, with package commands renamed to `example_publication_app:audit:grust` and `example_publication_app:smoke:grust-watchlist`.
- Replaced the resident Grust watchlist audit and smoke bodies with shims to parent-owned `apps/example_publication_app/scripts/grust-watchlist-audit.mjs` and `apps/example_publication_app/scripts/smoke-grust-watchlist.mjs`.
- Replaced resident Example publication app crawler dedupe, provenance, query-plan, and manual-source freshness smoke bodies with shims to the parent-owned `apps/example_publication_app/scripts/` implementations.
- Replaced resident Example publication app draft, URL draft, publishing-readiness, and snapshot-recency smoke bodies with shims to the parent-owned `apps/example_publication_app/scripts/` implementations.
- Replaced resident Example publication app source-gap review CLI/smoke, public snapshot coverage smoke, and Ulysses export smoke bodies with shims to the parent-owned `apps/example_publication_app/scripts/` implementations.
- Replaced resident Example publication app publication draft CLI, Ghost CLI/smoke, and local/draft/health API smoke bodies with shims to the parent-owned `apps/example_publication_app/scripts/` implementations.
- Replaced resident legacy publication SQL apply/deploy helper and loader smoke bodies with shims to the parent-owned `apps/example_publication_app/scripts/` implementations.
- Replaced resident Example publication app publication snapshot composable and view-model smoke bodies with shims to the parent-owned `apps/example_publication_app/scripts/` implementations.
- Replaced resident Example publication app workbench compatibility smoke body with a shim to the parent-owned `apps/example_publication_app/scripts/smoke-workbench-compat.mjs` implementation.
- Replaced resident Example publication app browser app and responsive UI smoke bodies with shims to the parent-owned `apps/example_publication_app/scripts/smoke-app.mjs` and `apps/example_publication_app/scripts/smoke-responsive.mjs` implementations.
- Moved the Example publication app publication API store to parent-owned `apps/example_publication_app/src/api/publication-store.ts` and replaced the resident Verdun store with a shim, leaving publication route handlers bundled for now.
- Moved Example publication app publication API route implementations to parent-owned `apps/example_publication_app/src/api/publication/` and replaced resident Verdun route handlers with shims.
- Moved the Example publication app local workbench adapter to parent-owned `apps/example_publication_app/src/api/workbench.ts` and replaced the resident Verdun adapter with a shim.
- Moved Example publication app browser snapshot and view composables to parent-owned `apps/example_publication_app/src/app/composables/` and replaced resident Verdun composables with shims.
- Moved the Example publication app Vue app, publication components, and instance stylesheet to parent-owned `apps/example_publication_app/src/app/`, and replaced resident Verdun frontend files with shims.
- Moved Example publication app publication compatibility migrations to parent-owned `apps/example_publication_app/db/instances/example_publication_app/migrations/`; the Example publication app deploy profile now points at those package migrations plus Verdun's generic core workbench migration.
- Moved Example publication app crawler config and manual social imports to parent-owned `apps/example_publication_app/crawler/instances/example_publication_app/`; the bundled Example publication app crawler instance now defaults to that package config and resolves relative source paths from the selected config file.
- Moved the Example publication app Rust crawler instance implementation to parent-owned `apps/example_publication_app/crawler/src/instances/example_publication_app.rs`; Verdun now compiles it through the external crawler registry.
- Moved Example publication app-only publication/publishing smoke scripts under `scripts/instances/example_publication_app/` and kept the public package surface on explicit `example_publication_app:smoke:*` commands.
- Renamed Example publication app-only publication/publishing smoke package commands to `example_publication_app:smoke:*` and updated `smoke:all` to call those explicit instance checks instead of generic `smoke:*` aliases.
- Changed Vite base-path selection and `vercel.json` routing to derive from registered deploy profiles; `npm run vercel:config` now generates rewrites for both Example publication app and Example property app app paths while Example publication app remains the default root redirect.
- Changed Rust crawler instance resolution to use a `REGISTERED_CRAWLER_INSTANCES` table with default metadata instead of hard-coded `example_publication_app`/`example_property_app` resolver branches.
- Moved legacy Example publication app publication snapshot and split-file payload loading out of `crawler/src/main.rs` and into the Example publication app crawler instance module, leaving shared CLI code to route through an explicit instance-owned compatibility function.
- Changed `verdun-crawler queries` to print generic `NormalizedCollectionPlan` JSON and renamed the crawler CLI snapshot loaders so generic snapshot loading and Example publication app publication compatibility loading are explicit.
- Changed Example property app crawler adapters to emit core `NormalizedRecord` values directly instead of constructing Example publication app `NewsItem` values internally.
- Changed the crawler instance trait to return core `CrawlerCollection` output instead of exposing Example publication app `NewsItem` vectors; the shared CLI now writes generic snapshots from instance collection output, and Example property app public collection snapshots use the generic `records`/`collection_plans` shape.
- Updated Verdun app/operator docs to reflect the current generic-default SQL export, core crawler collection output, and instance-owned Example publication app compatibility paths.

## 2026-06-17

- Added `verdun-crawler collect --generic-out` so collection can write a core `CrawlerSnapshot` artifact with `records`, `source_runs`, and `collection_plans` alongside the existing legacy public snapshot; Example property app smoke coverage now exports SQL and validates the generic loader from that core artifact directly.
- Removed the old `api/publication/*` compatibility route files; Example publication app publication APIs are now exposed through the explicit `api/example_publication_app/publication/*` namespace.
- Exposed the Example publication app legacy news-item to core `NormalizedRecord` projection as an instance boundary function, preparing the remaining crawler `NewsItem` trait cleanup.
- Moved crawler editorial focus state into `crawler/src/core.rs`; the shared crawler trait no longer imports that focus type from the Example publication app module.
- Changed the crawler instance trait to expose core `NormalizedCollectionPlan` values instead of the Example publication app `ProjectQueryPlan` type; legacy query-plan JSON is now only produced at the public snapshot/CLI compatibility boundary.
- Added a Zillow-shaped Example property app listing adapter and fixture so a second production property-source format refills the same generic crawler snapshot and workbench SQL contract.
- Changed generic SQL export to load from the core `CrawlerSnapshot` contract instead of the Example publication app `ExportPayload`; the legacy publication target remains the explicit Example publication app payload path.
- Moved crawler CLI default config paths, public snapshot paths, instance display names, and base paths onto crawler instance metadata; shared `main.rs` no longer embeds Example publication app path/base defaults.
- Moved the legacy `publication_*` SQL exporter out of crawler `main.rs` and into the Example publication app crawler instance module, with smoke coverage preventing the shared CLI from re-embedding publication table exports.
- Changed deployed-check smoke coverage to derive local app URLs, static snapshot paths, source snapshot input, and draft API paths from deploy profiles instead of duplicating Example publication app route defaults.
- Moved the legacy publication SQL loader smoke under `scripts/instances/example_publication_app/` and exposed it as `example_publication_app:smoke:loader`; `smoke:generic-loader` remains the reusable workbench SQL validator.
- Removed the generic Example publication app publishing package aliases (`draft`, `review:gaps`, `ulysses:*`, and `ghost:*`); publishing commands now use explicit `example_publication_app:*` package names.
- Removed the unused generic publishing wrapper scripts (`scripts/publication-draft.mjs`, `scripts/publish-ghost.mjs`, and `scripts/source-gap-review.mjs`); Example publication app publishing remains available through explicit `example_publication_app:*` package commands.
- Removed unused generic `src/lib/publication.ts`, `src/lib/ontology.ts`, and `src/lib/snapshot.ts` compatibility re-exports so Example publication app publication, ontology, and snapshot logic are only exposed from the Example publication app instance namespace.
- Added a Example property app deploy-check profile with preview URL, static snapshot, count gates, and required subject/plan metadata; Example property app deployed checks can now run from profile metadata instead of explicit CLI gates.
- Changed deploy-check profile selection to use registered profile metadata with an explicit default flag instead of returning the Example publication app profile directly.
- Added deploy-profile base paths and made `scripts/deploy-workbench-database.mjs` carry profile `basePath` and `staticSnapshotPath` into deployed checks, so Example property app deployment preflights no longer need explicit asset-base/static-snapshot arguments.
- Moved workbench instance registration metadata into instance-owned files (`src/instances/example_publication_app/instance.ts` and `src/instances/example_property_app/instance.ts`); the shared instance registry now consumes `registeredWorkbenchInstances` instead of importing Example publication app or Example property app config/pilot modules directly.
- Updated Example property app workbench smoke coverage to enforce that default-instance and static-snapshot metadata stay in instance registration files while `src/instances/registry.ts` only consumes registration metadata.
- Moved concrete Vue app component imports into instance-owned registrations (`src/instances/example_publication_app/app.ts` and `src/instances/example_property_app/app.ts`); the shared app resolver now consumes `registeredWorkbenchApps` instead of importing Example publication app or Example property app components directly.
- Updated Example property app workbench smoke coverage to enforce that concrete app component imports stay in instance registration files while `src/instances/app-registry.ts` only consumes registration metadata.
- Moved root Vue app component selection into `src/instances/app-registry.ts`; `src/App.vue` now stays a generic shell and no longer imports concrete Example publication app or Example property app app components directly.
- Updated Example property app workbench smoke coverage to enforce that concrete app imports stay in the instance app registry, while the root shell only calls the generic app resolver.
- Moved legacy publication compatibility table reporting out of the generic workbench health route and into instance-adapter metadata; Example property app health now reports no Example publication app compatibility tables.
- Moved Example publication app deployment-check defaults into `scripts/instances/example_publication_app/deploy-checks.mjs`; the generic deployed-check script now consumes instance deploy profiles instead of embedding Example publication app URL, snapshot, required-subject, and draft API assumptions.
- Added `sourceSnapshotPath` to deploy profiles and made generic workbench database apply/deploy scripts resolve their default snapshot and default instance behavior through profile metadata instead of embedding the Example publication app publication snapshot path or special-casing `example_publication_app`.
- Added a profile-backed `scripts/check-preview.mjs`; `npm run check:preview` no longer embeds the Example publication app `/example/` preview URL directly and instead resolves the preview URL from instance deploy profile metadata.
- Changed `scripts/smoke-all.mjs` to resolve its default source snapshot through the default deploy profile instead of embedding the Example publication app publication snapshot path.
- Changed local UI smoke defaults (`smoke-browser`, `smoke-responsive`, and `smoke-app`) to resolve their preview URLs from deploy profile metadata instead of embedding Example publication app `/example/` URLs directly.
- Changed the generic SQL loader smoke to resolve its default snapshot, instance id, base path, and required subjects/plans through deploy profile metadata instead of embedding Example publication app-specific expectations.
- Changed `smoke-db-apply` and `smoke-db-deploy` to resolve their default source snapshot through deploy profile metadata instead of embedding the Example publication app publication snapshot path.
- Changed `src/instances/registry.ts` to store default-instance and static-snapshot behavior in registration metadata instead of branching directly on Example publication app or Example property app instances; app resolution now falls back through the registered default.
- Moved Example publication app local workbench adapter metadata behind the instance adapter registration boundary; it now lives in parent-owned `apps/example_publication_app/src/api/workbench.ts`, and the generic `api/workbench/instance-adapters.ts` uses adapter registration entries instead of importing Example publication app config or embedding publication compatibility tables.
- Moved the local workbench adapter registration list into `api/instances/workbench-adapters.ts`, so the generic `api/workbench/instance-adapters.ts` no longer imports instance-specific adapter modules directly.

## 2026-06-16

- Started extracting Verdun as the reusable core rather than treating Example publication app as the app boundary.
- Added generic workbench contracts, generic database tables, generic API helper paths, and shared workbench UI controls.
- Moved Example publication app-specific app configuration, ontology, crawler config, and manual social imports behind instance directories.
- Added a Example property app pilot fixture that exercises the generic `WorkbenchSnapshot` and generic workbench view path.
- Added generic crawler snapshot structs: `CrawlerSnapshot`, `NormalizedRecord`, and `NormalizedCollectionPlan`.
- Changed generic SQL export to adapt the current Example publication app publication snapshot into the generic crawler snapshot shape before writing Verdun generic tables.
- Moved Example publication app crawler snapshot/domain structs and generic snapshot normalization into `crawler/src/instances/example_publication_app.rs`, leaving current collection behavior unchanged.
- Moved Example publication app news dedupe policy and project-count source-health aggregation into `crawler/src/instances/example_publication_app.rs`.
- Moved Example publication app source-run construction and manual-source freshness wording into `crawler/src/instances/example_publication_app.rs`.
- Moved Example publication app watchlist seed item construction and provenance metadata generation into `crawler/src/instances/example_publication_app.rs`.
- Moved Example publication app parsed source record structs and live/manual item constructors into `crawler/src/instances/example_publication_app.rs`.
- Moved Example publication app editorial-focus parsing, query-plan generation, review-target generation, live-search term selection, and dev.to tag derivation into `crawler/src/instances/example_publication_app.rs`.
- Moved the Example publication app Hacker News live fetch adapter and HN matching into `crawler/src/instances/example_publication_app.rs`.
- Moved the Example publication app Lobste.rs live fetch adapter, HTML parser, and matching into `crawler/src/instances/example_publication_app.rs`.
- Moved the Example publication app dev.to live fetch adapter and matching into `crawler/src/instances/example_publication_app.rs`.
- Moved the Example publication app RSS/Atom feed fetch adapter, parser, and matching into `crawler/src/instances/example_publication_app.rs`.
- Moved Example publication app manual source collection and matching into `crawler/src/instances/example_publication_app.rs`.
- Added a crawler instance dispatch boundary in `crawler/src/instances/mod.rs`; `main.rs` now calls the default `CrawlerInstance` instead of invoking Example publication app source adapters directly.
- Added explicit crawler instance selection for `collect`, `verify`, and `queries`, with smoke coverage that verifies `example_publication_app` works and unsupported instances fail clearly.
- Added a Example property app crawler instance scaffold and `crawler/instances/example_property_app/config.toml`; smoke coverage now verifies Example property app collection, generic SQL export, and generic loader compatibility.
- Moved Example property app scaffold records into `crawler/instances/example_property_app/fixtures/` and load them through per-source `fixture_path` config rather than generating all records in Rust.
- Added a Example property app source-adapter boundary so fixture loading is one replaceable adapter behind `Example property appSourceAdapter`.
- Added explicit Example property app local JSON adapter selection (`local-listing-json` and `local-diagnostic-json`) so review targets and record provenance use configured adapter IDs instead of fixture-only defaults.
- Added Example property app HTTP JSON adapters (`http-listing-json` and `http-diagnostic-json`) behind `Example property appSourceAdapter`, with local HTTP-server smoke coverage that verifies provenance, source-run messages, and generic SQL compatibility without external network dependency.
- Added a Example property app HTTP status diagnostic adapter (`http-status-diagnostic`) that turns blocked or unreachable source probes into normalized diagnostic records with `blocked_http` provenance instead of failing the crawl.
- Added a Example property app Redfin listing adapter (`redfin-listing-json`) that normalizes property-shaped external crawler output into the same generic snapshot/database contract while preserving price, bed/bath, market-age, comparable-count, and source-status details in raw provenance.
- Added a Example property app browser diagnostic adapter (`browser-diagnostic-json`) that ingests external browser-run source diagnostics and preserves rendered-page evidence such as final URL, HTTP status, blocked reason, screenshot path, visible text, and console errors in the generic snapshot provenance.
- Added Example property app source-run project counts so source health can report which target each listing or diagnostic source affected.
- Added a reusable workbench instance registry and wired `api/workbench` records/status/health/review/focus routes to resolve `?instance=example_publication_app` or `?instance=example_property_app`, with Example property app pilot reads and read-only write rejection when no instance database is configured.
- Added explicit Example publication app publication API routes under `api/example_publication_app/publication/*` and moved draft, health, UI download links, and deployment checks to that namespace.
- Switched the browser snapshot composable to load Example publication app through `api/workbench/records?instance=example_publication_app` and write votes/focuses through generic workbench review/focus routes; the publication draft/editorial-state APIs remain Example publication app-specific compatibility surfaces.
- Added a generic workbench state import route at `api/workbench/state.ts` and switched Example publication app browser editorial-state imports to `/api/workbench/state?instance=example_publication_app`.
- Updated deployment readiness checks to validate generic workbench records/status/health APIs while still checking the Example publication app publication draft API.
- Earlier moved the Strongly Typed AI ontology helper implementation under `src/instances/example_publication_app/ontology.ts`; it now lives in the parent package at `apps/example_publication_app/src/ontology.ts`.
- Earlier moved Example publication app publication/draft/readiness/export logic under `src/instances/example_publication_app/publication.ts`; it now lives in the parent package at `apps/example_publication_app/src/publication.ts`.
- Earlier moved Example publication app snapshot normalization under `src/instances/example_publication_app/snapshot.ts`; it now lives in the parent package at `apps/example_publication_app/src/snapshot.ts`.
- Moved Example publication app-specific publication hero and draft preview components under `src/instances/example_publication_app/components/`, leaving the shared `WorkbenchHero` in the generic component tree.
- Moved the remaining Example publication app publication app panels and publication composables under `src/instances/example_publication_app/components/` and `src/instances/example_publication_app/composables/`, leaving `src/components/` for app-shell and generic workbench controls.
- Moved the Example publication app Vue app composition into `src/instances/example_publication_app/Example publication appApp.vue`; root `src/App.vue` is now only a thin instance shell.
- Added a Example property app pilot Vue app at `src/instances/example_property_app/Example property appApp.vue` and wired the root shell to mount it for `/example_property_app/` paths using the generic workbench view and review controls.
- Added registry-backed app instance path resolution so the root Vue shell asks the instance registry which app to mount for `/example/` and `/example_property_app/`.
- Extracted generic API request/response helpers to `api/core/http.ts`; `api/workbench` routes now use the generic helper.
- Added a Example publication app API workbench fallback adapter under `api/instances/example_publication_app/workbench.ts`; `api/workbench/_db.ts` no longer imports `api/publication/_db.ts` directly for static/local-file mode.
- Added `api/workbench/instance-adapters.ts` so the generic workbench DB helper resolves no-database instance reads and writes through local instance adapters instead of importing the Example publication app adapter directly.
- Moved Example publication app publication API store logic under `api/instances/example_publication_app/publication-store.ts`.
- Moved Example publication app publication route implementations under `api/instances/example_publication_app/publication/`; the public `api/example_publication_app/publication/*` files act as explicit Example publication app API shims.
- Moved Example publication app publishing helper implementations under `scripts/instances/example_publication_app/`; explicit Example publication app draft, Ghost publish, and source-gap scripts now act as CLI/module wrappers.
- Added explicit Example publication app publishing package scripts (`example_publication_app:draft`, `example_publication_app:review:gaps`, `example_publication_app:ulysses:*`, and `example_publication_app:ghost:*`).
- Moved Example publication app publication SQL reload helper implementations under `scripts/instances/example_publication_app/`; the old public apply/deploy database compatibility wrappers have been removed.
- Moved generic `slug` and `stable_id` helpers into `crawler/src/core.rs`.
- Changed `verdun-crawler export-sql` to default to the generic workbench SQL target; Example publication app publication table export is now an explicit `--target publication` compatibility path.
- Added generic workbench database apply/deploy scripts and made the default `db:apply`/`db:deploy` package scripts validate/load generic workbench SQL; legacy publication table loading is now available only through explicit Example publication app package commands `example_publication_app:db:apply:publication` and `example_publication_app:db:deploy:publication`.
- Changed `npm run smoke:all` to generate its primary SQL through the default generic `export-sql` path, then run the legacy publication SQL export only as an explicit compatibility check.
- Made `scripts/check-deployed.mjs` instance-aware with configurable static snapshot paths, asset bases, count gates, and required subjects; Example publication app still checks the publication draft API, while non-Example publication app instances validate only the generic workbench deployment surface unless draft checks are explicitly enabled.
- Made `scripts/deploy-workbench-database.mjs` carry `--instance`, `--base-path`, and `--static-snapshot` into deployed checks, with smoke coverage for a Example property app generic workbench deployment preflight.
- Verified the checkpoint with Rust checks/tests, generic SQL export, generic loader smoke tests, Example property app namespace export smoke tests, and `npm run smoke:all`.
- After the Example publication app crawler instance splits, reverified `cargo fmt`, `cargo check`, `cargo test`, generic SQL export, `npm run smoke:generic-loader`, and `npm run smoke:all`.

Known remaining hardening work:

- Legacy Example publication app publication database/API paths still coexist with generic workbench paths, but default SQL export and default package database commands now target the generic workbench contract.
- Example publication app's crawler implementation now lives in the external app crate and registers through `verdun_crawler::sdk`; the remaining crawler work is to harden that SDK packaging story and keep Example property app/Example publication app on the same `CrawlerSnapshot` contract.
- Crawler instance selection supports Verdun's bundled demo instance; external apps such as Example publication app and Example property app run their own binaries with app-owned registrations.
- Workbench API routes support explicit Example publication app/Example property app instance selection, and the browser app now reads/reviews/focuses/imports Example publication app state through generic workbench routes.
- Publication draft generation, readiness, Ulysses export, Ghost publishing helpers, SQL reload helpers, editorial-state import, ontology rendering, snapshot normalization, Example publication app-specific UI panels/composables/app composition, and publication route implementations are now implemented under the Example publication app instance, with explicit Example publication app API/package commands.
- Workbench API routes no longer depend on the publication HTTP helper path or the legacy publication DB helper path for local static/local-file mode.
- Example publication app local static/local-file fallback now reuses the Example publication app API instance publication store internally.
- Example property app crawler collection now dispatches through configured local JSON, HTTP JSON, HTTP status-diagnostic, browser-diagnostic, Redfin-shaped, and Zillow-shaped property adapters, and Example property app has a pilot Vue app consuming generic workbench controls.
- Example property app is still a pilot consumer, not a complete production app.
