# Another Name

Another Name is a public-art prototype for giving places unofficial, personal names.

> Maps tell us where places are. People tell us what they mean.

This repository currently contains the F001 runnable skeleton: a Next.js App Router application, PostgreSQL/Prisma recovery path, deterministic verification commands, and a real health-endpoint smoke test. Product behavior is tracked separately in `.agent-harness/feature_list.json`.

## Fresh-checkout recovery

Requirements:

- Node.js 20.9 or newer; Node 22 is the project `.nvmrc` default.
- npm.
- Either Docker with Docker Compose and a running daemon, or local PostgreSQL 17 command-line tools (`initdb`, `pg_ctl`, `pg_isready`, `psql`, and `createdb`).

Run:

```bash
./init.sh
```

The command verifies the Harness, creates `.env` from `.env.example` when needed, restores npm dependencies, starts PostgreSQL, applies Prisma migrations, runs lint/type/unit/build checks, starts the production Next.js process, calls `/api/health`, and exits non-zero if a required phase fails.

Production builds use Next.js's documented `--webpack` mode. This keeps recovery compatible with restricted agent/CI environments where Turbopack's CSS worker cannot bind an internal local port.

Docker Compose is the canonical database path. When its daemon is unavailable, `scripts/start-database.sh` uses a project-managed local PostgreSQL data directory under `.runtime/`; this fallback is automatic and remains reproducible from repository scripts.

## Development commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
npm run db:generate
npm run db:migrate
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

Do not implement the product inside `.agent-harness/examples/`; those files only verify the Harness itself.

## Environment

`.env.example` contains non-secret local defaults. `.env` and local provider configuration are ignored. Never commit real credentials.
Keep local `.env` values in shell-compatible `KEY=value` form; root `./init.sh` exports them so Compose, the local PostgreSQL fallback, Prisma, and the smoke process use the same settings.
