// Optional asset build, separate from serving the tour. Use sharp 0.35.6.
// From a folder with Poly Haven's 2K JPG maps (CC0), run
// node /path/to/tools/surfaces.cjs [scan | lane | stone | paving | leaf | boards]
// Omit arguments for all. OUT overrides the destination. For source names,
// map channels and authors see HANDOFF.md. No network requests at build time.
const sharp=require('sharp'),fs=require('fs'),path=require('path')
const dest=process.env.OUT||path.resolve(__dirname,'..','estate','sun')
fs.mkdirSync(dest,{recursive:true})
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b)),s=x=>x*x*(3-2*x)
let seed=10419
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const randoms=new Float32Array(256*256).map(random)
const initial=seed
function noise(x,y,n=256){
 let i=Math.floor(x),j=Math.floor(y),tx=s(x-i),ty=s(y-j)
 const a=i&(n-1),b=i+1&(n-1),l=(j&255)*256,h=(j+1&255)*256
 return (1-ty)*((1-tx)*randoms[l+a]+tx*randoms[l+b])+ty*((1-tx)*randoms[h+a]+tx*randoms[h+b])
}
async function save(raw,width,height,name,full,light,quality,q2=quality-5){
 for(const [size,tag,q] of [[full,'',quality],[light,'-s',q2]]){
  if(!size)continue
  const im=sharp(raw,{raw:{width,height,channels:3}})
  if(size!==width)im.resize({width:size})
  const out=path.join(dest,name+tag+'.webp')
  const {size:bytes}=await im.webp({quality:q,effort:5,smartSubsample:true}).toFile(out)
  console.log(name+tag,Math.round(bytes/1024))
 }
}
async function scan(key,label,width,light,lift,ao,quality){
 const read=map=>sharp(key+'_'+map+'_2k.jpg').removeAlpha().raw().toBuffer()
 const [D,A,N]=await Promise.all(['diff','arm','nor_gl'].map(read))
 for(let j=0;j<D.length;j+=3){
  const v=(1-(1-A[j]/255)*ao)
  for(let k=0;k<3;k++)D[j+k]=clamp(Math.round(D[j+k]*lift[k]*v),0,255)
 }
 await save(D,2048,2048,label,width,light,quality)
 await save(N,2048,2048,label+'-n',Math.min(1280,width),Math.min(768,light),76,70)
}
async function scans(){
 await scan('dirt_floor','dust',1792,960,[1.04,1.105,1.16],.53,83)
 await scan('gravelly_sand','grit',1152,640,[1.35,1.42,1.5],.48,79)
 await scan('rough_plaster_broken','lime',1536,832,[1.35,1.42,1.54],.58,82)
 await scan('clay_block_wall','mud',1280,704,[1.24,1.2,1.17],.46,79)
}
// Mottled shade, erosion and tracks over the whole playable area.
// One metre = 128 texels. +Z is toward the start of the market.
async function lane(){
 seed=initial
 const w=1024,h=3584,P=w*h,raw=new Uint8ClampedArray(P*3)
 for(let j=0,p=0;j<h;j++)for(let i=0;i<w;i++,p+=3){
  const x=i/128-4,z=j/128-25,a=Math.abs(x+.21*Math.sin(.73*z)+.13*Math.cos(.97*z))
  const b=noise(x*.24,z*.28),c=noise(x*1.2,z*.83),d=noise(x*4,z*4),e=noise(x*12,z*11),f=noise(x*41,z*41)
  const crag=.31*b+.31*c+.19*d+.13*e+.06*f-.5
  const traffic=s(clamp((a+.9*crag-.38)*.82)),edge=clamp((Math.abs(x)-3.15)*1.2)
  let grit=.07+traffic*.63+1.78*crag,shade=(.997+.56*crag-.057*traffic-.32*edge**2)
  raw[p]=grit*255;raw[p+1]=shade*183;raw[p+2]=124+crag*224+traffic*46
 }
 function dip(x,z,rx,rz,theta,amount,grit=0,depth=0,grain=.1){
  const c=Math.cos(theta),s=Math.sin(theta)
  let xi=(4+x)*128,zj=(25+z)*128,ex=128*(rx*Math.abs(c)+rz*Math.abs(s)),ez=128*(rx*Math.abs(s)+rz*Math.abs(c))
  for(let j=Math.max(0,Math.floor(zj-ez));j<h&&j<=zj+ez;j++)for(let i=Math.max(0,Math.floor(xi-ex));i<w&&i<=xi+ex;i++){
   const u=((i-xi)*c-(j-zj)*s)/(128*rx),v=((i-xi)*s+(j-zj)*c)/(128*rz)
   const p=(i+w*j)*3,t=clamp((1-u*u-v*v)+(noise(i*.23,j*.23)-.5)*grain)
   if(!t)continue
   const k=t*(1+grain*(random()-.48))
   raw[p]+=k*grit;raw[p+1]*=1-k*amount;raw[p+2]+=k*depth
  }
 }
 for(const sign of [-1,1]){
  for(let i=0;i<4;i++){
   let z=-4-i*5.25,x=sign*2.4
   dip(x,z,1.74,1.49,.067,.28,7,26)
   for(const side of [-1,1]){
    for(const b of [-1,1])dip(x+.75*b,z+side*.32,.21,.24,.14,.59)
    dip(sign*1.75,z+1.78*side,.355,.342,.37,.48,14,21)
    dip(sign*1.75,z+1.78*side,.173,.178,.37,.82)
   }
  }
  dip(sign*3.04,-22.36,1.48,.91,0,.58,14,27)
  for(let i=0;i<32;i++)dip(sign*(.8+random()*2.7),-22+random()*24,.14+random()*.51,.09+random()*.99,random()*5,.08+random()*.15,random()*96-18,20,.7)
 }
 // Damp earth beneath the potter's bench.
 dip(-2.37,-1.153,1.04,.82,.2,.34,-85,120,.58)
 for(let i=0;i<64;i++)dip(-2.24+(random()-.5)*1.54,-1.133+(random()-.5)*1.38,.013+random()**3*.115,.024+random()**3*.09,random()*6,.41,-46,93,.57)
 // Faded bare-foot impressions. Vary spacing, size, direction and depth.
 for(let n=0;n<15;n++){
  const x0=(random()-.5)*2.42,z0=-22+random()*22,dir=(n%2?1:-1),length=2+random()*10
  const size=.77+random()*.37
  for(let k=0;k<length;k++){
   const foot=k%2?dir:-dir,z=z0+.53*size*k*dir+random()*.079
   if(z>.53||random()<.26)continue
   const x=x0+.41*Math.sin(k*.24+n)+foot*.087,rot=(dir>0?0:Math.PI)+foot*.15+random()*.22-.1
   const power=1.04*random()**2+.46
   const stamp=(u,v,w,h,q)=>dip(x+size*(u*foot*dir*Math.cos(rot)+v*Math.sin(rot)),z+size*(-u*foot*dir*Math.sin(rot)+v*Math.cos(rot)),w*size,h*size,rot,q*power,-34,4,.29)
   stamp(0,-.076,.041,.047,.2);stamp(.019,-.015,.022,.074,.128);stamp(-.002,.041,.055,.062,.215)
   for(let j=0;j<5;j++)stamp(-.033+j*.018,.099-.003*j*j*.37,.016-j*.0013,.022-j*.002,.25)
  }
 }
 await save(Buffer.from(raw.buffer),w,h,'lane',1024,512,91,88)
}
async function stone(){
 // The original stone was baked immediately after the footprint layer.
 seed=488724704
 const w=1536,h=1024,raw=new Uint8ClampedArray(w*h*3)
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=3){
  const u=x/w,v=y/h,r=noise(8*u,4*v,8)
  const cloud=.5*noise(4*u,2*v,4)+.25*r+.15*noise(32*u,15*v,32)+.064*noise(64*u,48*v,64)+.036*noise(u*256,122*v)
  // Flow lines, cloudy inclusions, narrow veins and granular inclusions in banded Egyptian calcite.
  const z=v+.102*(noise(4*u,2*v,4)-.5)+.047*(r-.5)+.013*(noise(16*u,8*v,16)-.5)+.005*noise(64*u,46*v,64)+.0018*noise(128*u,103*v,128)+.001*(random()-.5)
  const t=256*z,grit=noise(u*256,v*203)
  const calcite=.26*noise(1.3,t*.102)+.18*noise(1.5,t*.32)+.072*noise(2,t*1.37)+.048*noise(u*4,t*5.02,4)
  const vein=.31*s(clamp((noise(2,t*.34)-.812)*7))+.107*s(clamp((noise(4,t*.817)-.73)*8))
  const value=clamp(calcite+vein+cloud*.755+.113*grit+.086*random()-.197-.37*Math.max(0,(.248-cloud)*4.3))
  raw[p]=131+116*value;raw[p+1]=79+163*value;raw[p+2]=46+179*value
 }
 await save(Buffer.from(raw.buffer),w,h,'calcite',w,768,91,87)
}
async function boards(){
 await scan('weathered_brown_planks','deck',1536,896,[1.43,1.303,1.191],.51,81)
 await scan('wood_table_worn','worktop',896,512,[1.69,1.72,1.65],.56,78)
}
async function paving(){
 const read=map=>sharp('red_sandstone_pavement_'+map+'_2k.jpg').removeAlpha().raw().toBuffer()
 const [D,A,N]=await Promise.all(['diff','arm','nor_gl'].map(read))
 for(let j=0;j<D.length;j+=3){
  const v=(1-(1-A[j]/255)*.75),gray=.31*D[j]+.53*D[j+1]+.16*D[j+2]
  const r=clamp(1.6*A[j+1]-90,95,250)
  for(let k=0;k<3;k++){
   D[j+k]=clamp(Math.round((.61*D[j+k]+.39*gray)*[1.94,1.96,1.99][k]*v+16),0,255)
   A[j+k]=r
  }
 }
 await save(D,2048,2048,'paving',1792,960,85)
 await save(N,2048,2048,'paving-n',1280,704,80)
 await save(A,2048,2048,'paving-r',896,448,73)
}
async function leaf(){
 seed=initial
 // Polar coordinates. Primary ribs fork into fine secondary veins, with a
 // narrow amber edge where the lily pad starts to dry in the sun.
 const w=1024,h=512,raw=new Uint8ClampedArray(w*h*3)
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=3){
  const u=x/w,v=1-y/h,a=u*6.08+.12,X=128+v*Math.sin(a)*115,Y=128+v*Math.cos(a)*115
  const freckles=noise(X*.42,Y*.42),b=noise(X*.088,Y*.088),coarse=noise(X*.034,Y*.034),fine=noise(X*.87,Y*.87)
  const phase=u*21+.186*(noise(17*u,v*4)-.5)+.014*freckles
  const f=Math.abs(phase-Math.round(phase))
  const vein=Math.exp(-f*(25+138*v))
  const fork=Math.exp(-Math.abs(Math.sin((v*7.84-f*.644+.113*b)*Math.PI))*14.)*clamp(4*v)
  const edge=clamp((v-.97+.029*freckles-.011)*38)
  const mature=clamp((b*.37+freckles*.26+coarse*.37-.641)*8)+.43*edge
  const l=.61+.32*b+.24*coarse+.2*freckles+.18*fine+.076*(random()-.5)
  const ridges=(vein*.88+fork*.41)*(1-v*.35)
  raw[p++]=58*l+42*ridges+47*mature+54*edge
  raw[p++]=107*l+27*ridges-18*mature+20*edge
  raw[p++]=41*l+8*ridges-11*mature
 }
 await save(Buffer.from(raw.buffer),w,h,'pad',1024,512,88,84)
}
;(async()=>{for(const [key,f] of Object.entries({scan:scans,lane,stone,paving,leaf,boards}))if(!process.argv[2]||process.argv.includes(key))await f()})().catch(e=>{console.error(e);process.exitCode=1})
