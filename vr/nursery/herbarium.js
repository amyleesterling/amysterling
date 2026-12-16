// Dates anchor a fossil example for each group. The visitor beds are
// living analogues that show how a particular feature works.
const plants=[
 ['tree-ferns','Tree ferns','Utah, USA',105,'Early Cretaceous','Frond unfurling',
  'A new frond with a curled tip. It’s called a fiddlehead.',
  'Ferns spread by tiny spores. Watch how the older fronds arch out.',
  'A fossil fern called Tempskya had lots of slim stems held together by a tangle of roots.',
  'Utah, USA · Tempskya','10.1086/297057'],
 ['cycads','Cycads','Antarctica',79,'Late Cretaceous','Cycad cone',
  'A cone in the middle of a crown of stiff, feather-shaped leaves.',
  'A cycad makes either pollen or seeds. Beetles can carry pollen between plants.',
  'A cycad trunk turned to stone in Antarctica. That continent once had forests!',
  'Antarctica · Larsen Basin','10.1080/03115510008619534'],
 ['conifers','Conifers','Japan',86,'Late Cretaceous','Seed cone',
  'The overlapping scales on the big green cone. Can you see the spiral?',
  'Conifers carry seeds on cone scales. Wind can bring pollen to the cones.',
  'Fossil cones from Japan belong to relatives of today’s monkey puzzle tree.',
  'Hokkaido, Japan · Araucaria','10.1016/0034-6667(92)90172-d'],
 ['magnolias','Magnolia relatives','Kansas, USA',101,'Early Cretaceous','Magnolia blossom',
  'Creamy petals around a green center. The flowers here are modern cousins.',
  'A single magnolia flower can grow into a cluster of little fruits.',
  'Scientists compared fossil fruits of Archaeanthus with those of magnolias and tulip trees.',
  'Kansas, USA · Dakota Formation','10.3732/ajb.1300035'],
 ['horsetails','Horsetails','Slovakia',130,'Early Cretaceous','Jointed stem',
  'A ring of tiny leaves at each joint. Branches spread like the spokes of a wheel.',
  'These relatives of ferns grow from underground stems and make spores.',
  'A fossil stem just 53 mm long gave scientists a clue that wet ground was nearby.',
  'Zbyňov, Slovakia · Mráznica Formation','10.1007/s12549-023-00596-w'],
 ['water-lilies','Water lilies','Portugal',110,'Early Cretaceous','Floating leaf',
  'A notch that cuts into each floating leaf. Dragonflies can rest on the pads.',
  'Flexible stalks connect the floating leaves to a plant rooted in mud.',
  'A tiny fossil flower named Monetianthus shows that water lily relatives already lived alongside dinosaurs.',
  'Vale de Água, Portugal · Monetianthus','10.1086/605120']
];
export const herbarium=plants.map(([id,title,place,age,period,caption,diet,movement,fossil,site,doi])=>{
 const span=period==='Early Cretaceous'?'143–101':'101–66';
 const date=['conifers','cycads','horsetails','tree-ferns'].includes(id)?span+' million years ago':'About '+age+' million years ago';
 return [id,{id,title,place,age,date,period,caption,diet,movement,fossil,site,plant:true,
   link:'https://doi.org/'+doi,scan:'assets/garden/'+id+'.svg?v=herb1'}];
});
