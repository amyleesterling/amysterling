// North fork, metres. A spring pools in a notch in a shelf of weathered
// volcanic rock. The spill lip, water sheet and tree roots use one profile.
import {smooth,mix} from '../cretaceous/field.js';
const {abs,sin,cos,exp,min,max,floor}=Math;
export const springX=37.5,drop=23.25,springZ=-116.5;
export const plunge=x=>1-smooth(abs(x-springX),4.5,13.5);
export const lip=x=>{
 const u=x-springX;
 return springZ-.085*u-.38*max(0,u-3)-.014*min(0,u+6)**2+.18*sin(x*1.44);
};
// The tributary runs into the existing north fork. Its banks are cut
// into the terrain surface, including the pool below the waterfall.
export function tributary(z){
 const v=z-springZ-6.46;
 return springX+.111*v+smooth(v,3,15)*(4.36*sin(v*.146-2.2)+1.4*cos(v*.33));
}
export function span(z){
 const v=z-springZ-6.46;
 return 3.67+5.81*(1-smooth(abs(v),1.92,14))+.64*sin(v*.37)-5.31*smooth(v,43,51.66);
}
export function tributaryMargin(x,z){
 if(x<16||x>63||z<springZ-8||z> -54)return 80;
 return max(abs(x-tributary(z))-span(z),springZ-z-2);
}
const gaussian=x=>exp(-x*x);
export const bed=b=>springX+3.6*sin(.205*b)*smooth(b,0,13)+b*.19;
export const pool=b=>5.17+6.67*gaussian((b-22)*.111)-7.67*smooth(b,26,36);
// Repeatable tile of stone ridges. Keep changes in the strata continuous
// where the hanging face rolls back into the wet rock above the spring.
const noise=(()=>{
 let seed=43682;
 const a=Float32Array.from({length:16384},()=>2*(seed=seed*16807%2147483647)/2147483647-1);
 const h=(i,j)=>a[(i&127)+128*(j&127)];
 return (u,v)=>{
   const x=floor(u),y=floor(v),s=smooth(u-x),t=smooth(v-y);
   return mix(mix(h(x,y),h(x+1,y),s),mix(h(x,y+1),h(x+1,y+1),s),t);
 };
})();
export function shelf(x,b){
 const u=x-springX;
 const fade=(1-smooth(b,37,86))*smooth(x,-30,27)*(1-smooth(x,53,98));
 const block=noise(x*.13+b*.032,b*.125);
 const veins=1-abs(noise(x*.43+block,b*.296));
 const folded=7*noise(.065*x,.051*b)+2.96*block+2.19*(veins-.54);
 const tower=2.28*gaussian((x-20+b*.34)/8)+6.7*gaussian((x-54-b*.12)/4.2)+
   12.1*gaussian((x-10)/15)*smooth(b,0,16)+7*gaussian((u-9)/17)*smooth(b,17,48);
 const margin=abs(x-bed(b))-pool(b)-.45*block;
 const inlet=drop-.72+.37*block+.26*veins;
 const spur=1-.45*(1-smooth(b,0,18))*smooth(abs(u),8,18);
 return mix(inlet,(drop+2.3+max(-1.8,folded+tower))*spur,smooth(margin,-.42,3.3))*fade-2*(1-fade);
}
export function cliff(x,v){
 const u=x-springX,wet=smooth(abs(u),4.81,10.57);
 const h=shelf(x,0);
 const cut=abs(noise(x*.217+v*.92,v*1.35));
 const rift=abs(noise(x*.61+v*1.57,v*4.21));
 const bend=noise(x*.079+v*.32,v*2.6);
 const vein=noise(v*15.4+.084*x+.052*rift,u*.044);
 const w=1-v;
 const terrace=wet*(2.18*bend+2.4-6.52*cut-2.39*rift+1.31*vein);
 const talus=(11.35*wet+.21)*w**3;
 const y=mix(-3.1,h,v)+v*w*(3.2*bend+1.5*rift+.72*vein);
 const z=lip(x)+talus+smooth(w,0,.193)*(terrace-.5-w*.38);
 return [x+.71*v*w*vein,y,z];
}
// Populate the actual rotor clearance grid with these heights even before
// a first draw or a camera switch. The rear slope is accessible from the air.
export function protectShelf(protect){
 for(let x=-30;x<=98;x+=3){
   for(let b=-4;b<=86;b+=3){
     const h=shelf(x,max(b,0));
     if(h>0)protect(x,lip(x)-b,4.2,h+6.1);
   }
 }
}
