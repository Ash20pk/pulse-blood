#!/bin/sh
# Fetches the pinned tools into ~/.cache/pulse-blood, checked against known hashes. Nothing is installed system-wide.
# Set PULSE_BLOOD_HOME to keep them elsewhere, but not inside this checkout: Blood refuses a cache in there.
#   ./setup.sh        Blood, enough for the kit
#   ./setup.sh web    Blood and Binaryen, for the React package too
set -e
here="$(cd "$(dirname "$0")" && pwd)"
home="${PULSE_BLOOD_HOME:-${XDG_CACHE_HOME:-$HOME/.cache}/pulse-blood}"
blood=0.0.30 binaryen=version_134.a
case "$(uname -s)-$(uname -m)" in
  Darwin-arm64)
    b_name=macos-arm64 b_sum=302e8fa1c7cdf15822870f8c4577eb7fd1f4796f06beedba6f545f2ac55007ed
    y_name=arm64-macos y_sum=59b85a599916ea2956cf2cd83d7daf26911b3aa695c2102bb1daf39b818d732c ;;
  Linux-x86_64)
    b_name=linux-x86_64 b_sum=634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab
    y_name=x86_64-linux y_sum=1d36402f83ccef82f7d53ed5cc4a1f55b73b4e9e141e469397cdcdc33d46f6dd ;;
  Linux-aarch64)
    b_name=linux-arm64 b_sum=db755c912a1de54152ba1cb7bebcc0cf7266356416df4f29e650df3bae96a387
    y_name=aarch64-linux y_sum=9dee1c7735f4aaff2a18bd62b6087147f49dff66e709de436ffa7560a208c4df ;;
  *) echo "setup: no Blood build for $(uname -s) $(uname -m)" >&2; exit 1 ;;
esac
sum() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }
# fetch URL SHA256 FOLDER: unpacks URL so that its single top folder becomes FOLDER.
fetch() {
  [ -d "$3" ] && { echo "have  $(basename "$3")"; return; }
  tmp="$home/tmp.$$"; rm -rf "$tmp"; mkdir -p "$tmp/x"
  echo "fetch $(basename "$1")"
  curl -fsSL --retry 3 -o "$tmp/file" "$1"
  [ "$(sum "$tmp/file")" = "$2" ] || { echo "setup: $1 is not the file we expected" >&2; rm -rf "$tmp"; exit 1; }
  tar xzf "$tmp/file" -C "$tmp/x"
  set -- "$1" "$2" "$3" "$tmp"/x/*
  if [ $# -eq 4 ] && [ -d "$4" ]; then mv "$4" "$3"; else mv "$tmp/x" "$3"; fi
  rm -rf "$tmp"
}
mkdir -p "$home"
fetch "https://github.com/anomalyco/blood/releases/download/v$blood/blood-$blood-$b_name.tar.gz" $b_sum "$home/blood-$blood"
"$home/blood-$blood/blood" -V
(cd "$here/blood" && ./blood pkg fetch)
[ "$1" = web ] || exit 0
fetch "https://github.com/WebAssembly/binaryen/releases/download/$binaryen/binaryen-$binaryen-$y_name.tar.gz" $y_sum "$home/binaryen"
"$home/binaryen/bin/wasm-opt" --version
if ! "$here/web/wasm-ld.sh" >/dev/null; then exit 1; fi
