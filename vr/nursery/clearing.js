import {meadowView} from './herds.js?v=tidal1';
import {clearance} from './road.js?v=tidal1';
import {waterClear} from './basin.js?v=tidal1';
import {roadZ} from './route.js?v=tidal1';

// Horizontal envelope of Amber's nose, hips and tail over the approach,
// invitation and idle turns. Apply globally, including neighboring zones.
// Heights below 20 cm are fine ground cover. Reserve extra width for fronds.
export function largeGlade(x,z,margin=0){
 if(meadowView(x,z,margin)||waterClear(x,z,margin)||clearance(x,z,margin))return true;
 // Both rock shelves, the two landing boughs and the aerial corridor.
 const span=roadZ(17)-z;
 if(span>1.9-margin&&span<9.1+margin&&x>-10.3-margin&&x<4.9+margin)return true;
 // Project the Brachiosaurus and calf onto the ground in metres.
 // Her tail passes over the bank and her head sweeps across the other
 // side of the clearing. Apply the clearance to neighbouring cells too.
 const ahead=roadZ(11)-z;
 if(ahead>-6-margin&&ahead<22+margin){
   const lateral=.802096*x-.597195*ahead;
   const depth=.597195*x+.802096*ahead;
   if(lateral>=-8.8-margin&&lateral<=18+margin&&depth>=9.3-margin&&depth<=18.2+margin)return true;
   if(lateral>=-8.2-margin&&lateral<=5.4+margin&&depth>=1.85-margin&&depth<=11+margin)return true;
 }
 // Reserve both glide paths from the outermost wingtips to the pond.
 const lagoon=roadZ(15)-z;
 if(x>4-margin&&x<35+margin&&lagoon>=1-margin&&lagoon<18+margin)return true;
 if(x>1.2-margin&&x<7.4+margin&&lagoon>=13-margin&&lagoon<29+margin)return true;
 if(lagoon>=-4-margin&&lagoon<24+margin){
   const side=.802096*x-.597195*lagoon;
   const range=.597195*x+.802096*lagoon;
   if(side>=-7.9-margin&&side<=11.3+margin&&range>=8.8-margin&&range<=21.44+margin)return true;
   if(Math.abs(side)<=6.6+margin&&range>4.1-margin&&range<10.3+margin)return true;
 }
 // Both dome heads need a clear lane from the rocks to the meeting
 // point, including room for the tail to swing during the turn away.
 const race=roadZ(10)-z;
 if(race>=-5-margin&&race<=12+margin){
   const side=.802096*x-.597195*race;
   const range=.597195*x+.802096*race;
   if(side>=-4.9-margin&&side<=11.8+margin&&range>=3.3-margin&&range<=8.78+margin)return true;
 }
 // Preserve sightlines around both sides of the hiding tree.
 if(x>.48-margin&&x<9.2+margin&&Math.abs(roadZ(9)-z-1.75)<5.12+margin)return true;
 const forward=roadZ(3)-z;
 return forward>=4.8-margin&&forward<=15.1+margin&&x>=-1.9-margin&&x<=19.65+margin;
}
