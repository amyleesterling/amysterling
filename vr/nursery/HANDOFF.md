# Baby Dinosaur Zoo · VR handoff

Start in [the Jeep](https://amysterling.org/vr/nursery/) or [visit Cobalt on the beach](https://amysterling.org/vr/nursery/?stop=tyrannosaurus-rex&view=visit). This is a browser and WebXR family safari for OTHER LIVES. The live source is [amyleesterling/amysterling on main](https://github.com/amyleesterling/amysterling/tree/main/vr/nursery). The [VR guide](../README.md) has the full roster, per-model links, controls and asset credits.

## What matters to Amy

Keep it gentle and close to the animals. The adults should tower above the Jeep. Babies have soft down, expressive faces, correct limbs and grounded feet. Give them things to do, like nuzzling, chasing a dragonfly, exploring shells or following their parent. No predation. Colors and family behavior are artistic interpretations. Keep fossil claims separate. Inspect the moving models from both sides and at phone size.

### Sunny and the firefly

Keep Sunny’s close-up, the cream lettering and the yellow ZOO together. The Jeep stays out of this logo. [firefly.js](firefly.js) draws the approved [artwork](assets/brand/sunny-title.webp) in layers. A firefly follows the plates, lights the letters, then returns to the eye. The film and the loading canvas use the same timing. The mask bounds depend on the original proportions, so test the word shapes at phone size if the artwork changes.

The animation runs while the park loads. Let people in as soon as the first view is ready. A visitor who prefers reduced motion sees the completed logo immediately. Keep the plain loading message and retry path independent of the artwork.

## Zoo map and shared habitats

[Open the zoo map](https://amysterling.org/vr/nursery/map.html) or [open it from the Jeep](https://amysterling.org/vr/nursery/?map=1). Select **Map** beside **Field guide**, or open **Explore → Zoo map**. Tap a habitat to see its community and choose a numbered family to drive there. The gold pin marks your starting area. In VR choose Explore, Map, point at an animal or use the arrows, then choose Drive. The park brings together animals from different places and times. Actual fossil localities and ages stay in the field guide.

[reserve.js](reserve.js) holds one survey in park coordinates, shared by [atlas.js](atlas.js) and the headset panel. To regenerate the map, run [plates.js](plates.js) with the optional titanosaurs, then [map-art.js](map-art.js) as noted in those files. Save the press sheet as assets/property.webp. That keeps the artwork independent of the live wayfinding labels. [road.js](road.js) sets the road curvature and grade. [wayside.js](wayside.js) uses the same habitat names for its signs.

[herds.js](herds.js) keeps the view clear between compatible families at one pullout. [itinerary.js](itinerary.js) defines who shares a clearing. Keep the predators in separate enclosures. [geology.js](geology.js) forms the sandstone, basalt and twin cascades. [sward.js](sward.js) grows windblown ground cover. [valley.js](valley.js) blends the grassland, shoreline, canyon and forest surfaces along the road.

Between the wetland and the bluffs, [passage.js](passage.js) leads to the ocean cove at stop 7. The field guide follows the swimmers. [basin.js](basin.js) defines the submerged ground and water clearance. [currents.js](currents.js) shares a baked wave spectrum from [currents.py](currents.py) between the stream, ponds and coast. [pond.js](pond.js) samples the final animated contact points after the neck gestures. [spill.js](spill.js) owns falling water and splashes. [marsh.js](marsh.js) times the family. The surface is an artistic real-time simulation with limited reflection passes. In a headset and on coarse pointer devices, the sky and wave shading run without an additional mirror camera.

## Side trips

Open **Explore** or choose a side trip on the map. [outings.js](outings.js) loads the requested landscape, clock and camera. A shared link can include the return family, a view, a scene and an open field guide. The Jeep button returns to the family. Keep the borrowed rig and Jeep out of the disposal pass. Use the animal names in [links.js](links.js) for new links.

* [Cretaceous Garden](https://amysterling.org/vr/nursery/?view=garden&guide=1) follows a dragonfly for 61 seconds to the [water lilies](https://amysterling.org/vr/nursery/?view=garden&scene=water-lilies). The planted beds illustrate living relatives. [herbarium.js](herbarium.js) links each card to the specific fossil evidence. [garden.js](garden.js) coordinates the walk, [garden-trail.js](garden-trail.js) lays out the plants, [cascade.js](cascade.js) and [garden-water.js](garden-water.js) animate the pond. The reflection uses eight views from the pond center packed four across in assets/garden/pond.webp. [garden-sounds.js](garden-sounds.js) places footsteps by distance and times the bubbles with the ripples.
* [Submarine](https://amysterling.org/vr/nursery/?view=submarine) follows two air-breathing marine reptiles. [submarine.js](submarine.js) controls the flippers, tail strokes and camera. [pelagic.js](pelagic.js) makes the reef and light. [Jump to Mosasaurus](https://amysterling.org/vr/nursery/?view=submarine&scene=mosasaurus).
* [Giants’ Meadow](https://amysterling.org/vr/nursery/?view=finale) follows three titanosaurs, a flying pterosaur, the flock and the running Rex family. At the [farewell](https://amysterling.org/vr/nursery/?view=finale&scene=goodbye) turn all the way around to meet the nine young animals. [MEADOW.md](MEADOW.md) covers the running research, assets, choreography and performance tests. Keep the babies moving gently after the title appears and leave the camera under visitor control.

## Where to look first

| Stop | Encounter | Check |
| --- | --- | --- |
| [1](https://amysterling.org/vr/nursery/?stop=stegosaurus) | Stegosaurus | Default opening. Two young take turns nodding and chase each other around a 20-second stream loop. Baby replays it from a low seat. Next goes to Ornithomimus. |
| [1](https://amysterling.org/vr/nursery/?stop=ornithomimus) | Ornithomimus | Pull forward from the Stegosaurus family. |
| [2](https://amysterling.org/vr/nursery/?stop=triceratops) | Triceratops | Watch the front legs as Mom approaches. Baby replays the nuzzle. |
| [3](https://amysterling.org/vr/nursery/?stop=tyrannosaurus-rex&view=play) | Tyrannosaurus rex | Cinnamon and Pepper jump onto the log and rock, then meet by the nest and chase each other. Watch for the play bows at 14–15 seconds. Hatch reveals Honey. |
| [3 · Beach](https://amysterling.org/vr/nursery/?stop=tyrannosaurus-rex&view=visit) | Cobalt and Amber | Dad comes from the left while Amber returns. Check Pepper’s nuzzle at 39–41 seconds and Cinnamon’s at 43–45 seconds. Choose Call in Explore for Amber’s jaw. Jeep returns to the forest. |
| [4](https://amysterling.org/vr/nursery/?stop=velociraptor&view=chicks) | Velociraptor | Watch Pip fold and stretch his wings. At about five seconds Sorrel bounds behind the chicks. |
| [5](https://amysterling.org/vr/nursery/?stop=corythoraptor&view=river) | Corythoraptor | Wait six seconds for the mother and chick at the water. Tap River to replay. |
| [6](https://amysterling.org/vr/nursery/?stop=ankylosaurus) | Ankylosaurus | The tail meets a dead tree at 5.2 seconds. Listen for the crack, then the separate sound as the trunk lands. Both calves imitate the swing. |
| [6](https://amysterling.org/vr/nursery/?stop=parasaurolophus) | Parasaurolophus | The three youngsters play at the waterline. At about four and six seconds, the two adults lift their bills with droplets, calls and ripples. Choose Next to follow two Spinosaurs along the coast before arriving at stop 9. |
| [7](https://amysterling.org/vr/nursery/?stop=spinosaurus) | Spinosaurus | Watch an adult and youngster swim through the open water. |
| [8](https://amysterling.org/vr/nursery/?stop=dilophosaurus) | Dilophosaurus | See the dragonfly land on the parent's hand. |
| [9](https://amysterling.org/vr/nursery/?stop=psittacosaurus) | Psittacosaurus | From the Jeep, look for the first beak at about eight seconds. The others peer around the trunk in turn before the family regroups. |
| [9](https://amysterling.org/vr/nursery/?stop=pachycephalosaurus) | Pachycephalosaurus | The visitor comes from the right. The adults bump domes at 6.4 seconds, spring back and part ways. The smaller youngster watches. |
| [10](https://amysterling.org/vr/nursery/?stop=brachiosaurus) | Brachiosaurus | At eight seconds the calf studies the visitor. Look up as the adult bends down. They look at one another around 16 seconds. |
| [10](https://amysterling.org/vr/nursery/?stop=maiasaura) | Maiasaura | Visit the nesting colony. |
| [11](https://amysterling.org/vr/nursery/?stop=therizinosaurus) | Therizinosaurus | Adult and youngster spread their arms in a possible display. |
| [11](https://amysterling.org/vr/nursery/?stop=deinocheirus) | Deinocheirus | Check the open lower bill and the ripples at the waterline. |
| [12](https://amysterling.org/vr/nursery/?stop=quetzalcoatlus) | Quetzalcoatlus | Wait for the flyer to land at the lagoon. |
| [13](https://amysterling.org/vr/nursery/?stop=sinosauropteryx) | Sinosauropteryx | Watch the short arms swing opposite the feet. Keep the small family together without a glider overhead. |
| [14](https://amysterling.org/vr/nursery/?stop=microraptor) | Microraptor | Follow the glide. Next enters Giants’ Meadow. |

The route has 14 numbered pullouts and 19 families. Use badgeNo(id) for signs, slot(id) for visit order and roadZ(id) for positions. At shared stops the Jeep rolls a short distance and the guide switches families. Keep the Jeep, dashboard, guide, river, scenery and deep links in sync. The pop-up field guide and WebXR panel use [records.js](records.js) and [fieldguide.js](fieldguide.js). The illustrations in assets/profiles.webp are side views rendered from the GLBs, arranged by internal ID in a three-column atlas. After changing a silhouette, rebuild this artwork with [profiles.js](profiles.js). [tour.js](tour.js) powers the illustrated guide and links to sources. The ages are rounded snapshots. Diet and locomotion are inferred from fossils.

Select **Compare lengths** inside the illustrated fossil notes for Brachiosaurus, Spinosaurus or T. rex. The [three-giant comparison](https://amysterling.org/vr/nursery/guide.html?stop=spinosaurus&compare=1) loads three orthographic portraits on demand. Keep those rulers on a shared scale in both phone and landscape layouts. Listen reads the fossil notes when expanded.

The VR shortcut stays beside Sound in the upper-right strip. [headset.js](headset.js) explains missing WebXR, unavailable sessions and blocked permissions. The immersive dashboard has its own Guide button. A select closes the card before ground navigation can resume.

For a river visit use [riverside.js](riverside.js). [footwork.js](footwork.js) plans foot placements from movement and turning angle and uses the leg lengths in each skeleton to solve the joints. Check [check_banks.js](check_banks.js) in the browser console for all 17 approaches, replay and nest visibility at stop 3. [invitation.js](invitation.js) takes Amber toward the beach after she makes eye contact. The nest and Hatch option remain in the forest. The main tour uses [ride.js](ride.js).

## Size, sightlines and timing

[seating.js](seating.js) frames the animals from a Jeep seat 1.93 metres above ground. Physical headsets supply their own field of view. The adult Brachiosaurus stands 14 metres tall at rest. The adult Spinosaurus spans 14.6 metres between the snout and tail vertices in its rest pose. These dimensions describe the models. The guide gives approximate body lengths from the Natural History Museum’s [Dino Directory](https://www.nhm.ac.uk/discover/dino-directory.html), including [14 m for Spinosaurus](https://www.nhm.ac.uk/discover/dino-directory/spinosaurus.html) and [22 m for Brachiosaurus](https://www.nhm.ac.uk/discover/dino-directory/brachiosaurus.html). [Lü et al.](https://www.nature.com/articles/s41598-017-05016-6) describe only a partial tail for Corythoraptor, so the guide marks its length as uncertain. Preserve the young animals' size when you change an adult. Use [clearing.js](clearing.js) to leave room for turns and wide tail sweeps.

Run these modules individually from the safari console after changing the scene.

- `await import('./check_giants.js')` samples the skinned heads across ten screen shapes and checks calf clearance.
- `await import('./check_browse.js')` follows the heads, tails, neck joints and planted feet through two 30-second visits.
- Run [check_lagoon.js](check_lagoon.js) for the coastal landing, open-water turns and submerged strokes. Use [check_garden.js](check_garden.js), [check_submarine.js](check_submarine.js), [check_finale.js](check_finale.js) and [check_voice.js](check_voice.js) to sample the side trips and family vocal cues.
- `await import('./check_woods.js')` tests club contact, break and landing sounds, then sightlines from the Jeep past the hiding tree.
- `await import('./check_domes.js')` checks both crowns, the visitor's footfalls and the smaller animal's distance. [domes.js](domes.js) stages an imagined interaction. Keep the uncertainty about fossil evidence in the field guide.

## Beach and controls

Both the gallery and the full tour start in the Jeep at stop 1 with Stegosaurus. Next and Back drive in either direction. Explore contains the Drive between stops switch. The initial setting respects reduced motion. A choice lasts for the tab session. The Corythoraptor family has two chicks at stop 5. The main screen keeps the guide, audio, VR, Explore and Next visible. **Explore** opens the viewpoints, family interactions, stop picker and help. When the guide is pinned, the back arrow returns. In a headset use **Explore** on the dashboard, then select a moment or choose **Done**. The console follows large head turns. Press the trigger or pinch with the dot on the door icon at the top right of the dashboard. You can also center the headset on the door for two seconds, or hold both grips together for 1.2 seconds. Exit works during loading, while driving and with the guide open. The guide can be dismissed by selecting the card itself.

At stop 3, **Follow to beach** glows gold after Amber invites you, with a gentle pulse when reduced motion is off. This starts an [18.6-second ride](https://amysterling.org/vr/nursery/?stop=tyrannosaurus-rex&view=trail) behind Amber and her young. Turning off Drive between stops skips the ride. **Explore → Beach** is a shortcut.

**Explore → Walk with them** joins a [98-second loop](https://amysterling.org/vr/nursery/?stop=tyrannosaurus-rex&view=walk) around Cobalt Point. At 29 seconds Dad greets the family. Between 31 and 42 seconds Pepper and Cinnamon nibble the two upturned bones. The walk comes back along the inland saddle. Tap open sand, aim a controller at it, or use WASD to step off. A drag stops desktop tracking and a headset keeps its own heading. Use **Back to Jeep** under Explore, or Escape. [promenade.js](promenade.js) defines the actors, viewer path and walkable sand for the tour and the [standalone family](../trex/). [cove.js](cove.js) places coastal scans and [bone-beach.js](bone-beach.js) adds the weathered remains.

[Rock hop](https://amysterling.org/vr/nursery/?stop=tyrannosaurus-rex&view=rocks) has 31 landing spots. The family waits at the turning shelf for the first hop back. Follow gold tracks on the outside curve to return to sand, or choose **Back to beach** at any time. [point-trail.js](point-trail.js) and [rock-hop.js](rock-hop.js) share the shelf heights. [check_point.js](check_point.js) verifies the ledges and both directions of travel. [tide-sand.js](tide-sand.js) replaces coarse triangles under planted feet and recycles the fine patches after they recover. [check_tracks.js](check_tracks.js) checks the trail, the cove and the return walk through two laps.

Cobalt uses [steps.js](steps.js) with the stance solver directly, including during his bow. Passing a compression-only action into the old jump solver used to reset his walking pose. For regression testing, run `await import('./check_beach.js')` from the safari console. This samples the weighted sole vertices, tests planted contact, counts alternating lifts and checks that the nest stays in the forest. Confirm both nuzzles, the footfall sound and the return turn in **Explore → Dad**.

In [Dad’s visit](https://amysterling.org/vr/nursery/?stop=tyrannosaurus-rex&view=visit), Cobalt turns to the visitor and gives a two-part roar before nuzzling Pepper and Cinnamon. The replay starts 31.8 seconds into the shore loop. His inhale starts at 33.37, the spatial audio at 33.92 and the first jaw peak at 34.85. [chorus.js](chorus.js) cues the 4.2-second `Cobalt-bellow.wav` at his head and `Cobalt-nuzzle` for the quieter greeting. [animal-audio.js](animal-audio.js) seeks within that same take if a frame slips. The earlier [roar.py](roar.py) call is a fallback if the WAV fails to load. To hear it, enable sound and select **Explore → Dad**.

The toe shadows track the bones independently. The outermost claw sweeps to z = -3.42 on the [walk](https://amysterling.org/vr/nursery/?stop=tyrannosaurus-rex&view=walk). Keep the level shelf in [coastground.js](coastground.js) at least that wide, with room for the rendered sand triangles. Check both 180 degree turns as well as the transition from wading to paddling.

## Guide, eyes and dragonflies

The **Field guide** stays open through Back, Next, Restart, arrow keys and the stop picker. It switches to the incoming family at the midpoint of a drive or on arrival after an instant trip. In a headset the guide card and dashboard work at the same time. Select the card itself to close it. Test on a small portrait phone with the guide open. The card scrolls, and the navigation buttons must stay reachable.

[irises.js](irises.js) stores two independent surface anchors per animal in bind coordinates. Recheck them if you replace a head. [eyes.js](eyes.js) projects the corneal sheen using the skinned view direction. Amber has two matching 3D corneas seated under her asymmetrical brow ridges. [darner.py](darner.py) builds a four-winged, six-legged model with [nature_mesh.py](nature_mesh.py). Run `blender -b --python-exit-code 1 -P darner.py -- /tmp/darner` from this folder. The GLB is shared across the forest and encounters. At [stop 8](https://amysterling.org/vr/nursery/?stop=dilophosaurus), watch the right hand from 3 to 9 seconds. [perch.js](perch.js) follows the skinned surface of the knuckle. Dilophosaurus and Therizinosaurus now have elbow and hand joints in addition to the upper arms.

## Family play and sound

Use **Chirp** from the page or headset dashboard. The young turn first and the adults answer. The visible response works on mute. [life.js](life.js) adds gestures after the existing encounter tick and restores the joint rotations before the next tick. Keep that order so offsets never accumulate. [trails.js](trails.js) handles walking routes for nine families. [crossing.js](crossing.js) handles the nest, aerial chase, stream and ground games. [sound.js](sound.js) places the dry recordings at the moving skulls. Animals without matching recordings keep their earlier voices. Gestures and calls are artistic interpretations.

Try [the nest colony](https://amysterling.org/vr/nursery/?stop=maiasaura&view=baby&v=visor1), [the claw imitation](https://amysterling.org/vr/nursery/?stop=therizinosaurus&v=visor1) and [the dragonfly chase](https://amysterling.org/vr/nursery/?stop=dilophosaurus&view=baby). In Baby view the browser pans after the lead on walking routes. Touch the canvas to take over. Headsets and reduced-motion mode skip automatic panning.

For a desktop regression test import [check_families.js](check_families.js) from the tour console. It loads all stops sequentially and samples head transforms, voice events and travel. Also check contact, clipping, sound and framerate visually on device.

## Models and animation

- [ringtail-arms.js](ringtail-arms.js) rigs the Sinosauropteryx parent and six siblings before cloning. Pass the same gait phase and motion used to plant the feet to the shoulder, elbow and wrist in both the clearing and the river. [check_ringtail.js](check_ringtail.js) measures actual claw positions and checks for skin weights leaking onto toes. Run it with both the full and headset models.

- [families.js](families.js) loads skinned GLBs and scales whole encounters relative to the Jeep. Rex and Triceratops are 1.50× and Stegosaurus is 1.48×. Side and ground views cap seated eye height at 0.68 metres. The group includes landing props. Keep gravity in world units in [leap.js](leap.js).
- [Cobalt](assets/rigs/cobalt.glb) has his own 23-joint rig and PBR textures. His model height is 4.86 local units versus Amber’s 4.05. Keep his blue back, turquoise cheeks, gold spotting and orange throat. [Reference and raw GLB](https://github.com/amyleesterling/the-animal-game/tree/other-lives/cobalt-display-source). The older muted design and striped Amber clone are retired. Both adults have articulated jaws, independent elbows and wrists, and leg chains from the thighs to the toes.
- [royal.js](royal.js) builds the family. [family_beach.js](family_beach.js) controls Cobalt, Amber’s gaze and the chicks’ shore behavior. [tide.js](tide.js) controls the 60-second loop. Coordinate changes with [surf.js](surf.js), [shore.js](shore.js) and the camera in ride.js.
- [rig.py](rig.py) fits skeletons from the source meshes in assets. [jaw.py](jaw.py) follows each adult’s lip seam. [theropod.py](theropod.py) measures the legs and weights each arm by surface distance from the fingers. [down.py](down.py) smooths the juveniles and [plumage.js](plumage.js) binds short strands to the skeleton. [legs.js](legs.js) solves limb motion. [reunion.js](reunion.js) stages the Triceratops greeting. Keep the beak weights on the skull below the cheek, as checked by check_rigs.py. [stream.js](stream.js) sets the Stegosaurus paths and timed greeting. The Blender gait follows distance along each curve.
- [Blender source files](https://github.com/amyleesterling/the-animal-game/tree/other-lives/floodplain-blender/blender) cover Stegosaurus and stops 7–18. See [flood_rig.py](flood_rig.py) and [crossing.js](crossing.js) for export and playback. Siblings can share a mesh with independent skeletons.

## Giant encounters and the tree games

At [stop 10](https://amysterling.org/vr/nursery/?stop=brachiosaurus) the adult Brachiosaurus has a 32-joint Blender rig. Eight joints run from the base of the neck to the skull. [browsing.js](browsing.js) bends the neck one segment at a time, keeping her feet planted. The top of her head rises to 14.3 m and her snout dips to about 6.1 m. The calf walks up to about 2.9 m from the seated visitor, looks back at Mom and turns away. Rebuild the adult with [flood_rig.py](flood_rig.py) and a 1280 px texture cap. The older 26-joint adult lacks the intermediate neck joints.

At [stop 7](https://amysterling.org/vr/nursery/?stop=spinosaurus) the enlarged Spinosaurus uses the refit in [flood_rig.py](flood_rig.py) and matching shifted corneas in [irises.js](irises.js). Keep the same eye positions and use a 1536 px texture cap when rebuilding the adult for web. [passage.js](passage.js) controls the swimming family and [wetland.js](wetland.js) handles the silhouettes at the surface. These distances and behaviors describe the staging of the scene. Fossil estimates vary.

At [stop 6](https://amysterling.org/vr/nursery/?stop=ankylosaurus) the club connects with a dead conifer at 5.2 seconds. The two halves share a torn edge. [snag.py](snag.py) builds both and [timber.js](timber.js) drives the swing and debris. At [stop 9](https://amysterling.org/vr/nursery/?stop=psittacosaurus) four chicks split into pairs behind a buttress tree. Their paths, hiding places and peek timing are in [peek.js](peek.js). Run `await import('./check_woods.js')` for the two tree interactions. Replay with Jeep.

### Mouths, lagoon and river crossing

Look across the open bill of Parasaurolophus from both sides. [vocal-jaws.js](vocal-jaws.js) fits the palate, tongue and cheeks in jaw space. [dentary.js](dentary.js) corrects the extra row of teeth and scales under the lip of Spinosaurus. Check both sizes in the water before changing the fit. Run [check_palates.js](check_palates.js), [check_crest.js](check_crest.js) and [check_lagoon.js](check_lagoon.js) after a re-export.

Orion, the Quetzalcoatlus at the lagoon, has a connected throat and breast, a long fourth finger with a folding membrane and an articulated bill. [menagerie.py](menagerie.py) builds the rig, [pelts.py](pelts.py) paints it and [soaring.js](soaring.js) drives the joints. [landing.js](landing.js) coordinates the approach with the shoreline, feet and spray. The colours, crest, flight and family behaviour are interpretations.

[stone-span.js](stone-span.js) builds the weathered arch, road surface and coping. Keep the deck in sync with the lane in [road.js](road.js). [check_bridge.js](check_bridge.js) checks the banks against both terrain grids. The stone textures are the 1K colour and OpenGL normal maps from Poly Haven’s CC0 [Rock 08](https://polyhaven.com/a/rock_08) and [Cobblestone Floor 07](https://polyhaven.com/a/cobblestone_floor_07).

## Velociraptor

At [Red Rock Canyon](https://amysterling.org/vr/nursery/?stop=velociraptor&travel=drive), watch Sorrel and the chicks, then drive toward Corythoraptor and look up. Flint and Sienna take turns leaping between sandstone shelves. The return drive also works. Jump skips the crossing. The field guide separates fossil evidence for feathers from the imagined glide.

[sorrel_sculpt.py](sorrel_sculpt.py) rebuilds the flanks under the folded arms. The 40 fps Blender clips in [raptor_rig.py](raptor_rig.py) articulate both shoulders, elbows and wrists. Each foot has three flexing toes and a raised two-part sickle claw. [flight_feathers.py](flight_feathers.py) weights six banks of flight feathers on each arm. [down.py](down.py) smooths the chicks before skinning. [plumage.js](plumage.js) moves their down with them.

[canyon.js](canyon.js) derives the flight paths from the shelf coordinates in [ledges.js](ledges.js). Manual driving triggers each crouch by distance and speed. Once an animal commits, elapsed time carries it to the opposite shelf even if the driver brakes. Only the desktop camera follows the gliders automatically. Keep the calls in the clearing and the glide quiet. Launch and landing use spatial recordings.

Run `blender -b -t 2 --python-exit-code 1 -P raptor_rig.py -- /path/to/work` with the original folders in `work/models`. Resize exported GLB textures to 2048 pixels or smaller. Keep the body, the new flank material and the separate skinned flight feathers together. Rebuild the mobile copy with [standalone.mjs](standalone.mjs), which locks the shared edge between materials. Update both model URLs in families.js. The world scale of 1.38 is included in the clearing jump. Run `await import('./check_raptors.js')` in a fresh browser session to check toe flexion, wing opening, planting, gravity, loop continuity, both canyon crossings, braking and sound cues.

The `Mantle` morph wraps Sorrel’s folded feathers around her wrist and releases them during takeoff. Preserve its vertex mapping when compressing the headset model. [check_raptors.js](check_raptors.js) samples her hip and shin angles, the closed and open wings, toe flexion, planted feet, the flight arc and clearance above the Jeep in both travel directions.

## Forest details

- [siblings.js](siblings.js) takes over from the measured jumps. Its 42-second loop includes a short bow and two chase paths. Opening Play resets the loop. Manual dragging stops the tracking camera.
- [mouth.js](mouth.js) uses the hinge, flex interval and both lip margins embedded by [jaw.py](jaw.py). Ship the matching adult GLBs whenever those change. Run `python oral_map.py` with SciPy, Pillow and NumPy to rebuild the tissue maps. The rear fold and pharynx flex as the jaw lowers. Hidden portions of the teeth recede into the lips as the mouth closes.
- [rookery.py](rookery.py) builds the forest hollow, branches, leaves, eggs and two matching shell halves with Blender 4.3. Use `blender -b -t 2 -P rookery.py -- /tmp/props` in this directory. [hatch.js](hatch.js) owns the cap trajectory and Honey’s timing. The eggs and hatching behavior are imagined.
- [canopy.js](canopy.js) sends the five speculative bird phrases through the soundscape’s spatial forest bus. The cove has separate surf and family sounds.

## Run and verify

From the site repository root with Python and NumPy installed, run

```sh
python vr/nursery/check_rigs.py
python -m http.server 8000
```

Open [the local tour](http://localhost:8000/vr/nursery/). In its browser console run `await import('./check_jumps.js')` to sample four jumps against the log and rock. Run `await import('./check_rex.js')` for the jaw, hatch reset and both grounded chase paths. Run `await import('./check_beach.js')` to test all three beach walks and Cobalt’s roar. To rebuild only Cobalt after editing his fit, run `python -c 'import rig; rig.rig("cobalt",rig.fits["cobalt"])'` from vr/nursery. Serve the repository root because the tour shares Three.js, assets and WebXR helpers with other VR pages.

The original rig audit covers 40 files. Exercise all 19 families, the three side trips and the chapter links in a browser. Physical Quest and iPhone Safari validation remains open. Amy reported a beach freeze. Retest repeated Beach, Dad, Swim, Back to Jeep, and Stops transitions on a phone. Monitor GPU memory, context loss and frame time. The independent exit link helps recovery. A browser pass alone cannot rule out the device issue.

### Standalone headsets

Quest Browser loads the smaller files in `assets/mobile` before entering stereo. Full-size rigs remain in `assets/rigs`. Keep the joint names and the jaw metadata identical across variants. Regenerate the lightweight bodies, logs, rocks and sand from this folder with `node standalone.mjs` using Node, sharp, meshoptimizer, @gltf-transform/core and @gltf-transform/extensions. The build preserves the lip seam and eye anchors. The headset keeps foot contact shadows, caps the time step, and releases a family as soon as the next drive finishes.

Run `await import('./check_cockpit.js')` to check every dashboard control and the exit paths without a physical headset. A simulated session cannot establish frame rate, pointing precision with a real hand, or sustained headset memory use. During a hardware check, turn around on the beach, open Explore, select Dad, then leave VR during loading, with the guide open, and with no controllers. Re-enter and check both directions of travel.

When publishing, check other work on main, update module version strings in importers, watch the GitHub Pages deployment, and verify served HTML, JS and GLBs match the commit. Avoid overwriting unrelated VR projects.

## Music and animal sounds

Sound starts with a gesture or entry into VR. The **Background music** switch in Explore and on the VR dashboard leaves environmental sound and animal responses on. Explore and Routes share a volume slider. The device remembers the switch and the most recent audible setting. The submarine plays *Deep Currents*. On resurfacing, the land playlist resumes from the saved position.

Hold the speaker, press **B**, or choose **Mix** in Explore or Routes. Animals, Habitat, Vehicles and Music have separate saved levels. In VR, tap a channel to cycle through 75%, 50%, 25%, off and full volume. The master speaker toggles all four together.

### Spatial sound

Use `python3 import_safari.py /path/to/outputs --verify` from this directory to check the installation against the supplied archive. To import an updated pack, omit `--verify`, check the resulting diff and update the browser cache keys for changed modules. The importer reads the dry manifest and cue sheet plus the habitat loop list. It keeps all 88 mono WAVs and three stereo habitat loops at 48 kHz, 24 bit. The soundboard and stereo safari are listening references only.

- [safari-cues.js](safari-cues.js) maps gestures to stems. [safari-bank.js](safari-bank.js) loads nearby cues after sound starts and rotates three-take sets. Preserve the relative levels of the masters, especially the quiet air pass.
- [safari-stage.js](safari-stage.js) places steps at ground contact and branch movement at the perch. For Microraptor, listen for two launches 1.38 seconds apart, the quiet crossing, two braking beats, grip and a chirp after landing.
- The Jeep stays silent on the road and in the meadow. The idle and dirt recordings remain archived. Vehicles starts off, including after a mixer reset. Enable it for helicopter and submarine machinery. The five active land and air loops run to the decoded buffer end. The rotor fades in 4.7 seconds into the lift. Cabin air belongs inside the cockpit. A nearby greeting lowers the vehicle group about 3 dB.
- The [submarine](https://amysterling.org/vr/nursery/?view=submarine) adds the five original 48 kHz, 24-bit WAVs from `10 · Underwater.zip` in `assets/underwater/`. Preserve the case and names in `Underwater.json` when replacing those files. Keep the listening MP3 out of the tour. The loader checks each bubble take against its individual length.
- [sub-audio.js](sub-audio.js) crossfades the land ambience with the complete 24-second stereo loop over 1.2 seconds. Habitat controls the water and bubble trails. Vehicles controls the motor and depth sounder. Animals controls the two spatial passes. [submarine.js](submarine.js) anchors them to the young Elasmosaurus and adult Mosasaurus. The camera has already crossed the waterline in the first shot, so the fade starts on entry. Pause leaves the sea audible. Surface with the sound muted and switch it back on to check for lingering water.
- [cockpit.js](cockpit.js) puts the listener at the tracked viewer pose in the moving rig. On a headset, turn your head during a Triceratops reply, open the system menu, resume and exit. Check that the calf stays in place by ear, the sound returns once and a muted ride stays muted.

In a separate browser tab at the zoo, run `await import('./check_safari.js')` in the console. This diagnostic checks all 94 active WAVs and asserts both archived Jeep loops stay out of playback. It checks the take sets and renders two loop joins at 44.1 and 48 kHz. With Playwright installed and `ZOO_URL` pointing at the nursery, run `ZOO_DIVE=1 ZOO_VEHICLES=1 node check_safari.cjs` for playback, mix, mute, submarine, helicopter and simulated WebXR checks. Use the same `CHROMIUM` and `ZOO_STATIC` options as the music test below.

### Music

Each visit starts with music off. Turning sound on plays the animals and habitat. If the visitor specifically turns music on, the park plays only the v5 theme. Velociraptor pauses it for the entire stop. The submarine has its own optional Deep Currents track. The full park audition list is available only via Soundcheck.

1. Baby Dino VR Theme Song v5
2. Valley of the Young
3. Welcome to the Baby Dino Zoo
4. Baby Dino VR Theme Song v2
5. Welcome to the Baby Dino Zoo, second recording
6. Baby Dino VR Theme Song

Amy Sterling created these instrumentals with Suno. The originals remain in her library. The game streams one MP3 at a time through the Web Audio master bus. Loudness drops during calls. Muting or hiding the ride pauses the track. A failed recording is skipped for the remainder of the session.

[Open Soundcheck](https://amysterling.org/vr/nursery/?soundcheck=1) to compare tracks during the ride. Select Park or Submarine, pick a starting track or add files from your device, then press Play. The selected track starts the rotation for that scene. The panel uses the same volume, fades and animal sounds as the tour. Local songs stay in this tab and clear on reload. The link carries no audio or filenames.

Run `node check_music.cjs` with Playwright and `ZOO_URL` pointing to the nursery on a server supporting byte ranges. The test seeks near each ending, listens for a signal on the next track and checks the switches, volume, dive and return. `CHROMIUM` can select a local Chromium binary. Add `ZOO_SOUNDCHECK=1` to exercise a private recording and verify that reloading clears it. Use `ZOO_STATIC=1` to limit drawing during the test on a software renderer.

## Credits and related work

The recent 1,000-credit Meshy allocation covered 120 for Velociraptors, 780 for the next 26 models, 60 for two Cobalt versions and 30 for the [Triceratops skull](https://github.com/amyleesterling/the-animal-game/tree/other-lives/amber-cove-skull-source). That leaves **10 of this allocation**. The [source job](https://github.com/amyleesterling/the-animal-game/actions/runs/50311664028) produced a model before the archive step failed. The source is preserved on the linked branch. Use the optimized 10,399-triangle copy in [assets/tricranium.glb](assets/tricranium.glb). The account balance may differ. [Muted run](https://github.com/amyleesterling/the-animal-game/actions/runs/49593371146) and [display run](https://github.com/amyleesterling/the-animal-game/actions/runs/49593813015). Keep API credentials in GitHub Actions. Retrieve existing models before considering another paid generation.

[Cheetah and living-animal handoff](https://github.com/amyleesterling/interactive-worlds/blob/main/safari/HANDOFF.md) · [Unicorn world](../unicorn/README.md)
