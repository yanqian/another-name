# Progress

## Current System Status

F001 through F017 are complete and independently accepted. The Map-background choice is a project-owned menu anchored below the current value with the artwork header's restrained styling, replacing the operating-system select popup while accepted provider and fallback behavior remain unchanged. OneMap remains the default, satellite imagery is subdued below community names, and missing credentials or MapTiler-source failure retain or restore OneMap. The choose-place step requests one browser position only after **Locate me**, validates accuracy and Singapore coverage, moves the fixed-crosshair map, preserves drag and explicit confirmation, and does not add a transport or persistence path for raw device coordinates. Application recovery validates `demo`/`real`, fictional seeds are explicitly demo-only, and all database-mutating verification uses a separate test database. OneMap search/reverse geocoding, batch import, identity, moderation, submission records, and lifecycle states remain deferred.

Root `./init.sh` is the project recovery contract. The F017 coding recovery completed with exit code 0, including Harness verification, npm recovery, separate application/test PostgreSQL readiness, Prisma generation/migrations, profile-aware demo seeding, lint, type checking, 72 application tests, production build, six Playwright journeys, and the HTTP smoke check.

## Last Completed Feature

F017 — Style a project-owned basemap dropdown.

## Next Feature

No planned feature remains; wait for the next user requirement.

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
3. F014 through F017 are accepted. Normalize the next user requirement before adding another feature.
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
22. F015 fast coding evidence is recorded in `runs/20260809T165216Z-F015-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260809T165507Z-F015-evaluation.md`. Live Singapore production-browser QA verified detailed `satellite-v2` imagery, community-name overlays, attribution, and provider branding.
23. F016 fast coding evidence is recorded in `runs/20260810T032800Z-F016-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260810T033121Z-F016-evaluation.md`. Live narrow-viewport QA verified one native selector, zero basemap buttons, synchronized Satellite state, provider branding, no overflow, and no console errors.
24. F017 fast coding evidence is recorded in `runs/20260810T034314Z-F017-work-fast-coding.md`; accepted evaluator evidence is recorded in `runs/20260810T034615Z-F017-evaluation.md`. Live QA verified the project-owned closed/open/Satellite states, a 1px vertical anchor gap, Map-then-Satellite order, header-matched square styling, viewport containment, and no console errors.
