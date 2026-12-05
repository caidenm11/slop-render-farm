#!/bin/bash
# farm.sh <srcProjectDir> <name> [chunks]  -> renders on GitHub Actions, saves render-status/www/review/whatif/<name>.mp4
set -euo pipefail
SRC=$1; NAME=$2; CH=${3:-6}; R=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$R/projects/$NAME/audio"
rsync -a --delete "$SRC/src/" "$R/projects/$NAME/src/"
cp "$SRC/index.html" "$R/projects/$NAME/"; cp "$SRC/audio/vo.wav" "$R/projects/$NAME/audio/"
cd "$R"; git add -A projects/$NAME; git commit -qm "project $NAME" || true; git push -q origin main
gh workflow run render.yml -f project="$NAME" -f chunks="$CH"; sleep 8
ID=$(gh run list --workflow render.yml -L 1 --json databaseId -q '.[0].databaseId')
echo "run $ID"; gh run watch "$ID" --exit-status --interval 60 >/dev/null
OUT=~/agent-work/render-status/www/review/whatif; T=$(mktemp -d); gh run download "$ID" -n "$NAME" -D "$T"
mv "$T/$NAME.mp4" "$OUT/$NAME.mp4"; rmdir "$T"; echo "saved $OUT/$NAME.mp4"
