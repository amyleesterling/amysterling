// Captions are the source of truth for the optional recorded reading.
// The short IDs are also the names of the individual, on-demand audio files.
import {playLines} from './play-lines.js?v=ripple52';
import {walkLines} from './walk-lines.js?v=lullaby22';
import {narrated} from './landmarks.js?v=ripple52';
import {tours} from './tours.js?v=peacock15';

export const lines={
  ...narrated,
  ...walkLines,
  ...playLines,
  welcome:'I’m Princess Maribel. Will you come to my kingdom?',
  entrance:'Here come Dawn and Dusk!',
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
  'visit-roses':'Stand under the roses. I’ll make it rain petals!',
  'visit-cherries':'Have you ever seen pink snow in spring?',
  'visit-lilies':'Come out on the bridge. The koi know my whistle.',
  'visit-glass':'The butterflies are asleep. Shall we wake them?',
  'visit-bells':'Seven flowers, seven notes. Listen!',
  'visit-peacock':'Look closely. Two little chicks are following their mum!',
  'visit-maze':'Follow the lights to the heart of the maze.',
  'visit-music':'I taught the harps to dance. Want to see?',
  'visit-stars':'Make a wish, then send a lantern to the stars.',
  'visit-clouds':'All the colors of my kingdom start here.',
  'answer-roses':'Who ordered a shower of rose petals?',
  'answer-cherries':'I sneezed once. It snowed petals for a week!',
  'answer-lilies':'Here they come! Can you spot the golden koi?',
  'answer-glass':'Good morning, sleepy wings!',
  'answer-bells':'Can you sing the last note back to me?',
  'answer-peacock':'He’s showing off! I would too, with a tail like that.',
  'answer-maze':'There’s our path. Follow the lights between the hedges.',
  'answer-music':'One, two, three… and turn!',
  'answer-stars':'I wonder which star will catch your lantern.',
  'answer-clouds':'Two rainbows! One for each of us.',
  'wing-start':'See that little butterfly? Let’s fly with her!',
  'wing-roses':'She knows a shortcut over the roses.',
  'wing-lilies':'Look down! The koi are racing us to the bridge.',
  'wing-maze':'Can you see the way through the maze from here?',
  'wing-clouds':'Out past the last tree, the clouds begin.',
  'wing-stars':'Look for a little boat of light on the water.',
  'wing-peacock':'There’s our peacock. Shall we count the eyes on his feathers?',
  'wing-bells':'The bluebells ring when she brushes their petals.',
  'wing-cherries':'A whole orchard of candy floss! Oh, they’re flowers.',
  'wing-glass':'There’s her house. She lives under the glass.',
  'wing-music':'Hear the harps? That’s her favorite waltz.',
  'wing-home':'I can see the fountain. We’re nearly home!',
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
