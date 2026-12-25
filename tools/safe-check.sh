#!/bin/bash
# Looks for private things in everything that is about to be pushed. The repository is public.
# Run it by hand with: tools/safe-check.sh   It also runs by itself before each push (.git/hooks/pre-push).
# The private words come from this machine when it runs, so none of them are written here.
cd "$(git rev-parse --show-toplevel)" || exit 1
bad=0; no() { echo "STOP: $1"; bad=1; }
base=$(git rev-parse --verify -q origin/main || git hash-object -t tree /dev/null)
[ "$1" = all ] && base=$(git hash-object -t tree /dev/null)
range=$([ "$1" = all ] && echo HEAD || echo "$base..HEAD")

# The name of the public account is in every link to the repository. When a private word is only a part of it, that place does not count.
pub=$(git remote get-url origin 2>/dev/null | sed -E 's#^.*[:/]([A-Za-z0-9-]+)/[^/]+$#\1#' | grep -E '^[A-Za-z0-9-]+$')
hide() { if [ -z "$pub" ] || printf '%s' "$1" | grep -qiF -- "$pub"; then cat; else LC_ALL=C sed "s/$pub/ /Ig"; fi; }

# 1. Names, addresses and folders of this machine, in new text and in commit messages
# The names and addresses of git are taken from everywhere it keeps them, also from this clone. The noreply address is public, and so is the domain of a large mail provider.
mails=$(git config --get-all user.email | grep -v '@users\.noreply\.github\.com$')
words=$( { echo "$mails"; echo "$mails" | sed 's/.*@//' | grep -viE '^(gmail|googlemail|outlook|hotmail|live|icloud|me|yahoo|gmx|proton|protonmail)\.'; git config --get-all user.name; echo "$HOME"; id -un; id -F 2>/dev/null; hostname -s; } | awk 'length > 4' | grep -vixF -- "${pub:-/}" | sort -u) # the public account itself is no secret
text=$(git log -p --no-color --format='%B' $range -- . | grep -E '^\+|^[^-@ ]' ; git diff HEAD | grep '^+')
while IFS= read -r w; do [ -n "$w" ] && printf '%s' "$text" | hide "$w" | grep -iF -- "$w" >/dev/null && no "a private word of this machine is in the changes (${#w} letters, starts with '${w:0:2}')"; done <<< "$words"

# 2. Mail addresses, keys and tokens
# (this file holds the patterns themselves, so it is left out of this part only)
rest=(-- . ':(exclude)tools/safe-check.sh')
text=$(git log -p --no-color --format='%B' $range "${rest[@]}" | grep -E '^\+|^[^-@ ]' ; git diff HEAD "${rest[@]}" | grep '^+')
printf '%s' "$text" | grep -oE '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}' | grep -vE '@users\.noreply\.github\.com$|^noreply@anthropic\.com$|^git@github\.com$' | sort -u | grep -q . && no "a mail address is in the changes"
printf '%s' "$text" | grep -qE 'BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{20}|github_pat_|sk-[A-Za-z0-9_-]{20}|AKIA[0-9A-Z]{16}|xox[abprs]-|AIza[0-9A-Za-z_-]{30}|discord(app)?\.com/api/webhooks|[Bb]earer [A-Za-z0-9._-]{20}' && no "something that looks like a key or token is in the changes"
printf '%s' "$text" | grep -oE '\b[0-9]{1,3}(\.[0-9]{1,3}){3}\b' | grep -vE '^(127\.|0\.|10\.|192\.168\.)' | grep -q . && no "a server address is in the changes"

# 3. Files that do not belong in the repository
files=$(git ls-files; git log --name-only --format= $range)
echo "$files" | grep -E '^refs/|(^|/)\.env|\.pem$|\.key$|\.DS_Store|settings\.local\.json|\.(mov|zip|heic)$' | sort -u | grep . && no "the files above do not belong in the repository"
while IFS= read -r f; do [ -f "$f" ] && [ "$(wc -c < "$f")" -gt 12000000 ] && no "$f is larger than 12 MB"; done <<< "$(git ls-files)"
while IFS= read -r w; do [ -n "$w" ] && git ls-files -z | xargs -0 grep -laiF -- "$w" 2>/dev/null | while IFS= read -r f; do hide "$w" < "$f" | grep -aiF -- "$w" >/dev/null && echo "$f"; done | grep . && no "a private word of this machine is inside the files above"; done <<< "$words"
git ls-files -z | xargs -0 file 2>/dev/null | grep -iE 'jpeg|png|gif' | grep -i exif | grep . && no "the pictures above still carry camera data"

# 4. Who the commits say they are from
git log --format='%ae%n%ce' $range | grep -v '^$' | grep -vE '@users\.noreply\.github\.com$|^noreply@github\.com$' | grep -q . && no "a commit carries a private mail address"

[ $bad = 0 ] && echo "Safe to push: $(git rev-list --count $range) commits, $(git ls-files | wc -l | tr -d ' ') files checked."
exit $bad
