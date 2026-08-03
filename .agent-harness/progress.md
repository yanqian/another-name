# Progress

## Current System Status

F001 through F007 are complete and independently accepted. Stable server-rendered detail pages lead with the name, render optional story/date and public map context, support native share or clipboard fallback, and present nearby names as equal peers. F007's accepted evaluation is recorded in `runs/20260803T074844Z-F007-evaluation.md`.

Root `./init.sh` is the project recovery contract. A full idempotent run completed with exit code 0, including Harness verification, npm recovery, PostgreSQL readiness, Prisma generation/migration, lint, type checking, 51 application tests, production build, and the HTTP smoke check.

## Last Completed Feature

F007 — Read, share, and discover names around a place.

## Next Feature

F008 — Provide non-ranking exploration and the artwork statement. Start it through `make -C .agent-harness work-fast` after the accepted F007 work is committed.

## Known Issues

- Docker CLI is installed but its daemon is not running on the current machine. The verified recovery path automatically used local PostgreSQL 17 under `.runtime/`; Compose remains the canonical cross-machine path.
- The Codex provider completed the cold F001 evaluation successfully after the normalized requirement was made explicitly discoverable.
- F002 database commands require loopback access to the project-managed PostgreSQL process in the restricted runner; the full escalated recovery run passed.
- Next.js Turbopack CSS compilation attempted to bind an internal port in the restricted runner, so the durable build script uses the CLI-documented `next build --webpack` path. The production build passes.
- The default public MapLibre demo style is replaceable with `NEXT_PUBLIC_MAP_STYLE_URL`; production deployment should choose and operate an attributed style/tile provider. A deterministic network-free style and timeout fallback cover local verification.
- Public deployment, moderation, reports, rate limiting, media storage, creator identity, editing, and user-facing deletion are explicitly outside the accepted MVP.

## Recovery Notes

1. Follow root `AGENTS.md`: read this file and `feature_list.json`, inspect Git history, then run `./init.sh`.
2. Work exactly one feature through the orchestrator-first flow. For interactive work from the project root, prefer `make -C .agent-harness work-fast`.
3. Start F008 with `make -C .agent-harness work-fast`, implement only F008 in the provider-native coding phase, record its fast coding evidence, and rerun the command for a separate cold evaluation.
4. Keep all application code and tests in project-owned root paths, never in `.agent-harness/examples/`.
5. Before real orchestrator execution, preflight the configured provider and treat any permission failure as a capability gap.
6. F001 coding evidence is recorded in `runs/20260803T034100Z-F001-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T035134Z-F001-evaluation.md`.
7. F002 coding evidence is recorded in `runs/20260803T040222Z-F002-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T040812Z-F002-evaluation.md`.
8. F003 coding evidence is recorded in `runs/20260803T041347Z-F003-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T041613Z-F003-evaluation.md`.
9. F004 coding evidence is recorded in `runs/20260803T063554Z-F004-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T063933Z-F004-evaluation.md`.
10. F005 coding evidence is recorded in `runs/20260803T070137Z-F005-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T070951Z-F005-evaluation.md`. The first evaluation caught missing live zoom-threshold wiring; per-threshold native symbol layers and a regression contract test resolved it.
11. F006 coding evidence is recorded in `runs/20260803T072634Z-F006-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T073430Z-F006-evaluation.md`. The first evaluation required durable React interaction coverage; jsdom tests now cover Exact, Approximate, and failed-server retry flows.
12. F007 coding evidence is recorded in `runs/20260803T074616Z-F007-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T074844Z-F007-evaluation.md`.
