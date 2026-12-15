# Cloudberry Vale

[Play Cloudberry Vale](https://amysterling.org/vr/unicorn/) · [Browser and VR controls](../README.md#how-to-play-cloudberry-vale)

![Raspberry Mango and Coco in daylight](vale-preview.jpg)

Coco comes from [Coco’s original game](https://github.com/amyleesterling/cocos-pooping-unicorn-game/tree/59b7e55). The original 180,000-triangle GLB, fitted eyelids, facial animation and skeleton are preserved upstream. This scene uses a 98,786-triangle derivative with WebP textures. From the original, use glTF Transform CLI 4 simplify with ratio 0.36 and error 0.0005, then webp with quality 90. The fitted landmarks are model-specific.

The two unicorns share a meadow and a closed walking circuit. The [herd controller](herd.js) advances the walk cycle by distance travelled and alternates apple breaks with cloud leaps. The browser camera frames a selected friend or widens for a jump. In immersive mode the origin stays relative to the viewer. Confirm scale, reach, hand input and frame timing on a headset before calling this Quest-tested.

[Kingdom scenery](kingdom.js) uses the shared Three.js library, meadow geometry, [Poly Haven CC0 grass](https://polyhaven.com/a/grass_ground), generated landscape art, the existing night sky, animated water and cloud sprites. The castle and floating islands are distant scenery.

## Raspberry Mango Ombré

M10 was generated from the supplied reference through [this single Meshy job](https://github.com/amyleesterling/the-animal-game/actions/runs/49447195871). Its output archive has a 30-day retention period. Preserve it separately for future edits. The 4K remeshed file has SHA-256 `8c3bb859c1e2e47fd042e3ab24fe2a31a05eeec46522fad9a555058b77170163`. Both the source and the 2K WebP version have 85,000 triangles. The source has three embedded images, no skin and no animation clips. The [runtime rig](raspberry.js) builds 18 bones, with separate joints for each leg, a two-part neck and head chain, breathing, tail motion and a chewing morph. Landmarks are normalized to standing height with forward along +Z. The leg solver targets a stance and swing cycle and tucks the hooves during jumps. Refit the landmarks if the sculpt changes. Use the model within the owner's Meshy terms.
