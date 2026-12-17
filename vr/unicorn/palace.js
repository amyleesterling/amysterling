import * as T from 'three';
import {spireLight,embroidery,gallery,stonePair} from './palace-glass.js?v=glass26';
import {estateGardens} from './estate.js?v=rose62';
import {branchWalks} from './wayfinding.js?v=vista25';
import {onGardenWalk,gateZ,exitZ,fountainZ,arches,hedges,palaceFloor as floorOfEstate,gardenPortal} from './estate-plan.js?v=vista25';
export {palaceFloor,gardenPortal,arches};
import {sightlines} from './sightlines.js?v=gate63';
import {terraces} from './terraces.js?v=rose62';
import {arcades} from './wish-glass.js?v=rose62';
import {hallFittings,towerFootings} from './wish-architecture.js?v=rose62';
import {marble,runner} from './wish-floor.js?v=rose62';
import {bellLilies} from './bell-lilies.js?v=rose62';
import {bells} from './palace-magic.js?v=rose62';
import {gateGarden,apronBeds} from './palace-roses.js?v=gate63';
import {portico,doorsAt} from './gate-craft.js?v=gate63';
import {archY,archSteps,gateHalf as doorWidth,towers,lanterns,courses,inGateBed,swing,doorSpan,hingeDepth,wallHalf,postDepth} from './gate-plan.js?v=gate63';
import {fountain} from './fountain.js?v=rose62';
import {courtLight,candlelight} from './sunlight.js?v=gate63';
import {tours} from './tours.js?v=peacock15';
import {V,TAU,group,add,texture,batch,halo} from '../cretaceous/field.js';
import {Inlay,bloom,pendant,gold,champagne,pearl,rose,teal,lake,repeat} from './ornaments.js?v=opal5';
import {trees,roses,wildflowers,butterflies,dice,driftingPetals} from './gardens.js?v=rose62';

const {sin,cos,abs,hypot,sqrt,PI}=Math;
const {smoothstep:s}=T.MathUtils;
const peach=0xf5c2bb,blush=0xe492a2,opal=0xf5f1ff,blue=0x137299,brass=0xb46223,pink=0xdd4179;
const sides=[-1,1];
function palaceFloor(x,z,open=0){
  const d=abs(x);
  if(inGateBed(x,z))return null;
  // Keep free movement and the landing ray outside both open panels.
  if(z>=gateZ-hingeDepth-doorSpan-.17&&z<gateZ-.5&&(d>2.36||open<.969))return null;
  return floorOfEstate(x,z,open);
}

function paving(parent,low,loom){
  const map=marble(low);
  const stone=new T.MeshStandardMaterial({map,roughness:.27,bumpMap:map,bumpScale:.008,metalness:.09});
  stone.userData.pavement=true;
  function slab(x,z,w,h){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)*w+x-.5*w)/4,(uv.getY(i)*h-z-.5*h)/4);
    const m=add(parent,g,stone);m.rotation.x=-PI/2;m.position.set(x,0,z);
  }
  slab(0,3.16,11.2,21.68);slab(0,-12.84,23.2,10.32);slab(0,-27,13.4,18);slab(0,-43.5,6.1,15.02);
  const b=new Inlay(true);
  b.block('stone',peach,0,-.573,3.16,11.2,1.142,21.68);
  b.block('stone',peach,0,-.82,-22.1,23.2,1.633,28.8);
  b.block('gilt',gold,0,-.29,13.99,11.2,.14,.12);
  for(const k of sides){
    for(const x of [4.52,5.4])b.block('gilt',gold,x*k,.005,-2.12,.049,.012,32.22);
    // Return the pink and gold floor inlay under the woven hem. A single
    // section runs through the bend and down both edges into the marble.
    const steps=low?12:20;
    for(const [x,w,h,mat,tint] of [[2.41,.049,.011,'gilt',gold],[2.485,.101,.01,'stone',blush],[2.56,.049,.011,'gilt',gold]]){
      const cross=[[-w/2,-.001],[-w/2,h-.003],[-w/2+.003,h],[w/2-.003,h],[w/2,h-.003],[w/2,-.001]];
      b.cloth(mat,tint,(u,v)=>{
        const [dr,height]=cross[Math.round(v*(cross.length-1))];
        const r=x-2.093+dr,i=Math.round(u*(steps+2)),z=gateZ+.3;
        if(i===0)return V(k*(x+dr),height,13.999);
        if(i>steps+1)return V(k*1.57,height,z-r);
        const a=(i-1)*PI/(2*steps);
        return V(k*(2.093+r*cos(a)),height,z-r*sin(a));
      },steps+2,cross.length-1);
    }
    b.block('gilt',gold,5.61*k,-.17,3.16,.08,.18,21.68);
  }
  // Concentric marquetry at the bridge head and beneath the chandeliers.
  for(const z of [-12.7,-27]){
    const radius=z===-27?3.86:2.36;
    for(const [r,w,col] of [[radius,.044,gold],[radius-.16,.029,brass],[.89,.035,gold],[.66,.073,teal]])
      b.ring('gilt',col,0,.013,z,r,w,[PI/2,0,0],V(1,1,.21),64);
    for(let j=0;j<16;j++){
      const a=j*PI/8,f=j%2?.73:1;
      for(const k of sides)b.strand('gilt',gold,.017,t=>{
        const r=.83+(radius-.99)*t*f,theta=a+k*.134*sin(t*PI);
        return V(r*cos(theta),.014,z+r*sin(theta));
      },10,4);
      b.gem(j%2?rose:teal,(radius-.49)*cos(a),.015,z+(radius-.49)*sin(a),.154,.011,.076,[0,-a,0]);
    }
  }
  b.finish(parent,false);
  // A woven procession carpet patterned with small stars and openwork leaves.
  const carpet=loom||texture(768,512,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,w,0);
    ['#612253','#af255c','#cd3e76','#e0567f','#ce3d74','#a5205a','#612253'].forEach((v,i)=>bg.addColorStop(i/6,v));
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(let j=0;j<3000;j++){c.fillStyle=j%2?'#f2a08f40':'#3506301e';c.fillRect((j*1057)%w,(j*313)%h,2.6,3.1)}
    for(let k of sides){
      c.save();c.translate(k===1?0:w,0);c.scale(k,1);c.fillStyle='#fec981';
      for(const x of [7,17,64,95])c.fillRect(x,0,x===64?7:3,h);
      for(let j=0;j<10;j++){
        c.save();c.translate(40,25.6+51.2*j);c.rotate(.7854);c.fillRect(-10,-10,20,20);c.restore();
      }
      c.strokeStyle='#ffdb97';c.lineWidth=3.4;
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(96,j*128);c.bezierCurveTo(184,j*128+59,135,j*128+90,96,j*128+128);c.stroke();
      }
      c.restore();
    }
    c.translate(w/2,h/2);c.strokeStyle='#ffbb757a';c.lineWidth=3;
    for(let i=0;i<8;i++){
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(46,-62,0,-181);c.quadraticCurveTo(-46,-62,0,0);c.stroke();c.rotate(PI/4);
    }
  });
  runner(parent,carpet);
  return map;
}

function bridge(root,low){
  const post=new Inlay(low);
  post.turn('stone',pearl,0,0,0,[[.206,0],[.21,.11],[.143,.14],[.093,.48],[.139,.815],[.18,.863],[.169,.948],[0,.95]],10);
  for(const y of [.133,.816,.94])post.ring('gilt',gold,0,y,0,.16,.024,[PI/2,0,0],null,12);
  post.bead('enamel',opal,0,1.083,0,.144);
  post.gem(teal,0,1.25,0,.062,.141);
  const rails=new Inlay(low);
  for(const z of [-1.35,1.35])rails.rod('gilt',gold,V(0,.68,0),V(0,.091,z),.022);
  for(const y of [.13,.81]){
    rails.block('stone',pearl,0,y,0,.149,.141,2.74);
    rails.block('gilt',gold,0,y+.077,0,.154,.039,2.74);
  }
  rails.ring('gilt',gold,0,.48,0,.246,.031,[0,PI/2,0],V(1.52,1,1),20);
  rails.gem(rose,0,.48,0,.104,.237);
  const posts=[],links=[],lamps=[];
  for(const side of sides)for(let i=0;i<9;i++){
    const z=13.82-2.7*i;
    posts.push([side*5.35,0,z]);
    if(i<8)links.push([side*5.35,0,z-1.35]);
    if(i%2===0)lamps.push([side*5.35,1,z]);
  }
  repeat(root,post.finish(root,false),posts);
  repeat(root,rails.finish(root,false),links);
  const b=new Inlay(low);
  b.turn('gilt',gold,0,0,0,[[.179,0],[.184,.19],[.077,.36],[.062,1.48],[.172,1.62],[.233,1.69]],10);
  b.bead('light',pearl,0,2.03,0,.209,.363,.209);
  for(let j=0;j<6;j++)
    b.strand('gilt',gold,.025,t=>V(.263*sin(j*PI/3)*sin(PI*t)**.55,1.68+t*.76,.263*cos(j*PI/3)*sin(PI*t)**.55),9);
  b.turn('enamel',lake,0,2.29,0,[[.05,0],[.284,.052],[.172,.106],[0,.361]],12);
  b.gem(champagne,0,2.635,0,.054,.148);
  repeat(root,b.finish(root,false),lamps);
}

// The trumpet roofs carry tapering ribs, with arched recesses all the way
// around. A single tower can therefore serve the approach and the garden.
function spires(root,low){
  const b=new Inlay(low);
  // These little stones never come within arm's reach. The cut on
  // a window bead needs fewer facets than a hand-sized carriage lamp.
  const bead=new T.OctahedronGeometry(1,1);
  b.turn('stone',pearl,0,0,0,[[2.53,.64],[2.294,.94],[2.147,1.48],[2.07,7.68],[2.37,8.2],[2.52,8.52],[2.52,8.86],[2.21,9.13],[1.87,9.46],[1.87,11.57],[2.1,11.7],[2.14,12.14],[0,12.14]],32);
  for(const [y,r] of [...courses,[11.78,2.12]])
    b.turn('gilt',gold,0,y,0,[[r-.12,-.082],[r+.08,-.061],[r+.08,.061],[r-.12,.082]],low?32:48);
  for(let j=0;j<10;j++){
    const a=j*PI/5;
    const face=(r,y,x=0)=>V(r*sin(a)+x*cos(a),y,r*cos(a)-x*sin(a));
    for(const [r,h,w,high] of lanterns){
      const panel=(theta,depth,size)=>face(r+depth,h+size*high*sin(theta),size*w*cos(theta));
      // Only the exterior of an inlaid window can be seen.
      const sides=low?20:32;
      b.cloth('pane',j%3===2?teal:blue,(u,v)=>panel(u*TAU,.031+.09*(1-v*v),v),sides,3,true);
      b.cloth('gilt',gold,(u,v)=>panel(u*TAU,.068+.05*sin(PI*v),.94+.158*v),sides,2,true);
      b.piece(bead,'crystal',rose,face(r+.129,h),[0,a,0],V(w*.151,w*.211,.071));
      for(const k of [-1,1]){
        b.piece(bead,'crystal',champagne,face(r+.128,h+k*high*1.044),[0,a,0],V(w*.177,w*.416,.065));
      }
    }
    // The projecting ledge is supported in the spaces *between* lights.
    // Each corbel follows the shoulder of the tower and finishes under
    // the cornice. The original spindles grew through the lancet windows.
    const q=a+PI/10,s=sin(q),c=cos(q);
    const back=[[1.985,6.84],[2.098,7.012],[2.22,7.403],[2.31,7.588],
      [2.372,7.774],[2.482,7.98],[2.54,8.101],[2.54,8.16],[2.301,8.21]];
    b.cloth('stone',pearl,(u,v)=>{
      const [r,y]=back[Math.round(v*(back.length-1))];
      const t=PI*(u-.5),x=(.04+.162*v)*sin(t),d=r-(.223+.303*v)*(1-cos(t));
      return V(d*s+x*c,y,d*c-x*s);
    },low?4:8,back.length-1);
    b.strand('gilt',champagne,.025,back.map(([r,y])=>V(r*s,y,r*c)),11,5);
    // Set the jewels in the centre of each window bay. The end ones
    // clear the entire width of the pier, including their gold seats.
    b.bead('gilt',gold,...face(2.517,8.534).toArray(),.146,.207,.074,[0,a,0],10);
    b.gem(j%2?rose:teal,...face(2.582,8.534).toArray(),.106,.147,.048,[0,a,0]);
  }
  const roofs=[[2.49,12],[2.546,12.255],[2.147,12.5],[1.651,13.11],[1.17,13.96],[.741,14.97],[.379,16.14],[.146,17.86],[.013,18.56]];
  b.turn('slate',lake,0,0,0,roofs,64);
  for(let j=0;j<16;j++){
    const a=j*PI/8;
    b.strand('gilt',j%2?gold:champagne,.04,roofs.map(([r,h])=>V(r*sin(a),h,r*cos(a))),16,5);
    if(j%2===0)b.gem(champagne,2.48*sin(a),12.36,2.48*cos(a),.133,.48);
  }
  b.ring('gilt',gold,0,12.25,0,2.53,.098,[PI/2,0,0]);
  b.bead('gilt',gold,0,18.18,0,.284,.323,.284);
  b.rod('gilt',gold,V(0,18.26,0),V(0,20,0),.074,.034);
  b.cloth('silk',pink,(u,v)=>V(u*1.61,18.9+v*.83*(1-u*.65)+.134*sin(u*TAU),.18*sin(5*u)),12,2);
  bead.dispose();
  const parts=b.finish(root,false),sway=spireLight(parts);
  repeat(root,parts,towers);
  return sway;
}

function crest(b,z,y,r,front=1){
  b.rod('enamel',blue,V(0,y,z-front*.044),V(0,y,z+front*.172),r,r,40);
  const depth=z+front*.207;
  for(const size of [r*.23,r*.79,r*.91,r])
    b.ring('gilt',gold,0,y,depth,size,.039,null,null,36);
  for(let i=0;i<12;i++){
    const a=TAU*i/12;
    b.bead('enamel',i%2?0xee7293:0x4de5d1,-.519*r*sin(a),y+.519*r*cos(a),depth,.149*r,.28*r,.05,[0,0,a]);
    for(const k of sides)b.strand('gilt',champagne,.026,t=>{
      const theta=a+k*.286*sin(PI*t),d=r*(.224+.67*t);
      return V(-d*sin(theta),y+d*cos(theta),depth+.052*front);
    },9,4);
    b.gem(pearl,-.94*r*sin(a),y+.94*r*cos(a),depth+front*.06,.055*r,.083*r,.043,[0,0,a]);
  }
  b.gem(0xff8aa2,0,y,depth+.038*front,r*.23,r*.246,r*.178);
}
function threshold(b,z,sign){
  const dz=z+sign*postDepth,steps=archSteps(b.low);
  portico(b,z,sign);
  for(const side of sides)b.block('stone',pearl,side*4.59,5.62,z,3.58,11.24,2*wallHalf);
  // Arched cutout through the thickness of the stone wall.
  const meridian=u=>sin((2*u-1)*PI*.5);
  for(const k of sides)b.cloth('stone',pearl,(u,v)=>{
    const x=meridian(u);
    return V(doorWidth*x,T.MathUtils.lerp(archY(x),11.24,v),z+k*wallHalf);
  },steps,1);
  b.cloth('stone',pearl,(u,v)=>V(doorWidth*meridian(u),archY(meridian(u)),z+(2*v-1)*wallHalf),steps,1);
  crest(b,dz,9.34,1.374,sign);
  // Fine gold tracery and small botanical scenes on the interior reveals.
  const inZ=z-sign*.611;
  // Both inner tympana repeat the rose on the outdoor gable. The
  // tracery grows from the sill, along the reveals, up to the rose.
  crest(b,inZ,8.931,.893,-sign);
  for(const k of sides){
    for(const [r,w] of [[2.83,.061],[3.07,.043]]){
      b.rod('gilt',gold,V(k*r,.02,inZ),V(k*r,4.016,inZ),w);
      b.strand('gilt',gold,w,t=>V(k*r*cos(t*PI/2),archY(cos(t*PI/2))+(r-doorWidth)*sin(t*PI/2),inZ),steps/2,9);
    }
    const x=k*3.854,stemZ=inZ-sign*.058;
    b.block('pane',lake,x,2.952,inZ,.87,4.224,.067);
    for(const dx of [-.43,0,.43]){
      b.rod('gilt',gold,V(x+dx,.849,stemZ),V(x+dx,5.036,stemZ),dx?.04:.027);
    }
    for(let j=0;j<5;j++){
      const h=1.089+.79*j;
      for(const side of sides)b.bead('gilt',champagne,x+side*.147,h+.09,stemZ,.073,.236,.034,[0,0,-side*.746]);
      b.bead('gilt',gold,x,h+.367,stemZ,.112,.19,.044,null,12);
      b.gem(rose,x,h+.367,stemZ-sign*.04,.094,.16,.048);
    }
    // Fan-shaped head closes the little inset. All the gilding above
    // lies flat against the wall, with a bezel where two runs meet.
    b.rod('gilt',gold,V(x-.45,5.034,stemZ),V(x+.45,5.034,stemZ),.046);
    b.cloth('pane',lake,(u,v)=>V(x+.431*cos(PI*u),5.036+.633*sin(PI*u)*v,stemZ+sign*.025),28,1);
    b.strand('gilt',gold,.04,t=>V(x+.431*cos(PI*t),5.036+.633*sin(PI*t),stemZ),22,7);
    for(let j=1;j<6;j++){
      const a=j*PI/6;
      b.rod('gilt',gold,V(x,5.035,stemZ),V(x+.431*cos(a),5.036+.633*sin(a),stemZ),.016);
    }
    b.bead('gilt',gold,x,5.035,stemZ,.13,.119,.069,null,14);
    b.gem(0x78eeec,x,5.035,stemZ-sign*.061,.097,.084,.044);
    const relief=(u,h)=>V(k*u,h,inZ);
    const spine=t=>relief(.76+3.094*t,8.472-2.805*t+.287*sin(PI*t));
    for(const side of sides)b.strand('gilt',side>0?champagne:gold,.023,t=>{
      const p=spine(t);
      p.y+=side*.262*sin(t*PI)*sin(3*PI*t);return p;
    },40,5);
    for(let i=1;i<7;i++){
      const p=spine(i/7);
      b.bead('gilt',gold,...p.toArray(),.117,.119,.043,null,12);
      b.gem(i%2?teal:rose,p.x,p.y,inZ-sign*.046,.078,.087,.039);
    }
  }
  b.bead('gilt',gold,0,7.914,inZ,.163,.211,.094);
  b.gem(0x92e0e1,0,7.914,inZ-sign*.059,.106,.161,.075);
  for(const h of [10.92,11.35])b.block('gilt',gold,0,h,z,12.6,.148,1.54);
  b.block('stone',peach,0,11.18,z,12.6,.32,1.48);
  b.turn('slate',blue,0,11.41,z,[[3.7,0],[2.338,.46],[1.37,1.48],[.644,2.61],[.053,4.32]],48,V(1,1,.62));
  b.bead('gilt',gold,0,15.44,z,.218);
  for(const side of sides){
    const x=4.083*side;
    // Mount the flagstaff on projecting brackets with acorn finials.
    for(const k of sides){
      b.rod('gilt',gold,V(x+k*.679,7.581,z+sign*.52),V(x+k*.679,7.581,dz+sign*.356),.052);
      b.bead('gilt',champagne,x+k*.679,7.581,dz+sign*.34,.083);
      b.bead('gilt',gold,x+k*.807,7.581,dz+sign*.34,.092);
    }
    // Long pennants with split tails around an enamel lozenge.
    b.rod('gilt',gold,V(x-.802,7.581,dz+sign*.34),V(x+.802,7.581,dz+sign*.34),.058);
    b.cloth('silk',u=>u<.072||u>.928?gold:pink,(u,v)=>V(x+(u-.5)*1.15,7.581-(1-v)*(2.768+.416*abs(2*u-1)),dz+sign*(.34+(.04+.043*cos(u*TAU*2))*(1-v))),32,6);
    b.gem(champagne,x,5.797,dz+sign*.44,.405,.886,.086);
    b.gem(teal,x,5.797,dz+sign*.54,.26,.563,.061);
  }
}

function palaceHall(outer,root,low,guardians){
  const b=new Inlay(low);
  threshold(b,gateZ,1);threshold(b,exitZ,-1);
  hallFittings(root,b,low);
  towerFootings(b,towers);
  if(guardians){
    for(const [z,k] of [[gateZ,1],[exitZ,-1]]){
      for(const side of sides)b.bead('enamel',lake,side*2.986,9.267,z+k*wallHalf,1.33,1.475,.052,null,32);
      gallery(b,z+k*postDepth,k);
    }
  }
  embroidery(b.finish(outer,false));
  const stars=[];
  for(let i=0;i<290;i++){
    const a=PI*((i*7.198)%1);
    stars.push(4.965*cos(a),4.93+5.44*sin(a),-18.64-(i*3.43)%16.8);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(stars,3));
  root.add(new T.Points(g,new T.PointsMaterial({map:halo([[0,1],[.22,.76],[.6,.21],[1,0]]),
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xfffac5,size:.183})));
  return doorsAt(outer,low,gateZ);
}

function garden(root,assets,low,floorMap){
  const cap=add(root,new T.CylinderGeometry(15.03,14.33,.63,72),new T.MeshStandardMaterial({map:assets.grass,color:0x97d77b}));
  cap.position.set(0,-.33,fountainZ);
  const deck=new T.MeshStandardMaterial({map:floorMap.clone(),roughness:.38});
  deck.userData.pavement=true;deck.map.repeat.set(6,6);
  const round=add(root,new T.RingGeometry(2.24,4.982,64),deck);round.rotation.x=-PI/2;round.position.set(0,.005,fountainZ);
  const plots=[],lilacs=[],b=new Inlay(low),rnd=dice(37);
  branchWalks(root,b,deck);
  b.turn('stone',peach,0,-.43,fountainZ,[[.12,-12],[4.2,-8],[10.1,-5.91],[14.55,-1.31],[14.87,0],[0,.02]],52);
  b.ring('gilt',gold,0,-.412,fountainZ,14.96,.147,[PI/2,0,0],null,72);
  const tiles=[];
  for(const [i,[x,z,yaw]] of arches.entries()){
    const d=hypot(x,z-fountainZ);
    const theta=Math.atan2(x,-(z-fountainZ));
    for(let j=0;j<10;j++){
      const r=4.818+(d-4.86)*j/9;
      tiles.push([sin(theta)*r,.002+(j%2)*.002,fountainZ-cos(theta)*r,[2.621,.024,.642],-theta,j%2?0xffe4db:0xf5e9de]);
    }
    for(const k of sides){
      const a=V(4.72*sin(theta)+k*1.363*cos(theta),.016,fountainZ-4.72*cos(theta)+k*1.363*sin(theta));
      const end=V(x+k*1.363*cos(theta),.016,z+k*1.363*sin(theta));
      b.rod('gilt',gold,a,end,.036);
      for(let j=0;j<6;j++)lilacs.push([...a.clone().lerp(end,j/6).add(V(k*.395*cos(theta),0,k*.395*sin(theta))).toArray(),.83+rnd()*.48,rnd(0,TAU)]);
    }
  }
  batch(root,new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.45}),tiles);
  for(const r of [4.88,4.57,3.06])b.ring('gilt',gold,0,.011,fountainZ,r,.035,[PI/2,0,0],V(1,1,.36),66);
  b.finish(root,false);
  // A flowered island, with three open sightlines to the travel arches.
  for(let i=0;i<(low?467:864);i++){
    const a=rnd(0,TAU),r=rnd(5.11,14.33),x=sin(a)*r,z=fountainZ+cos(a)*r;
    if(z>fountainZ&&abs(x)<3.27||z<fountainZ&&(abs(x)<1.61||abs(abs(x)*.406+(z-fountainZ)*.914)<1.64))continue;
    plots.push([x,-.026,z,rnd(.14,.634)]);
    if(i%23===1&&r>7)lilacs.push([x,0,z,rnd(.82,1.38),a]);
  }
  const inBed=([x,,z,h])=>!onGardenWalk(x,z,h*.68)&&!assets.ponyLane?.(x,z,h);
  const turf=wildflowers(root,plots.filter(inBed),low),beds=roses(root,lilacs.filter(inBed),low);
  // Taller branches face the footpaths. Keep the original seed sequence
  // for the flower beds and glimmers beside the arches.
  const breeze=trees(root,assets.tree,hedges.map(([x,z,h,facing])=>{
    const yaw=rnd(0,TAU);
    return [x,-.096,z,h,facing??yaw];
  }),low);
  const portals=[],glimmers=[];
  for(const [index,[x,z,yaw]] of arches.entries()){
    const arch=group(root,x,0,z);
    arch.rotation.y=yaw;
    if(assets.gate){
      const gate=assets.gate.clone();gate.scale.setScalar(5.1);arch.add(gate);
    }
    // Color and image correspond to the first stop of the route.
    const p=add(arch,new T.PlaneGeometry(3.364,3.71),new T.MeshBasicMaterial({
      map:assets.views?.[index]||assets.sky,side:T.DoubleSide,toneMapped:false
    }));
    p.position.set(0,1.838,-.034);
    p.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 v=vMapUv;
        if(length(vec2(v.x-.5,max(0.,v.y-.59)*1.09))>.496)discard;
        vec3 view=texture2D(map,vec2(.5+.36*(v.x-.5),v.y*.82+.11)).rgb;
        diffuseColor.rgb=mix(view,vec3(.97,.84,.93),.15+.49*smoothstep(.28,.5,abs(v.x-.5)));
      `);
    };
    p.material.customProgramCacheKey=()=>'archway';
    const tag=texture(640,124,(c,w,h)=>{
      c.fillStyle='#302040';c.beginPath();c.roundRect(4,4,w-8,h-8,54);c.fill();
      c.lineWidth=6;c.strokeStyle='#ffdb86';c.stroke();
      c.fillStyle=tours[index].color;c.textAlign='center';c.textBaseline='middle';
      c.font='bold 53px Georgia, serif';c.fillText(tours[index].name,320,64,547);
    });
    const plaque=add(arch,new T.PlaneGeometry(3.613,.704),new T.MeshBasicMaterial({map:tag,transparent:true,alphaTest:.5,toneMapped:false}));
    plaque.position.set(0,3.55,.31);plaque.userData.route=index;
    p.userData.route=index;
    portals.push(p,plaque);
    for(let j=0;j<45;j++)glimmers.push([x+rnd(-1.56,1.56),rnd(0,3.989),z+.26+rnd(-1,1)]);
  }
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(glimmers.length*3),3);g.setAttribute('position',pos);
  const sparkle=new T.Points(g,new T.PointsMaterial({color:0xffed9e,size:.142,transparent:true,
    map:halo([[0,1],[.32,.91],[1,0]]),depthWrite:false,blending:T.AdditiveBlending}));
  sparkle.frustumCulled=false;root.add(sparkle);
  const flutter=butterflies(root,6,V(0,1.264,-46.02),2.52),petals=driftingPetals(root,low?113:225,12,V(0,0,-50));
  const spray=fountain(root,low,assets.prizes||[],assets.sky);
  return {targets:[...portals,...spray.targets],update(t,wish,eye,camera){
    flutter(t);petals(t);spray.update(t,wish);breeze(t,eye,camera);beds(t,eye,camera);turf(t);
    glimmers.forEach(([x,y,z],i)=>pos.setXYZ(i,x+.14*sin(t+i),(.33*t+y)%3.97,z));
    pos.needsUpdate=true;
  }};
}

// Above the trees the palace is visible from the far side of the estate.
// Give its silhouette a longer atmospheric falloff than the parterres below
// while retaining the same haze for everything in the first forty metres.
function skyline(root){
  const seen=new Set();
  root.traverse(o=>{
    const m=o.material;
    if(!m?.isMeshStandardMaterial||seen.has(m))return;
    seen.add(m);
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-skyline';
    m.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.vertexShader=shader.vertexShader.replace('#include <fog_vertex>',`
        #include <fog_vertex>
        #ifdef USE_FOG
          float air=max(0.,vFogDepth-41.);
          vFogDepth=min(41.,vFogDepth)+air/(1.+.017*air);
        #endif
      `);
    };
  });
}

export function palace(parent,assets,low){
  const dock=group(parent),hall=group(parent),court=group(parent),turrets=group(parent);
  const floorMap=paving(parent,low,assets.loom);
  bridge(dock,low);gateGarden(dock,low);
  const pennons=spires(turrets,low);
  const interior=group(hall);
  const guardian=stonePair(hall,assets.guardians);
  const doors=palaceHall(hall,interior,low,assets.guardians),ring=bells(interior);
  const stainedGlass=arcades(interior,low),lilies=bellLilies(interior,low);
  const gardens=garden(court,assets,low,floorMap);
  const estate=estateGardens(parent,assets,low);
  const {stems,blossoms}=apronBeds(dock,low);
  const beds=roses(dock,blossoms,low);
  const sway=trees(dock,assets.tree,stems,low);
  const petals=driftingPetals(dock,98,9,V(0,0,-10));
  const glow=candlelight(parent);
  const cliffs=group(parent);
  const island=assets.cliff?terraces(cliffs,assets):null;
  skyline(hall);skyline(turrets);skyline(cliffs);
  if(assets.stone)courtLight(parent,assets.stone,stainedGlass);
  const trim=sightlines(parent);
  function update(t,open,wish,local,camera,moment,bellAge=-1){
    trim(camera,local);pennons(t);guardian?.(local);
    island?.(t,local);
    const high=local.y>75,distance=hypot(local.x,local.z+40,high?local.y:0);
    if(open>.015)estate.update(t,local,camera,moment);else estate.root.visible=false;
    dock.visible=!high&&local.z> -38;
    // Through open doors the fountain is visible all the way across the bridge.
    court.visible=open>.015&&distance<110;
    // The tower crowns remain above the skyline throughout the approach.
    // The closed facade hides the arcade and chandeliers from the bridge.
    interior.visible=open>.001||local.z< -16||abs(local.x)>6;
    turrets.visible=hall.visible=distance<144||local.y>3.2;
    if(distance>111)interior.visible=false;
    if(dock.visible){petals(t);sway(t,local,camera);beds(t,local,camera)}
    if(hall.visible&&interior.visible){
      const answer=s(bellAge,0,.76)*(1-s(bellAge,2.68,4.8));
      ring(t,local.z> -36?Math.max(wish,answer):0,bellAge);
      lilies(t,bellAge,hypot(local.x,local.z+27,local.y)<37);
    }
    glow(t,wish);
    if(court.visible)gardens.update(t,wish,local,camera);
    doors.forEach((o,j)=>o.rotation.y=-sides[j]*open*swing);
  }
  return {update,targets:gardens.targets,features:estate.targets,activities:estate.activities,postHit:estate.postHit,doors};
}
