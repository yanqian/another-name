# Progress

## Current System Status

F001 through F004 are complete and independently accepted. The project exposes validated JSON interfaces for creation, viewport labels, detail, Random, and nearby reads through thin Route Handlers, stable public response allowlists, and deterministic error contracts. F004's accepted cold evaluation is durable in `runs/20260803T063933Z-F004-evaluation.md`.

Root `./init.sh` is now the project recovery contract. A full idempotent run completed with exit code 0, including Harness verification, npm recovery, PostgreSQL readiness, Prisma generation/migration, lint, type checking, unit tests, production build, and the HTTP smoke check. No place-name product behavior beyond the system health skeleton has been implemented.

## Last Completed Feature

F004 — Expose validated place-name application interfaces.

## Next Feature

F005 — Render the quiet typographic map experience. Start it through `make -C .agent-harness work-fast` after the accepted F004 work is committed.

## Known Issues

- Docker CLI is installed but its daemon is not running on the current machine. The verified recovery path automatically used local PostgreSQL 17 under `.runtime/`; Compose remains the canonical cross-machine path.
- The Codex provider completed the cold F001 evaluation successfully after the normalized requirement was made explicitly discoverable.
- F002 database commands require loopback access to the project-managed PostgreSQL process in the restricted runner; the full escalated recovery run passed.
- Next.js Turbopack CSS compilation attempted to bind an internal port in the restricted runner, so the durable build script uses the CLI-documented `next build --webpack` path. The production build passes.
- The replaceable MapLibre style/tile provider and deterministic browser-test style fixture must be selected during implementation.
- Public deployment, moderation, reports, rate limiting, media storage, creator identity, editing, and user-facing deletion are explicitly outside the accepted MVP.

## Recovery Notes

1. Follow root `AGENTS.md`: read this file and `feature_list.json`, inspect Git history, then run `./init.sh`.
2. Work exactly one feature through the orchestrator-first flow. For interactive work from the project root, prefer `make -C .agent-harness work-fast`.
3. Start F005 with `make -C .agent-harness work-fast`, implement only F005 in the provider-native coding phase, record its fast coding evidence, and rerun the command for a separate cold evaluation.
4. Keep all application code and tests in project-owned root paths, never in `.agent-harness/examples/`.
5. Before real orchestrator execution, preflight the configured provider and treat any permission failure as a capability gap.
6. F001 coding evidence is recorded in `runs/20260803T034100Z-F001-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T035134Z-F001-evaluation.md`.
7. F002 coding evidence is recorded in `runs/20260803T040222Z-F002-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T040812Z-F002-evaluation.md`.
8. F003 coding evidence is recorded in `runs/20260803T041347Z-F003-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T041613Z-F003-evaluation.md`.
9. F004 coding evidence is recorded in `runs/20260803T063554Z-F004-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T063933Z-F004-evaluation.md`.
