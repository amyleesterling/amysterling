import {smooth} from '../cretaceous/field.js';

// In standing heights. Joint rows run from left to right, then hind to fore.
// Each row holds the forward coordinates of hip, hock and ankle.
const fits={
 stripe:[.48,.28,.038,.395,[[1.43,1.405,1.57],[1.33,1.10,.97]]],
 runner:[.48,.28,.038,.395,[[1.48,1.425,1.54],[1.36,1.17,1.10]]],
 chick:[.30,.153,.03,.22,[[.42,.36,.37],[.485,.48,.52]]],
 crest:[.39,.17,.032,.30,[[.60,.52,.475],[.67,.675,.70]]],
 calf:[.375,.18,.047,.30,[[.67,.61,.59],[.72,.68,.69],[1.21,1.22,1.245],[1.31,1.325,1.345]]],
 frill:[.385,.18,.047,.30,[[.78,.78,.78],[.78,.78,.78],[1.405,1.405,1.405],[1.405,1.405,1.405]]]
};
export function legs(name,joints){
 const [top,knee,foot,bottom,rows]=fits[name],first=joints.length;
 const four=rows.length===4,long=top>.45;
 for(const [a,b,c] of rows)joints.push([a,top],[b,knee],[c,foot]);
 function skin(x,y,z,indices,weights){
   if(y>=bottom||z<rows[0][0]-(long?.62:.34)||z>rows.at(-1)[0]+.49)return false;
   const side=name==='stripe'&&y<.29?Number(z<1.31):Number(x>=0);
   const j=first+3*(side+(four&&z>(name==='calf'?.92:1.08)?2:0));
   const leg=1-smooth(y,bottom-.078,bottom);
   const upper=smooth(y,knee-.034,knee+.034),toe=1-smooth(y,foot-.015,foot+.026);
   indices.push(0,j,j+1,j+2);weights.push(1-leg,leg*upper,leg*(1-upper-toe),leg*toe);
   return true;
 }
 // Drive independent bone transforms from a common ground contact target.
 function step(bones,phase,weight){
   rows.forEach(([a,b,c],i)=>{
     const j=first+3*i,cycle=(phase+[0,.5,.75,.25][i])%1;
     const swing=Math.max(0,Math.sin(cycle*Math.PI*2));
     const stride=long?.82:four?.65:.55;
     const ankle=c+weight*(a-c+stride*(cycle<.5?smooth(cycle,0,.5)-.5:1.5-2*cycle)/2);
     const rise=weight*swing*(long?.092:.055);
     const bend=b+(ankle-c)*.47+rise*(i>=2?.56:-.68);
     const mid=knee+rise*.41;
     const upper=bones[j],lower=bones[j+1],toe=bones[j+2];
     function segment(bone,dy,dz,yd,zd){
       bone.rotation.x=Math.atan2(dz,dy)-Math.atan2(zd,yd);
       bone.scale.z=bone.scale.y=Math.hypot(yd,zd)/Math.hypot(dy,dz);
     }
     segment(upper,top-knee,b-a,top-mid,bend-a);
     lower.position.set(0,mid,bend);
     segment(lower,knee-foot,c-b,mid-foot-rise,ankle-bend);
     toe.position.set(0,foot+rise,ankle);toe.rotation.x=.18*swing*weight;
   });
 }
 return {skin,step};
}
