# Perdido em Colares

*Lost in Colares*

![A sign of painted tiles that says Perdido em Colares, above a white village on a cliff by the sea and a worried tourist with a dead phone](docs/title.jpg)

A walkable voxel model of Azenhas do Mar, the white village on the cliffs of Colares, in Sintra, Portugal. It runs in the browser with WebGPU, on desktop and touch screens, and has no dependencies or build step.

**[Play it in the browser](https://fabianwgl.github.io/colares-voxels/)**

![A flight over the sea towards the village on its cliff](docs/arrival.gif)

| A walk along the sea pool | From morning to night |
| --- | --- |
| ![The player walks along the promenade, seen from far above](docs/walk.gif) | ![The light over the village changes from morning to night](docs/day.gif) |
| **The old tram to Sintra** | **Learning a word** |
| ![The red tram stops at the school](docs/tram.gif) | ![Dona Rosa answers in Portuguese and teaches a word](docs/talk.gif) |

## Run it

The page uses JavaScript modules, so it needs a web server. Any static one works:

```bash
python3 -m http.server 8000 --directory site
```

Then open http://localhost:8000.

It needs a browser with WebGPU, such as a current Chrome or Edge. Safari 26 has WebGPU too, but the game has not been tested there. Browsers without WebGPU get a message instead of the game.

## Play

You came from Lisbon for one day, and your phone died. Find the old tram to Sintra by asking the people of the village, who only speak Portuguese. Each of them teaches you one or two words, and you need those words to understand somebody else. The ticket costs five euros: collect the empty bottles and cans that lie around, take them to the Volta machine on the main road, which gives fifty cents for each, and pay the tram man. The Portuguese is the one spoken in Portugal, and it is text only.

On the way you can walk the streets, stairs, promenade, beach and chapel square, swim in the tidal pool, meet the village cats, and find the twelve tiles that the wind took from an old panel.

The tram ride is a chapter of its own, and ends where the real line ends, in Estefânia. It is played in first person and about eight minutes long. You walk through the moving car, sit down at a window, show your ticket in Portuguese and talk to the passengers, who get on and off at the stops. Look out of the window and you can also talk to people outside, who fish, garden, sell apples or walk the dog. Then the whole world slows down, and you have about twenty seconds for a question or two before the tram has carried you away. Who is on board and along the line changes with every ride. The stops are Praia das Maçãs, Banzão, Colares, Galamares, Ribeira de Sintra, Monte Santos and Sintra. The real line is 13.6 km long, this one keeps the order of its places and its bends at about one sixth of that. Afterwards you are back in the village and can go on looking for tiles. A reload on the way puts you back into the car.

The next chapter, Sintra on foot, is still in the works and shows only with `?dev`, see below. It begins at the last tram stop, which is in Estefânia, the newer part of Sintra, as in reality today. Somebody there says that the last train leaves at sunset, and the way to the station is ten minutes on foot, down the avenue and past the garden. The ticket costs three euros, and Sr. Abel sells it in front of the station to whoever asks for it in Portuguese. Whoever has not enough left finds it in the old town, along the Volta do Duche: a turquoise machine for empty bottles stands there, six empties lie on the way, and three people who could use some help give two each, and something to keep. No clock is shown: light, shadows, lamps, the bell of the tower and what people say tell how late it is. The afternoon lasts eight minutes, and the train waits two and a half minutes more. Whoever misses it starts again at the tram stop and keeps the words, the gifts, bag, purse and ticket. The streets and landmarks follow the real ones, about half as long, and the shops are invented.

| Input | Action |
| --- | --- |
| W A S D or arrows | Walk |
| Shift | Run |
| Space | Jump |
| Drag, Q and E | Look around |
| F | Talk to someone, or get on the tram |
| 1 to 9 | Choose what to say |
| B | Notebook with the words you know, and in Sintra the favours that are still open |
| Z | Look closely at a cat nearby, or step back. On the tram: sit down, or stand up |
| Wheel | Camera distance |
| L | Lock the mouse for free look |
| T | Time of day |
| M | Map |
| C | Postcard view |
| H | Hide the buttons |
| Touch | Left thumb walks, right thumb looks, pinch to zoom |
| Gamepad | Sticks to walk and look, A to jump, trigger to run, and the buttons below |

The whole game works with a gamepad alone. The signs on the screen name its buttons while you use it, on PlayStation and Nintendo controllers with their own names. The game says when it finds a controller and when it loses it, listens to the one that was touched last, and asks for the buttons one by one if the browser does not know the controller (the answer stays in this browser; holding one button for eight seconds asks again). While a controller is used the screen is asked to stay on, and if the sound still needs a tap, a click or a key, a line says so. On a phone the thumb stick and the jump button step aside until the next touch. The controls page (Menu) then also turns the sound on and off and hides the buttons, and the bar about a new version is answered with the left trigger (load it) or a press of the right stick (close it).

| Gamepad button | Action |
| --- | --- |
| A | Start, skip the film, jump, pick the marked answer |
| X | Talk to someone, or get on the tram |
| D-pad up and down | Move between the answers |
| B | Close a conversation, a sheet or the postcard view |
| Y | Look closely at a cat nearby, or step back |
| LB, RB | Notebook, lost tiles |
| View | Map. The D-pad goes from place to place, A travels there |
| Menu | Controls |
| D-pad left and right | Camera distance |
| D-pad up, down | Postcard view, time of day |

While developing, a red signpost in the top bar (key J) jumps straight to Azenhas do Mar, the tram ride or Sintra, and the title has the same three buttons. Key R takes you back to the title with an empty save. They show only on your own machine or home network, or with `?dev` in the address.

There is also a red button **Auto** (key P, a press of the right stick on a gamepad): the game plays itself. From the title it plays the whole game from the beginning to the last train, while playing it goes on from where you stand, in the village, on the tram or in Sintra. A strip on top says what it is doing. As soon as you touch the stick, a key or the picture you have the controls, and **Go on** lets it play on from there. **1×** makes it twice as fast. **Note** copies the place, the direction, the time of day and the version, with a link such as `?dev&at=azenhas,222,25,410,-0.6,1` that opens the game right there. Auto and these links play on a copy of the progress (`colares-voxels-auto` in the browser). **Stop** loads the page anew and brings your own game back.

`node tools/watch.mjs` opens a small window on your screen in which the same script plays round after round, with an empty save of its own. Close the window to stop it, a click into it pauses it. What it did stands in `tools/out/watch/log.txt`, with a picture of every place where it got into trouble. `--size 720x480`, `--rounds 1`, `--sound` and `--site <folder or address>` change how it runs.

Sintra is not finished: with `?dev` the tram ride leads into it, without it the ride ends as before.

The ticket for the tram costs 5.00 euros. Ten empties lie around the village, Sr. Joaquim and Inês give two each to whoever answers their question, and the Volta machine on the main road pays 0.50 euros for every one, so there are up to 2.00 euros more than one needs. Bag and purse belong to the whole game and are saved beside the story (`purse.js`, no page and no world in it). A saved game that already had the ticket keeps it, and when what is left in the village could not pay the ticket any more, everything lies there again. `node tools/money.mjs` calculates all of it without a browser, and `node tools/play.mjs money` plays it, with a reload at every stage (`PART=look,ten,hud,little,exact,all,again,old` picks parts, `ten` shows every empty by day and at night, `hud` looks for anything that lies on the numbers on ten screens, `OLD=<folder>` reads older saved games). `node tools/play.mjs volta` takes pictures of the machine and the empties (`VIEWS=play,far,close,sheet,empty` and `DAYS=1,2,3` pick some), and `node tools/volta-guide/places.mjs` checks the spots without a browser.

The train from Sintra costs 3.00 euros. Six empties lie around the old town, and Dona Aurora, Helena and Gonçalo give two each with their favours, so there are 3.00 euros more than one needs, plus what is left from the village. `train` in the purse says how far the ticket is. It stays through a missed train, a reload and a walk through a passage; whoever had caught the train before there were tickets has one, and whoever had done a favour gets its empties. `node tools/ticket.mjs` plays all of it without a browser, with the real story on a page made of nothing: by chance in every order, with reloads, missed trains, walks into another place and older saved games. It also measures the ways on foot and tells how much of the afternoon they take. `node tools/play.mjs ticket` plays it in the game (`PART=look,sold,gifts,miss,old,hud` picks parts, `look` takes pictures of machine, board and empties), and `node tools/play.mjs ticketway` goes village, Sintra, village, Sintra with a reload in between.

The camera comes close to somebody until their word is learned, and later as long as there is something to settle with them: money for the ticket, or an open favour (`settles` in `story.js` and `town.js`). `node tools/play.mjs settle` walks up to everybody of the village in every one of these cases and measures it, also with the tram behind the player. With `--site <folder>` that has an older game in it as `old`, it compares both.

## Publishing

Every push to `main` publishes the `site` folder to GitHub Pages, but only after the checks that need no browser have passed there (`names`, `money`, `ticket`, `pads`, `pacecheck` and `passages` in `tools`). On the way, `tools/stamp.mjs` writes a version into the page, and games that are still open on an older one ask the player to reload. `tools/safe-check.sh` runs before each push and stops it when something private is in the changes.

## Test it

`node tools/names.mjs` finds colours that the code names but nobody has defined: JavaScript says nothing about them, and the thing just has a hole. `node tools/jumps.mjs <place>` tries running jumps all over a place on foot and fails when one leads out of it. The step `guards` checks small things that must not go wrong when two of them meet, such as the last tile found while the map is open.

`node tools/play.mjs <step>` plays the game in a hidden, muted browser and saves pictures in `tools/out`. Without a step it lists them, for example `mission`, `gamepad`, `boats`, `sound`, `alberto`, `phone`, `people`, `pools`, `upright`, `sideways`, `bars`, `ride` and `speed`. `ridelive` takes the tram all the way to Sintra in real time, `ridetalk` plays the talks through the window (`DAY=3` at night), `nightfolk` takes pictures of everybody beside the line at night and checks that nobody changes in sight at nightfall, `pointing` compares the arm of everybody in the village who shows the way with the real place, `rideskip` skips the ride from the door, on board, during a talk, at a stop and after a reload, `rideland` and `ridein` look at single places of the line and at the car, `smooth` measures how evenly the pictures follow each other while the line loads, `steady` compares picture after picture inside the moving car, which must be as calm as when it stands, and `ridetown` measures the halt at the station and the change from the last stop into Sintra, after the whole ride and after skipping it: the wait, the memory, and whether both end at the same place. `lens` takes pictures with and without the blur of the distance and checks that near things stay exactly as sharp, that the distance is softer, that all is sharp close to the player at every zoom, that no colour leaks around an edge, and that zooming, turning and walking change the blur without a jump. `coast` looks at the places north and south of the village where its detailed cliff ends, at five zooms, all the way round and from the sea. For Sintra, `chapter` plays the whole afternoon, `favours` reads the note of the open favours in every state, `lastpage` shows the last page in all its cases, `townhands` plays it with a gamepad only and then with fingers only, `crossing` goes there and back and reloads, `townsound` listens, `townviews` takes pictures of the landmarks or, with `VIEW`, from any point, and `speedtown` measures it next to the village. `popin` looks ahead at full speed and measures how strongly the land jumps when it changes from coarse to fine, and `popfilm` takes rows of pictures of the same change, to judge it by eye (`--touch --size 844x390 --dpr 3` for a phone). `title` takes the start screen at many sizes and times of day and checks that the tile sign never covers the button or the hat of the tourist, `name` checks every other place with the name (tab, icons, shared link, film, help, last page, postcard) and that a saved game from before still loads, and `brand` draws the icons, `site/share.jpg` and `docs/title.jpg` again. `CLIPS=tram node tools/play.mjs clips` films the clips above again. `node tools/lanes.mjs` walks along every street and stair in both directions without jumping. `node tools/water.mjs` walks out of every pool without a browser. `node tools/auto.mjs` lets the real player follow the ways that Auto finds between tiles, people and places, and the step `auto` taps its buttons, takes over, gives back and jumps through the game (`--touch --size 390x844 --dpr 3` for a phone). `WHOLE=1 node tools/play.mjs auto` watches it play the whole game at double speed, about 12 minutes, and `PAD=1` tries the gamepad. `node tools/pads.mjs` checks, also without one, which of several controllers counts and the lesson for unknown ones; the step `pads` tries the same in the game with imitated controllers. `node tools/window.mjs` checks that nothing beside the track hides the people you can talk to from the tram. `node tools/rock.mjs` checks, also without one, that nobody stays inside solid rock, and the step `rock` loads an old save that lies in a wall. With the word `sintra` behind them these three and `auto.mjs` check Sintra. `node tools/ways.mjs [sintra]` spreads from the first place of the player over everything that can be reached by walking, jumping and falling, and fails when there is no way back from somewhere. `node tools/jumps.mjs castle` tries running jumps with five run-ups from there and fails when one of them leads over a low wall out of the place. `people` also fails when a text on the screen translates what somebody says.

How large may a place be? `?dev&hill` opens a trial: a wooded hill with one path, whose ends lead to the old town of Sintra and back. `node tools/sizes.mjs hill 512x352x640` builds it in any size without a browser and adds up time and memory, `node tools/bigbox.mjs 512x252x640 <folder>` writes a copy of the game in which the hill has another size, `node tools/hillwalk.mjs` walks the path, the step `hill` changes places five times and weighs the memory, and `speedhill` measures the forest next to the town, with `--site <folder>` in such a copy and with `PHONE=1` in the settings of a phone.

Places on foot are joined by passages: whoever walks out at the end of a street goes on in the next place. All of them stand in the table in `site/js/atlas.js`, whose comments say what a new place needs. A passage is open for everybody once both of its places have `open: true`. Until then only `?dev` walks through, and for everybody else a gate closes the street. `?dev&<name of the place>` starts in a place, `node tools/passages.mjs` checks every passage from both sides without a browser, `lanes`, `water`, `rock` and `ways` take the name of a place, and `node tools/play.mjs passages` walks through all of them, comes too early, closes the game and opens it again, looks at the sheets and weighs the memory after ten changes (`ONLY=walk,early,reload,sheets,ten,auto` picks parts). While the picture turns white no key and no button does anything. Outside, such a street runs on as finely as inside for its first 48 voxels (`verge` in `land.js`), and in Sintra tall walls stand beside two of the ends (`WALLS` in `sintratown.js`), so that nobody climbs past them. `ONLY=out node tools/play.mjs passplay` checks what comes along from one place into the next (`OUT=clock,last,gold,first,keys,ends,wall` picks parts).

`?dev&castle` starts on the hill of the Moorish castle, at the end of the Rua Marechal Saldanha: a cobbled street between garden walls, the church of Santa Maria, the steep Rampa do Castelo, the grey wall of São Miguel with its steps, and the first gate. Behind it the forest path climbs over long stairs to the first bend with the seat of a writer in a rock, past rocks that lean over the path, a view over the valley, the second gate and a hairpin bend along the outer wall, up to São Pedro de Canaferrim, the ruined church below the castle. Two fences of stakes close what is not built yet: the way on to the castle, and the fork to Pena. In the forest nobody can leave the path (`hem` in `castlewood.js`), and the trees are planted around the view of the camera: `node tools/hidden.mjs castle` works out for every step how much of the walker is hidden and how much of the way ahead is seen. `node tools/play.mjs forest` takes pictures of all places up and down, by day and in the evening. `node tools/play.mjs castle` takes its pictures with a free camera from the height of a walking person, `VIEWS=church,ramp` picks some, `VIEW='{"name": [[eye], [target], angle]}'` takes one from anywhere, `U=.98` is the light of the evening, `VIEWS=photo --size 900x1200` takes upright pictures from where the photos were taken. `PLACE=castle node tools/play.mjs speedhill` measures the time per picture next to the old town. The way lies in the shade of trees and walls, so its row in `atlas.js` has `fill`, which gives the shade more light from the sky than Sintra has. `OPEN=all` with `ways` or `lanes` takes the closed ends away and checks the whole hill.

`?dev&regaleira` starts on the road from the old town to Quinta da Regaleira, where the Rua Consiglieri Pedroso ends: the long brown garden wall, the main gate, and the steep garden with its paths, the deep well and the tunnel to the lake. Palace, chapel and towers are simple blocks in the right size until they are built. `node tools/play.mjs regaleira` takes its pictures, with `ROAD=1` it walks to the palace, with `WELL=1` down the well and through the tunnel. In a well or a tunnel the camera comes close: such places stand in the list `caves` of a world. `node tools/cavecam.mjs regaleira` measures how smooth that is, and `node tools/campath.mjs <site folder of an older version>` proves that places without the list have the same camera as before.

`?dev&pena` starts on the hill of the Pena palace, where the forest path from the castle ends: a piece of the mountain road, the gate of the park, the drive with its short cut of wooden steps, and on its rock the palace with gates, tunnel, courtyards, terraces and the walk around its walls. The rooms are closed.

`?dev&seteais` starts on the road from Quinta da Regaleira to Monserrate, at Seteais: the lawn between two rows of plane trees, the arch of 1802 between two white houses, with the Pena palace seen through it, the lookout and the hedge garden.

`?dev&monserrate` starts at the end of the same road: gate, arch of boulders, lake with a waterfall, valley of tree ferns, ruined chapel, ponds, Mexican garden, and the palace above its lawn.

`?dev&estefania` starts in Estefânia, the newer part of Sintra: from the last tram stop at Vila Alda past the museum and the theatre, through the street without cars and along the garden to the street of the railway station, where the old town begins. `node tools/play.mjs estefaniapad` walks it from end to end with a gamepad, and `node tools/play.mjs estefania` takes its pictures, some from behind the tourist, some with a free camera from the height of a walking person. `ONLY=street,eye-musa` picks some of them, `VIEW='{"name": [[eye], [target], angle]}'` takes one from anywhere, `U=.5,.98` moves the evening on (at 1 the last train leaves), `PHONE=1` uses the settings of a phone. `node tools/peek.mjs <place> out.png eye=x,y,z at=x,y,z` draws a quick picture of any place in a few seconds without a browser, with plain light and without the land around it. With `cam=x,y,z,direction` in place of `eye` and `at` it uses the camera of the game, `detail=1` cuts ground, rocks and leaves as in the game, and several pictures in quotation marks (`"a.png cam=…" "b.png cam=…"`) come out of one run.

Did a change of the renderer or of the generators leave everything as it was? `git archive main site | tar -x -C <folder>` gets the old game. `node tools/same.mjs <folder>/site` builds village, old town and the land along the tram line with both versions, without a browser, and compares every number that the graphics chip gets. `node tools/play.mjs unchanged` takes the same views of all three with chance and clock fixed, once with `--site <folder>/site` and once without, and `node tools/differ.mjs <before> <after>` compares the pictures dot by dot. `speedpair` runs several versions in one page, which draw one picture each in turn, and tells whether the new one is slower. `sharp` plays with the settings of a phone and tells whether the ground around the player keeps its detail in the smaller pictures that a phone traces, standing and moving. `node tools/pacecheck.mjs` tries the rule for the size of the picture on imagined devices, without a browser.

Three agents for [Claude Code](https://claude.com/claude-code) know the project: a game developer, a game tester and an art director (`.claude/agents`).

## How it works

- A place is a grid of 0.3 m voxels, generated in code when the page loads. Each place has its own size, which stands at the top of `world.js` (the village, 512 x 176 x 640), `sintraplan.js` (the old town, the same), `estefaniaplan.js` (Estefânia, the same), `castleplan.js` (the hill of the castle, 512 x 352 x 640), `regaleiraplan.js` (Quinta da Regaleira, 512 x 252 x 640) and `hill.js` (the trial hill, the same), and travels with its world as `W`, `H` and `D`. Width and depth go up to 1024 in steps of 32, the height up to 508 in steps of 4. The shaders get the size with every picture (`box`, `grid` and `vol` in `shaders.js`), and one face packs its place into 10 + 9 + 10 bits (`pack` in `mesh.js`, `origin` in `shaders.js`).
- Only one place is on the graphics chip. While somebody walks towards the end of a street, a worker already builds the next place, so that the change takes less than a second, and the place that was left is kept for the way back. Phones have no room for two: there the old place goes first, and a quiet picture with the name of the next one covers the time.
- Each voxel can be cut into 4 x 4 x 4 small ones of 7.5 cm. Roof tiles, shutters, paving, rock layers and leaves live in that layer.
- The village is ray traced through nested grids in WGSL, then a temporal pass smooths the frames.
- Light bounces are traced too, and spread over many frames.
- The render resolution drops when the graphics chip cannot keep up, and rises again when it can (`pace.js`). Ground and houses are traced with fewer rays first, down to 45 % of the width and height on phones, and the whole picture never gets smaller than 85 % there. Each picture looks at slightly other points, and a point counts by its distance in the big picture, so many small pictures add up to a sharp one. Browsers that show 30 pictures a second to save power are noticed, because there fewer rays would not help.
- The land along the tram line is far bigger than the village, so it is built in a background worker and drawn as ordinary faces with two sun shadow maps that travel with the tram: a sharp one for the surroundings, and a wide one for the distance that is redrawn in portions over ten frames. Everything there is placed relative to the eye, with up to four levels of detail. A plant or house changes from coarse to fine in tiny pieces while the tram comes closer, never all at once: first the fine version grows behind the coarse one, then the coarse one goes. And the fine zone reaches further ahead than to the sides. The village is ray traced as long as the tram is near it. The last stretch runs through the same old town that the next chapter plays in, on the same rails: the worker builds that world once more and cuts it into pieces with up to three levels of detail.
- Where the village ends, its cliff goes on without a seam: the country beside it starts with the exact cross-section of the last row of the village and with its layers of rock, read back from the finished voxels, and drifts over to a coarser coast. The first 64 voxels on both sides are as fine as the village itself, on phones too.
- What is far away is out of focus, like in a tilt-shift photo: the blur gathers a round disc of samples, but never one from something sharp. On foot, in the village and in Sintra, the lens looks at the player: around them all is sharp, and it goes soft evenly with the distance, quickest behind them, more gently in front and to the sides. The sharp area grows with the distance of the camera, because from far away a whole street looks close to the player. On the start screen and the postcard it begins at the edge of the fine voxels, on the tram with the distance from the eye. The sea gets less of it.
- All sound is synthesised in the page.

| Files in `site/js` | What they do |
| --- | --- |
| `world.js`, `village.js`, `plants.js`, `grow.js` | Generate the terrain, houses, streets, plants and trees |
| `fine.js`, `detail.js`, `facade.js`, `extras.js`, `landmarks.js`, `pieces.js` | Cut the 7.5 cm detail |
| `land.js`, `homes.js` | The country around the village and its houses |
| `gpu.js`, `march.js`, `shaders.js`, `mesh.js`, `pace.js` | The WebGPU renderer, and the rule for how large its picture is |
| `player.js`, `cam.js`, `input.js`, `pad.js` | Walking, camera and controls |
| `actors.js`, `people.js`, `cats.js`, `models.js` | The walker, villagers, cats, gulls and boats |
| `tram.js`, `line.js`, `font.js` | The tram and its track; the whole line with its stops, bends, heights and speeds in one table; letters for signs |
| `journey.js`, `cabin.js`, `riders.js`, `street.js`, `ridesound.js` | The ride: the chapter from boarding to arrival and the drawing of its land, walking and sitting in the car, the people on board, the people along the line, by day and at night, and the slow talks through the window (all their numbers are in `CHAT`), the sound |
| `scape.js`, `places.js`, `wayside.js`, `minis.js`, `towncut.js`, `scapework.js` | The land along the line: its shape, what stands where, plants and track pieces, houses and landmarks, Estefânia cut into pieces for the last stretch, and the worker that builds it all |
| `words.js`, `story.js`, `film.js` | The Portuguese, the mission and the opening film. `WAYS` in `story.js` says which line sends the player where, so that whoever says it points there (`guide` in `actors.js`) |
| `stage.js`, `waves.js`, `materials.js`, `noise.js` | Light presets, swell, material table and blue noise |
| `audio.js`, `ui.js`, `main.js` | Sound, page interface and game loop |
| `logo.js` | The name as a sign of painted tiles and its symbol, drawn as shapes |
| `sintraplan.js`, `sintra.js`, `sintrakit.js`, `sintramarks.js`, `sintratown.js`, `sintragreen.js` | Sintra: its plan in numbers, the ground and streets, tools for buildings, the landmarks, the houses and street furniture, the plants |
| `sintracolors.js`, `sintramodels.js`, `townwork.js` | Its materials, its models such as the train, and the worker that builds it all away from the page |
| `atlas.js` | The places on foot in one table (name, size, builder, where one arrives) and the passages between them, the streets that lead from one place into the next |
| `castleplan.js`, `castlehill.js`, `castlecolors.js` | The hill of the Moorish castle: its plan in numbers after OpenStreetMap, a height model and photos, the ground, the ways, the rocks and the forest up to the castle, and the colours that differ from Sintra |
| `castleway.js`, `castlechurch.js`, `castlewall.js` | The street up to the first gate with its houses and closed ends, the church of Santa Maria, and walls, hedges and ivy that follow a bent line |
| `castlewood.js`, `castlepedro.js` | The forest path behind the first gate: steps, low walls, second gate, rocks, the strip that stays free for the camera, trees, ferns and the invisible hem of the path; and the ruined church of São Pedro with the grave that looks like a small castle |
| `regaleiraplan.js`, `regaleirahill.js`, `regaleiracolors.js` | Quinta da Regaleira: its plan in numbers after the map, a height model and photos, the steep ground with its paths and flat places, and its colours |
| `regaleiraway.js`, `regaleirawall.js`, `regaleiragreen.js` | The garden wall with gate, railing, turret and gallery, the deep well, the tunnel, simple blocks for the buildings that come later, invisible posts against jumping out, and the plants with a place of their own |
| `penaplan.js`, `penahill.js`, `penacolors.js` | The hill of Pena: its plan in numbers after the map, pictures from above and photos, the land around it, and its colours |
| `penaway.js`, `penapalace.js` | Walls of the road, park gate, rocks and closed ends; and the palace itself: red, yellow and tiled houses, towers, main gate, the Triton, courtyards |
| `seteaisplan.js`, `seteaishill.js`, `seteaishouse.js`, `seteaiscolors.js` | Seteais: its plan in numbers, the land around it, houses, arch, lookout, hedges and trees, and its colours |
| `monserrateplan.js`, `monserratehill.js`, `monserratepark.js`, `monserratepalace.js`, `monserratecolors.js` | Monserrate: its plan in numbers, the land around it, the park with its plants, the palace, and its colours |
| `slope.js`, `outline.js`, `slant.js` | Shared builders: steep land that hangs between ways and walls, a house on any outline, and a house that stands at an angle to the grid |
| `penafar.js`, `oldpalace.js` | What one sees from far away: the Pena palace from the castle, and the town palace with its two chimneys |
| `estefaniaplan.js`, `estefania.js` | Estefânia: its plan in numbers after OpenStreetMap, a height model and photos, and the ground, the streets and the land around it, in which the old town stands where it really is |
| `estefaniamarks.js`, `estefaniafronts.js`, `estefaniabacks.js`, `estefaniatown.js`, `estefaniaopen.js`, `estefaniagreen.js`, `estefaniacolors.js` | Vila Alda, the museum and the theatre, the look of every front, what one sees from above (backs, yards, flat roofs), houses, walls and the ends of streets, the open places from the paving to the railway, the plants, and the colours that differ from Sintra |
| `outside.js` | Who and what is there in a place around the old town, and what the chapter in Sintra does there |
| `hill.js`, `forest.js` | The trial hill, only for `?dev`: its ground and path, and a forest of a dozen trees that share their voxels. `pits` puts stones into gaps between rocks and trees out of which nobody could climb. It stands in for the new places until they are built |
| `town.js`, `townfolk.js` | The chapter in Sintra: light, favours and last page, the people, the train |
| `volta.js`, `purse.js` | The Volta machine and the empties: models, spots, glint and the board with the price; bag and purse, what an empty is worth and what the tickets cost. The finding, the favours, the machine and the sale are in `story.js`, and what is different in Sintra in `town.js` |
| `matrix.js` | The two small matrix functions that place a model |
| `update.js` | The bar that says a newer version is online |
| `auto.js` | Auto, the script that plays the game by itself. It is loaded only when it is asked for |

## Credits

This is an artistic model, not a survey. The layout was studied from [photographs on Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Azenhas_do_Mar). None of those photographs are included here. Streets, paths and outlines of buildings follow [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMap contributors, ODbL). The heights of the hills of Sintra follow the Copernicus DEM: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. The fonts, Figtree and Yeseva One, are under the SIL Open Font License and come with the game (`site/fonts`). The letters on the tile sign are outlines taken from the same two fonts, so the sign needs no font to load.
