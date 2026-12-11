#!/usr/bin/env bash
# Rebuilds the type-specimen faces shown on the page (OFL, google/fonts), subset to the specimen word only.
set -euo pipefail
site="$(cd "$(dirname "$0")/.." && pwd)"
out="$site/public/fonts/specimen"; mkdir -p "$out"
text="사람처럼human"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
base=https://raw.githubusercontent.com/google/fonts/main/ofl
for pair in gothica1/GothicA1-Bold.ttf:gothic-a1 gowunbatang/GowunBatang-Bold.ttf:gowun-batang songmyung/SongMyung-Regular.ttf:song-myung dongle/Dongle-Bold.ttf:dongle nanumpenscript/NanumPenScript-Regular.ttf:nanum-pen-script; do
  file="${pair%%:*}"; name="${pair##*:}"
  curl -fsSL -o "$tmp/in.ttf" "$base/$file"
  curl -fsSL -o "$out/$name-OFL.txt" "$base/${file%%/*}/OFL.txt"
  uvx --from fonttools --with brotli pyftsubset "$tmp/in.ttf" --text="$text" --flavor=woff2 --output-file="$out/$name.woff2"
done
ls -la "$out"
