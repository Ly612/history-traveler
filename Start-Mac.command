#!/bin/bash
cd "$(dirname "$0")"
if command -v node >/dev/null 2>&1; then
  node serve.mjs --open
elif command -v python3 >/dev/null 2>&1; then
  (sleep 1 && open "http://127.0.0.1:8765/") &
  python3 -m http.server 8765 --bind 127.0.0.1
else
  echo "Please install Node.js or Python 3 to run the local game server."
fi
