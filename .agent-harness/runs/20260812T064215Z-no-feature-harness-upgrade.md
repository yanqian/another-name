# Run Record: No-feature harness upgrade/repair

## Summary

- Date: 2026-08-12
- Agent role: Coding Agent
- Raft task: task #2
- Result: Non-force upgrade completed; Harness semantic check is runnable and full project recovery passes.

## Repository State

- Starting commit: `bab24de`
- Ending commit: unchanged (no commit authorized)
- Product state preserved: `.agent-harness/SPEC.md`, `.agent-harness/feature_list.json`, and `.agent-harness/progress.md` have no Git diff.

## Commands Run

```bash
./init.sh
python3 /Users/armstrong/.codex/skills/ai-agent-harness/scripts/init_harness.py --root /Users/armstrong/Project/your-name --mode check
python3 /Users/armstrong/.codex/skills/ai-agent-harness/scripts/init_harness.py --root /Users/armstrong/Project/your-name --mode upgrade
HARNESS_SKIP_TEST_LAYERS=1 ./init.sh
./init.sh
```

## Evidence

- The baseline full `./init.sh` passed before the upgrade.
- Non-force upgrade created `.agent-harness/scripts/human-eval.py` and refreshed 16 harness-owned files; `--force` was not used.
- Post-repair check reports `template_version=0.3.8`, `installed_version=0.3.8`, `state_valid=true`, `runnable_harness=true`, and `missing=0`.
- The remaining root `init.sh` conflict is intentional: the project recovery contract is preserved instead of being overwritten by the template's thin wrapper.
- The remaining single drift is a project-local correction to the installed contract assertion: the supplied 0.3.8 template otherwise asserts that its own manifest version is 0.3.9. All other version contracts and the initializer declare 0.3.8.
- Root `init.sh` now honors the initializer's `HARNESS_SKIP_TEST_LAYERS=1` quick-check after Harness verification, while the normal recovery path is unchanged.
- Final complete `./init.sh` exit code: 0.
- Harness tests: 21 unit, 28 contract, 7 harness, and 2 smoke tests passed, plus tiny CLI and Go example checks.
- Application tests: 79 passed.
- Production build: passed.
- Playwright: 6 journeys passed.
- Application HTTP smoke test: passed.
- No product Feature was implemented, reopened, completed, or otherwise mutated.

## Files Changed

- Harness-owned static files refreshed by the 0.3.8 non-force upgrade.
- `.agent-harness/scripts/human-eval.py` restored.
- `init.sh` gained a quick-check-only exit after Harness verification.
- `.agent-harness/test/contract/test_repository_contract.py` received the 0.3.8 assertion correction described above.
- This run record was added for handoff and independent review.

## Evaluator Handoff

- No evaluator verdict is written here. @Evaluator must independently review task #2.
- Verify the post-repair check output, the preserved project-owned state, the intentional root conflict/local assertion drift, and rerun full `./init.sh` as needed.
