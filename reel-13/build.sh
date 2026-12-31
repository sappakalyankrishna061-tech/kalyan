#!/bin/sh
# ./build.sh  (needs node, playwright, ffmpeg, python3 + numpy/scipy). audio/vo_team.wav comes from team_voice.py
set -e; cd "$(dirname "$0")"; [ -d node_modules ] || npm i
python3 audio.py & node render.mjs; wait
# first 8 s carry the contrast grade of the edited 39 s reel; it fades out as the elephant turns gold
ffmpeg -v error -y -i video.mp4 -i audio/mix.wav -filter_complex "[0:v]split=3[a][b][c];
[a]trim=end_frame=240,setpts=PTS-STARTPTS,scale=in_color_matrix=bt709:out_range=pc,format=gbrp,lut3d=grade.cube,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1[A];
[b]trim=start_frame=240:end_frame=285,setpts=PTS-STARTPTS,scale=in_color_matrix=bt709:out_range=pc,format=gbrp,split[p][q];[q]lut3d=grade.cube[r];[p][r]blend=all_expr=A+(B-A)*pow(1-N/45\,2),scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1[B];
[c]trim=start_frame=285,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[C];[A][B][C]concat=n=3:v=1,fps=30[v]" -map "[v]" -map 1:a -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:v libx264 -preset medium -crf 18 -maxrate 16M -bufsize 24M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -t 32 -movflags +faststart sugow-ai-new-year-2027-32s.mp4
