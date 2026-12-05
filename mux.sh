#!/bin/bash
# mux.sh <projectDir> <out.mp4> part_*.mp4 : concat chunks, add audio/vo.wav, two-pass loudnorm to -14 LUFS
set -euo pipefail
P=$1; OUT=$2; shift 2
for f in "$@"; do echo "file '$PWD/$f'"; done > list.txt
ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy silent.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 silent.mp4)
M=$(ffmpeg -hide_banner -nostats -i "$P/audio/vo.wav" -af "apad,loudnorm=I=-14:TP=-1.5:print_format=json" -t "$D" -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$M" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
ffmpeg -y -v error -i silent.mp4 -i "$P/audio/vo.wav" -map 0:v -map 1:a -c:v copy \
  -af "apad,loudnorm=I=-14:TP=-1.5:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" \
  -t "$D" -ar 48000 -c:a aac -b:a 256k -shortest "$OUT"
ffmpeg -hide_banner -nostats -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E '^\s+(I:|Peak:)' || true
