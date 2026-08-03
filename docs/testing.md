# Testing

`./init.sh` is the recovery and verification entry point. It must start required processes itself and fail closed.

Project commands:

- `npm run lint`: ESLint and Next.js rules.
- `npm run typecheck`: TypeScript without emission.
- `npm run test`: deterministic Vitest unit suite.
- `npm run build`: production Next.js build through the documented Webpack path, avoiding Turbopack's internal local-port requirement in restricted runners.
- `scripts/smoke-app.sh`: production server and real `/api/health` HTTP check.

Browser and database integration layers will be added by their owning features. Tests must not depend on live map tiles or default Harness examples.
