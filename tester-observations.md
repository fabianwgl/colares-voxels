# Tester observations

Three testers played at the same time. O1 to O28 come from the first one, P1 to P7 (phones) and W1 to W3 (movement and world) from the other two, at the end of this file. Some describe the same or a closely related problem: O1 with W1 and W2, O3 with P4, O14 with P3, O18 with P5.

- **Date:** 2026-12-23
- **Commit tested:** 6b2e2f4 on `main`. The live page served the same version, and the scripted mission ran there from start to end without errors.
- **How:** a hidden, muted Chrome on one Mac, with all steps in `tools/steps` except `clips`, `node tools/water.mjs`, and extra scripts that are not in the repository. Those covered: the story out of order, reloads, restart, all people, words and tiles, close-ups, the edges of the map, and a flood fill of every place the player can reach.
- **Screens:** 1280 x 720; upright phones 320 x 640, 360 x 740, 390 x 844, 430 x 932; sideways phones 667 x 375, 740 x 360, 844 x 390, 932 x 430. All phones were emulated.
- **Limits of the method:** most scripts put the player at a place directly instead of walking there. An entry says so where that matters.
- **Pictures:** in `tools/out/tester`, which git ignores, unless another folder is named.
- **Coordinates:** x, y, z in voxels. North is towards smaller z.
- **Causes:** "checked" means I read the code and it explains what I saw. "Guess" means I did not confirm it.

## High

### O1. The close camera gets pushed into heads, walls and hedges

- **Type:** bug. **Owner:** game-developer. **Severity:** high.
- **Where:** worst at the mill. Also around six of the nine people, and after "Carry on".
- **Steps:**
  1. Open the map and pick "Azenha". Wait five seconds.
  2. Or talk to Sr. Alberto from the school side, for example from (474.8, 86, 362.2), or to Duarte from (229.8, 18, 488.2).
  3. Or save at (474, 86, 361) or (284.5, 79, 295.5), reload and press "Carry on".
- **What happened:**
  - Azenha: Dona Rosa's face fills the screen and the player is out of view. The camera is 2.3 voxels away, where 17 is normal.
  - Duarte: neither person is on the screen, only the beach and the panel.
  - Sr. Alberto: two huge heads, and the panel covers his face.
  - "Carry on": the back of the player's head fills the screen, or black shapes from a hedge cover it.
- **Expected:** both people are visible from a normal distance, or the camera tilts up or swings to a free side.
- **How often:** Azenha with real clicks on the map 3 of 3. In a camera simulation, 16 of 92 standing places around the nine people brought the camera closer than 9 voxels: Dona Amélia 3, Inês 4, Duarte 1, Sr. Manuel 3, Dona Rosa 2, Sr. Alberto 3. "Carry on" came closer than 6 voxels at 28 of 500 random places. The simulation starts from one camera angle per place, so in play it can differ: at two of six places that I then photographed, the camera found a free side.
- **Pictures:** `map-azenha.png`, `talk-duarte.png`, `talk-ines.png`, `talk-amelia.png`, `talk-alberto.png`, `talk-alberto2.png`, `carry-on-stop.png`, `carry-on-hedge.png`
- **Cause:** `site/js/cam.js:35-36`, checked in part: the distance to the first wall is used with no lower limit, down to 0.5. The search for a free view only tilts up and never turns. The arrival point for Azenha is in `GO`, `site/js/main.js:26`, very close to Dona Rosa.
- **Seen myself:** yes.

### O2. A ditch at the tram stop blocks the way to the platform

- **Type:** bug. **Owner:** game-developer. **Severity:** high, because the mission ends here.
- **Where:** x 469 to 476, z 355 to 357, between the rails and the pavement where Sr. Alberto stands.
- **Steps:** stand on the rails at (472.5, 86, 350.5) and walk south, towards the pavement.
- **What happened:** the player drops from 86 to 84 and stops at (472.5, 84, 357.2) against the edge of the pavement (86). Only a jump or a way around helps. The ditch is up to 4 voxels deep, and seen close by it is a hole with a smooth wall inside.
- **Expected:** level ground, or a step of one voxel, between the rails and the platform.
- **How often:** blocked on 4 of 17 straight lines across the stop, x 470 to 473, walking and running alike. With a real key held for 2.5 seconds, 1 of 1.
- **Pictures:** `ditch.png`, `ditch-close.png`
- **Cause:** the ground there is lower than both the road and the pavement: 82 to 85 between 86 and 86. Which part of the generator leaves it was not looked up.
- **Seen myself:** yes.

### O3. Phone sideways: Sr. Alberto's words leave the screen

- **Type:** bug. **Owner:** game-developer. **Severity:** high, because the player has to read him to buy the ticket.
- **Where:** 667 x 375, 740 x 360 and 844 x 390, in the talk with six answers.
- **Steps:** hold the phone sideways, go to (474, 86, 361), tap "Talk to Sr. Alberto".
- **What happened:** the bubble lies over the tile counter and the goal. At 740 x 360 its top is cut off. With the update bar open, the bubble is out of sight and the panel covers the top buttons.
- **Expected:** the bubble sits under the top bar, next to the panel.
- **How often:** 3 of 3 sizes, for his question and for his reply to a wrong answer. With the update bar, 1 of 1 at 740 x 360, where I made the bar visible by script. The `sideways` step misses it, because it talks to Dona Rosa, who has four answers.
- **Pictures:** `sideways-alberto-740.png`, `news740.png`
- **Cause:** `site/js/main.js:102`, checked: `foot` is the top of the panel and limits how low the bubble may go. That is right when the panel is below the people, but sideways it is beside them.
- **Seen myself:** yes.

## Medium

### O4. The player ended up inside solid rock and could not move

- **Type:** bug. **Owner:** game-developer. **Severity:** medium: it blocks the player, but it is rare.
- **Where:** (134.2, 29, 305.8), at the foot of the headland "Ponta", on the sea side.
- **Steps:** none that repeat it. It happened in 150 seconds of random keys: walking, running, jumping, T, F, Z, 1, 2 and now and then a jump to a place on the map.
- **What happened:** the position is inside the rock. Placed there again, the player does not move with W, A, S, D or the jump key, also after a reload and "Carry on".
- **Expected:** the player never enters solid ground, or is moved to the nearest free spot.
- **How often:** 1 of 1 random run in the browser, 0 of 14,711 simulated runs of up to 60 seconds that started around the headland. Being stuck once inside: always.
- **Picture:** `in-rock.png`: the player placed there again, not the moment it happened.
- **Cause:** unknown. The simulation had no map jumps, close view, people or uneven frame times, so one of those may play a part. A safety net could go into `update()` in `site/js/player.js`: `hit()` at the player's own position is already enough to notice it. The position is saved, so a reload does not help (1 of 1). Picking a place on the map frees the player (1 of 1), but nothing on the screen says so.
- **Seen myself:** yes, in the numbers of the run.

### O5. Inês sends the player to a tile that is not there

- **Type:** text. **Owner:** game-developer. **Severity:** medium.
- **Where:** the chapel square.
- **Steps:** listen to Inês at (374, 116, 165): "Há um azulejo atrás da capela." Then look behind the chapel.
- **What happened:** nothing is behind it. The chapel spans x 380 to 396 and z 130 to 170, with its door to the south. The two tiles nearby are in front of it at (398, 178) and inside the bandstand at (368, 149).
- **Expected:** the hint fits the place, for example "no coreto" or "em frente à capela", or a tile moves behind the chapel.
- **How often:** always, the places are fixed.
- **Picture:** `chapel-top.png`: north is up, the tile is the yellow line at the lower right.
- **Cause:** `site/js/words.js:14` and `TILES` in `site/js/world.js:83`, checked.
- **Seen myself:** yes.

### O6. Meeting Sr. Alberto first skips the mission and shows a wrong goal

- **Type:** gameplay. **Owner:** game-developer. **Severity:** medium.
- **Where:** the tram stop, at the very start of the story.
- **Steps:** start a new game, go to the stop (the map takes you to "Escola"), talk to Sr. Alberto, then choose "Goodbye". Or choose answer 2.
- **What happened:**
  - After "Goodbye" the goal reads "Find the tram stop, next to the school." while the player stands at it. The steps about "elétrico" and "escola" are skipped for good, and the goal gives their answers away.
  - Answer 2 sells the ticket at once, with no words learned. Wrong answers cost nothing, so three tries are always enough.
- **Expected:** a goal that fits, such as asking for a ticket, and the earlier steps still open. Whether the shortcut itself is wanted is a question for the user: the end sheet has a line for players who learned no word.
- **How often:** 1 of 1 for the goal and 1 of 1 for the ticket. By the code it happens every time.
- **Picture:** `goal-at-stop.png`
- **Cause:** `site/js/story.js:37-38`, checked: `talk` lifts the step to 4 and then 5, `close` sets it back to 4.
- **Seen myself:** yes.

### O7. A reload during the tram ride loses the ending

- **Type:** bug. **Owner:** game-developer. **Severity:** medium.
- **Where:** the 13 seconds between "Get on the tram" and the end sheet.
- **Steps:** get on the tram, reload after three seconds, press "Carry on".
- **What happened:** the player stands at the stop again with no goal, no end sheet and no way to board. Sr. Alberto only offers words.
- **Expected:** the end sheet appears, or the player still has the ticket and can board again.
- **How often:** 1 of 1.
- **Picture:** `ride-reload.png`
- **Cause:** `site/js/story.js:74`, checked: step 7 is saved when the player boards, but the sheet only comes at the end of the ride (`site/js/main.js:107`).
- **Seen myself:** yes.

### O8. English captions and one goal give people's lines away

- **Type:** text. **Owner:** game-developer. **Severity:** medium, it breaks the "No translations" rule in `CLAUDE.md`.
- **Where:** the captions under the place names, the time of day message, and the goal at the top.
- **What happened:**
  - "Vines planted straight into the sand" appears above Sr. Manuel, whose line is "Estas vinhas crescem na areia."
  - "The water mill that names the village" explains "Esta é a azenha."
  - "The blue-edged chapel and its bandstand" explains "capela" and "coreto".
  - "The tidal pool under the cliff" explains "piscina".
  - The time button shows "Tarde / Afternoon" and "Noite / Night" in large letters, so it explains half of "boa tarde".
  - The goal "Find the tram stop, next to the school." retells "A paragem é ao pé da escola." The word "paragem" may still be unknown then.
- **Expected:** captions that do not translate, as was already done for "Escola", and a goal that does not retell the line.
- **How often:** always.
- **Pictures:** `vinhas-caption.png`, `time-message.png`
- **Cause:** `site/js/world.js:69-81`, `DAY` in `site/js/main.js:23`, `goal()` in `site/js/story.js:27`, checked.
- **Seen myself:** yes.

### O9. People say "Boa tarde!" in the morning and at night

- **Type:** text. **Owner:** game-developer. **Severity:** medium, the game itself teaches "From lunch until it gets dark."
- **Where:** Sr. Alberto, Dona Rosa, Sr. Tomás, and Dona Rosa in the opening film.
- **Steps:** press T until it is morning or night, then talk to Sr. Alberto.
- **What happened:** "Boa tarde! Para onde vai?" at both times.
- **Expected:** "Bom dia" in the morning and "Boa noite" at night, or a greeting that always fits. Sr. Tomás' "Que sol!" does not fit the night either.
- **How often:** Sr. Alberto 2 of 2, once in the morning and once at night. Dona Rosa and Sr. Tomás 1 of 1 each at night. The film was not checked at night, but it uses the same fixed line.
- **Pictures:** `morning-alberto.png`, `night-alberto.png`, `night-rosa.png`, `night-tomas.png`
- **Cause:** `site/js/words.js:17`, `:19`, `:25` and `:28`, checked: the lines are fixed.
- **Seen myself:** yes, except the film (code only).

### O10. The mission cannot be played with a gamepad alone

- **Type:** gameplay. **Owner:** game-developer. **Severity:** medium.
- **Where:** everywhere someone can be talked to.
- **Steps:** connect a gamepad, stand next to Dona Rosa, press every button.
- **What happened:** none of the 17 buttons opens the conversation, so a player cannot talk, choose an answer or board the tram. The help sheet lists walking, looking, jumping and running only.
- **Expected:** one button to talk and board, and a way to choose an answer.
- **How often:** 1 of 1 pass over all 17 buttons, with a simulated gamepad.
- **Cause:** `site/js/input.js:35`, checked: only buttons 0, 1, 7 and 10 are read.
- **Seen myself:** yes, simulated.

### O11. The cliffs outside the map are flat walls next to the detailed rock

- **Type:** visual. **Owner:** art-director. **Severity:** medium.
- **Where:** the coast north of z 0 and south of z 640. Seen from the sea, and from (70, 30, 60) looking north.
- **What happened:** the fine, layered rock stops in a straight line. Beside it stands a smooth wall of large flat rectangles. Farther away the cliffs look like a fence of vertical stripes, and in the north a piece of land hangs over a dark gap.
- **Expected:** rougher rock that carries on the layers of the village cliff. q.md item 3 only lists the plain country houses as left, not these cliffs.
- **How often:** always.
- **Pictures:** `north-cliff.png`, `swim-cliff.png`
- **Cause:** guess: `site/js/land.js` builds everything outside the map from much larger blocks.
- **Seen myself:** yes. I did not compare it with the photos in `refs`.

### O12. A dark hole in the slope next to the player on the beach

- **Type:** visual. **Owner:** art-director. **Severity:** medium.
- **Where:** (230.5, 19, 496.5), where the map puts you for "Praia".
- **Steps:** open the map, pick "Praia", stand still.
- **What happened:** the slope in front of the player turns see-through and shows a black and grey smear, the inside of the ground, about as large as the parasols.
- **Expected:** a clean cut, or no hole where there is only solid ground behind it.
- **How often:** every visit: 2 of 2 on desktop, 2 of 2 in the phone mode, at all four times of day.
- **Picture:** `praia-hole.png`
- **Cause:** guess: `seeThrough` in `site/js/shaders.js:177` and its use in `site/js/march.js:63-72` thin out ground as well as houses. A fix is probably in the code.
- **Seen myself:** yes.

### O13. Phone sideways: the "Talk to" button covers both people

- **Type:** gameplay. **Owner:** game-developer. **Severity:** medium.
- **Where:** 667 x 375, 740 x 360, 844 x 390, next to a person.
- **Steps:** walk up to Sr. Alberto with the phone held sideways.
- **What happened:** the button sits in the middle of the screen, at 184 to 234 px of 360, over the heads or bodies of both people. "Get on the tram" sits in the same place.
- **Expected:** the button is low between the two thumbs, or at the side.
- **How often:** 3 of 3 sizes.
- **Picture:** `sideways-button-740.png`
- **Cause:** `site/style.css:95`, checked: the button is 126 px above the bottom on every touch screen.
- **Seen myself:** yes.

### O14. Phone sideways: the map is too small to use

- **Type:** bug. **Owner:** game-developer. **Severity:** medium.
- **Where:** the map sheet at 667 x 375, 740 x 360 and 844 x 390.
- **What happened:** the map is only 120 x 150 to 144 x 180 px. The labels cover it and run out below it. Three or four of the eleven places, among them "Praia" and "Miradouro", can only be reached by scrolling.
- **Expected:** a map that uses the width, with every place in reach.
- **How often:** 3 of 3 sizes.
- **Picture:** `map740.png`
- **Cause:** `site/style.css:129`, checked: the width comes from the screen height minus 210 px.
- **Seen myself:** yes.

## Low

### O15. Upright phone: the third shot of the film cuts off the player

- **Type:** visual. **Owner:** art-director. **Severity:** low.
- **Where:** 390 x 844, "It had your map, your ticket and all of your Portuguese."
- **What happened:** the player is cut off at the right edge, and the raised arm and the hat hide the face.
- **Expected:** both people are inside the picture and the worried face can be seen.
- **How often:** 2 of 2.
- **Picture:** `film3-390.png`
- **Cause:** `site/js/film.js:10` and `:19`, guess: upright screens only get a wider lens, not another position.
- **Seen myself:** yes.

### O16. "O elétrico já vem!" while the tram is already there

- **Type:** text. **Owner:** game-developer. **Severity:** low.
- **Where:** the stop, after buying the ticket.
- **Steps:** buy the ticket, wait for the tram, stand near Sr. Alberto.
- **What happened:** he still says that the tram is coming, while the goal says "The tram is here. Get on!"
- **Expected:** a line that fits, for example that it has arrived.
- **How often:** every time I had just bought the ticket: once in each of two mission runs, and on all seven phone sizes.
- **Picture:** `tram-here-line.png`
- **Cause:** `site/js/words.js:29`. His last line stays until the next one, guess.
- **Seen myself:** yes.

### O17. The beach ends in a straight cut at the edge of the map

- **Type:** visual. **Owner:** art-director. **Severity:** low.
- **Where:** the beach at z 634, around (120, 13, 634).
- **What happened:** sand and seaweed stop in a straight line with open water behind, and the player stops there against an invisible wall. The same invisible wall is in the sea at x 6 and z 6.
- **Expected:** the beach runs out under the cliff or into the water, and something visible marks the end, like the garden walls on land do.
- **How often:** 1 of 1 at each of the three edges.
- **Picture:** `beach-end.png`
- **Cause:** the limit is in `cell()` in `site/js/player.js`, checked.
- **Seen myself:** yes.

### O18. The tile card covers the name of the place

- **Type:** bug. **Owner:** game-developer. **Severity:** low.
- **Where:** the tile at (230, 456), at the tidal pool.
- **Steps:** walk to that tile from the beach.
- **What happened:** the place name appears behind the card "Tile 1 of 12", so only "Pi" and "al" can be read, for at least two seconds.
- **Expected:** one after the other, or one below the other.
- **How often:** 1 of 1 with real walking.
- **Picture:** `found-over-place.png`
- **Cause:** `site/js/ui.js:16-17`, checked: the card hides a name that is already showing, but not one that comes afterwards.
- **Seen myself:** yes.

### O19. B and M open the notebook and the map but do not close them

- **Type:** gameplay. **Owner:** game-developer. **Severity:** low.
- **Steps:** press B twice, or M twice.
- **What happened:** the sheet stays open. Only Esc, the X or a click beside it closes it.
- **Expected:** the same key closes it again.
- **How often:** 1 of 1 for each key.
- **Cause:** `site/js/main.js:94`, checked: all keys except Esc are ignored while a sheet is open.
- **Seen myself:** yes.

### O20. A mast in front of the close camera shows as black shapes

- **Type:** visual. **Owner:** art-director. **Severity:** low.
- **Where:** on the rails at (480, 86, 352), next to Sr. Alberto.
- **What happened:** large black shapes cover the lower and right part of the picture.
- **Expected:** the mast fades out, or the camera keeps clear of it.
- **How often:** 1 of 1.
- **Picture:** `mast-near-camera.png`
- **Cause:** guess: the shape is a tram mast, and the camera does not take models into account.
- **Seen myself:** yes, the cause is not confirmed.

### O21. Phone sideways: the title runs into the character's hat

- **Type:** visual. **Owner:** art-director. **Severity:** low.
- **Where:** the title screen at 740 x 360.
- **What happened:** the last letter of "Colares" lies on the hat and face of the traveller in the sky.
- **Expected:** some space between the two, as at 1280 x 720.
- **How often:** 1 of 1.
- **Picture:** `title740.png`
- **Cause:** `site/style.css:168` and `POSTER` in `site/js/main.js`, guess.
- **Seen myself:** yes.

### O22. Small overlaps on upright phones

- **Type:** bug. **Owner:** game-developer. **Severity:** low.
- **What happened:**
  - The "Talk to" button overlaps the ring of the walking stick by 16 px in height, and by 74 px in width at 320, 54 at 360, 39 at 390 and 19 at 430.
  - On the map at 320 x 640, "Vinhas de Colares" sticks out of the card. The red arrow covers the name of the place where the player is.
  - "Back to walking" breaks into two lines at 320 x 640, and the right column of the help sheet is very narrow.
- **Expected:** nothing overlaps, and the button text stays on one line.
- **How often:** every time at those sizes.
- **Pictures:** `map320.png`, `upright-button.png`, `help320.png`
- **Cause:** `site/style.css:95`, `:116` and `:118`, checked for the button.
- **Seen myself:** yes.

### O23. After the ending the player stands under the school roof

- **Type:** visual. **Owner:** art-director. **Severity:** low.
- **Where:** (469.5, 86, 358.5), after "Stay a little longer in Azenhas do Mar".
- **What happened:** the walk goes on with the camera above the porch, looking through a grainy hole in the roof.
- **Expected:** a clear first view, for example on the open pavement.
- **How often:** 1 of 1 picture looked at.
- **Picture:** `after-end.png`
- **Cause:** `site/js/main.js:107`, checked: the place is set there.
- **Seen myself:** yes.

### O24. "Por favor" and "obrigado" are taught, but nobody says them

- **Type:** text. **Owner:** game-developer. **Severity:** low.
- **Where:** Dona Rosa teaches "por favor", Leonor teaches "obrigado".
- **What happened:** both words only appear in the player's own answers to Sr. Alberto. The rule in `CLAUDE.md` asks for words that somebody else says. "Paragem" is only taught by Sr. Alberto, who stands at the stop, so it comes too late to help find it.
- **Expected:** somebody uses the two words, and "paragem" can be learned earlier.
- **How often:** always, it is in the texts.
- **Cause:** `site/js/words.js`, checked.
- **Seen myself:** in the code only.

### O25. "Start the story again" erases the words with one press

- **Type:** gameplay. **Owner:** game-developer. **Severity:** low.
- **Steps:** open the notebook, press "Start the story again".
- **What happened:** the story and all learned words are gone at once, with no question first. Tiles and time of day stay. "Scatter the tiles again" works the same way.
- **Expected:** one question before something is erased.
- **How often:** 2 of 2 for the story. The tile button only in the code.
- **Cause:** `book()` in `site/js/story.js:54` and `restart()` in `:15`, checked.
- **Seen myself:** the story yes, the tiles in the code only.

### O26. The post of the stop sign stands in front of the player

- **Type:** visual. **Owner:** art-director. **Severity:** low.
- **Where:** the talk with Sr. Alberto, 1280 x 720 and 740 x 360.
- **What happened:** a dark post of the PARAGEM sign runs through or right beside the player in the most important conversation.
- **Expected:** both people stand free of the post.
- **How often:** in the mission run and at 740 x 360. It depends on where the player stands.
- **Pictures:** `sign-post.png`, `news740.png`
- **Cause:** guess: the place of the sign next to Sr. Alberto, `site/js/tram.js:89`.
- **Seen myself:** yes.

### O27. Two kinds of plants are hard to recognise

- **Type:** visual. **Owner:** art-director. **Severity:** low, partly a matter of taste.
- **Where:** the agaves on the slopes, and the green posts at Vinhas de Colares.
- **What happened:** the agaves look like loose turquoise bars lying on the ground. The posts in the vineyard look like cactus rather than vines.
- **Expected:** plants that read as agave and as the low vines of Colares. Please compare with photos, I did not.
- **How often:** always.
- **Pictures:** `agave.png`, `vines.png`
- **Seen myself:** yes.

### O28. Two test steps no longer show what they should

- **Type:** bug. **Owner:** game-developer. **Severity:** low, only the test tools.
- **What happened:** the `cats` step never skips the opening film, so its pictures show the film instead of the cats. In the `views` step, the `country` camera is inside a tree.
- **Expected:** pictures of the cats and of the country.
- **How often:** 1 of 1 each.
- **Pictures:** `tools/out/cats`, `country-view.png`
- **Cause:** `tools/steps/cats.mjs`, checked: it presses Start and waits five seconds, but the film takes about 13. `V.country` in `tools/steps/views.mjs`.
- **Seen myself:** yes.

## What worked well

- **The mission:** the scripted run from the title to the tram worked here and on the live page, with a wrong answer in between. People can be met in another order.
- **Saved progress:** place, words, tile count, time of day and the sound setting were the same after a reload. A reload with the ticket keeps the ticket, and the tram comes and waits.
- **Restart from the notebook** clears the words, plays the film again and starts at the promenade.
- **Tiles and words:** all twelve tiles can be reached and collected, and the panel completes. All nine people teach their words, and learned words show their meaning in later lines.
- **Getting around:** from all 285,322 places that the flood fill reached there is a way back. The one stuck player above was inside the rock, where the flood fill does not go. Every start in the pools that `water.mjs` tried has a way out, and nobody could be walked into.
- **The tram** stops for a player on the rails.
- **Interruptions:** the map, the postcard view, hiding the buttons and walking away all end a conversation cleanly.
- **The update bar:** 8 of 8 checks of the `update` step passed.
- **The Portuguese** reads as European Portuguese. Strangers are formal and Leonor says "Corre comigo".
- **The look:** the village holds up at all four times of day, and night with its lit windows is especially good. No flicker with a still camera in six places, afternoon and night: only smoke, gulls, boats and people changed.
- **Speed:** 9.9 to 12.2 ms of graphics time per frame at 2560 x 1440 in all eleven spots of the `speed` step, with a budget of 16.7. It ran before the other testers started.
- **Errors:** none on the page or from the graphics chip in any run, including 150 seconds of random keys.

## Not tested

- **Real phones, Safari, Firefox and other computers:** only Chrome on one Mac was available. Speed on a phone is unknown.
- **A real gamepad:** simulated only.
- **Sound:** the browser was muted, so nobody listened to music or effects.
- **The whole mission on foot:** the scripts moved the player between people, so I did not judge how easy it is to find them for the first time.
- **The look against the photos in `refs`:** not compared.
- **Mouse lock (L) and the pinch gesture:** not tried.
- **Phones and movement in more depth:** handed to two other testers. What I had already found is listed above.

## Phones (second tester)

Pictures are in `tools/out/tester-phone`.

Tested at commit 6b2e2f4 in a hidden Chrome that imitates a phone. Not on a real phone, and not in Safari. Everything below was seen in the test unless it says "suspected".

### P1. No button works while the walking thumb is on the screen
- **Type / owner / severity:** bug, `game-developer`, high
- **Where:** 390x844, touch. The cause does not depend on the size.
- **Steps:** walk up to someone, keep the left thumb on the stick, tap "Talk to ..." with the other thumb. Same with the map button.
- **Happened:** nothing. The button gets `pointerdown` and `pointerup`, but the browser sends no `click` for a second finger.
- **Expected:** the conversation or the map opens.
- **How often:** Talk 3 of 3 and Map 2 of 2 with the left thumb resting. With one finger both worked (2 of 2 and 1 of 1). Jump works with the second thumb.
- **Picture:** none, nothing changes on the screen.
- **Cause:** the buttons use `onclick` (`site/js/story.js:12`, `site/js/main.js:95`). Jump listens to `pointerdown` as well (`site/js/input.js:26`).
- **Watch out when fixing:** `talk` does not let go of the stick. When a script opened the conversation with the thumb still pushing (1 try), the player walked on and it closed within 2 seconds. Call `input.clear()` there, as the sheets do (`site/js/main.js:92`).

### P2. Huge blocks fill the lower quarter of the screen in the close view
- **Type / owner / severity:** visual, `game-developer`, high (it happens in the first seconds of play)
- **Where:** 390x844 upright, on the esplanade by the thatched parasols. Something similar once at 320x568, a plain grey slab (visible in `P5-tile-card-forced-320x568.png`).
- **Steps:** Start with the film already seen, wait 5 seconds, run straight ahead for 0.9 seconds, let go.
- **Happened:** below a hard horizontal line at about three quarters of the height there are only blocks the size of a hand. The parasol ahead also turns into large cubes. It stayed for the 1.5 seconds watched when the opening flight was cut short. After the normal flight it was gone half a second later, when the camera pulled back.
- **Expected:** a parasol near the camera becomes see-through, as it does while running.
- **How often:** 3 of 3 runs at 390x844, one of them with the normal opening flight.
- **Pictures:** `P2-blocks-390x844.png`, `P2-blocks-after-flight-390x844.png`
- **Cause:** not found. Suspected: the see-through rule or the coarse level of detail when the camera stands inside a parasol (camera at 255, 34.5, 432, player at 238.7, 25, 422.9).

### P3. The map is too small to use on a phone held sideways
- **Type / owner / severity:** bug, `game-developer`, high
- **Where:** every sideways size looked at: 568x320, 667x375, 844x390. Upright is fine.
- **Steps:** hold the phone sideways, open the map.
- **Happened:** the map is 144x180 px at 844x390 and about 88 px wide at 568x320. The place names cover most of it, hide the tile circles and run past its edges. The lower places are only reachable by scrolling.
- **Expected:** a map that fills the sheet, with names that can be told apart.
- **How often:** always
- **Pictures:** `P3-map-568x320.png`, `P3-map-844x390.png`
- **Cause:** `site/style.css:129`, the width is `(100vh - 210px) * .8`, which leaves almost nothing on a low screen.

### P4. The speech bubble covers the goal line and the tile counter on a small phone held sideways
- **Type / owner / severity:** bug, `game-developer`, medium
- **Where:** 568x320. At 667x375 the one conversation tried was fine.
- **Steps:** talk to someone.
- **Happened:** the bubble lies over the goal line and part of the counter. The goal line wraps to three lines there, which makes it worse.
- **Expected:** the bubble stays below the top bar.
- **How often:** 4 of 4 people (0, 1, 2 and 5), and also with a taught word.
- **Pictures:** `P4-bubble-568x320.png`, `P4-bubble-line-568x320.png`
- **Cause:** not traced. Suspected: the camera makes room for the bubble on upright phones only.

### P5. The "Tile 1 of 12" card covers the goal line on upright phones
- **Type / owner / severity:** visual, `game-developer`, low
- **Where:** 390x844 in play. Measured with the card switched on by hand: 8 px over the line at 360, 390 and 430 wide, 20 px at 320x568, where it hides the end of the second line.
- **Steps:** pick up a tile.
- **Expected:** the card starts below the goal line.
- **How often:** seen once in play, same position at every upright size measured.
- **Pictures:** `P5-tile-card-390x844.png`, `P5-tile-card-forced-320x568.png` (forced, so its panel is empty)
- **Cause:** `site/style.css:60`, `top: 72px`. Place names already move down on phones (`site/style.css:157`), the card does not.

### P6. The ring of the stick stays gold after running
- **Type / owner / severity:** visual, `game-developer`, low
- **Where:** 390x844
- **Steps:** run, then lift the thumb.
- **Happened:** the resting ring keeps its gold "running" border until the next walk.
- **Expected:** back to white.
- **How often:** 3 of 3
- **Picture:** `P2-blocks-390x844.png`, lower left
- **Cause:** `show()` in `site/js/input.js` returns before it removes the class `run`.

### P7. The button in the middle overlaps the stick on small upright phones
- **Type / owner / severity:** gameplay, `game-developer`, low
- **Where:** 320x568. "Look closer" covers the upper right of the resting ring by about 48x16 px, "Talk to Sr. Joaquim" by about 78x16 px.
- **Steps:** stand near a cat or a person.
- **Expected:** the area of the left thumb stays free. A thumb that lands there should hit the button instead of the stick (suspected, not tried).
- **How often:** seen with both buttons
- **Pictures:** `P7-look-closer-320x568.png`, `P7-talk-button-320x568.png`
- **Cause:** `site/style.css:95`, the button sits 126 px from the bottom and the ring reaches 142 px.

### Worked well
- Title, top bar, help, tile panel and empty notebook: no button off the screen and no cut button text, at 320x568, 568x320, 360x640 and 667x375. The top bar also at 375x667, 390x844, 430x932, 844x390 and 932x430.
- Film: the first and the longest caption stay clear of Skip (320x568, 360x640, 568x320). It goes on after turning the phone, and a real tap on Skip works.
- Real touch: walking, running, looking with the second thumb while walking, jumping with the second thumb, pinching.
- Turning the phone with the thumb still pushing (1 try): the player goes on walking and stops when the thumb lifts. Opening the notebook (by script) stops the player. The notebook also fits after turning to 844x390.
- Conversations at 320x568, 360x640, 375x667, 390x844 and 667x375: all answers visible without scrolling, 38 to 44 px high, bubble below the goal line.
- The update bar closes with a real tap on its X at 390x844, and pushes the controls down without covering them at 320x568.

### Not tested
- A real phone, Safari on an iPhone, notches and the browser's own bars.
- The restart question, a notebook full of words, the tram and the ending on a phone.
- Conversations at 844x390, 932x430 and 430x932 in this round.
- Pictures not judged closely: the update bar at 568x320 and a conversation after turning the phone.
- Speed, as agreed.

## Movement and world (third tester)

Pictures are in `tools/out/tester-world`.

Commit 6b2e2f4, Chromium headless and muted, 1280 x 720, keyboard. Angles are where the player stands around the person: 0 is south, 90 is east.

### W1. The talk camera jams against walls and gives a giant face, or loses both people
- Type: bug. Owner: game-developer. Severity: high (every first talk uses this camera).
- Where: general, not only the tram stop. Seen in the game at Dona Rosa (player at 259, 46, 370), at the map's arrival point for Azenha (259, 46, 373), at Inês (378, 116, 169) and at Duarte (229.6, 18, 487.6). Sr. Manuel and Sr. Alberto show the same in the calculation. Sr. Joaquim is fine from every side.
- Steps: open the map, travel to Azenha, and wait 5 seconds. Dona Rosa stands right at the arrival point.
- Happened: her face fills up to half of the screen and the player is out of the picture. The camera is 0.7 to 3 voxels away instead of 17. At Duarte the picture shows an empty beach while "Talk to Duarte" is on the screen: neither person is in it.
- Expected: both people in view, as with Sr. Joaquim.
- How often: map trip to Azenha 1 of 1, put at the same arrival point 2 of 2, Dona Rosa from the north 1 of 1, Duarte 1 of 2 (depends on where the camera was before). Calculated without a browser for the 6 people who stand still, 112 places 5 voxels around them, camera coming from either side: 35 of 224 cases closer than 7 voxels.
- Pictures: w1-map-trip.png, w1-rosa.png, w1-azenha-arrival.png, w1-ines.png, w1-duarte.png.
- Cause (checked by calculation): `site/js/cam.js:27` picks the side of the conversation that is nearest to the current view, `[a + 1.12, a - 1.12]`, and never checks whether that side is free. In 29 of the 35 bad cases the other side is free (camera more than 12 away). The other 6, mostly at Dona Rosa and Inês, need more, for example a steeper view or a smallest distance.
- Seen myself. The case at the tram stop was known already.

### W2. The close camera after "Carry on" can hide the player completely in narrow places
- Type: bug. Owner: game-developer. Severity: medium (lasts at least 4.5 seconds, but it is the first thing a returning player sees).
- Where: sea stairs (310, 34, 410, looking 45 degrees), middle lane (230, 64, 349, looking 0), beach stairs (272, 25, 450, looking 225).
- Steps: stand there, reload the page, press "Carry on". Sea stairs and middle lane were tested with a real save and reload, the beach stairs only with `colares.g.cam.close(6)`.
- Happened: only rock on the screen at the sea stairs. In the middle lane and on the beach stairs a view with no player in it.
- Expected: the player in view, or the far view straight away when there is no room.
- How often: 2 of 2 places after a reload, and 3 of 3 with `cam.close(6)`. Calculated along all lanes in 8 directions, camera closer than 4 voxels: beach stairs 44 of 72, sea stairs 27 of 88, middle lane 56 of 184, ledge stairs 11 of 56, east stairs 8 of 112, mill stairs 5 of 56, upper stairs 4 of 160, deck stairs 3 of 56, plateau street 1 of 448, school path 1 of 32. Coast path, lookout path, north loop, north road, hill road, main road, valley road, west lane and terrace lane: 0.
- Pictures: w2-sea-stairs-reload.png, w2-middle-lane-reload.png, w2-beach-stairs.png.
- Cause: `site/js/cam.js`, the block "Close by: tilt up until the view is free" in `follow`. It tilts by at most 0.68 and has no fallback when nothing is free. The fallback is my suggestion, the limit is in the code.
- Seen myself.

### W3. Swimmers go straight through the rowing boats
- Type: bug. Owner: game-developer. Severity: low.
- Where: the blue boat at (34, 402) and the red one at (6, 330), out at sea.
- Steps: swim from (34, 416) to the north with W.
- Happened: the player passes through the hull. Halfway the hat sticks out of the boat and an arm out of its side.
- Expected: the boat stops the swimmer, like the boats on land.
- How often: 1 of 1 through the blue boat, and 1 of 1 inside the red one at the western edge.
- Pictures: w3-boat.png, w3-boat-red.png.
- Cause: `site/js/actors.js:39` and `:120` draw the boats as moving models, and nothing gives them collision. `stampProps` in `site/js/player.js` only covers the boats among the props.
- Seen myself.

### What worked well
- No traps: a calculation over all 551,068 places the player can get to by walking, jumping, dropping and swimming found none without a way back to the start. It covers roofs, cliffs and sea, and counts jumps up to 4 voxels. It treats people, cats and the tram as absent.
- All 12 tiles can be reached on foot and left again (same calculation, not collected one by one in the game).
- `tools/water.mjs`: a way out from every one of the 300 starting places in the five pools, and nobody stuck on the 156 ledge places.
- Edges of the world: walked against the north, east, south and west edge with W. The player stops about 6 voxels before the end. In the north and east there is a wall with a hedge (w4-east-edge.png). At the western edge there is only open sea. I did not look at the picture of the south edge.
- Tram: a player who stands on the rails stops it, with a gap (ok-tram-stops.png, 1 of 1). Calculated for places every 6 steps along the rails, arriving and leaving: never inside the tram. Running and jumping into the standing tram from 40 places around it (calculated): stopped at its sides and ends.
- No graphics errors, and no page errors apart from one that my own wrong test call caused.

### Not tested
- The whole walk from the start to the school with real keys. The player was put in each place.
- Collecting tiles in the game, cats, houses and props one by one, and people in narrow lanes.
- The camera under water, and the camera while walking through lanes in the far view.
- Phones, gamepad, other times of day and the live page.

## Second round, commit fbc7ba9 (A1 to A13)

Pictures are in `tools/out/acceptance`.

- **Date:** 2026-12-23
- **Commit tested:** fbc7ba9
- **Verdict of this round:** not satisfied. A1 is high, A2 to A4 and A13 are medium.
- **How:** hidden, muted Chrome on one Mac, real key, touch and simulated gamepad events, plus calculations with the game's own movement code. All phones were emulated. The machine was busy, so speed was not judged.
- **Coordinates:** x, y, z in voxels. North is towards smaller z.
- **Causes:** "checked" means I read the code and it explains what I saw. "Guess" means I did not confirm it.

### High

#### A1. The tram never arrives when the player waits by the tracks, as the goal says

- **Type:** gameplay. **Owner:** game-developer.
- **Where:** the school stop, for example (479, 87, 353.9) or (476.3, 87, 354.7), where the walk along the road ends.
- **Steps:** buy the ticket coming from the road. The goal says "Wait next to Sr. Alberto, by the tracks." Close the talk and stand still.
- **What happened:** the tram comes into view, stops about 17 voxels away and stays there. No "Climb aboard" appears, he keeps saying "O elétrico já vem!", and nothing explains it.
- **Expected:** the tram always arrives while the player waits where the goal sends them, or the game tells or moves them clearly.
- **How often:** desktop, 1 of 1 at the first place, from about second 24 to second 71 of game time, when I stopped. A step to (476.3, 87, 351.7) did not help. In a calculation 42 of 91 standing places within 7.5 voxels of him block it for good, and 2 of 6 natural walks ended on such a place. On a phone (390 x 844) the walk also ended on a blocking place; the tram came after moving to (467, 86, 357.8).
- **Pictures:** `A1-wait60.png`, `A1-wait90.png`, `A1-wait120.png`, `A1-moved.png`
- **Cause:** `update()` in `site/js/tram.js`, checked: it brakes for somebody within SIDE + .9 of the track and never gives up. The goal text is in `goal()` in `site/js/story.js`.
- **Seen myself:** yes.

### Medium

#### A2. The beach stairs end in a rock pocket

- **Type:** bug. **Owner:** game-developer.
- **Where:** from the promenade (272, 25, 450) down to (243.8, 17, 481.3).
- **Steps:** walk down the stairs to the beach.
- **What happened:** they end at a rock wall. Pocket floor 17, tops of the rock 23 to 29, the beach (18) lies on the other side. Six jumps did not help. The player shows only as a few dots behind the rock. Duarte, the nearest person who teaches "elétrico", stands right behind it.
- **Expected:** the stairs reach the sand.
- **How often:** 1 of 1 with real keys. The way back up works, so nobody is trapped. The beach can be reached over the rim of the tidal pool, by jumping over the rocks at the top, or by the map.
- **Pictures:** `A2-beach-stairs-down.png`, `A2-beach-stairs-end.png`
- **Cause:** guess: `beach stairs` in ROADS, `site/js/world.js:62`, against the rocks placed there.
- **Seen myself:** yes. Whether `main` has it too was not checked.

#### A3. Several stairs cannot be walked up, only jumped

- **Type:** gameplay. **Owner:** game-developer. Not new: the same numbers on 6b2e2f4 and on `main` (b30014e).
- **Steps:** walk up without jumping. Calculated on 13 parallel lines per lane:
  - east stairs up, the main way from the sea front to the school: 12 of 13 blocked, at x 326 to 329, y 54 to 58, z 359 to 365
  - ledge stairs up: 13 of 13, at (250, 60, 349) and (249, 68, 339)
  - mill stairs up: 12 of 13, at (237, 50, 366), a straight line is stuck even with jumping
  - middle lane: 12 of 13 both ways, a lamp post stands in the lane at (263, 58, 353), also (246, 62, 352) and (320, 57, 359)
  - lookout path back: 12 of 13, agaves on the path, x 282 to 287, z 594 to 606, a jump gets past
  - upper stairs: 6 of 13 both ways. Main road back: 4 of 13, at (404, 79, 334). Sea stairs up: 3 of 13
- **Confirmed with real keys:** stopped at (326.8, 56, 362.8), (250.5, 60, 349.8), (237.9, 50, 366.8) and (262.2, 58, 353.4).
- **Expected:** every stair can be walked in both directions.
- **Pictures:** `A3-*.png`
- **Cause:** `move()` in `site/js/player.js`, checked: walking climbs 1 voxel, and these stairs have steps of 2.
- **Seen myself:** yes.

#### A4. The talk camera sits inside the tram while it stands at the stop

- **Type:** visual. **Owner:** game-developer.
- **Steps:** walk to Sr. Alberto from the porch, about (471, 86, 360.6), while the tram stands there, and talk to him.
- **What happened:** the picture is taken from inside the tram, through its walls and seats, during the most important talk of the mission.
- **Expected:** the camera stays outside the tram.
- **How often:** 1 of 2 talks after a real walk (the one from the other side, (485, 86, 360.8), was clear), and in both other places I pictured. The tram stands there 16 s per round.
- **Pictures:** `A4-walked-there.png`, `A4-side8.png`, `A4-side12.png`, clear: `A4-other-side-clear.png`
- **Cause:** `hit()`, `sees()` and `room()` in `site/js/cam.js`, checked: they know voxels and parasols, not the tram.
- **Seen myself:** yes.

#### A13. The whole village vanishes for a moment after "Carry on"

- **Type:** visual. **Owner:** game-developer. Not new: `main` (b30014e) does it too.
- **Steps:** save at (310, 109, 218), reload, press "Carry on", watch the camera fly in.
- **What happened:** near the end of the flight the camera passes through something solid. All ground and houses disappear, and people, a tile and a wire hang in the air over the sea, with a grey hole where the village was.
- **Expected:** the flight goes around houses, or the village stays visible.
- **How often:** in pictures 4 of 4 at (310, 109, 218) and (313, 109, 220). Measured over the flight at 8 places: the camera was inside something solid at 4, for 0.14 to 0.28 s: the two above, (386, 116, 177) and (398, 121, 60). None at (262, 79, 326), (474, 86, 361), (240, 25, 425), (340, 78, 324).
- **Pictures:** `A13-village-gone.png`, `A13-seconds-later.png`, `A13-same-on-main.png`
- **Cause:** `go()` in `site/js/main.js:76` with `start()` and `apply()` in `site/js/cam.js`, checked: the curve to the player does not test for walls. That the world is not drawn from inside a solid block is a guess.
- **Seen myself:** yes.

### Low

- **A5. Sr. Manuel on upright phones.** From one side two huge faces and the player cut off (1 of 104 camera cases at 390 x 844), from another he is half behind a wall. `A5-manuel-side3.png`, `A5-manuel-side12.png`. Cause: guess, `site/js/cam.js`.
- **A6. "Carry on" beside the hedge at (284.5, 79, 295.5)** is dark, with large blank white shapes. `A6-hedge.png`. Left over from O1.
- **A7. Gap before the "!"** in "Boa tarde !" once the word is learned. `A7-ruby.png`. L3 in a new form.
- **A8. Player out of sight between the houses at (319, 56, 333).** Hidden under the roofs. There is a way out. `A8-gap-night.png`
- **A9. Sixth answer of Sr. Alberto needs scrolling** at 568 x 320, and at 740 x 360 while the update bar shows.
- **A10. After the ending** the red button stands alone in the middle of the top row, and a pillar fills the right of the picture. `A10-after-end.png`. Not compared with `main`.
- **A11. Coast outside the map.** It has layers now, but a straight seam and smooth bands still show beside the detailed rock. `A11-north.png`, `A11-southcoast.png`. Rest of O11, for the art-director.
- **A12. Straight stripes of sand and dark water** in the sea south of the lookout. `A12-miradouro.png`. `main` has them too.

### Checked without a finding

- Greetings fit the time of day (Sr. Alberto at all four times). The tile card stays clear of the goal line at 390 x 844. Buttons work while the left thumb rests on the screen (6 of 6).
- Gamepad mixed with keyboard and mouse, pulling the gamepad out, and a reload in the middle of the mission and with the ticket bought.
- Loading: 5.49 s against 5.37 s on `main`, average of 12 loads each.

## Third round, commit 8519e36 (B1 to B5)

Pictures are in `tools/out/acceptance3`.

- **Date:** 2026-12-24
- **Commit tested:** 8519e36
- **How:** hidden, muted Chrome on one Mac, real key, mouse and touch events and a simulated gamepad, plus calculations with the game's own code. Phones were emulated. Other programs used the graphics chip, so speed was not judged.
- **Coordinates:** x, y, z in voxels. On the line, s is the distance along the track.
- **Causes:** "checked" means I read the code and it explains what I saw. "Guess" means I did not confirm it.
- **Not reported again:** trembling (item 30), detail popping in (item 31).

### Medium

#### B1. On board, the head of the person I talk to dissolves into dots

- **Type:** visual. **Owner:** game-developer.
- **Steps:** walk up to a seated passenger from behind, as everybody does who gets on at the back, and talk.
- **What happened:** the head is a cloud of dots, and the bench and floor are seen through it. With Dona Conceição only the body is left. The picture looks steeply down.
- **Expected:** a clear face during a talk.
- **How often:** 10 of 18 talks on board, in three rides: 2 of the first 5 at 1280x720 (Sr. Nunes, Dona Conceição), 4 of 6 at 390x844 (Dona Conceição, Sr. Nunes, Sr. Armando, Dona Graça), 4 of 7 at 740x360 at night (Marta, Sr. Nunes, Dona Graça, Tiago). Also face to face, not only from behind (Dona Graça). Calculated over all standing places from which a talk can start: the head is visibly dotted in 32 %, mostly gone in 6 %. The nearest places, right beside the bench, are the worst.
- **Pictures:** `B1-nunes.png`, `B1-conceicao.png`, `B1-armando-390.png`, `B1-graca-390.png`, `B1-marta-740-night.png`, `B1-graca-740-night.png`, `B1-tiago-740-night.png`
- **Cause:** `site/js/shaders.js:260`, checked: everything on board fades between 2.9 and 1.5 voxels from the eye, also the partner of a talk. A talk starts from 3.4 voxels on.
- **Seen myself:** yes.

#### B3. Seated, the window sill hides the face of the person outside

- **Type:** visual. **Owner:** game-developer.
- **Steps:** sit down, then talk to somebody beside the track.
- **What happened:** often only hair and eyes show above the sill. Standing, the whole face is clear.
- **Expected:** the face is seen from the seat too.
- **How often:** seen in 5 seated talks outside: Dona Irene (1280x720), Xavier (390x844), Carolina, Dona Alice (less) and Tomé (740x360, night). Tomé is a child: only his hat shows. By calculation the seated line of sight passes the sill with only 0.1 to 0.2 voxel to spare.
- **Pictures:** `B3-irene-1280.png`, `B3-xavier-390.png`, `B3-carolina-740-night.png`, `B3-tome-740-night.png`
- **Cause:** checked by calculation: seated eye height in `site/js/cabin.js` (5.1 minus 0.85) against the sill.
- **Seen myself:** yes.

### Low

#### B2. A passenger I talk to on arrival never gets off

- **Type:** bug. **Owner:** game-developer.
- **Steps:** talk to Dona Conceição ("Vou para o Banzão") while the tram stops at Banzão.
- **What happened:** she stays on her bench as far as Monte Santos and still says "Levo peixe fresco para casa." and "Vou para o Banzão".
- **Expected:** she gets off after the talk, or at the next chance.
- **How often:** 2 of 2 passengers I talked to at their own stop. The second was Marta, who gets off at Praia das Maçãs (`off: 1`, `site/js/words.js:34`): she rode on to Sintra, the last stop, and repeated "Vou à praia. Saio já na próxima!", which contradicts the word "próxima" the player has just learned.
- **Cause:** `update()` in `site/js/riders.js`, checked: whoever is in a talk (`keep`) is skipped at the one moment when passengers get up, and nobody asks again.
- **Seen myself:** yes.

#### B4. On upright phones the answers cover the conductor's face at the ticket check

- **Type:** visual. **Owner:** game-developer.
- **Steps:** board, wait for Sr. Vítor.
- **What happened:** seven answers make a panel about 400 pixels high. At 320 wide he is hidden completely, at 360 nearly, at 390 only his cap shows, at 430 cap and forehead. After the ticket the panel is smaller and the face is seen.
- **Expected:** the face of the first person met on board is seen, as in the village talks.
- **How often:** 4 of 4 upright sizes.
- **Picture:** `B4-ticket-360.png` (the four thin stripes at the top left are the test server's fault, see "Not a finding")
- **Cause:** guess: number of answers offered during the ticket check, `site/js/story.js:47`.
- **Seen myself:** yes.

#### B5. Small things

- 568x320, ticket check: 33 pixels of the answers need scrolling, "I would like to go back to Azenhas do Mar" is cut, and the bubble was cut at the left edge. Seen once, in a scene I set up. `B5-ticket-568.png`
- After a talk on board the view stays tilted down, the player has to raise it by hand.
- From (482, 86, 354.5) the stop sign hides the player in the talk with Sr. Alberto.
- "Carry on" at the chapel (386, 116, 177) ends with a dotted wall over the left half of the screen.
- "How do you say “spring”?" for `fonte` can be read as the season.
- Upper stairs (x 303 to 326, z 228 to 299): passable, but a player with real keys had to step sideways 6 to 8 times each way.

### Not a finding

- The four top buttons shrink to 2 pixels for the first 22 seconds on board on upright phones, but ONLY while the red restart button is shown, which happens only on a local server (`site/js/main.js:90`). With it hidden they are 56 pixels wide (320 and 390 wide). The rule is `site/style.css:166`.

### Open question

- A second finger on "Talk to ..." while the first rests on the stick opened no talk, 0 of 9 at 390x844, one finger alone 9 of 9. `site/js/input.js:26` handles exactly this case, and my emulated release of the second finger may never have reached the page. Please try it on a real phone.

### Rides in real time, from boarding to the last page and back

| Device | Time of day | Real time | Talks outside | Words | Errors |
|---|---|---|---|---|---|
| 1280x720, keys and mouse | afternoon | 745 s | 3 | 14 | 0 |
| 390x844, touch | afternoon | 686 s | 11 | 22 | 0 |
| 740x360, touch | night | 907 s | 11 | 25 | 0 |

The gamepad ride in real time was not run. The machine was loaded, so the real times are longer than on a free one.
