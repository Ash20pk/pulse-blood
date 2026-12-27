#!/bin/sh
# Uses every piece in Chrome, Firefox and WebKit, then the dev version in Chrome.  test.sh OUT_FOLDER
cd "$(dirname "$0")/demo"; out="$1"; mkdir -p "$out/dev"; py="${PYTHON:-python3}"
npx vessel start --port 4321 > "$out/start.log" 2>&1 & a=$!
npx vessel dev --no-open --port 4322 > "$out/dev.log" 2>&1 & b=$!
trap 'pkill -P $a; pkill -P $b; kill $a $b 2>/dev/null' EXIT
sleep 3
pids=""
run() { "$py" ../tests/walk.py "$1" "$out/$2" $3 > "$out/$2.txt" 2>&1 & pids="$pids $!"; }
for k in chrome firefox webkit; do run http://localhost:4321/ $k $k; done
run http://localhost:4322/ dev chrome
bad=0; for p in $pids; do wait $p || bad=1; done
for k in chrome firefox webkit dev; do echo "== $k"; tail -25 "$out/$k.txt"; done
echo "== speed, one browser at a time"; "$py" ../tests/speed.py http://localhost:4321/ chrome firefox webkit || bad=1
exit $bad
