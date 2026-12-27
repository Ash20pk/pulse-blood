#!/bin/sh
# Fetches the film for the website. It is 34 MB, so it lives with the releases and not in git.
set -e
to="$(cd "$(dirname "$0")/.." && pwd)/public/pulse-film.mp4"; want=57dd48705c89dced6495b7fbb0e95debf4782aab8b65cf001c1a9f6978e629b6
sum() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }
[ -f "$to" ] && [ "$(sum "$to")" = "$want" ] && exit 0
curl -fsSL --retry 3 -o "$to.part" https://github.com/Ash20pk/pulse-blood/releases/download/film-1/pulse-film.mp4
[ "$(sum "$to.part")" = "$want" ] || { rm "$to.part"; echo "film.sh: that is not the film we expected" >&2; exit 1; }
mv "$to.part" "$to"
