# Preparing and checking a unicorn

The browser loads the rigged GLBs and animates them in [raspberry.js](../raspberry.js). Run the following checks from `vr/unicorn`. Only the asset preparation steps need a staging directory.

### Checking the live rig

With Node 24, run these checks against the site files.

```sh
node rig/check.mjs
node rig/check-motion.mjs
node rig/check-pony-flex.mjs
```

The first checks the shipped assets and joint paths. The second loads all seventeen detailed skins through the game’s loader, omitting images and materials in memory. It checks the live weights, positions of skinned sole vertices during walking, galloping and turns, support during a fast pivot, a paused frame and each animal’s rest gestures. It also samples both eye masks and the muzzle, including the four lightweight visitor skins. All three regions should follow the head during a turn. The jaw still has its own morph target for chewing and speech.

The stretch check compares the same triangle edges at rest and in eleven poses, including four points in a gallop, two in a walk and the full nuzzle. It samples one winding of shared edges at least 0.002 times standing height. It bounds peak stretch and compression, then counts edges above 160% or below 55% of their original length. Inspect the face, hair, limb bends and coat seams in motion as well.

The third check watches Sprinkles and Mallow as they tuck their legs against their short bodies. It measures the area and facing direction of the skin around their knees, hocks and upper legs across 128 poses per pony. A patch that flips relative to its joints indicates a fold that the edge lengths alone can miss.

With Playwright and Chromium installed, serve the repository root on port 8000 and run the browser test. Set `VALE_URL` to the full game directory URL with a trailing slash for another server, or `CHROMIUM` to a local Chromium executable.

```sh
node rig/check-herd.cjs
```

This renders the nine habitats’ residents, checks treats and leaps, and exercises ten visiting animals through both levels of detail. For each of the seven pairs, the reported gaps estimate contact in three poses by projecting skinned head vertices onto a grid perpendicular to their approach. Negative values indicate overlap in the same grid cell. This is a coarse check. Look closely at the horns and muzzles when adjusting either pose.

### Tuning movement and expression

- [skin.js](skin.js) refines the weights once when a model loads. Keep the soles rigid. The pastern, knee, hock and throat transitions use the supplied joint order and bind positions. Use the measured lip coordinates in mesh space. The four strongest influences blend across each joint with 16-bit normalized weights. The visitor meshes retain floating-point weights. The terrestrial GLBs keep their original data on disk. The Pegasus builder applies these corrections before blending the scapula into the shoulder.
- [gait.js](../gait.js) solves a fixed chain per limb. Supply `track` in the coordinate system where a print should stay still. Advance `cycle` by distance divided by `height * stride(run)`. Include the arc through a pivot. Each step accounts for the actual change in heading and position. Long frames use intermediate steps for the prints. The spine lowers if an extended leg would exceed its reach. For sustained flight, raise both `tuck` and `air` from zero to one.
- [manners.js](manners.js) controls pace, step height, blink timing, idle gestures and head angles. `rest` measures seconds since stopping. `pause` fades the gesture out. Browsing and feeding stay within the neck’s range. [herd.js](../herd.js) brings the treat to the lip and positions the pairs for their different touches.
- [lids.js](lids.js) shades the two lids and curved lash directly on each painted eye. Its projection coordinates use the centered mesh in thousandths of standing height. When replacing a head, fit each side separately and check the depth gate against the forelock. Inspect open, half closed and closed eyes from both sides and the front.

### Asset preparation

Set `VALE` to the absolute path of the repository’s `vr/unicorn` directory. Work in a separate staging directory.

### Rose

Download the maribel artifact from [the Golden Blossom run](https://github.com/amyleesterling/the-animal-game/actions/runs/49718954938) into models/maribel. Copy compress.mjs into a clean staging directory with the dependencies below. The main coat is retained at 2048 px. The shoulder and face transforms in pose.py use separate frames so her head can turn freely while walking. The flower follows the head. Her gaze, eyelids and jaw use the surface of the original model.

```sh
node compress.mjs maribel
python3 "$VALE/rig/pose.py" maribel
python3 "$VALE/rig/bind.py" maribel
node "$VALE/rig/animate.mjs"
```

Inspect animated/maribel.glb from both sides, then check the runtime expressions in the invitation and at the garden.

### Sprinkles and Soft models

Use the five source downloads in [this run](https://github.com/amyleesterling/the-animal-game/actions/runs/49585485937) or Cloudberry-Soft-Rigs.zip. Extract the masters into models/NAME/NAME.glb. Sugarplum is the source filename for the current Sprinkles. In a staging directory, copy compress.mjs, pose.py and eyes.mjs from this directory. Use glTF Transform core and extensions 4.5.1, Sharp 0.35.6, NumPy 2 and SciPy. Run these commands in order.

```sh
node compress.mjs sugarplum sprout cloudberry honeybee sakurabloom
python pose.py sprinkles sprout cloudberry honeybee sakurabloom
node eyes.mjs
python "$VALE/rig/bind.py" sprinkles sprout cloudberry honeybee sakurabloom
node "$VALE/rig/animate.mjs"
python "$VALE/rig/ears.py" animated/sprinkles.glb sprinkles.glb
```

Pose preparation aligns the body and head separately, transforms normals and fits the orbital surface. Run the eye texture bake once after posing. Do not apply the old runtime head rotation. In the game, compare an open-eyed front view to the center portrait in Drive and inspect the profiles, pet blink, chewing, crown and nose contact in motion. The GLBs contain both gait actions. Browser code adds facial motion and the accessories.

Use the final sprinkles.glb in the staging directory for the game and Blender. The ear pass runs once on the 45,352-vertex Sugarplum rig after the eye bake and skin binding. It fills the low attachments, adds the inner ear color and binds both ears to Poll. Recheck the landmarks and UVs if the source changes.

### Distant visitors

Run `node rig/distance.mjs` from vr/unicorn with glTF Transform core, extensions and functions 4.5.1, Sharp and meshoptimizer 1.2.0 available. The script produces four WebP-textured skinned models in assets/far. These use procedural posing in the game, so only the detailed files need the baked Blender clips. Verify the joint count, compare both silhouettes and watch each visitor walking through the detail transition before publishing.

### Full herd

1. Populate `originals/` with the nine returning **unskinned** models from [the previous release](https://github.com/amyleesterling/amysterling/tree/7ca82de292d5ea75e4617d4fc6d7fab9b8a3d63d/vr/unicorn/assets). Use the filenames in [landmarks.json](landmarks.json). Skip the old Sprinkles, using the five prepared originals above.
2. Put the unbound originals for sunberry and cococurl from [the pair run](https://github.com/amyleesterling/the-animal-game/actions/runs/49577156347) in the same directory. For matching runtime compression, convert the textures with glTF Transform and Sharp using WebP 1536 at quality 90 for base color and WebP 768 at quality 78 for other maps. Preserve coordinates and topology. The script expects these Meshy files with positions in accessor 0 and triangle indices in accessor 3.
3. Run `python "$VALE/rig/bind.py"` with NumPy 2 and SciPy. It writes to `bound/`. Matching uses four separate lower leg surfaces and the measured feet. The upper weights follow distances along the mesh. UV duplicates share weights and the four strongest influences are normalized to a byte sum of 255. Soles are individually grounded. Check the cut height and all landmarks when changing a model.
4. With Node 24 run `node "$VALE/rig/animate.mjs"`. This creates `animated/` with two looping in-place actions. The live solver and baked actions use the same joint geometry. Copy the reviewed GLBs to assets. Bump the import and model query versions together.
5. Run `node "$VALE/rig/check.mjs"` on the actual site files. This checks the hierarchy, skin attributes, weights and stance paths at 240 phases for each of three speeds on flat ground. It does not measure real headset performance or certify that every rendered triangle stays clear of another.
6. Run [smoke.cjs](../smoke.cjs). Inspect Sprinkles from the front and the side during walking, turns, jumping and landing. Check Coco and Raspberry Mango at both ends of the orbit, in a nuzzle and in the embedded player. Inspect the rear view in all nine stops for seams. Use the original mobile and Quest controls.

Each landmarks entry gives game height, body center Z, base of neck Z, poll Z and Y, lip XYZ, tail root Z, the four leg landmarks, eye Y and Z and center X. Coordinates are in standing heights, measured from the bottom and the rear, with +Y up and +Z forward. Leg entries contain X, proximal Z, knee or hock Z and distal Z, in left front, right front, left hind and right hind order. Keep facial landmark values in raspberry.js aligned with this file.

The editable Blender files contain the deformation skeleton and two actions. The live game adds the mouth, eyelids, duck, doughnuts and interaction effects. Keep those separate when editing a unicorn skin.

### Dawn, Dusk and the pearl coach

The two Pegasi are independent files in [assets/coach](../assets/coach), derived from the Vale's Solstice and Vesper anatomy. Each has a new coat, forelock and a feathered flight rig. The folded rest pose, rising shoulders, elbow, wrist, finger, primary flight feathers and flexible tips are part of the skinned asset. Each GLB contains Walk, Gallop, Flight and Unfurl clips. [The clip builder](refit-clips.mjs) samples the ground controller with the same limb pivots and 16-bit skin weights used by the browser. The game uses the same controller to set the phases of the beat and the transition into a glide. Each crown follows the head, each collar and its two trace rings follow the spine, and the tail bows follow their docks.

From vr/unicorn, use Node 24, NumPy, SciPy and Pillow to rebuild the pair locally. Supply a working directory for the intermediate texture and geometry data.

```sh
python3 rig/pegasus-coats.py /tmp/skies
python3 rig/pegasus-maps.py /tmp/skies
node rig/build-pegasi.mjs /tmp/skies
node rig/check-pegasi.mjs
node rig/check-procession.mjs
```

[Rose’s procession planner](../royal-steps.js) schedules alternating diagonal footfalls by the distance each hoof travels, including when she turns on the spot. The procession check samples her arrival and both Pegasi at 9, 24 and 60 frames per second. It checks planted feet, takeoff, the collar rings and a long wait before boarding.

With the site running and Playwright installed, set VALE_URL to the local /vr/unicorn/ URL and run `node rig/check-coach.cjs`. This loads both flight skins, samples the gap at the wingtips on departure and arrival and checks the wheel motion, moving door and camera path. Run `node rig/check-journey.cjs` for voice, simulated headset and navigation checks. The coach itself is built from [parametric surfaces](../opal-coach.js). Rebuild the door carving separately using `node tools/herald.mjs` with glTF Transform core and meshoptimizer available.
## Lark over the islands

Lark has no wings. The original file also had two folded wings welded under the mane and along the hips. [The refit](lark.py) removes both, fills the four joins with a weighted skin and extends the three texture maps without shrinking the old UV islands. The new wings on the carriage horses are independent of Lark.

```sh
git show 0835e3131f:vr/unicorn/assets/lark.glb > /tmp/folded.glb
python3 rig/lark.py /tmp/folded.glb assets/lark.glb
node rig/check-motion.mjs
node rig/check-ribbon.mjs
node rig/check-soar.mjs
```

Run these from vr/unicorn. Rebuild the coach seal with `node tools/herald.mjs` if Lark’s shape changes. The skin test checks all 127 joins while walking and in flight. The route test measures the camera path from five grazing positions, in two aspect ratios.

## Ondine

Start with the [approved mer-horse mesh](https://github.com/amyleesterling/the-animal-game/actions/runs/49817096510) in its original coordinate frame. The optimized game file is already in the repository. Rebuilding from the archived source is offline and uses no generation credits. The packer uses Node 24, glTF Transform core and extensions 4.5.1, and Sharp. The fitter uses Python 3 with NumPy and SciPy.

```sh
node rig/pack-ondine.mjs /tmp/ondine.glb /tmp/pearl.glb
python3 rig/ballet.py /tmp/pearl.glb /tmp/bound.glb
node rig/animate-ondine.mjs /tmp/bound.glb assets/ondine-ballet.glb
node rig/check-ondine.mjs
node rig/check-swim.mjs
```

Run these from vr/unicorn. The fitter solves weights on the welded surface, then copies the same four joints and 16-bit weights to each UV split. It stores a separate four-channel mask for the curl, fin, tail and mane. The game uses that mask and the original vertex coordinates for the eyelids and shifting highlights. The GLB contains the Swim and Dive clips. Live turns, feeding, blinks and following a visitor use the controls in `ondine.js`.

### The Pearl Ballet

Run `node rig/check-ballet.mjs` from `vr/unicorn` to sample the skinned model in Nacre Hall. The check covers framing and clearance above the mosaic and between the columns in seven screen shapes with regular and reduced motion. `node rig/check-regions.cjs lagoon` checks the controls and the return to the cove in Chromium.

The dance follows [a 32-second score](../tools/pearl-ballet.py). Run `python3 tools/pearl-ballet.py` with NumPy, SciPy and FFmpeg to render it. Keep the length in sync with [the choreography](pearl-steps.js).

## Rose’s Pose Book

Run `node rig/check-pose-book.mjs` from `vr/unicorn` with Node 24 to check the 32 web models against `poses/cast.js`. The test checks every vertex’s joint indices and weight sum, then samples the animated skin throughout each clip to verify movement and the return to rest.

For a release, set `VALE_STUDIO` to the local folder of numbered GLB exports from Blender, starting with `01 Gingham.glb`. The same command will check every action against its studio export, comparing the world transform of each joint at 30 frames per second. If a clip or bone differs, rebuild the web model and refresh its version in `poses/cast.js`. The studio files stay outside the public repository.

With Playwright and Chromium installed, serve the repository root on port 8000 or set `VALE_URL` to the game directory including the trailing slash. Set `CHROMIUM` to the browser executable if needed.

- `node rig/check-visitors.cjs` checks the 31 visitor links, skin motion, framing, replay and return to the map. Supply keys such as `gingham pippa` for a subset. Set `VALE_CAPTURE` to a screenshot filename prefix to render each visitor.
- `node rig/check-visitor-sign.cjs` exercises controller and hand input with simulated eye positions, including manual recentering.
- `node rig/check-owlet.cjs` checks the separate owlet encounter in three screen shapes.
