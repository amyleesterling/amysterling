// Two mixed borders follow the tree line east of Bluebell Wood.
// Keep the fan's silhouette against deep foliage and the foreground
// turf clear for the chicks.
import * as T from 'three';
import {gardenSurface,gardenRandom,pathDistance} from './estate-plan.js?v=peacock15';
import {leafyMaterial,Bed,C,V,tau} from './peacock-flora.js?v=peacock15';

const {PI,sin,cos,abs,hypot,max,min,floor,ceil,sqrt}=Math;
const {smoothstep:s}=T.MathUtils;
const cup=(...tints)=>tints.map(C);
const larkspur=[
  cup(0x6460b9,0x789cef,0xd8e2ff,0xffefd4),
  cup(0x382d99,0x646cdc,0xb5c4ff,0xfff1ca),
  cup(0x704bb1,0xaf91ef,0xefe1ff,0xfff2e5),
  cup(0x3b5cbb,0x509bed,0xb7eaff,0xfffadc)
];
const mockOrange=cup(0xe5bc74,0xfff5d3,0xfffdf5,0xfaa848);
const anemone=cup(0x9689c1,0xf4ebfa,0xfffdf4,0xedb749);
const leaves=[0x629956,0x679c72,0x779d56,0x4c9881,0x7ab883];
const up=V(0,1,0);
const move=(p,r,a,h)=>V(p.x+r*sin(a),p.y+h,p.z+r*cos(a));
const base=(x,z)=>V(x,gardenSurface(x,z)-.026,z);

// Paint the pooled shade once. Use the terrain's own grid, including
// the seam between its two sections, so there are no floating patches.
function shade(root,low){
  const size=low?128:256;
  const data=new Uint8Array(size*size*4);
  const px=size/24;
  function shadeAt(x,z,radius,opacity){
    const u=(x-91)*px,v=(z+188)*px,w=radius*px;
    for(let y=max(0,floor(v-w));y<=min(size-1,ceil(v+w));y++){
      for(let a=max(0,floor(u-w));a<=min(size-1,ceil(u+w));a++){
        const k=(y*size+a)*4;
        const alpha=opacity*(1-s(hypot(a-u,y-v)/w,.16,.97));
        data[k]=.055*255;data[k+1]=.083*255;data[k+2]=.15*255;
        data[k+3]=max(data[k+3],255*alpha);
      }
    }
  }
  const map=new T.DataTexture(data,size,size);
  map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;
  const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  const g=new T.BufferGeometry(),pos=[],uv=[],index=[];
  const step=48/(low?27:37),lo=floor((91-72)/step),hi=ceil((115-72)/step);
  const stride=hi-lo+1,depth=ceil(12/step);
  for(let j=-depth;j<=depth;j++)for(let i=lo;i<=hi;i++){
    const k=pos.length/3,x=72+i*step,z=-176+j*step;
    pos.push(x,gardenSurface(x,z)+.0065,z);
    uv.push((x-91)/24,(z+188)/24);
    if(i<hi&&j<depth)index.push(k,k+stride,k+1,k+stride,k+stride+1,k+1);
  }
  g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const mesh=new T.Mesh(g,m);mesh.name='Border shade';root.add(mesh);
  return shadeAt;
}

function shrubs(bed,flowers,low,shadeAt){
  const r=gardenRandom(508),lower=gardenRandom(8189);
  // Radius and crown height vary across the drift. Lower crowns
  // towards the middle reveal the trunk of the old cypress.
  const drifts=[
    [96.44,-172.82,1.06,.9],[96.32,-175.24,1.55,1.32],[96.46,-177.38,1.85,1.71],
    [95.56,-179.83,1.42,1.38],[98.4,-179.46,1.75,1.93],[100.57,-180.31,1.61,1.23],
    [102.98,-181.76,1.46,1.09],[105.44,-181.98,1.46,.94],
    [107.37,-180.32,1.79,1.47],[109.73,-179.54,1.52,1.21],[110.19,-177.38,1.54,1.67],
    [110.07,-174.98,1.71,1.47],[109.17,-172.58,1.29,1.06],[110.46,-170.25,1.47,.84]
  ];
  function crown(p,w,h,ink,small=false){
    const cols=small?(low?6:8):(low?9:12),rows=small?(low?4:5):(low?5:8);
    const tint=C(ink),shadow=C(0x123941);
    const phase=r(0,tau),seed=r(0,tau),width=r(.77,1.04);
    for(let j=0;j<=rows;j++){
      const v=j/rows,b=(v-.5)*PI;
      for(let i=0;i<=cols;i++){
        const u=i/cols,a=tau*u;
        const q=.067*sin(4*a+phase+3*v)+.099*cos(3*a-2*b+seed)+.061*sin(6*a+b);
        const radius=w*cos(b)*(1+q*cos(b));
        const y=h*(.325+.675*sin(b)+q*.59*cos(b));
        const ground=.09+.58*s(v,.26,.8)+q;
        const color=shadow.clone().lerp(tint,max(0,min(1,ground))).multiplyScalar(.75+.48*v);
        const k=bed.vertex(move(p,radius,a,y).setZ(p.z+radius*width*cos(a)),color,0,u,v,.1*v);
        if(i&&j)bed.quad(k-cols-2,k-cols-1,k-1,k);
      }
    }
  }
  for(const [k,[x,z,w,h]]of drifts.entries()){
    const p=base(x,z);
    bed.stem(x,z);flowers.stem(x,z);
    const tint=leaves[k%5];
    crown(p,w,h,tint);
    shadeAt(x,z,w*1.56,.67);
    // Larger side shoots have their own silhouettes against the sky.
    const side=move(p,w*.649,r(-1,1),-.015);
    crown(side,w*.476,h*r(.56,.8),leaves[(k+1)%5],true);
    for(let i=0;i<(low?14:31);i++){
      const a=2.398*i+k*.372,v=r(.2,.996),d=sqrt(1-v*v);
      const start=move(p,w*d*.762,a,h*(.206+v*.445));
      const height=r(.35,.611)*h;
      bed.spray(start,a,w*r(.21,.379),height,w*d*.477,leaves[(k+i)%5],false,low?1:2);
    }
    for(let i=0;i<(low?8:14);i++){
      const a=i*2.399+k*.1;
      const start=move(p,w*lower(.73,.88),a,h*lower(.04,.31));
      bed.spray(start,a,w*lower(.193,.301),h*lower(.29,.557),w*.39,
        leaves[(k+i+1)%5],false,low?1:2);
    }
    for(let i=0;i<(low?3:4);i++){
      const a=i*2.398,d=r(.24,.8),at=move(p,w*d,a,h*(.26+.62*sqrt(1-d*d)));
      const tip=move(at,r(.23,.47),a,h*r(.13,.25));
      const stem=bed.stalk(at,tip,V(0,.06,0),.012,2,.16);
      for(let j=0;j<(low?3:4);j++){
        const v=.18+j*(low?.34:.264),from=stem(v);
        const length=r(.156,.271);
        bed.leaf(from,move(from,length,a+(j%2?1:-1)*r(.59,1.41),length*r(-.14,.56)),length*.39,.061,
          0x267052,leaves[(j+k)%5],2,.137,.16*v*v);
      }
    }
  }
  // Cupped ivory mock orange blossoms. Small arching sprays are
  // concentrated on either side of the opening.
  const sprays=[
    [96.55,-172.27,1.03],[96.95,-174.67,1.42],[97.26,-175.22,1.17],
    [97.91,-177.28,1.03],[97.77,-178.85,1.94],[98.55,-178.4,1.61],[99.59,-179.39,1.24],
    [106.56,-179.54,1.51],[107.35,-179.15,1.32],[108.52,-178.83,1.29],
    [109.19,-176.35,1.51],[109.22,-174.19,1.35],[108.67,-173.95,1.17],
    [108.62,-171.91,.94],[109.88,-169.73,1]
  ];
  for(const [x,z,h]of sprays){
    const p=base(x,z);p.y+=h;
    flowers.stem(x,z);bed.stem(x,z);
    const anchor=drifts.reduce((q,d)=>hypot(q[0]-x,q[1]-z)<hypot(d[0]-x,d[1]-z)?q:d);
    const branch=V(x,p.y-.207,z);
    bed.stalk(V(anchor[0],anchor[3]*.33,anchor[1]),branch,V(0,.076,0),.018,2,.091);
    for(let i=0;i<(low?7:12);i++){
      const a=i*2.4+r(-.168,.168),d=r(.05,.344);
      const at=move(p,d,a,r(-.029,.121)-d*.33);
      const direction=V(.63*sin(a),r(.18,.927),.54+.52*cos(a)).normalize();
      bed.stalk(branch,at,up,.007,1,.19,0x4c7352,.091);
      flowers.flower(at,direction,r(.077,.129),mockOrange,a,4,.59,.19,!low);
    }
  }
}

function delphiniums(bed,flowers,low,shadeAt){
  const r=gardenRandom(1171);
  const clusters=[
    [97.67,-173.05,1.33,3],[98.41,-174.73,1.57,4],[98.65,-176.81,1.8,3],
    [99.74,-178.57,1.59,3],[107.24,-179.34,1.21,2],[107.72,-177.33,1.63,4],
    [108.65,-175.25,1.77,4],[108.01,-173.69,1.28,3],[108.42,-172.51,1.26,2]
  ];
  for(const [index,[x,z,h,count]]of clusters.entries()){
    shadeAt(x,z,.94,.56);
    for(let i=0;i<(low?count-1:count);i++){
      const angle=(i+1)*2.4+index*.644;
      const p=move(base(x,z),i===0?0:r(.18,.476),angle,0);
      const height=h*(i?r(.61,.93):r(1,1.19));
      const tip=move(p,height*r(.039,.211),angle,height);
      const bend=V(r(-.062,.062),.016,r(-.048,.048));
      const bloom=larkspur[(index+i*2)%4];
      bed.stem(p.x,p.z);flowers.stem(p.x,p.z);
      const stem=bed.stalk(p,tip,bend,.012,5,height*.66,0x629457);
      const number=low?7:10;
      for(let j=0;j<number;j++){
        const t=j/number,v=.404+.525*t;
        const a=j*2.41+angle,at=stem(v);
        const direction=V(sin(a),.19+t+t*.26,cos(a)+.212).normalize();
        const length=(1-.58*t)*height*.071;
        const flower=at.clone().addScaledVector(direction,length);
        const gust=height*.66*v*v;
        bed.stalk(at,flower,up,.0054,1,gust,0x4b7645,gust);
        flowers.flower(flower,direction,r(.081,.118)*(1-.475*t),bloom,a,5,.91-.29*t,gust,!low);
      }
      for(let j=0;j<(low?2:4);j++){
        const v=.936+.023*j,at=stem(v),a=j*2.4+angle;
        const d=V(.49*sin(a),1,.49*cos(a)).normalize();
        flowers.bead(at,d,.03-.0031*j,.048,bloom[1],height*.66*v*v,5);
      }
      for(let j=0;j<(low?3:5);j++){
        const v=.057+.339*j/5,a=angle+j*2.4,at=stem(v);
        const tip=move(at,r(.152,.311),a,r(.073,.183));
        bed.leaf(at,tip,r(.039,.073),.079,0x275444,0x8cad5e,2,.278,height*.66*v*v);
      }
    }
  }
}

function fern(bed,p,r,low){
  bed.stem(p.x,p.z);
  const total=low?3:5;
  for(let i=0;i<total;i++){
    const a=i*2.399+p.x*.5,reach=r(.43,.738);
    const tip=move(p,reach,a,r(.26,.47));
    const bend=V(-.041*sin(a),r(.139,.239),-.041*cos(a));
    const frond=bed.stalk(p,tip,bend,.012,low?4:6,.476,0x7da666);
    const root=C(0x437d4b),edge=C(0x91c878);
    const count=low?6:8;
    for(let j=0;j<count;j++)for(const d of [-1,1]){
      const u=(j+1)/(count+.82),v=u+.012*d;
      const from=frond(v),span=(1-.69*u)*r(.161,.212);
      const b=a+d*(.97-.171*u);
      const mid=move(from,span*.55,b,.051);
      const width=.031*(1-.47*u);
      const l=move(mid,width,b-1.57,0),q=move(mid,width,b+1.57,0);
      const end=move(from,span,b,.082-.069*u);
      const ink=root.clone().lerp(edge,v);
      const wind=.476*v*v;
      const start=bed.vertex(from,root,3,.5,0,wind);
      bed.vertex(l,ink,3,0,.5,wind);
      bed.vertex(mid.setY(mid.y-.017),ink,3,.5,.5,wind);
      bed.vertex(q,ink,3,1,.5,wind);
      bed.vertex(end,edge,3,.5,1,wind);
      const k=start;
      bed.triangles.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3);
    }
  }
}

function edging(bed,flowers,low,shadeAt){
  const r=gardenRandom(41876);
  const drift=[
    [98.32,-172.28],[98.76,-174.47],[99.39,-176.18],[100.91,-178.12],
    [105.86,-177.53],[107.46,-175.73],[107.25,-173.84],[108.08,-171.72]
  ];
  for(const [k,[x,z]]of drift.entries()){
    const p=base(x,z);fern(bed,p,r,low);
    shadeAt(x,z,.84,.56);
    const at=move(p,r(.4,.76),k%2?.26:2.81,0);
    for(let j=0;j<(low?6:9);j++){
      const a=j*2.4+k;
      bed.leaf(at,move(at,r(.18,.459),a,r(.14,.36)),r(.078,.139),.146,
        0x184438,leaves[(k+j)%5],low?2:4,.26);
    }
    const count=low?3:6;
    for(let j=0;j<count;j++){
      const from=move(p,r(.271,.597),j*2.4+k,0);
      const tip=move(from,.116,r(0,tau),r(.25,.521));
      const direction=V(r(-.69,.69),1,r(.082,.93)).normalize();
      bed.stem(from.x,from.z);flowers.stem(from.x,from.z);
      bed.stalk(from,tip,V(.029,.047,-.032),.007,2,.482);
      flowers.flower(tip,direction,r(.058,.096),j===1?larkspur[2]:anemone,j*1.213,5,.3,.482,!low);
    }
  }
}

function grasses(bed,low,shadeAt){
  const r=gardenRandom(290351),root=C(0x28513a);
  // Offset the clumps to let the two herbaceous borders taper towards
  // the path. Some taller blades carry a foxtail of golden seeds.
  const sides=[[[97.45,-171.44],[99.17,-173.23],[99.54,-175.64],[101.22,-178.39],[103.51,-180.91]],
    [[109.08,-170.11],[107.45,-172.57],[106.73,-175.89],[106.12,-177.75],[103.51,-180.91]]];
  for(const path of sides)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i];
    const count=low?7:12;
    for(let j=0;j<count;j++){
      const t=(j+r(.12,.79))/count;
      const p=base(x+(a-x)*t+r(-.56,.56),z+(b-z)*t+r(-.45,.45));
      const dist=hypot(p.x-103,p.z+173);
      if(dist<3.91||pathDistance(p.x,p.z)<2.86)continue;
      if(dist<4.49){
        p.x=103+(p.x-103)*4.49/dist;p.z=-173+(p.z+173)*4.49/dist;
        p.y=gardenSurface(p.x,p.z)-.026;
      }
      bed.stem(p.x,p.z);shadeAt(p.x,p.z,.437,.427);
      const height=r(.201,.534);
      for(let u=0;u<(low?1:2);u++){
        bed.spray(p,u*1.57+r(-.59,.59),height*.579,height*r(.786,1.487),.075,leaves[(i+u+j)%5],true,low?1:2);
      }
      for(let k=0;k<(low?7:10);k++){
        const angle=k*2.4+t;
        const h=r(.62,1.19)*height;
        const base=move(p,r(.027,.086),angle,0);
        const length=h*r(.21,1.35);
        const mid=move(base,length*.32,angle,h*.766);
        const tip=move(base,length,angle,h-.13*length);
        const w=r(.007,.019);
        const start=bed.vertex(move(base,w,angle+1.57,0),root,3,.03,0);
        bed.vertex(move(base,-w,angle+1.57,0),root,3,.97,0);
        const tint=C(leaves[k%5]);
        bed.vertex(move(mid,w*.79,angle+1.57,0),tint,3,.03,.5,.176);
        bed.vertex(move(mid,-w*.79,angle+1.57,0),tint,3,.97,.5,.176);
        bed.vertex(tip,blendTip(tint),3,.5,1,.47);
        bed.quad(start,start+1,start+2,start+3);bed.triangles.push(start+2,start+3,start+4);
      }
      if(j%4===0){
        const top=move(p,r(.103,.321),1.37,height+r(.21,.361));
        const stalk=bed.stalk(p,top,V(-.078,.044,0),.0046,3,.88,0x9fa854);
        const dir=top.clone().sub(p).normalize();
        for(let n=0;n<5;n++){
          const v=.79+n*.052;
          bed.bead(stalk(v),dir,.017,.038,0xdec783,.88*v*v,4);
        }
      }
    }
  }
}
function blendTip(tint){return tint.clone().lerp(C(0xd3dd73),.46)}

export function peacockBorder(root,low){
  const beds=new T.Group();beds.name='Larkspur walk';root.add(beds);
  const {mat,clock}=leafyMaterial(low,gardenRandom(81526));
  const pool=shade(beds,low);
  const shrubsAndLeaves=new Bed('Flowering shrubs');
  const blossoms=new Bed('Mock orange and delphiniums');
  const stems=new Bed('Delphinium stalks');
  const lace=new Bed('Ferns and anemones');
  const fine=new Bed('Meadow grasses');
  shrubs(shrubsAndLeaves,blossoms,low,pool);
  delphiniums(stems,blossoms,low,pool);
  edging(lace,lace,low,pool);
  grasses(fine,low,pool);
  shrubsAndLeaves.mesh(beds,mat);blossoms.mesh(beds,mat);stems.mesh(beds,mat);
  const ferns=lace.mesh(beds,mat),grass=fine.mesh(beds,mat);
  return (t,eye,_camera)=>{
    const d=hypot(eye.x-103,eye.z+176);
    beds.visible=d<(low?45:57);
    if(!beds.visible)return;
    clock.value=t;ferns.visible=d<(low?24:34);grass.visible=d<(low?17:29);
  };
}
