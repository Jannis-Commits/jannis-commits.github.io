#!/usr/bin/env sh
# PyQuest launcher for Linux/macOS. Examples:  ./start.sh   ./start.sh --lan   ./start.sh --port 9000
cd "$(dirname "$0")" || exit 1
for PY in python3 python; do
    if command -v "$PY" >/dev/null 2>&1; then
        exec "$PY" launcher.py "$@"
    fi
done
echo "Python 3.11+ was not found. Install it (e.g. 'sudo apt install python3 python3-venv') and try again." >&2
exit 1
