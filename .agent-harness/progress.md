# Progress

## Current System Status

F001 is complete and independently accepted. The project now has a Next.js App Router/TypeScript/Tailwind skeleton, PostgreSQL 17 recovery through Docker Compose or a project-managed local fallback, Prisma 7 configuration and an initial migration, deterministic lint/type/unit/build checks, and a real production `/api/health` smoke test. Its normalized requirement and evaluator evidence are durable in `SPEC.md` and `runs/20260803T035134Z-F001-evaluation.md`.

Root `./init.sh` is now the project recovery contract. A full idempotent run completed with exit code 0, including Harness verification, npm recovery, PostgreSQL readiness, Prisma generation/migration, lint, type checking, unit tests, production build, and the HTTP smoke check. No place-name product behavior beyond the system health skeleton has been implemented.

## Last Completed Feature

F001 — Establish the runnable project skeleton.

## Next Feature

F002 — Persist Unicode place names and Singapore seeds. Start it through `make -C .agent-harness work-fast` after the accepted F001 work is committed.

## Known Issues

- Docker CLI is installed but its daemon is not running on the current machine. The verified recovery path automatically used local PostgreSQL 17 under `.runtime/`; Compose remains the canonical cross-machine path.
- The Codex provider completed the cold F001 evaluation successfully after the normalized requirement was made explicitly discoverable.
- Next.js Turbopack CSS compilation attempted to bind an internal port in the restricted runner, so the durable build script uses the CLI-documented `next build --webpack` path. The production build passes.
- The replaceable MapLibre style/tile provider and deterministic browser-test style fixture must be selected during implementation.
- Public deployment, moderation, reports, rate limiting, media storage, creator identity, editing, and user-facing deletion are explicitly outside the accepted MVP.

## Recovery Notes

1. Follow root `AGENTS.md`: read this file and `feature_list.json`, inspect Git history, then run `./init.sh`.
2. Work exactly one feature through the orchestrator-first flow. For interactive work from the project root, prefer `make -C .agent-harness work-fast`.
3. Start F002 with `make -C .agent-harness work-fast`, implement only F002 in the provider-native coding phase, record its fast coding evidence, and rerun the command for a separate cold evaluation.
4. Keep all application code and tests in project-owned root paths, never in `.agent-harness/examples/`.
5. Before real orchestrator execution, preflight the configured provider and treat any permission failure as a capability gap.
6. F001 coding evidence is recorded in `runs/20260803T034100Z-F001-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T035134Z-F001-evaluation.md`.
