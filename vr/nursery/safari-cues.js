// Keys here are manifest stems. Retain the earlier voices for species with
// no corresponding performance in the new library.
const heads={
 frill:'Trike-hello',coo:'Trike-coo',greet:'Amber-croon',croon:'Amber-croon',
 amber:'Amber-call',cobalt:'Cobalt-bellow',cobaltQuiet:'Cobalt-nuzzle',
 cinnamon:'Cinnamon',pepper:'Pepper',honey:'Honey',
 patago:'Giant-call',delta:'Giant-reply',dread:'Giant-call',giantCalf:'Giant-calf',crestAdult:'Crest-adult',crestCalf:'Crest-calf'
};
const crest={summon:'Crest-adult',answer:'Crest-adult',peep:'Crest-calf',pip:'Crest-calf'};
export function voiceRole(v,index){
 if(v.role)return v.role;
 if(v.clip)return heads[v.clip];
 if(v.crest)return crest[v.crest];
 if(v.sound==='step')return v.mass<2?'Baby-step':'Giant-step';
 if(v.pitch&&index===8)return v.pitch>1?'Little-hoot':'Fan-hoot';
 if(v.pitch&&index===11)return v.pitch>1?'Giant-calf':'Giant-call';
}

const trike=['Trike-hello','Trike-coo'];
const rex=['Amber-croon','Cinnamon','Pepper','Honey','Amber-call','Cobalt-bellow','Cobalt-nuzzle'];
const giants=['Giant-call','Giant-reply','Giant-calf','Giant-step','Baby-step'];
const families={
 4:['Chirp-small','Chirp-big','Stone-scrape','Push-off','Feather-flick','Brake-one','Brake-two','Baby-step'],
 2:[...trike,'Baby-trot'],3:rex,7:['Crest-adult','Crest-calf'],8:['Fan-open','Fan-hoot','Fan-fold','Little-hoot'],
 11:giants,17:['Stone-scrape','Push-off','Feather-flick','Glide-air','Brake-one','Brake-two',
              'Bark-grip','Branch-settle','Chirp-big','Chirp-small']
};
const meadow=[...giants,...trike,...rex,'Crest-calf','Crest-adult'];
// Underwater.json lists different lengths for the three bubble performances.
// Keep the separate underwater pack out of the generated land manifest.
export const marine={
 Submerged:{takes:1,seconds:24,channels:2,loop:true},
 'Bubble-trail':{takes:3,durations:[1.92,2.31,1.41]},
 'Swim-past':{takes:1,seconds:3.08}
};
export function nearby(index,trip,mode){
 if(trip==='submarine')return Object.keys(marine);
 const animals=trip==='finale'?meadow:trip?[]:families[index]||[];
 const vehicle=mode==='flight'?['Heli-lift','Heli-rotor','Cabin-air']:[];
 return [...vehicle.slice(0,1),...animals,...vehicle.slice(1),'Breeze','Stream','Insects'];
}
