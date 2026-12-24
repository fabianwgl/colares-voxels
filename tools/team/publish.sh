#!/bin/bash
# Tests what is committed on main, and pushes it only if every check passes.
# Use: publish.sh <main folder> <scratch folder> <turn.sh> [browser step ...]   Run it in the background, it takes about 5 to 15 minutes.
# "faces360" stands for ridefaces at phone size. Nothing may be committed on main while it runs.
R=$1; S=$2; TURN=$3; shift 3; [ $# -gt 0 ] || set -- mission chapter townhands ridefaces popin people ridereload ridetalk faces360 sound
cd "$R" || exit 1; [ "$(git branch --show-current)" = main ] || { echo "NOT pushed: wrong branch"; exit 1; }
C=$(git rev-parse HEAD); L=$S/s$(date +%s); mkdir -p "$L/v"; git archive "$C" site tools | tar -x -C "$L/v"; cd "$L/v" || exit 1; echo "logs in $L"
want=$((5 + $#))
for s in lanes water rock ways; do (node tools/$s.mjs sintra > "$L/$s.log" 2>&1; echo "$s exit $?" >> "$L/exit.txt") & done; (node tools/window.mjs > "$L/window.log" 2>&1; echo "window exit $?" >> "$L/exit.txt") & wait
one() { local name="$1" n=0 c; local a=("$1"); [ "$1" = faces360 ] && a=(ridefaces --size 360x780 --touch); while :; do "$TURN" node tools/play.mjs "${a[@]}" > "$L/$name.log" 2>&1; c=$?; [ $c -eq 75 ] && [ $((++n)) -lt 6 ] || break; done; echo "$name exit $c $(date +%T)" >> "$L/exit.txt"; }
all=("$@"); (for ((i = 0; i < ${#all[@]}; i += 2)); do one "${all[i]}"; done) & (for ((i = 1; i < ${#all[@]}; i += 2)); do one "${all[i]}"; done) & wait
sort "$L/exit.txt"; cd "$R" || exit 1
if [ "$(grep -c 'exit 0' "$L/exit.txt")" -eq "$want" ] && [ "$(git rev-parse main)" = "$C" ]; then git push origin main 2>&1 | tail -3; w=$(git rev-parse --short=12 main:site); for i in $(seq 1 45); do live=$(curl -s "https://fabianwgl.github.io/colares-voxels/version.json?t=$(date +%s)"); case "$live" in *$w*) echo LIVE; break;; *) sleep 4;; esac; done; echo "want $w, live $live"; else echo "NOT pushed"; fi
