#!/bin/bash
# Takes turns with the test browsers of this machine, in order of arrival. turn.sh <command...>: at most two at a time. turn.sh --alone <command...>: nobody else runs, for measuring speed.
# Gives up after 9 minutes with exit 75. The same command from the same folder keeps its place in the line for 3 minutes after that. Publishing (folders s<number>/v and /p) goes first.
D=${COLARES_TURNS:-$HOME/.cache/colares-voxels/turns}; L=$D/line; mkdir -p "$L"; key=$(printf '%s' "$PWD $*" | cksum | cut -d' ' -f1); need=1; [ "$1" = --alone ] && { need=2; shift; }; mine=(); ticket=; t0=$(date +%s)
alive() { [ -n "$1" ] && kill -0 "$1" 2>/dev/null; }
free() { for s in "${mine[@]}"; do rm -rf "$D/$s"; done; mine=(); }; trap free EXIT; trap 'rm -f "$ticket"; exit 130' INT TERM
for f in "$L"/*-"$key"; do [ -f "$f" ] && ! alive "$(cat "$f")" && { ticket=$f; echo $$ > "$f"; break; }; done
[ -n "$ticket" ] || { case "$PWD" in */s[0-9]*/[vp]) n=0;; *) n=1;; esac; ticket="$L/$n$(perl -MTime::HiRes=time -e 'printf "%.5f", time')-$key"; echo $$ > "$ticket"; }
first() { local f; for f in "$L"/*; do [ -f "$f" ] || continue; if alive "$(cat "$f" 2>/dev/null)"; then [ "$f" = "$ticket" ]; return; fi; [ -n "$(find "$f" -mmin +3 2>/dev/null)" ] && rm -f "$f"; done; return 1; }
while :; do
  if first; then for s in a b; do p=$(cat "$D/$s/pid" 2>/dev/null); [ -n "$p" ] && ! alive "$p" && rm -rf "$D/$s"; [ ${#mine[@]} -lt $need ] && mkdir "$D/$s" 2>/dev/null && { echo $$ > "$D/$s/pid"; mine+=("$s"); }; done; [ ${#mine[@]} -ge $need ] && break; else free; fi
  [ $(( $(date +%s) - t0 )) -gt 540 ] && { touch "$ticket"; echo "turn.sh: no free turn within 9 minutes, run the same command again, it keeps its place" >&2; exit 75; }; sleep 2
done
rm -f "$ticket"; "$@"
