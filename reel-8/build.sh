#!/bin/sh
# ./build.sh -> the reel and the 4:5 image (needs node, playwright, ffmpeg, python3 + numpy/scipy)
set -e; cd "$(dirname "$0")"; [ -d node_modules ] || npm i
python3 audio.py
node render.mjs
ffmpeg -v error -y -i video.mp4 -i audio/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:v libx264 -preset medium -crf 20 -maxrate 16M -bufsize 24M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart sugow-ai-keep-the-time.mp4
POST=1 node render.mjs; mv post.png sugow-ai-keep-the-time-post.png
rm -f part-*.mp4 parts.txt
