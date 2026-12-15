# Preparing and checking a unicorn

The browser reads the rigged GLBs directly. These tools are only for artists and developers changing a mesh. Run them in a separate staging directory. Each command below assumes `VALE` points to the absolute path of the repository’s vr/unicorn directory.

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

The editable Blender files contain the deformation skeleton and two actions. The live game adds the mouth, eyelids, duck and doughnuts, wing fans and interaction effects. Keep those separate when editing the skin.
