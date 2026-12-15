# Cloudberry Vale

[Play](https://amysterling.org/vr/unicorn/) · [Embedded collection](https://amysterling.org/vr/?world=unicorn) · [Shared VR guide and Meshy workflow](../README.md)

![Briar bends to meet Thistledown at Wildrose Falls](wildrose.jpg)

## The hidden herd · December 15, 2026

| Destination | Residents | Try this |
| --- | --- | --- |
| [Cloudberry Meadow](https://amysterling.org/vr/unicorn/?place=meadow) | Raspberry Mango and Coco | Pet both to compare their magic. Turn on Moonlight and Paint light. |
| [Wildrose Falls](https://amysterling.org/vr/unicorn/?place=grove) | Briar and Thistledown | Look behind pink flowers on the right, tap the foal or choose Find foal. Open Explore and choose Nuzzle. |
| [Starlight Grotto](https://amysterling.org/vr/unicorn/?place=grotto) | Vesper and Prism | Pet Vesper for falling stars, then listen to Prism’s chord. |
| [Pearl Lagoon](https://amysterling.org/vr/unicorn/?place=lagoon) | Nereid | Swim along, offer a sea grape and watch the bubbles. |
| [Ribbon Isles](https://amysterling.org/vr/unicorn/?place=sky) | Lark | Walk or teleport across two rainbow bridges. Fly with Lark follows a 22-second loop in the browser. |

**Explore** changes habitats and shows the selected friend’s story. Walking, jumping, food breaks, play and meetings also happen on their own. Pair friendships grow through tag and nuzzles. Watch for the second friend to respond to a pat once they have bonded. The foal discovery and pair progress live in local storage under `vale.daisy` and `vale.bond.*`. Storage is optional. The URL accepts a place or a friend ID such as `?friend=prism`.

Drag to orbit, pinch or scroll to zoom. Tap the ground to stand there, then drag to look around. On desktop use WASD or arrows to walk. Recenter or Escape returns to the establishing view. Ride uses a third-person camera following an adult’s path. Use Dismount to exit. Sound begins after input and the music button mutes it.

**Quest** uses the existing local reference space. Use the controller trigger on a unicorn to greet, grip to leap and A/X to change friends. Hold the trigger away from the landing area to paint. Point at the mint ring and select to teleport. Hold up an open hand to greet, bring fingertips near a head to pet or aim and pinch to feed. The sign on the left travels to the next habitat and offers pet, feed, leap, friend and lighting controls. The sign moves with the teleport origin. Ride and automatic camera motion are browser-only for comfort.

## Code map

- [meadow.js](meadow.js) loads a destination into a new group while the old one stays available. It disposes old GPU resources after success. Keep the shared Three.js import map. Reuse [enter.js](../enter.js) for XR entry.
- [atlas.js](atlas.js) owns character and habitat data. [herd.js](herd.js) handles spacing, independent pace, animation phases, delayed bites, play and the family encounter. [magic.js](magic.js) builds the feather fans and spell particles. [chimes.js](chimes.js) uses positional Web Audio sources.
- [kingdom.js](kingdom.js) handles the panorama, animated lake, flower beds and time of day. [habitats.js](habitats.js) defines geometry, landing limits and the flight spline. The sky islands, bridges, nearby waterfall, crystals and kelp have geometry. Distant palaces and the forest canopy are generated panoramas. Destinations load separately. [Poly Haven grass](https://polyhaven.com/a/grass_ground) and [moss rocks](https://polyhaven.com/a/rock_moss_set_01) are CC0. The magnolia is a shared [Little Giants model](https://github.com/amyleesterling/the-animal-game/tree/little-giants-forest-v1).
- [raspberry.js](raspberry.js) fits separate normalized landmarks for each of seven sculpts. The runtime uses 18 bones, including an animated crest and four three-joint legs, plus jaw and eyelid morphs. The stride changes into a gallop during games. Check all four hoof contacts and both eyes before changing the GLBs. [Coco](meshy-unicorn.js) retains her original rig code.

## Assets and accounting

The project’s M10 precedent used Meshy 7.5 for shape and Meshy 7 for textures. Six original generated references went through the same GitHub environment using 2K PBR and a 58,000 triangle target per model. Each successful log recorded 30 credits, 180 total for this expansion. No API key belongs in this project. Preserve the outputs before the 90-day Actions expiry on March 15, 2027. Use the assets under the owner’s Meshy terms.

| Source references and recipe | Original GLBs and turnarounds |
| --- | --- |
| [Briar, Thistledown, Vesper](https://github.com/amyleesterling/the-animal-game/tree/1458f3864fa7ba955b852c6d6a5e89855500097f/references) | [Generation run](https://github.com/amyleesterling/the-animal-game/actions/runs/49549669434) |
| [Prism, Nereid, Lark](https://github.com/amyleesterling/the-animal-game/tree/fdbdf95ea9bc363db6bea01d7da30181c0fc02d4/references) | [Generation run](https://github.com/amyleesterling/the-animal-game/actions/runs/49550139930) |

Runtime files embed WebP at 1536 px for albedo and 768 px for the other maps. Use glTF Transform and Sharp to re-encode with quality 90 and 78 respectively. Keep coordinates unchanged. The character art and environment plates were generated for Cloudberry Vale.

## Verification and next work

Serve the repository root with `python3 -m http.server 8000`. Open [the local scene](http://localhost:8000/vr/unicorn/). The optional [smoke test](smoke.cjs) needs Playwright and Chromium. Run `node vr/unicorn/smoke.cjs` from an environment with those installed. The static site needs no build.

Desktop Chromium and emulated touch checks cover all five destinations, the family meeting, food, spells, lighting, zoom, riding and flight. Controller and hand events were simulated. Lower detail reduces foliage, pixel ratio and shadow work on small or coarse-pointer devices. Only one resident group animates. Measure actual Quest frame timing, memory, controller and hand accuracy, and comfort before raising budgets. On real phones check hot reloads, rotation, audio and tab resume. Inspect hoof sliding at turns, collisions during social encounters, blink alignment, and folded wing transitions. Improve independent steering and add more family groups next.

## Original models

Coco comes from [Coco’s original game](https://github.com/amyleesterling/cocos-pooping-unicorn-game/tree/59b7e55). The original 180,000-triangle GLB, fitted eyelids, facial animation and skeleton are preserved upstream. This scene uses a 98,786-triangle derivative with WebP textures. From the original, use glTF Transform CLI 4 simplify with ratio 0.36 and error 0.0005, then webp with quality 90. The fitted landmarks are model-specific.

## Raspberry Mango Ombré

Raspberry Mango (reference M10) was generated from the supplied reference through [this single Meshy job](https://github.com/amyleesterling/the-animal-game/actions/runs/49447195871). Its output archive has a 30-day retention period. Preserve it separately for future edits. The 4K remeshed file has SHA-256 `8c3bb859c1e2e47fd042e3ab24fe2a31a05eeec46522fad9a555058b77170163`. Both the source and the 2K WebP version have 85,000 triangles. The source has three embedded images, no skin and no animation clips. The [runtime rig](raspberry.js) builds 18 bones, with separate joints for each leg, a two-part neck and head chain, breathing, crest and tail motion, blinking and a chewing morph. Landmarks are normalized to standing height with forward along +Z. The leg solver targets a stance and swing cycle and tucks the hooves during jumps. Refit the landmarks if the sculpt changes. Use the model within the owner's Meshy terms.
