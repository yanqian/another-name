#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

APP_PORT="${APP_PORT:-3100}"
RUNTIME_DIR="$ROOT_DIR/.runtime"
APP_LOG="$RUNTIME_DIR/next.log"
mkdir -p "$RUNTIME_DIR"

if lsof -nP -iTCP:"$APP_PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Port $APP_PORT is already in use; refusing to test an unknown process." >&2
  exit 1
fi

npm run start -- --hostname 127.0.0.1 --port "$APP_PORT" >"$APP_LOG" 2>&1 &
APP_PID=$!

cleanup() {
  kill "$APP_PID" >/dev/null 2>&1 || true
  wait "$APP_PID" >/dev/null 2>&1 || true
}
trap cleanup EXIT INT TERM

for _ in {1..30}; do
  if HEALTH_BODY="$(curl --fail --silent --show-error "http://127.0.0.1:$APP_PORT/api/health" 2>/dev/null)"; then
    if [[ "$HEALTH_BODY" == *'"status":"ok"'* && "$HEALTH_BODY" == *'"service":"another-name"'* ]]; then
      echo "Application health endpoint passed"
      exit 0
    fi
  fi
  if ! kill -0 "$APP_PID" >/dev/null 2>&1; then
    echo "Application exited before becoming healthy." >&2
    tail -n 80 "$APP_LOG" >&2 || true
    exit 1
  fi
  sleep 1
done

echo "Application did not become healthy within 30 seconds." >&2
tail -n 80 "$APP_LOG" >&2 || true
exit 1
