# Progress

## Current System Status

F001 through F010 are complete and independently accepted. Placement now enters a map-first selection step with a visible centre crosshair, Cancel and Use this place actions, and snapshots the map centre before the existing form appears. F010's accepted evidence is recorded in `runs/20260804T153700Z-F010-evaluation.md`.

Root `./init.sh` is the project recovery contract. The F010 coding and cold-evaluation runs completed with exit code 0, including Harness verification, npm recovery, PostgreSQL readiness, Prisma generation/migration, lint, type checking, 56 application tests, production build, five Playwright journeys, and the HTTP smoke check.

## Last Completed Feature

F010 — Separate map selection from name entry.

## Next Feature

All accepted features F001–F010 are complete. New work should begin with a newly normalized requirement and appended feature entry rather than silently expanding a completed feature.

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
3. There is no remaining planned feature. Normalize and decompose any new user requirement before adding work.
4. Keep all application code and tests in project-owned root paths, never in `.agent-harness/examples/`.
5. Before real orchestrator execution, preflight the configured provider and treat any permission failure as a capability gap.
6. F001 coding evidence is recorded in `runs/20260803T034100Z-F001-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T035134Z-F001-evaluation.md`.
7. F002 coding evidence is recorded in `runs/20260803T040222Z-F002-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T040812Z-F002-evaluation.md`.
8. F003 coding evidence is recorded in `runs/20260803T041347Z-F003-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T041613Z-F003-evaluation.md`.
9. F004 coding evidence is recorded in `runs/20260803T063554Z-F004-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T063933Z-F004-evaluation.md`.
10. F005 coding evidence is recorded in `runs/20260803T070137Z-F005-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T070951Z-F005-evaluation.md`. The first evaluation caught missing live zoom-threshold wiring; per-threshold native symbol layers and a regression contract test resolved it.
11. F006 coding evidence is recorded in `runs/20260803T072634Z-F006-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T073430Z-F006-evaluation.md`. The first evaluation required durable React interaction coverage; jsdom tests now cover Exact, Approximate, and failed-server retry flows.
12. F007 coding evidence is recorded in `runs/20260803T074616Z-F007-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T074844Z-F007-evaluation.md`.
13. F008 coding evidence is recorded in `runs/20260803T080209Z-F008-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T080445Z-F008-evaluation.md`.
14. F009 coding evidence is recorded in `runs/20260803T083346Z-F009-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260803T084244Z-F009-evaluation.md`. The first evaluation required durable readable-contrast proof; Playwright now composites computed backgrounds and enforces at least 4.5:1 for essential prototype text.
15. F010 coding evidence is recorded in `runs/20260804T072925Z-F010-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260804T153700Z-F010-evaluation.md`. The responsive browser journey proves the form is absent during selection, Cancel exits without opening it, Use this place gates the form, the crosshair does not overlap the selection panel, and Exact/Approximate journeys continue through the new step.
