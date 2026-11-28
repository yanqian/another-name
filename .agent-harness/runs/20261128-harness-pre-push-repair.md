# Pre-push Harness compatibility repair

The owner requested fixing recovery before creating and pushing the private
`yanqian/another-name` repository.

The bundled initializer had already changed from resetting project state to
scaffolding missing state and preserving existing requirements, progress and
evidence. Its unit and harness tests still expected reset wording, two state
files rather than three, and version 0.3.8 rather than 0.3.9.

Updated those expectations and extended the existing executable adoption test
to verify that a repeated forced adoption preserves SPEC, feature state,
progress and run evidence byte for byte. Removed four duplicated literal
version assertions from unrelated governance tests; their rule checks remain.
Ignored macOS `.DS_Store` metadata.

Verification: full root `./init.sh` exited 0 on 2026-11-28, including Harness
unit/contract/harness/smoke layers, lint, type checking, 100 application tests,
production build, seven Playwright journeys and the HTTP health smoke test.
The restricted attempt could not start PostgreSQL; recovery passed with local
service permissions. An existing project development server on port 3107 was
temporarily stopped to release the Next.js dev lock and restored afterward.

This is maintenance of existing test expectations, not a new product feature
or a replacement for the existing independent F026-F028 evaluator evidence.
