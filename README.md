# Colares in voxels

A walkable voxel model of Azenhas do Mar, the white village on the cliffs of Colares, in Sintra, Portugal. It runs in the browser with WebGPU, on desktop and touch screens, and has no dependencies or build step.

![The village on its cliff in morning light](docs/village.jpg)

| Morning | Night |
| --- | --- |
| ![A paved street in the morning](docs/street.jpg) | ![The same street by lamplight](docs/night.jpg) |

## Run it

The page uses JavaScript modules, so it needs a web server. Any static one works:

```bash
python3 -m http.server 8000 --directory site
```

Then open http://localhost:8000.

It needs a browser with WebGPU, such as a current Chrome or Edge. Safari 26 has WebGPU too, but the game has not been tested there. Browsers without WebGPU get a message instead of the game.

## Play

You came from Lisbon for one day, and your phone died. Find the old tram to Sintra by asking the people of the village, who only speak Portuguese. Each of them teaches you one or two words, and you need those words to understand somebody else. The Portuguese is the one spoken in Portugal, and it is text only.

On the way you can walk the streets, stairs, promenade, beach and chapel square, swim in the tidal pool, meet the village cats, and find the twelve tiles that the wind took from an old panel.

| Input | Action |
| --- | --- |
| W A S D or arrows | Walk |
| Shift | Run |
| Space | Jump |
| Drag, Q and E | Look around |
| F | Talk to someone, or get on the tram |
| 1 to 9 | Choose what to say |
| B | Notebook with the words you know |
| Z | Look closely at a cat nearby, or step back |
| Wheel | Camera distance |
| L | Lock the mouse for free look |
| T | Time of day |
| M | Map |
| C | Postcard view |
| H | Hide the buttons |
| Touch | Left thumb walks, right thumb looks, pinch to zoom |
| Gamepad | Sticks to walk and look, A to jump, trigger to run |

While developing, a red restart icon in the top bar (key R) takes you back to the title with an empty save. It shows only on your own machine or home network, or with `?dev` in the address.

## Publishing

Every push to `main` publishes the `site` folder to GitHub Pages. On the way, `tools/stamp.mjs` writes a version into the page, and games that are still open on an older one ask the player to reload. `tools/safe-check.sh` runs before each push and stops it when something private is in the changes.

## How it works

- The world is a 512 x 176 x 640 grid of 0.3 m voxels, generated in code when the page loads.
- Each voxel can be cut into 4 x 4 x 4 small ones of 7.5 cm. Roof tiles, shutters, paving, rock layers and leaves live in that layer.
- The village is ray traced through nested grids in WGSL, then a temporal pass smooths the frames.
- Light bounces are traced too, and spread over many frames.
- The render resolution drops when the graphics chip cannot keep up, and rises again when it can.
- All sound is synthesised in the page.

| Files in `site/js` | What they do |
| --- | --- |
| `world.js`, `village.js`, `plants.js`, `grow.js` | Generate the terrain, houses, streets, plants and trees |
| `fine.js`, `detail.js`, `facade.js`, `extras.js`, `landmarks.js`, `pieces.js` | Cut the 7.5 cm detail |
| `land.js` | The country around the village |
| `gpu.js`, `march.js`, `shaders.js`, `mesh.js` | The WebGPU renderer |
| `player.js`, `cam.js`, `input.js` | Walking, camera and controls |
| `actors.js`, `people.js`, `cats.js`, `models.js` | The walker, villagers, cats, gulls and boats |
| `tram.js` | The tram, its track and its stop |
| `words.js`, `story.js`, `film.js` | The Portuguese, the mission and the opening film |
| `stage.js`, `waves.js`, `materials.js`, `noise.js` | Light presets, swell, material table and blue noise |
| `audio.js`, `ui.js`, `main.js` | Sound, page interface and game loop |
| `update.js` | The bar that says a newer version is online |

## Credits

This is an artistic model, not a survey. The layout was studied from [photographs on Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Azenhas_do_Mar). None of those photographs are included here. The fonts, Figtree and Yeseva One, load from Google Fonts.
