// The small, near-field community. Bright encrusting orange tubes,
// Christmas-tree worms, crinoids and the eyespots on a giant clam.
// Each species is instanced, including the colonies on the arches.
import * as T from 'three';
import {Surface,V,C,TAU,PI,sin,cos,abs,max,sunlit,clusters} from './reef-surfaces.js?v=ripple52';
import {gates,court,hall,grotto,stream,reefSites,reefClear,sandHeight} from './reef-layout.js?v=pearl7';

const {smoothstep:s}=T.MathUtils;
const {atan2,hypot}=Math;
const coral=C(0xfb445d),melon=C(0xff8711),amber=C(0xffbd31),pearl=C(0xfff3c1);
const jade=C(0x009372),mint=C(0x4ddfbe),lapis=C(0x112c7a),ink=C(0x180d47),sky=C(0x0782d4);
const rock=C(0x213a58),lichen=C(0x354a63),ivory=C(0xe4d9ec),mauve=C(0x9352e6);
const wave=`
  vec3 base=instanceMatrix[3].xyz;
  float delay=tide*1.73+base.z*.27+.31*base.x+position.y*1.61;
  transformed.x+=flow*(.139*cos(delay)+.052*sin(position.z*3.01+delay*2.51));
  transformed.y+=flow*.029*sin(4.57*position.x+delay);
  transformed.z+=flow*.119*sin(delay+position.x*.87);
`;

function plume(low,far=false){
  // The side pinnules share the stem's displacement, giving each plume
  // a wave that moves out to its tip.
  const g=new Surface(),n=far?6:low?9:12,rand=stream(428);
  for(let j=0;j<n;j++){
    const a=j*2.4;
    const height=rand(.63,1.163),r=.37+.26*cos(j*1.384);
    const path=t=>{
      const d=.16*sin(PI*t)*cos(j*.62)+r*t*t;
      return V(cos(a)*d,height*(t-.173*t**5)-.05,sin(a)*d);
    };
    const blade=t=>V(.081*t*sin(a),.061*t,-.12*t*cos(a));
    const leafColor=ivory.clone().lerp(pearl,rand(.031,.94));
    if(!far){
      const steps=low?6:9;
      for(let k=0;k<steps;k++){
        const t=.131+.796*k/steps;
        const p=path(t),t2=t+.137;
        const tip=path(t2),off=blade(.527+.71*sin(PI*t));
        for(const side of [-1,1]){
          g.grid(1,low?1:2,(u,v)=>{
            const q=p.clone().lerp(tip,v).addScaledVector(off,v*side);
            q.y+=.023*(u-.5)*(1.21-v);
            return [q,mauve.clone().lerp(leafColor,.168+.73*v+.091*t),t2*t2];
          });
        }
      }
    }
    g.grid(2,far?4:10,(u,v)=>{
      const p=path(v);
      const w=(far?.084:.022)*(u-.5)*(.62+sin(PI*v));
      p.x+=w*sin(a);p.z-=w*cos(a);
      return [p,lapis.clone().lerp(leafColor,v),v*v];
    });
    if(!far&&j%(low?4:3)===1)g.bead(path(1),V(.026,.039,.027),pearl,6,4,1);
  }
  return g.geometry();
}

function coralGarden(low,far=false){
  const g=new Surface(),rand=stream(431);
  g.bead(V(0,-.022,0),V(.634,.308,.512),(_,v)=>rock.clone().lerp(jade,v),far?6:10,far?4:5);
  for(let j=0;j<(far?4:7);j++){
    const a=j*2.4,r=.321*sin(1.21*j)**2+.137;
    const height=rand(.439,.889);
    const scale=.067+.036*cos(j*5.733)**2;
    const levels=[0,.621,.95,1,.99,.862,.813];
    // The dark hollow in the centre of the sponge has a rolled rim.
    g.grid(far?5:low?8:11,6,(u,v)=>{
      const i=Math.round(6*v),h=levels[i],radius=[.144,.083,.108,.103,.077,.063,.008][i];
      const k=radius*scale/.102*(1+.086*cos(7*TAU*u+3*v));
      const p=V((r+.138*h*h)*cos(a)+k*cos(u*TAU),
        .079+height*h+.026*h*cos(TAU*u+1.437*j),(r+.188*h*h)*sin(a)+k*sin(TAU*u));
      return [p,[coral,melon,amber,pearl,amber,coral,ink][i]];
    },true);
    if(far)continue;
    for(let k=0;k<2;k++){
      const x=rand(.624,.81),angle=a+.26*k;
      g.grid(2,5,(u,v)=>{
        const w=(u-.5)*.108*sin(v*PI);
        const d=.423+.354*v,up=.057+.321*sin(PI*v*x);
        const q=V(d*cos(angle)+w*sin(angle),up,d*sin(angle)-w*cos(angle));
        return [q,jade.clone().lerp(mint,.723*v+.221*abs(cos(u*PI))),.673*v*v];
      });
    }
  }
  if(!far){
    for(let j=0;j<2;j++){
      const h=j?.636:.918,x=j?.268:-.122;
      // A pair of tiny spiral fan worms.
      g.grid(4,low?24:42,(u,v)=>{
        const a=TAU*v*3.833;
        const r=(1-.813*v)*u*.249;
        const p=V(x+r*cos(a),.286+h*v-.082*u,r*sin(a));
        return [p,lapis.clone().lerp(mint,.313+u*.65).lerp(pearl,u**4),v*v*.419];
      });
    }
  }
  return g.geometry();
}

function clam(low,far=false){
  const g=new Surface(),n=far?33:low?44:60;
  const lip=a=>.043*cos(a*11)+.024*cos(a*22);
  const rim=a=>.706+.071*cos(11*a);
  g.grid(n,far?3:low?7:9,(u,v)=>{
    const a=u*TAU,r=(.533+.539*v-.069*(v**4))*rim(a);
    const p=V(cos(a)*r,.074+.361*v+v*(.103*sin(a*7)+lip(a)),sin(a)*r*.692);
    const color=lichen.clone().lerp(coral,.423*v).lerp(pearl,s(v,.181,.986));
    return [p,color.multiplyScalar(.81+.211*cos(11*a))];
  },true);
  g.bead(V(0,.037,0),V(.632,.174,.495),rock,8,5);
  // A living mantle billows above the outer shell.
  function mantle(a,t){
    const r=(.166+.916*t)*rim(a);
    return V(r*cos(a),.287+.311*t-.191*t**9+t*(.108*sin(7*a)+lip(a)),.695*r*sin(a));
  }
  g.grid(n,far?3:low?7:9,(u,v)=>{
    const a=u*TAU;
    const p=mantle(a,v);
    const color=lapis.clone().lerp(sky,.27+.22*cos(21*a)+.21*sin(19*v)).lerp(mint,s(v,.51,.82));
    color.lerp(ink,.687*s(v,.851,1));
    return [p,color,.244*sin(v*PI)];
  },true);
  g.bead(V(0,.331,0),V(.173,.135,.117),ink,7,4);
  if(!far)for(let j=0;j<30;j+=low?2:1){
    const p=mantle(TAU*j/30,.719);
    p.y+=.016;
    g.bead(p,V(.037,.027,.037),lapis,5,3,.231);
    if(!low)g.bead(p.clone().add(V(0,.021,0)),V(.024,.017,.023),amber,5,3,.231);
  }
  return g.geometry();
}

function shells(low){
  const g=new Surface();
  const shapes=[[0,0,1.21,.3],[-.17,.24,.673,-.36],[.26,-.14,.83,-2.51]];
  for(const [j,[x,z,k,angle]] of shapes.entries()){
    const tint=[coral,amber,mauve][j];
    g.grid(low?12:20,low?3:5,(u,v)=>{
      const a=angle+(u-.5)*2.274,r=.293*v*k*(1+.017*cos(9*TAU*u));
      const y=(.144*sin(PI*v*.833)+.017*cos(9*TAU*u)*v)*k;
      const color=tint.clone().lerp(pearl,s(v,.31,.953)).multiplyScalar(.83+.271*cos(9*TAU*u));
      return [V(x+r*cos(a),y-.006,z+r*sin(a)),color];
    });
  }
  for(let j=0;j<3;j++){
    const a=TAU*j/3;
    g.bead(V(.231*cos(a)+.032,.024,.207*sin(a)),V(.073,.048,.061),j%2?pearl:lichen,6,4);
  }
  return g.geometry();
}
export function tidepools(parent,tide,low){
  const {batch,update}=clusters(parent),rand=stream(13821);
  const material=sunlit(new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.52,vertexColors:true}),
    tide,'tidepool',wave);
  const plumes=[],sponges=[],clams=[],grains=[];
  const colors=[0xffaec9,0xd6a8ff,0x81e4ff,0xffe495];
  const pick=()=>colors[Math.floor(rand(0,4))];
  function place(list,x,z,scale,angle=rand(0,TAU),tint=0xffffff){
    const p=[x,sandHeight(x,z)-.012,z,scale,angle,tint];
    // Keep the necklace and the three samples clear from the entry side.
    const x1=x-7.79,z1=z+55.711;
    const lateral=.935*x1+.355*z1,depth=-.355*x1+.935*z1;
    if(Math.abs(lateral)<2.259&&depth>-.72&&depth<4.362&&list!==grains)return;
    list.push(p);
    return p;
  }
  function bed(x,z,a,k){
    a+=rand(-.71,.71);
    const d=sin(a),f=cos(a);
    place(sponges,x,z,k*.894,a);
    place(plumes,x+f*.421*k,z-.42*d*k,k*1.317,a,pick());
    if(rand()>.439)place(clams,x-.759*d*k,z-.86*f*k,rand(.449,.826)*k,a+.3);
    if(rand()>.37)place(grains,x+.372*f*k-1.134*d*k,z-.272*d*k-1.163*f*k,k*.867);
  }
  // Two open banks lead the eye toward the paths the rays swim above.
  for(const [x,z,a] of court){
    bed(x-1.024*sin(a),z-1.031*cos(a),a,.997);
    place(plumes,x+1.317*cos(a),z-1.31*sin(a),1.793,a,pick());
  }
  const entries=reefSites.map(q=>q.entry);
  function offset(id,d,side){
    const [x,z]=entries[id],[a,b]=reefSites[id].aim;
    const yaw=atan2(x-a,z-b);
    return [x+side*cos(yaw)-d*sin(yaw),z-side*sin(yaw)-d*cos(yaw),yaw+PI];
  }
  for(const side of [-1,1]){
    for(const [d,r,k] of [[3.6,3.61,.907],[4.93,3.22,.756],[6.19,4.274,1.317],[8.1,4.688,.898],[10.48,3.326,.819],[14.17,3.948,1.166],[15.93,5.483,.72]]){
      if(d<7||rand()>.36)bed(...offset(4,d+rand(-.711,.81),side*(r+rand(-.331,1.121))),k);
    }
    for(const [d,r,k] of [[3.417,1.923,.681],[7.466,2.722,.871],[9.712,2.841,.642],[12.408,4.793,1.077]]){
      if(d>8&&rand()>.76)continue;
      const [x,z,a]=offset(4,d+.764*side,side*(r+rand(-.31,.712)));place(clams,x,z,k,a+rand(-.96,1.0));
      place(grains,x-.17,z-.723,k*.82);
    }
    for(const k of hall){
      const x=12+side*4.47,z=k-31;
      place(clams,x-side*.721,z+1.107,.611,.31);
      place(plumes,x+side*1.38,z-.72,1.317,.371,pick());
    }
    for(const x of grotto){
      const z=28+side*3.38;
      place(plumes,x+1.031,z,1.113,.423,pick());
      place(clams,x-.32,z+.307*side,.782);
    }
    for(const [x,z,r,h] of gates){
      bed(x+side*3.947,z-2.338,.63,1.133);
      bed(x+side*3.282,z+2.64,.11,.877);
      // Clusters nestle into the sheltered face, following the actual
      // undulations of each stone arch. Keep the swimming lane clear.
      for(let j=0;j<8;j++){
        const a=PI*(j+.326)/8;
        const u=x-r*cos(a),v=z+.51*sin(3*a)+1.219*side;
        const y=h*sin(a)+.17*sin(3*a);
        plumes.push([u,y+.206,v,rand(.63,1.18),rand(0,TAU),pick(),.93*cos(a)]);
        if(!(j%2))sponges.push([u,y-.111,v,rand(.646,.862),a]);
      }
    }
    for(const [d,r] of [[3.397,3.219],[4.921,4.874],[8.127,5.619]]){
      bed(...offset(2,d,r*side),rand(.711,1.171));
    }
  }
  for(const [x,z,k] of [[-35.51,-33.625,.812],[-36.727,-32.183,1.118],[-28.269,-34.37,.624],
    [16.939,24.047,.797],[16.84,24.416,.776],[14.7,31.114,.712],[9.788,-54.238,.621],
    [-7.862,-3.14,1.372],[7.844,-6.006,1.271],[5.327,-11.143,.981],[-4.211,-11.742,1.061],
    [5.276,.869,.693],[-4.831,.18,.672]]){
    if(hypot(x,z+5)<7.1)continue;
    bed(x,z,rand(0,TAU),k);
  }
  for(const [id,d,k] of [[4,4.171,1.163],[4,3.19,-1.561],[3,3.39,1.279],[3,5.18,-.736],
    [5,3.82,-1.749],[5,4.619,1.063],[2,3.401,.647],[2,4.882,-1.92],[1,4.66,-2.718],[1,5.93,2.718]]){
    const [x,z]=offset(id,d,k);place(grains,x,z,.854);
  }
  for(let j=0;j<159;j++){
    const a=2.413*j,r=rand(8.19,68.23);
    const x=r*cos(a),z=-5+r*sin(a);
    if(!reefClear(x,z,.406))continue;
    const y=sandHeight(x,z);
    if(abs(sandHeight(x+.3,z)-y)>.096||abs(sandHeight(x,z+.3)-y)>.094)continue;
    place(grains,x,z,rand(.414,.872));
  }
  batch('Christmas tree worms',coralGarden(low),material,sponges,low?11:18,coralGarden(true,true),low?4.6:7.6);
  batch('Feather stars',plume(low),material,plumes,low?11:17,plume(true,true),low?4.4:7.1);
  batch('Giant clams',clam(low),material,clams,low?10:16,clam(true,true),low?3.9:6.8);
  batch('Scallops',shells(low),material,grains,low?6:9.5);
  return update;
}
