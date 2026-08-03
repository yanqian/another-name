#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "== Harness verification =="
"$ROOT_DIR/.agent-harness/scripts/init.sh" "$@"

echo "== Runtime prerequisites =="
command -v node >/dev/null 2>&1 || { echo "Node.js is required (>=20.9)." >&2; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm is required." >&2; exit 1; }
node -e 'const [major, minor] = process.versions.node.split(".").map(Number); if (major < 20 || (major === 20 && minor < 9)) { console.error("Node.js >=20.9 is required."); process.exit(1); }'

if [[ ! -f .env ]]; then
  echo "Creating .env from .env.example"
  cp .env.example .env
fi

set -a
# The project-owned example uses shell-compatible dotenv assignments so the
# recovery scripts and Node.js processes share one configuration source.
source .env
set +a

echo "== Dependency recovery =="
npm ci --prefer-offline --no-audit

echo "== PostgreSQL startup =="
"$ROOT_DIR/scripts/start-database.sh"

echo "== Prisma recovery =="
npm run db:generate
npm run db:migrate
npm run db:seed

echo "== Static verification =="
npm run lint
npm run typecheck
npm run test
npm run build

echo "== Browser verification =="
npm run test:e2e:install
npm run test:e2e

echo "== Application smoke test =="
"$ROOT_DIR/scripts/smoke-app.sh"

echo "project recovery verification passed"
