#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_PID=""
FRONTEND_PID=""

if [[ ! -f "$PROJECT_DIR/backend/.env" ]]; then
  echo "File backend/.env not found, create it and start them"
  exit 1
fi

stop_servers() {
  trap - EXIT INT TERM
  [[ -z "$BACKEND_PID" ]] || kill "$BACKEND_PID" 2>/dev/null || true
  [[ -z "$FRONTEND_PID" ]] || kill "$FRONTEND_PID" 2>/dev/null || true
  [[ -z "$BACKEND_PID" ]] || wait "$BACKEND_PID" 2>/dev/null || true
  [[ -z "$FRONTEND_PID" ]] || wait "$FRONTEND_PID" 2>/dev/null || true
}

trap stop_servers EXIT INT TERM

(cd "$PROJECT_DIR/backend" && npm run dev) &
BACKEND_PID=$!
(cd "$PROJECT_DIR" && npm run dev) &
FRONTEND_PID=$!

echo "Starting frontend and backend"
wait -n "$BACKEND_PID" "$FRONTEND_PID"
