# Giants’ Meadow

[Take the drive](https://amysterling.org/vr/nursery/?view=finale) · [Watch the runners](https://amysterling.org/vr/nursery/?view=finale&scene=stampede) · [Hear the two adults](https://amysterling.org/vr/nursery/?view=finale&scene=amber) · [Meet the nine babies](https://amysterling.org/vr/nursery/?view=finale&scene=goodbye)

The park brings animals from different times and places into one landscape. It imagines their markings, voices and family interactions. The creek gives the tyrannosaurs a separate route through the landscape. No one gets caught. Quetzalcoatlus is a pterosaur.

## Movement

* The adult tyrannosaurs cover about 5.5 metres per second on the straightaway. The animation pitches the trunk forward about 6° relative to the sculpt and keeps at least one hind foot supporting the body. [Hutchinson and Garcia (2002)](https://doi.org/10.1038/4151018a) modelled muscle requirements. [Sellers and colleagues (2017)](https://doi.org/10.7717/peerj.3420) found high skeletal loads in simulated true running in a large adult. Those results motivated a heavy, grounded stride. The exact speed, pitch and timing here are animation choices.
* The smaller runners travel about 5.5 to 6.4 metres per second, with a stronger forward pitch, a short airborne interval and more flexion on landing. [Navarro-Lorbés and colleagues (2021)](https://doi.org/10.1038/s41598-021-02557-9) inferred fast running from two Spanish theropod trackways. Those tracks came from other theropods. They give context for running speeds rather than a measurement for Ornithomimus.
* [Bishop and colleagues (2021)](https://doi.org/10.1126/sciadv.abi7348) modelled running in Coelophysis. Their predicted tail motion inspired the lateral swing once per stride and smaller vertical movements twice per stride. The movement has been adapted to each body plan.
* The route sampler sets the feet in metres. The gait solver bends the joints to keep the feet planted, then the trunk rotation is cancelled at the hips. Each runner has a start, a continuous path across the shot and a place to stop outside the frame. The timed audio follows the animated heads.

## Fin

The Jeep pulls off the road. The visitor moves to the clearing. The three youngsters in the foreground peel away from the passing families. Six more come from the two sides and the back. They face inward with different head heights, calls and breathing rhythms. The camera stays under the visitor’s control. Drag or turn your head to find them after Fin. Replay rewinds the drive.

Stay in the circle after Fin. Over the next three minutes the mothers arrive in turn. Each nods to the visitor, gestures to her youngster, waits for a reply and leads the family away. The first one reaches the circle about 13 seconds after Fin. Visitors using reduced motion keep the quiet circle.

## Sunbreak Falls

The tall rock above the north fork is visible from the clearing, the road and the air. The bed, upper stream, cascade, foam, landing pool and flight clearance share the same terrain coordinates. Lighting on the cliff includes baked crevice shading. The near trees and plants give way to grouped crowns across the valley. Keep the stereo view free of screen-space blur and fixed camera effects.

[Play the scored drive](https://amysterling.org/vr/nursery/?view=finale&score=sunbreak) and enable sound. Sunbreak is an original 32-bar piece in 6/8 written for the 69-second drive and rendered with the CC0 VSCO 2 Community Edition orchestral samples. The chapter clock positions the music. The music falls silent for the goodbyes. Regular visitors can opt in with the music control.

The cliff, grass and riverside textures reuse the zoo's [CC0 landscape materials](../unicorn/assets/wildreal/SOURCES.md). The two mossy-rock files use [Mossy Rock](https://polyhaven.com/a/mossy_rock) by Rob Tuytel. Leafy-grass uses [Leafy Grass](https://polyhaven.com/a/leafy_grass) by Charlotte Baglioni. The riverside atlas combines [Fern 02](https://polyhaven.com/a/fern_02), [Grass Medium 01](https://polyhaven.com/a/grass_medium_01) and [Moss 01](https://polyhaven.com/a/moss_01) by Rob Tuytel and Rico Cilliers. The four tree crowns are procedural.

## The last steps through the flowers

[goodbye.js](goodbye.js) shares each calf’s path with [wildflowers.js](wildflowers.js). The planting follows the curved walk into the circle. Leave space for shoulders, the nose and the sweep of the tail on turns. Near the camera, individual grass blades, stems and flowers bend in the breeze and lean away from the three passing calves. They share a single draw call. Phones and standalone headsets use a lighter planting.

Run [check_finale.js](check_finale.js) after changing the paths or the flower banks. It checks the petals with wind allowance and samples the moving Triceratops skin against the planting during the close-up. Also watch the riverbank ferns and the gaps between the calf’s feet at ground level.

## Touring the island

[Drive the meadow](https://amysterling.org/vr/nursery/?view=finale&scene=drive) or [fly from the helipad](https://amysterling.org/vr/nursery/?view=finale&scene=flight). A 3.74 km road crosses four bridges in a 1,200 by 800 metre meadow. The nine family viewpoints include separate stops for Amber and Cobalt. Choose **Routes → Drive back** to return along the park road.

The guided flight passes the herds low and slow. Holding an arrow takes over. Up and down move forward and back, left and right turn. Use **E** or **Page Up** to climb, **Q** or **Page Down** to descend. Releasing the controls brings the helicopter to a hover. **C** changes cameras, **R** recentres the view and **L** returns to the pad. In VR use the left stick to fly and the right to change altitude. The cockpit follows head motion.

Press **M** during flight to pick a habitat or any point on the island. **Meadow detail** shows the closer family stops. The 4,576 by 3,136 metre flight area includes sea around the island. The readout shows height above the surface. The ceiling is 260 metres above the park datum. [meadow-air.js](meadow-air.js) samples overlapping terrain and canopy grids. Include new trees, rocks and animal paths in the clearance calculation.

The presentation and vehicles share the farewell clearing. Leaving the helicopter puts you back in a parked Jeep. Hold the forward control to drive or select **Cruise** for the circuit. The helicopter loads the outer terrain on first flight. Compact, separately animated groups load as you approach their habitats and leave memory when you fly away. The island map and flight use the same coordinates in [island.js](island.js).

Sprig 01 uses a UV-mapped shell, a tapered tail with markings on each side and a shared normal map for the panel seams. The windshield reflects the same sky seen over the river. Inside the cabin it becomes invisible to keep both eyes clear. The airspeed gauge uses knots. The altimeter gives metres above local ground up to 200 m. The digital readout continues above that.

## Checks

Run `check_homeward.js` to check each family's timing, heading, gesture, voice, separation and departure. Run `check_meadow_audio.cjs` for score alignment, pause, XR visibility changes and the transition into quiet at the end.

Import `./check_scenic.js` to test the road grade, Jeep clearance around families, rotor clearance over the woodland, texture loading, cockpit glass, low guided passes, island destinations and returns from the flight boundary at several frame rates. Use `check_entry.cjs` with a local server to exercise an interrupted script, model and material download and the manual fallback if the service stays down.

Import `./check_finale.js` in the tour’s browser context. It samples the animated meshes, measures their clearance from a padded Jeep and the two waterlines, checks wide-screen entrances and separation of the running groups, tests both jaw openings against the sound cues and verifies the nine positions and headings before Fin. Check landscape, portrait, looking backwards, replay and exit in the browser too. A browser test cannot establish headset frame rate or comfort.
