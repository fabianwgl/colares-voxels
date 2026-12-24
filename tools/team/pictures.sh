#!/bin/bash
# Puts pictures of the game online, on the branch "pictures" of the public repository, so that they can be seen on the cards.
# pictures.sh <main folder> <folder or picture under tools/out> ...     for example: pictures.sh "$PWD" evidence/HJp6oEao
# Look at every picture first. Photos of other people and private things never go online. Only the orchestrator runs this.
S0=$(mktemp -d); trap "rm -rf $S0" EXIT; R=$1; shift; W=$R/tools/out/pictures; cd "$R" || exit 1
if [ ! -e "$W/.git" ]; then git worktree prune
  if git ls-remote --exit-code --heads origin pictures >/dev/null; then git fetch -q origin pictures && git worktree add -q -B pictures "$W" origin/pictures || exit 1
  else git worktree add -q --detach "$W" || exit 1; (cd "$W" && git switch -q --orphan pictures) || exit 1; fi
else (cd "$W" && git fetch -q origin && git merge -q --ff-only origin/pictures 2>/dev/null); fi
cd "$R/tools/out" || exit 1
one() { f=$1; o="$W/${f%.*}.jpg"; mkdir -p "$(dirname "$o")"; case $f in rebranding/*|*sheet*) w=1800; q=4;; *) w=1280; q=5;; esac
ffmpeg -v error -y -i "$f" -vf "scale='min($w,iw)':-2:flags=lanczos,format=yuvj420p" -map_metadata -1 -q:v $q "$o" </dev/null || echo "FAILED $f"; }; export -f one; export W
for a in "$@"; do case $a in /*|*..*|refs*|private*|pictures*) echo "not allowed: $a"; exit 1;; esac; find "$a" -type f \( -name '*.png' -o -name '*.jpg' -o -name '*.jpeg' \); done | grep -v -e '/photos-' -e '^rebranding/source/' | tr '\n' '\0' | xargs -0 -P 6 -I{} bash -c 'one "$1"' _ {}
cd "$W" || exit 1
# a gallery for each folder, and a start page
rm -f README.md; find . -name README.md -not -path './.git*' -delete
{ echo "# Pictures of the game"; echo; echo "Screenshots of Perdido em Colares (Lost in Colares), taken while it is being built and tested. Tap a folder to see its pictures. The game: https://fabianwgl.github.io/colares-voxels/"; echo
find . -name '*.jpg' -exec dirname {} \; | sort | uniq -c | while read -r n d; do d=${d#./}; echo "- [$d]($d) ($n)"; { echo "# $d"; echo; echo "[All folders](https://github.com/fabianwgl/colares-voxels/tree/pictures)"; for p in "$d"/*.jpg; do b=$(basename "$p" .jpg); echo; echo "### $b"; echo "![$b]($b.jpg)"; done; } > "$d/README.md"; done; } > "$S0/readme.tmp" 2>/dev/null || true
mv "$S0/readme.tmp" README.md
git add -A; git diff --cached --quiet && { echo "nothing new"; exit 0; }
git commit -q -m "Pictures of the game: $*" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git push -q origin pictures 2>&1 | tail -8
[ "$(git rev-parse HEAD)" = "$(git ls-remote origin refs/heads/pictures | cut -f1)" ] && echo "ONLINE: https://github.com/fabianwgl/colares-voxels/tree/pictures" || echo "NOT online"
