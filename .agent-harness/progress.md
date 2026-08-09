# Progress

## Current System Status

F001 through F014 are complete and independently accepted. The choose-place step requests one browser position only after **Locate me**, validates accuracy and Singapore coverage, moves the fixed-crosshair map, preserves drag and explicit confirmation, and does not add a transport or persistence path for raw device coordinates. F015 records MapTiler as the accepted future satellite provider direction and is explicitly deferred until later credential/licensing and visual-default confirmation. The destructive four-second live-style replacement is removed, OneMap remains configured while tiles load, and projected community labels are selected at initialization for the project-owned raster style. Application recovery validates `demo`/`real`, fictional seeds are explicitly demo-only, and all database-mutating verification uses a separate test database. OneMap search/reverse geocoding, batch import, identity, moderation, submission records, and lifecycle states remain deferred.

Root `./init.sh` is the project recovery contract. The F014 coding recovery completed with exit code 0, including Harness verification, npm recovery, separate application/test PostgreSQL readiness, Prisma generation/migrations, profile-aware demo seeding, lint, type checking, 68 application tests, production build, six Playwright journeys, and the HTTP smoke check.

## Last Completed Feature

F014 — Locate the placement map near the visitor.

## Next Feature

F015 — Offer optional MapTiler satellite context, explicitly deferred by the user. Do not implement until resumed and the remaining provider choices are confirmed.

## Known Issues

- Docker CLI is installed but its daemon is not running on the current machine. The verified recovery path automatically used local PostgreSQL 17 under `.runtime/`; Compose remains the canonical cross-machine path.
- The Codex provider completed the cold F001 evaluation successfully after the normalized requirement was made explicitly discoverable.
- F002 database commands require loopback access to the project-managed PostgreSQL process in the restricted runner; the full escalated recovery run passed.
- Next.js Turbopack CSS compilation attempted to bind an internal port in the restricted runner, so the durable build script uses the CLI-documented `next build --webpack` path. The production build passes.
- OneMap Grey is the verified default official-geography provider and requires its visible logo/contributors/SLA attribution. `NEXT_PUBLIC_MAP_STYLE_URL` remains replaceable; the deterministic network-free style is selected only through explicit `test` configuration.
- F013 removed the destructive timeout. Real production-browser verification retained OneMap roads/coastline, provider attribution, and three visible community names after seven seconds with no warnings or errors.
- Public deployment, moderation, reports, rate limiting, media storage, creator identity, editing, and user-facing deletion are explicitly outside the accepted MVP.

## Recovery Notes

1. Follow root `AGENTS.md`: read this file and `feature_list.json`, inspect Git history, then run `./init.sh`.
2. Work exactly one feature through the orchestrator-first flow. For interactive work from the project root, prefer `make -C .agent-harness work-fast`.
3. F014 is accepted. F015 is planned but deferred; do not select it until the user explicitly resumes satellite work.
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
16. F011 fast coding evidence is recorded in `runs/20260804T090028Z-F011-work-fast-coding.md`. The official OneMap Grey contract, real tile response, live browser tile requests, attribution DOM, community overlay, focused tests, full recovery, and deterministic Playwright suite are captured there.
17. F011 accepted evaluator evidence is recorded in `runs/20260804T090334Z-F011-evaluation.md`.
18. F012 fast coding evidence is recorded in `runs/20260804T091111Z-F012-work-fast-coding.md`. It captures shell contracts, an actual zero-row real-profile migration against a temporary PostgreSQL database, isolated test-database recovery, 60 application tests, five Playwright journeys, build, and smoke evidence.
19. F012 accepted evaluator evidence is recorded in `runs/20260804T091357Z-F012-evaluation.md`.
20. F013 fast coding evidence is recorded in `runs/20260804T101743Z-F013-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260804T102042Z-F013-evaluation.md`.
21. F014 fast coding evidence is recorded in `runs/20260809T160012Z-F014-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260809T160311Z-F014-evaluation.md`.
