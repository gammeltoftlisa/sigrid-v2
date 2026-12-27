#!/bin/bash
# Says in the film itself that its colours are sRGB, as in a picture: ./srgb.sh <film.mp4> … Nothing is encoded again.
# Without it Chrome on a Mac shows a film a little lighter than a picture of the same colour, so a part changed colour as it left the film for its square. make.sh runs it by itself.
for F in "$@"; do T="${F%.mp4}.srgb-tmp.mp4"
  ffmpeg -nostdin -y -loglevel error -i "$F" -c copy -bsf:v h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1 -movflags +faststart "$T" && mv "$T" "$F" || rm -f "$T"
done
