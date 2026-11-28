# Another Name

Another Name is a public-art prototype for giving places unofficial, personal names.

> Maps tell us where places are. People tell us what they mean.

The repository contains a Next.js App Router application, PostgreSQL/Prisma recovery path, a Unicode-capable place-name persistence boundary, deterministic verification commands, and a real health-endpoint smoke test. User-visible product behavior is tracked separately in `.agent-harness/feature_list.json`.

## Fresh-checkout recovery

Requirements:

- Node.js 20.9 or newer; Node 22 is the project `.nvmrc` default.
- npm.
- Either Docker with Docker Compose and a running daemon, or local PostgreSQL 17 command-line tools (`initdb`, `pg_ctl`, `pg_isready`, `psql`, and `createdb`).

Run:

```bash
./init.sh
```

The command verifies the Harness, creates `.env` from `.env.example` when needed, restores npm dependencies, starts PostgreSQL, recovers the configured application database plus an isolated test database, runs lint/type/unit/integration/build/browser checks, starts the production Next.js process, calls `/api/health`, and exits non-zero if a required phase fails. The default `APP_DATA_PROFILE=demo` loads repeatable fictional records into the application database; `real` never does.

Production builds use Next.js's documented `--webpack` mode. This keeps recovery compatible with restricted agent/CI environments where Turbopack's CSS worker cannot bind an internal local port.

Docker Compose is the canonical database path. When its daemon is unavailable, `scripts/start-database.sh` uses a project-managed local PostgreSQL data directory under `.runtime/`; this fallback is automatic and remains reproducible from repository scripts.

## Development commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run test:e2e:install
npm run test:e2e
npm run build
npm run db:generate
npm run db:migrate
npm run db:seed:demo
npm run db:seed:load-demo
npm run db:clear:load-demo
npm run db:status
```

The development app defaults to `http://localhost:3000`. The recovery smoke test uses `APP_PORT=3100` by default so it does not claim the usual development port.

## Project boundaries

- `src/app/`: Next.js routes and server entry points.
- `src/domain/`: framework-independent rules.
- `src/application/`: use cases coordinating domain and infrastructure.
- `src/infrastructure/`: Prisma and external adapters.
- `src/components/map/`: MapLibre-specific UI boundaries.
- `prisma/`: schema and migrations.
- `tests/`: project-owned verification.

The JSON interface contract for creation, viewport labels, detail, Random, and
nearby reads is documented in `docs/api.md`.

Do not implement the product inside `.agent-harness/examples/`; those files only verify the Harness itself.

The `PlaceName` model stores only public display coordinates. It intentionally has
no original-coordinate field for Approximate submissions. Demo seed records use
stable IDs and fictional English names around non-sensitive Singapore public areas,
so repeated demo-seed runs update the same eight records instead of creating
duplicates.

## Environment

`.env.example` contains non-secret local defaults. `.env` and local provider configuration are ignored. Never commit real credentials.
Keep local `.env` values in shell-compatible `KEY=value` form; root `./init.sh` exports them so Compose, the local PostgreSQL fallback, Prisma, and the smoke process use the same settings.

### Demo and real artwork data

The checked-in environment uses two distinct databases:

- `DATABASE_URL` / `POSTGRES_DB` is the application database.
- `TEST_DATABASE_URL` / `POSTGRES_TEST_DB` is disposable fixture data used by Vitest and Playwright.

Fresh checkouts default to `APP_DATA_PROFILE=demo`, so the application database receives the eight fictional Singapore records. To begin entering real artworks, configure a separate, empty database in the ignored `.env` file and set all three application values together:

```bash
APP_DATA_PROFILE=real
POSTGRES_DB=another_name_real
DATABASE_URL=postgresql://another_name:another_name@127.0.0.1:55432/another_name_real?schema=public
```

Keep `TEST_DATABASE_URL` pointed at `another_name_test`. Then run `./init.sh` and enter real names through the existing map placement flow. Real mode applies migrations but never runs the fictional seed against `DATABASE_URL`; all database-mutating tests run against `TEST_DATABASE_URL` instead. Changing profiles never deletes, moves, or cleans existing rows, so do not repurpose a database that already contains demo records. `npm run db:seed:demo` is intentionally explicit and should only be pointed at a disposable demo or test database.

`NEXT_PUBLIC_MAP_STYLE_URL` configures the MapLibre style. The checked-in `onemap-grey` default uses Singapore Land Authority's public OneMap Grey XYZ tiles as the subdued official-geography layer. The project-owned style preserves the required OneMap logo, contributors, and Singapore Land Authority attribution while MapLibre installs community points and names above the raster base. OneMap basemap tiles do not require an API token. Set a complete style URL to override the provider, or set the value to `test` for the network-free deterministic background used by automated browser checks.

### Optional 500-name visual-load batch

While `APP_DATA_PROFILE=demo`, load an additional reversible synthetic batch for dense visual inspection:

```bash
npm run db:seed:load-demo
```

The command restores exactly 500 stable reserved records: 200 deliberately absurd names, 200 plausible fictional personal names, and 100 deterministic seeded-random names. Together with the canonical eight demo seeds, the application database then contains 508 demo records unless it already has unrelated rows. The fixture includes 320 records around dense/co-located public-area clusters at Marina Bay, the Botanic Gardens, East Coast Park, Jurong Lake Gardens, and Punggol Waterway Park, plus 180 records spread across other non-sensitive public areas. It mixes Unicode, short/long text, optional stories and dates, and Exact/Approximate public display coordinates.

Load output reports category counts, the reserved ID range, and UTC `createdAt` / `publishedAt` windows. Re-running the command atomically restores the same IDs, content, and coordinates without duplicates. Remove only this batch with:

```bash
npm run db:clear:load-demo
```

Cleanup targets the 500 reserved IDs, not an open-ended timestamp range, so the original eight demo records and unrelated rows remain. Both commands fail closed unless the active profile is exactly `demo`. Normal `npm run db:seed:demo` and root `./init.sh` intentionally remain lightweight and never load this batch automatically.

`NEXT_PUBLIC_MAPTILER_KEY` optionally enables the compact **Map / Satellite** dropdown on the default OneMap experience. Obtain a browser API key from MapTiler, keep it only in the ignored `.env`, and apply the narrowest website/origin restrictions supported by the provider dashboard. Because this is a `NEXT_PUBLIC_` browser key, visitors can inspect it; it must never be treated as a server secret or granted unrelated privileges. Satellite is user-selected, visually subdued, and falls back to OneMap on provider-source failure. Missing keys simply leave the OneMap-only experience intact. Automated tests use the explicit `test` selector and `test` key sentinel, so they never consume MapTiler tile quota.

MapTiler's Free plan is limited to non-commercial or research/development use and requires visible provider branding. Review the current [MapTiler Cloud terms](https://www.maptiler.com/terms/cloud/), [pricing](https://www.maptiler.com/cloud/pricing/), and [attribution guidance](https://docs.maptiler.com/guides/map-design/attribution/add-attribution/) before public or commercial launch. Satellite imagery is contextual, not live, and its capture date and detail vary by location.

## Prototype release boundary

`./init.sh` installs the pinned Playwright Chromium runtime and runs the deterministic browser suite after the production build. Browser failures retain traces and screenshots under ignored `test-results/`; open the optional HTML report with `npx playwright show-report`.

Sharing copies or invokes the URL of the locally running app. A recipient can open it only when they can reach the same host; this prototype does not publish a public URL. Before public launch, review OneMap's current terms, availability, and usage requirements, or configure another production-capable provider while preserving all provider and MapLibre attribution.

The local MVP deliberately excludes accounts, moderation and reports, abuse prevention, rate limiting, analytics, media storage, editing/deletion, production backups, and public deployment. See `docs/release-evaluation.md` for the verified art direction, accessibility surface, and release limitations.
