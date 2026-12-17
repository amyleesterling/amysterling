import {BufferAttribute, MathUtils, Vector3} from 'three';
import {voiceJaw} from './vocal-jaws.js?v=coast2';

// A possible contact call through the nasal tract. The crest is part of the
// skull. The flexible parts here are the chest and skin under the throat.
// The 24 s clock also drives the two adults coming up out of the water.
const {smoothstep:s}=MathUtils;
const windowed=(t,a,b,c,d)=>s(t,a,b)-s(t,c,d);
// [actor, time, clip, attack, first peak, last peak, fade]
// Each 2.91 s call leaves just over half a second for the other bank
// to listen, then a 1.43 s reply. The pairs alternate across the pond.
const phrases=[
 [0,6.68,'summon',.15,.54,2.05,2.91],
 [2,10.17,'peep',.045,.27,1.02,1.43],
 [4,12.23,'answer',.16,.56,2.05,2.91],
 [1,15.72,'pip',.045,.27,1.02,1.43]
];

// Neck extension and the calves' hops reveal vertices along the dorsal
// ridge and belly which were bound to the cervical chain or a single
// moving thigh. Blend these narrow regions back into the trunk.
function supportTrunk(mesh){
 const {position:p,skinWeight:w,skinIndex:ids}=mesh.geometry.attributes;
 const hip=mesh.skeleton.bones.findIndex(b=>b.name==='Pelvis');
 for(let i=0;i<p.count;i++){
   const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i);
   if(z<-.29||z>.285||y<.236||y>.795)continue;
   const back=windowed(y,.563,.62,.758,.795)*(1-s(z,.088,.282));
   const thigh=.071+.074*s(y,.29,.401);
   const belly=windowed(y,.236,.285,.49,.56)*(1-s(x,.021,thigh))*(1-s(z,.163,.252));
   const hold=Math.max(back,belly)*s(z,-.29,-.205);
   if(!hold)continue;
   let slot=0;
   for(let k=0;k<4;k++){
     if(ids.getComponent(i,k)===hip){slot=k;break}
     if(w.getComponent(i,k)<w.getComponent(i,slot))slot=k;
   }
   let fixed=1;
   for(let k=0;k<4;k++)if(k!==slot){
     const v=w.getComponent(i,k)*(1-hold);
     w.setComponent(i,k,v);
     fixed-=v;
   }
   ids.setComponent(i,slot,hip);w.setComponent(i,slot,fixed);
 }
}

// Two shared, relative shape keys in bind space. Keep the rigid skull,
// limbs and crest clear. Each instance has independent breath controls.
function airway(actor){
 const mesh=actor.getObjectByProperty('isSkinnedMesh',true);
 const g=mesh.geometry;
 if(!g.morphAttributes.position){
   supportTrunk(mesh);
   const p=g.attributes.position,kid=actor.userData.young;
   const rib=new BufferAttribute(new Float32Array(3*p.count),3);
   const throat=new BufferAttribute(new Float32Array(3*p.count),3);
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
     if(y<.41||y>.804||z<.04||z>.49)continue;
     const w=windowed(y,.41,.542,.566,.682)*windowed(z,.04,.224,.33,.399)*(1-s(Math.abs(x),.083,.146));
     rib.setXYZ(i,.085*x*w,-.0037*w,.011*w*s(z,.19,.344));
     const v=windowed(y+(kid?.032:0),.609,.709,.738,.804)*windowed(z+(kid?.02:0),.31,.41,.445,.485);
     throat.setXYZ(i,.16*x*v,-.003*v,.017*v);
   }
   g.morphTargetsRelative=true;
   g.morphAttributes.position=[rib,throat];
 }
 mesh.updateMorphTargets();
 return {head:actor.getObjectByName('Skull'),breathing:mesh.morphTargetInfluences};
}

export function bugle(cast){
 const animals=cast.map(airway);
 return (j,age,turn,voices,previous,sinceChirp,river)=>{
   const {head,breathing}=animals[j],kid=cast[j].userData.young,t=age%24;
   const side=j===4?1:-1;
   let yaw=0,lift=0,cant=0,breast=0,cue;
   breathing[0]=breathing[1]=0;
   // Start the audio once, at the position of the actual calling head.
   // A late frame enters the sample at the same offset as the pose.
   function note(name,u,attack,peak,last,release){
     const inhale=windowed(u,kid?-.22:-.57,attack,attack,release);
     const voice=windowed(u,attack,peak,last,release);
     const valley=kid?0:windowed(u,peak,(peak+last)*.53,(peak+last)*.53,last);
     const pip=name==='pip';
     const double=pip?windowed(u,.28,.33,.33,.417):0;
     const pressure=voice*(1-.41*valley-.54*double);
     if(pip)cant-=.126*windowed(u,.33,.43,.47,.79);
     const posture=windowed(u,kid?-.07:-.18,peak,last,release+(kid?.2:.42));
     const dip=windowed(u,kid?-.22:-.57,0,0,peak);
     const high=(kid?.33:.58)*(posture*.76+.24*pressure);
     breathing[0]=Math.max(breathing[0],inhale);
     breathing[1]=Math.max(breathing[1],pressure);
     lift+=high-(kid?.1:.115)*dip;
     breast+=(kid?.032:.07)*(posture+.25*inhale);
     // The first two raised heads turn toward one another in sequence.
     if(!kid){
       yaw+=side*.58*windowed(u,-.63,.35,last,release+.49);
       cant+=side*.105*posture*(1-1.3*valley);
     }
     if(u>=0&&u<.5&&u<age-previous){
       cue={crest:name,anchor:head,pos:new Vector3(),offset:u,gain:name==='answer'?.84:1};
     }
   }
   if(!river){
     for(const [who,start,name,attack,peak,last,end] of phrases){
       if(who===j)note(name,t-start,attack,peak,last,end);
     }
     if(kid){
       // Separate attention beats. The third calf listens all the way
       // through, cocking its head as the first two try their voices.
       const hear=windowed(t,9.54+.13*j,10.1+.17*j,11.04+.08*j,12.2);
       yaw+=.4*hear;
       lift+=.36*hear;
       cant+=(j===1?-1:1)*(.2*hear+.19*windowed(t,7+.11*j,7.51+.13*j,8.12,8.73));
       if(j===3)cant+=.29*windowed(t,12.54,13.05,13.84,14.48);
     }else{
       const partner=j===4?windowed(t,7.8,8.54,9.36,10.02):windowed(t,12.16,12.61,14.1,15.42);
       const calf=windowed(t,10.18,10.63,11.16,11.94)+windowed(t,15.6,16.15,16.51,17.35);
       yaw+=side*.33*partner+(j===0?.62:-.12)*calf;
       cant+=side*(.154*partner-.173*calf);
       lift-=.135*calf;
     }
   }
   // Chirp still gets an immediate reply while both adults are foraging
   // below the surface. The first calf also answers at the river.
   const tapped=(age-sinceChirp+24)%24;
   if(river||tapped<2.65||tapped>17.48){
     if(j===1&&sinceChirp<2.1)note('peep',sinceChirp-.44,.045,.27,1.02,1.43);
     if(j===3&&!river&&sinceChirp<4)note('pip',sinceChirp-2.37,.045,.27,1.02,1.43);
   }
   if(breast){
     // Hinge the breast about the hips without shifting planted feet.
     turn('Pelvis',-breast,0,0);
     for(const side of ['L','R'])turn('Hind'+side+'Thigh',breast,0,0);
     turn('Tail',breast,0,0);
   }
   turn('Neck',-.23*lift,.34*yaw,0);
   turn('UpperNeck',-.3*lift,.34*yaw,.25*cant);
   turn('Skull',-.47*lift,.32*yaw,.75*cant);
   // The bill parts with the same exhalation driving the throat pouch.
   voiceJaw(head,breathing[1]);
   if(cue){head.getWorldPosition(cue.pos);voices.push(cue)}
 };
}
