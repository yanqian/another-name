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

The integration suite expects `DATABASE_URL` and an up-to-date database. Root `./init.sh` prepares `TEST_DATABASE_URL`, then supplies it as `DATABASE_URL` to Vitest and Playwright so test writes never touch the configured application database. Test-owned rows use distinctive names and are removed before and after the suite. Fixed seed IDs prove repeated demo-seed execution remains at eight fictional records.

`tests/unit/data-profile-recovery.test.ts` executes the real shell recovery boundary with a recording `npm` adapter. It proves `demo` generates, migrates, and invokes `db:seed:demo`; `real` generates and migrates without invoking any seed; and unknown profiles fail before a database command. Root recovery additionally migrates and seeds the isolated test database before the full integration/browser suite.

Browser layers will be added by their owning features. Tests must not depend on live map tiles or default Harness examples.

Location tests inject deterministic random sources. They verify annular bounds and area distribution without statistical flakiness, then exercise the 300-metre nearby boundary and the persisted public-point round trip against PostgreSQL.

Application contract tests use repository fakes to exercise empty and failure behavior. Route Handler integration tests use the project PostgreSQL service and native `Request`/`Response` objects so status codes, strict input, stable URLs, and public-field allowlists are verified without starting a second web server.

Map tests use the exported network-free `TEST_MAP_STYLE` and pure display grouping/GeoJSON helpers. Browser visual checks may use the configured local prototype style, but automated correctness does not depend on live tile availability.

The F011 provider contract test inspects the project-owned OneMap Grey raster style without fetching tiles: official XYZ URL, Singapore bounds, zoom 11–19, required OneMap/SLA attribution, deterministic `test` resolution, and custom style overrides. The F013 lifecycle regression additionally rejects fixed-time `isStyleLoaded()` checks, live `map.setStyle(TEST_MAP_STYLE)` replacement, and runtime mutation into projected-label mode. It verifies that OneMap and `test` choose projected labels once at initialization, complete custom styles retain native MapLibre labels, and only the explicit `test` selector resolves to `TEST_MAP_STYLE`. The real official Mapbox-style response was separately captured during implementation to verify the external raster shape, while Playwright remains network-free under the explicit test selector.

Placement tests verify the public-only payload boundary independently of React, including deterministic Approximate transformation, Exact identity, Unicode fields, and omission of blank optionals. jsdom React interaction tests exercise both precision modes, request serialization, successful publication callbacks, server-error content preservation, and retry; source contracts additionally cover deliberate entry and privacy copy.

Detail-page tests render the React reading surface with Unicode and optional/empty variants, verify equal nearby links and the exact heading, and exercise both native-share and clipboard/error paths. Source contracts cover stable server loading, not-found/error boundaries, public-only map context, responsive layout, and keyboard focus treatment.

Explore component tests exercise current-area, Newest, Random, Unicode story rendering, stable links, loading, empty, error, and retry behavior. Application tests prove the 40-item cap and public-detail projection; source contracts keep social and ranking mechanics out of Explore and About.

Release Playwright tests use `NEXT_PUBLIC_MAP_STYLE_URL=test`, never live tiles. They clean their own distinctive database rows and cover seeded typography, map-to-text fallback, Exact publication/detail refresh/share/nearby, Approximate request privacy, Random, validation, not-found, loading/error/retry, focus, reduced motion, 390x844 responsive behavior, and browser-computed 4.5:1 contrast for essential normal-size text. One worker prevents database and route-interception races.

F014 geolocation tests never depend on a real device position. Unit coverage validates Singapore bounds, accuracy policy, acquisition options, and browser error wording. Playwright grants a deterministic Singapore position to the loopback origin, proves that location is requested only after **Locate me**, drags the map after centring, and confirms that only the subsequently selected Exact/Approximate public point reaches the existing submission flow. Manual checks should cover a phone and computer permission prompt, denial, and an inaccurate indoor result without recording the coordinates used for the check.

F015 provider contracts build the MapTiler Satellite raster style from an encoded test key, assert Singapore bounds, explicit attribution, subdued raster paint, missing-key/custom-style fallback, and absence of unofficial Google tiles. F017 component and source contracts reject the native select, require an accessible controlled menu button, and cover item order, selection, arrow navigation, Escape focus return, and outside dismissal. Playwright supplies the special `test` key together with `NEXT_PUBLIC_MAP_STYLE_URL=test`; both Map and Satellite therefore resolve to the deterministic local style while the browser verifies Map above Satellite, narrow-viewport containment, synchronized trigger text, visible branding, community-label continuity, and zero MapTiler tile/style requests. Live manual acceptance uses the ignored local key only after deterministic verification and checks the closed/open menu styling, real Singapore imagery, attribution, contrast, and OneMap return behavior.

F026 adds focused generator and PostgreSQL lifecycle coverage for the optional 500-name demo visual-load batch. Unit tests prove deterministic stable UUIDs, the 200 absurd / 200 plausible / 100 seeded-random composition, validation-safe Unicode and optional fields, an even Exact/Approximate mix, five co-located/dense public-area clusters, and broader Singapore coverage. Integration coverage runs only when `DATABASE_URL` exactly equals `TEST_DATABASE_URL`; it loads and restores exactly 500 reserved rows, verifies audit windows and idempotence, clears only those IDs, preserves the canonical eight and an unrelated row, and proves both operations reject non-demo profiles. Normal recovery continues to seed only the canonical eight records.

F027 selector tests mutate input order, names, stories, and all timestamps across 510 adversarial records while requiring identical selected IDs and distributed coverage. They also prove inclusive bounds, default/maximum budgets, seven-decimal co-location atomicity, bounded soft-budget overshoot, and a 5,000-record run under 250 ms. PostgreSQL route coverage proves the neutral viewport read returns all 510 candidates before selection, ten warm requests stay under one second each, metadata is truthful, and the separate Explore path remains newest-first at 40. Playwright loads the F026 batch, checks desktop/mobile partial-count copy and a scrollable/selectable rail, then proves a broad-omitted record returns in narrowed bounds without console or runtime errors.

F028 presentation tests cover 0/1/19/20/21/40/200 names, returned-order stability, no duplicates or omissions, seven-decimal co-location atomicity, ordinary overshoot, and a group larger than 20 occupying one batch. Ordered-ID signatures prove identical refreshes preserve an available batch and changed datasets reset to Batch 1. F026/F027-backed Playwright traverses every returned ID through Previous/Next, reverses batches without reshuffling, checks current-batch projected labels and reading/reopen state, verifies viewport reset, 44px controls, attribution clearance, and desktop, 390x844 mobile, plus 1024x560 short-height layouts without relying on a long list scroll.
