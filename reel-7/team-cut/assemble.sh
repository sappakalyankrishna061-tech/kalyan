#!/bin/sh
# 39 s "hospital team" cut: ./assemble.sh <the edited 39 s mp4> <out.mp4>. Run after `node render.mjs` (needs ../video.mp4).
# Keeps the edit's own look: opening punch-in (0-4 s), contrast grade (fades out 12-13.5 s), 5 s team section (its own footage) and audio.
set -e; D=$(cd "$(dirname "$0")"; pwd); L="scale=in_color_matrix=bt709:out_color_matrix=bt709:out_range=pc,format=gbrp"; Y="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1"
Z="(1.0496+0.00075*in+0.17*pow(0.74\,in))"; P="(1-1/$Z)"
ffmpeg -v error -y -i "$D/../video.mp4" -i "$1" -filter_complex "
[0:v]split=5[a][b][c][d][f];
[a]trim=end_frame=120,setpts=PTS-STARTPTS,$L,perspective=eval=frame:interpolation=cubic:sense=source:x0=W/2*$P:y0=0.29*H*$P:x1=W-W/2*$P:y1=0.29*H*$P:x2=W/2*$P:y2=H-0.71*H*$P:x3=W-W/2*$P:y3=H-0.71*H*$P,lut3d=$D/grade.cube,$Y[A];
[b]trim=start_frame=120:end_frame=360,setpts=PTS-STARTPTS,$L,lut3d=$D/grade.cube,$Y[B];
[c]trim=start_frame=360:end_frame=405,setpts=PTS-STARTPTS,$L,split[c0][c1];[c1]lut3d=$D/grade.cube[c2];[c0][c2]blend=all_expr=A+(B-A)*pow(1-N/45\,2),$Y[C];
[d]trim=start_frame=405:end_frame=690,setpts=PTS-STARTPTS,$Y[DD];
[1:v]trim=start_frame=690:end_frame=844,setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,unsharp=5:5:0.4:5:5:0,$Y[E];
[f]trim=start_frame=694,setpts=PTS-STARTPTS,$Y[FF];
[A][B][C][DD][E][FF]concat=n=6:v=1,fps=30[v]" -map "[v]" -map 1:a -c:a copy -c:v libx264 -preset slow -crf 17 -maxrate 20M -bufsize 30M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$2"
