// Stable encounter ID, independent of the road order. These are rounded
// snapshots within fossil ranges, not dates for the first or last individual.
const entries=[
 [70,'Diet uncertain. It may have eaten plants and small animals.','Walked on two legs.','Its hollow crest looks like a cassowary’s. Much of the tail is missing from the skeleton, so its full length is uncertain.'],
 [70,'Possible omnivore with a toothless beak.','Ran on two long legs.','Alberta fossils show down on youngsters and long, wing-like feathers on adult arms. What adults did with those wings is still a mystery.'],
 [67,'Plant eater. Its beak clipped tough leaves.','Walked on four sturdy legs.','The brow horns of a young Triceratops curved back. As it grew, the tips turned forward.'],
 [67,'Predator and scavenger with a bone-crushing bite.','Walked on two legs, balanced by its tail.','A healed duckbill tail has a T. rex tooth lodged in it. The duckbill survived the bite! The nest and family here are imagined.'],
 [74,'Predator with a curved claw on each second toe.','Ran on two legs. There’s no evidence it could fly.','A row of bumps on an arm bone shows where long feathers attached. We imagine the young spreading them for balance.'],
 [150,'Plant eater with a small beak and leaf-shaped teeth.','Walked on four legs and browsed low plants.','Two staggered rows of plates lined the back. Tiny channels in the bone once carried blood vessels.'],
 [67,'Plant eater that cropped low vegetation.','Walked on four legs.','Bones in the skin formed armor. Stiff tail bones supported a heavy club. The tree strike here is an imagined demonstration.'],
 [75,'Plant eater with hundreds of tightly packed teeth.','Could walk on two or four legs.','Air passages looped through the crest. Models suggest deep adult calls and higher notes from the young. We imagined the voices you hear.'],
 [190,'Predator with curved, serrated teeth.','Walked and ran on two legs.','Fossils show two thin crests on its skull. They may have helped it show off. The colorful neck fan is our invention. No fossil shows one.'],
 [120,'Plant eater with a sharp, parrot-like beak.','Youngsters likely used four legs. Adults walked on two.','One fossil preserves long bristles along the tail. Other finds include groups of youngsters buried together.'],
 [67,'Likely ate mostly plants. Its full menu is uncertain.','Moved on two legs, with a long balancing tail.','Some domes show healed injuries. Scientists still debate whether these dinosaurs clashed head-on as they do here.'],
 [151,'Plant eater that could reach high branches.','Walked on four legs, with longer legs in front.','Its name means “arm lizard.” High shoulders helped lift the neck, so it could reach leaves above other plant eaters.'],
 [76,'Plant eater with rows of replaceable teeth.','Could move on two or four legs.','Nests in Montana hold eggs and young of different ages. The worn teeth of some little ones show they ate while still in the nest.'],
 [70,'Probably ate mostly plants, despite its huge claws.','Walked on two legs. Its weight suited life on the ground.','Three giant claws grew on each hand. Did they draw in leaves or make a dazzling display? We’re still looking for clues.'],
 [70,'Likely omnivore. Fish were part of its diet.','Walked on two legs with broad feet.','Scientists knew it mostly from a pair of giant arms for decades. A later find included fish remains inside the body.'],
 [68,'Probably caught small animals in its long, toothless beak.','Flew on two wings and walked on all fours.','This flying reptile was a pterosaur. Its fourth finger held out a giant wing membrane. Most of what we know about its body comes from a smaller relative.'],
 [125,'Small predator. One fossil preserves a lizard in its belly.','Ran on two legs, trailing a very long tail.','Microscopic pigment structures in its fuzzy coat suggest reddish brown bands on the tail.'],
 [120,'Small predator. Fossils preserve meals of birds and fish.','Could glide. How it climbed or launched is still debated.','Long feathers grew on all four limbs. Tiny pigment structures suggest the feathers shimmered like a raven’s.'],
 [96,'Predator with cone-shaped teeth well suited to catching fish.','Waded and likely swam. How it hunted in water is debated.','Tall spines rose from the backbone, and the tail was deep like a paddle. Its exact swimming style is still uncertain.']
];
// Approximate fossil lengths in metres from the Natural History Museum
// Dino Directory, in stable ID order. The art uses its own scene scale.
// Lü et al. (2017) describe a partial tail for the Corythoraptor specimen.
const lengths=[null,4,9,12,1.8,9,8,9,7,2,3,22,9,10,10,10.8,1.1,.8,14];
export function record(id,spec){
 const [age,diet,movement,fossil]=entries[id];
 const metres=lengths[id];
 const feet=metres?(metres/.3048).toFixed(metres<=2?1:0):null;
 const length=metres?metres+' m ('+feet+' ft)':null;
 const period=age>174?'Early Jurassic':age>143?'Late Jurassic':age>100?'Early Cretaceous':'Late Cretaceous';
 const date='About '+age+' million years ago';
 const museum=id===0?null:id===15?'https://www.nps.gov/bibe/learn/nature/fossils.htm':'https://www.nhm.ac.uk/discover/dino-directory/'+spec.title.split(' ')[0].toLowerCase()+'.html';
 const link=id===0?'https://www.nature.com/articles/s41598-017-05016-6':
   id===8?'https://doi.org/10.1017/jpa.2020.14':
   id===7?'https://pmc.ncbi.nlm.nih.gov/articles/PMC3807589/#table-11':
   id===13?'https://www.nature.com/articles/s42003-023-04552-4':
   id===14?'https://www.nature.com/articles/nature13874':
   id===15?'https://doi.org/10.1080/02724634.2020.1780247':museum;
 return {id,title:spec.title,place:spec.place,age,period,date,diet,movement,fossil,link,museum,metres,length,measure:id===15?'Wingspan':'Length'};
}
