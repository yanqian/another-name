# Independent Evaluation: No-feature harness upgrade/repair

## Verdict

PASS — task #2 satisfies the authorized non-force Harness upgrade/repair scope. This is not a product Feature evaluation, so no `EVAL_PASS: Fxxx` marker is emitted and no Feature state is changed.

## Scope Reviewed

- Raft task: task #2
- Starting commit: `bab24de`
- Coding handoff: `runs/20260812T064215Z-no-feature-harness-upgrade.md`
- Required preservation: `.agent-harness/SPEC.md`, `.agent-harness/feature_list.json`, `.agent-harness/progress.md`, product Feature state, and the project recovery behavior in root `init.sh`

## Independent Evidence

1. Followed the repository startup protocol: read `AGENTS.md`, `.agent-harness/AGENTS.md`, `progress.md`, and `feature_list.json`; inspected `git log --oneline -20`; ran full root `./init.sh`.
2. Full root `./init.sh` exited 0:
   - Harness: 21 unit, 28 contract, 7 harness, and 2 smoke tests passed, plus tiny CLI and Go example checks.
   - Application: 79 tests passed, production build passed, 6 Playwright journeys passed, and the HTTP health smoke test passed.
3. Independent initializer check reported:
   - `template_version=0.3.8`
   - `installed_version=0.3.8`
   - `state_valid=true`
   - `runnable_harness=true`
   - `missing=0`
   - `unchanged=70`
   - one expected merge-sensitive conflict: root `init.sh`
   - one documented local drift: `.agent-harness/test/contract/test_repository_contract.py`
4. `git diff -- .agent-harness/SPEC.md .agent-harness/feature_list.json .agent-harness/progress.md` is empty. All F001–F025 entries remain `status=done`, `passes=true`, `attempts=1`, with empty `last_error`.
5. Root `init.sh` retains the prior full project recovery path; its only diff is an early exit after Harness verification when `HARNESS_SKIP_TEST_LAYERS=1`.
6. `HARNESS_SKIP_TEST_LAYERS=1 ./init.sh` independently exited 0 in 0.20 seconds after Harness verification and did not enter project recovery layers.
7. The installed contract drift changes the inconsistent template assertion from `0.3.9` to `0.3.8`, matching the template manifest and initializer version. The complete Harness suite passes with this correction.
8. `git diff --check` passed. No commit, push, deployment, or product Feature transition was performed by the evaluator.

## Expected Exceptions and Caveat

- The initializer check exits non-zero because the project-owned root `init.sh` intentionally remains a merge-sensitive conflict. This does not make the Harness unrunnable; the same check reports `state_valid=true` and `runnable_harness=true`.
- The working tree currently includes generated `next-env.d.ts` drift after the full recovery/browser verification path. It is outside the Harness upgrade manifest and does not alter SPEC or Feature state, but it should be reviewed or cleaned by the implementation owner before any later commit.

## Next Owner

Human may decide whether task #2 is done. If a commit is later approved, the implementation owner should review the generated `next-env.d.ts` drift and stage only the accepted no-feature Harness repair files.
