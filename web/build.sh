#!/bin/sh
# Builds each piece for the browser. Works on a copy of the kit, so the kit itself is never touched.
set -e
here="$(cd "$(dirname "$0")" && pwd)"
root="$(dirname "$here")"
kit="${PULSE_KIT:-$root/blood}"
home="${PULSE_BLOOD_HOME:-${XDG_CACHE_HOME:-$HOME/.cache}/pulse-blood}"
stage="$home/web-stage"
export BLOOD_DB="$home/web-store-0.0.30" BLOOD_PKG_CACHE="$home/pkgs" BLOOD_TOOLCHAIN=local BLOOD_JOBS="${BLOOD_JOBS:-2}"
BLOOD_WASM_LD="$("$here/wasm-ld.sh")"; export BLOOD_WASM_LD
mkdir -p "$stage/web" "$stage/build" "$here/react/wasm"
rsync -a --delete "$kit/kit" "$stage/"
rsync -a "$kit/package.lock" "$stage/"
sed -e 's/entry: "[^"]*"/entry: "pulse.web"/' -e 's/^    deps: \[/    ffi: Ffi { symbols: ["pulse_*", "open_*", "close_*", "step_*", "words_*", "numbers_*"] }\n    deps: [/' "$kit/package.blood" > "$stage/package.blood"
rm -f "$stage"/web/*.blood
cp "$here/blood/stage.blood" "$here/blood/knobs.blood" "$stage/web/"
{
  echo '/// The way into each piece from a web page. Written by build.sh.'
  echo 'namespace pulse.web'
  while read -r name type; do sed -e "s/@NAME@/$name/g" -e "s/@TYPE@/$type/g" "$here/blood/door.tmpl"; done < "$here/blood/pieces.txt"
} > "$stage/web/doors.blood"
cd "$stage"
"$home/blood-0.0.30/blood" --all-errors check
# `s` keeps the files small: a quarter less to download than 3, and about 10% slower to run, which is still well under a millisecond a frame.
"$home/blood-0.0.30/blood" build pulse.web --target wasm32-unknown-unknown --emit cdylib --symbols --opt "${OPT:-s}" -o build/web.wasm
python3 "$here/split.py" "${BINARYEN:-$home/binaryen/bin}" build/web.wasm "$here/react/wasm"
