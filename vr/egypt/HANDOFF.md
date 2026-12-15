# Sophie’s Time Machine · Ancient Egypt

[Play the journey](https://amysterling.org/vr/egypt/) · [All VR experiences](https://amysterling.org/vr/) · [Controls, historical references and credits](README.md)

**Development handoff · December 15, 2026**

A child should be able to follow the gold **Next** button all the way home. Each place should also reward slowing down, walking over to something interesting, looking closely and trying a real activity. Keep labels short, leave the middle of the view open and make every activity optional.

## Release status

The last deployed Egypt revision at handoff was [0c35ee5](https://github.com/amyleesterling/amysterling/commit/0c35ee59d1e3b130eb51a34ca46c7b2f8181222c). It has 11 stops, a 3D Nile crossing with three passing crews and a crocodile, the royal landing, the queen and court, an open garden, a 150-object collection, the Sphinx, pyramid, bakery and a return to Maker Station. Fourteen characters use rigged models. The collection viewer supports rotation and zoom. Directly holding an object in the scene is part of the next release.

Four new rigged figures and eight gestures have been generated and prepared for browser use. They are a grain seller, dockworker, harpist and flute player. The two musicians should touch their instruments and play in time. Avoid repeated generations of these assets. The new instrumental, *Where the Lotus Opens*, is a modern interpretation for the experience.

### Maker Station and music update

[Check the final station](https://amysterling.org/vr/egypt/?stop=home) or [start at the dial](https://amysterling.org/vr/egypt/?stop=station). The end portal and gold **More VR experiences** button now open the collection. **Play again** starts a fresh journey. Tap the speaker to turn on sound. Under **Options → Background music**, choose **Follow the journey** or one piece to play anywhere. The volume slider is independent of the river ambience. The site streams its own files after opt-in, crossfades between places, pauses hidden tabs and softens music for spoken clues.

| Listen | Automatic placement |
| --- | --- |
| [Where the Lotus Opens](https://amysterling.org/vr/egypt/estate/lotus.mp3) | Maker Station, boat, Nile and home |
| [Morning at the Bread Stalls](https://amysterling.org/vr/egypt/estate/market.mp3) | Village market and baker |
| [Sun on the Throne](https://amysterling.org/vr/egypt/estate/palace.mp3) | Palace and audience |
| [Lion of the Horizon](https://amysterling.org/vr/egypt/estate/sphinx.mp3) | Sphinx |
| [A Thread of Light](https://amysterling.org/vr/egypt/estate/pyramid.mp3) | Gallery and burial chamber |

The first track was made with Suno. The other four use original scores and synthesized plucked strings, reed melodies, hand drums and resonances. All five are contemporary interpretations. No account or streaming service is required to listen.

## Next release and acceptance checks

These are requested changes, **still in development**. Preserve the view as the boat approaches the palace. Test both the guided route and independent exploration.

| Stop | What a visitor should be able to do |
| --- | --- |
| Maker Station | Start at the dial. Return with bread and any keepsakes, then use the portal or **More VR experiences** to go to [/vr/](https://amysterling.org/vr/). Replay remains a separate choice. |
| [Village market](https://amysterling.org/vr/egypt/?stop=market) | Point at the ground to walk. Pick up a real item, move it, see its underside and put it back. String a necklace at the bead stall. |
| [Nile voyage](https://amysterling.org/vr/egypt/?stop=boat) | Wait at the berth. At **Set sail**, the woman looks up and waves. Look astern for uninterrupted water. Ride at a slower pace, wave to crews using tracked hands or a controller, or tap. Spot [the crocodile](https://amysterling.org/vr/egypt/?stop=boat&view=crocodile). |
| Royal landing | Watch two greeters approach on foot, then choose Palace. Rise from the boat and follow them through the open doors. Allow skipping and avoid forcing headset motion. |
| [Royal palace](https://amysterling.org/vr/egypt/?stop=palace) | Aim a floor circle and move to open ground. Inspect treasures in hand, see musicians play, select people to learn what their work involved. Check every column for overlap. |
| [Garden](https://amysterling.org/vr/egypt/?stop=palace&view=garden) | Reach the fountains, side paths, planted terraces and river vista on foot. Add smaller discoveries outside the central path. |
| [Audience](https://amysterling.org/vr/egypt/?stop=king) | See Menkaure gesture. An attendant should approach with a precious gift the visitor can hold and take home. Keep the queen and her companions visible. |
| [Nile bank](https://amysterling.org/vr/egypt/?stop=nile) | Stay as long as desired, hear a musician by the water and explore more natural vegetation and ground. Keep the three medal discoveries reachable. |
| [Sphinx](https://amysterling.org/vr/egypt/?stop=sphinx) | Inspect the sculpted face from front, profile, close-up and ground level. The reconstructed nose, eyes, jaw and nemes should read as carved limestone from all four. |
| Pyramid and [chamber](https://amysterling.org/vr/egypt/?stop=chamber) | Climb to the opening, point to walk along the passage, look back through an actual doorway. Improve the linen models, granite coffer and reconstructed grave goods. |
| [Bakery](https://amysterling.org/vr/egypt/?stop=baker) | Play and replay a short breadmaking demonstration. Take the loaf home. |

## Code map

This is a static Three.js and WebXR site. From the repository root run `python3 -m http.server 8080` and open [the local tour](http://localhost:8080/vr/egypt/). Use HTTPS for a headset on another device. No bundler or API credentials are required to play.

| File | Responsibility |
| --- | --- |
| [app.js](app.js), [index.html](index.html), [style.css](style.css) | Tour order, map, hints, touch UI, narration and sound. The order is defined by `trip`, not by numerical scene IDs. |
| [world.js](world.js), [xr-navigation.js](xr-navigation.js) | Three.js lifecycle, input, movement, hit targets, camera, station, street and pyramid. Keep desktop, touch and headset actions consistent. |
| [models.js](models.js), [attendants.js](attendants.js) | Per-stop model loading, lower-resolution phone textures, shared geometry, separate skeletons and character movement. |
| [voyage.js](voyage.js), [nile.js](nile.js), [current.js](current.js) | The crossing, the separate riverbank stop and water rendering. The VR collection embeds a muted preview using `?stop=boat&preview=1`. |
| [palace.js](palace.js), [audience.js](audience.js), [offerings.js](offerings.js), [garden.js](garden.js) | Hall, dais, attendants, instruments, displays and grounds. Check both standing and seated eye heights. |
| [gallery.js](gallery.js), [relics.js](relics.js), [workshop.js](workshop.js) | Table placements and the [150 treasures](https://amysterling.org/vr/egypt/?stop=treasures). Maintain object identities when switching between table and close inspection. |
| [sphinx.js](sphinx.js), [bakery.js](bakery.js) | The limestone sculpture and the final activity. |

## Historical boundaries

Set the story around Giza during the Fourth Dynasty. A working Nile branch and a busy settlement give the plateau context. The palace, ceremonial procession, garden, precise outfits, conversations and gift are imaginative choices. Distinguish job evidence from invented stories. The Great Pyramid belongs to Khufu, earlier than Menkaure. Its surviving King's Chamber is uninscribed granite. No intact set of burial goods was found there. Explain that the recreated objects and linen figures are teaching models. Keep the museum comparisons and source notes in the [project guide](README.md).

## Release checklist

- Test a fresh visit at phone width and on desktop. Try **Next** at each stop without exploring, then try **Back**, Map jumps, replay and a direct link. Check that the final portal lands on the VR collection.
- Verify reduced motion, character controls, audio opt-in, hidden-tab resume and safe release of an object on tracking loss or scene change.
- Test both hands and controllers in a real WebXR headset. A simulated ray or browser screenshot can check placement and behavior but cannot establish physical comfort, hand recognition or headset performance.
- Keep local assets under this directory. Update cached module URLs together. Never include generation credentials, temporary download links, private test files or raw production archives.
- Publish only the intended paths to `main`. The site shares a branch with the other experiences. Fetch the latest changes, preserve concurrent work, check GitHub Pages and verify the served files on the public URL.

