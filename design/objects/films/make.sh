#!/bin/bash
# One film in both grounds, with its stills: ./make.sh toiletry-bag/<clip> [where in the film the still is, 0–1]. From this folder. The picture is drawn once for both (BOTH=1 in render.mjs).
C=$1; AT=${2:-.6}; O=../../../public/films/$C; mkdir -p "$(dirname "$O")"
BOTH=1 caffeinate -i node render.mjs "$C" film "$O" 2>&1 | grep -v 404 | grep -v '^>'
./srgb.sh "$O.mp4" "$O-dark.mp4"
for v in "" -dark; do D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O$v.mp4"); ffmpeg -nostdin -y -loglevel error -ss "$(echo "$D*$AT" | bc -l)" -i "$O$v.mp4" -frames:v 1 -vf scale=560:-1 "/tmp/still-$$$v.png"; (cd ../../.. && node -e "require('sharp')('/tmp/still-$$$v.png').webp({quality:74}).toFile('public/films/$C$v.webp')"); rm "/tmp/still-$$$v.png"; done
node check.mjs "$O.mp4" "$O-dark.mp4" 2>&1 | tail -4
case $C in */*) ./fast.sh "$C";; esac
