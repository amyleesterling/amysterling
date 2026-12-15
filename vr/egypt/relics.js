// A separate handling collection. These are interpretive models. A number
// at the end of a record opens an independent example in The Met's collection.
const sets=[
 ['Animals',[
  ['falcon','Falcon of Horus','Look at the curved tip of the beak. A falcon was one way artists showed Horus, a god closely linked to the king.'],
  ['gazelle','Gazelle with gold horns','Can you trace a curve from the base of each horn to the tip? Gazelles lived at the edge of the desert.'],
  ['ibis','Ibis in two stones','The pale body and dark head copy the colors of the sacred ibis. This bird was linked to Thoth, a god of writing.'],
  ['cat','Cat with a gold collar','See how the tail curls around the paws. Bronze cats like this became especially popular long after Menkaure.'],
  ['hippo','Blue river hippo','Find the water plants painted on the hippo’s back. Our model takes its colors from Middle Kingdom hippos made centuries after Menkaure.',544227],
  ['scarab','Scarab beetle','Follow the line between the wing cases. Egyptians connected this beetle with the morning sun. Scarab seals became common later.'],
  ['lion','Guardian lion','Compare the smooth paws with the carved mane. Egyptian artists sometimes put lions at entrances.',549541],
  ['ram','Ram with curling horns','Turn the ram sideways. Its curved horns and the rows of its collar follow two very different patterns.'],
  ['jackal','Watchful jackal','The tall ears gave this animal a sharp outline. A black jackal was a way to show Anubis, a guardian of burial places.'],
  ['duck','Duck-shaped box','Spot the thin seam below the wings. Later Egyptian craftspeople turned the back of a resting duck into the lid of a box.']
 ]],
 ['Royal household',[
  ['bust','A king in dark stone','The carved flaps at the sides of the face belong to a royal headcloth, the nemes. Compare them with the stone king in the museum.',543935],
  ['coffer','Painted coffer','How many animals can you spot? We borrowed the idea of painted wooden chests from later Egyptian furniture.'],
  ['throne','The lion throne','Look for the two animals hiding in the armrests. We imagined this high-backed throne for the royal audience.'],
  ['chair','Papyrus chair','The openwork back looks like stems growing together in a marsh. Which parts would be hardest to carve?'],
  ['stool','Folding stool','Look underneath. Crossing two pairs of legs made it possible to fold some Egyptian stools flat for travel.'],
  ['urn','Two-handled vessel','The curled handles end in flowers. This imagined vessel combines gold edging with the warm bands of Egyptian calcite.',543888],
  ['monkey','Monkey ointment jar','Look closely at the monkey’s arms. What is she holding? Small stone jars like this one could hold scented ointment.',543898],
  ['blooms','Blue water lilies','The flowers we often call Egyptian lotuses are water lilies. Some open in sunlight and close later in the day.'],
  ['headrest','Curved headrest','The cradle supported the side of a sleeping person’s head. Turn it over to see how the base keeps it steady.',551282],
  ['oils','Stone tablet for seven oils','Count the little hollows. A tablet like this was used for seven special oils in Egyptian rituals.',544001]
 ]],
 ['Jewels',[
  ['diadem','Flower diadem','A narrow band can hold a whole garden of little flowers. Compare this imagined design with a later royal diadem.',544229],
  ['collar','Broad bead collar','Trace the rows of beads from one end to the other. A collar like this spread over both shoulders.',544168],
  ['shell','Shell amulet','A cord passed through a small loop to hold the shell. Amulets were worn in the hope of protection.',570914],
  ['bracelet','Falcon cuff','The gold borders frame little inlaid panels. Look for the round sun above a falcon’s head.',544130],
  ['drops','Teardrop earrings','Find the little loops at the top of the blue drops. Earrings became fashionable in Egypt much later than the Giza pyramids.'],
  ['pectoral','Winged pendant','A pectoral is a large ornament worn on the chest. Look closely at the wings, then compare a later royal example.',544232],
  ['anklet','Claw anklet','Count the pointed drops. The museum has an anklet with tiny animal claws made of metal from a later period.',544233],
  ['ring','Blue stone ring','The wide rim holds the polished stone in place. Try looking through the ring from one side.'],
  ['beads','Necklace of tube beads','Long beads alternate with short spacers. How would you repeat this pattern with beads of your own?',547096],
  ['ankh','Ankh pendant','Find the loop above the crossbar. The ankh was the Egyptian sign for life.']
 ]],
 ['Stone and clay',[
  ['calcite','High-shouldered jar','Follow a band of honey-colored stone around the jar. The maker could shape the stone but its stripes grew naturally.',543888],
  ['lugjar','Jar with two lugs','Find the two little handles on the sides. A string through pierced lugs could help secure a cover.',543939],
  ['ewer','Copper ewer','A long narrow spout can send a thin stream of water right where you need it. An ewer often went with a basin.',561064],
  ['basin','Washing basin','A wide opening catches water poured over hands. Compare the shallow sides with the ewer’s tall neck.',551977],
  ['unguent','Lidded ointment pot','The overhanging lid was easy to lift. Small pots protected precious scented oil and cream.',543929],
  ['beerjar','Clay storage jar','Spot the stopper at the neck. Sealing a jar helped keep its contents safe in a storeroom.',545798],
  ['recurve','In-curving stone bowl','Trace the lip toward the middle. Stoneworkers had to hollow out a space wider than the opening.',543887],
  ['nw','Miniature round pot','Look for the tiny flat base. This rounded shape is sometimes called a nu-pot after a hieroglyph.',543928],
  ['goblet','Lily cup','The bowl opens like a flower above a long stem. This design takes inspiration from cups of a later period.'],
  ['libation','Offering stand','A tall stand raised a basin above the floor. The museum example carries the name of King Khafre.',543910]
 ]],
 ['Scribes',[
  ['scribe','Seated scribe','Look at the way the papyrus rests on the scribe’s lap. His crossed legs make a writing desk.',543900],
  ['palette','Writer’s palette','Find the wells for red and black. Scribes used red for headings and other marks that needed to stand out.'],
  ['register','Grain account','Try counting the marks in each line. This practice account is imaginary. Scribes recorded who delivered grain and how much arrived.',551095],
  ['brushes','Reed brush jar','Look at the fine ends of the stalks. Scribes could fray the end of a rush to make a brush.'],
  ['case','Document tube','A tied roll fits inside the long cylinder. Cases helped protect writing material on a journey.'],
  ['seal','Cylinder seal','Roll a carved cylinder over soft clay and the pattern repeats. This model uses a decorative band.',561718],
  ['bulla','Stamped clay seal','A lump of clay pressed over a cord could show if someone had opened a package.',568268],
  ['weight','Stone weight','A weight on one pan could help a trader measure goods on the other. The deben was a unit of weight.',543881],
  ['scales','Balance with two pans','Which way would the beam tip if you added more grain to one side? Follow each cord up to its hook.'],
  ['papyrus','Tied papyrus scroll','Could you store a long message in a small space? A sheet could roll up and be tied with cord.']
 ]],
 ['Feast',[
  ['bread','Basket of bread','How many different shapes can you spot? Ancient bakers made many kinds of loaves from grains such as emmer wheat.',544258],
  ['fruit','Fruit offering','Look for purple figs and bunches of grapes. Egyptian artists painted piles of fruit on offering tables.'],
  ['scoop','Grain scoop','The long handle helps the scooper reach into a deep basket. Turn it over and look at the shallow bowl.'],
  ['honey','Honey pot','A cord holds the covering in place. Honey gave food a sweet taste and was also a valuable gift.'],
  ['quern','Grinding stone','A smaller stone rubbed grain against the long sloping surface. Making flour took many passes.',552233],
  ['measure','Grain measure','Imagine filling this to the same level each time. Measuring by volume helped track supplies.'],
  ['strainer','Brewing strainer','Liquid trickles through tiny holes while larger bits stay behind. Bread and beer were everyday foods.',543870],
  ['mould','Conical bread mold','Imagine a loaf turned upside down. Giza bakers used large clay molds to bake bread.'],
  ['waterpot','Water jar in a stand','A rounded bottom needs something to hold it up. The open wooden frame fits the belly of the jar.'],
  ['tray','Woven serving tray','Follow the woven strips under the rim. A light tray helped carry many small offerings at once.']
 ]],
 ['Workshop',[
  ['sandal','Woven sandal','Find the loop where a toe would go. Plant fibers could be woven into footwear as well as baskets.'],
  ['spindle','Drop spindle','A small weight keeps the shaft spinning. The twist changes loose flax fibers into stronger thread.'],
  ['loom','Ground loom','Look for the bars holding the long threads apart. Weavers passed other threads across them to make cloth.',551052],
  ['linen','Folded linen','Linen starts as the stem of a flax plant. Compare the fine cloth with the thicker weave of the tray.',548802],
  ['skein','Flax on a reel','Follow the thread around the wooden arms. A reel keeps long lengths of spun fiber from tangling.'],
  ['mallet','Carpenter’s mallet','Turn the rounded head around. A woodworker could tap a joint together with the broad end.',569688],
  ['wheel','Potter’s turntable','A turning surface helped a potter shape a round vessel with even walls. Find the axle under the disk.'],
  ['mirror','Copper hand mirror','A polished metal disk could show a face. See how the stalk-shaped handle fits into the back.',544234],
  ['box','Sliding-lid box','Follow the grooves along the rim. A flat wooden cover could slide in to keep small pieces together.'],
  ['pigment','Painter’s colors','Black, red, white, blue and yellow sit in separate hollows. Artists ground pigments and mixed them with a binder.']
 ]],
 ['Music and play',[
  ['harp','Arched harp','Each string reaches a different place on the curved neck. Which one do you think makes the lowest sound?'],
  ['sistrum','Sistrum rattle','Imagine the loose pieces rattling against the frame. The museum has a sistrum bearing the name of King Teti.',543897],
  ['pipes','Two reed pipes','Count the finger holes down each pipe. Covering different holes changes the pitch.'],
  ['drum','Hand drum','Follow the laces that hold the skin tight. Egyptian drummers could keep time for singers and dancers.'],
  ['clappers','Wooden clappers','Try tapping your palms together. A musician could strike the two curved pieces together to mark a beat.'],
  ['senet','Senet board','Ten spaces across, three down. Players raced their pieces along a path. The full ancient rules are lost.'],
  ['mehen','Coiled snake game','Begin at the tail and follow the spiral. The board copies a coiled snake called Mehen.'],
  ['sticks','Throwing sticks','Each stick has a dark side and a light side. The sides that landed face up could tell a player how far to go.'],
  ['hounds','Hounds and jackals','Follow the two lines of holes up the board. This later game had pegs with animal heads.',543867],
  ['ball','Stitched ball','Spot the lines joining the panels. Some ancient balls were made by wrapping or stuffing soft material.',545777]
 ]],
 ['On the Nile',[
  ['barque','Royal river boat','Look at the high ends and the little cabin. The river gave the court a route between settlements.',544259],
  ['raft','Reed raft','Bundles of stems tied side by side can float together. Can you find every binding?'],
  ['sailboat','Square-sailed boat','The wind usually blows from the north in Egypt. Sails helped boats travel south against the river current.',543894],
  ['oar','Steering oar','The broad blade pushes against the water to turn a boat. Look for an oar near the stern in the museum picture.',544213],
  ['basket','Fish trap','A narrow entrance leads into a wider basket. A fish could swim in and have trouble finding the way out.'],
  ['line','Coiled mooring rope','Start at one end and follow the rope to the center. Crews used ropes to tie boats at a landing.'],
  ['float','Net with floats','Look for the light floats above and the weights below. Together they help a net hang open in water.',548547],
  ['fish','Fish-shaped dish','Turn the dish until you can see the tail and eye. Nile fish inspired the shapes of dishes and little charms.'],
  ['chest','Boatman’s cargo chest','A low wooden chest could keep belongings together on deck. Find the rope handles at each end.'],
  ['riverpot','Travel flask','The loops let a cord carry this flat round bottle. Flasks like this became common in Egypt in later times.']
 ]],
 ['Building Egypt',[
  ['granary','Model granary','Follow the stairs up to the roof. Grain could go into the top of a storehouse and come out near the bottom.'],
  ['villa','House with a courtyard','Flat roofs made extra outdoor space. Find the opening that lets daylight into the center of this model.'],
  ['garden','Pool and garden model','Look down into the pool. This model takes inspiration from Middle Kingdom garden models made centuries after Giza.',544256],
  ['bakery','Model bakery','Find the working space beside the row of ovens. The later museum model even has tiny bakers at work.',544258],
  ['pyramid','Cased pyramid','A smooth layer of white limestone once covered most of the Great Pyramid. Today many of those blocks are gone.'],
  ['mastaba','Mastaba tomb','Compare the flat roof and sloping sides with the pyramid. A mastaba could have rooms for visitors to bring offerings.',543937],
  ['column','Papyrus column','The column is a bundle of carved stems. See how the top opens out like a plant.'],
  ['tiles','Blue wall tiles','The glazed tiles look like sections of a woven reed mat. Blue tiles lined rooms beneath Djoser’s Step Pyramid.',543904],
  ['plumb','Builder’s level','When the frame stands level, the weighted cord hangs over the center mark. Can you find it?'],
  ['sled','Stone hauler’s sled','Look for the two runners under the stone. Teams could pull loaded sleds over prepared ground.']
 ]],
 ['River and desert',[
  ['frog','Green frog','A frog can spring out of the water or sit very still. Look at the way the artist tucked the long back legs into this tiny shape.'],
  ['croc','Crocodile figure','Count the ridges along its back. In the Nile voyage, look for those ridges breaking the surface of the river.'],
  ['goose','Painted goose','Do the stripes on the wing remind you of the rows of a collar? Geese were raised for food as well as painted on tomb walls.'],
  ['turtle','Stone turtle','Turn it upside down. The artist matched the color of two stones to the animal’s shell and feet.'],
  ['hedgehog','Hedgehog pot','Where did the artist hide the opening? A patterned surface can suggest a hedgehog’s sharp spines.'],
  ['hare','Blue hare','Those long ears give away the animal’s identity. A hare also appears in Egyptian writing.'],
  ['calf','Spotted calf','Look at the patches of brown on the hide. Can you find spots on the cattle in this carved scene?',543890],
  ['baboon','Granite baboon','Look for the tail at the base of the carving. Baboons came to Egypt through trade from places farther south.'],
  ['egg','Ostrich shell flask','A real ostrich egg has a thick shell. People could empty it through a small hole and use it as a container.'],
  ['coil','Coiled snake amulet','Find the two tiny eyes. A curled-up animal can fit in the palm of a hand.']
 ]],
 ['Village life',[
  ['miller','Grinding grain','One hand on each end of the rubbing stone helps push it back and forth. Compare a real Egyptian figure.',552233],
  ['brewer','Brewer at work','Follow the arms into the jar. Craftspeople made little models of brewing so the work could continue in the afterlife.',543870],
  ['porteress','Offering bearer','Try counting the different colors on her dress. One hand holds a load steady on her head.',544125],
  ['potter','Potter at the wheel','See how both hands support the vessel. The potter is shaping the clay while it is still soft.'],
  ['donkey','Donkey with panniers','A basket on each side helps balance the load. Donkeys carried supplies where boats could not go.'],
  ['goat','Goat with curved horns','Follow the curves of the horns with your eyes. Compare this animal with a goat carved on a relief.',543892],
  ['dog','Egyptian dog','Look at the long legs and the pointed ears. Dogs with curled tails appear in Egyptian art.'],
  ['ox','Ox in a yoke','The wooden bar across the shoulders is a yoke. Oxen could pull a plow through the soil.'],
  ['plow','Wooden plow','Find the long beam and the handles. A farmer guided the plow behind the animals.'],
  ['lift','Water lifter','A heavy weight helps lift a bucket from a canal. This later Egyptian device is called a shaduf.']
 ]],
 ['Market stalls',[
  ['figs','Basket of figs','Can you see the tiny seeds in a split fig? Fruit could be eaten fresh or dried for later.'],
  ['wheat','Emmer wheat','Look inside this sack. How would you turn the grains into flour? Emmer was an important bread wheat in ancient Egypt.'],
  ['onions','Red onions','Look for the papery skins. The dry outer layers help protect the onion inside.'],
  ['catch','Tilapia catch','Count the fish in the basket. People could dry or salt fish to make the catch last longer.',548547],
  ['stall','Model market stall','A little cloth roof makes a shady spot for customers. See if you can find a similar stall on the village street.'],
  ['kiln','Pottery kiln','A potter used heat to change soft clay into a hard pot. Find the low opening where the fire would go.'],
  ['flax','Bundle of flax','Long stems held the fibers used to make linen. It took many steps to turn a plant into a garment.',551052],
  ['garlic','String of garlic','Look for the separate cloves. Tying bulbs by their stalks makes them easy to carry and hang.'],
  ['pitch','Aromatic resin','These little pieces represent fragrant tree resin. Warming it in a bowl released a sweet smell.'],
  ['hampers','Lidded hamper','See how the lid fits around the rim. A basket like this could keep folded cloth clean.']
 ]],
 ['Royal signs',[
  ['sphinx','Limestone sphinx','The body of a lion supports a royal head. At the Great Sphinx stop you can stand between the huge paws.'],
  ['cobra','Royal cobra','Look at the broad hood. This upright cobra, called a uraeus, was an emblem of royal protection.'],
  ['horus','Horus on a seat','The falcon’s beak belongs to Horus. The red and white parts of the crown together stand for the two lands of Egypt.'],
  ['djed','Djed pillar','Look for the stack of bars near the top. This sign stood for stability.'],
  ['landing','Royal landing model','Trace your own route from the pier to the steps and under the painted columns. We imagined this landing for the voyage.'],
  ['step','Step Pyramid at Saqqara','Count the main steps. Djoser’s pyramid was already standing when the Giza pyramids were built.'],
  ['obelisk','Obelisk','The tip looks like a little pyramid. In later times pairs of tall stone obelisks stood at temple entrances.'],
  ['sun','Winged sun','Long bands of colored feathers spread to either side of a sun disk. Can you spot this motif above the throne?'],
  ['hedjet','White crown','See the rounded top. Egyptian kings wore the white crown as a sign of Upper Egypt.',329858],
  ['shen','Shen ring','Find the straight strand at the base of this loop. The encircling rope was a symbol of protection.']
 ]],
 ['Golden gifts',[
  ['tilapia','Fish cosmetic palette','The hollow lies between the head and the tail. Compare the hard edge of the fins with the smooth bowl in the middle.'],
  ['chalice','Carved lily chalice','The handles end in blooms. Imagine carving all those slender stems without breaking the soft calcite.'],
  ['nilotic','Painted river jar','Spin this pot to follow a story around its belly. What can you find in the river scene?'],
  ['hathor','Mirror of Hathor','The ears beside this face look like a cow’s ears. They help identify Hathor, a goddess linked with music and joy.'],
  ['fly','Fly jewel','The fly’s two wings frame its body. Large golden fly pendants are known from later Egyptian jewelry.'],
  ['heart','Heart amulet','The heart was a place of thought and memory for ancient Egyptians. This stylized amulet has little handles on its sides.'],
  ['fan','Feather fan','Follow each plume down to the handle. Watch the attendants move the big fans at the throne.'],
  ['incense','Incense stand','The wide foot helps this tall stand balance. The shallow bowl at the top held fragrant resin.'],
  ['pin','Hairpin with a flower','The flower at the end stayed visible when the long shaft was tucked into hair.'],
  ['casket','Rosette jewel box','A cord could pass around the two knobs on the lid. Look for rings of colored petals in the inlay.']
 ]]
]
export const families=sets.map(([name])=>name)
export const relics=sets.flatMap(([group,rows],section)=>rows.map(([id,title,detail,met],slot)=>({
 id,title,detail,met,group,section,slot,index:section*10+slot
})))
export const sculptures=new Set('falcon gazelle ibis cat hippo scarab lion ram jackal duck bust coffer throne chair stool urn monkey blooms scribe bread fruit sandal barque granary frog croc goose turtle hedgehog hare calf baboon miller brewer porteress potter donkey goat dog ox figs wheat onions catch sphinx cobra horus djed tilapia chalice nilotic hathor stall kiln landing step'.split(' '))
