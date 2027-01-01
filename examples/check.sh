#!/bin/sh
# Copies pieces into fresh projects the way a person would, and checks that each project compiles.
#   examples/check.sh [PIECE...]
set -e
root="$(cd "$(dirname "$0")/.." && pwd)"; home="${PULSE_BLOOD_HOME:-${XDG_CACHE_HOME:-$HOME/.cache}/pulse-blood}"
work="$(mktemp -d)"; trap 'rm -rf "$work"' EXIT
export BLOOD_DB="$work/store" BLOOD_PKG_CACHE="$home/pkgs" BLOOD_TOOLCHAIN=local BLOOD_JOBS="${BLOOD_JOBS:-2}"
blood="$home/blood-0.0.30/blood"
cp -r "$root/examples/hello" "$work/hello"
"$root/blood/pulse" add volt tog --to "$work/hello" >/dev/null
(cd "$work/hello" && "$blood" --all-errors check && "$blood" build hello.main -o "$work/hello.bin") || exit 1
echo "ok   hello"
# One piece alone, so nothing it needs can hide behind another.
for name in "$@"; do
  p="$work/one"; rm -rf "$p" "$work/store"; mkdir "$p"
  cp "$root/examples/hello/package.blood" "$root/examples/hello/package.lock" "$p/"
  printf 'namespace hello\n\npub fn main() -> u8 { 0 }\n' > "$p/main.blood"
  "$root/blood/pulse" add "$name" --to "$p" >/dev/null
  (cd "$p" && "$blood" --all-errors check >"$work/out" 2>&1) || { echo "FAIL $name"; head -20 "$work/out"; exit 1; }
  echo "ok   $name"
done
