#!/bin/sh
# Rebuild both cuts: ./build.sh  (needs node, playwright, ffmpeg, python3 + numpy, scipy, shapely)
set -e; cd "$(dirname "$0")"; [ -d node_modules ] || npm i
python3 sculpt.py; python3 audio.py
for v in tru trinity; do
  if [ $v = trinity ]; then TRINITY=1 node render.mjs; else node render.mjs; fi
  ffmpeg -v error -y -i video.mp4 -i audio/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=11 -ar 48000 -c:v libx264 -preset medium -crf 21 -maxrate 14M -bufsize 20M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart sugow-ai-never-forgets-$v-health.mp4
done
rm -f part-*.mp4 parts.txt
