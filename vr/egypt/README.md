# A morning at Giza • browser prototype
Serve the repository root over HTTPS and open /vr/egypt/. All JavaScript, fonts, textures and images are local. No build step or API keys. For embedding in the VR collection, allow xr-spatial-tracking and fullscreen and provide a direct link.

Drag to look, hold the arrow buttons or use WASD to walk. Tap artifacts and photo markers. The dial or the gold button starts the trip. Walk through the market gate and approach the throne to meet Menkaure, or use the gold buttons. After the Nile, Sphinx and pyramid, return to the baker. Take the loaf to teleport back to the workbench. On a WebXR headset the grip advances, selecting a floor point moves the rig, and pointing at a modeled object and pulling the trigger reveals its name. Controller support needs physical headset testing.

The virtual rooms are procedural Three.js geometry in world.js. Surfaces use maps from Poly Haven (CC0), procedural contact shading and static shadow maps. The playable build simplifies the plan to the main hall and forecourt. The street, gate and audience hall are interpretations. The time-machine exhibit of possible burial goods draws on [Hetepheres I’s funerary furniture](https://giza.fas.harvard.edu/sites/1509/full/). The contents of Khufu’s burial are unknown.

The [Sphinx stop](https://amysterling.org/vr/egypt/?stop=sphinx) uses a custom sculpture in sphinx.js. Face gives an elevated close-up. Front, Paws, Side, Tail and Temple jump to ground-level views. In VR, select near the horizon to cycle them. The nose, royal headcloth and lighting are artistic reconstructions. The temple structures suggest the nearby building works. Their placement and dimensions are approximate. Archaeologists found an unfinished temple and a separate town about 400 metres south. We kept the [market](https://amysterling.org/vr/egypt/?stop=market) in town. There is no established scene of routine priestly service at this Sphinx temple in Menkaure’s reign.

The Sphinx, market and [palace](https://amysterling.org/vr/egypt/?stop=palace) include static 3D people built in people.js. Their roles and poses are illustrative. The audience with the king, the Nile and the final visit to the baker use AI-generated stills with detail markers in the browser and large picture panels in VR. The VR route uses the same stops without the browser's popup articles. No recorded narration or saved progress.

## References

- [AERA on the Sphinx quarry, causeway and temples](https://aeraweb.org/projects/who-built-the-sphinx/)
- [AERA’s Giza excavations](https://aeraweb.org/projects/lost-city/) and [Building M discussion, pages 12–13](https://aeraweb.org/wp-content/uploads/2022/08/aeragram19_2.pdf#page=12)
- [MFA Boston, Menkaura and queen](https://collections.mfa.org/objects/230/king-menkaura-mycerinus-and-queen)
- [Khufu’s pyramid](https://egymonuments.gov.eg/monuments/the-great-pyramid/) and [passages](https://www.nature.com/articles/s41467-023-36351-0/figures/1)
- [Poly Haven](https://polyhaven.com/textures) CC0 materials. The limestone surface combines sandstone_cracks and [old_sandstone_02](https://polyhaven.com/a/old_sandstone_02) (blocks.webp). The sky uses [Qwantani Late Afternoon Pure Sky](https://polyhaven.com/a/qwantani_late_afternoon_puresky) (sky.webp). Other asset names match the map filenames before the diff or nor_gl suffix.
- Three.js r180, Noto Sans Egyptian Hieroglyphs, Manrope and Cormorant Garamond. See local license files.
