#!/bin/bash
# Average colour of a small square in a photo: colours.sh <picture> <x> <y> [size]. Only for measuring, the photos stay in refs/.
s=${4:-12}; ffmpeg -v error -i "$1" -vf "crop=$s:$s:$2:$3,scale=1:1:flags=area,format=rgb24" -frames:v 1 -f rawvideo - | xxd -p
