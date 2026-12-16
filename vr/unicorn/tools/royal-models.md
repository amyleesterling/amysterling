# Export the royal models

Use these tools after changing a rig, a coat, the feathers or the coach. They build five self-contained GLB 2.0 files from the same 3D assets and animations as the game. The export uses local files and a WebGL 2 browser. It makes no Meshy requests and spends no credits.

| File | Scene scale | Actions |
| --- | ---: | --- |
| Maribel.glb | 2.18 | Welcome, Walk, Gallop |
| Dawn.glb | 2.41 | Flight, Unfurl, Walk, Gallop |
| Dusk.glb | 2.47 | Flight, Unfurl, Walk, Gallop |
| Pearl-Coach.glb | 1 | Arrival, Board, Flight, Alight |
| Ondine.glb | 2.14 | Swim, Dive, Pearl Ballet |

## Build

Use Node 24, Python 3 and a Chromium browser. Run the following from the repository root to serve the local game.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

In a second terminal, start at the repository root. If you have a suitable Chromium installed, set `CHROMIUM` to its full executable path and skip the browser installation.

```sh
cd vr/unicorn
npm install --prefix tools --no-save --no-package-lock @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.5.1 sharp@0.35.6 mikktspace@1.1.1 gltf-validator@2.0.0-dev.3.10 playwright@1.62.1
./tools/node_modules/.bin/playwright install chromium
node tools/royal-coats.cjs
node tools/royal-models.mjs
```

The output folder is `.preview/Royal-Models/`. Use `MODEL_DIR` to choose another export folder and `BAKE_DIR` to move the intermediate PNG files out of `.preview/coats/`. If you serve the project on a different port, set `VALE_URL` to the local unicorn directory, including the trailing slash.

For one character, pass its lower-case name to both commands. After changing only an animation, reuse the existing coat. The coach always needs just the second command.

```sh
node tools/royal-coats.cjs ondine
node tools/royal-models.mjs ondine
node tools/royal-models.mjs coach
```

## Review

Open a file in Blender or a glTF viewer. Play one action at a time. In Blender a single animation can appear as separate object, armature and shape key tracks. Maribel’s smile uses a shape key. For the dance, play `The-Pearl-Ballet.mp3` from the first keyframe of **Pearl Ballet**. The music file is copied with Ondine.

Scale the outer group once by the value in the table to match the metre scale of the game. Each GLB also records that number in `sceneScale` in the glTF root extras. In the original data, Y is up. The coach faces −Z, the characters face +Z. Turn the horses half a revolution around Y to face the same way as the coach. Blender converts the axes when it imports the files.

## What travels with each file

- [Royal coats](royal-coats.cjs) runs the shader over each mesh in texture coordinates. It keeps the open eyes and coat colour. [Royal eyes](royal-eyes.mjs) transfers the lid shading into the mesh normals and surface textures. Two dedicated patches keep the irises on Maribel’s face continuous across texture seams. If you resculpt a head or replace its UVs, check these masks and their coordinate ranges before exporting.
- [Royal models](royal-models.mjs) keeps the skinned legs, feather joints, coronets and tail bows. Each Pegasus carries a harness and two trace anchors. During play the game connects the moving anchors to the carriage. The coach export includes the suspension, four turning wheels, door and retractable steps.
- Ondine carries her full 32-second path in **Pearl Ballet**. The short swimming clips play in place. The live scene adds the school of fish, ribbons of light and shifting highlights on the silk fins.
- The files use standard materials and embedded JPEG and PNG textures. The game supplies blinking, voice timing, the palace light and camera movement. The exporter checks the expected clip count and validates every file with the Khronos glTF Validator before replacing an earlier copy.

Keep the smaller game assets in `assets/` for web delivery. These portable copies are intended for animation review and editing.
