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

The command verifies the Harness, creates `.env` from `.env.example` when needed, restores npm dependencies, starts PostgreSQL, applies Prisma migrations and repeatable seeds, runs lint/type/unit/integration/build checks, starts the production Next.js process, calls `/api/health`, and exits non-zero if a required phase fails.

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
npm run db:seed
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
no original-coordinate field for Approximate submissions. Seed records use stable
IDs and fictional English names around non-sensitive Singapore public areas, so
repeated seed runs update the same eight records instead of creating duplicates.

## Environment

`.env.example` contains non-secret local defaults. `.env` and local provider configuration are ignored. Never commit real credentials.
Keep local `.env` values in shell-compatible `KEY=value` form; root `./init.sh` exports them so Compose, the local PostgreSQL fallback, Prisma, and the smoke process use the same settings.

`NEXT_PUBLIC_MAP_STYLE_URL` configures the MapLibre style. The checked-in default uses MapLibre demo tiles for local prototype traffic only; choose a production-capable provider and preserve its required attribution before any public launch. Set the value to `test` for the network-free deterministic background style used by local visual checks.

## Prototype release boundary

`./init.sh` installs the pinned Playwright Chromium runtime and runs the deterministic browser suite after the production build. Browser failures retain traces and screenshots under ignored `test-results/`; open the optional HTML report with `npx playwright show-report`.

Sharing copies or invokes the URL of the locally running app. A recipient can open it only when they can reach the same host; this prototype does not publish a public URL. Before public launch, replace the demo map style with a production-capable provider while preserving all provider and MapLibre attribution.

The local MVP deliberately excludes accounts, moderation and reports, abuse prevention, rate limiting, analytics, media storage, editing/deletion, production backups, and public deployment. See `docs/release-evaluation.md` for the verified art direction, accessibility surface, and release limitations.
