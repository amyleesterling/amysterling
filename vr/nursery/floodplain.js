// The dimensions stage the encounter in metres. Each stop represents a separate time and place.
const rows=[
 ['stego','Stegosaurus','United States',2.75,.89,9.6,97,'How many little plates can you see above the stream?','Stegosaurus had two staggered rows of plates. Blood vessels ran through the bone beneath their surface.'],
 ['anky','Ankylosaurus','North America',1.78,.69,8.8,84,'Find the tiny club at the end of the calf’s tail.','Bony plates called osteoderms grew in the skin. At the end of the tail, thick bones formed a heavy club.'],
 ['para','Parasaurolophus','North America',3.72,1.15,11.4,112,'Watch the little ones splash at the edge of the pond. Listen as two adults lift their dripping bills and call to each other.','Long hollow passages curved inside the crest. Air moving through them could have made a resonant sound.'],
 ['dilo','Dilophosaurus','Arizona',2.13,.65,7.7,269,'Look for two thin crests above the eyes when the neck fan opens.','Fossils show the two crests. The colorful neck fan is imagined.'],
 ['psitta','Psittacosaurus','Asia',.83,.34,4.64,730,'See the youngsters slip behind a tree and peek out one at a time.','A fossil from China preserves a fan of long bristles along the top of the tail.'],
 ['pachy','Pachycephalosaurus','North America',1.13,.96,6.4,328,'A third dinosaur darts in. Can you see where the domes touch?','The dome of an adult skull could be more than 20 centimeters thick. Scientists still debate how it was used.'],
 ['brachio','Brachiosaurus','United States',11.2,2.42,12.05,48,'Look up past the calf. How high can its mother reach?','The front legs were longer than the hind legs. High shoulders helped lift the long neck.'],
 ['maia','Maiasaura','Montana',2.61,.39,9.3,144,'Watch the nests. Which shell opens first?','Nesting grounds in Montana preserve eggs, nests and young of different ages.'],
 ['theri','Therizinosaurus','Mongolia',4.37,1.36,10.8,176,'Who reaches up first? Watch the youngster copy the movement.','The long curved claws may have helped draw leaves closer. Some scientists think their size made them useful for display. We imagined how the family might practise together.'],
 ['deino','Deinocheirus','Mongolia',3.9,1.27,10.6,89,'Watch the bill open to scoop up water. This is one way it might have used that broad lower jaw.','A pair of enormous arms was found decades before scientists could reconstruct the whole animal.'],
 ['quetzal','Quetzalcoatlus','United States',3.93,1.29,10.96,174,'Can you see the long fingers fold as the pair touches down?','Quetzalcoatlus was a pterosaur. One very long finger on each hand held up the wing membrane.'],
 ['sino','Sinosauropteryx','China',.52,.29,3.7,860,'How many of the six little striped tails can you follow at once?','Microscopic structures preserved in fossils suggest reddish brown bands along the tail.'],
 ['micro','Microraptor','China',.92,.71,5.3,690,'Follow the pair from the rock to the branch across the road.','Long feathers grew on both the arms and the legs. Fossil pigments suggest glossy, iridescent black plumage. We imagined the colored bands.'],
 ['spino','Spinosaurus','North Africa',4.8,1.32,12,64,'Which sail is closer to the beach? Follow the ripples as the swimmers come up for air.','Tall spines rose from the backbone. Its deep tail offers clues about how it moved in water.']
];
export const additions=rows.map(([key,title,place,h,b,distance,hz,prompt,note])=>({
 key,title,place,distance,hz,prompt,note,adult:[h],young:key==='quetzal'?[b,-2.18,2.64]:[b,-.38*b,Math.min(2.75,h*.7)],fact:prompt+' '+note
}));
