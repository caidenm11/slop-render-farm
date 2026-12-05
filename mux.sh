#!/bin/bash
# mux.sh <projectDir> <out.mp4> part_*.mp4 : concat chunks, add audio/vo.wav, two-pass loudnorm to -14 LUFS
set -euo pipefail
P=$1; OUT=$2; shift 2
for f in "$@"; do echo "file '$PWD/$f'"; done > list.txt
ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy silent.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 silent.mp4)
# measure input loudness, then iterate a gain+true-peak limiter until integrated loudness is -14 +-0.1
FL(){ echo "volume=${1}dB,alimiter=limit=0.84:attack=3:release=50:level=disabled"; }
meas(){ ffmpeg -hide_banner -nostats -i "$P/audio/vo.wav" -af "apad,$(FL $1),ebur128" -t "$D" -f null - 2>&1 | awk '/^ *I:/{v=$2} END{print v}'; }
G=$(ffmpeg -hide_banner -nostats -i "$P/audio/vo.wav" -af ebur128 -f null - 2>&1 | awk '/^ *I:/{v=$2} END{printf "%.2f", -14-v}')
for n in 1 2 3 4; do
  I=$(meas "$G"); E=$(awk -v i="$I" 'BEGIN{printf "%.2f", -14-i}')
  echo "gain=$G -> I=$I"
  if awk -v e="$E" 'BEGIN{exit !(e<0.1 && e>-0.1)}'; then break; fi
  G=$(awk -v g="$G" -v e="$E" 'BEGIN{printf "%.2f", g+e}')
done
ffmpeg -y -v error -i silent.mp4 -i "$P/audio/vo.wav" -map 0:v -map 1:a -c:v copy \
  -af "apad,$(FL $G)" -t "$D" -ar 48000 -c:a aac -b:a 256k -shortest "$OUT"
ffmpeg -hide_banner -nostats -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E '^\s+(I:|Peak:)' || true
