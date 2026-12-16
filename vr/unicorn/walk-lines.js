// A story made of the sounds along each leg of the walk. Cues are
// fractions of travel time. Leave quiet stretches for listening.
const route={
  cherries:[
    [0,'Two little chicks can’t sleep. Will you help me find their lullaby?'],
    [.34,'I left it somewhere in the garden. I’m almost sure of it.'],
    [.73,'Listen to the cherry trees. That soft shushing sound is how it starts.']
  ],
  bells:[
    [.02,'Shush, shush, shush. Now we need a tune.'],
    [.37,'Once I tried singing with a mouthful of cherries. Bad idea.'],
    [.75,'There’s a wood where the flowers sing whenever you touch them.']
  ],
  peacock:[
    [.04,'Did you hear those little whistles? That’s our two chicks!'],
    [.58,'Let’s tiptoe the rest of the way.']
  ],
  stars:[
    [.02,'So much for tiptoeing. Their dad does love an audience!'],
    [.38,'The next bit of the song is so quiet, you can only hear it at night.'],
    [.76,'Can you see the first star? Look down, in the water.']
  ],
  clouds:[
    [.015,'That lantern will keep them company until we get back.'],
    [.22,'Let’s take the long way round. There’s a place where we can hear the sky.'],
    [.43,'When I was little, Mum sang this song while we counted clouds.'],
    [.62,'She always sang it twice. Once for me, and once for the moon.'],
    [.84,'That high, silvery note is the wind. We’re nearly there.']
  ],
  music:[
    [.02,'A whisper, a whistle, and a song in the sky. What comes next?'],
    [.36,'The harps might know. They remember every tune they’ve ever heard.'],
    [.76,'Shall we ask them to play something we can dance to?']
  ],
  maze:[
    [.02,'I know where the next note is hiding. It always picks the same spot.'],
    [.42,'We’re looking for a little light, right in the middle of the lavender.'],
    [.76,'Last time I got lost in here, a snail showed me the way out.']
  ],
  lilies:[
    [.03,'Do you hear little splashes? That’s Water Lily Lake.'],
    [.4,'The fish know the song too. They play it with their tails.'],
    [.74,'Plip, plop, plip. It’s a very small orchestra.']
  ],
  glass:[
    [.02,'A little farther, and we’ll find the softest sound of all.'],
    [.22,'What do you think it is? A feather landing on the grass?'],
    [.47,'I’ll give you a clue. It has wings, but it isn’t a bird.'],
    [.75,'Sometimes one lands on my nose. Then I have to hold in a sneeze!'],
    [.91,'Look up under the glass.']
  ],
  roses:[
    [.02,'The butterflies have lent us a flutter. Just one more sound to find!'],
    [.32,'We need the sound of a petal landing in your hand.'],
    [.61,'Choose a hand. Hold it still, with your palm facing up.'],
    [.83,'The pink roses are my favorites. They smell like jam.']
  ],
  fountain:[
    [.01,'That’s it! Now I remember the whole lullaby.'],
    [.38,'Even my hooves know how it goes. Can you hear them?'],
    [.75,'Let’s take our song back to the little ones.']
  ]
};

export const walkLines={
  'walk-finish':'Ready to play our lullaby for the chicks?',
  'walk-hush':'Shhh… Here they come.',
  'walk-sleep':'Sweet dreams, little ones.'
};
for(const [place,cues] of Object.entries(route)){
  for(const [i,[,text]] of cues.entries())walkLines['walk-'+place+'-'+i]=text;
}
export function storyCue(place,t,duration){
  const cues=route[place];
  for(let i=cues.length-1;i>=0;i--){
    const [u,text]=cues[i],age=t-u*duration;
    if(age>=0)return age<7.8?text:'';
  }
  return '';
}
