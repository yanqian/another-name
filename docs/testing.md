# Testing

`./init.sh` is the recovery and verification entry point. It must start required processes itself and fail closed.

Project commands:

- `npm run lint`: ESLint and Next.js rules.
- `npm run typecheck`: TypeScript without emission.
- `npm run test`: deterministic Vitest unit and PostgreSQL integration suites.
- `npm run build`: production Next.js build through the documented Webpack path, avoiding Turbopack's internal local-port requirement in restricted runners.
- `scripts/smoke-app.sh`: production server and real `/api/health` HTTP check.

The integration suite expects `DATABASE_URL` and an up-to-date local database; root `./init.sh` provides both before running it. Test-owned rows use distinctive names and are removed before and after the suite. Fixed seed IDs prove repeated seed execution remains at eight fictional records.

Browser layers will be added by their owning features. Tests must not depend on live map tiles or default Harness examples.

Location tests inject deterministic random sources. They verify annular bounds and area distribution without statistical flakiness, then exercise the 300-metre nearby boundary and the persisted public-point round trip against PostgreSQL.

Application contract tests use repository fakes to exercise empty and failure behavior. Route Handler integration tests use the project PostgreSQL service and native `Request`/`Response` objects so status codes, strict input, stable URLs, and public-field allowlists are verified without starting a second web server.

Map tests use the exported network-free `TEST_MAP_STYLE` and pure display grouping/GeoJSON helpers. Browser visual checks may use the configured local prototype style, but automated correctness does not depend on live tile availability.
