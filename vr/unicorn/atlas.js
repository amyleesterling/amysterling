// The first resident is always visible. A hidden foal gets a separate discovery.
export const places = {
 meadow: {name:'Cloudberry Meadow', residents:['raspberry','coco'], note:'Jump through a cloud with Coco.', color:'#ffafc7'},
 grove: {name:'Wildrose Falls', residents:['briar','thistle'], note:'Who is hiding in the flowers?', color:'#93ffca'},
 grotto: {name:'Starlight Grotto', residents:['vesper','prism'], note:'Listen to the singing crystals.', color:'#b8a3ff',night:true},
 lagoon: {name:'Pearl Lagoon', residents:['nereid'], note:'Swim beneath a ceiling of light.', color:'#83ecff'},
 sky: {name:'Ribbon Isles', residents:['lark'], note:'Take a flight over the rainbow.', color:'#ffdd90'}
};
export const friends = {
 raspberry:{name:'Raspberry Mango',breed:'Sunrise ombré',trait:'Always first over the hill',food:'mango',color:0xffab40,spell:'paints a sunrise',tint:0xff7788,pitch:440},
 coco:{name:'Coco',breed:'Pocket rainbow',trait:'A tiny champion at hide-and-seek',food:'apple',color:0xfd2547,spell:'makes a puff of cloud',tint:0xffbbfa,pitch:659},
 briar:{name:'Briar',breed:'Wild rose Arabian',trait:'Patient, even with a foal in her mane',food:'pear',color:0xbadc48,spell:'calls a shower of petals',tint:0xff93b6,pitch:392},
 thistle:{name:'Thistledown',breed:'Daisy foal',trait:'Shy until the first game of tag',food:'berry',color:0x7247d7,spell:'scatters daisy seeds',tint:0xffeb99,pitch:880,baby:true},
 vesper:{name:'Vesper',breed:'Nebula',trait:'A quiet stargazer',food:'plum',color:0x9b4eb7,spell:'summons falling stars',tint:0x949bff,pitch:294},
 prism:{name:'Prism',breed:'Gemheart',trait:'Listens for echoes in the rocks',food:'peach',color:0xff9279,spell:'plays a crystal chord',tint:0x69ffff,pitch:523},
 nereid:{name:'Nereid',breed:'Mother of pearl',trait:'Collects bubbles in her mane',food:'sea grape',color:0x64f3c7,spell:'spins a bubble whirlpool',tint:0x78faff,pitch:349},
 lark:{name:'Lark',breed:'Cloudwing',trait:'Races her own shadow',food:'apricot',color:0xffb653,spell:'weaves a rainbow',tint:0xffb368,pitch:587}
};
