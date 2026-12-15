// A title in this scene is a role in the story. The second sentence
// points to surviving evidence or explains which part is an interpretation.
// Museum IDs refer to local Open Access comparisons, not portraits of our cast.
const work={
 menkaure:['King Menkaure','Menkaure ruled Egypt when the third great pyramid at Giza was built. Statues show him wearing a folded headcloth called a nemes. Can you follow the folds over his shoulders?',543935,'Sculpture from Giza'],
 queen:['A royal woman','A stone sculpture shows a royal woman standing beside Menkaure, with one arm around him. Her name is uncertain. We imagined the queen’s clothes, companions and daily routine.',543899,'A surviving royal statue'],
 steward:['Keeper of the queen’s linen','Someone had to count, fold and care for fine cloth. Linen survives in Egyptian tombs. This attendant’s title and work for this queen are part of our story.',551052,'Cloth made from flax'],
 lotuslady:['The queen’s companion','Women held titles in royal households. Some took part in ceremonies. We imagined this companion greeting guests with the queen. Can you find the flowers in her hair?',543874,'Court and household'],
 bearer:['Fan bearer','In tomb scenes, attendants carry tall fans near important people. A long handle lets air reach a seated person. Watch the tip of this fan trace an arc.',543935,'Tomb scenes'],
 guard:['Palace guard','Royal households needed people to look after doors and control who entered. These colors, clothes and the place where this guard stands are our design.',543915,'Imagined court uniform'],
 guardred:['Gate attendant','A palace gate connected workrooms and courtyards. We imagined an attendant checking visitors at this entrance. Look for the wings across the collar.',543873,'An imagined welcome'],
 official:['Household official','Officials organized workers and deliveries. Seal impressions in clay tell us that people secured goods and kept track of supplies. Think of a stamp that leaves a tiny picture.',568268,'Clay seal impressions'],
 scribe:['Scribe','A scribe could write down deliveries of grain and cloth. Brushes, palettes and statues show us how people worked. Can you spot the red and black ink?',543900,'A statue of a scribe'],
 jeweler:['Bead maker','A maker pierced tiny stones and threaded them onto cords. Some necklaces have long rows of shaped beads. The blue-green ones could be glazed faience. What pattern will you make?',547096,'Beads and stringing'],
 baker:['Baker','Bakers ground emmer wheat into flour, mixed dough and baked it. Excavators at Giza found hearths and great piles of pottery bread molds. How many people could they feed?',552233,'Bakery remains at Giza'],
 grainseller:['Grain measurer','Wheat was food and could also be part of a worker’s pay. People used containers to measure it. Granaries found near the pyramids show how much had to be stored.',552233,'Granaries at Giza'],
 porter:['Porter','A porter moved jars, bundles and baskets between the boats and storerooms. Look for a wide basket rim that spreads the weight across two hands.',543894,'River transport'],
 helper:['Basket carrier','Bread for a large crew took a lot of work. Carriers could move it in baskets. A later wooden model shows many people making food together.',544258,'Later bakery model'],
 captain:['Boat captain','Crews could sail south against the current when the wind came from the north. The captain helped steer and organize the crew. Which way is the sail bending?',543894,'Carved sailing scene'],
 dockworker:['Dockworker','River crews unloaded grain, stone and supplies. The harbor area at Giza connected water transport to a working town. Our wooden pier and this welcome are imagined.',543894,'Giza’s waterways'],
 sailor:['River sailor','Sailors handled ropes, raised linen sails and helped guide cargo boats. Ancient carvings even show some of the ropes. Can you find one that runs to the mast?',543894,'A sail carved in stone'],
 lady:['Market trader','People could exchange cloth, grain and other goods. We imagined this trader arranging a stall. What would you offer in exchange for a jar?',551052,'Exchange and everyday life'],
 woman:['Visitor to the court','Old Kingdom statues preserve hairstyles and clothing in extraordinary detail. They show the way people wished to be remembered. We imagined the visit you see here.',543874,'Clothing in sculpture'],
 musician:['Harp player','Old Kingdom tomb scenes show musicians plucking curved harps. We can count strings in pictures. We cannot hear the original tunes. This music was written for your visit.',543897,'Music in tomb scenes'],
 flutist:['Reed flute player','A musician blows across the open end of a pipe and covers holes to change the note. Ancient scenes show long flutes and harps together. Our melody is modern.',543897,'Music in tomb scenes'],
 gardener:['Garden keeper','Growing trees along a dry riverbank took regular watering. Later models show walled gardens and pools. We gave this garden extra fountains and terraces to explore.',548485,'Gardens and irrigation'],
 envoy:['Royal gift bearer','Court attendants looked after fine goods. Carved scenes and inscriptions tell of honors and rewards. The king’s lotus pendant and this gift ceremony are part of your story.',568268,'An imagined gift'],
 guide:['Royal guide','The guides meet visitors at the landing and lead them inside. We imagined the greeting. The boats that supplied settlements on the river appear in carvings and models.',543894,'A river arrival'],
 miller:['Grain grinder','A worker pressed a hand stone against a larger slab, then pushed it back and forth to grind grain. A small sculpture preserves the pose. Where would the flour collect?',552233,'A worker in sculpture'],
 potter:['Potter','People shaped clay into jars and bread molds and fired them to make them hard. Excavators find pieces of pottery wherever people cooked or stored food.',544258,'Ceramics at Giza']
}
const aliases={bearer2:'bearer',harpist:'musician',host:'steward',usher:'bearer'}
export function biography(actor){
 let key=actor.userData.assignment||actor.userData.job
 if(key==='porter'&&actor.userData.tone===2)key='helper'
 key=aliases[key]||key
 const [title,body,met,source]=work[key]||work.official
 return {key,title,body,met,source}
}
export function personHit(pick,actor,x,y,z,w=.59,h=1.87,d=.52){
 const {title,body}=biography(actor)
 const hit=pick(x,y,z,w,h,d,title,body)
 if(hit)hit.userData.person=actor
 return hit
}
export function jobRing(T){
 const g=new T.Group()
 const mat=new T.MeshBasicMaterial({color:0x79ecf1,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide,toneMapped:false})
 for(const [r,w,arc] of [[.415,.012,6.283],[.468,.027,1.691],[.509,.008,4.936]]){
  const band=new T.Mesh(new T.RingGeometry(r,r+w,64,1,0,arc).rotateX(-Math.PI/2),mat)
  band.position.y=.028;g.add(band)
 }
 g.name='Hologram locator'
 return g
}
