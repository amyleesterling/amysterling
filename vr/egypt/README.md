# A morning at Giza • browser prototype

[Development handoff and testing checklist](HANDOFF.md)

Serve the repository root over HTTPS and open /vr/egypt/. All JavaScript, fonts, textures and images are local. No build step or API keys. For embedding in the VR collection, allow xr-spatial-tracking and fullscreen and provide a direct link.

The gold **Next** button shows where the trip goes next. All eleven stops work without walking or completing a challenge. **Back** retraces visits, including jumps from the numbered **Map**. Tap the baker’s loaf or choose Next to return to Maker Station. Play again resets the route and the Nile medal.

Choose **Explore** to see nearby objects, change viewpoints or open the artifact collection. On browsers with speech synthesis, **Hear hint** reads the current hint and next destination. Drag to turn. Choose **Walk** to show movement arrows, hold one to move and tap Done to put them away. WASD is also supported. **Look ahead** restores the opening view of the current stop.

Open the three-dot menu for **Enter VR**. In WebXR, point and select **Next**, **Back** or **View** on the row below the horizon. Grip also advances. Select a modeled object to see its name briefly. Point down at an empty floor area to take a short step. In the browser, walkthroughs and small-screen tests cover the trip. Headset menu hit detection has been tested with synthetic rays. Physical headset checks are still needed.

The virtual rooms use Three.js, original geometry and locally hosted 3D models. Surfaces use maps from Poly Haven (CC0), procedural contact shading and shadow maps. The hall opens onto side galleries and a terraced garden. The street, gate and audience hall are interpretations. The time-machine exhibit of possible burial goods draws on [Hetepheres I’s funerary furniture](https://giza.fas.harvard.edu/sites/1509/full/). The contents of Khufu’s burial are unknown.

The [Sphinx stop](https://amysterling.org/vr/egypt/?stop=sphinx) uses a custom sculpture in sphinx.js. Face gives an elevated close-up. Front, Paws, Side, Tail and Temple jump to ground-level views. In VR, select View to cycle through them. In the browser, Dusk switches between daylight and [an imagined evening](https://amysterling.org/vr/egypt/?stop=sphinx&light=dusk). The sky, sunset and lighting are artistic choices. The nose, royal headcloth and lighting are artistic reconstructions. The temple structures suggest the nearby building works. Their placement and dimensions are approximate. Archaeologists found an unfinished temple and a separate town about 400 metres south. We kept the [market](https://amysterling.org/vr/egypt/?stop=market) in town. There is no established scene of routine priestly service at this Sphinx temple in Menkaure’s reign.

## Inside the royal court

Open the [audience with Menkaure](https://amysterling.org/vr/egypt/?stop=king). Use **Explore** to visit [the queen and her companions](https://amysterling.org/vr/egypt/?stop=king&view=queen), [the guards](https://amysterling.org/vr/egypt/?stop=king&view=guards) or the throne. The queen’s identity is uncertain. Her clothes, the court, the lion throne, the uniforms and the architecture are imaginative interpretations. **Art study** opens the original illustrated reference. All eleven stops in the main trip are 3D scenes, including [the baker](https://amysterling.org/vr/egypt/?stop=baker). Tap her bread basket to bring it back to Maker Station.

The 48-metre-wide hall opens into a [garden](https://amysterling.org/vr/egypt/?stop=palace&view=garden) with four pools, [lotus fountains](https://amysterling.org/vr/egypt/?stop=palace&view=fountains), shaded terraces and a view across the Nile. The hanging gardens and water jets are fantasy elements inspired by stories about Babylon. Walk by holding the up arrow, or choose **Explore → River view**.

The tour uses 14 rigged Meshy characters. Four imported walking animations and custom joint, posture and gesture controls in attendants.js animate the court, the boats and the streets. The king’s pose, kilt, fans and fan motion were adapted to the raised dais. Motion respects the reduced-motion browser preference. Choose **Set sail** for the voyage if reduced motion is enabled.

## The 150 palace treasures

**Explore → 150 treasures in 3D** opens [the collection](https://amysterling.org/vr/egypt/?stop=treasures). Each of 15 tables has ten different objects. Tap one, drag to rotate, pinch to zoom, or use the buttons. **Listen** reads the description on devices with a voice. **Visit this table** puts the visitor in front of the actual object in the palace. Select individual pieces with a link such as [the blue hippo](https://amysterling.org/vr/egypt/?treasure=hippo). There are 54 links to museum comparisons. Some examples are from much later periods, as indicated in the guide. This is an imaginary teaching collection.

In WebXR select a display object or cycle through **View** in the palace to see the collection at eye height. Use the arrows, **Turn**, **Tilt** and **Done**. Grip closes inspection before continuing the trip.

The 71 original Meshy assets comprise the 14 figures, 56 collection pieces and a fountain. The other 94 treasures are original geometry in workshop.js. The small table sculptures share an atlas and the inspection view loads the full individual model on demand. Compact GLBs and surface maps in estate/pocket retain the geometry, rig and animation with smaller texture maps. Use the query parameter `quality=light` or `quality=full` to override automatic device selection. Detailed geometry and foliage switch with distance. Three.js r180 and meshoptimizer licenses are included. Building and plant textures include CC0 samples from Poly Haven, including sandstone blocks, reed roofing, floor tiles, palm bark, periwinkle, island tree, Ursinia and Bermuda grass. Original generated reference art informed the models and supplies the goldwork and painted panels.

## From the market to the palace

The market gate and Next both lead to the [Nile voyage](https://amysterling.org/vr/egypt/?stop=boat). Ride on the foredeck, pass a grain boat, a reed carrier and a canopied boat, then dock at the royal landing. Tap a passing boat or point and select it to return the crew’s wave. The gates open on approach. Next at the dock takes you into the palace.

A crocodile surfaces to the right between the first and second boats. [Start beside the crocodile](https://amysterling.org/vr/egypt/?stop=boat&view=crocodile) and choose Resume to watch it swim. The crossing takes about 36 seconds at regular frame rates. Choose Pause or Resume at any time. Next goes straight to the dock. Replay leaves from the market again. The browser turns toward each crew until you drag to look around. Explore → Look ahead restores the guided view. WebXR and reduced-motion visitors start moored and can choose Set sail or skip to the landing. The headset keeps a level horizon with no automated turns.

The voyage is an imagined connection between the settlement and a royal residence. The channel, boats, greetings and palace dock are illustrative. The route is compressed for the experience. The [Old Kingdom sailing relief](https://amysterling.org/vr/egypt/?artifact=543894) and [later model boat](https://amysterling.org/vr/egypt/?artifact=544213) in the collection offer comparisons.

## On the Nile

[Start at the landing](https://amysterling.org/vr/egypt/?stop=nile), [follow the crocodile](https://amysterling.org/vr/egypt/?stop=nile&view=crocodile) or [ride the boat](https://amysterling.org/vr/egypt/?stop=nile&view=sail). The tracked views are for touch and desktop. Bank and Reeds allow walking along the shore. Pause freezes the animation. A reduced motion preference starts the scene paused. Sound is opt-in and includes synthesized water and bird calls. The headset keeps a land-based viewpoint and uses sky reflections to avoid a mirrored render per eye.

Tap a crocodile, either boat and a plant to earn a souvenir. The stamps in the field notes also jump to the three viewpoints. Press the gold medal at the Maker Station after returning with bread to save a PNG in the browser. Progress lasts until Play again or page reload.

The composition imagines a Nile branch in the Giza floodplain. The distances, skyline, vegetation, rigging, crew, weather and wildlife behaviour are illustrative. The medal is a modern design. The river uses local geometry, textures and shaders in nile.js, crocodile.js and current.js. The crocodile swims using a travelling wave along the tail. This later wildlife stop is separate from the boat journey. The crew here stand in fixed poses on the moving hulls.

## References

- [AERA on the Sphinx quarry, causeway and temples](https://aeraweb.org/projects/who-built-the-sphinx/)
- [AERA’s Giza excavations](https://aeraweb.org/projects/lost-city/) and [Building M discussion, pages 12–13](https://aeraweb.org/wp-content/uploads/2022/08/aeragram19_2.pdf#page=12)
- [MFA Boston, Menkaura and queen](https://collections.mfa.org/objects/230/king-menkaura-mycerinus-and-queen)
- [Khufu’s pyramid](https://egymonuments.gov.eg/monuments/the-great-pyramid/) and [passages](https://www.nature.com/articles/s41467-023-36351-0/figures/1)
- [Poly Haven](https://polyhaven.com/textures) CC0 materials. The limestone surface combines sandstone_cracks and [old_sandstone_02](https://polyhaven.com/a/old_sandstone_02) (blocks.webp). The sky uses [Qwantani Late Afternoon Pure Sky](https://polyhaven.com/a/qwantani_late_afternoon_puresky) (sky.webp). Other asset names match the map filenames before the diff or nor_gl suffix.
- Three.js r180, Noto Sans Egyptian Hieroglyphs, Manrope and Cormorant Garamond. See local license files.

## The Treasury

[Open the collection](https://amysterling.org/vr/egypt/?stop=artifacts), [explore the jeweler’s bench](https://amysterling.org/vr/egypt/?stop=workshop) or [go to the palace display in 3D](https://amysterling.org/vr/egypt/?stop=palace&view=treasures). Choose Explore, then Artifacts, to open the collection. Back to trip leaves the collection and any open object note in one tap. Tap a photo to zoom and drag to pan. Some objects have several views. The photo button or a horizontal swipe when zoomed out cycles through them. Use a link such as [Menkaure](https://amysterling.org/vr/egypt/?artifact=543935) to open a record directly.

The 94 object records and 153 photographs in collection.js and met/ come from [The Metropolitan Museum of Art Open Access program](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access). All selected objects have public domain images in the [museum API](https://metmuseum.github.io/). The object number in each image filename is the Met object ID. The prefix s indicates a thumbnail and a numbered suffix indicates an additional view. Dates, materials, credit lines and accession numbers follow the museum catalog. Each viewer links to the original record. Clues and groupings were written for this experience.

The collection covers 74 Old Kingdom objects and 20 later Middle Kingdom examples, including one dated to the Late Middle Kingdom. Museum photographs are comparisons. They do not establish ownership by Menkaure or a findspot in Khufu’s pyramid. The three scrollable scenes are AI-generated illustrations. The jeweler’s bench is inspired by later work. The 3D objects in treasures.js are original approximations.

[Studio Small 08](https://polyhaven.com/a/studio_small_08) supplies specular lighting. [Rough Linen](https://polyhaven.com/a/rough_linen) supplies the textile maps. Both are CC0 from Poly Haven. HDRLoader.js is from Three.js r180 with a local import, covered by THREE-LICENSE.
