#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

POSTGRES_USER="${POSTGRES_USER:-another_name}"
POSTGRES_PASSWORD="${POSTGRES_PASSWORD:-another_name}"
POSTGRES_DB="${POSTGRES_DB:-another_name}"
POSTGRES_TEST_DB="${POSTGRES_TEST_DB:-another_name_test}"
POSTGRES_PORT="${POSTGRES_PORT:-55432}"

for value in "$POSTGRES_USER" "$POSTGRES_DB" "$POSTGRES_TEST_DB"; do
  if [[ ! "$value" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]; then
    echo "PostgreSQL user and database names must be simple identifiers." >&2
    exit 1
  fi
done

if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  echo "Starting PostgreSQL with Docker Compose"
  docker compose up -d --wait db
  if [[ "$(docker compose exec -T db psql --username="$POSTGRES_USER" --dbname=postgres --tuples-only --no-align --command="SELECT 1 FROM pg_database WHERE datname = '$POSTGRES_TEST_DB'")" != "1" ]]; then
    docker compose exec -T db createdb --username="$POSTGRES_USER" "$POSTGRES_TEST_DB"
  fi
  echo "PostgreSQL application and test databases are ready"
  exit 0
fi

echo "Docker daemon unavailable; using project-managed local PostgreSQL fallback"
for command_name in initdb pg_ctl pg_isready psql createdb; do
  command -v "$command_name" >/dev/null 2>&1 || {
    echo "Missing $command_name. Start Docker Desktop or install PostgreSQL 17." >&2
    exit 1
  }
done

RUNTIME_DIR="$ROOT_DIR/.runtime"
DATA_DIR="$RUNTIME_DIR/postgres-data"
SOCKET_DIR="$RUNTIME_DIR/postgres-socket"
LOG_FILE="$RUNTIME_DIR/postgres.log"
mkdir -p "$RUNTIME_DIR" "$SOCKET_DIR"

if [[ ! -f "$DATA_DIR/PG_VERSION" ]]; then
  echo "Initializing local PostgreSQL data directory"
  initdb --pgdata="$DATA_DIR" --username="$POSTGRES_USER" --auth=trust --encoding=UTF8 >/dev/null
fi

if ! pg_ctl --pgdata="$DATA_DIR" status >/dev/null 2>&1; then
  echo "Starting local PostgreSQL on port $POSTGRES_PORT"
  pg_ctl --pgdata="$DATA_DIR" --log="$LOG_FILE" --options="-p $POSTGRES_PORT -h 127.0.0.1 -k $SOCKET_DIR" start >/dev/null
fi

for _ in {1..30}; do
  if pg_isready --host=127.0.0.1 --port="$POSTGRES_PORT" --username="$POSTGRES_USER" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

pg_isready --host=127.0.0.1 --port="$POSTGRES_PORT" --username="$POSTGRES_USER" >/dev/null

for database_name in "$POSTGRES_DB" "$POSTGRES_TEST_DB"; do
  if [[ "$(psql --host=127.0.0.1 --port="$POSTGRES_PORT" --username="$POSTGRES_USER" --dbname=postgres --tuples-only --no-align --command="SELECT 1 FROM pg_database WHERE datname = '$database_name'")" != "1" ]]; then
    createdb --host=127.0.0.1 --port="$POSTGRES_PORT" --username="$POSTGRES_USER" "$database_name"
  fi
done

echo "PostgreSQL application and test databases are ready"
