# A morning at Giza • browser prototype

[Development handoff and testing checklist](HANDOFF.md)

Serve the repository root over HTTPS and open /vr/egypt/. All JavaScript, fonts, textures and images are local. No build step or API keys. For embedding in the VR collection, allow xr-spatial-tracking and fullscreen and provide a direct link.

The gold **Next** button takes you through eleven stops. You can skip an activity at any time. **Back** retraces your visits, including jumps from the numbered **Map**. Tap the baker’s loaf or choose **Next** to return to Maker Station. Both the portal and **More VR experiences** open [the VR collection](https://amysterling.org/vr/). **Play again** resets the route and the Nile medal.

Drag to look around. Tap open ground to walk or choose **Explore → Walk** for movement arrows. WASD works on a keyboard. **Look ahead** restores the opening view. Tap a person for a short holographic job card. **Read aloud** and **Hear hint** use the device’s speech support. The speaker enables local music and ambient sounds. In **⋯ → Background music**, follow the journey or choose a single track. [Listen to all seven pieces](https://amysterling.org/vr/egypt/soundtrack/). The listening page works on a phone independently of the 3D scenes.

[Hear all ten Egyptian lines on your phone](https://amysterling.org/vr/egypt/voices/). In the [market](https://amysterling.org/vr/egypt/?stop=market), press **Hear voices** and walk past the stalls. At [Menkaure’s court](https://amysterling.org/vr/egypt/?stop=king), press **Hear the king** and wait for the gift bearer. Tap a caption to replay it. Tap a speaker and choose **Hear Egyptian** to listen on demand. Use **Options** to switch automatic voices and captions on or off. The voices are synthetic and use modern readings of ancient words. See [the inscription, vocabulary and recording notes](HANDOFF.md#voices-of-giza).

Tap an item to hold it. Drag to turn it and pinch or scroll to look closer. **Carry** keeps the item in view while you move. **Put back** restores it. At the [bead bench](https://amysterling.org/vr/egypt/?stop=beads), choose colors, repeat your pattern and keep the necklace. Meet the king, accept the lotus pendant and take it home. This browser saves the bead colors, a gift flag and the shape of your latest pot when local storage is available.

Open the [potter’s wheel](https://amysterling.org/vr/egypt/?stop=market&view=potter) from the market, **Explore → Make a pot** or the potter’s job card.

1. **Shape** a jar, bowl or flask. Tap or click the outside to press it in at that height. Drag away from the center on either side to widen it. Pull up to raise the walls. Use **Smooth**, **Undo** and **Redo** as you work.
2. **Paint** with your finger or mouse. Choose a color, draw with the brush, stamp a sign or wrap a border around the pot. The size button cycles through three sizes. Drag a stamp before you let go to position it. Turn the pot with the curved arrows or drag beside it. You can return to **Shape** and the paint will follow the clay.
3. **Fire pot** when you’re happy with it. Pick it up, turn it over or start another. The latest fired piece appears at [Maker Station](https://amysterling.org/vr/egypt/?stop=home) in this browser. If storage is blocked it lasts for the current page.

In VR, press the wall with your index finger. Pinch the clay and pull out or up. Your other hand can work on a different part of the pot. In Paint, touch the clay to draw or stamp a sign. Point and pinch to choose tools on either side of the wheel. With controllers, point and hold a trigger to work the clay or draw. Pinch or grip the finished pot to lift it. Select **Back to market** to continue the journey.

Real clay needs time to dry before firing. Our wheel skips the wait. The colors, decorative bands and individual hieroglyphs are creative choices. They do not reproduce a specific ancient pot.

The market has 56 things to pick up, plus the pot you make. Tap **Step back** to retrace your latest move. **Previous** leaves the market. Try the [large calcite jar](https://amysterling.org/vr/egypt/?stop=market&view=jar) with two hands in VR or tap it with one finger on a phone.

For WebXR, use **⋯ → Enter VR**. Point at open ground and pinch to move. Pinch a worker to see their job card, then pinch beside the card to put it away. You can also point at the row below the horizon to navigate. On compatible hardware, reach and pinch or use a controller trigger or grip to hold a nearby object. Rotate your wrist to examine it. Release to return it. Point at a more distant object to select it. Hand recognition requires the headset to expose tracking data. The page does not request webcam access. Headset controls have been checked with simulated inputs. Physical headset testing is still needed.

The virtual rooms use Three.js, original geometry and locally hosted 3D models. Surfaces use maps from Poly Haven (CC0), procedural contact shading and shadow maps. The hall opens onto side galleries and a terraced garden. The street, gate and audience hall are interpretations. The time-machine exhibit of possible burial goods draws on [Hetepheres I’s funerary furniture](https://giza.fas.harvard.edu/sites/1509/full/). The contents of Khufu’s burial are unknown.

The [Sphinx stop](https://amysterling.org/vr/egypt/?stop=sphinx) combines the rock body from sphinx.js with a reworked Meshy royal bust in estate/horizon.glb. [Inspect the face](https://amysterling.org/vr/egypt/?stop=sphinx&view=face) from above ground level. Face gives an elevated close-up. Front, Paws, Side, Tail and Temple jump to ground-level views. In VR, select View to cycle through them. In the browser, Dusk switches between daylight and [an imagined evening](https://amysterling.org/vr/egypt/?stop=sphinx&light=dusk). The sky, sunset and lighting are artistic choices. The nose, royal headcloth and lighting are artistic reconstructions. The temple structures suggest the nearby building works. Their placement and dimensions are approximate. Archaeologists found an unfinished temple and a separate town about 400 metres south. We kept the [market](https://amysterling.org/vr/egypt/?stop=market) in town. There is no established scene of routine priestly service at this Sphinx temple in Menkaure’s reign.

## Inside the Great Pyramid

[Climb to the north entrance](https://amysterling.org/vr/egypt/?stop=pyramid) by tapping the walkway, or select **Climb the steps**. Follow the changing walk button through the junction and up the [Grand Gallery](https://amysterling.org/vr/egypt/?stop=pyramid&view=gallery). **Stop here** pauses the walk. **Next** skips ahead. WebXR and reduced motion use short jumps between viewpoints.

The original entrance is about 17 metres up. We added a visitor stairway, a wooden path, lights and standing room. The route passes through the plugged section. Two real side routes, one continuing down into the rock and one to the room called the Queen’s Chamber, are explained at their junctions. They are outside the playable route.

The [King’s Chamber](https://amysterling.org/vr/egypt/?stop=chamber) has five stone courses and nine roof beams. Its plain, hollow granite coffer is at the west end. The [linen figures](https://amysterling.org/vr/egypt/?stop=chamber&view=mummies), projected signs and 24 objects in [Gifts](https://amysterling.org/vr/egypt/?stop=chamber&view=gifts) and [Jewels](https://amysterling.org/vr/egypt/?stop=chamber&view=jewels) are time-machine displays. **Explore → Plain room** hides the displays. **Explore → Door** faces the open corridor. Tap through it to return to the gallery.

## Inside the royal court

Open the [audience with Menkaure](https://amysterling.org/vr/egypt/?stop=king). Use **Explore** to visit [the queen and her companions](https://amysterling.org/vr/egypt/?stop=king&view=queen), [the guards](https://amysterling.org/vr/egypt/?stop=king&view=guards) or the throne. The queen’s identity is uncertain. Her clothes, the court, the lion throne, the uniforms and the architecture are imaginative interpretations. **Art study** opens the original illustrated reference. All eleven stops in the main trip are 3D scenes, including [the baker](https://amysterling.org/vr/egypt/?stop=baker). Choose [Watch the baker](https://amysterling.org/vr/egypt/?stop=baker&view=bake) to see the dough pressed, shaped and baked in a clay mold. The demonstration compresses time. Reduced motion shows four still stages. The bread basket also returns you to Maker Station.

The 48-metre-wide hall opens into a [garden](https://amysterling.org/vr/egypt/?stop=palace&view=garden) with four pools, [lotus fountains](https://amysterling.org/vr/egypt/?stop=palace&view=fountains), shaded terraces and a view across the Nile. The hanging gardens and water jets are fantasy elements inspired by stories about Babylon. Walk by tapping a path, holding the up arrow or choosing **Explore → River view**. Visit [the grape arbor](https://amysterling.org/vr/egypt/?stop=palace&view=vines) or [the first of eight animal carvings](https://amysterling.org/vr/egypt/?stop=palace&view=animals). Try lifting the grapes and turning one of the carvings. Listen for the music change when crossing the palace steps.

The tour uses 18 rigged Meshy characters. Four walking animations, eight extra clips and joint controls animate the court, boats and streets. The king’s pose, kilt, fans and fan motion were adapted to the raised dais. Motion respects the reduced-motion browser preference. Choose **Set Sail to the Royal Dock** for the voyage if reduced motion is enabled.

## The 150 palace treasures

**Explore → 150 treasures in 3D** opens [the collection](https://amysterling.org/vr/egypt/?stop=treasures). Each of 15 tables has ten different objects. Tap one, drag to rotate, pinch to zoom, or use the buttons. **Listen** reads the description on devices with a voice. **Visit this table** puts the visitor in front of the actual object in the palace. Select individual pieces with a link such as [the blue hippo](https://amysterling.org/vr/egypt/?treasure=hippo). There are 54 links to museum comparisons. Some examples are from much later periods, as indicated in the guide. This is an imaginary teaching collection.

In WebXR select a display object or cycle through **View** in the palace to see the collection at eye height. Use the arrows, **Turn**, **Tilt** and **Done**. Grip closes inspection before continuing the trip.

The 75 original Meshy assets comprise the 18 figures, 56 collection pieces and a fountain. The other 94 treasures are original geometry in workshop.js. The small table sculptures share an atlas and the inspection view loads the full individual model on demand. Compact GLBs and surface maps in estate/pocket retain the geometry, rig and animation with smaller texture maps. Use the query parameter `quality=light` or `quality=full` to override automatic device selection. Detailed geometry and foliage switch with distance. Three.js r180 and meshoptimizer licenses are included. Building and plant textures include CC0 samples from Poly Haven, including sandstone blocks, reed roofing, floor tiles, palm bark, periwinkle, island tree, Ursinia and Bermuda grass. Original generated reference art informed the models and supplies the goldwork and painted panels.

[Compare the clay before and after firing](https://amysterling.org/vr/egypt/compare/#clay). The other eight comparisons show [the earlier build](https://github.com/amyleesterling/amysterling/commit/e33eea7a77d735ce9a628c50deb383c2a46a52c0) and [the first pottery update](https://github.com/amyleesterling/amysterling/commit/26cd6b65d219f9e4161b02b28739b542aebf213e). Drag the divider or use **Before** and **Now** to see the same camera position in each. Each pair links to the interactive scene. [Surface credits and build instructions](HANDOFF.md#surface-sources).

## From the market to the palace

The market gate and Next both lead to the [Nile voyage](https://amysterling.org/vr/egypt/?stop=boat). Ride on the foredeck, pass a grain boat, a reed carrier and a canopied boat, then dock at the royal landing. Wave a raised tracked hand or controller left, right and back, or tap a passing boat to greet its crew. The gates open on approach. Next at the dock takes you on an escorted walk into the palace. You can skip the walk.

A crocodile surfaces to the right between the first and second boats. [Start beside the crocodile](https://amysterling.org/vr/egypt/?stop=boat&view=crocodile) and choose Resume to watch it swim. The crossing takes about 56 seconds at regular frame rates. At the market dock, the large gold button says **Set Sail to the Royal Dock**. Use the same button to pause or resume. **Skip ride** goes straight to the landing. Replay leaves from the market again. The browser turns toward each crew until you drag to look around. Explore → Look ahead restores the guided view. The headset keeps a level horizon with no automated turns.

The voyage is an imagined connection between the settlement and a royal residence. The channel, boats, greetings and palace dock are illustrative. The route is compressed for the experience. The [Old Kingdom sailing relief](https://amysterling.org/vr/egypt/?artifact=543894) and [later model boat](https://amysterling.org/vr/egypt/?artifact=544213) in the collection offer comparisons.

## On the Nile

[Start at the landing](https://amysterling.org/vr/egypt/?stop=nile), [follow the crocodile](https://amysterling.org/vr/egypt/?stop=nile&view=crocodile) or [ride the boat](https://amysterling.org/vr/egypt/?stop=nile&view=sail). The tracked views are for touch and desktop. Bank, Reeds, [Music](https://amysterling.org/vr/egypt/?stop=nile&view=music) and [Shore](https://amysterling.org/vr/egypt/?stop=nile&view=shore) allow walking beside the river. Pause freezes the animation. A reduced motion preference starts the scene paused. Sound is opt-in and includes synthesized water and bird calls. The headset keeps a land-based viewpoint and uses sky reflections to avoid a mirrored render per eye.

Tap a crocodile, either boat and a plant to earn a souvenir. The stamps in the field notes also jump to the three viewpoints. Press the gold medal at the Maker Station after returning with bread to save a PNG in the browser. Progress lasts until Play again or page reload.

The composition imagines a Nile branch in the Giza floodplain. The distances, skyline, vegetation, rigging, crew, weather and wildlife behaviour are illustrative. The medal is a modern design. The river uses local geometry, textures and shaders in nile.js, crocodile.js and current.js. The crocodile swims using a travelling wave along the tail. This later wildlife stop is separate from the boat journey. The crews move aboard the boats. The shoreline flute player and palace musicians have articulated hands. The recorded music plays separately from the performers’ gestures.

## References

- [AERA on the Sphinx quarry, causeway and temples](https://aeraweb.org/projects/who-built-the-sphinx/)
- [AERA’s Giza excavations](https://aeraweb.org/projects/lost-city/) and [Building M discussion, pages 12–13](https://aeraweb.org/wp-content/uploads/2022/08/aeragram19_2.pdf#page=12)
- [MFA Boston, Menkaura and queen](https://collections.mfa.org/objects/230/king-menkaura-mycerinus-and-queen)
- [Khufu’s pyramid](https://egymonuments.gov.eg/monuments/the-great-pyramid/) and [passages](https://www.nature.com/articles/s41467-023-36351-0/figures/1)
- [Poly Haven](https://polyhaven.com/textures) CC0 materials. The limestone surface combines sandstone_cracks and [old_sandstone_02](https://polyhaven.com/a/old_sandstone_02) (blocks.webp). The sky uses [Qwantani Late Afternoon Pure Sky](https://polyhaven.com/a/qwantani_late_afternoon_puresky) (sky.webp). Other asset names match the map filenames before the diff or nor_gl suffix.
- WebXR hand meshes by Amazon, [MIT license](estate/hands/LICENSE.md). Gesture checks run locally in the browser.
- Three.js r180, Noto Sans Egyptian Hieroglyphs, Manrope and Cormorant Garamond. See local license files.

## The Treasury

[Open the collection](https://amysterling.org/vr/egypt/?stop=artifacts), [explore the jeweler’s bench](https://amysterling.org/vr/egypt/?stop=workshop) or [go to the palace display in 3D](https://amysterling.org/vr/egypt/?stop=palace&view=treasures). Choose Explore, then Artifacts, to open the collection. Back to trip leaves the collection and any open object note in one tap. Tap a photo to zoom and drag to pan. Some objects have several views. The photo button or a horizontal swipe when zoomed out cycles through them. Use a link such as [Menkaure](https://amysterling.org/vr/egypt/?artifact=543935) to open a record directly.

The 94 object records and 153 photographs in collection.js and met/ come from [The Metropolitan Museum of Art Open Access program](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access). All selected objects have public domain images in the [museum API](https://metmuseum.github.io/). The object number in each image filename is the Met object ID. The prefix s indicates a thumbnail and a numbered suffix indicates an additional view. Dates, materials, credit lines and accession numbers follow the museum catalog. Each viewer links to the original record. Clues and groupings were written for this experience.

The collection covers 74 Old Kingdom objects and 20 later Middle Kingdom examples, including one dated to the Late Middle Kingdom. Museum photographs are comparisons. They do not establish ownership by Menkaure or a findspot in Khufu’s pyramid. The three scrollable scenes are AI-generated illustrations. The jeweler’s bench is inspired by later work. The 3D objects in treasures.js are original approximations.

[Studio Small 08](https://polyhaven.com/a/studio_small_08) supplies specular lighting. [Rough Linen](https://polyhaven.com/a/rough_linen) supplies the textile maps. Both are CC0 from Poly Haven. HDRLoader.js is from Three.js r180 with a local import, covered by THREE-LICENSE.
