// Coordinates are approximate modern discovery regions. Many genera are
// known from more than one site. The broad habitat descriptions refer
// to the sedimentary record at the example locality, not a range map.
export const biomes={
 floodplain:'River floodplains',
 wetland:'Coastal wetlands',
 woodland:'Lakeside forests',
 seasonal:'Seasonal plains',
 dunes:'Desert dunes',
 channel:'River channels'
};

// Separate the badges from the dots so even neighboring formations can be
// chosen without zooming. The final two numbers are label positions in %.
export const regions={
 alberta:['Alberta',-112.1,50.9,10,19],
 hell:['Hell Creek',-106.4,47.5,32,27],
 montana:['Two Medicine',-112.6,47.85,7.4,40.2],
 morrison:['Morrison',-108.4,40.4,30,50.2],
 kayenta:['Kayenta',-111.2,35.9,14.2,61],
 bigbend:['Big Bend',-103.26,29.21,31,67],
 kem:['Kem Kem',-4.1,30.8,45,64],
 gobi:['Gobi',103.7,44.1,82.5,21],
 nemegt:['Nemegt',100.6,43.5,65.3,33.8],
 jehol:['Jehol',120.7,41.4,93.7,43],
 ganzhou:['Ganzhou',114.9,25.8,74.2,63]
};
const sites=[
 ['ganzhou','seasonal','Jiangxi, China','Nanxiong Formation','Red beds record rivers crossing a plain that dried out between rains. Corythoraptor shared it with several other crested dinosaurs.'],
 ['alberta','floodplain','Alberta, Canada','Horseshoe Canyon Formation','Rivers wound through lowland forest. Feathers preserved in Alberta show that young Ornithomimus wore a coat of down.',-112.8,51.5],
 ['hell','floodplain','Montana, USA','Hell Creek Formation','Floods spread fine mud across a low plain. Triceratops could crop plants close to the ground with its beak.'],
 ['hell','floodplain','Montana, USA','Hell Creek Formation','A patchwork of channels and wooded wetlands was home to both T. rex and Triceratops. The inland sea was retreating.'],
 ['gobi','dunes','Southern Mongolia','Djadochta Formation','Wind piled sand into high dunes. A sudden burial preserved a Velociraptor and a Protoceratops locked together.'],
 ['morrison','seasonal','Utah, USA','Morrison Formation','Dry seasons alternated with floods. Ferns and other low plants grew along streams within reach of Stegosaurus.',-109.3,40.44],
 ['hell','floodplain','Montana, USA','Hell Creek Formation','Rivers cut through a wooded coastal plain. The wide muzzle of Ankylosaurus was well suited to browsing low plants.'],
 ['alberta','wetland','Alberta, Canada','Dinosaur Park Formation','Rivers crossed a wet coastal plain beside an inland sea. Fossil wood and leaves help us picture the forests along its banks.',-111.5,50.77],
 ['kayenta','channel','Arizona, USA','Kayenta Formation','Streams crossed a landscape of dry plains and dunes. Sand and mud carried by the water helped bury dinosaur bones.'],
 ['jehol','woodland','Liaoning, China','Yixian Formation','Forests grew around volcanic lakes. Fine sediment preserved some Psittacosaurus in remarkable detail, even the bristles on a tail.'],
 ['hell','floodplain','Montana, USA','Hell Creek Formation','Channels shifted across the river plain. Parts of the heavy skull dome are among the most recognizable fossils of this dinosaur.'],
 ['morrison','seasonal','Colorado, USA','Morrison Formation','Tall conifers grew near the rivers. Brachiosaurus could browse above the reach of the smaller plant eaters.',-108.72,39.1],
 ['montana','seasonal','Montana, USA','Two Medicine Formation','Seasonal rains reached a plain east of the mountains. Fossil nests and young at the nesting grounds gave Maiasaura its name.'],
 ['nemegt','floodplain','Southern Mongolia','Nemegt Formation','Large rivers and wooded banks once crossed this part of the Gobi. Broad leaves may have fed this long-clawed dinosaur.'],
 ['nemegt','floodplain','Southern Mongolia','Nemegt Formation','Water filled deep channels on the floodplain. Fish remains inside a Deinocheirus show that it found some of its food in water.'],
 ['bigbend','floodplain','Texas, United States','Javelina Formation','Broad floodplains stretched inland from the shore. Long wing bones of an enormous flying reptile turned up in Big Bend.'],
 ['jehol','woodland','Liaoning, China','Yixian Formation','Lakes lay between wooded hills and more open ground. Fine grains preserved the striped tail feathers of Sinosauropteryx.'],
 ['jehol','woodland','Liaoning, China','Jiufotang Formation','Trees fringed lakes in an ancient volcanic landscape. Microraptor had long feathers on all four limbs that could help it glide.',120.3,41.2],
 ['kem','channel','Southeastern Morocco','Kem Kem Group','A vast river system supported giant fish. The deep tail and conical teeth of Spinosaurus hint at a life near water. The coastal swim here is imagined.']
];
export function locality(id){
 const [key,biome,place,formation,note,lon,lat]=sites[id];
 const [region,x,y]=regions[key];
 return {key,region,biome,habitat:biomes[biome],place,formation,note,lon:lon??x,lat:lat??y};
}
// Miller cylindrical projection, clipped at the northern and southern
// limits of the Natural Earth relief sheet (in projected degrees).
export function project(lon,lat){
 const k=Math.PI/180;
 return [(lon+180)/3.6,(118-1.25*Math.log(Math.tan(Math.PI/4+.4*lat*k))/k)/1.8];
}
