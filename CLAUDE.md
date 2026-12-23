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

- **Portugal, not Brazil.** The game teaches European Portuguese: words, spelling, grammar and forms of address as people use them in Portugal (`elétrico`, `paragem`, `ao pé de`, `vê-se`, `até ao mar`). Strangers are addressed formally, children say `tu`.
- Words and lines are in `site/js/words.js`. Each person teaches at most two words, and always words that somebody else says.
- Text only, no spoken voices.

## Running the game for tests

- **Always mute it.** When an agent runs the game in the background, the user must not hear the music. Start the test browser with `--mute-audio`, or mute the tab before pressing Start.
- Close every test browser when the check is done.
