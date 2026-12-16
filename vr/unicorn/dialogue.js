// Captions are the source of truth for the optional recorded reading.
// The short IDs are also the names of the individual, on-demand audio files.
import {tours} from './tours.js?v=castle1';

export const lines={
  welcome:'I’m Princess Sprinkles. Will you come to my kingdom?',
  entrance:'Here come Lark and Prism!',
  coach:'The step is down. Your seat is under the crown.',
  seated:'Through the rainbow and up to the castle!',
  takeoff:'Hold on to your crown!',
  lake:'Up we go, over the lake!',
  crossing:'Fly through the rainbow with us!',
  tower:'Can you spot the tallest tower?',
  landing:'Wings wide, hooves down…',
  arrived:'We’ve landed! I’ll meet you by the roses.',
  dock:'There you are! Follow me across the bridge.',
  doors:'Shall we open the doors together?',
  castle:'Listen! These bells wake the flowers in my garden.',
  garden:'Each arch leads to new friends. Which way shall we go?',
  wish:'Your wish is on its way!',
  bells:'Hear the bells answer one another?',
  flowers:'The flower trail starts here.',
  winter:'This arch leads to the snow.',
  crystals:'This way to the singing crystals.',
  rose:'Your rose is blooming by the fountain!',
  snowflake:'Look at your snowflake floating over the water!',
  star:'You brought a star home to the garden!',
  hidden:'Who is hiding in the pink flowers?'
};
for(const {stops,gift,id} of tours){
  for(const {place,hint,after} of stops){
    lines[place]=hint;lines[place+'-done']=after;
  }
  lines[id+'-gift']='You earned the '+gift.toLowerCase()+'! Look by the fountain.';
}
const recordings=new Map(Object.entries(lines).map(([key,text])=>[text,key]));
export const recording=text=>recordings.get(text);
