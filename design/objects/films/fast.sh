#!/bin/bash
# The fast version of a guide's film, for winding on to its end in the guide: ./fast.sh toiletry-bag/<clip> … From this folder. make.sh runs it by itself.
# Every fourth picture at 60 a second, so 8 times as fast (FAST in lib/films.ts), smaller and with close key frames, so it starts anywhere at once.
for C in "$@"; do O=${FILMS:-../../../public/films}/$C; for v in "" -dark; do
  ffmpeg -nostdin -y -loglevel error -i "$O$v.mp4" -vf "select='not(mod(n,4))',setpts=N/60/TB,scale=960:720:flags=lanczos" -r 60 -an -c:v libx264 -crf 27 -preset medium -g 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 -movflags +faststart "$O$v-fast.mp4"
done; done
