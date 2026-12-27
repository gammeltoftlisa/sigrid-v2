#!/bin/bash
# One film in both grounds, with its stills: ./make.sh toiletry-bag/<clip> [where in the film the still is, 0–1]. From this folder. The picture is drawn once for both (BOTH=1 in render.mjs).
# Everything is made in a folder of its own and moved in when it's whole: a half-made film can't be played, and the guide may be open meanwhile.
C=$1; AT=${2:-.6}; FILMS=${FILMS:-$(cd ../../../public/films && pwd)}; mkdir -p "$FILMS/$(dirname "$C")"
T=$(mktemp -d "$FILMS/.making-XXXXXX") || exit 1; trap 'rm -rf "$T"' EXIT; N=$(basename "$C"); O=$T/$N
BOTH=1 caffeinate -i node render.mjs "$C" film "$O" 2>&1 | grep -v 404 | grep -v '^>'
./srgb.sh "$O.mp4" "$O-dark.mp4"
for v in "" -dark; do D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O$v.mp4"); ffmpeg -nostdin -y -loglevel error -ss "$(echo "$D*$AT" | bc -l)" -i "$O$v.mp4" -frames:v 1 -vf scale=560:-1 "/tmp/still-$$$v.png"; (cd ../../.. && node -e "require('sharp')('/tmp/still-$$$v.png').webp({quality:74}).toFile('$O$v.webp')"); rm "/tmp/still-$$$v.png"; done
node check.mjs "$O.mp4" "$O-dark.mp4" 2>&1 | tail -4
case $C in */*) FILMS=$T ./fast.sh "$N";; esac
for F in "$O.mp4" "$O-dark.mp4" "$O.webp" "$O-dark.webp"; do [ -s "$F" ] && { [[ $F != *.mp4 ]] || ffprobe -v error "$F"; } || { echo "$C: not whole, so the old film stays"; exit 1; }; done
mv "$T"/* "$FILMS/$(dirname "$C")/"
