#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

APP_DATA_PROFILE="${APP_DATA_PROFILE:-demo}"

case "$APP_DATA_PROFILE" in
  demo|real) ;;
  *)
    echo "APP_DATA_PROFILE must be either 'demo' or 'real'." >&2
    exit 1
    ;;
esac

npm run db:generate
npm run db:migrate

if [[ "$APP_DATA_PROFILE" == "demo" ]]; then
  echo "Loading fictional demo place names"
  npm run db:seed:demo
else
  echo "Real data profile: fictional demo place names are not loaded"
fi
