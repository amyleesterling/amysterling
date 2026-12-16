// Per-sculpt movement. The first three numbers scale the foraging pace,
// hoof clearance and breathing rate. The last column staggers gestures,
// including between visiting and resident pairs.
const profiles={
 ondine:      [1,1,1.52,1.72],
 maribel:     [1.02,1.06,1.67,3.75],
 sprinkles:   [.93,1.10,1.77,1.25], mallow:    [1.05,1.05,2.21,3.13],
 solstice:    [.82,.91,1.38,3.48],  pip:       [1.11,1.14,2.15,.49],
 briar:       [.88,.92,1.61,2.13],  thistle:   [1.0,1.01,2.38,4.16],
 vesper:      [.79,.89,1.43,2.61],  prism:     [.94,1.04,1.85,.84],
 lark:        [1.15,1.08,1.91,.22], nereid:    [.87,.92,1.56,3.56],
 sunberry:    [1.16,1.09,2.02,.38], cococurl:  [1.07,1.08,2.31,2.26],
 sprout:      [1.19,1.13,2.13,3.11],cloudberry:[.75,.88,1.42,.95],
 sakurabloom: [1.05,1.15,1.87,.64], honeybee:  [.96,1.03,1.91,2.47]
};
export const paceOf=id=>profiles[id][0];
const {sin,cos,PI,min,max}=Math;
function smooth(x){
 const k=min(1,max(0,x));
 return k*k*(3-2*k);
}
const pulse=(t,a,b,c,d)=>smooth((t-a)/(b-a))-smooth((t-c)/(d-c));

// Small performances during pauses. Start from the moment the animal came
// to rest, so a new gesture never starts in the middle of its movement.
function idle(id,t){
 const x=t%7.7;
 const first=pulse(x,.04,.53,1.29,1.93),second=pulse(x,1.38,1.92,2.6,3.42);
 const slow=pulse(x,.15,1.1,2.43,3.62);
 let nod=0,look=0,tilt=0,paw=0,close=0,swish=0;
 switch(id){
   case 'maribel': // A listening tilt, one little step and an invitation to follow.
     tilt=-.125*first+.06*second;nod=-.068*first+.078*second;
     look=.095*second;swish=first;paw=.56*pulse(x,1.87,2.23,2.55,3.09);break;
   case 'sprinkles': // Mind the duck. Tip the crown and make a little curtsy.
     tilt=.16*first;nod=.18*second; paw=-.86*pulse(x,1.49,1.87,2.1,2.56);break;
   case 'mallow': // Two giggling shakes.
     nod=.087*sin(x*11)*first;tilt=.13*cos(x*8)*first;close=.94*second;break;
   case 'solstice': // A long lullaby nod.
     nod=.18*slow;look=.16*slow;close=.74*second;break;
   case 'pip': // Follow a snowflake down and try to catch another.
     nod=-.23*first+.07*second;look=.19*first-.11*second;tilt=.12*second;break;
   case 'briar': // Quietly check on the foal.
     look=.29*slow;nod=.17*slow;tilt=-.09*second;break;
   case 'thistle': // Hide, then peek around Mum.
     nod=.16*first-.11*second;look=-.24*second;tilt=.14*second;break;
   case 'vesper': // Raise the chin to watch a passing star.
     nod=-.23*slow;look=slow*(.22-.11*x);break;
   case 'prism': // Listen to the echo first with one ear, then the other.
     tilt=.19*first-.16*second;look=.13*first-.17*second;break;
   case 'lark': // Check her shadow before the next takeoff.
     nod=.19*first-.16*second;look=-.22*first;swish=second;break;
   case 'nereid': // Rake the sand to uncover a shell and turn an ear to the sea.
     paw=-.91*pulse(x,.44,1.06,1.31,2);nod=.29*first;tilt=-.23*second;look=.23*slow;break;
   case 'ondine': // Trace a rising bubble.
     look=.2*slow*sin(2.2*x);nod=slow*(.12-.13*x);tilt=.09*second;break;
   case 'sunberry': // Paw once before dashing off.
     paw=pulse(x,.31,.7,.87,1.31);nod=-.14*first;swish=first;break;
   case 'cococurl': // Peek both ways, then duck.
     look=.24*first-.25*second;nod=.15*second;tilt=-.14*first;break;
   case 'sprout': // An impatient double tap.
     paw=.86*(pulse(x,.16,.46,.55,.92)+pulse(x,.98,1.25,1.35,1.65));nod=-.12*first;break;
   case 'cloudberry': // Drift off, wake and look around.
     close=pulse(x,.75,1.32,2.52,3);nod=.22*slow-.12*pulse(x,2.72,3,3.2,3.9);
     tilt=-.1*slow;break;
   case 'sakurabloom': // Alternate steps in a petal dance.
     paw=.82*(pulse(x,.18,.51,.73,1.06)-pulse(x,1.12,1.48,1.72,2.07));
     tilt=.14*first-.14*second;swish=second;break;
   case 'honeybee': // A quiet three-note hum.
     nod=.066*slow*sin(6*x);tilt=.1*second;close=.56*first;break;
 }
 return {nod,look,tilt,paw,close,swish};
}

// Both eyes close together. Vary spacing between blinks and use an
// occasional quick double blink. No wall-clock randomness during replay.
function blink(t){
 const phase=t%15.9;
 let shut=0;
 for(const at of [1.87,5.69,10.38,10.82,13.47]){
   shut+=pulse(phase-at,0,.093,.135,.288);
 }
 return shut;
}

// Positive angles look down. Matched social poses are in local joint
// angles, independent from feeding, so an affection gesture never chews.
export const touchPose={
 sprinkles:[.57,.12,-.19],mallow:[-.2,-.12,-.13],
 solstice:[.69,.12],pip:[-.21,-.16],
 briar:[.84,.15],thistle:[-.28,-.22,-.17],
 vesper:[.13,.045],prism:[-.04,-.04],
 sunberry:[.54,.12],cococurl:[-.16,-.12],
 sprout:[.17,.04],cloudberry:[.035,.01],
 sakurabloom:[.12,.035],honeybee:[-.046,-.025]
};

export function manner(id,t,state){
 const {rest=0,pause=1,savor=0,walk=0,graze=0,bow=0,turn=0,pet=0,tuck=0,air=0,swim=0,run=0,cycle=0,nuzzle=0,brush=0,nestle=nuzzle}=state;
 const [,stepHeight,rate,phase]=profiles[id];
 const time=t+phase,beat=cycle*2*PI;
 const calm=pause*(1-max(walk,graze,bow,pet,nuzzle,tuck));
 const pose=idle(id,max(0,rest-.05*phase)*(.69+.17*rate));
 const active=1-nuzzle,body=sin(t*rate+phase);
 const aim=turn*(1-graze)*(id==='sunberry'?-1:1);
 const feeding=graze*(1-tuck);
 const nod=.022*sin(1.4*time)+(id==='maribel'?.016:.032)*walk*sin(2*beat)+.036*swim*sin(2*time);
 // Give a bow and a stroke of the mane room to lower the neck together.
 const swivel=.52-.14*bow*pet;
 const glance=aim+.051*sin(time*1.27)*calm+pose.look*calm;
 const [reach,chin,lean=0]=touchPose[id]||[0,0];
 const dip=nod+.24*bow+.081*pet+.49*feeding-.144*tuck+pose.nod*calm;
 return {
   stepHeight,paw:pose.paw*calm,time,body,
   eyes:max(blink(time),pet,pose.close*calm,nestle,savor),
   neck:active*min(.56,dip*.85+.073*feeding)+nuzzle*reach,
   head:active*(.15*dip+.062*feeding-.12*pet+.024*sin(2*time)+.019*feeding*sin(9*time))+nuzzle*chin,
   yaw:active*min(swivel,max(-swivel,glance)),
   lean:nuzzle*lean+.028*brush,
   roll:active*(.024*sin(time)+pose.tilt*calm+.12*pet+.036*air*sin(3*time)),
   tail:.075*sin(1.63*time)+.043*sin(2.33*time)+.122*(pose.swish*calm+pet)*sin(5*time),
   flutter:(.034+run*.033+air*.037)*sin(3.1*time+beat),
   chew:feeding*(.5+.5*cos(10.2*time))
 };
}
