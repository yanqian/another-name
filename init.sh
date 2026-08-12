#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "== Harness verification =="
"$ROOT_DIR/.agent-harness/scripts/init.sh" "$@"

if [[ "${HARNESS_SKIP_TEST_LAYERS:-}" == "1" ]]; then
  echo "skip project recovery layers: HARNESS_SKIP_TEST_LAYERS=1"
  exit 0
fi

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

APP_DATA_PROFILE="${APP_DATA_PROFILE:-demo}"
POSTGRES_TEST_DB="${POSTGRES_TEST_DB:-another_name_test}"
TEST_DATABASE_URL="${TEST_DATABASE_URL:-postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@127.0.0.1:${POSTGRES_PORT}/${POSTGRES_TEST_DB}?schema=public}"
export APP_DATA_PROFILE POSTGRES_TEST_DB TEST_DATABASE_URL

echo "== Dependency recovery =="
npm ci --prefer-offline --no-audit

echo "== PostgreSQL startup =="
"$ROOT_DIR/scripts/start-database.sh"

echo "== Prisma recovery =="
"$ROOT_DIR/scripts/recover-application-database.sh"

echo "== Isolated test database recovery =="
DATABASE_URL="$TEST_DATABASE_URL" npm run db:migrate
DATABASE_URL="$TEST_DATABASE_URL" npm run db:seed:demo

echo "== Static verification =="
npm run lint
npm run typecheck
DATABASE_URL="$TEST_DATABASE_URL" npm run test
npm run build

echo "== Browser verification =="
npm run test:e2e:install
DATABASE_URL="$TEST_DATABASE_URL" npm run test:e2e

echo "== Application smoke test =="
"$ROOT_DIR/scripts/smoke-app.sh"

echo "project recovery verification passed"
