# OTHER LIVES · VR project handoff

[Little Giants development handoff](nursery/HANDOFF.md) covers the current tour order, models, animation and release checks.

[Open the VR collection](https://amysterling.org/VR) · [Ride the dinosaur Jeep](https://amysterling.org/vr/nursery/) · [Browse the 3D models](https://interactive-worlds-two.vercel.app/inventory/#families)

**Start here if you’re taking over development.** This [VR directory](https://github.com/amyleesterling/amysterling/tree/main/vr) is the main home of OTHER LIVES. Explore the live tour, inspect the current code and check the asset inventory before replacing anything. The next priorities are dinosaur realism and a comfortable Jeep ride in WebXR.

The goal is to feel present with a family of animals. Give the young soft, expressive faces and believable proportions. Use detailed, textured 3D meshes that hold up from every angle. Avoid cartoon faces, animals assembled from simple shapes and flat cutouts. Keep encounters peaceful, with no feeding or predation. A mother dipping her head toward a chick or an egg beginning to wobble can tell the whole story.

## Where things live

| Experience | Source and purpose |
| --- | --- |
| [VR collection](https://amysterling.org/vr/) | [index.html](index.html) and [worlds.js](worlds.js) switch among worlds. Keep the [neuroscience section](https://amysterling.org/vr/#brain) connected to [What Is a Brain?](https://whatisabrain.com/) for more interactives. |
| [Little Giants](https://amysterling.org/vr/nursery/) | [nursery/](nursery/) contains the 18-stop Jeep safari and [illustrated field guide](https://amysterling.org/vr/nursery/guide.html). |
| [Ancient Egypt](https://amysterling.org/vr/egypt/) | [Sophie’s Time Machine](egypt/README.md) visits Giza in a mix of walkable 3D spaces and interactive stills. |
| [Cloudberry Vale](https://amysterling.org/vr/unicorn/) | [unicorn/](unicorn/README.md) is home to twelve unicorns across seven habitats. |
| [Cretaceous hatchling](https://amysterling.org/vr/cretaceous/) | [cretaceous/](cretaceous/) supplies the standalone encounter, shared Three.js files, T. rex family and nest. |
| [On the Wing](https://interactive-worlds-two.vercel.app/) | [Interactive Worlds](https://github.com/amyleesterling/interactive-worlds) hosts the red-tailed tropicbird flight and supporting wildlife experiences. |
| [First Light](https://interactive-worlds-two.vercel.app/safari/) and [Cheetahs & Cubs](https://interactive-worlds-two.vercel.app/safari/hide.html) | [Safari source](https://github.com/amyleesterling/interactive-worlds/tree/main/safari) contains the African safari, Jeep and cheetah hide. The African safari is a browser experience. |

## How to play Cloudberry Vale

[![Raspberry Mango and Coco together on the lakeshore](unicorn/vale-preview.jpg)](https://amysterling.org/vr/unicorn/)

**Browser and phone** — Choose **Explore** to visit seven habitats. Pet [Princess Sprinkles](https://amysterling.org/vr/unicorn/?friend=sprinkles) to surprise her duck. Take a trail ride or tap the rose arch to visit [Solstice and Pip](https://amysterling.org/vr/unicorn/?place=frost). Then visit [Wildrose Falls](https://amysterling.org/vr/unicorn/?place=grove). Find the foal behind the flowers and choose **Explore → Nuzzle**. At [Ribbon Isles](https://amysterling.org/vr/unicorn/?place=sky), choose **Fly with Lark** or walk the rainbow bridges. Tap a friend to greet them, offer their favorite treat or pet them to see their magic. Tap the ground to move, drag to turn and pinch or scroll to zoom. **Recenter** returns to the wide view.

**Quest** — Use the sign at your left for travel and actions. Aim at the ground and select to teleport. Trigger greets a unicorn, grip makes it jump, A or X switches friends, pinch feeds and an open hand greets. The browser ride and flight cameras stay off during immersive sessions. Physical headset tests are still needed.

[Cloudberry development notes](unicorn/README.md) cover world loading, rig landmarks, model sources, known limits and release tests. Four more unicorns, a duck and four scenery models for Cherryblossom Court and Aurora Fjord cost 270 Meshy credits. The first six additional unicorns cost 180 Meshy credits across [batch one](https://github.com/amyleesterling/the-animal-game/actions/runs/49549669434) and [batch two](https://github.com/amyleesterling/the-animal-game/actions/runs/49550139930). The original GLBs and Coco’s custom face animation remain intact.

## How to play Little Giants

**Meta Quest** — Open [the full tour](https://amysterling.org/vr/nursery/) in Quest Browser and choose **Enter VR**. Stay seated during the ride. Look down toward the dashboard, point at a control and press the trigger or pinch. Squeeze the controller grip to cycle viewpoints. Point at the ground and select the landing ring to teleport. Switch **Drive** to **Instant** for stationary travel.

**Desktop and mobile** — Drag to look around from the Jeep. Tap or click the ground to move, then drag to orbit the family. Choose **Baby** for a close-up, **Side** for another angle or **Jeep** to return. Select **Next stop** to drive or **Stops** to jump to any family. The arrow keys also change stops. Open **Help** to switch travel modes, hear narration or read the fossil notes.

Each stop depicts a separate reconstructed habitat. Colors and family behavior are interpretations. Keep fossil evidence and artistic choices distinct in the notes.

| Stop | Family | Models in the tour |
| --- | --- | --- |
| 1 | [Stegosaurus](https://amysterling.org/vr/nursery/?stop=1) | [Larger animal](nursery/assets/rigs/stego.glb) and [young](nursery/assets/rigs/stegokid.glb) |
| 2 | Ornithomimus mother and striped juvenile | [runner](nursery/assets/rigs/runner.glb) and [stripe](nursery/assets/rigs/stripe.glb) |
| 3 | Triceratops mother and calf | [frill](nursery/assets/rigs/frill.glb) and [calf](nursery/assets/rigs/calf.glb) |
| 4 | [T. rex at the beach](https://amysterling.org/vr/nursery/?stop=4&view=beach) | [Amber](nursery/assets/rigs/amber.glb), [Cobalt](nursery/assets/rigs/cobalt.glb), [Cinnamon](nursery/assets/rigs/cinnamon.glb), [Pepper](nursery/assets/rigs/pepper.glb) and [Honey](nursery/assets/rigs/honey.glb) |
| 5 | [Velociraptor practice jumps](https://amysterling.org/vr/nursery/?stop=5&view=chicks) | [Sorrel](nursery/assets/rigs/sorrel.glb), [Fern](nursery/assets/rigs/fern.glb) and [Pip](nursery/assets/rigs/pip.glb) |
| 6 | Corythoraptor mother and blue chick | [crest](nursery/assets/rigs/crest.glb) and [chick](nursery/assets/rigs/chick.glb) |
| 7 | [Ankylosaurus](https://amysterling.org/vr/nursery/?stop=7) | [Larger animal](nursery/assets/rigs/anky.glb) and [young](nursery/assets/rigs/ankykid.glb) |
| 8 | [Parasaurolophus](https://amysterling.org/vr/nursery/?stop=8) | [Larger animal](nursery/assets/rigs/para.glb) and [young](nursery/assets/rigs/parakid.glb) |
| 9 | [Dilophosaurus](https://amysterling.org/vr/nursery/?stop=9) | [Larger animal](nursery/assets/rigs/dilo.glb) and [young](nursery/assets/rigs/dilokid.glb) |
| 10 | [Psittacosaurus](https://amysterling.org/vr/nursery/?stop=10) | [Larger animal](nursery/assets/rigs/psitta.glb) and [young](nursery/assets/rigs/psittakid.glb) |
| 11 | [Pachycephalosaurus](https://amysterling.org/vr/nursery/?stop=11) | [Larger animal](nursery/assets/rigs/pachy.glb) and [young](nursery/assets/rigs/pachykid.glb) |
| 12 | [Brachiosaurus](https://amysterling.org/vr/nursery/?stop=12) | [Larger animal](nursery/assets/rigs/brachio.glb) and [young](nursery/assets/rigs/brachiokid.glb) |
| 13 | [Maiasaura](https://amysterling.org/vr/nursery/?stop=13) | [Larger animal](nursery/assets/rigs/maia.glb) and [young](nursery/assets/rigs/maiakid.glb) |
| 14 | [Therizinosaurus](https://amysterling.org/vr/nursery/?stop=14) | [Larger animal](nursery/assets/rigs/theri.glb) and [young](nursery/assets/rigs/therikid.glb) |
| 15 | [Deinocheirus](https://amysterling.org/vr/nursery/?stop=15) | [Larger animal](nursery/assets/rigs/deino.glb) and [young](nursery/assets/rigs/deinokid.glb) |
| 16 | [Spinosaurus](https://amysterling.org/vr/nursery/?stop=16) | [Larger animal](nursery/assets/rigs/spino.glb) and [young](nursery/assets/rigs/spinokid.glb) |
| 17 | [Sinosauropteryx](https://amysterling.org/vr/nursery/?stop=17) | [Larger animal](nursery/assets/rigs/sino.glb) and [young](nursery/assets/rigs/sinokid.glb) |
| 18 | [Microraptor](https://amysterling.org/vr/nursery/?stop=18) | [Larger animal](nursery/assets/rigs/micro.glb) and [young](nursery/assets/rigs/microkid.glb) |

### Stops 1 and 7 through 18

[Blender sources](https://github.com/amyleesterling/the-animal-game/tree/other-lives/floodplain-blender/blender) · [Meshy originals](https://github.com/amyleesterling/the-animal-game/tree/other-lives/floodplain/models) · [Generation records](https://github.com/amyleesterling/the-animal-game/actions/runs/49581700817)

Each family has two unique meshes. Siblings and herd members share textures and geometry with independent skeletons. Quadrupeds have 26 bones, bipeds have 20 and gliders have 14. Blender 4.3.2 bakes two-second cycles at 24 fps. [Crossing](nursery/crossing.js) stages the groups, changes the speed and weight of each stride, and handles wing beats, splashes and opening eggs. [Floodplain](nursery/floodplain.js) defines the order, field notes, sound pitches and scale. Positions and heights are staged for viewing. The sounds, movements and colors are artistic interpretations.

To regenerate the web exports, copy the original models directory into a working folder. Run the following from the site root with Blender and the glTF Transform CLI available. Use the species key plus an optional `kid` suffix.

```sh
blender -b -t 2 --python-exit-code 1 -P vr/nursery/flood_rig.py -- work stego stegokid
for id in stego stegokid
do
  gltf-transform resize "work/$id.glb" "work/$id.mobile.glb" --width 1024 --height 1024
  gltf-transform jpeg "work/$id.mobile.glb" "vr/nursery/assets/rigs/$id.glb" --quality 90
done
python vr/nursery/check_rigs.py
```

For testing, add `&view=baby` to a numbered stop URL. Check the Jeep, Baby, Side and River angles, the final restart and a jump back to a previously unloaded family. Test the Maiasaura colony on a headset because its two dozen youngsters make it the densest stop. The new set used 780 Meshy credits. Combined with Velociraptor this used 900 of the approved 1,000 credits.

### Velociraptor

[Editable Blender files](https://github.com/amyleesterling/the-animal-game/tree/other-lives/raptor-blender/blender) contain three 22-bone rigs. [raptors.js](nursery/raptors.js) synchronizes the eight-second clips baked at 40 fps. Watch for the chicks to crouch, lift their toes, spread their wings and land together on the last jump. Quill knobs support feathered forearms. The colors and family behavior are speculative.

To rebuild, use the [Sorrel and Fern originals](https://github.com/amyleesterling/the-animal-game/tree/other-lives/raptor-models/models) and [corrected Pip](https://github.com/amyleesterling/the-animal-game/tree/other-lives/pip-model-v2/models/pip). See [raptor_rig.py](nursery/raptor_rig.py) for input paths. Run `blender -b -t 4 --python-exit-code 1 -P vr/nursery/raptor_rig.py -- work/raptors` from the repository root with Blender 4.3.2. Use glTF Transform jpeg at quality 88 for each web export in nursery/assets/rigs.

The [initial generation](https://github.com/amyleesterling/the-animal-game/actions/runs/49575529454) and [replacement chick](https://github.com/amyleesterling/the-animal-game/actions/runs/49576678053) used 120 of the 1,000 authorized Meshy credits, including the discarded sideways-tail version. The [13 additional family studies and alternate colors](https://amysterling.org/vr/nursery/plates/) were approved for the next 13 stops.

### River and beach encounters

The Jeep stays at world scale. [families.js](nursery/families.js) enlarges each family together with its props so the nuzzle, nest and stream stay aligned. The scale factors are visual staging choices. [ride.js](nursery/ride.js) sets the viewing angles for the Jeep and beach. When adjusting scale, verify the landing heights and run the jump checks below.

At [Corythoraptor River](https://amysterling.org/vr/nursery/?stop=6&view=river) wait for both animals to catch up. [riverside.js](nursery/riverside.js) stages all 17 river approaches. [footwork.js](nursery/footwork.js) solves planted feet through turns. Triceratops shoulder weights live in rig.py.

**VR** opens setup help or changes to **Enter VR** on browsers that report immersive WebXR support. **Field guide** opens a card with a profile from the model, period, approximate fossil age, diet, movement and a fossil clue. Choose **Guide** on the WebXR dashboard. Select the card to dismiss it. The [illustrated guide](nursery/guide.html) includes references for each animal.

### Amber and her three young

On the shore Cinnamon investigates shells and Pepper runs along the water. [Dad](https://amysterling.org/vr/nursery/?stop=4&view=visit) cues Cobalt’s entrance from the left. He has a [separate model and rig](nursery/assets/rigs/cobalt.glb), a blue back, gold spots and an orange throat. His standing height is 20% greater than Amber’s. [family_beach.js](nursery/family_beach.js) also controls Amber’s gaze. **Exit beach** is an ordinary link back to the forest and works independently of the animation loop.

For the babies, [down.py](nursery/down.py) smooths the original surface during rigging. [plumage.js](nursery/plumage.js) adds short curved strands with the same skin weights as their roots. Inspect the eyes, crown, shoulder and tail in side light after changing a model.

| Cinnamon | Pepper | Honey |
| --- | --- | --- |
| ![Cinnamon with rust-colored down](nursery/portraits/Cinnamon.jpg) | ![Pepper with dark mottled down](nursery/portraits/Pepper.jpg) | ![Honey with golden down](nursery/portraits/Honey.jpg) |

[![Illustrated reconstruction of Amber and her young at the beach](nursery/rex.png)](https://amysterling.org/vr/nursery/guide.html?stop=4)

[Play](https://amysterling.org/vr/nursery/?stop=4&view=play) brings you close to Cinnamon chasing the dragonfly and jumping onto a log. Pepper hops onto a mossy rock. [Hatch](https://amysterling.org/vr/nursery/?stop=4&view=hatch) replays Honey’s emergence. Choose **Beach** to move the family to the shore, then **Play** or **Hatch** for a close-up. **Jeep** returns to the forest. Down, colors, setting and behavior are artistic interpretations.

[Royal](nursery/royal.js) drives Amber’s 17-joint rig and three 16-joint juvenile rigs, the dragonfly’s four wing pivots, and the timing of the jumps. [Shore](nursery/shore.js) builds the sandy beach with animated breakers, rocks and [CC0 Coast Sand 01](https://polyhaven.com/a/coast_sand_01). Keep the landing surfaces and nest aligned when editing the paths.

The beach loops every 60 seconds. Tap **Dad** to replay the family reunion as Amber comes ashore. Pepper and Cinnamon run to Cobalt and take turns nuzzling under his chin. [Call](https://amysterling.org/vr/nursery/?stop=4&view=call), [Rest](https://amysterling.org/vr/nursery/?stop=4&view=rest) and [Swim](https://amysterling.org/vr/nursery/?stop=4&view=swim) jump into that sequence. Swim has a closer viewpoint. The browser follows Amber until you drag. VR and reduced-motion mode keep a fixed direction. Tap Beach to return to the wide view. The browser needs a gesture for sound. Use headphones to hear where the calls come from.

[jaw.py](nursery/jaw.py) splits the lips on the original Amber mesh when rebuilding with rig.py. [mouth.js](nursery/mouth.js) fits the palate, cheek lining, teeth and tongue to that seam. [tide.js](nursery/tide.js) sets her path and poses. Keep the sand slope in shore.js aligned with her depth calculation. [surf.js](nursery/surf.js) synthesizes the waves, splashes, footfalls and family calls locally. If you retime the beach, adjust the audio cues as well. The swimming stroke, family behavior and voices are speculative.

[Leap](nursery/leap.js) calculates the two youngsters’ squat, toe release, flight and braking in metres and seconds. The 9.81 m/s² trajectory uses the pelvis as an approximation for the centre of mass. The timing is an animation choice. If editing the rig or props, run `python check_rigs.py` in the nursery directory and `await import('./check_jumps.js')` in the browser console on a freshly loaded nursery page. Check both landings and the return jumps. For Amber, inspect the raised chin during Swim, the open jaw during Call and both sets of toes during Rest.

## Late Cretaceous landscape

[![Corythoraptor mother and chick seen from the Jeep among tree ferns](nursery/forest-preview.jpg)](https://amysterling.org/vr/nursery/?stop=6)

The 18 clearings share a reconstructed floodplain. [Valley](nursery/valley.js) blends scanned soil and leaf litter, lights the scene and shades the water using a dawn panorama. [Woodland](nursery/woodland.js) places the trees, rocks, logs and bankside horsetails. [Understory](nursery/understory.js) builds curved fern fronds and fallen leaves. The [shared botany module](cretaceous/botany.js) supplies tree ferns and cycads with a lighter mesh option for the Jeep route.

Modern scans serve as visual analogues for Late Cretaceous vegetation. See **Help → Credits** for the Poly Haven sources. The mirror uses a fixed landscape texture. When changing plant placement, check the mobile view, ground teleport, side and baby cameras as well as the moving Jeep. Test performance on a physical headset before drawing conclusions from desktop render statistics.

**Watch the families** — At stops 2 and 6, the mothers plant each foot in turn as they walk toward their young. The Triceratops calf’s wandering loop curves toward the Jeep to clear its mother’s feet. Tap **Jeep** while seated to replay the startle, dash behind the mother and walk back. **Baby** starts a close-up of the youngster exploring. The babies take short walks and pause to look around between encounters. At [Triceratops](https://amysterling.org/vr/nursery/?stop=3), Mom takes a brisk stride toward the Jeep, then lowers her beak as the calf lifts its nose to nuzzle her. Tap **Baby** to replay the greeting up close. [Reunion](nursery/reunion.js) times the greeting using the scale of the two rigged models. These encounters are imagined behaviors. Pinch or use the mouse wheel to zoom up to 4× in a browser. Tap the zoom indicator to reset. [Zoom](nursery/zoom.js) leaves headset optics unchanged.

**River and sound** — Choose **River** to meet a youngster by the shallows. At T. rex choose **Follow to beach** when Amber starts walking. The nest stays in the forest. Use **Jeep** to return. Forest sound starts with the first interaction. **Sound** toggles it. With headphones you can hear where the river, vegetation and distant calls are as you turn. The calls are synthesized interpretations. The VR dashboard includes both controls.

[Air](nursery/air.js) animates drifting mist, light shafts, pollen and dragonflies. [Tracks](nursery/tracks.js) supplies footprint relief to the mud shader. The river shader approximates refraction into a textured bed, with a dawn panorama for reflections. [Sound](nursery/sound.js) uses Web Audio spatial panners. The vegetation combines repeated models with procedural variation in size, color, curvature and motion. The plant groups are visual reconstructions of Late Cretaceous habitats.

## Development guide

Serve the repository root so relative imports and shared assets resolve. No build step is required for this tour.

```sh
git clone https://github.com/amyleesterling/amysterling.git
cd amysterling
python3 -m http.server 8000
```

Open [the local tour](http://localhost:8000/vr/nursery/) and [the local collection](http://localhost:8000/vr/). Use an HTTPS deployment for headset testing. A headset’s localhost points to the headset itself.

- [ride.js](nursery/ride.js) controls driving, camera positions, orbiting, teleportation, loading and transitions. [jeep.js](nursery/jeep.js) builds the cabin and [valley.js](nursery/valley.js) builds the landscape.
- [families.js](nursery/families.js) defines the stops and drives the skeletons. Web-sized source meshes remain in assets. The tour loads [40 skinned GLBs](nursery/assets/rigs) with linked leg joints, two neck joints and a separate skull. Eleven use JavaScript animation. Rebuild those with `python vr/nursery/rig.py` from the repository root with NumPy installed. Run `python vr/nursery/check_rigs.py` to validate all 39 embedded skins. [Legs](nursery/legs.js) uses inverse kinematics with fixed limb lengths. The young bipeds have separate knee, hock, foot and toe motion. The Triceratops calf has four independent toe hinges. Cinnamon and Pepper transfer weight between six alternating foot placements per turn. Their leaps have a crouch, a ballistic arc with tucked legs and a bent-knee landing. Recheck both foot heights on the log and rock if changing either prop. [Arrival](nursery/arrival.js) sets the timing and paths for each family. Refit the landmarks if the geometry changes. [animals.js](cretaceous/animals.js) supplies the T. rex hatchling and nest behavior. Only the separate original Cretaceous encounter uses AnimalAnimator’s adult and Mint’s baby. The Jeep tour uses Honey’s own rig in the half shell.
- [enter.js](enter.js) handles WebXR entry. [cockpit.js](nursery/cockpit.js) handles the in-world dashboard, controller rays, grip and pinch input. Keep the immersive controls usable without desktop overlays.
- Preserve realistic scale and grounded feet. Inspect limbs, folded wings, joints, posture, eyes and faces from both sides, front and rear. Check every close-up for clipping. Improve blinking, weight shifts and affectionate interactions as the rigs evolve.
- Keep browser, touch and Quest controls working together. Retain instant travel and avoid forced head turns. Profile texture memory, draw calls, geometry and frame rate on Quest before increasing scene complexity.

### Asset inventory and Meshy

Maintain the [visual inventory](https://interactive-worlds-two.vercel.app/inventory/#families) in [Interactive Worlds](https://github.com/amyleesterling/interactive-worlds/tree/main/inventory). Include thumbnails, source links, licensing, rig and animation status, and missing assets. Preserve third-party credits, including the AnimalAnimator.com T. rex attribution and CC BY 4.0 license in the tour.

[The Animal Game](https://github.com/amyleesterling/the-animal-game) holds the GitHub Actions setup for Meshy. The [tagged generation workflow](https://github.com/amyleesterling/the-animal-game/tree/little-giants-meshes-v1) contains the six references and generation script. The workflow reads the GitHub environment secret named `MESHY_API_KEY`. Keep the key in GitHub Actions and out of browser code, commits, logs and chat.

**Meshy usage** — The six dinosaurs used 180 credits. Three [forest specimens](https://github.com/amyleesterling/the-animal-game/tree/little-giants-forest-v1) used another 90 credits in [this generation run](https://github.com/amyleesterling/the-animal-game/actions/runs/49455756125). The combined cost for these nine Little Giants assets was 270 credits. Raspberry Mango is tracked separately. The [T. rex family run](https://github.com/amyleesterling/the-animal-game/actions/runs/49561339084) used 120 credits for four models, bringing the Little Giants total to 390. The [full resolution meshes](https://github.com/amyleesterling/the-animal-game/tree/other-lives/rex-models/models) and [reference images](https://github.com/amyleesterling/the-animal-game/tree/little-giants-rex-v1/references) are archived separately.

### Test and release

1. Test the standalone tour and the embedded collection in desktop and phone layouts. Drive through all 18 stops, switch to instant travel, try all viewpoints, teleport, orbit, hatch the egg and restart.
2. Check VR entry and exit, dashboard readability, trigger, grip, hand pinch, teleport accuracy, seated height and motion comfort on a physical Quest. Report simulated input separately.
3. Commit focused changes, preserve working experiences and deploy the appropriate repository. The main site publishes from `main` through GitHub Pages. Verify the public page, model downloads and interactions, then share clickable test links.

**Last verified at the original Jeep release** — Chromium passed desktop and mobile-sized checks. Simulated WebXR controller and pinch events passed. Physical Quest performance, hand tracking and comfort still need testing.

## Roadmap

1. Improve dinosaur animation, anatomy, faces, vegetation and lighting.
2. Refine the Jeep ride, teleportation and headset comfort.
3. Build Puffin Airport.
4. Expand Cheetahs & Cubs.
5. Expand the magical unicorn world.
6. Develop additional wildlife ecosystems and keep the VR collection and inventory current.
