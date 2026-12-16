# The T. rex family

[Meet the family](https://amysterling.org/vr/trex/) opens directly at Amber’s nest. **Hatch** brings Honey out of the shell. **Chirp** gets an answer from the youngsters. **Follow** takes the Jeep to the water, or choose **Beach** to skip the ride. Try **Dad** for Cobalt’s arrival. **Meadow** replays just the parents and youngsters crossing the creek.

A first tap or keypress enables sound. The speaker toggles the calls, footsteps, shell, Jeep, wind and surf together. Drag to look around, pinch or scroll to zoom, and tap open ground to step out. Use **More** for extra viewpoints, reset and help. The book opens the field guide. A headset browser can enter VR from the same page.

## Sharing a view

Link to this page with `?view=hatch`, `?view=visit`, `?view=meadow` or any key in [moments.js](moments.js). Add `guide=1` to open the field notes. The page updates its own URL when a visitor chooses a view.

## Development

Serve the repository root over HTTP and open `/vr/trex/`. The base URL points at [nursery](../nursery/) so the zoo’s rigs, textures, calls and Jeep work without copying assets. The player has its own clock, cameras, controls and navigation. The original hatchling and full zoo keep their own entry points.

Run `await import('/vr/trex/check_family.js')` in the browser console on the family page. This checks all the views using real models and verifies the timing of calls and impacts. Also try sound, pause, mute and the return from the meadow on a touch device. Test WebXR on a headset over HTTPS.

## Optional offline export

The site runs as static files. For a single HTML file with local models, sounds, fonts and images, run the following from this folder with Node.js and npm. The bundler lives in a temporary directory.

```sh
export_dir="$(mktemp -d)"
cp pack.mjs "$export_dir/"
npm install --prefix "$export_dir" esbuild@0.25.12
node "$export_dir/pack.mjs" "$export_dir/T-rex-family.html"
```

Keep the large generated file outside the site. Open it in a WebGL 2 browser. The complete illustrated zoo guide and the hosted VR link require a connection. If the shared asset lists change, update [pack.mjs](pack.mjs) and test both mobile and desktop with the network disabled.
