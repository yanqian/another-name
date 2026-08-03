# Progress

## Current System Status

The AI Agent Harness is installed and the accepted “Another Name” public place-naming art MVP has been normalized in `SPEC.md` and decomposed into nine independently verifiable features.

No application business logic has been implemented. The project is at the start of F001, which must establish the runnable Next.js/PostgreSQL skeleton and turn root `./init.sh` into the project recovery contract before later features depend on runtime assumptions.

## Last Completed Feature

None.

## Next Feature

F001 — Establish the runnable project skeleton.

## Known Issues

- The Git repository has been initialized but has no commits yet.
- `make -C .agent-harness work-fast` currently fails closed during its required `git log --oneline -20` startup step because the `main` branch has no initial commit. No feature state was mutated. Real orchestrator work requires an explicitly approved initial baseline commit before retrying.
- The root `./init.sh` still verifies only the Harness; F001 must extend it to recover and smoke-test the real application.
- No Next.js application, package manifest, PostgreSQL service, Prisma schema, migration, or project tests exist yet.
- The local Codex provider configuration exists, but its real runtime preflight has not been executed and may require access to user-level Codex state.
- The replaceable MapLibre style/tile provider and deterministic browser-test style fixture must be selected during implementation.
- Public deployment, moderation, reports, rate limiting, media storage, creator identity, editing, and user-facing deletion are explicitly outside the accepted MVP.

## Recovery Notes

1. Follow root `AGENTS.md`: read this file and `feature_list.json`, inspect Git history, then run `./init.sh`.
2. Work exactly one feature through the orchestrator-first flow. For interactive work from the project root, prefer `make -C .agent-harness work-fast`.
3. Start with F001; do not implement map, persistence, or creation behavior before the recovery skeleton is evaluable.
4. Keep all application code and tests in project-owned root paths, never in `.agent-harness/examples/`.
5. Before real orchestrator execution, preflight the configured provider and treat any permission failure as a capability gap.
6. Obtain explicit user approval for an initial baseline commit, then retry `make -C .agent-harness work-fast`; do not bypass the commit boundary or hand-edit F001 state.
