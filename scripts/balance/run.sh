#!/bin/bash
# 강화별 기대 거리를 처음부터 잰다(4코어에서 약 25분). 먼저 npm run build를 한다.
# bash scripts/balance/run.sh 자료폴더
set -e
here=$(cd "$(dirname "$0")" && pwd)
out=${1:?자료를 쌓을 폴더를 적어 주세요}
mkdir -p "$out"
each() { for k in 0 1 2 3; do "$@" "$out" "$k" & done; wait; }
measure() { node "$here/measure.mjs" "$1" "$4" "$2" "$3/$1$4.jsonl"; }
grow() { node "$here/grow.mjs" "$1" 25 "$2/grow$3.jsonl"; }
each measure main 660
each measure check 240
each measure plane 300
each grow 150
node "$here/upgrades.mjs" > "$out/upgrades.json"
python3 "$here/analyze.py" "$out" "$out/upgrades.json" "$out/stats.json"
python3 "$here/grow.py" "$out" "$out/upgrades.json" "$out/growth.json"
python3 "$here/report.py" "$out/stats.json" "$out/growth.json" "$out/index.html"
