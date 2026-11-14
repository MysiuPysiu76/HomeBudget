#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Node not found"
  exit 1
fi

npm install --prefix "$PROJECT_DIR"
npm install --prefix "$PROJECT_DIR/backend"

echo "Instaled frontend and backend"
echo "To run App use ./start.sh"
