// The first resident is always visible. A hidden foal gets a separate discovery.
export const places = {
 meadow: {view:'highvale',reverse:'kingdom',name:'Cloudberry Meadow', residents:['raspberry','coco'], note:'Jump through a cloud with Coco.', color:'#ffafc7'},
 shore: {name:'Rainbow Shore',residents:['sprout','cloudberry','nereid'],note:'Follow the shells to Nereid’s cove, or dive down to Pearl Lagoon.'},
 hollow: {view:'court',reverse:'grove',name:'Honeybee Hollow',residents:['sakurabloom','honeybee'],note:'Give Cherry Blossom a pat and catch a falling petal.'},
 court: {view:'court',reverse:'highvale',name:'Cherryblossom Court',residents:['sprinkles','mallow'],note:'Pet Princess Sprinkles. Keep an eye on the duck!',color:'#ffb3db'},
 frost: {name:'Aurora Fjord',residents:['solstice','pip'],note:'Open Explore and choose Nuzzle to bring Pip to Mum.',color:'#b2efff',night:true},
 grove: {view:'grove',reverse:'court',name:'Wildrose Falls', residents:['briar','thistle'], note:'Who is hiding in the flowers?', color:'#93ffca'},
 grotto: {name:'Starlight Grotto', residents:['vesper','prism'], note:'Listen to the singing crystals.', color:'#b8a3ff',night:true},
 lagoon: {name:'Pearl Lagoon', residents:['ondine'], note:'Swim with Ondine through the coral arches.', color:'#83ecff'},
 sky: {name:'Ribbon Isles', residents:['lark'], note:'Take a flight over the rainbow.', color:'#ffdd90'}
};
export const friends = {
 sprout:{name:'Rainbow Sprout',breed:'Ribbon curl',trait:'Dares her friends to race the rain',food:'plum',color:0x8d2b66,spell:'makes a double rainbow',tint:0xffa9da,pitch:659},
 cloudberry:{name:'Cloudberry',breed:'Lavender puff',trait:'Falls asleep listening to the waves',food:'berry',color:0xbc194c,spell:'floats a constellation of little stars',tint:0x9996ff,pitch:523},
 sakurabloom:{name:'Cherry Blossom',breed:'Sakura',trait:'Dances whenever the petals fall',food:'cherry',color:0x980d3a,spell:'shakes loose a shower of blossoms',tint:0xff8fae,pitch:587},
 honeybee:{name:'Honeybee',breed:'Golden dapple',trait:'Hums a duet with the bees in her braid',food:'peach',color:0xff9960,spell:'calls a swarm of golden sparks',tint:0xffc326,pitch:784},
 sprinkles:{name:'Princess Sprinkles',breed:'Sugarplum curl',trait:'Shares her crown with a very hungry duck',food:'doughnut',color:0xff4e9c,spell:'sends the duck and her doughnuts spinning',tint:0xff92ce,pitch:698},
 mallow:{name:'Mallow',breed:'Peony puff',trait:'A pocket pony who always gets the giggles',food:'cherry',color:0xad0632,spell:'whips up a spiral of petals',tint:0xffb389,pitch:784,mini:true},
 solstice:{name:'Solstice',breed:'Aurora featherfoot',trait:'Hums her foal to sleep under the stars',food:'cloudberry',color:0xffb433,spell:'conducts the northern lights',tint:0x61ffc7,pitch:220},
 pip:{name:'Pip',breed:'Silver frost foal',trait:'Tries to catch snowflakes on his nose',food:'blueberry',color:0x5a6dd4,spell:'freezes a flurry in midair',tint:0xd9ffff,pitch:988,baby:true},
 raspberry:{name:'Raspberry Mango',breed:'Sunrise ombré',trait:'Always first over the hill',food:'mango',color:0xffab40,spell:'paints a sunrise',tint:0xff7788,pitch:440},
 coco:{name:'Coco',breed:'Pocket rainbow',trait:'A tiny champion at hide-and-seek',food:'apple',color:0xfd2547,spell:'makes a puff of cloud',tint:0xffbbfa,pitch:659},
 briar:{name:'Briar',breed:'Wild rose Arabian',trait:'Patient, even with a foal in her mane',food:'pear',color:0xbadc48,spell:'calls a shower of petals',tint:0xff93b6,pitch:392},
 thistle:{name:'Thistledown',breed:'Daisy foal',trait:'Shy until the first game of tag',food:'berry',color:0x7247d7,spell:'scatters daisy seeds',tint:0xffeb99,pitch:880,baby:true},
 vesper:{name:'Vesper',breed:'Nebula',trait:'A quiet stargazer',food:'plum',color:0x9b4eb7,spell:'summons falling stars',tint:0x949bff,pitch:294},
 prism:{name:'Prism',breed:'Gemheart',trait:'Listens for echoes in the rocks',food:'peach',color:0xff9279,spell:'plays a crystal chord',tint:0x69ffff,pitch:523},
 nereid:{name:'Nereid',breed:'Mother of pearl',trait:'Knows where to find a pink scallop shell',food:'sea grape',color:0x64f3c7,spell:'spins a bubble whirlpool',tint:0x78faff,pitch:349},
 ondine:{name:'Ondine',breed:'Mer-horse',trait:'Plays hide-and-seek with the manta rays',food:'sea grape',color:0x72eacd,spell:'spins a bubble whirlpool',tint:0x83fbff,pitch:494},
 lark:{name:'Lark',breed:'Sunset silk',trait:'Races her own shadow',food:'apricot',color:0xffb653,spell:'weaves a rainbow',tint:0xffb368,pitch:587}
};
