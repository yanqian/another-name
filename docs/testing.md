# Testing

`./init.sh` is the recovery and verification entry point. It must start required processes itself and fail closed.

Project commands:

- `npm run lint`: ESLint and Next.js rules.
- `npm run typecheck`: TypeScript without emission.
- `npm run test`: deterministic Vitest unit and PostgreSQL integration suites.
- `npm run build`: production Next.js build through the documented Webpack path, avoiding Turbopack's internal local-port requirement in restricted runners.
- `npm run test:e2e:install`: install the pinned Playwright Chromium runtime.
- `npm run test:e2e`: deterministic one-worker browser journeys against a local test-style app; failure traces and screenshots go to `test-results/`.
- `scripts/smoke-app.sh`: production server and real `/api/health` HTTP check.

The integration suite expects `DATABASE_URL` and an up-to-date local database; root `./init.sh` provides both before running it. Test-owned rows use distinctive names and are removed before and after the suite. Fixed seed IDs prove repeated seed execution remains at eight fictional records.

Browser layers will be added by their owning features. Tests must not depend on live map tiles or default Harness examples.

Location tests inject deterministic random sources. They verify annular bounds and area distribution without statistical flakiness, then exercise the 300-metre nearby boundary and the persisted public-point round trip against PostgreSQL.

Application contract tests use repository fakes to exercise empty and failure behavior. Route Handler integration tests use the project PostgreSQL service and native `Request`/`Response` objects so status codes, strict input, stable URLs, and public-field allowlists are verified without starting a second web server.

Map tests use the exported network-free `TEST_MAP_STYLE` and pure display grouping/GeoJSON helpers. Browser visual checks may use the configured local prototype style, but automated correctness does not depend on live tile availability.

Placement tests verify the public-only payload boundary independently of React, including deterministic Approximate transformation, Exact identity, Unicode fields, and omission of blank optionals. jsdom React interaction tests exercise both precision modes, request serialization, successful publication callbacks, server-error content preservation, and retry; source contracts additionally cover deliberate entry and privacy copy.

Detail-page tests render the React reading surface with Unicode and optional/empty variants, verify equal nearby links and the exact heading, and exercise both native-share and clipboard/error paths. Source contracts cover stable server loading, not-found/error boundaries, public-only map context, responsive layout, and keyboard focus treatment.

Explore component tests exercise current-area, Newest, Random, Unicode story rendering, stable links, loading, empty, error, and retry behavior. Application tests prove the 40-item cap and public-detail projection; source contracts keep social and ranking mechanics out of Explore and About.

Release Playwright tests use `NEXT_PUBLIC_MAP_STYLE_URL=test`, never live tiles. They clean their own distinctive database rows and cover seeded typography, map-to-text fallback, Exact publication/detail refresh/share/nearby, Approximate request privacy, Random, validation, not-found, loading/error/retry, focus, reduced motion, 390x844 responsive behavior, and browser-computed 4.5:1 contrast for essential normal-size text. One worker prevents database and route-interception races.
