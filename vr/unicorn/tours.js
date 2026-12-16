// The same three routes drive the garden arches, book and immersive sign.
// Saved rewards record encounters, never overwrite bonds or reveal the foal.
export const tours=[
  {id:'petals',name:'Petal trail',gift:'Rose',color:'#ffb7ca',stops:[
    {place:'meadow',friend:'raspberry',kind:'pet',action:'Pet Raspberry',hint:'Raspberry Mango can paint a sunrise with her mane.',after:'A sunrise to start our walk! Let’s follow the colors.'},
    {place:'shore',friend:'sprout',kind:'pet',action:'Find the rainbow',hint:'A pat for Rainbow Sprout might bring two rainbows.',after:'Two bows in one sky. Now listen for the bees.'},
    {place:'hollow',friend:'honeybee',kind:'eat',action:'Offer a peach',hint:'Honeybee’s bees have led us to her favorite fruit.',after:'Listen for the hum in Honeybee’s braid.'}
  ]},
  {id:'snow',name:'Snowbell trail',gift:'Snowflake',color:'#aee8ff',stops:[
    {place:'court',friend:'sprinkles',kind:'pet',action:'Pet Sprinkles',hint:'Look at the little duck on Princess Sprinkles’ crown!',after:'That duck loves to dance. Shall we visit the snow?'},
    {place:'frost',friend:'solstice',kind:'meet',action:'Bring Pip close',hint:'Pip would love a nuzzle from his mum, Solstice.',after:'A warm hello beneath the northern lights.'},
    {place:'grove',friend:'briar',kind:'meet',action:'Family nuzzle',hint:'Bring the little foal back to Briar for a nuzzle.',after:'Briar and Thistledown are together again.'}
  ]},
  {id:'stars',name:'Starlight trail',gift:'Star',color:'#fbd38a',stops:[
    {place:'grotto',friend:'prism',kind:'pet',action:'Hear Prism sing',hint:'A gentle pat makes Prism sing with the crystals.',after:'Hear the last note echo over the water?'},
    {place:'lagoon',friend:'ondine',kind:'eat',action:'Share a sea grape',hint:'Ondine has been searching for a sea grape.',after:'Up through the bubbles and into the clouds!'},
    {place:'sky',friend:'lark',kind:'pet',action:'Make a ribbon',hint:'Lark can weave a ribbon of color across the islands.',after:'A ribbon in the sky marks the way home.'}
  ]}
];
export const routeFor=id=>tours.find(path=>path.id===id);
export const nextStop=(tour,key)=>tour?.stops[tour.stops.findIndex(stop=>stop.place===key)+1];
const storage='vale.tourStars';
export function album(){
  const marks=new Set();
  try{
    const known=JSON.parse(localStorage.getItem(storage)||'[]');
    for(const tour of tours)for(const stop of tour.stops)if(known.includes(stop.place))marks.add(stop.place);
  }catch{}
  return {
    count:tour=>tour.stops.filter(stop=>marks.has(stop.place)).length,
    mark(key){
      marks.add(key);
      try{localStorage.setItem(storage,JSON.stringify([...marks]))}catch{}
    }
  };
}
