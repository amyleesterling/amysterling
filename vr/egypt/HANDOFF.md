# Sophie’s Time Machine · Ancient Egypt

[Play the journey](https://amysterling.org/vr/egypt/) · [Listen to the soundtrack](https://amysterling.org/vr/egypt/soundtrack/) · [All VR experiences](https://amysterling.org/vr/) · [Controls, historical references and credits](README.md)

**Development handoff · December 16, 2026**

A child should be able to follow the gold **Next** button all the way home. Each place should also reward slowing down, walking over to something interesting, looking closely and trying a real activity. Keep labels short, leave the middle of the view open and make every activity optional.

## Release status

The tour now includes 18 rigged people, a 56-second animated Nile voyage, an escorted disembarkation, an explorable palace and garden, 150 palace treasures, a redesigned Sphinx face and an optional breadmaking demonstration. All eleven stops can be visited through the map. [Start in the market](https://amysterling.org/vr/egypt/?stop=market).

**Try these on a phone.** Pick up an object and press **Carry** before walking away. Tap a worker for a job card. [String beads](https://amysterling.org/vr/egypt/?stop=beads) and choose **Keep it**. At the [audience](https://amysterling.org/vr/egypt/?stop=king), wait for the pendant, turn it over and keep it. At [home](https://amysterling.org/vr/egypt/?stop=home), check your keepsakes beside the dial. [Visit the flute player](https://amysterling.org/vr/egypt/?stop=nile&view=music) and [watch the baker](https://amysterling.org/vr/egypt/?stop=baker&view=bake).

The grain seller, dockworker, harpist, flute player and eight motion clips are already in the build. The last asset batch used 164 Meshy credits. Reuse these files. Check motion and grip in a physical headset before declaring the experience headset-tested.

### The potter and the new surfaces

[Try the wheel](https://amysterling.org/vr/egypt/?stop=market&view=potter) or choose **Make a pot** on the potter’s job card. Press the clay four times to hollow, raise, finish and fire the piece. A change in the mesh shows each step. Lift it, use **Learn** and put it back. Select the spare clay to the left to cycle from jar to bowl to flask. Real clay needs time to dry and a kiln. The time machine compresses those steps. The designs and process are illustrative.

The market has 56 pickup objects plus the finished piece. **View** in XR cycles to the wheel after **Big jar**. Point at the wet clay and select. The finished mesh becomes a pickup target. The latest shape appears beside the dial on the final visit to [Maker Station](https://amysterling.org/vr/egypt/?stop=home). The browser stores one value, `sophieGizaClay1` (0, 1 or 2). With storage disabled the keepsake lasts for the current page only.

[Compare all eight views](https://amysterling.org/vr/egypt/compare/) or open the [treasure table](https://amysterling.org/vr/egypt/compare/#gold) and [riverbank](https://amysterling.org/vr/egypt/compare/#bank) directly. The gallery pairs 1280 × 800 Chromium frames from the previous release and this one with the controls hidden. The 3D tour loads its own meshes and materials. It never downloads this gallery.

- **Market** uses irregular earthen walls, recessed doors, roof parapets, reed screens and a street-length map of footprints and damp spots. Walk back toward the workshop to see the added wares.
- **Royal hall** uses limestone-colored flagstones, light through the high windows, woven linen and stronger contact shading at the feet of vessels. The clay, metal and calcite surfaces stay with each object while it turns in the hand.
- **Voyage and riverbank** use worn planking, a coiled mooring line, tied papyrus, a muddy waterline, veined floating leaves, swaying reeds and three dragonflies.

### Market walking and two-handed pickup

[Start at the big jar](https://amysterling.org/vr/egypt/?stop=market&view=jar) or use **Explore → Big jar**. The two calcite jars by the river gate have sculpted loop handles. Their shapes and the way visitors can lift such heavy objects are playful interpretations.

- **Walk and return.** Tap the ground, then tap **Step back** to retrace that move even after turning. A short arrow tap takes one step. Hold an arrow to keep walking. **Previous** leaves the market. **Explore → Hide arrows** clears more of the view.
- **Phone and mouse.** Tap a vessel to inspect it. Drag to turn it. Pinch or scroll to zoom. Two fingertips can also start on opposite sides of a large item. Choose **Carry** to keep the object with you as you walk.
- **Tracked hands.** Put both open hands on opposite sides of a large piece, lift together and spread your hands apart to put it back. Alternatively, pinch with one or both hands. With pinches, opening one hand leaves the object in the other.
- **Controllers.** Aim and hold a trigger or grip. Use the other controller on the same item, then lift or twist. A free controller can select **Step back** with the trigger. Reverse a thumbstick flick directly without having to pause in the middle. The two menu groups leave a gap for aiming at the jar.

[First Light at the Market](https://amysterling.org/vr/egypt/soundtrack/first-light/) is a 20-bar, 82 BPM guide for Suno. The page has an MP3 download and a copyable style prompt. [Preview it in the market](https://amysterling.org/vr/egypt/?stop=market&score=first-light) by tapping the speaker. **Follow the journey** restores the regular scene music. The guide uses acoustic instrument samples from [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e), released under [CC0](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE). The regular seven tracks remain unchanged.

### Maker Station and music update

[Play all seven tracks on a phone](https://amysterling.org/vr/egypt/soundtrack/). The listening page has its own single audio element, transport controls, repeat, per-track MP3 download and scene links. It can run without loading Three.js. A hash selects a track without playing it automatically. Try [the garden](https://amysterling.org/vr/egypt/soundtrack/#garden) or [the bakery](https://amysterling.org/vr/egypt/soundtrack/#bakery).

[Check the final station](https://amysterling.org/vr/egypt/?stop=home) or [start at the dial](https://amysterling.org/vr/egypt/?stop=station). The end portal and gold **More VR experiences** button now open the collection. **Play again** starts a fresh journey. Tap the speaker to turn on sound. Under **Options → Background music**, choose **Follow the journey** or one piece to play anywhere. The volume slider is independent of the river ambience. The site streams its own files after opt-in, crossfades between places, pauses hidden tabs and softens music for spoken clues.

| Listen | Automatic placement |
| --- | --- |
| [Where the Lotus Opens](https://amysterling.org/vr/egypt/estate/lotus.mp3) | Maker Station, boat, Nile and home |
| [Morning at the Bread Stalls](https://amysterling.org/vr/egypt/estate/market.mp3) | Village market |
| [Sun on the Throne](https://amysterling.org/vr/egypt/estate/palace.mp3) | Palace and audience |
| [Shade of the Vines](https://amysterling.org/vr/egypt/estate/garden.mp3) | Outdoor palace garden, with a transition at the steps |
| [Lion of the Horizon](https://amysterling.org/vr/egypt/estate/sphinx.mp3) | Sphinx |
| [A Thread of Light](https://amysterling.org/vr/egypt/estate/pyramid.mp3) | Pyramid approach, gallery and burial chamber |
| [Bread for the Journey](https://amysterling.org/vr/egypt/estate/bakery.mp3) | Baker. Each rhythmic phrase lasts as long as the 14-second demonstration. |

The first track was made with Suno. The other six use original scores and synthesized plucked strings, reed melodies, hand drums and resonances. All seven are contemporary interpretations. No account or streaming service is required to listen.

## Acceptance checks

Test the short route with the gold **Next** button first. On a second visit try the guided walk, classroom displays and garden side paths.

| Stop | What a visitor should be able to do |
| --- | --- |
| Maker Station | Start at the dial. Return with bread and any keepsakes, then use the portal or **More VR experiences** to go to [/vr/](https://amysterling.org/vr/). Replay remains a separate choice. |
| [Village market](https://amysterling.org/vr/egypt/?stop=market) | Point at the ground to walk. Pick up a real item, move it, see its underside and put it back. String a necklace at the bead stall. Tap the potter and make a jar. |
| [Nile voyage](https://amysterling.org/vr/egypt/?stop=boat) | Wait at the berth. The gold **Set Sail to the Royal Dock** button starts the voyage. The woman looks up and waves. The same button pauses and resumes. **Skip ride** is separate on screen and in VR. Look astern for uninterrupted water. Ride at a slower pace, wave to crews using tracked hands or a controller, or tap. Spot [the crocodile](https://amysterling.org/vr/egypt/?stop=boat&view=crocodile). |
| Royal landing | Watch two greeters approach on foot, then choose Palace. Rise from the boat and follow them through the open doors. Allow skipping and avoid forcing headset motion. |
| [Royal palace](https://amysterling.org/vr/egypt/?stop=palace) | Aim a floor circle and move to open ground. Inspect treasures in hand, see musicians play, select people to learn what their work involved. Check every column for overlap. |
| [Garden](https://amysterling.org/vr/egypt/?stop=palace&view=garden) | Reach the fountains, side paths, planted terraces and river vista on foot. Choose [Vines](https://amysterling.org/vr/egypt/?stop=palace&view=vines) for the grape arbor, then [Animals](https://amysterling.org/vr/egypt/?stop=palace&view=animals). Look for eight animal models, two bunches of grapes and a lily cup. Listen for the score change when leaving the palace. |
| [Audience](https://amysterling.org/vr/egypt/?stop=king) | See Menkaure gesture. An attendant should approach with a precious gift the visitor can hold and take home. Keep the queen and her companions visible. |
| [Nile bank](https://amysterling.org/vr/egypt/?stop=nile) | Stay as long as desired, hear a musician by the water and explore more natural vegetation and ground. Keep the three medal discoveries reachable. |
| [Sphinx](https://amysterling.org/vr/egypt/?stop=sphinx) | Inspect the sculpted face from front, profile, close-up and ground level. The reconstructed nose, eyes, jaw and nemes should read as carved limestone from all four. |
| [Pyramid](https://amysterling.org/vr/egypt/?stop=pyramid) and [chamber](https://amysterling.org/vr/egypt/?stop=chamber) | Climb to the opening, point to walk along the passage, look back through an actual doorway. Try [Mummies](https://amysterling.org/vr/egypt/?stop=chamber&view=mummies), pick up the 24 models on the two tables, then choose Plain room to hide the displays. From [Door](https://amysterling.org/vr/egypt/?stop=chamber&view=door), tap the arch to return to the gallery. |
| [Bakery](https://amysterling.org/vr/egypt/?stop=baker) | Play and replay a short breadmaking demonstration. Take the loaf home. |

## Code map

This is a static Three.js and WebXR site. From the repository root run `python3 -m http.server 8080` and open [the local tour](http://localhost:8080/vr/egypt/). Use HTTPS for a headset on another device. No bundler or API credentials are required to play.

| File | Responsibility |
| --- | --- |
| [app.js](app.js), [index.html](index.html), [style.css](style.css) | Tour order, map, hints, touch UI, narration and sound. The `trip` array defines the order. |
| [world.js](world.js), [xr-navigation.js](xr-navigation.js) | Three.js lifecycle, input, movement, hit targets, camera, station, street and pyramid. Keep desktop, touch and headset actions consistent. |
| [potter.js](potter.js), [street.js](street.js), [surfaces.js](surfaces.js) | Wheel profiles, latest pot, buildings, market stock and shaders for worn earth, plaster, linen and vessels. |
| [clerestory.js](clerestory.js), [treasures.js](treasures.js) | Royal hall pavement and sunlight, individually removable pieces and their shadows. |
| [boats.js](boats.js), [riverbank.js](riverbank.js), [lilies.js](lilies.js), [reeds.js](reeds.js) | Wood and rope, shoreline, water plants, wildlife and distance detail. |
| [pyramid.js](pyramid.js), [chamber.js](chamber.js) | Exterior steps, descending and ascending passages, Grand Gallery, Great Step and chamber. The assisted walk has five legs. Keep the navigation mesh, floor heights and view angles aligned. |
| [models.js](models.js), [attendants.js](attendants.js) | Per-stop model loading, lower-resolution phone textures, shared geometry, separate skeletons and character movement. |
| [voyage.js](voyage.js), [nile.js](nile.js), [current.js](current.js) | The crossing, the separate riverbank stop and water rendering. The VR collection embeds a muted preview using `?stop=boat&preview=1`. |
| [palace.js](palace.js), [audience.js](audience.js), [offerings.js](offerings.js), [garden.js](garden.js), [arbor.js](arbor.js) | Hall, dais, attendants, instruments, displays and grounds. Check both standing and seated eye heights. |
| [gallery.js](gallery.js), [relics.js](relics.js), [workshop.js](workshop.js) | Table placements and the [150 treasures](https://amysterling.org/vr/egypt/?stop=treasures). Maintain object identities when switching between table and close inspection. |
| [sphinx.js](sphinx.js), [bakery.js](bakery.js), [baking.js](baking.js) | Limestone carving, bakehouse and breadmaking demonstration. |
| [footpaths.js](footpaths.js), [handling.js](handling.js), [tracked.js](tracked.js) | Collision-aware routes, physical object handling, hand and controller input. |
| [roles.js](roles.js), [jewels.js](jewels.js), [bench.js](bench.js), [gift.js](gift.js) | Job cards, local keepsakes, craft activity and the king’s gift. |
| [performance.js](performance.js), [instruments.js](instruments.js), [motion.js](motion.js), [music.js](music.js) | Retargeted animation, musicians, separate clocks and opt-in music. |

### Surface sources

The [Poly Haven](https://polyhaven.com/license) scans used in [estate/sun](estate/sun) are CC0. The footprint and moisture masks, translucent mineral pattern and lily pad veins are original procedural textures.

| Use | Source | Creator |
| --- | --- | --- |
| Market earth | [dirt_floor](https://polyhaven.com/a/dirt_floor), [gravelly_sand](https://polyhaven.com/a/gravelly_sand) | eye-candy.xyz and Dario Barresi respectively |
| Walls | [rough_plaster_broken](https://polyhaven.com/a/rough_plaster_broken), [clay_block_wall](https://polyhaven.com/a/clay_block_wall) | Rob Tuytel and Amal Kumar respectively |
| Palace paving | [red_sandstone_pavement](https://polyhaven.com/a/red_sandstone_pavement) | Amal Kumar |
| Deck and bench | [weathered_brown_planks](https://polyhaven.com/a/weathered_brown_planks), [wood_table_worn](https://polyhaven.com/a/wood_table_worn) | Dimitrios Savva and Rico Cilliers |

To rebuild the 36 WebP files, put all seven sets of 2K JPG maps in one working directory. For each asset use `<name>_diff_2k.jpg`, `<name>_nor_gl_2k.jpg` and `<name>_arm_2k.jpg`. With Node.js and `sharp@0.35.6` available to [the script](tools/surfaces.cjs), run `OUT=/tmp/egypt-maps node /path/to/vr/egypt/tools/surfaces.cjs` from that directory. Compare to `estate/sun` before replacing files. The `-s` variants are for the lighter texture setting. Runtime cache pruning releases the maps as the visitor changes scenes. Keep extra sampler textures on their material so that the cache can see them.

### Soundtrack source

[The player](soundtrack/player.js) and [in-game mixer](music.js) share the title list. The six synthesized tracks can be rendered offline from [score.py](tools/score.py) with Python 3, NumPy, SciPy and FFmpeg with libmp3lame. From this folder run `python3 tools/score.py` for all six, or `python3 tools/score.py garden bakery` for just two. Files go to `rendered-score/` so a re-render leaves the published recordings intact. Listen to the loop, check the mix against speech, then copy approved files to `estate/`. Keep the Suno recording separate. Update durations in the listening page if the arrangements change.

## Historical boundaries

Set the story around Giza during the Fourth Dynasty. A working Nile branch and a busy settlement give the plateau context. The palace, ceremonial procession, garden, precise outfits, conversations and gift are imaginative choices. Distinguish job evidence from invented stories. The Great Pyramid belongs to Khufu, earlier than Menkaure. Its surviving King's Chamber is uninscribed granite. No intact set of burial goods was found there. Explain that the recreated objects and linen figures are teaching models. The passage heights and widths are increased for standing visitors. The modern steps, lights and route through the granite plugs are visitor aids. The figures, gift types and comparisons span different periods. The 24 model gifts and eight garden animal studies reuse pieces of the 150-item collection. Keep the museum comparisons and source notes in the [project guide](README.md).

## Release checklist

Run `node --no-warnings tests/gestures.mjs` in this folder. With Playwright and Chromium installed, run `node tests/visit.cjs` against the local server above. Set `CHROMIUM` for a system executable or `EGYPT_URL` to check a staged or live tour. The tour test uses a 375-pixel touch viewport and reduced motion. Separately check animated movement and the headset.

Run `node tests/market.cjs` with the local server and Playwright. The test instruments the loaded module inside the browser only. It checks walking, reversing, carrying, all 56 regular pieces, the finished jar, two-hand pickup, grip transfer, lost tracking and the headset menu at four eye heights. Set `WEBKIT=1` for WebKit or `NORMAL=1` to check animated walking. For physical testing, try both hands and both controllers near each jar and verify the return path after moving and turning.

Run `node tests/potter.cjs` to verify all three forms, inspection, carry, the potter’s job card, return to the wheel and restoration on a fresh Maker Station page. The reduced-motion test also finishes and grabs each piece between frames. It checks that the final vertices reach the GPU before the first held view. Keep the separate finished geometry in `potter.js`. Turning off shadow casting at pickup can otherwise leave an intermediate shape visible. Use the same browser settings as for the market. In a physical headset, confirm that the navigation row leaves the clay visible while seated and that each hand can lift the finished item.

Use `node tests/music.cjs` with Playwright and a server that supports byte ranges for MP3s. Set `EGYPT_URL=https://amysterling.org/vr/egypt/` for the public build or `WEBKIT=1` for Playwright WebKit. The test simulates two failed module requests within the browser, checks the retry button, then measures audio from all seven tracks, the garden transition, quieter playback during narration, volume and mute. It does not change the server.

If an initial module fetch fails, the tour retries once on a fresh navigation. **Try again** reloads the same stop after a second failure or when offline. Surface textures retry once while still in use. The browser transition waits up to 1.7 seconds for remaining surface maps after model loading. In immersive VR, the headset keeps drawing immediately. While a map is still missing, a swatch or flat normal keeps the material visible. A late map can replace the swatch without changing which object the visitor is holding.

Run `node tests/surfaces.cjs` with the same local setup to hold one image back, fail a normal map twice and verify a successful retry on a third texture. The test checks the first frame as well as the final textures. Use `WEBKIT=1` to exercise the mobile WebKit path.

- Test a fresh visit at phone width and on desktop. Try **Next** at each stop without exploring, then try **Back**, Map jumps, replay and a direct link. Check that the final portal lands on the VR collection.
- Verify reduced motion, character controls, audio opt-in, hidden-tab resume and safe release of an object on tracking loss or scene change.
- Test both hands and controllers in a real WebXR headset. A simulated ray or browser screenshot can check placement and behavior but cannot establish physical comfort, hand recognition or headset performance.
- Keep local assets under this directory. Update cached module URLs together. Never include generation credentials, temporary download links, private test files or raw production archives.
- Publish only the intended paths to `main`. The site shares a branch with the other experiences. Fetch the latest changes, preserve concurrent work, check GitHub Pages and verify the served files on the public URL.

