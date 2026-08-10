# Another Name — Public Place-Naming Art MVP

## 1. Goal

Build a locally runnable public-art prototype that lets a first-time visitor understand within about two minutes that one physical place can hold multiple equal, unofficial personal names. A visitor can explore the map, place a name with optional text, revisit it through a stable detail URL, and discover other names around the same area without popularity, competition, or a canonical winner.

The central proposition is:

> Maps tell us where places are. People tell us what they mean.

Success is measured by whether the artistic interaction is understandable, quiet, usable on mobile, and meaningful with only one participant—not by engagement, ranking, or network effects.

## 2. Scope Included

- A nearly full-screen MapLibre map initially centered on Singapore.
- A muted base map that retains useful roads, water, parks, official area names, and visible map attribution.
- Community-created names rendered directly as the primary typographic layer, with a small location point rather than conventional POI pins or SaaS-style cards.
- Spatial decluttering that reveals more names as the visitor zooms, uses no engagement-based priority, and exposes all co-located names through equal treatment.
- A deliberate create mode using a movable map/crosshair selection, suitable for desktop and mobile.
- A required name of 1–80 characters.
- An optional story of up to 2,000 characters.
- An optional memory date represented as a date without a time-of-day requirement.
- Exact and Approximate location modes, with Approximate selected by default.
- Exact mode stores and displays the point the visitor confirmed on the map.
- Approximate mode creates a stable public offset of about 80–150 metres in the browser and stores only the resulting public point.
- Auto-published submissions for the locally runnable art prototype.
- A stable detail route such as `/place/[id]`.
- A detail view containing the name, optional story and memory date, creation date, map context, location-precision wording, and sharing controls.
- “Other names around here” discovery using public coordinates, a 300-metre radius, a maximum of eight results, and neutral distance ordering without rank numbers.
- A minimal `/explore` surface with Newest, Random, and current-map-area discovery; Random is a first-class non-ranking discovery mode.
- An English `/about` statement explaining the artwork.
- At least eight fictional, non-sensitive English seed entries around Singapore in public or approximate civic, park, waterfront, and path locations.
- English-first UI, system copy, error messages, examples, and seed content.
- Full Unicode support for user-submitted names and stories; submissions are not restricted to English.
- A modular monolith implemented with Next.js App Router, TypeScript, React, Tailwind CSS, PostgreSQL, Prisma, MapLibre GL JS, Zod, unit tests, and a small Playwright suite.
- A fresh-checkout recovery entry point through root `./init.sh`.

## 3. Scope Excluded

- Images, video, audio, or any media-storage pipeline.
- Creator accounts, OAuth, anonymous creator tokens, ownership recovery, or mandatory authentication.
- Editing or user-facing deletion after a name is placed.
- Likes, comments, followers, messaging, popularity rankings, trending, engagement scores, ads, business reviews, or navigation.
- Moderation queues, report flows, profanity enforcement, admin UI, public-production rate limiting, or public launch operations.
- Replacing or modifying official map data.
- Selecting a winning or canonical community name.
- Saving Approximate-mode original coordinates in any private field, log, analytics event, request body, or database record.
- Multilingual UI, automatic translation, or a language picker.
- PostGIS, complex geospatial infrastructure, microservices, or an offline tile-download system.
- Public deployment as an acceptance condition for this MVP. A copied URL only needs to be stable and revisitable in the locally running application.

## 4. Product Principles

1. Official and community names coexist.
2. Multiple names may occupy the same or nearby coordinates.
3. Names never compete.
4. A short, random, trivial, serious, or unexplained name is complete creative expression.
5. Community names are the first visual layer of the map.
6. The interface is quiet, restrained, reflective, and slightly poetic.
7. The artwork remains coherent with one visitor and a small seed collection.
8. Spatial density handling must never become popularity ranking.
9. Accessibility and a non-map text exploration path are part of the artwork, not optional dashboard features.

## 5. Core Flows

### 5.1 Explore the Map

1. The visitor opens the application and sees Singapore with fictional seed names written directly across the map.
2. A short dismissible project statement explains that places may hold official and personal names.
3. The visitor pans or zooms; viewport data refreshes and additional non-overlapping names appear.
4. Selecting a name opens a compact reading surface with a path to the full place page.
5. Selecting a dense/co-located group exposes all names equally using wording such as “names held here,” without numbering or a representative winner.

### 5.2 Place an Exact Name

1. The visitor selects “Give a place another name.”
2. The map enters a deliberate location-selection mode with a movable crosshair or equivalent marker.
3. The visitor enters a Unicode-capable name, optional story, and optional memory date.
4. The visitor chooses Exact and sees a clear notice that the confirmed point will be public and should not identify a private home or sensitive location.
5. A final preview explains that the placed name cannot be edited in the MVP.
6. “Place this name” creates and auto-publishes the entry at the selected public coordinate.

### 5.3 Place an Approximate Name

1. The create flow defaults to Approximate.
2. Before any create request is sent, the browser generates a random public point 80–150 metres from the selected point.
3. Only the public offset coordinate is included in the request and persisted.
4. The server cannot reconstruct or return the original selected point.
5. The stored public point remains stable on later visits.

### 5.4 Read and Share

1. The visitor opens `/place/[id]`.
2. The page presents the community name before metadata, with optional content handled gracefully.
3. The visitor can use the Web Share API where available or copy the stable URL as a fallback.
4. The page shows up to eight “Other names around here” within 300 metres using only public coordinates.

### 5.5 Explore Without Ranking

1. The visitor opens `/explore` as an accessible text alternative and discovery surface.
2. The visitor can browse Newest, Random, or names in the current map area.
3. No mode uses popularity or engagement data.

## 6. Constraints

### 6.1 Privacy and Safety

- Approximate mode must not transmit or persist the original selected coordinate.
- The public offset is generated once, stored, and never re-randomized during reading.
- Offset distance must be distributed uniformly by area within the 80–150 metre annulus and be testable through an injected deterministic random source.
- Exact means the exact point confirmed on the map, not a promise of one-metre GPS sensor accuracy.
- Exact selection must display a concise warning against private homes, sensitive personal information, and harassment.
- Nearby discovery uses only stored public coordinates.

### 6.2 Content and Language

- MVP chrome and seed content are English-first.
- Names and stories must round-trip Unicode through validation, persistence, API boundaries, rendering, and tests.
- No language selection is required. A future optional content-language field may be added, but it is not required for MVP completion.
- Empty story and memory-date states must not imply an incomplete submission.

### 6.3 Visual and Interaction

- Community names render as direct map text with a small location point and subtle readability treatment, not default POI markers or pill-heavy controls.
- The base map is visually subordinate but geographically useful.
- Lower zoom levels may show a spatially distributed subset; higher zoom levels reveal more names.
- Collision resolution must use stable, semantically neutral spatial ordering rather than recency, views, or popularity.
- Long names remain complete on detail pages; map rendering may wrap to two lines or defer the label until a higher zoom rather than permanently assigning it lower value.
- Mobile selection should use a centered map/crosshair interaction to avoid accidental tap creation.
- Loading, empty, error, keyboard, focus, and reduced-motion states must be handled.

### 6.4 Technical and Runtime

- Use a modular Next.js App Router monolith rather than microservices.
- Keep map-provider code, domain rules, persistence, application services, and UI boundaries separate.
- Use PostgreSQL and Prisma without PostGIS for the MVP.
- Use a bounding-box database filter followed by Haversine distance calculation for nearby results.
- The map style/tile URL must be configurable and visible attribution must remain unobscured.
- Automated tests must not depend on uncontrolled live tile availability; use a deterministic test style or route fixture.
- Zod validates all external input; client-provided status or hidden ownership claims do not exist in this MVP.
- Errors must be observable and must not be silently swallowed.
- Root `./init.sh` must be idempotent, install or verify dependencies, start required local services itself, apply migrations/seed requirements, start the app, execute a real health or core-function HTTP smoke test, log phases clearly, and exit non-zero on failure.

## 7. Ambiguities and Accepted Assumptions

- “Another Name” is a working title, not an approved final project name.
- Singapore is the initial map centre and seed geography.
- The package manager is npm unless an established project alternative appears before F001 implementation.
- Local PostgreSQL is provided with Docker Compose unless the implementation environment supplies an equally reproducible project-owned alternative.
- Development submissions auto-publish because public moderation and public deployment are explicitly excluded.
- Place identity uses a stable non-semantic UUID or ULID; duplicate coordinates and duplicate names are allowed.
- Memory date is a calendar date and does not imply a precise timestamp or timezone.
- The initial map/tile provider must be chosen and documented during implementation; it must be replaceable through configuration and suitable for local prototype traffic.
- Exact mode stores the point chosen on the map. Approximate mode stores only `displayLatitude` and `displayLongitude` after browser-side offset.
- Creation is intentionally irreversible in the UI for MVP; corrective changes are operator/development actions outside the public product surface.
- A provider config exists locally for Codex, but real orchestrator provider preflight remains a separate runtime capability check before implementation work.
- Public-production security, moderation, storage, service levels, and abuse operations require a later minspec.

## 8. Required Capabilities

- A supported Node.js runtime pinned by the project and npm.
- Next.js, TypeScript, React, Tailwind CSS, MapLibre GL JS, Prisma, Zod, and selected test dependencies declared in project manifests.
- Docker plus Docker Compose, or a documented equivalent reproducible PostgreSQL capability.
- Prisma migration and seed commands.
- A replaceable map style/tile configuration with a deterministic automated-test fixture.
- Browser WebGL for the primary map experience and a semantic `/explore` fallback.
- Unit/integration test database isolation.
- Playwright browser/runtime installation for the small E2E suite.
- A configured AI Agent Harness provider runtime before real `make -C .agent-harness work` or evaluator-gated `work-fast` execution.
- Git repository state and future commits that follow Harness feature-ID conventions.

## 9. Architecture and Implementation Paths

Expected project-owned paths include:

- `app/` or `src/app/` for App Router routes, pages, layouts, Route Handlers, and server entry points.
- `src/features/place-names/` or an equivalent domain module for validation, application services, spatial logic, and public contracts.
- `src/components/map/` for MapLibre-specific client components and label/density behavior.
- `src/lib/` for database, configuration, errors, and shared runtime adapters.
- `prisma/schema.prisma`, `prisma/migrations/`, and a seed entry point for persistence.
- `public/` only for project-owned static assets and deterministic map-test support when needed.
- `tests/unit/`, `tests/integration/`, and `tests/e2e/` for verification.
- `docker-compose.yml`, `.env.example`, package scripts, and root `init.sh` for recovery.
- Project README and architecture/testing notes for local operation and future handoff.

Project behavior must not be implemented inside `.agent-harness/examples/`.

## 10. Verification Surface

- Root `./init.sh` from a fresh or recovered checkout.
- ESLint and TypeScript checks.
- Unit tests for Unicode validation, exact coordinates, approximate offset bounds/distribution, deterministic random injection, Haversine distance, and nearby limits.
- Integration tests for Prisma migrations, seed data, create/read/viewport/random/nearby interfaces, and absence of private-coordinate persistence.
- Component or browser checks for direct typographic labels, English UI copy, Unicode rendering, collision/density behavior, loading/empty/error states, and visible attribution.
- Playwright journeys for seeded map exploration, Exact creation, Approximate creation without original-coordinate transmission, detail/share navigation, multiple nearby names, Random exploration, and a mobile viewport.
- Manual visual evaluation against the quiet public-art direction and the absence of gamification or dashboard visual patterns.

## 11. Feature Decomposition

- F001 provides the runnable project and recovery contract before product behavior depends on undeclared runtime assumptions.
- F002 establishes the durable PlaceName schema, validation boundary, Unicode behavior, migration, and seed collection.
- F003 isolates the privacy-sensitive coordinate transformation and nearby-distance domain rules for focused unit evaluation.
- F004 exposes validated read/create application interfaces independently from UI implementation.
- F005 implements the map-specific browsing and equal multi-name visual behavior.
- F006 implements the irreversible Exact/Approximate creation journey.
- F007 implements a stable reading, sharing, and nearby-discovery surface.
- F008 implements non-ranking text exploration and the artwork statement.
- F009 supplies cross-feature E2E evidence, responsive/accessibility hardening, and durable developer handoff needed to accept the MVP as a whole.

These features are separate because they cross distinct runtime, persistence, privacy, API, map rendering, form interaction, page, accessibility, and verification boundaries. Each can fail or be evaluated without falsely completing the others.

## 12. F001 Normalized Requirement

Goal: Establish a fresh-checkout, locally runnable application skeleton that future product features can safely build on and that root `./init.sh` can recover and verify without manual setup steps.

Scope included: A Next.js App Router application using TypeScript and Tailwind CSS; npm development, lint, type-check, unit-test, and production-build commands; a minimal HTTP health endpoint; PostgreSQL 17 through Docker Compose or the documented project-managed local fallback; Prisma configuration and an initial migration; `.env.example`; architecture boundaries for routes, domain/application logic, persistence, and MapLibre-specific UI; automated recovery and smoke documentation.

Scope excluded: Place-name persistence and seeds, map rendering, submission behavior, exact or approximate coordinate logic, nearby discovery, detail pages, sharing, public deployment, accounts, editing, moderation, and all other product behavior assigned to F002–F009.

Core flows: A developer checks out the repository and runs `./init.sh`; the script verifies the Harness, restores npm dependencies, makes PostgreSQL ready, generates Prisma artifacts, applies migrations, runs static and unit checks, builds the production application, starts it, requests `/api/health`, and exits successfully only when the endpoint returns the expected response. A developer can also run the documented individual npm and database commands while diagnosing a failure.

Constraints: Setup must be idempotent and fail loudly; secrets must not be committed; PostgreSQL must be reproducible across machines; Docker Compose remains canonical while the Homebrew PostgreSQL fallback stays project-local; application behavior must live outside `.agent-harness/`; the restricted runner requires the documented Webpack production build path because Turbopack attempts an unavailable internal port bind; F001 must not implement later product features.

Ambiguities or assumptions: Node.js 22 and npm are the pinned JavaScript runtime; PostgreSQL 17 is the local database version; port 55432 avoids common developer database conflicts; the health endpoint is sufficient core behavior for the skeleton; Docker may be installed without a running daemon, so a compatible Homebrew PostgreSQL 17 installation is an acceptable documented fallback; these assumptions can be revised by a later explicit requirement.

Required capabilities: Node.js 22, npm, project dependencies from `package-lock.json`, either Docker Compose with a working daemon or Homebrew PostgreSQL 17, local process and loopback-port access for the production smoke server, Prisma CLI, and the configured AI Agent Harness provider for independent evaluation.

Implementation paths: Root `package.json`, lockfile, TypeScript/Next.js/Tailwind/ESLint/Vitest configuration, `.env.example`, `compose.yaml`, `prisma/`, `src/app/`, `src/domain/`, architectural boundary documentation under `src/`, `tests/unit/`, `scripts/start-database.sh`, `scripts/smoke-app.sh`, root `init.sh`, `README.md`, and `docs/architecture.md` plus `docs/testing.md`.

Verification surface: Repeated root `./init.sh` execution; `npm run lint`; `npm run typecheck`; `npm test`; `npm run build`; Prisma generation, migration deployment, and migration status; `docker compose config --quiet`; shell syntax checks; a real production HTTP request to `/api/health`; `git diff --check`; and cold-start Evaluator Agent inspection of the implementation and coding evidence.

## 13. F002 Normalized Requirement

Goal: Establish the durable, Unicode-capable place-name data foundation that later map, creation, detail, and discovery features can consume without coupling UI code to Prisma or retaining private Approximate coordinates.

Scope included: A Prisma `PlaceName` model and migration; stable non-semantic IDs; duplicate names and coordinates; required name, public display latitude/longitude, precision, and lifecycle timestamps; optional story and calendar memory date; Unicode-aware Zod input validation; at least eight fictional English Singapore seed records with both Exact and Approximate examples; repeatable seed execution; an application repository contract and Prisma adapter supporting creation plus published ID, viewport, random, and bounding-box candidate-nearby reads; unit and PostgreSQL integration tests.

Scope excluded: Browser-side Approximate offset generation, Haversine distance and final 300-metre nearby filtering, HTTP route handlers, map rendering, create/detail/explore UI, editing or deletion, unpublished drafts, moderation, accounts, ranking, PostGIS, and any storage of an Approximate submission's original selected coordinate.

Core flows: During recovery, migrations create the place-name schema and the seed command upserts the same eight public fictional records on every run. Application code validates external creation data before a later use case passes it to the repository. The repository creates an auto-published place name and can retrieve a published record by ID, records inside a public viewport, one neutrally random record, or bounded candidates for later nearby-distance filtering. Integration tests create and remove test-owned rows without altering the stable seed collection.

Constraints: Names contain 1–80 Unicode code points after trimming and stories contain at most 2,000 Unicode code points; coordinates are finite and within latitude/longitude ranges; memory dates are real `YYYY-MM-DD` calendar values with no time-of-day meaning; precision is exactly Exact or Approximate; only public display coordinates may exist in input contracts, persistence, seeds, and repositories; all MVP records auto-publish; duplicate names and coordinates must remain legal; Prisma must not be imported by React components; seeds must be fictional and non-sensitive.

Ambiguities or assumptions: Unicode length means JavaScript Unicode code points rather than UTF-16 code units or user-perceived grapheme clusters; PostgreSQL `DOUBLE PRECISION` is sufficient for public map display coordinates; memory dates are materialized at UTC midnight at the application boundary and stored as PostgreSQL `DATE`; `publishedAt` is required because the accepted local MVP auto-publishes every creation; random selection may use a count plus deterministic injectable offset because scale is prototype-sized; candidate-nearby reads return a bounding-box subset and F003 owns exact distance filtering.

Required capabilities: The F001 Node/npm recovery runtime, PostgreSQL 17, Prisma 7 client generation and migration tooling, the Prisma PostgreSQL driver adapter, Zod, a TypeScript seed runtime, database loopback access during integration tests, and a deterministic test database restored by root `./init.sh`.

Implementation paths: `prisma/schema.prisma`, a project-owned F002 migration, `prisma/seed.ts`, `prisma.config.ts`, root package scripts and `init.sh`, `src/domain/place-names/`, `src/application/place-names/place-name-repository.ts`, `src/infrastructure/database/`, `src/infrastructure/place-names/`, unit and integration tests under `tests/`, and setup/architecture/testing documentation.

Verification surface: Prisma generation and migration deployment/status; two consecutive seed runs; a schema/source scan proving no original/private/exact coordinate fields; unit tests for Unicode limits, optional inputs, coordinates, precision, and calendar dates; PostgreSQL integration tests for Unicode round trips, null handling, duplicate coordinates, all repository methods, both precision values, and stable eight-record seeds; lint, type checking, production build, `git diff --check`, full root `./init.sh`, and separate cold-start Evaluator Agent evidence.

## 14. F003 Normalized Requirement

Goal: Make Approximate naming materially privacy-preserving before transport or UI work exists, while providing deterministic public-coordinate distance rules for the artwork's “Other names around here” behavior.

Scope included: Browser-safe pure coordinate functions; Exact public-location selection; Approximate public offset generation once within an 80–150 metre annulus; uniform-by-area radius sampling and uniform bearing sampling; injected deterministic randomness; domain precision wording; Haversine distance; a public-coordinate bounding box; an application nearby service using repository candidates; exclusion of the current entry; 300-metre inclusion; neutral ascending-distance order with stable ID tie-breaking; an eight-result maximum; unit and PostgreSQL integration evidence.

Scope excluded: HTTP request handlers and logging infrastructure, browser forms or map selection UI, persistence schema changes, re-randomizing stored records, GPS acquisition or accuracy promises, PostGIS, popularity ordering, editing, deletion, moderation, and rendering the nearby section.

Core flows: Exact selection receives the point a visitor confirmed on the map and returns the same public display coordinate with Exact precision wording. Approximate selection receives the transient selected point inside the browser-only function, samples one distance and bearing, and returns a new public-only location object; downstream creation data contains only that returned display point. Nearby discovery builds a bounding box around the current stored public point, asks the repository for public candidates, calculates Haversine distances, excludes the current ID and out-of-range candidates, sorts neutrally, and returns at most eight.

Constraints: Approximate distance is at least 80 and at most 150 metres; radius must be uniform by annular area rather than naively uniform by distance; injected random values must be finite in `[0, 1)`; generated latitude/longitude remain valid; Exact preserves numeric coordinates exactly; all nearby calculations use stored public points only; the 300-metre boundary is inclusive; no original/private coordinate field may appear in persisted models, public creation contracts, returned place records, or project logs; implementation must not require Node-only APIs or PostGIS.

Ambiguities or assumptions: Earth is modeled as a sphere with mean radius 6,371,008.8 metres; tiny floating-point tolerance is acceptable in distance tests; longitude-wrapping candidate queries are not required for the Singapore MVP, although coordinate destination output is normalized; precision wording is domain copy that later UI may place in context; equal-distance results use stable ID ordering without rank numbers; a repository candidate cap of 500 is sufficient for the prototype before exact filtering.

Required capabilities: Existing F002 public-coordinate domain and repository contracts, standard browser Math functions, deterministic random test doubles, Vitest, and the existing PostgreSQL integration environment restored by root `./init.sh`.

Implementation paths: `src/domain/locations/` for coordinate, offset, distance, bounding-box, and wording rules; `src/application/place-names/find-nearby-place-names.ts` for repository orchestration; focused unit tests under `tests/unit/`; a PostgreSQL-backed nearby/stability integration test under `tests/integration/`; and architecture/testing documentation.

Verification surface: Unit tests for Exact identity, deterministic Approximate output, 80/150-metre bounds, annular area distribution, invalid random sources, valid coordinates, precision wording, zero/known/Haversine edge distances, bounding boxes, inclusive 300-metre behavior, exclusion, distance/ID ordering, and eight-result limits; integration proof that a generated Approximate public point round-trips unchanged and nearby reads use only persisted public coordinates; source/schema scans for prohibited private-coordinate fields; lint, type checking, full tests, production build, `git diff --check`, root `./init.sh`, and cold-start Evaluator Agent evidence.

## 15. F004 Normalized Requirement

Goal: Expose stable, validated server-side place-name interfaces that later map, creation, detail, and explore UI can call without duplicating validation, privacy, distance, persistence, or public-field projection rules.

Scope included: Next.js JSON Route Handlers for auto-published creation, viewport labels, detail by stable ID, random discovery, and “Other names around here”; application services that validate unknown input, orchestrate F002 repositories and F003 nearby rules, and project explicit public response shapes; stable detail URLs; deterministic validation, not-found, malformed-JSON, and server error responses; integration and contract tests against PostgreSQL.

Scope excluded: Map rendering, forms, pages, Server Actions, authentication, editing or deletion, moderation, pagination beyond bounded viewport reads, rate limiting, cache policy, analytics, deployment, and changing the F002 persistence schema or F003 privacy/distance algorithms.

Core flows: A client posts a strict public-only creation object; the application validates it, creates one auto-published record, and returns its stable ID and `/place/[id]` URL. A client supplies viewport bounds and receives only label-rendering fields. Detail and Random return documented public detail shapes, including null for an empty Random result. Nearby resolves the current public record, delegates distance behavior to F003, and returns at most eight documented peer shapes. Invalid input or missing data produces deterministic actionable JSON, while unexpected repository failures produce a stable generic server error and are not silently swallowed.

Constraints: Every external payload/query/path value is validated with Zod; creation input is strict and accepts only name, optional story/date, public display coordinates, and precision; response objects use explicit allowlists and never spread persistence records; dates are serialized deterministically; UUIDs and viewport ranges are validated; viewport minimums may not exceed maximums; handlers remain thin; private/original selected coordinates, `updatedAt`, and undeclared internal fields never appear in public JSON; server-error logging must not log request bodies.

Ambiguities or assumptions: Routes use `/api/place-names`, `/api/place-names/[id]`, `/api/place-names/random`, and `/api/place-names/[id]/nearby`; viewport query keys are `minLatitude`, `maxLatitude`, `minLongitude`, `maxLongitude`, and optional `limit`; the locally running MVP uses relative stable detail URLs; Random returns one detail or null; a missing nearby source is a not-found response rather than an empty list; HTTP caching and pagination are deferred.

Required capabilities: Existing Next.js App Router runtime, Zod, F002 repository and PostgreSQL adapter, F003 nearby application function and precision wording, Vitest Request/Response support, and the database recovery/seed environment provided by root `./init.sh`.

Implementation paths: `src/application/place-names/` for errors, schemas, public contracts, and orchestration; `src/infrastructure/place-names/` for the composition root; `src/app/api/place-names/` for thin Route Handlers; integration and contract tests under `tests/`; and API/architecture/testing documentation.

Verification surface: Unit contract tests with mock repositories for invalid input, empty Random/viewport results, not-found behavior, public-field allowlists, Unicode, deterministic repository failure conversion, and nearby delegation; PostgreSQL-backed Route Handler tests for valid and invalid JSON requests, duplicate coordinates, Unicode round trips, viewport/detail/random/nearby shapes, stable URLs, status codes, and absence of private/internal fields; source scans, lint, type checking, production build route inspection, full root `./init.sh`, `git diff --check`, and cold-start Evaluator Agent evidence.

## 16. F005 Normalized Requirement

Goal: Make the artwork legible on first arrival by presenting community-created names as the map's primary typographic layer over a quiet but geographically useful Singapore base map.

Scope included: A nearly full-screen responsive MapLibre map centered on Singapore; configurable muted base style and visible attribution; viewport API loading; direct text and small-point GeoJSON layers; deterministic neutral collision/minimum-zoom behavior; equal co-located grouping under “names held here”; selection and stable detail links; a concise dismissible artwork statement; loading, empty, error, focus, keyboard, reduced-motion, and mobile states; deterministic map-style/data helpers and local browser verification.

Scope excluded: Creation mode and forms, place detail pages, Explore implementation, editing, popularity signals, custom tile hosting, offline tiles, navigation directions, conventional POI pins, image assets, and F006–F009 behavior.

Core flows: A visitor opens `/` and sees Singapore with seeded names written directly on the map. Map movement requests published labels for the current viewport and updates one GeoJSON source. Selecting a direct label or a name in the semantic in-view list opens a quiet reading panel and stable detail link. Names sharing a coordinate are represented together, announced as “names held here,” and every member remains selectable without a winner. Network failure shows a retry path and the map retains geographic context.

Constraints: Community names are rendered by MapLibre symbol and circle layers, not Marker DOM pins; visibility never uses views, recency, popularity, or engagement; stable spatial/ID ordering controls density; higher zoom reveals more labels; long names remain complete in reading surfaces; attribution stays unobscured; automated checks use a network-free deterministic style object; the production style URL is replaceable through `NEXT_PUBLIC_MAP_STYLE_URL`; controls remain restrained and responsive; reduced-motion preferences disable nonessential transitions.

Ambiguities or assumptions: The MapLibre demo style is acceptable only as the documented local-prototype default and must be replaced before public traffic; its own style attribution plus MapLibre attribution satisfy the prototype; exact coordinate equality defines co-location in F005; nearby-but-not-identical density relies on MapLibre collision; the future `/explore` link may exist before F008 implements its destination; the initial viewport uses Singapore centre `[103.851959, 1.29027]` and zoom about 12.

Required capabilities: MapLibre GL JS, browser WebGL for the primary experience, the F004 viewport interface, configurable internet tile access for normal local browsing, a deterministic network-free style for tests, and in-app browser access for local visual/interaction verification.

Implementation paths: `src/components/map/` for MapLibre integration and pure display grouping/GeoJSON helpers; `src/app/page.tsx` and `src/app/globals.css` for the artwork shell; `.env.example` for style configuration; focused unit/component tests under `tests/`; and map architecture/testing documentation.

Verification surface: Unit tests for stable grouping, equal co-located labels, neutral ordering, long-name/minimum-zoom rules, and deterministic GeoJSON; component or source contract checks for direct symbol/circle layers, visible attribution, semantic in-view controls, loading/empty/error/retry, reduced motion, and no Marker usage; production build; root `./init.sh`; local in-app-browser desktop and mobile screenshots/interaction checks with the deterministic style or available configured style; `git diff --check`; and cold-start Evaluator Agent evidence.

## 17. F006 Normalized Requirement

Goal: Let a visitor deliberately place one Unicode community name while making the irreversible publication and Exact/Approximate privacy consequences understandable before submission.

Scope included: An explicit “Give a place another name” entry action; desktop/mobile centre-crosshair selection adjusted by moving the map; English-first name, optional story, and optional memory-date inputs; Approximate-default and Exact privacy controls; browser-only Approximate public-point generation; preview and no-edit warning; accessible validation and retryable submission; one auto-published POST; immediate return to the map with the new name selected and its stable detail link; focused unit and component/browser verification.

Scope excluded: Editing, deletion, drafts, accounts, creator identity, moderation, media, geolocation/GPS acquisition, address search, reverse geocoding, custom marker dragging, public production abuse protection, place detail implementation, and F007–F009 behavior.

Core flows: A visitor explicitly enters placement mode, pans the map beneath a fixed crosshair, confirms the visible point, enters a required name plus optional story/date, reviews Approximate or Exact consequences, previews the irreversible publication, and selects “Place this name.” Approximate transforms the transient selected point in the browser and posts only the shifted public point; Exact posts the confirmed point. Success updates the map once, selects the new name, exposes its stable detail link, and closes placement. Validation or server failure preserves entered content and provides an accessible retry path; cancellation creates nothing.

Constraints: Normal map taps never create; Approximate is default and uses the existing uniform 80–150 metre browser-safe transformation exactly once; no original Approximate coordinate may enter request JSON, persistence, logs, or returned data; Exact copy warns against private homes, sensitive information, and harassment; name/story/date limits match the F002/F004 contracts; UI remains English-first while accepting Unicode; submission is guarded against double activation; preview clearly states there is no MVP editing; the primary action is “Place this name”; controls are keyboard accessible, responsive, and visually quiet.

Ambiguities or assumptions: The current map centre is the confirmed selection, which is clearer and more mobile-friendly than a draggable marker; browser validation may be friendlier but the server remains authoritative; optional empty story/date fields are omitted from JSON; successful client insertion uses the exact public point already posted rather than waiting for a second viewport request; navigating the detail link may reach F007 only after that feature exists; cancellation returns to the unchanged browse state.

Required capabilities: The F003 browser-safe public-location function, F004 POST interface, the F005 MapLibre map reference and viewport state, React client state, native accessible form controls, deterministic injected randomness for unit tests, and local browser access for desktop/mobile interaction checks.

Implementation paths: `src/components/map/PlaceNameMap.tsx` for map-mode coordination; a project-owned creation component and pure payload helper under `src/components/place-names/`; `src/app/globals.css` for restrained responsive form/crosshair states; focused unit/source-contract tests under `tests/unit/`; and architecture/testing documentation.

Verification surface: Unit tests proving Approximate default payloads contain only the shifted public point, Exact identity, optional omission, Unicode preservation, and deterministic randomness; component/source checks for explicit entry, centred selection, warning copy, no-edit preview, accessible errors, double-submit prevention, retry and success integration; local desktop and 390px browser journeys for both precision modes and failure preservation; API integration inherited from F004; lint, type checking, production build, full root `./init.sh`, `git diff --check`, and separate cold-start Evaluator Agent evidence.

## 18. F008 Normalized Requirement

Goal: Provide a calm, accessible text alternative to the map and a durable artwork statement without introducing popularity, social, or dashboard mechanics.

Scope included: An English-first `/explore` page with Newest, Random, and current-map-area modes; bounded public-detail results with Unicode names and optional stories; loading, empty, and retryable error states; stable place links; an `/about` page containing the accepted proposition and equality principles; map links that carry the current public viewport into Explore; responsive/focus styling and automated route/component contracts.

Scope excluded: Infinite scrolling, search, filters, popularity ranking, analytics, creator identity, likes, comments, follows, trends, moderation, accounts, editing, images, place-detail changes, custom recommendation algorithms, and F009 release-level Playwright coverage.

Core flows: A visitor follows Explore from the map and sees bounded names for that public viewport, switches to Newest or Random, follows any result to its stable detail page, retries a failed load, or sees a quiet empty message. A visitor opens About from Explore or the map and reads why official and personal names coexist, why multiple names are equal, and why short or unexplained names are complete creative acts.

Constraints: Newest is ordered only by publication time with stable ID tie-breaking; Random uses the existing non-engagement repository method; current area uses only public viewport bounds; result payloads use existing public detail allowlists; every mode is bounded to at most 40 entries; English navigation and system copy must not restrict Unicode content; no social/ranking vocabulary or card-heavy dashboard layout; semantic controls, visible focus, responsive typography, and deterministic error/empty handling are required.

Ambiguities or assumptions: A bounded result count is sufficient instead of pagination for the MVP; Newest can reuse a world viewport because repository viewport reads already order by `publishedAt desc, id asc`; Random returns one item or the empty state; a missing/invalid map-area query falls back to the accepted Singapore prototype bounds; stories may be absent and are not synthesized or required.

Required capabilities: F004 application/repository viewport and Random reads, explicit public-detail projection, Next.js App Router pages and Route Handlers, React client fetching, current MapLibre bounds, jsdom component tests, and the existing recovery/database environment.

Implementation paths: `src/application/place-names/place-name-application.ts` for bounded detail exploration; `src/app/api/place-names/explore/route.ts`; `src/app/explore/` and a project-owned Explore component; `src/app/about/page.tsx`; `src/components/map/PlaceNameMap.tsx` for current-view links; `src/app/globals.css`; focused unit/component/integration tests; and architecture/testing/API documentation.

Verification surface: Application tests for strict bounds, bounded full-detail projection, Unicode story preservation, and failure conversion; component tests for all three modes plus loading/empty/error/retry and stable links; source/page contracts for the accepted About proposition and forbidden social/ranking terms; responsive local browser inspection; route/build inspection; lint, type checking, full root `./init.sh`, `git diff --check`, and cold-start Evaluator Agent evidence.

## 18. F007 Normalized Requirement

Goal: Give every published community name a stable, quiet reading page that treats it as the artwork, makes the local URL shareable, and offers nearby names as equal peers.

Scope included: A server-rendered `/place/[id]` route; name-first English-first presentation; optional Unicode story and memory date; creation date and precision wording; compact MapLibre context using only the public point; up to eight nearby public-coordinate results under the exact heading “Other names around here”; an empty-nearby state; Web Share with clipboard fallback; loading, not-found, unexpected-error, keyboard/focus, and responsive states; durable component tests.

Scope excluded: Editing, deletion, creator profiles, comments, popularity, ranking, directions, reverse geocoding, private coordinates, full Explore behavior, moderation, social previews, remote sharing guarantees, and F008–F009 behavior.

Core flows: A visitor follows or refreshes a stable detail URL; the server loads the public detail and nearby peers. The full name and optional story appear before metadata and a compact public-point map. The visitor follows an equal nearby-name link, invokes native sharing when available, or copies the current locally running URL when it is not. Missing IDs show a quiet not-found page, server failures show a retry boundary, and a place with no nearby results explicitly says the area is quiet.

Constraints: Only F004 public contracts may reach rendering; Approximate pages use the stored shifted point unchanged; heading text is exactly “Other names around here”; nearby results have no numbers, popularity, duplicate/canonical/winner language, distance ranking UI, or creator identity; all stable links use `/place/[id]`; dates render deterministically in English; map attribution remains visible; sharing is initiated by the user; clipboard status is announced accessibly; layout supports narrow mobile widths and visible keyboard focus.

Ambiguities or assumptions: Server components may call the existing application composition root directly rather than loop through local HTTP; nearby application ordering remains neutral distance/ID order but the UI does not label it as a rank; local clipboard sharing is useful even though recipients need access to the same host; Web Share cancellation is silent; a compact non-interactive MapLibre map provides enough geographic context without duplicating the main browsing experience.

Required capabilities: Next.js dynamic Server Components and not-found/error boundaries, the F004 detail/nearby application interfaces, MapLibre GL JS, browser Web Share and Clipboard APIs with capability detection, jsdom React interaction tests, and the existing PostgreSQL recovery environment.

Implementation paths: `src/app/place/[id]/` for page/loading/error/not-found behavior; `src/components/place-names/` for the reading view and share control; `src/components/map/` for public-point map context; `src/app/globals.css` for responsive artwork styling; component/source tests under `tests/`; and architecture/testing documentation.

Verification surface: Component runtime tests for Unicode, optional and absent story/date, exact heading, equal nearby links, empty nearby state, native share, clipboard fallback, and share error status; page/source tests for server loading, stable refresh path, not-found and error boundaries, public-only map inputs, focus and responsive styles; production route build inspection; local desktop/mobile browser checks; lint, type checking, full tests, root `./init.sh`, `git diff --check`, and separate cold-start Evaluator Agent evidence.

## 19. F009 Normalized Requirement

Goal: Turn the complete local art prototype into a reproducibly verified release candidate whose critical privacy, reading, discovery, responsive, and accessibility behaviors can be recovered from a fresh checkout.

Scope included: Repository-owned Playwright Chromium configuration and deterministic test style; seeded map exploration; direct typographic-name and text-fallback checks; Exact and Approximate creation journeys; inspection proving Approximate requests omit the original selection; detail refresh, clipboard share fallback, equal nearby links, Random exploration, and a representative mobile viewport; release accessibility assertions; root recovery integration; final setup, testing, map attribution, local-sharing, privacy, and production-exclusion documentation; durable manual visual evaluation notes.

Scope excluded: Public hosting, CI-provider configuration, cross-browser matrix beyond Chromium, automated WCAG certification, accounts, moderation, rate limiting, analytics, media, production tile procurement, production sharing guarantees, editing, deletion, and new product behavior beyond F001–F008.

Core flows: A fresh checkout runs `./init.sh`, restores dependencies and Chromium, prepares and seeds PostgreSQL, passes static/integration/component tests and production build, starts the deterministic local app, and completes browser journeys before the health smoke test. Playwright explores seeded names, creates and cleans an Exact record, intercepts an Approximate submission to inspect its public-only payload, refreshes and shares a stable detail route, follows equal nearby names, uses Random discovery, and repeats the essential map/read path at mobile width. A maintainer can run each documented phase separately and diagnose artifacts after failure.

Constraints: Browser tests must not require live tiles; database test rows use a distinctive prefix and are removed before and after; one worker avoids shared-state races; Approximate assertions inspect serialized network JSON and must never persist the transient selected point; Playwright is a required fail-closed recovery phase; browser binaries are installed through the pinned package command; semantic controls, visible focus, reduced motion, readable contrast, loading, empty, validation, not-found, and server-error states retain automated evidence; manual visual conclusions are documented without weakening automated gates.

Ambiguities or assumptions: Chromium is the MVP release browser; Next development server is acceptable for deterministic browser verification while production compilation remains a separate required phase; clipboard permission can be granted in the isolated test context; WebGL may be unavailable headlessly, so the deterministic MapLibre background plus semantic/projected-name fallback remains the browser test surface; local URLs are shareable only to recipients who can reach the same host; public launch requires a separate attributed map provider and production safety work.

Required capabilities: Node/npm recovery, PostgreSQL 17, all F001–F008 application behavior, `@playwright/test`, downloaded Playwright Chromium, loopback server access, deterministic `NEXT_PUBLIC_MAP_STYLE_URL=test`, clipboard permissions, database cleanup through the existing Prisma client, and the Harness cold evaluator.

Implementation paths: `playwright.config.ts`; `tests/e2e/`; root package scripts, lockfile, `.gitignore`, and `init.sh`; `README.md`, `docs/testing.md`, `docs/architecture.md`, and `docs/release-evaluation.md`; existing deterministic map fixture and application routes; Harness coding/evaluation run records.

Verification surface: `npm run test:e2e:install`; `npm run test:e2e`; Playwright assertions and failure traces/screenshots; 390x844 viewport; source and runtime accessibility checks; `npm run lint`; `npm run typecheck`; full Vitest including PostgreSQL integration; `npm run build`; real health smoke; two repeatable `./init.sh` runs when practical; `git diff --check`; manual visual evidence note; and separate cold-start Evaluator Agent acceptance.

## 20. F010 Normalized Requirement

Goal: Make place selection visibly understandable and operable on mobile and desktop by separating map-point selection from the name form, so the form never hides the crosshair before the visitor confirms the place.

Scope included: A dedicated selection step entered from “Give a place another name”; a fully visible and pannable map beneath a fixed centre crosshair; quiet instructions plus explicit Cancel and “Use this place” actions; coordinate capture only when the visitor confirms; transition into the existing write, privacy, preview, and submission flow after confirmation; responsive styling; and durable browser/source coverage at 390px and desktop widths.

Scope excluded: Map-provider or fallback changes, address search, GPS/geolocation, draggable markers, reverse geocoding, coordinate text display, form redesign, new privacy rules, detail-card changes, Explore/About changes, editing an already published name, and unrelated visual polish.

Core flows: A visitor dismisses or bypasses the artwork statement by selecting “Give a place another name,” sees the map and centre crosshair without the form, pans or zooms until the intended point sits beneath the crosshair, and chooses “Use this place.” The current map centre is snapshotted as the confirmed coordinate, the crosshair and selection controls leave, and the existing name form opens using that fixed coordinate. Cancel exits without creating anything. Exact and Approximate submission behavior remains unchanged after confirmation.

Constraints: Normal map taps never create; the selection step must leave enough of the map visible and interactive at 390x844; the fixed crosshair is present only while choosing the point; the form must not render before confirmation; the confirmed coordinate must not drift when the map later moves; selection controls use semantic buttons, visible focus, concise English-first copy, and restrained artwork styling; existing public-coordinate privacy and double-submission guarantees must remain intact.

Ambiguities or assumptions: “Use this place” is the accepted quiet confirmation wording; selection starts at the current map centre; the map remains usable through pointer, touch, zoom controls, and keyboard behavior already provided by MapLibre; cancelling from selection returns to ordinary browse mode; changing the place after the form opens is out of scope for this focused repair and can be reconsidered during later acceptance.

Required capabilities: Existing F003 privacy transformation, F005 MapLibre map state, F006 creation form and payload flow, responsive CSS, the deterministic test map style, Vitest source/component contracts, Playwright Chromium, and the existing local PostgreSQL recovery environment.

Implementation paths: `src/components/map/PlaceNameMap.tsx` for explicit selecting/confirmed state and coordinate snapshotting; `src/app/globals.css` for the unobtrusive selection controls and mobile map visibility; existing creation tests under `tests/unit/` and `tests/e2e/art-prototype.spec.ts`; testing documentation only if the durable command surface changes.

Verification surface: Source/component contracts prove the form is gated behind confirmation and the coordinate is snapshotted; Playwright verifies that 390x844 entry shows the map, crosshair, Cancel, and “Use this place” while the form is absent, then shows the form only after confirmation; existing Exact and Approximate journeys continue through the new step and preserve public-only payload behavior; lint, type checking, focused and full tests, production build, root `./init.sh`, `git diff --check`, and separate cold-start Evaluator Agent evidence.

Decomposition decision: This remains one feature because it is a single coherent repair to the location-selection boundary, uses one frontend/browser verification surface, and has no independent backend, infrastructure, or unrelated product behavior that could be accepted separately.

## 21. F011 Normalized Requirement

Goal: Replace the generic MapLibre demo background with OneMap Grey as the subdued, authoritative Singapore geography beneath the existing community-name artwork, while preserving deterministic verification and explicit provider attribution.

Scope included: A project-owned MapLibre style adapter for the official OneMap Grey raster XYZ service; Singapore source bounds and supported zoom metadata; the required OneMap logo, contributors, and Singapore Land Authority attribution; community point and text layers installed above the raster geography; the existing `NEXT_PUBLIC_MAP_STYLE_URL` override; network-free `test` style behavior; graceful style timeout fallback; and map-provider architecture, environment, and testing documentation.

Scope excluded: OneMap Search, reverse geocoding, token acquisition or storage, importing OneMap features into PostgreSQL, custom tile hosting, offline tile downloads, changing community-name persistence, changing location privacy, changing the placement form, production deployment, and unrelated visual redesign.

Core flows: With the default configuration, a visitor opens the Singapore map and MapLibre requests OneMap Grey raster tiles as the subdued real-world layer. After style load, the existing community points and typographic names are installed last and remain the primary visual layer. Provider attribution stays visibly available. Automated and browser tests select the deterministic `test` style and never require live OneMap availability. If the configured live style does not load, the existing timeout fallback retains an operable geographic canvas and semantic name exploration.

Constraints: Use the official OneMap Grey XYZ contract `https://www.onemap.gov.sg/maps/tiles/Grey/{z}/{x}/{y}.png`, EPSG:3857, zoom 11–19, and published Singapore bounds; do not require API credentials for basemap tiles; preserve the exact required attribution links and visible logo; keep MapLibre attribution control unobscured; never place official raster geography above community artwork; keep provider-specific configuration out of domain and persistence modules; preserve configurable third-party style overrides; and verify external behavior from official documentation and a captured real style response rather than inference.

Ambiguities or assumptions: OneMap Grey, rather than GreyLite or Grey HD, is the accepted first real-world visual layer; the initial zoom of 12 remains within the provider range; direct map panning and the existing centre crosshair are sufficient for initial positioning; token-authenticated search and reverse geocoding are deferred; a provider outage may fall back to the deterministic neutral canvas without claiming OneMap content is present.

Required capabilities: MapLibre GL JS raster sources and attribution rendering, browser access to the public OneMap tile service during ordinary use, the official OneMap Grey documentation and captured Mapbox-style shape, the existing deterministic test style, and the Harness cold evaluator.

Implementation paths: `src/components/map/` for the provider style adapter and layer-order integration; `.env.example` for the default provider selector or override; focused unit/source contracts under `tests/unit/`; existing Playwright map journeys; `README.md`, `docs/architecture.md`, and `docs/testing.md`; and a Harness coding run note recording the verified official contract.

Verification surface: Pure tests inspect raster URL, bounds, min/max zoom, required attribution, and base-layer ordering; source/component tests prove community layers install after style load and `test`/custom overrides remain supported; the deterministic Playwright suite remains network-free; lint, type checking, full tests, production build, root `./init.sh`, `git diff --check`, captured official OneMap response evidence, and separate cold-start Evaluator Agent acceptance all pass.

Decomposition decision: F011 is one feature because provider adaptation, attribution, layer order, fallback, and their documentation form one independently valuable map-rendering capability with a shared frontend verification surface. Token-authenticated search and reverse geocoding are intentionally deferred because they require a separate server/API capability and user interaction flow.

## 22. F012 Normalized Requirement

Goal: Prevent fictional development fixtures from entering the database intended for the first real Singapore artworks, while keeping fresh-checkout development and automated verification reproducible.

Scope included: An explicit `demo` versus `real` data profile in shell-compatible environment configuration; validation of the profile during root recovery; demo-only execution of the repeatable fictional seed command; a clearly named manual demo-seed command; real-profile migration and application recovery that never inserts fictional records; documentation for using a distinct real `DATABASE_URL` and `POSTGRES_DB`; and contract tests for both recovery branches.

Scope excluded: Importing real data, deleting already seeded rows automatically, copying data between databases, production hosting, backups, accounts, moderation, submission lifecycle changes, user identity, batch CSV/GeoJSON ingestion, and changing the current auto-publish behavior.

Core flows: A developer uses the default `demo` profile and `./init.sh` continues to migrate and seed the eight deterministic fictional Singapore records needed by tests. The owner configures a distinct database and the `real` profile, runs `./init.sh`, receives migrations and complete application verification without any demo-seed execution, starts the app, and enters the first real names through the existing Exact/Approximate placement journey. A maintainer can intentionally restore demo fixtures through the explicitly named command.

Constraints: The profile must fail closed on unknown values; `demo` remains the checked-in non-secret local default so fresh-checkout verification is unchanged; `real` must skip rather than delete or mutate existing records; test setup must remain deterministic; real names must be entered through existing validated public interfaces; shell configuration remains compatible with root recovery; no secret or real database URL is committed.

Ambiguities or assumptions: The owner is the initial real contributor and does not need batch import, identity, moderation, or withdrawal tooling; manual `.env` configuration is acceptable for the first real database; the owner will use a distinct database rather than repurpose a database that already contains fictional rows; changing profiles does not automatically clean either database; lifecycle states remain deferred.

Required capabilities: Existing PostgreSQL/Prisma migration and seed commands, shell-readable `.env`, distinct database configuration, Vitest source/contract checks, the deterministic demo test environment, and root recovery.

Implementation paths: `.env.example`; root `init.sh`; `package.json` and Prisma seed configuration; focused shell/source contract tests under `tests/`; `README.md` and testing/architecture documentation; existing `prisma/seed.ts` retained as demo-only fixture code; and Harness run evidence.

Verification surface: Contract tests prove `demo` invokes the named seed command, `real` does not invoke any fictional seed, and invalid profiles exit non-zero; the existing repeatable seed integration test passes; a real-profile recovery branch applies migrations without inserting the eight stable demo IDs using an isolated test database or equivalent durable verification; default full `./init.sh`, lint, type checking, tests, production build, Playwright, smoke, `git diff --check`, and cold-start Evaluator Agent acceptance pass.

Decomposition decision: F012 is separate from F011 because database recovery and fixture isolation have an independent runtime boundary, risk domain, and verification surface; either capability can succeed or fail without determining the other.

## 23. F013 Normalized Requirement

Goal: Keep the real OneMap Grey geography continuously visible after it begins rendering by removing the fixed-time style replacement that mistakes slow or incomplete tile loading for a provider failure.

Scope included: The full Singapore community-name map's live-style lifecycle; explicit separation between the deterministic `test` style and live OneMap/custom styles; initialization-time projected community labels for the project-owned OneMap style that has no glyph source; preservation of community point and typographic layers, visible provider attribution, map controls, placement, and semantic exploration while live raster tiles continue loading; a regression contract that forbids automatic replacement of a live style with `TEST_MAP_STYLE`; delayed browser verification beyond the former four-second threshold; and concise architecture/testing documentation of the revised fallback boundary.

Scope excluded: OneMap Search or reverse geocoding, changing tile providers or tile URLs, adding proxy or offline tiles, redesigning the map, changing compact detail maps, changing persistence or privacy behavior, retry UI for individual raster tiles, public deployment, and broader network-observability work.

Core flows: A visitor refreshes the default map, sees OneMap roads and coastline begin rendering, and continues to see them after five seconds and during later interaction even if some raster requests remain pending. Community names use the existing projected label overlay from initialization and remain above the raster geography throughout. Automated browser journeys that explicitly configure `NEXT_PUBLIC_MAP_STYLE_URL=test` continue to use the deterministic projected-label canvas without network access. A complete custom live-style override keeps its native MapLibre labels and is never silently replaced merely because `map.isStyleLoaded()` is false at an arbitrary deadline.

Constraints: `TEST_MAP_STYLE` may activate only for the explicit `test` selector; projected labels are chosen once at initialization for the project-owned OneMap and test styles rather than activated as a live failure response; custom complete style overrides retain native MapLibre labels; live styles must not call `map.setStyle(TEST_MAP_STYLE)` from a timer or from incomplete aggregate style state; delayed or partially loaded raster tiles are not provider failure; existing OneMap attribution and community-layer order remain intact; no new dependency or external credential is required.

Ambiguities or assumptions: A live raster outage may leave MapLibre's neutral canvas with semantic/text exploration still available, but silently replacing the configured provider with a test fixture is worse than retaining the configured style and its native retry behavior. A dedicated user-facing live-tile error treatment is deferred because it is independently designable and not required to correct this destructive timeout. Five to six seconds is sufficient regression time because it crosses the former four-second trigger deterministically.

Required capabilities: Existing F011 OneMap style adapter and deterministic test style, MapLibre's native raster loading and retry behavior, Vitest source contracts, the production Webpack build, local loopback server access, in-app browser control, live access to OneMap for manual acceptance, and the Harness cold evaluator.

Implementation paths: `src/components/map/PlaceNameMap.tsx` for removal of the destructive timeout and explicit test-only projected-label selection; `tests/unit/place-name-display.test.ts` for the live-style lifecycle regression contract; `docs/architecture.md` and `docs/testing.md` for the fallback boundary; and Harness run evidence for delayed real-browser verification.

Verification surface: Focused Vitest assertions prove the full map contains no timeout-driven `map.setStyle(TEST_MAP_STYLE)`, `isStyleLoaded()` fallback, or live mutation of projected-label mode while preserving explicit `test` selection and initialization-time OneMap projected labels; existing provider and map component tests pass; lint, type checking, full Vitest, production build, deterministic Playwright, root `./init.sh`, and `git diff --check` pass; a production server using `onemap-grey` retains OneMap attribution and visible community labels over roads/coastline after at least 5.5 seconds without switching styles; separate cold-start Evaluator Agent evidence accepts F013.

Decomposition decision: This remains one feature because it is one coherent lifecycle repair in the full-map frontend with one regression and browser-verification surface. A future user-facing provider-outage treatment would have independent behavior and is intentionally excluded.

## 24. F014 Normalized Requirement

Goal: Let a visitor explicitly centre the placement crosshair near the device's current position so choosing a meaningful Singapore location usually requires only a small map adjustment on either phone or computer.

Scope included: A restrained “Locate me” action visible only during the existing choose-place step; browser Geolocation API acquisition after that explicit action; locating, success, unsupported, denied, unavailable, timeout, inaccurate, and outside-Singapore feedback; accuracy-aware MapLibre movement that respects reduced-motion preferences; continued centre-crosshair dragging and explicit “Use this place” confirmation; desktop/mobile behavior; privacy and interaction tests.

Scope excluded: Automatic permission prompts on page load or placement entry, continuous position watching, background location, route tracking, address search, reverse geocoding, IP geolocation, a stored submission/location history, persistence or API changes, an accuracy circle, device-orientation features, expanding the artwork beyond Singapore, and satellite imagery.

Core flows: A visitor enters choose-place mode and may continue panning manually without granting location access. If the visitor activates “Locate me,” the browser requests one current position. While waiting, the control exposes a non-blocking locating state. A usable Singapore result moves the map beneath the fixed crosshair at an accuracy-appropriate zoom, states the approximate browser-reported accuracy, and leaves the visitor free to drag before selecting “Use this place.” Permission denial, unsupported browsers, timeout, unavailable coordinates, an invalid result, or a result outside OneMap's Singapore coverage leaves the map at its previous position and presents concise retryable guidance without blocking manual placement.

Constraints: Location access is initiated only by the visitor's explicit action; use `navigator.geolocation.getCurrentPosition` rather than continuous watching; request high accuracy with a finite timeout and bounded cached-position age; never send, log, persist, or place raw device coordinates merely because acquisition succeeded; only the map centre explicitly confirmed by “Use this place” enters the existing transient Exact/Approximate flow, and Approximate continues to transmit only its generated public offset; do not describe browser location as exact; validate finite coordinate and accuracy values; keep OneMap's Singapore coverage boundary; preserve MapLibre attribution, community labels, selection cancellation, keyboard focus, reduced motion, and mobile touch usability.

Ambiguities or assumptions: The action label is “Locate me”; permission is not preflighted through the Permissions API because browser support differs and the Geolocation callback is authoritative; `enableHighAccuracy: true`, a ten-second timeout, and a one-minute maximum age are suitable defaults; results at or below roughly 100 metres may zoom closely while less accurate results use a wider view and show their reported uncertainty; a result outside the supported Singapore bounds is not applied; HTTPS is required in deployed environments while loopback remains suitable for local acceptance; browser-reported accuracy is an estimate, not a guarantee.

Required capabilities: Browser Geolocation API in a secure context, the existing MapLibre map reference and centre-crosshair placement state, a deterministic navigator mock for component tests, Playwright geolocation/context permissions for browser verification, and the existing network-free test map style.

Implementation paths: `src/components/map/PlaceNameMap.tsx` for acquisition and map movement; a small project-owned location helper if validation, error mapping, bounds, or zoom policy benefits from isolation; `src/app/globals.css` for quiet responsive status/action treatment; focused component/unit tests under `tests/`; the existing Playwright placement journey for a granted-location path and manual fallback; architecture/testing documentation; and Harness run evidence.

Verification surface: Unit tests cover result validation, Singapore bounds, accuracy display/zoom policy, and error copy where extracted; component tests mock success, denial, timeout, unsupported API, retry, no automatic acquisition, and no transition to writing until explicit confirmation; Playwright grants deterministic desktop/mobile coordinates and proves the crosshair-centred map remains draggable before “Use this place”; existing Approximate public-only payload evidence remains green; lint, type checking, production build, full root `./init.sh`, `git diff --check`, and separate cold-start Evaluator Agent evidence pass.

Decomposition decision: Device-assisted placement is one independently valuable frontend behavior with no server or persistence change, so acquisition, feedback, map movement, and regression coverage remain one F014 feature. Satellite imagery has a separate provider, credential, licensing, visual-design, and verification boundary and is therefore deferred as F015.

## 25. F015 Normalized Requirement (Deferred)

Goal: Offer MapTiler satellite imagery as an optional richer real-world context while retaining OneMap Grey as the quiet authoritative map and community names as the artwork's primary layer.

Scope included: A user-visible Map/Satellite choice; OneMap Grey as the map option; a MapTiler Satellite raster or compatible style rendered through the existing MapLibre boundary; a subdued visual treatment that preserves community-name legibility; satellite availability during placement; required MapTiler attribution; configuration through an uncommitted API key; deterministic no-network tests; and usage/error fallback that leaves OneMap available.

Scope excluded: Implementation during F014, committing a MapTiler credential, Google Maps tiles or renderer migration, satellite search or analytics, offline imagery, imagery storage or caching, removing OneMap, presenting imagery as live, and making satellite access a prerequisite for manual placement.

Core flows: A visitor browses the existing OneMap Grey view and may explicitly switch to Satellite for richer physical context, particularly while choosing a place. Community names, crosshair selection, controls, and attribution remain above the imagery. If credentials are absent or imagery cannot load, OneMap remains usable and the visitor can continue without satellite access.

Constraints: Use MapTiler under the plan and attribution terms applicable at implementation time; keep secrets out of git and client configuration limited to a provider-restricted public key; retain provider attribution; preserve typographic contrast through tested overlays or style adjustments; never fetch unofficial Google tiles; do not claim imagery is current or real time; automated tests must not consume live MapTiler quota.

Ambiguities or assumptions: MapTiler is the accepted provider because its Satellite TileJSON works through the existing MapLibre renderer. OneMap remains the initial/default map, Satellite is always an explicit session-local choice, and the same choice remains available while placing a name. The existing ignored `.env` contains a browser key for local live evaluation; the key is not committed and must be restricted in the MapTiler dashboard before public use. The Free plan is suitable only for non-commercial or research/development use and requires visible MapTiler branding; commercial licensing remains deferred until intended public use is known. Satellite capture date and detail vary and the interface does not call the imagery live.

Required capabilities: A MapTiler account and appropriately restricted API key, current provider documentation and licensing review, live network access for manual visual evaluation, MapLibre-compatible style or raster endpoints, deterministic test fixtures, and budget/quota awareness.

Implementation paths: The existing map-style adapter and map components, environment examples and provider documentation, restrained toggle/status styling, focused provider and accessibility contracts, deterministic Playwright coverage, and captured live visual evidence.

Verification surface: Provider configuration and secret-safety contracts; visible and correct attribution; toggle, fallback, label contrast, selection, desktop/mobile, and reduced-motion checks; deterministic network-free tests; live Singapore visual comparison before acceptance; full root recovery and independent Evaluator evidence.

Decomposition decision: F015 is separate from F014 because external imagery credentials, licensing, quota, attribution, and visual competition can be evaluated independently from browser device positioning. The resumed F015 run implements only this provider/toggle boundary and does not reopen F014.

## 26. F016 Normalized Requirement

Goal: Reduce primary navigation competition by presenting the optional Map/Satellite basemap choice as one compact dropdown rather than two first-level buttons.

Scope included: Replace the full-map header's two-button basemap group with one native, keyboard-accessible select control; show Map and Satellite as its options; keep the selected option synchronized with the existing session-local basemap state and MapTiler failure fallback; retain OneMap as the default; preserve desktop/mobile header layout, provider attribution, placement, names, and map behavior; update deterministic interaction and source contracts.

Scope excluded: Adding basemap providers or options, persisting the choice across refreshes, changing OneMap/MapTiler styles or credentials, changing compact detail maps, redesigning other header actions, custom menu libraries, database/API changes, and public deployment work.

Core flows: A visitor sees one restrained map-background dropdown in the header when satellite is configured, opens it with pointer or keyboard, selects Satellite, and sees the existing satellite style and branding. Selecting Map restores OneMap. If MapTiler fails, the map returns to OneMap and the dropdown value also returns to Map. Without a configured MapTiler key, no basemap selector is shown, matching existing behavior.

Constraints: Use semantic native form controls with an accessible name, visible focus, and touch-friendly sizing; do not expose Map and Satellite as separate first-level actions; keep automated tests quota-free; retain session-local state, source-specific fallback, camera preservation, community layer restoration, and existing provider obligations; avoid new dependencies.

Ambiguities or assumptions: “Dropdown” means a native HTML `select`, which provides the strongest keyboard/mobile behavior with the least custom menu machinery. The compact control may display only the current option text while its accessible name remains “Map background.” The two available values remain exactly Map and Satellite.

Required capabilities: Existing F015 basemap state and style-switching boundary, native HTML select support, current deterministic Playwright test style, focused source contracts, and local in-app-browser visual verification.

Implementation paths: `src/components/map/PlaceNameMap.tsx` for the semantic select; `src/app/globals.css` for restrained select styling; `tests/unit/place-name-display.test.ts` and `tests/e2e/art-prototype.spec.ts` for source and interaction contracts; architecture/testing notes only if the control semantics require clarification; and Harness run evidence.

Verification surface: Focused tests prove one accessible select with Map/Satellite options, synchronized state, source-specific fallback, and absence of separate basemap buttons; deterministic Playwright selects Satellite then Map without live MapTiler requests and preserves names/branding; desktop and mobile visual checks confirm the selector does not compete with first-level actions; lint, type checking, production build, full root `./init.sh`, `git diff --check`, and cold-start Evaluator Agent evidence pass.

Decomposition decision: F016 is one small independently verifiable frontend refinement with no provider, data, or infrastructure change, so semantic control replacement, styling, and its shared interaction verification remain together.

## 27. F017 Normalized Requirement

Goal: Replace the operating-system-styled basemap select popup with a project-owned dropdown whose Satellite option opens directly below the current Map control and visually belongs to the artwork interface.

Scope included: A compact current-value trigger in the existing header position; a project-owned menu anchored immediately below it; Map and Satellite menu choices with the non-current Satellite row visible directly beneath Map when opened from the default state; cream translucent background, square restrained geometry, current typography, subtle border/focus/selected treatment; click, keyboard, Escape, outside-click, and focus behavior; synchronization with existing basemap state and provider fallback; deterministic and live visual verification.

Scope excluded: New basemap providers, persistence across refreshes, provider/style/credential changes, redesign of other navigation actions, generic design-system work, third-party menu dependencies, database/API changes, and imitation of the macOS blue highlight, rounded popup, or checkmark chrome shown in the rejected native select.

Core flows: A visitor activates the Map trigger and a two-row menu opens flush beneath it, visually continuing the existing header surface. Map is indicated quietly as selected and Satellite appears directly below. Choosing Satellite closes the menu, changes the basemap, and changes the trigger text to Satellite; reopening exposes Map as the alternative. Escape or clicking elsewhere closes without changing the map. If MapTiler fails, the trigger returns to Map and any open menu closes.

Constraints: Use accessible menu-button semantics with `aria-haspopup`, `aria-expanded`, menu items, visible focus, Arrow Up/Down, Home/End, Enter/Space, Escape, and focus return; support pointer and touch; remain within the viewport on narrow screens; keep the existing header's muted paper/ink styling and avoid OS-native popup appearance; no new dependency; retain all F015/F016 provider, quota, branding, community-layer, placement, and fallback guarantees.

Ambiguities or assumptions: “在原有的 Map 下面出现 Satellite” means the default trigger stays in its current position and the expanded custom menu is vertically anchored to its lower edge, with Map first and Satellite second. Both choices remain visible while open so the current selection is understandable, but selection is signalled through a restrained text/line treatment rather than blue fill or a platform checkmark. The menu may overlay the map because that matches other header controls.

Required capabilities: Existing controlled basemap state, React focus/outside-click handling, semantic button/menu primitives, current CSS visual tokens, deterministic Playwright, and in-app-browser screenshot inspection.

Implementation paths: A focused project-owned basemap menu component under `src/components/map/`; `PlaceNameMap.tsx` integration; `src/app/globals.css`; component/source tests and the seeded Playwright journey; concise architecture/testing updates; and Harness run evidence.

Verification surface: Component tests cover open/close, current value, selection, Escape, outside click, arrow navigation, and focus return; source/accessibility contracts reject native `select` and require menu-button semantics; deterministic Playwright opens the menu, verifies Satellite is directly below Map, switches both ways without live quota, and checks narrow viewport containment; live browser screenshots compare the closed and open control with the existing header style; lint, type checking, full root recovery, `git diff --check`, and cold evaluator evidence pass.

Decomposition decision: F017 is separate from accepted F016 because it replaces the native control implementation and introduces a focused keyboard/focus interaction boundary, but it remains one coherent frontend refinement with one visual and interaction verification surface.
