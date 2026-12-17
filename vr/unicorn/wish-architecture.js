// Arch, barrel, sill and column dimensions in palace metres. The gold
// fittings and the stone behind them share the same profiles and centres.
import * as T from 'three';
import {V,TAU,texture} from '../cretaceous/field.js';
import {Inlay,repeat,pendant,pearl,rose,teal,gold,champagne} from './ornaments.js?v=opal5';
import {bays,ribs,centre,pier,plinthPlan,sill,lightSpring,lightRise,aperture,rx,ry,spring} from './wish-plan.js?v=rose62';

const {cos,sin,PI,sqrt}=Math;
const sides=[-1,1],ring=[PI/2,0,0],azure=0x197c9e,ink=0x243866,honey=0xbe6a25;
const arch=(t,d,z)=>V((rx-d)*cos(PI*t),spring+(ry-d)*sin(PI*t),z);

// The gilt tesserae and starlight are painted once across a complete
// four-metre bay. The join between repeats sits inside the marble rib.
function starChart(low){
  const map=texture(low?1536:3072,low?384:768,(c,w,h)=>{
    c.scale(w/3072,h/768);
    const dusk=c.createLinearGradient(0,0,3072,0);
    ['#539cc1','#40588e','#2a3778','#232765','#283979','#435b91','#539cc1'].forEach((col,i)=>dusk.addColorStop(i/6,col));
    c.fillStyle=dusk;c.fillRect(0,0,3072,768);
    let state=18383;
    const random=()=>(state=state*16807%2147483647)/2147483647;
    for(let i=0;i<96;i++){
      const x=random()*3072,y=random()*768,r=90+random()*360;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,i%2?'#c280ff2e':'#45d3f523');g.addColorStop(1,'#5664ff00');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    const star=(x,y,r,color)=>{
      c.beginPath();
      for(let j=0;j<16;j++){
        const a=j*PI/8,l=r*(j%2?.24:j%4?.49:1);
        c.lineTo(x+l*cos(a),y+l*sin(a));
      }
      c.closePath();c.fillStyle=color;c.fill();
    };
    for(let i=0;i<950;i++)star(random()*3072,random()*768,1.8+random()**3*7.8,i%2?'#fff1b9cc':'#b9f9ffba');
    const goldLeaf=(p,width)=>{
      c.lineWidth=width+3;c.strokeStyle='#18205599';c.stroke(p);
      c.lineWidth=width;c.strokeStyle='#d39953';c.stroke(p);
      c.lineWidth=width*.43;c.strokeStyle='#fff4b3';c.stroke(p);
    };
    const lancet=new Path2D('M0 -318 C-17 -262 -133 -264 -133 -137 C-133 -70 -62 -57 -39 -6 C-59 -49 -105 -104 -82 -156 C-56 -216 -20 -222 0 -318Z');
    const vine=new Path2D('M-134 -311 C-60 -318 -25 -225 -98 -239 C-135 -247 -134 -283 -113 -283 C-96 -283 -97 -263 -111 -265');
    const glow=new Path2D('M0 -191 Q-14 -72 -56 -58 Q-6 -58 0 -14 Q6 -58 56 -58 Q14 -72 0 -191Z');
    for(let i=0;i<10;i++){
      c.save();c.translate((i+.5)*307.2,384);
      for(const a of sides)for(const b of sides){
        c.save();c.scale(a,b);c.fillStyle=i%2?'#a882cf52':'#55dac24c';
        c.fill(lancet);goldLeaf(lancet,2.6);goldLeaf(vine,2.8);
        c.fillStyle='#86b5e143';c.fill(glow);goldLeaf(glow,2);
        star(-49,-238,6,'#ffe0a5');star(-123,-85,8,'#ffe0a5');
        for(let j=0;j<8;j++)star(-143,-36-34*j,j%2?3.4:5.5,'#ffeeb5');
        c.restore();
      }
      const halo=c.createRadialGradient(0,0,4,0,0,100);
      halo.addColorStop(0,'#ffefdedd');halo.addColorStop(.27,'#ffd7af4e');halo.addColorStop(1,'#ffc1b700');
      c.fillStyle=halo;c.fillRect(-100,-100,200,200);
      for(const r of [45,54]){
        const circ=new Path2D();circ.arc(0,0,r,0,TAU);goldLeaf(circ,2.4);
      }
      star(0,0,69,'#ffd369');star(0,0,46,'#fffced');star(0,0,18,'#77e6ff');
      c.restore();
    }
    for(const y of [48,57,711,720]){c.fillStyle='#f8c477';c.fillRect(0,y,3072,3)}
    // A band of shallow shadow grounds the curved ribs and their gilding.
    const band=c.createLinearGradient(0,0,0,768);
    for(const [v,col] of [[0,'#170d39cc'],[.12,'#170d3900'],[.88,'#170d3900'],[1,'#170d39cc']])band.addColorStop(v,col);
    c.fillStyle=band;c.fillRect(0,0,3072,768);
  });
  map.wrapT=T.RepeatWrapping;map.anisotropy=8;
  return map;
}

function vault(parent,b,low){
  const n=low?64:100;
  const g=new T.PlaneGeometry(1,1,n,1),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i);
    const point=arch(u,0,-18-18*v);
    p.setXYZ(i,point.x,point.y,point.z);uv.setY(i,(v*18-1)/4);
  }
  g.computeVertexNormals();
  const map=starChart(low),mat=new T.MeshStandardMaterial({map,emissive:0xffedd9,emissiveMap:map,emissiveIntensity:.27,
    roughness:.48,metalness:.13,side:T.DoubleSide});
  const sky=new T.Mesh(g,mat);sky.name='The star atlas';parent.add(sky);
  // Keep the daylight roof outside the inlaid soffit. Both touch the
  // end walls, the crown tower footing and the full length of both eaves.
  b.cloth('stone',0x67a8cd,(u,v)=>arch(u,-.068,-18-18*v),n,1);
  for(let j=1;j<10;j++){
    const u=j/10;
    b.rod('gilt',j%2?champagne:gold,arch(u,.017,-18.45),arch(u,.017,-35.55),.039,.039,8);
  }
  for(const k of sides){
    // A proper cornice closes the gap over the arched panes. The inside
    // edges of the top and bottom mouldings cover the slip joints.
    for(const [mat,color,x,y,w,h] of [
      ['stone',pearl,5.115,5.14,.48,.44],['enamel',azure,4.875,5.163,.048,.207],
      ['gilt',gold,4.924,5.049,.237,.052],['gilt',gold,4.907,5.275,.213,.043],
      ['gilt',champagne,4.898,5.163,.12,.012]
    ])b.block(mat,color,k*x,y,-27,w,h,17.06);
  }
  const rib=new Inlay(low);
  const m=low?32:54;
  rib.strand('stone',pearl,.191,t=>arch(t,.154,0),m,low?8:12);
  for(const k of sides)rib.strand('gilt',gold,.029,t=>arch(t,.271,.144*k),m,6);
  rib.strand('enamel',azure,.091,t=>arch(t,.278,0),m,8);
  for(let j=1;j<10;j++){
    const pt=arch(j/10,.359,0);
    // A radial setting backs every stone, even the almost horizontal ones.
    const a=PI*j/10-PI/2;
    rib.bead('gilt',champagne,...pt.toArray(),.175,.071,.129,[0,0,a],10);
    const seat=arch(j/10,.409,0);
    rib.gem(j%2?teal:rose,...seat.toArray(),.119,.088,.094,[0,0,a]);
  }
  repeat(parent,rib.finish(parent,false),ribs.map(z=>[0,0,z]));
}

// The lower wall and column bases are one continuous sweep. Each profile
// starts at the exact height and depth where the previous material ends.
function plinth(parent,low){
  const b=new Inlay(low),{at,length,stops,first,run}=plinthPlan(low);
  function point(t,y,d){const {x,z}=at(t,d);return V(x,y,z)}
  let join=[-.055,.173];
  const band=(mat,color,...profile)=>{
    profile.unshift(join);
    b.cloth(mat,color,(u,v)=>point(stops[Math.round(u*(stops.length-1))],
      ...profile[Math.round(v*(profile.length-1))]),stops.length-1,profile.length-1);
    join=profile.at(-1);
  };
  band('gilt',honey,[.022,.173],[.036,.191],[.048,.191],[.061,.176]);
  band('stone',0xffe0d7,[.084,.173],[.115,.165],[.135,.149],[.147,.113],[.189,.094]);
  band('gilt',gold,[.198,.097],[.209,.115],[.222,.118],[.239,.106],[.243,.079]);
  band('enamel',0x176c93,[.263,.07],[.569,.07],[.589,.079]);
  band('gilt',champagne,[.594,.101],[.61,.111],[.627,.103],[.641,.079]);
  band('stone',pearl,[.668,.082],[.689,.107],[.703,.152],[.726,.18],[.743,.192]);
  band('gilt',gold,[.754,.215],[.774,.222],[.794,.214],[.805,.204]);
  band('stone',pearl,[.837,.208],[.85,.204],[.86,.19],[sill,.178]);
  band('stone',pearl,[sill,-.214],[.83,-.24]);
  band('stone',0xefcbad,[.792,-.24],[.759,-.208],[-.055,-.208]);
  // One jewel on every column centreline. The crossing repeat is measured
  // along the rail, so that a corner gets the same spacing as a flat.
  function braid(start,end,count,phase){
    const pitch=(end-start)/count;
    for(const k of sides)b.strand('gilt',gold,.012,t=>{
      const a=(t*count+.5)*PI;
      return point(start+(end-start)*t,.416+k*.101*sin(a),.081+.006*k*cos(a));
    },count*(low?7:11),low?4:6);
    for(let i=0;i<count;i++){
      const t=start+pitch*i,{nx,nz}=at(t),rot=[0,Math.atan2(-nz,nx),0];
      const p=d=>point(t,.416,d).toArray();
    b.bead('gilt',champagne,...p(.086),.035,.086,.079,rot,low?9:14);
      b.gem((i+phase)%2?rose:0x6bede5,...p(.109),.036,.065,.054,rot);
    }
  }
  braid(0,first,4,0);braid(first,length-first,40,0);braid(length-first,length,4,0);
  for(const k of sides){
    // A fluted stop encloses the cut ends of the mouldings at each door.
    const z=8.32*k;
    b.turn('stone',pearl,3.035,0,z,[[.186,-.042],[.186,.092],[.165,.18],[.151,.632],[.185,.765],[.178,sill],[0,sill]],18);
    for(const h of [.052,.194,.638,.797,.847])b.ring('gilt',gold,3.035,h,z,h<.13||h>.7?.182:.157,.019,ring,null,16);
    b.bead('gilt',gold,3.035,.416,k*8.165,.078,.133,.031,null,10);
    b.gem(teal,3.035,.416,k*8.142,.055,.092,.033);
  }
  repeat(parent,b.finish(parent,false),[[0,0,centre],[0,0,centre,PI]]);
}

function columns(parent,low){
  const q=new Inlay(low),n=low?28:48;
  const lathe=(kind,color,points)=>q.turn(kind,color,0,0,0,points,n);
  lathe('stone',pearl,[[.396,.84],[.396,.898],[.387,.915],[.322,.949],
    [.298,.983],[.282,1.04],[.267,1.12],[.253,2.68],[.252,3.04],[.248,3.75],[.255,4.101],
    [.307,4.207],[.36,4.279],[.391,4.346],[.438,4.54],[.512,4.748],[.552,4.814],[.581,4.984],[.58,5.071],[0,5.071]]);
  lathe('enamel',ink,[[.361,4.276],[.402,4.357],[.463,4.61],[.526,4.755]]);
  lathe('gilt',gold,[[.251,2.953],[.265,2.976],[.315,3.012],[.322,3.046],[.294,3.087],[.252,3.118]]);
  for(const [height,r,w] of [[.874,.395,.016],[.917,.38,.021],[.983,.302,.02],[1.037,.283,.028],
    [1.098,.274,.011],[2.974,.268,.014],[3.043,.322,.01],[3.101,.278,.014],[4.086,.257,.015],
    [4.166,.289,.031],[4.294,.376,.027],[4.742,.532,.039],[4.818,.549,.022],[5.017,.585,.028]]){
    q.ring('gilt',w>.019?gold:champagne,0,height,0,r,w,ring,null,n);
  }
  for(let j=0;j<12;j++){
    const a=j*PI/6,axis=(r,y,d=0)=>V(r*sin(a)+d*cos(a),y,r*cos(a)-d*sin(a));
    const vine=(u,v)=>{
      const edge=2*u-1,bulge=sin(v*PI)**.77;
      return axis(.381+.153*v+.049*bulge*(1-edge*edge),4.297+.449*v,
        edge*bulge*(.085+.039*v));
    };
    const base=new T.Color(j%2?0xca476d:0x017385),tip=new T.Color(j%2?0xffced6:0x9cffe2);
    const glaze=(u,v)=>base.clone().lerp(tip,.48*v+.42*sin(u*PI));
    q.cloth('enamel',glaze,vine,low?4:8,low?7:12);
    for(const u of (low?[.5]:[0,.5,1]))q.strand('gilt',champagne,u===.5?.007:.009,t=>vine(u,t),10,5);
    q.rod('gilt',champagne,axis(.273,1.084),axis(.258,2.986),.012,.011,6);
    q.rod('gilt',champagne,axis(.258,3.084),axis(.257,4.102),.011,.009,6);
  }
  repeat(parent,q.finish(parent,false),ribs.flatMap(z=>sides.map(k=>[pier*k,0,z])));
}

// A single bay faces -X. Reflect the whole assembly by turning it around
// the vertical axis, including the reveals, moulding and glass settings.
function lights(parent,low){
  const b=new Inlay(low),n=low?30:54;
  // The inside and outside cheeks of the spandrel meet the same rebated
  // arched reveal. Run every bead right down the jamb, never cut a tube
  // off at the spring line. The column collars are the imposts.
  const profile=[[1.728,.189],[1.662,.109],[1.625,.063],[1.625,.028],
    [1.678,-.051],[1.717,-.078],[1.745,-.137],[1.784,-.149],[1.838,-.147],
    [1.874,-.129],[1.908,-.09],[1.945,-.085],[2,-.085]];
  const ellipse=(r,x)=>t=>V(x,lightSpring+r*lightRise*sin(t*PI),r*cos(t*PI));
  const reveal=(u,v)=>{
    const [r,x]=profile[Math.round(v*(profile.length-1))];
    return ellipse(r,x)(u);
  };
  b.cloth('stone',pearl,reveal,n,profile.length-1);
  for(const [u,k] of [[0,1],[1,-1]]){
    b.cloth('stone',pearl,(h,v)=>{
      const p=reveal(u,v);p.y=T.MathUtils.lerp(sill,p.y,h);return p;
    },1,profile.length-1);
    b.cloth('stone',pearl,(h,v)=>V(.189,T.MathUtils.lerp(sill,lightSpring,h),k*(1.728+.272*v)),1,1);
  }
  for(const [x,r] of [[-.085,2],[.189,1.728]]){
    b.cloth('stone',pearl,(u,v)=>{
      const p=ellipse(r,x)(u);
      p.y=T.MathUtils.lerp(p.y,5.078,v);return p;
    },n,1);
  }
  for(const k of sides)b.block('stone',pearl,.06,2.97,k*1.864,.23,4.247,.272);
  for(const [r,x,w,tint] of [[1.626,.025,.032,gold],[1.709,-.084,.022,champagne],
    [1.787,-.145,.024,gold],[1.895,-.106,.016,champagne]]){
    const curve=ellipse(r,x);
    b.strand('gilt',tint,w,curve,n,low?6:9);
    for(const t of [0,1]){
      const edge=curve(t);
      b.rod('gilt',tint,V(x,sill-.008,edge.z),edge,w,w,low?6:10);
      b.bead('gilt',tint,...edge.toArray(),w*1.22,w*1.44,w*1.22,null,8);
    }
  }
  for(const k of sides){
    const h=aperture(.81,1.626);
    b.rod('gilt',gold,V(.033,sill-.019,.81*k),V(.033,h,.81*k),.045,.045,low?8:12);
    for(const y of [.934,2.06,h-.096]){
      b.turn('gilt',champagne,.033,y,.81*k,[[.042,-.072],[.069,-.045],[.058,-.016],
        [.064,.017],[.061,.034],[.043,.073]],12);
    }
    b.bead('gilt',gold,.034,h,.81*k,.06,.049,.05,null,10);
  }
  // The tracery sits directly in the glass rebate. A tapered socket
  // carries the enamel keystone at the crown.
  const y=3.787,x=.048;
  b.ring('gilt',gold,x,y,0,.667,.039,[0,PI/2,0],null,low?32:56);
  b.ring('gilt',champagne,x,y,0,.336,.032,[0,PI/2,0],V(.85,1.23,1),36);
  b.bead('gilt',gold,x,y,0,.092,.418,.293,null,18);
  b.gem(0xf66d9a,x-.055,y,0,.16,.397,.264);
  for(let i=0;i<12;i++){
    const a=i*PI/6,u=cos(a),v=sin(a);
    const radius=.336/Math.hypot(u/.85,v/1.23);
    const spoke=r=>V(x,y+v*r,u*r);
    const end=i===3?aperture(0,1.626)-y:i===0||i===6?.81:.667;
    b.rod('gilt',champagne,spoke(radius),spoke(end),i%3?.016:.023);
    b.bead('gilt',gold,...spoke(.667).toArray(),.068,.064,.064,null,9);
    b.bead('enamel',i%2?0xffdbc8:0x77eff0,x-.046,y+.667*v,.667*u,.041,.047,.047,null,9);
  }
  const crown=aperture(0,1.79);
  b.bead('gilt',gold,-.137,crown,0,.089,.196,.119,null,16);
  b.gem(teal,-.193,crown,0,.072,.149,.085);
  repeat(parent,b.finish(parent,false),bays.flatMap(z=>sides.map(k=>[4.974*k,0,z,k===1?0:PI])));
}


function chandelier(parent,low){
  const b=new Inlay(low),n=low?24:36;
  // Origin 4.87, underside of the central rib 10.28.
  b.rod('gilt',gold,V(0,1.72,0),V(0,5.403,0),.044,.039,10);
  b.turn('gilt',gold,0,0,0,[[.04,4.933],[.092,4.98],[.107,5.094],[.224,5.222],[.366,5.294],[.37,5.342],[.153,5.39],[.121,5.456]],n);
  b.ring('gilt',champagne,0,5.289,0,.345,.024,ring,null,n);
  for(const h of [2.13,3.514,4.875]){
    b.turn('gilt',champagne,0,h,0,[[.042,-.179],[.101,-.158],[.082,-.117],[.072,.116],[.105,.144],[.076,.174],[.04,.194]],n);
    b.gem(0x43c2d7,0,h,0,.126,.142);
  }
  b.turn('gilt',gold,0,0,0,[[0,0],[.205,.222],[.225,.286],[.19,.42],[.38,.551],[.722,.625],
    [.768,.7],[.764,.764],[.442,.83],[.234,.94],[.19,1.33],[.42,1.438],[.152,1.61],[.077,1.78],[0,2.19]],n);
  b.turn('enamel',azure,0,0,0,[[.22,.399],[.397,.528],[.707,.595],[.763,.674],[.745,.7]],n);
  for(const [y,r,w] of [[.287,.223,.032],[.656,.749,.033],[.735,.765,.029],[.958,.24,.044],[1.428,.402,.037]]){
    b.ring('gilt',champagne,0,y,0,r,w,ring,null,n);
  }
  b.ring('gilt',gold,0,.873,0,1.485,.066,ring,null,low?48:72);
  b.ring('gilt',champagne,0,.793,0,1.477,.027,ring,null,low?48:72);
  for(let i=0;i<12;i++){
    const a=i*TAU/12,x=1.485*sin(a),z=1.485*cos(a);
    // A twelve-petal chased star follows the actual taper of the bowl.
    for(const sign of sides)b.strand('gilt',champagne,.014,t=>{
      const angle=a+sign*.205*sin(t*PI);
      const radius=.357+.378*t;
      const h=radius<.397?.528+(radius-.397)*.728:radius<.707?.528+(radius-.397)*.216:.595+(radius-.707)*1.411;
      return V(radius*sin(angle),h-.007,radius*cos(angle));
    },14,5);
    b.bead('gilt',champagne,.55*sin(a),.553,.55*cos(a),.058,.034,.106,[0,a,0],10);
    b.gem(i%2?rose:0x6bdfe6,.55*sin(a),.538,.55*cos(a),.043,.032,.079,[0,a,0]);
    b.strand('gilt',champagne,.032,t=>V(x*t,2.08-1.224*t-.42*sin(t*PI),z*t),13,6);
    b.strand('gilt',gold,.021,t=>V(x*(.475+.525*t),.73-.193*sin(PI*t)+.129*t,z*(.475+.525*t)),10,5);
    b.strand('gilt',champagne,.014,t=>{
      const p=a+TAU*t/12;
      return V(1.485*sin(p),.872-.238*sin(PI*t),1.485*cos(p));
    },11,4);
    const t=a+PI/12;
    b.bead('nacre',0xffe9c7,1.485*sin(t),.625,1.485*cos(t),.037,.063,.037,null,8);
    pendant(b,x,.845,z,.226,i%2?teal:rose);
    b.turn('gilt',gold,x,0,z,[[.059,.83],[.101,.926],[.146,.982],[.15,1.014],[.091,1.059],[.068,1.184],[.124,1.259],[.135,1.303],[.082,1.35],[0,1.36]],low?10:16);
    b.bead('light',pearl,x,1.466,z,.089,.23,.089,null,12);
  }
  pendant(b,0,.11,0,.49,rose);
  repeat(parent,b.finish(parent,false),[[0,4.87,-23],[0,4.87,-31]]);
}

export function hallFittings(root,outer,low){
  vault(root,outer,low);
  plinth(root,low);
  columns(root,low);
  lights(root,low);
  chandelier(root,low);
}

export function towerFootings(b,poses){
  // Only the six outer towers rest on the terrace. The old full-height
  // skirt under the crown tower protruded 3.46 m through the vaulted hall.
  for(const [x,y,z,,k] of poses.slice(0,-1))
    b.turn('stone',pearl,x,y,z,[[2.53,-2],[2.53,.64]],32,V(k,k,k));
  const [x,y,z,,k]=poses.at(-1),r=k*2.53;
  const roof=u=>spring+(ry+.068)*sqrt(1-(r*sin(TAU*u)/(rx+.068))**2);
  b.cloth('stone',pearl,(u,v)=>V(x+r*sin(TAU*u),T.MathUtils.lerp(roof(u)-.027,y+.64*k,v),z+r*cos(TAU*u)),64,1,true);
  b.ring('gilt',gold,x,y+.64*k,z,r,.08,ring,null,64);
}
