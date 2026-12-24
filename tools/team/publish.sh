#!/bin/bash
# Tests what is committed on main, and pushes it only if every check passes.
# Use: publish.sh <main folder> <scratch folder> <turn.sh> [browser step ...]   Run it in the background, it takes about 5 to 15 minutes.
# It also starts the game as a normal player gets it, without the test link ("player").
# "faces360" stands for ridefaces at phone size. Nothing may be committed on main while it runs.
R=$1; S=$2; TURN=$3; shift 3; [ $# -gt 0 ] || set -- mission chapter townhands ridefaces popin people ridereload ridetalk faces360 sound
cd "$R" || exit 1; [ "$(git branch --show-current)" = main ] || { echo "NOT pushed: wrong branch"; exit 1; }
C=$(git rev-parse HEAD); L=$S/s$(date +%s); mkdir -p "$L/v"; git archive "$C" site tools | tar -x -C "$L/v"; cd "$L/v" || exit 1; echo "logs in $L"
want=$((6 + $#))
for s in lanes water rock ways; do (node tools/$s.mjs sintra > "$L/$s.log" 2>&1; echo "$s exit $?" >> "$L/exit.txt") & done; (node tools/window.mjs > "$L/window.log" 2>&1; echo "window exit $?" >> "$L/exit.txt") & wait
one() { local name="${2:-$1}" n=0 c; local a=("$1"); [ "$1" = faces360 ] && a=(ridefaces --size 360x780 --touch); while :; do "$TURN" node tools/play.mjs "${a[@]}" > "$L/$name.log" 2>&1; c=$?; [ $c -eq 75 ] && [ $((++n)) -lt 6 ] || break; done; echo "$name exit $c $(date +%T)" >> "$L/exit.txt"; }
# This computer always counts as a developer's, so a crash that only normal players have would not show in the other checks.
player() { mkdir -p "$L/p"; cp -R site tools "$L/p/"; if python3 -c 'import sys; p = sys.argv[1]; s = open(p).read(); i = s.index("const DEV = "); j = s.index("|| /[?&]dev", i); assert chr(10) not in s[i:j]; open(p, "w").write(s[:i] + "const DEV = " + s[j + 3:])' "$L/p/site/js/main.js"; then cd "$L/p" && PLAIN=1 one auto player; else echo "player exit 1 not prepared" >> "$L/exit.txt"; fi; }
all=("$@"); (player) & (for ((i = 0; i < ${#all[@]}; i += 2)); do one "${all[i]}"; done) & (for ((i = 1; i < ${#all[@]}; i += 2)); do one "${all[i]}"; done) & wait
sort "$L/exit.txt"; cd "$R" || exit 1
if [ "$(grep -c 'exit 0' "$L/exit.txt")" -eq "$want" ] && [ "$(git rev-parse main)" = "$C" ]; then git push origin main 2>&1 | tail -3; w=$(git rev-parse --short=12 main:site); for i in $(seq 1 45); do live=$(curl -s "https://fabianwgl.github.io/colares-voxels/version.json?t=$(date +%s)"); case "$live" in *$w*) echo LIVE; break;; *) sleep 4;; esac; done; echo "want $w, live $live"; else echo "NOT pushed"; fi
