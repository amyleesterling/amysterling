// Each site can be walked to, visited from the map or entered with a link.
// These are the guide's spoken lines as well as the visible captions.
export const stops={
 meadow:{
   berries:['Fill the basket','Look for golden berries among the leaves.'],
   village:['Ring for breakfast','Can you smell the jam tarts baking?'],
   swans:['Call the swans','How many little swans are there?'],
   sheep:['Play leapfrog','How far can a cloud lamb jump?'],
   paint:['Paint the sunrise','Raspberry left us her favorite paintbrush.'],
   fair:['Launch the balloons','Which balloon will reach the castle first?']
 },
 court:{
   pagoda:['Ring the temple bell','Climb up through three tiers of red and gold.'],
   dragon:['Call the river dragon','Follow the ripples to meet her.'],
   moon:['Make a wish','Set the little lanterns afloat.'],
   cranes:['Join the dance','Watch the two cranes bow to each other.'],
   tea:['Pour the tea','Which cup would Sprinkles pick?'],
   fans:['Open the fans','Find the hidden blossoms.']
 },
 frost:{
   palace:['Light the spires','Follow the snowflake inside the palace.'],
   skate:['Start the ice dance','Two puffins carve a figure eight.'],
   seals:['Play with the pups','See who can make the biggest splash.'],
   birches:['Wake the forest','Can you spot the reindeer under the lights?'],
   fort:['Toss a snowball','Aim for the snowman’s bells.'],
   lights:['Conduct the lights','Play the harp to color the sky.']
 },
 grove:{
   castle:['Cross the bridge','Across the falls, the rose steps lead into the castle.'],
   rosewalk:['Enter the hall','Look up! A flower of glass glows over the door.'],
   ballad:['Make a wish','Choose a window and whisper a wish.'],
   library:['Turn the page','What did Brook find beneath the silver bridge?'],
   watermusic:['Play a tune','Tap the seven streams to make music with the falls.'],
   summit:['Ring the bell','Can they hear the bell down in Wildrose Falls?'],
   fallsview:['Call a rainbow','Look at the morning mist just beyond the rail.'],
   veil:['Part the water','Walk behind the silver curtain.'],
   rapids:['Call the trout','See how high a little fish can leap!'],
   rainbow:['Catch a rainbow','Watch the sun shine through the spray.'],
   den:['Call the cubs','Who’s peeking out from under the roots?'],
   arbor:['Send a rose trail','Follow a swirl of wild rose petals.'],
   mill:['Turn the wheel','Bring the old watermill back to life.']
 },
 hollow:{
   hive:['Light the honeycomb','Follow the glow through the doorway into the hive.'],
   bells:['Ring the bells','Tap a bluebell to play a note.'],
   picnic:['Pour the tea','Tea for two on a mushroom cap!'],
   pond:['Wake the lilies','Watch the lilies unfold in the sunshine.'],
   sunflowers:['Follow the sun','Which way will the sunflowers turn?'],
   seeds:['Make a wish','Blow on a dandelion and send your wish flying.']
 },
 sky:{
   berry:['Shake the branches','Those petals tickle Cloudberry’s nose. Achoo!'],
   petal:['Call the petals','Cherry Blossom loves a pink snowstorm.'],
   mill:['Spin the petals','Pico is ready for takeoff. Shall we send a postcard?'],
   springs:['Lift the water','Can you make the water jump over a cloud?'],
   carousel:['Take a spin','Round and round go the little balloons.'],
   rose:['Open the rose','A rose as big as a house! Let’s peek inside.'],
   kites:['Fly the kites','See if you can make the butterflies loop the loop.']
 },
 shore:{
   pools:['Meet Pepper','Can you make Pepper click her claws?'],
   beacon:['Flash the beacon','The boats are coming home. Can you light the way?'],
   turtles:['Say hello','Three hatchlings are ready for their first swim.'],
   sails:['Wave to a boat','A sand palace! Shall we build it together?'],
   dolphins:['Call the pod','Three little dolphins are listening for your whistle.'],
   oasis:['Make a rainbow','Look for a rainbow in the spray.'],
   mill:['Spin the sails','The wind has gone to sleep. Give it a little nudge!']
 },
 lagoon:{
   hall:['Call the fish','Make a wish and watch the little fish dance.'],
   crown:['Wake the pearl','There’s a whole sky of stars inside that pearl.'],
   pass:['Blow bubbles','Who can blow the biggest bubble?'],
   mantas:['Call the rays','Can you teach Ripple the manta ray three moves?'],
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
