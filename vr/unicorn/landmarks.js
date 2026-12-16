// Each site can be walked to, visited from the map or entered with a link.
// These are the guide's spoken lines as well as the visible captions.
export const stops={
 shore:{
   pools:['Meet Pepper','Can you make Pepper click her claws?'],
   beacon:['Flash the beacon','The boats are coming home. Can you light the way?'],
   sails:['Wave to a boat','The skippers wave back with their sails.'],
   oasis:['Make a rainbow','Look for a rainbow in the spray.'],
   mill:['Spin the sails','The wind has gone to sleep. Give it a little nudge!']
 },
 lagoon:{
   hall:['Call the fish','Make a wish and watch the little fish dance.'],
   crown:['Wake the pearl','There’s a whole sky of stars inside that pearl.'],
   pass:['Blow bubbles','Who can blow the biggest bubble?'],
   mantas:['Call the rays','Put out your arms and glide like a ray.'],
   grotto:['Ring the bells','Even the jellyfish have a song.']
 },
 grotto:{
   echo:['Play a tune','Tap the crystals to play your own tune.'],
   falls:['Lift the veil','Catch a little moonlight in the spray.'],
   bridge:['Wish on a star','Stand on the bridge and count the falling stars.'],
   orrery:['Spin the planets','Can you set the planets dancing?'],
   grove:['Wake the glowcaps','A little starlight makes the mushrooms glow.']
 }
};
export const stopLine=(place,site)=>stops[place]?.[site.id];
export const narrated=Object.fromEntries(Object.entries(stops).flatMap(([place,items])=>
 Object.entries(items).map(([id,[,text]])=>[place+'-'+id,text])));
