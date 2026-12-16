// Offline material bake. Run with Node and Sharp from vr/unicorn. Each tile
// integrates a lit density field front to back, leaving coverage in alpha.
// Stacking the lobes at different depths gives the moving coach parallax.
const sharp=require('sharp');
const {sin,cos,PI,sqrt,max,min,exp,floor}=Math;
const w=512,h=336,d=156,wh=w*h;
const atlas=Buffer.alloc(wh*16);
let seed=196321;
const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
const grid=Float32Array.from({length:64**3},()=>random()*2-1);
function ease(t){return t*t*(3-2*t)}
const mix=(a,b,u)=>a+(b-a)*u;
function noise(x,y,z){
  const a=floor(x),b=floor(y),c=floor(z);
  const dx=ease(x-a),dy=ease(y-b),dz=ease(z-c);
  const i=a&63,j=(a+1)&63,m=(b&63)<<6,n=((b+1)&63)<<6;
  const p=(c&63)<<12,q=((c+1)&63)<<12;
  return mix(mix(mix(grid[p+m+i],grid[p+m+j],dx),mix(grid[p+n+i],grid[p+n+j],dx),dy),
             mix(mix(grid[q+m+i],grid[q+m+j],dx),mix(grid[q+n+i],grid[q+n+j],dx),dy),dz);
}
const clamp=v=>min(1,max(0,v));
const field=new Float32Array(wh*d),light=new Float32Array(wh*d);
for(let tile=0;tile<4;tile++){
  field.fill(0);light.fill(0);
  const offset=tile*174;
  const add=(x,y,z,r)=>{
    for(let k=max(0,floor(z-r*1.4));k<min(d,z+r*1.4);k++)
      for(let j=max(0,floor(y-r*1.33));j<min(h,y+r*1.33);j++){
        const yz=(z-k)**2*2+(y-j)**2;
        for(let i=max(0,floor(x-r*1.33));i<min(w,x+r*1.33);i++){
          const a=k*wh+j*w+i;
          field[a]=max(field[a],r*1.29-sqrt((x-i)**2+yz));
        }
      }
  };
  for(let i=0;i<13;i++){
    const t=i/12,lift=sin(PI*t),r=31+lift*(29+random()*31);
    const x=65+378*t,y=217-lift*(random()*41+(tile===2?63:tile===1?-14:28));
    const z=72+(random()-.5)*37;
    add(x,y,z,r);
    for(let j=0;j<14;j++){
      const a=random()*PI*2,l=.67+random()*.26;
      add(x+r*l*cos(a),y+r*l*.87*sin(a),z+(random()-.5)*r,r*(.21+.28*random()));
    }
  }
  for(let z=0,k=0;z<d;z++)for(let y=0;y<h;y++)for(let x=0;x<w;x++,k++){
    let v=field[k];
    if(v<=0)continue;
    v+=18*noise(x/39+offset,y/39,z/39)+7*noise(x/15,y/15,z/15)+3*noise(x/6,y/6,z/6)+1.4*noise(x/2.8,y/2.8,z/2.8);
    const fade=clamp(min(x,y,w-x-1,h-y-1,z*2,(d-z-1)*2)/28);
    field[k]=clamp((v-17)/18)*fade**2;
  }
  // Beer-Lambert extinction along the light direction, then the view ray.
  for(let y=1;y<h;y++)for(let z=1;z<d;z++)for(let x=1;x<w;x++){
    const k=z*wh+y*w+x,a=k-w;
    light[k]=field[k]+mix(mix(light[a],light[a-1],.65),mix(light[a-wh],light[a-wh-1],.65),.21);
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let r=0,g=0,b=0,through=1;
    for(let z=0;z<d&&through>.002;z++){
      const k=z*wh+y*w+x;
      if(field[k]<=0)continue;
      const beam=exp(-.041*light[k]),ambient=clamp(.97-y/h+.36*(1-z/d));
      const edge=exp(-.081*light[k]);
      const t=exp(-.129*field[k]),a=through*(1-t);
      r+=a*(156+78*ambient+67*beam+17*edge);
      g+=a*(131+81*ambient+57*beam+17*edge);
      b+=a*(205+49*ambient+13*beam);
      through*=t;
    }
    if(through===1)continue;
    const i=4*((y+(tile>>1)*h)*2*w+x+(tile%2)*w);
    atlas[i]=min(255,r/(1-through));atlas[i+1]=min(255,g/(1-through));atlas[i+2]=min(255,b/(1-through));atlas[i+3]=255*(1-through);
  }
}
sharp(atlas,{raw:{width:w*2,height:h*2,channels:4}}).webp({quality:92}).toFile('assets/billows.webp');
