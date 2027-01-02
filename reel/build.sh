#!/bin/sh
# Rebuild both cuts: ./build.sh  (needs node, playwright, ffmpeg, python3 + numpy/scipy)
set -e; cd "$(dirname "$0")"; [ -d node_modules ] || npm i
python3 audio.py
for v in tru trinity; do
  if [ $v = trinity ]; then TRINITY=1 node render.mjs; else node render.mjs; fi
  ffmpeg -v error -y -i video.mp4 -i audio/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=9 -ar 48000 -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart sugow-ai-new-year-2027-$v-health.mp4
done
rm -f part-*.mp4 parts.txt
