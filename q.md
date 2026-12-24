# Queue of work

What the user has asked for, mostly by voice. New requests go in here as they come.

**For agents:** take the first open item, work out what is meant, and start. Ask if something is unclear and the answer would change what you build. Update the status here when you start and when you finish. Ideas that are not to be built yet live in `IDEAS.md`.

Status: `open`, `working`, `done`. Push finished work to `main` right away, because the user tests on the live page. The repository is public, so keep private details out of it. See "Publishing" in `CLAUDE.md`.

## Working

### 3. Reach the level of the voxel art reference

- **Asked:** "I would like to get to this level of voxel art. The trees have a lot of detail and the houses have a lot of detail, but it still looks voxel."
- **Reference:** `refs/style/voxel-target.png`
- **What it shows:** ragged leaf clusters in two or three greens with specks of blossom, very rough rock, and layered house fronts with cornices, arcades, balustrades, shutters and tiled roofs.
- **Built:** houses now have tiled porch roofs, coloured corners, bands between the floors, round gable windows, climbing plants, washing, roof windows and roof terraces with a vine (`site/js/extras.js`). Rock has cracks, pits, dark hollows and pale edges, in the greyer brown of the photos.
- **Also built:** detailed houses in the country near the village.
- **Left:** the houses further out, garden walls and hedges.

### 4. The tram mission, as the new start of the game

- **Asked:** make the game bigger than finding the tiles, and keep the tiles. The player is a tourist who came to Azenhas do Mar. Their phone died and they need to get back to Lisbon. First, they have to find the old, classic tram that goes from Azenhas do Mar to Sintra.
- **Also asked:** gather pictures of the tram and of the whole trip.
- **Not now:** the Lisbon part (see `IDEAS.md`).
- **Facts:** the line opened in 1904 and reached Azenhas do Mar in 1930. That last stretch closed around 1954 or 1955 (sources differ). The cars were built by J. G. Brill and were yellow in the 1950s, later blue, then red. Today it runs between Sintra and Praia das Maçãs.
- **Answered:** the player also rides the tram to Sintra, see item 28.
- **Question for the user:**
  - The voice note says the tram "goes alongside the bridge". Was that "the beach"?
- **Built:** the whole mission, from being lost to boarding the tram at the school. It ends when the tram leaves.
- **Photos:** the tram in `refs/tram`, the rest of the route (Praia das Maçãs, Ribeira de Sintra and its depot) in `refs/route`.
- **Left:** the answer to the question above, and the ride (item 28).

### 26. Playtest, then work on the findings

- **Asked:** a game tester tries the whole game and keeps all observations in `tester-observations.md`. When that is finished, a game developer works on them, and an art director on those that concern the look. Later: "feel free to spawn 5 more agents to work on this until 20:10" (23 December 2026), then "keep 5 agents working constantly until 20:09" and "push it to 10 agents until 20:09". After that: "orchestrate 2 agents and continue the work on this until the game-tester is satisfied".
- **Tested:** 38 findings from three testers, some of them overlapping.
- **Live:** all fixes for the camera, phones, map, tram stop, texts, story, cliffs, beach, plants, stop sign, film and saves (O1 to O6, O8, O9, O11 to O20, O22, O24 to O28, P1 to P7, W1, W2).
- **Live since the second round:** playing with a gamepad (O10), solid rowing boats (W3), the title on phones held sideways (O21), and L1, L2 and L4.
- **Repaired since:** A1 to A10 and A12 from the second round of the tester, O7 and O23.
- **Left:** A11, a straight seam on the coast outside the map.
- **Publishing:** every iteration goes live. The findings of the tester are the next work list, not a condition ("push on every iteration").
- **Third round:** the repairs hold, and three full rides ran without errors. The tester is not satisfied yet: B1 (the head of the person you talk to on board dissolves into dots) and B3 (seated, the window sill hides people outside).
- **Repaired since:** B1 to B4 and the ride part of B5, live.
- **Next:** a fourth round of the tester.
- **Handovers:** one for each topic in `tools/out/handover`, on the user's machine only.
- **Questions for the user:**
  - Should Sr. Alberto sell the ticket to somebody who has not learned a single word?
  - The player says "obrigado" like a man. Should the first answer end in "por favor" instead?
  - Duarte says the sea has good waves today, Sr. Joaquim says it is calm. Should Duarte say that the waves come tomorrow?

### 28. The whole tram line, from Azenhas do Mar to Sintra

- **Asked:** "Let's make the tram line whole in the game, so it's a part of it, a real tram travel from Azenhas to Sintra and that's it, not Sintra for now. In that part of the game it plays in first person and we can move inside the tram while it moves."
- **Meant:** boarding starts the ride and the chapter ends on arrival. The town of Sintra is not built now.
- **Our own choice:** empty stretches are shortened, so that the ride takes about 6 to 8 minutes.
- **Live:** the whole ride, about 8 minutes: boarding, ticket check, first person, walking in the moving car, all stops, arrival in Sintra and the way back. A reload on the way carries on in the car (O7), and the view after the ending is free (O23).
- **Sound:** plugged in. No person has listened to it yet, it was only checked by numbers.
- **Next:** speed at 2560 x 1440, night, touch, a real-time ride on a phone size, then the game tester.
- **Question for the user:** should the ride end at today's Estefânia stop, as the art director advises?

### 29. People to talk to during the tram ride, in slow motion through the window

- **Asked:** "There will be random people walking around or random people in the tram we can talk to and learn some other words. If we look out of the window and talk to someone outside, the speed of everything slows, and we can chat with this person while the tram moves very slowly. If not, it just keeps going at normal speed. Sort of like a dramatic, slow speed conversation to learn, with some hints that it needs to happen relatively fast. If the tram ends up moving farther away, the conversation ends."
- **Meant:** people on board and along the line, different on each ride, who teach new words. A talk through the window slows the world down, shows that time is short, and ends by itself when the tram is too far away.
- **Live, first version:** 14 people along the line and 6 to 9 on board, different on each ride. A talk through the window lasts about 20 seconds in slow motion, a line in the bubble shows the time that is left, and the talk ends by itself when the tram is too far away.
- **Next:** the same checks as for item 28.

## Open

### 31. Detail along the tram line should appear smoothly

- **Asked:** "Whenever I move, it's loading other parts of the map in a higher quality. This process is good, but when I'm on the tram, I can see it happen. If I look forward, I see very choppy how it's generating the higher quality things. Let's make this a bit smoother, perhaps render a bit further away, but you can find other options as well."
- **Wanted:** looking ahead from the moving tram, nothing visibly jumps from coarse to fine.
- **Options to compare:** fine detail from further away, more of it in the direction of travel, a soft change from coarse to fine instead of a jump, changing small pieces at different moments, and preparing the next stretch earlier.
- **Limit:** 16.7 ms per frame at 2560 x 1440, and phones.
- **State:** live. Nine of ten test cases are calm. **Left:** in one street the shadow of some plants still appears in a single frame, and speed has to be measured on a quiet machine.

### 32. Sintra: from the tram to the train before sunset

- **Asked:** "Time to work on the map of Sintra and the way until the train station. Make all the old town of Sintra, and some side quests on the way to the train station before the sunset, when the train stops. We know the train stops then because someone says it in the tram station of Sintra when we arrive."
- **Meant:** a new chapter on foot after the ride. The time runs from afternoon to sunset, and the player notices it by the light. It ends at the train.
- **Our own choice:** whoever comes too late loses nothing for good and can try again from the arrival, with the words already learned.
- **Plan:** the map and the guide for the look are finished. The tram ends in the old town, as it did until the 1950s, and its rails lead through the town to the train station.
- **State:** merged into the game, open only with `?dev` in the address. Players do not see it yet. It can be played from the tram to the train, with all three favours.
  - Phones, touch and gamepad work in the test, not yet tried on a real phone.
  - Nobody gets stuck: every place that can be reached has a way back (`tools/ways.mjs`).
  - The evenings are brighter, and the shade can be read.
  - Not done: frame times, and comparing the landmarks with the photos.
- **First version:** the whole way with the main landmarks and three side quests: a warm box from the pastry shop to the station, the missing chimney in a painting, and water for a hiker. Shops get invented names.
- **Questions for the user:**
  - Too late for the train: does it leave, and the player tries again from the arrival with their words, or does it wait just before sunset?
  - Is about 12 minutes until the last light right?
  - Does the chapter end when the train leaves?

### 35. Blur the coarse land far away, like a camera

- **Asked:** "The areas farther away that are more squared and low poly must be blurred with camera bokeh, so it looks less present."
- **Meant:** the detailed place around the player stays sharp. The coarse land outside it gets a soft, round camera blur that grows with the distance, in Azenhas do Mar, on the tram ride and in Sintra.
- **Watch:** no halos around sharp things in front, no blur on people or signs, 16.7 ms per frame at 2560 x 1440, and phones.
- **Now:** a first version works. Several agents tune and check it before it goes live.

### 36. People point where they send you

- **Asked:** "When an NPC is giving us directions, they should point in the direction it is. Like a guy in Sintra that says 'to the square and then to the right', that could be an animation of him pointing those two directions."
- **Meant:** whoever gives directions turns and points with an arm to the real place, seen from where they stand. With two parts in a sentence, they point twice, one after the other, in time with the words.
- **Where:** all lines with directions, in Sintra (Sr. Fausto, Dona Emília, Dona Palmira, Dona Otília, Rita, Gonçalo, Sr. Domingos), in Azenhas do Mar (the way to the stop, and where the tiles are), and on the tram.
- **Exists already:** Sr. Fausto points along the rails and at the sun (`point` in `townfolk.js`), but not for his directions.
- **Mind:** right and left have to be true from where the player stands, and the arm must not go through walls, people or the player.
- **State:** waiting.

### 37. The right hand of the tourist goes through the bag

- **Asked:** "There's a visual bug on the right hand of the tourist, it collides and moves through the bag, and looks buggy and weird."
- **Wanted:** hand and arm never touch or cross the bag: standing, walking, running, jumping, waving, carrying, swimming, on the title picture, in the opening film and on the tram.
- **Cause, from the code:** the bag is part of the body (`people.js`, `p.bag`) and hangs exactly where the arm swings (`person` in `actors.js`). Rui, Dona Teresa, Sr. Paulo and Xavier carry the same bag.
- **Check:** by numbers for every pose, and with pictures from close by, from both sides and from behind.
- **State:** waiting.

## Done

### 34. Jump to Azenhas, the tram or Sintra for testing

- **Asked:** "Please add the option to jump to Azenhas or the tram or Sintra for easy testing."
- **How:** with `?dev` in the address, the title has three buttons, and the red signpost in the top bar (key J) opens the same choice. Every jump starts playing by itself. Words and tiles stay, Sintra starts its afternoon anew. The step `leap` tests all jumps.

### 33. A fast way to skip the tram ride

- **Asked:** "Also add a fast option to skip the tram line."
- **How:** the question at the door offers the ride or the way straight to Sintra. On board there is a Skip button (key K, View on a gamepad). It works at a stop, during a talk and after a reload.

### 30. A smooth tram ride

- **Asked:** "The tram is always trembling, like the colors are always moving. When the tram stops, the shivering stops. Don't make it shiver, please. Just make it a smooth ride."
- **Cause:** the view and the car did not move together. Measured in the picture, the car jumped by 11 to 61 pixels between frames, and its colours flickered with it.
- **How:** the view moves with the car, the window posts keep one light, and the swaying is gone. The car now stands still in the picture. The step `steady` measures it and fails if the trembling comes back.

### 27. No translations of what people say

- **Asked:** "We are still showing full translations", with a picture of a speech bubble that has the English sentence under the Portuguese one.
- **Cause:** the picture matches a version from before commit 5ca19cf, which took the translations out of the bubbles. That version has no update bar yet, so the page has to be reloaded once by hand.
- **How:** captions, goals, buttons and thoughts that still gave a line away have new texts, and the English names for the time of day are gone. The `people` step now reads every line and fails when English shows up in it or under it.
- **Also fixed, from the playtest:** greetings fit the time of day (O9), Inês describes the right place for her tile (O5), talking to Sr. Alberto first no longer skips steps (O6), he knows when the tram is already there (O16), and people say every word that is taught (O24).

### 25. Film clips in the README

- **Asked:** "Add some cinematic GIFs on the GitHub README."
- **How:** five clips filmed in the game itself: the flight to the village, a walk by the sea pool, a day from morning to night, the tram, and learning a word. `CLIPS=... node tools/play.mjs clips` films them again after the look has changed.

### 20. Three agents for this project

- **Asked:** a game developer, a game tester (QA) and an art director, "just these 3".
- **How:** `game-developer`, `game-tester` and `art-director` in `.claude/agents`. The tester and the art director report, and the developer changes the game. The test tools moved into `tools`, so all three can play the game by themselves.

### 24. Push everything, safely

- **Asked:** "All the tests will be done directly on GitHub Pages, so make sure that we push everything there constantly." The repository is the source of truth, and everything is checked for private things before it goes out.
- **How:** the rules are in `CLAUDE.md`. `tools/safe-check.sh` runs before each push and stops it if it finds something private.

### 23. A bar that says there is an update

- **Asked:** a banner on top of the game, with an X to close it, for people who are still playing an older version. "This should show that there is an update and please reload the game."
- **How:** an open game asks once a minute, and when its tab comes back to the front, whether a newer version is online (`site/js/update.js`). The bar has a **Reload** button, and the progress is kept. After the X it stays away until the next update.

### 22. One row of controls on phones

- **Asked:** "On mobile, fix it so the controls at the top are all aligned and not using 2 lines with empty space."
- **Cause:** on phones up to 390 px wide the six buttons did not fit next to the tile counter and dropped to a second row.
- **How:** the buttons now share the width that is left. The number of learned words is a small mark on the notebook.
- **Added later:** "The restart button cannot be bottom left in the horizontal mode or any mode of mobile. Let's just put it in the top. Also, let's make the top a bit smaller." Restart is now a small red icon in the top bar, and the bar is lower. Checked from 320 to 1280 px wide.
- **Also fixed:** on a phone held sideways, the conversation covered both people. It now sits next to them, and the camera moves so that both faces stay free. On an upright phone, the speech bubble could cover a face or the goal line. The camera now makes room for it.

### 21. Stuck in the pool and in the pond before the beach

- **Asked:** "When you go to the pool, sometimes you get stuck and you cannot leave." The same happens in the small place before the beach that the water falls into.
- **Cause:** the edges were higher than the player could step from the water. From the swimming pool there was no way out at all, not even by jumping.
- **How:** walk against the edge for a moment and the player climbs out, up to 80 cm above the water. Checked from 60 places in each pool, in 16 directions.

### 18. People are solid

- **Asked:** in a screenshot from a phone, the player and Sr. Joaquim looked like they were kissing. "Let's make it so the characters cannot cross the boundaries of another character. It's like they are hard figures, persons."
- **How:** nobody gets closer than 1.3 m, from middle to middle. People step aside or walk ahead in narrow lanes, and cats go around people.

### 19. No translations

- **Asked:** remove the references to other kinds of Portuguese, and "make sure that none of the other texts are translated", such as the answer on how to get to Lisbon.
- **How:** people's lines are Portuguese only. A learned word still shows its meaning above it. The goals at the top no longer retell what somebody said. The caption of the school no longer gives the word away.

### 17. Car stuck in a house by the tram stop

- **Asked:** "There's a car bugged in a house next to the paragem, fix it."
- **Cause:** the yellow car was parked with its nose inside the wall of the school. It now stands on level grass across the road.

### 16. Play it on GitHub Pages

- **Asked:** "Push to the repo, make it public and apply GitHub Pages to it."
- **How:** every push to `main` publishes the `site` folder (`.github/workflows/pages.yml`). The page is https://fabianwgl.github.io/colares-voxels/.

### 15. No music from test runs

- **Asked:** "When running the game in the background make it muted so I don't hear the music, add this to CLAUDE.md in this project."
- **How:** the rule is in `CLAUDE.md`, the test browser starts muted, and the game itself goes silent when its tab is in the background.

### 14. Restart button while developing

- **Asked:** "Give me an option to restart the game so I can test stuff, this only for now in development mode."
- **How:** a red restart icon in the top bar and the **R** key, shown only when the game runs on the own machine or home network, or with `?dev` in the address. It goes back to the title with nothing found, learned or met.

### 13. Shorter, satirical opening

- **Asked:** "Make the intro shorter and more like satiric humor."
- **Plan:** three quick shots with dry one-liners instead of five explaining ones.
- **Built:** the film takes about 13 seconds and can be skipped.

### 12. Isometric far view

- **Asked:** "Make so the zoom out goes into an isometric view, not directly from above."
- **Cause today:** when a house or a slope is in the way, the camera climbs until it looks almost straight down.
- **Plan:** the far view keeps an isometric angle, about 35 degrees down, with a flat lens. What stands between the camera and the character becomes see-through instead of pushing the camera up.
- **Checked:** the picture is steady when the camera stands still. While it turns, rough surfaces such as thatch and hedges still shimmer a little.

### 11. Swimming arms go the wrong way

- **Asked:** "When swimming the character moves the arms backwards, we need to fix this."
- **Cause:** the arms turned like in backstroke. They now reach forward over the water and pull back under it.
- **Checked:** the hand now moves forward above the water and backward below it.

### 10. A button to look closer when a cat comes by

- **Asked:** "A button to change between zoom out and zoom in, every time a cat gets close by."
- **Read as:** when a cat is close, a button appears that switches between the near view and the far view. Check with the user if this is what was meant.
- **Built:** the button also works with the **Z** key.

### 9. The character thinks out loud

- **Asked:** "While the character walks without any interaction in the recent time, it thinks out loud. This appears as text above his head that is said and disappears in a bit. The text doesn't follow the character 100% but drags behind from the place it was said. If the player moves, this text tries to catch up, but it fades completely at some point."
- **Plan:** after a while with no conversation, a short thought appears above the head. It stays near the spot where it was said, drifts after the player with a delay, and fades out.

### 8. New title screen and opening cinematic

- **Asked:** "The start button at the intro is in the center of the display. It shows the Azenhas do Mar place, and in the background, in the sky, there's the main player with a worrying position."
- **Also asked:** "Then the initial cinematic shows the main part of the story, explaining that you were a tourist in Lisbon that went there, your phone died, you know nothing of Portuguese and need to learn how to come back to the city."
- **Plan:** the start button sits in the middle of the screen over the postcard view. The main character stands large in the sky behind the village, with a worried pose. After the button, a short film of a few shots tells the story, and it can be skipped.

### 7. Cats instead of the dog

- **Asked:** the dog that follows the character is buggy and jumps around. "Let's remove the dog and make some cats around the town. Sometimes they get close to the character and do weird cat stuff, but usually they avoid."
- **Plan:** no more dog. Cats wander the streets, sit, wash and stare, and run off when the player comes near. Now and then a curious one comes over, follows for a bit, rubs against the player's legs, flops over or has a mad dash.

### 6. Play zoomed out, come close for conversations

- **Asked:** "Whenever the game starts, it's zoomed into the character, but then it forces the player to play zoomed out, so the player can see more of the map and it doesn't look so blocky. It only zooms in when they get close to a person and that person tells them something."
- **Plan:** the game opens close on the character and pulls back by itself. Walking happens from far out. The camera moves in when someone speaks and pulls back when the player walks on.
- **Added later:** in the close view the character looks at the person's face. It only zooms in until the player has learned that person's word. Meeting the same person again does not zoom.

### 5. Learn Portuguese by playing

- **Asked:** the game should also teach Portuguese. When the player walks up to someone, that person says something in Portuguese, without the English right away. The player can ask each character to teach them something in Portuguese. When the next person talks, there may be a word the player can already translate.
- **How it could work:** the speech bubble shows Portuguese only. A "teach me" action gives a word or short phrase with its meaning. Learned words are saved and show their translation in later bubbles, so sentences open up bit by bit.
- **Where:** the words and lines are in `site/js/words.js`, the conversations in `site/js/story.js`.
- **Fits with item 4:** the villagers can give the directions to the tram in Portuguese, so the words matter.
- **Added later:** "Player presses F to interact with the people and asks them to teach him any word."
  - **F** opens the conversation with whoever is close. On a phone there is a button for it.
  - **Portuguese from Portugal:** "Make sure this is to learn Portuguese from Portugal." All lines are European Portuguese. The rule is in `CLAUDE.md`.
  - **No robotic voices:** "Do not add robotic voices, let's just use text." Nobody reads lines aloud.
  - **One or two words per person:** "One person can only teach 1 or 2 words, make it so it's words another person will say." This replaces the earlier idea of asking anybody for any word.

### 1. Make it run faster

- **Asked:** "It's very slow, the FPS are dropping a lot. Please find all optimizations for this that we can apply."
- **Found:** the graphics chip is the limit, not JavaScript.
- **Result at 2560 x 1440:** the opening view went from 15.7 to 12.8 ms per frame, the garden from 13.5 to 10.2 ms. The budget for 60 frames per second is 16.7 ms.
- **How:** bounced light is traced at half size, finished light passes ease off, and the resolution drops sooner when the chip is busy and comes back afterwards.

### 2. Better trees

- **Asked:** "The trees have very little quality. We can refine that."
- **In the village:** pines, palms, Norfolk pines, round trees and shrubs grow from 7.5 cm voxels, with trunks, limbs and separate pads of leaves (`site/js/grow.js`).
- **Outside the village:** the 60 cm cube trees are now real tree models with shadows, and the ground has the same grass colours as the village.

### Earlier

- **Trembling and moiré from afar.** The smoothing between frames switched off whenever the camera moved. Also fixed: dotted rows of glints on the sea, a flickering waterline, a shaking speech bubble, and map circles that were hard to see.
- **More zoom out.** The camera goes back to 240 voxels instead of 74, and rises over the trees outside the village.

## Always

- **Photos of the real places.** See `CLAUDE.md`.
- **This file.** Everything the user asks for goes in here.
