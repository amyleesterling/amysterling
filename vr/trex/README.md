# The T. rex family

[Walk with the family](https://amysterling.org/vr/trex/?view=walk) around Cobalt Point. About half a minute in, look for the Triceratops skull and the little ones trying the loose ribs. The full walk loops in 98 seconds. [Hop out to the point](https://amysterling.org/vr/trex/?view=rocks), then use **Hop back** and follow the outer rocks to shore. **Back to beach** is always available on the rocks.

[Meet the family](https://amysterling.org/vr/trex/) opens directly at Amber’s nest. **Hatch** brings Honey out of the shell. **Chirp** gets an answer from the youngsters. **Follow** takes the Jeep to the water, or choose **Beach** to skip the ride. Try **Dad** for Cobalt’s arrival. **Meadow** replays just the parents and youngsters crossing the creek.

A first tap or keypress enables the calls, footsteps, shell, breeze, stream, insects and surf. Hold the speaker or press **B** to balance Animals, Habitat, Guide and Music. The score starts off on each visit. Turn up Music for the theme and *Sunbreak* in the meadow. The electric Jeep is quiet. Open the field guide to hear the dinosaur’s name.

Drag to look around, pinch or scroll to zoom, and tap open ground to step out. Open **More** to follow Amber’s scent trail, try the stepping stones, reset or continue to the full safari. On the stones, tap a footprint, use Hop and Back, or press W and S. In a headset, point and pinch or use the controller trigger.

## Sharing a view

Link to this page with `?view=hatch`, `?view=visit`, `?view=scent`, `?view=rocks`, `?view=meadow` or any key in [moments.js](moments.js). Add `guide=1` to open the field notes. The page updates its own URL when a visitor chooses a view.

## Development

Serve the repository root over HTTP and open `/vr/trex/`. The base URL points at [nursery](../nursery/) so the zoo’s rigs, textures, calls and Jeep work without copying assets. The player has its own clock, cameras, controls and navigation. The original hatchling and full zoo keep their own entry points.

Run `await import('/vr/trex/check_family.js')` in the browser console on the family page. This checks all the views using real models and verifies the timing of calls and impacts. Also try sound, pause, mute and the return from the meadow on a touch device. Test WebXR on a headset over HTTPS.

## Private studio export

The [web pass](../../_dino-pass/README.md) checks purchases on the server. The offline export is a private studio copy with embedded media. Keep it out of the public site and customer downloads. To build a single HTML file with local models, sounds, fonts and images, run the following from this folder with Node.js and npm. The bundler lives in a temporary directory.

```sh
export_dir="$(mktemp -d)"
cp pack.mjs "$export_dir/"
npm install --prefix "$export_dir" esbuild@0.25.12
node "$export_dir/pack.mjs" "$export_dir/T-rex-family.html"
```

Open the file in a WebGL 2 browser. The full zoo, illustrated guide and hosted VR link require a connection. If the shared asset lists change, update [pack.mjs](pack.mjs) and test both mobile and desktop with the network disabled.
