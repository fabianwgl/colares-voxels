# Colares in voxels

A walkable voxel model of Azenhas do Mar in WebGPU. `README.md` explains how it works and how to run it.

## Work queue

- `q.md` holds what the user has asked for. Read it first, add new requests to it, and keep the status of each item current.
- `IDEAS.md` holds ideas for later. Add to it when the user says an idea is for later, and do not build from it until they ask.

## References

The game models real places, so always look for photos of the real place before you build or change something, as many as you can find. Compare your work with both:

1. **The photos:** what the place looks like in reality.
2. **The voxel art reference, `refs/style/voxel-target.png`:** the level of detail the user wants, while it still reads as voxels.

- Keep reference images in `refs/`, in one folder per subject, with a `SOURCES.md` that gives the link, author and licence of each photo.
- `refs/` is ignored by git. The images belong to other people, so they never go into the game or the repository.
- Wikimedia Commons is a good first place to look.

## Portuguese

- **European Portuguese.** The game teaches Portuguese as it is spoken in Portugal: words, spelling, grammar and forms of address as people use them in Portugal (`elétrico`, `paragem`, `ao pé de`, `vê-se`, `até ao mar`). Strangers are addressed formally, children say `tu`.
- **No translations.** People speak Portuguese only, and nothing else on the screen gives their lines away. The only English meanings are those of single words that somebody has taught the player.
- Words and lines are in `site/js/words.js`. Each person teaches at most two words, and always words that somebody else says.
- Text only, no spoken voices.

## Running the game for tests

- **Always mute it.** When an agent runs the game in the background, the user must not hear the music. Start the test browser with `--mute-audio`, or mute the tab before pressing Start.
- Close every test browser when the check is done.

- `node tools/play.mjs <step>` does all of that by itself. The steps are in `tools/steps`, and pictures land in `tools/out`, which git ignores.

## Agents

Three agents share the work (`.claude/agents`): `game-developer` builds, `game-tester` looks for problems and changes nothing, `art-director` compares the look with the photos and the reference and says what to change.

## Publishing

- **The repository is the source of truth.** The user tests on the live page, https://fabianwgl.github.io/colares-voxels/, so commit and push to `main` as soon as a piece of work is finished and tested. Do not let finished work sit on this machine.
- **The repository is public.** Nothing private goes in: no names, mail addresses, home folders, server addresses, keys, chat logs or other people's pictures. This also holds for `q.md`, commit messages and file names.
- `tools/safe-check.sh` looks for all of that, and runs by itself before every push. Read what it says, fix the cause, and never push around it with `--no-verify`. In a new clone, switch it on with `ln -s ../../tools/safe-check.sh .git/hooks/pre-push`.
- Commit with the GitHub noreply address of the account, never with a personal or work address.
- Afterwards, wait for the Pages run and check that the live `version.json` has changed. Players who still have the old version open see a bar that asks them to reload.
