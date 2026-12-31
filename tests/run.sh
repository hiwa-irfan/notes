#!/bin/bash
# Runs every test against the built app in this folder's parent. All notes in them are made up, and Google Drive is played by fake_drive.py.
# Takes about 40 minutes. For one test: ./run.sh test_sections.py
# Needs: pip install playwright && playwright install chromium   (or set CHROME to a Chrome you have)
here=$(cd "$(dirname "$0")" && pwd); work=$(mktemp -d); export PYTHONPATH=$here PYTHONDONTWRITEBYTECODE=1
python3 -m http.server 8821 --directory "$here/.." >/dev/null 2>&1 </dev/null & server=$!
trap 'kill $server' EXIT; sleep 1
[ $# = 0 ] && echo "== types" && (cd "$here/../src" && node_modules/.bin/tsc -p . && echo "ok   types")
cd "$work"
for t in ${@:-$(cd "$here" && ls test_*.py)}; do echo "== $t"; timeout 400 python3 "$here/$t" 2>&1; done
[ $# = 0 ] && echo "== two devices, random edits" && python3 "$here/fuzz_two_devices.py" 0 4
