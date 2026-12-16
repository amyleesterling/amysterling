// Ondine's resting body already describes an S. Use *changes* of the
// desired tangent between successive joints, so a turn accumulates once.
// Never stretch a segment or displace the individual tips in the shader.
const {sin,cos,PI}=Math;
const array=(n,fn)=>Array.from({length:n},(_,k)=>fn(k));
export function swimmer(b){
 const rest=b.Spine.position.y;
 const spine=array(14,i=>b['Swim'+String(i).padStart(2,'0')]);
 const flukes=['High','Low'].map(key=>array(6,i=>b['Fluke'+key+i]));
 const mane=[b.Crest,...array(7,i=>b['Mane'+i])];
 const arms=['L','R'].map(side=>['Shoulder','Elbow','Carpus','Fetlock','Hoof'].map(name=>b['Fore'+side+'_'+name]));
 return (phase,{run=0,tuck=0,pet=0,turn=0,graze=0,bow=0,lift=0,reach=0}={})=>{
   const strength=(.94+.23*run+.12*tuck)*(1-.32*graze-.22*pet);
   b.Spine.position.y=rest+.078+.022*run+.091*tuck+.107*lift-.021*sin(phase);
   b.Spine.rotation.set(.021*sin(phase+.4)-.037*tuck-.069*lift,.032*cos(phase),.042*sin(phase-.26),'YXZ');
   b.Ribcage.rotation.set(.029*sin(phase-.16),.029*cos(phase-.36),.014*sin(phase+.63));
   b.Ribcage.scale.set(1+.012*cos(phase),1+.008*sin(phase),1);
   let yaw=0,pitch=0,roll=0;
   for(let i=0;i<spine.length;i++){
     const f=(i+1)/spine.length;
     const gate=Math.min(1,3.6*f);
     const rise=strength*(.078+.206*f)*sin(phase-6.971*f)*gate-.077*f*tuck;
     const sweep=strength*(.114+.445*f)*cos(phase-5.61*f)*gate-.43*f*turn;
     const twist=strength*.144*f*sin(phase-5.82*f)+.152*f*lift;
     spine[i].rotation.set(rise-pitch,sweep-yaw,twist-roll,'YXZ');
     pitch=rise;yaw=sweep;roll=twist;
   }
   for(let i=0;i<2;i++){
     const side=i?1:-1,stroke=phase+i*PI;
     for(let k=0;k<flukes[i].length;k++){
       const t=phase-6.51-k*.443;
       flukes[i][k].rotation.set(
         strength*(-.031*side*cos(t+.22)-.028*sin(t+.44)),
         strength*.082*sin(t-.806)+side*.047*cos(t+.17),
         side*.039*cos(t-.38)
       );
     }
     // Her forelegs are in two different attitudes. Open one elbow while
     // the other hand draws in, keeping the pastern soft and toes pointed.
     const chain=arms[i];
     const a=.059*sin(stroke)-.063*tuck+.048*graze-.095*reach;
     const elbow=.165*sin(stroke-.49)+.057*side+.043*bow-.162*tuck-.242*reach;
     const knee=.245*sin(stroke-.94)-.09*side-.126*tuck+.069*bow-.259*reach;
     const ankle=.177*sin(stroke-1.37)+.074+.052*tuck-.21*reach;
     const hoof=.126*sin(stroke-1.68)+.065+.073*tuck-.138*reach;
     chain[0].rotation.set(a,.027*side,.046*side*cos(stroke+.26));
     chain[1].rotation.x=elbow-a;chain[2].rotation.x=knee-elbow;
     chain[3].rotation.x=ankle-knee;chain[4].rotation.x=hoof-ankle;
   }
   b.Pectoral.rotation.set(.102*sin(phase),-.058+.142*cos(phase),.11+.071*sin(phase-.39));
   b.PectoralTip.rotation.set(.091*sin(phase-.68),.131*cos(phase-.71),.125*sin(phase-.47));
   b.PectoralEdge.rotation.set(.095*sin(phase-1.08),.127*cos(phase-1.14),.073*sin(phase-.93));
   // Counter-rotate the first lock as the neck bows, then let the
   // remaining curls trail in a longer, softer wave than the flukes.
   for(let k=0;k<mane.length;k++){
     const t=phase-.65*k,f=(k+1)/mane.length;
     mane[k].rotation.set((.014+.018*f)*cos(t+.8),(.032+.032*f)*sin(t-.52),.022*cos(t+.12));
   }
   b.Forelock.rotation.set(-.028*cos(phase-.27),-.067*sin(phase-.63),-.05*cos(phase));
   b.EarL.rotation.set(.056*sin(phase),.064*cos(phase+.51),-.093*pet);
   b.EarR.rotation.set(-.062*sin(phase-.51),.037*cos(phase),.104*pet);
 };
}

// The nape has two pivots. Nods and turns are always local to them.
// The forward curl has its own joint and does not drive either eyelid.
export function headPose(b,{tilt=0,nod=0,yaw=0,roll=0,chew=0}={}){
 b.Neck.rotation.set(.53*tilt,.355*yaw,.18*roll,'YXZ');
 b.Atlas.rotation.set(.47*tilt,.345*yaw,.21*roll,'YXZ');
 b.Poll.rotation.set(nod,.30*yaw,.61*roll,'YXZ');
 b.Crest.rotation.x-=.065*(tilt+nod);
 b.Crest.rotation.y-=.115*yaw;
 b.Jaw.rotation.x=.081*chew;
}
