// Keys are stable bookmarks as well as the button IDs on the VR dashboard.
export const moments={
 forest:['forest','Amber’s nest','Chirp and listen for Cinnamon and Pepper.'],
 jeep:['forest','From the Jeep','Drag to look around. Tap open ground to step out.'],
 side:['forest','On the scent','Watch Amber cross the road. Can you hear her sniff?'],
 hatch:['forest','Honey hatches','Watch the egg wobble. Can you hear the shell crack?'],
 play:['forest','The chase','Who will catch the dragonfly first?'],
 follow:['beach','Follow Amber','Ride with the family down to the sea.'],
 beach:['beach','At the beach','Watch the little ones explore the shells.'],
 walk:['beach','Walk together','Round the bluff to find Dad and the old bones. Tap open sand to step away.'],
 rocks:['beach','Stepping stones','Tap a gold track to hop out to the point and back.'],
 pups:['beach','At the water’s edge','Watch Pepper run along the shore.'],
 shore:['beach','Beside the sea','Drag to look around the family.'],
 call:['beach','Amber calls','Listen for a low rumble.'],
 rest:['beach','Time for a rest','Watch Amber tuck her legs beneath her.'],
 swim:['beach','Amber swims','Follow her wake out to sea.'],
 visit:['beach','Here comes Dad','Look toward the headland. Listen for Cobalt’s rumble and roar.'],
 meadow:['meadow','Across the creek','Listen for Cobalt answering Amber.'],
 chicks:['meadow','Little runners','Can you find both youngsters following their parents?']
};
export const places=['forest','beach','meadow'];
export const shortcuts={
 forest:['hatch','play','follow','chirp'],
 beach:['visit','swim','call','chirp'],
 follow:['beach'],
 rocks:['previousStone','nextStone','beach'],
 meadow:['meadow','chicks']
};
export function requested(params){
 const key=params.get('view');
 if(Object.hasOwn(moments,key))return key;
 const aliases={trail:'follow',baby:'play',river:'beach',dad:'visit',amber:'meadow',scent:'side',point:'rocks'};
 return Object.hasOwn(aliases,key)?aliases[key]:'forest';
}
export function bookmark(key){
 const url=new URL(location.href);
 // Keep copied links on this page even when opened with an old tour query.
 for(const name of ['stop','map','scene','view'])url.searchParams.delete(name);
 if(key!=='forest')url.searchParams.set('view',key);
 history.replaceState(null,'',url);
}
