#!/bin/bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${PORT:-8765}"

if [ -z "${GOOGLE_OAUTH_CLIENT_ID:-}" ]; then
  echo "警告: GOOGLE_OAUTH_CLIENT_ID が設定されていません。ログイン機能は無効になります。" >&2
fi

printf 'window.GOOGLE_CLIENT_ID = %s;\n' "$(python3 -c 'import json,os,sys; json.dump(os.environ.get("GOOGLE_OAUTH_CLIENT_ID",""), sys.stdout)')" > "$DIR/config.js"

cd "$DIR"
exec python3 -m http.server "$PORT"
