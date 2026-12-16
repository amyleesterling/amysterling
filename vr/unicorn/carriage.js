import * as T from 'three';
import {V,TAU,shadow,group} from '../cretaceous/field.js';
import {Inlay,bloom,pendant,gold,champagne,pearl,teal,plum,rose,lake} from './ornaments.js?v=opal5';
import {flightFeathers} from './plumage.js?v=opal5';
import {stride} from './gait.js?v=castle1';

const {PI,cos,sin,abs}=Math;
const {lerp,smoothstep:s}=T.MathUtils;
const raspberry=0xc63869, marine=0x095275, shell=0xffd9d4;
const sides=[-1,1];

// The carriage faces -Z. The front is open above the dashboard and the
// right door has a real gap all the way from the floor to the pelmet.
function coachwork(body,low){
  const b=new Inlay(low);
  b.block('enamel',marine,0,.67,0,1.94,.18,2.59);
  b.block('gilt',gold,0,.777,0,2,.072,2.68);
  b.block('silk',plum,0,.816,0,1.94,.024,2.61);
  // Curved undercarriage, leaf springs and wheel guards.
  for(const side of sides){
    const x=side*.92;
    b.strand('gilt',gold,.082,[V(x,.61,-1.66),V(x,.46,-1.25),V(x,.51,0),V(x,.46,1.25),V(x,.63,1.66)]);
    for(const sign of sides){
      const z=sign*1.08;
      b.rod('gilt',gold,V(0,.522,z),V(1.23*side,.522,z),.057);
      b.strand('gilt',gold,.06,[V(x,.78,.3*sign),V(x*1.07,.49,.7*sign),V(x*1.13,.49,z),V(x,.81,sign*1.51)]);
      for(const [d,r,mat,color] of [[0,.072,'enamel',pearl],[.065,.022,'gilt',gold],[-.065,.022,'gilt',gold]]){
        b.strand(mat,color,r,t=>V(1.08*side,.52+(.68+d)*sin(.45+t*2.24),z+(.66+d)*cos(.45+t*2.24)),23);
      }
    }
    // Open carriage sides with a swept shell panel either side of the entry.
    for(const k of sides){
      function sideWall(u,v){
        const breadth=1-v*.06+.102*sin(PI*v);
        return V(side*breadth,.747+v*(.59+.11*cos(PI*2*u)+.08*u),k*(.42+u*.91));
      }
      b.cloth('enamel',pearl,sideWall,16,6);
      for(const v of [.03,.14,.93,1])
        b.strand('gilt',v===1?gold:champagne,v===1?.04:.018,t=>sideWall(t,v),16);
      // Gold and opal cartouches, curling vines and cabochons.
      const z=.876*k;
      b.bead('enamel',lake,side*1.066,1.083,z,.039,.205,.28);
      b.ring('gilt',gold,side*1.105,1.085,z,.196,.018,[0,PI/2,0],V(1.41,1,1));
      for(const m of sides){
        for(const up of sides)b.strand('gilt',champagne,.011,t=>{
          const a=t*PI*1.8,r=.109*(1-t*.86);
          return V(side*1.126,1.084+up*(.042+r*cos(a)),z+m*(.135+r*sin(a)));
        },14);
        b.gem(teal,side*1.11,1.09,z+m*.356,.05,.107,.05);
      }
      b.gem(0x73e7e4,side*1.134,1.09,z,.058,.123,.079);
      const a=V(side*.915,1.34,1.177*k),e=V(side*.86,2.88,1.12*k);
      b.strand('enamel',shell,.072,[a,V(side*1.023,1.95,1.26*k),e]);
      b.strand('gilt',gold,.034,[a.clone().add(V(.066*side,0,0)),V(side*1.1,1.95,1.26*k),e]);
      // Gathered silk falls and twisted cords.
      function drape(u,v){
          const width=.095+.18*v+.26*(1-s(v,0,.63)),a=u*PI*9;
          const dy=.042*sin(a)+.04*sin(2*a);
          return V(side*(.958+.089*sin(PI*v)+dy),1.28+v*1.61+.087*sin(PI*u),k*(1.24-width*u+dy));
        }
      b.cloth('silk',u=>new T.Color(0xa22361).lerp(new T.Color(rose),.5+.28*sin(u*PI*9)),drape,22,9);
          for(const u of [.02,.96])b.strand('gilt',champagne,.012,t=>drape(u,t),12);
          b.ring('gilt',gold,1.045*side,1.938,1.147*k,.135,.028,[PI/2,0,0]);
          pendant(b,1.13*side,1.93,1.055*k,.127);
      // Young rose clusters tucked into the corner mounts.
      bloom(b,1.04*side,1.43,1.225*k,.148,rose,.3*k);
      for(let j=0;j<6;j++)
        b.bead('silk',j%2?0x22654f:0x4d906e,1.03*side+.11*cos(j),1.415+.055*sin(j*5),1.23*k+.12*sin(j),.041,.027,.112,[j*.31,j,0]);
      // Lanterns on swept brackets.
      b.strand('gilt',gold,.027,[V(.96*side,1.47,k*1.28),V(1.109*side,1.96,k*1.46),V(1.137*side,2.04,k*1.67),V(1.12*side,1.94,k*1.72)]);
      pendant(b,1.12*side,1.92,1.72*k,.239,k<0?0x70fff1:0xff71aa);
      b.bead('light',pearl,1.12*side,1.735,1.72*k,.089,.138,.088);
    }
    // Scrolls forming each side window and its scalloped canopy apron.
    for(const dz of [-1,1]){
      b.strand('gilt',gold,.03,t=>{
        const a=t*TAU*.88,r=.334-.296*t;
        return V(.976*side,2.518+r*sin(a),dz*(.697+r*cos(a)));
      },25);
    }
    b.strand('gilt',gold,.032,t=>V(.986*side,2.87-.22*(2*t-1)**2,1.29*(2*t-1)),22);
    pendant(b,side*1.01,2.834,0,.136);
  }
  // A tufted velvet seat and the high fan back.
  b.bead('silk',raspberry,0,1.064,.782,.927,.23,.521,undefined,26);
  b.ring('gilt',gold,0,1.088,.8,.871,.013,[PI/2,0,0],V(1,.573,1));
  for(let j=-4;j<=4;j++){
    const x=j*.193,h=.59+.262*cos(x*1.93);
    b.bead('silk',j%2?0xd63768:0xe45279,x,1.6,1.179,.18,h,.15,[-.13,0,-.22*x]);
    for(let k=0;k<3;k++)b.bead('gilt',champagne,x,1.39+k*.29,1.024+k*.036,.021);
  }
  b.strand('gilt',gold,.063,t=>V((t-.5)*2,2.394-.36*cos(TAU*t)-.28,1.224),28);
  function dash(u,v){
    const x=2*u-1;
    return V(x,.673+v*(.647+.12*x**2+.058*cos(TAU*x)), -1.35-.163*(1-x*x)*sin(v*PI*.85));
  }
  b.cloth('enamel',marine,dash,24,8);
  for(const v of [.07,.18,.86,.982])b.strand('gilt',gold,v>.93?.043:.014,t=>dash(t,v),24);
  b.ring('gilt',champagne,0,1.1,-1.512,.24,.032);
  b.bead('enamel',pearl,0,1.1,-1.52,.215,.211,.065);
  b.gem(teal,0,1.117,-1.572,.108,.165,.05);
  b.ring('gilt',gold,0,1.127,-1.357,.186,.028);
  b.bead('enamel',lake,0,1.127,-1.355,.177,.177,.031);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    b.bead('gilt',champagne,-.082*sin(a),1.127+.082*cos(a),-1.305,.02,i%2?.041:.076,.02,[0,0,a]);
  }
  b.gem(teal,0,1.127,-1.292,.044,.056,.035);
  for(const k of sides){
    b.strand('gilt',gold,.026,t=>V(k*(.244+.58*t),1.066+.095*sin(t*PI*2),-1.51+.088*t),15);
    for(const z of [-1.27,1.27])b.strand('gilt',gold,.042,t=>V(1.02*k*cos(t*PI/2),1.98+.906*sin(t*PI/2),z),22);
  }
  b.finish(body);
}

function roof(parent,low){
  const b=new Inlay(low);
  const facets=12;
  function petal(u,v){
    const a=TAU*u,r=(1+.073*sin(v*PI*2)-v**2.35)*(1-.044*cos(a*facets));
    return V(1.17*r*cos(a),2.785+.83*v-.084*cos(a*facets)*(1-v)**3,1.57*r*sin(a));
  }
  const edge=new T.Color(0x96346d),face=new T.Color(0xff9eac),light=new T.Color(0xffebdf),c=new T.Color();
  b.cloth('enamel',(u,v)=>c.copy(edge).lerp(face,.37+.35*v-.26*cos(u*TAU*facets)).lerp(light,v**4),petal,96,14,true);
  for(let i=0;i<facets;i++){
    const u=i/facets;
    b.strand('gilt',gold,.026,t=>petal(u,t),18);
    b.strand('gilt',champagne,.018,t=>petal(u+t/facets,0),10);
    for(const k of sides)b.strand('gilt',gold,.015,t=>{
      const p=petal(u+(.5+k*(sin(t*PI)*.36))/facets,.08+.45*t);
      p.x*=1.016;p.z*=1.016;return p;
    },15);
    const p=petal(u+.5/facets,.205);
    b.gem(teal,p.x*1.023,p.y,p.z*1.023,.053,.105);
    const q=petal(u,0);
    b.bead('gilt',gold,q.x,q.y,q.z,.061);
    if(i%3)pendant(b,q.x,q.y-.058,q.z,.084);
  }
  // Fluted lily crown, pearl edging and the star at its centre.
  for(let i=0;i<8;i++){
    const a=TAU*i/8;
    b.strand('gilt',gold,.024,t=>{
      const r=.19+.073*sin(t*PI),theta=a+TAU*t/8;
      return V(r*cos(theta),3.628+.241*sin(PI*t)**2,r*sin(theta));
    },13);
    b.bead('enamel',pearl,.26*cos(a+PI/8),3.884,.26*sin(a+PI/8),.039);
  }
  b.turn('gilt',gold,0,3.48,0,[[.272,0],[.241,.058],[.176,.09],[.193,.146],[.216,.153],[.216,.2],[0,.205]],25);
  b.gem(0x4ccdea,0,3.822,0,.121,.184);
  b.bead('light',pearl,0,4.013,0,.04);
  b.finish(parent,false);
}

function wheel(parent,low){
  const b=new Inlay(low);
  for(const [mat,tint,r,w] of [['enamel',marine,.484,.047],['gilt',gold,.462,.038],['gilt',champagne,.401,.015]]){
    b.ring(mat,tint,0,0,0,r,w,[0,PI/2,0],null,36);
  }
  for(let i=0;i<12;i++){
    const a=TAU*i/12;
    b.rod('gilt',gold,V(),V(0,.466*cos(a),.466*sin(a)),.026,.014);
    b.bead('enamel',pearl,0,.344*cos(a),.344*sin(a),.023);
    b.strand('gilt',champagne,.009,t=>{
      const angle=a+t*PI/6,d=.276+.167*sin(PI*t);
      return V(.02,d*cos(angle),d*sin(angle));
    },10);
  }
  b.rod('gilt',gold,V(-.088,0,0),V(.106,0,0),.127,.096,18);
  b.gem(teal,.113,0,0,.076,.096,.096);
  return b.finish(parent);
}
function carriage(parent,low){
  const body=group(parent);
  coachwork(body,low);roof(body,low);
  const first=wheel(parent,low),wheels=[];
  for(const side of sides)for(const z of [-1.08,1.08]){
    const w=wheels.length?first.clone():first;
    parent.add(w);w.position.set(side*1.108,.533,z);w.scale.x=side;
    wheels.push(w);
  }
  const b=new Inlay(low);
  for(let i=0;i<3;i++){
    b.block('gilt',gold,.095+i*.196,-i*.23,0,.208,.057,.786+i*.045);
    b.block('silk',raspberry,.095+i*.196,.03-i*.23,0,.174,.022,.702+i*.045);
  }
  for(const k of sides)b.rod('gilt',gold,V(0,-.024,k*.356),V(.533,-.524,k*.414),.03);
  const steps=b.finish(body);
  steps.position.set(.96,.67,0);
  return (time,distance,air,open)=>{
    for(const w of wheels)w.rotation.x=-distance/.533;
    steps.rotation.z=-1.94*(1-open);steps.visible=open>.01;
    body.position.y=.055*air*sin(time*2.13);
  };
}

// Breast collar fitted to each chest. The harness is rigid at the withers,
// with a pair of flexible traces running back from its two brass rings.
function harness(pony,prism,low){
  const b=new Inlay(low),z=prism?.185:.186,width=prism?.123:.13;
  const accent=prism?lake:raspberry,mid=prism?-.022:0;
  const collar=t=>V(mid+width*cos(PI*t),.512-.061*sin(t*PI),z+.123*sin(t*PI));
  b.strand('silk',accent,.021,collar,24);
  for(const side of sides){
    b.strand('gilt',champagne,.005,t=>{const p=collar(t);p.y+=side*.018;return p},24);
    b.ring('gilt',gold,mid+side*width,.51,z,.027,.007,[0,PI/2,0]);
    b.strand('silk',accent,.014,[V(mid+side*width,.51,z),V(mid+side*width,.572,z-.012),V(mid+side*.07,.632,z-.074),V(mid,.648,z-.08)]);
  }
  b.gem(prism?0xfa83b7:teal,mid,.448,z+.145,.04,.066,.039);
  b.finish(pony.root,false);
  return sides.map(sign=>group(pony.root,mid+sign*width,.512,z));
}

// A slim coronet sits above the eyes, clear of each forelock. The
// rosettes and streamers use the tail joint so they follow every swish.
function regalia(pony,prism){
  const band=new Inlay(true),color=prism?0x48dbe0:0xfc5788;
  const h=prism?.025:.041,depth=prism?.019:.016;
  function circlet(a,rise=0){
    return V((prism?.004:-.005)+.073*sin(a),h+rise+.009*cos(a*2),depth+.102*cos(a));
  }
  for(const [rise,tint] of [[0,gold],[.013,champagne]])
    band.strand('gilt',tint,.006,t=>circlet(t*TAU,rise),32,5);
  for(let i=0;i<9;i++){
    const a=TAU*i/9,p=circlet(a,.008);
    band.gem(i%3===0?teal:color,p.x,p.y+.008,p.z,.012,.029,.012,[0,a,0]);
    band.bead('enamel',pearl,p.x,p.y+.041,p.z,.005);
    const q=circlet(a+PI/9,.007);
    band.bead('enamel',pearl,q.x,q.y,q.z,.008);
  }
  band.finish(pony.head,false);
  const bow=new Inlay(true),dye=prism?lake:raspberry;
  const x=prism?.028:.021,z=prism?-.126:-.153;
  for(const k of sides){
    const loop=(u,v)=>V(x+k*(.008+.081*u),-.008+u*.012+(.016+.048*u)*(v-.5),
      z+.037*u-.032*sin(PI*u)+.013*cos(v*TAU));
    bow.cloth('silk',dye,loop,8,5);
    for(const v of [0,1])bow.strand('gilt',champagne,.003,t=>loop(t,v),8);
    const fall=(u,v)=>V(x+.064*v+k*(.024+.037*v+.029*(u-.5)+.009*sin(7*v)),
        -.021-.168*v+.011*abs(2*u-1)*v,z-.084*v-.022*sin(PI*v));
    bow.cloth('silk',dye,fall,3,9);
    for(const u of [0,1])bow.strand('gilt',gold,.003,t=>fall(u,t),9);
  }
  bow.bead('gilt',champagne,x,-.01,z-.018,.03,.032,.018);
  bow.gem(color,x,-.008,z-.033,.022,.026,.015);
  bow.finish(pony.root.getObjectByName('Dock'),false);
}

function trace(parent,anchor,side,edge,prism){
  const n=18,g=new T.PlaneGeometry(.046,1,5,n),pos=g.attributes.position;
  const dye=prism?lake:raspberry,colors=[];
  for(let i=0;i<=n;i++)for(const c of [champagne,gold,dye,dye,gold,champagne])colors.push(...new T.Color(c).toArray());
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const ribbon=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.31,roughness:.34}));
  ribbon.frustumCulled=false;parent.add(ribbon);
  const start=V(side*.789-edge*.182,.727,-1.679),end=V(),p=V();
  return ()=>{
    anchor.getWorldPosition(end);parent.worldToLocal(end);
    for(let i=0;i<=n;i++){
      const u=i/n;
      p.lerpVectors(start,end,u);p.y-=.154*sin(PI*u);
      p.x-=edge*.112*sin(PI*u);
      for(let k=0;k<6;k++){
        const a=(k-2.5)*.0097;
        pos.setXYZ(6*i+k,p.x+a*.41,p.y+a,p.z);
      }
    }
    pos.needsUpdate=true;g.computeVertexNormals();
  };
}

export function procession(scene,ponies,low){
  const coach=group(scene),roll=carriage(coach,low);
  const under=shadow(coach,0,.005,0,4.22,5.12,.58);
  const b=new Inlay(low);
  b.rod('gilt',gold,V(-1.065,.726,-1.66),V(1.065,.726,-1.66),.048);
  for(const side of sides){
    b.rod('enamel',marine,V(side*.56,.62,-1.017),V(side*.745,.727,-1.662),.055);
    for(const edge of sides)b.ring('gilt',champagne,side*.789-edge*.182,.727,-1.68,.065,.015,[0,PI/2,0]);
  }
  b.finish(coach);
  const team=ponies.map((pony,i)=>{
    const side=i?1:-1,prism=i===1;
    const pivot=group(coach);pivot.add(pony.root);
    // A conservative bind-space sphere covers every drawing pose.
    pony.meshes[0].frustumCulled=true;
    pony.meshes[0].boundingSphere=new T.Sphere(V(0,.5,0),1.03);
    const wings=flightFeathers(pony.root,{prism,low,phase:i*.89});
    regalia(pony,prism);
    const anchors=harness(pony,prism,low);
    const traces=anchors.map((a,j)=>trace(coach,a,side,sides[j],prism));
    const shade=shadow(coach,0,.006,0,1.94,3.36,.72);
    const feet=pony.meshes[0].skeleton.bones.filter(b=>b.name.endsWith('_Hoof')).map(bone=>({
      bone,patch:shadow(coach,0,.007,0,.52,.52,.74)
    }));
    return {pony,pivot,wings,side,shade,feet,traces,cycle:.17+i*.33};
  });
  const foot=V();
  let previous;
  function pose(time,{z,y=0,speed=0,air=0,open=0,distance,spread=air,formation=spread,steer=0}){
    coach.position.set(0,y,z);
    roll(time,distance,air,open);
    under.visible=air<.72;under.material.opacity=.68*(1-air);
    const delta=previous===undefined?0:Math.min(.55,Math.max(0,distance-previous));
    previous=distance;
    const run=s(speed,1.65,3.8),walk=Math.min(1,speed/.44)*(1-air);
    for(const f of team){
      const {pony,pivot,wings,side,shade,feet,traces}=f;
      const phase=time*4.28+(side>0?.89:0);
      f.cycle+=delta*(1-air)/(pony.height*stride(run));
      const x=side*(1.04+2.1*formation);
      pivot.position.set(x,air*(.42+.135*sin(phase-.7)),-5.09+.15*side-2.56*air+.076*air*cos(phase));
      pivot.rotation.set(.093*air,PI-side*steer,0,'YXZ');
      pony.update(time+side*.25,{cycle:f.cycle,run,walk,tuck:air,air,graze:0,
        track:{position:coach.localToWorld(pivot.position.clone()),rotation:pivot.rotation},
        bow:open*(.21+.19*sin(time*1.85+side)),rest:open*time,turn:side*(.086+.18*open)*cos(time*.86)});
      wings(time,spread);
      shade.visible=air<.92;shade.material.opacity=.67*(1-air);shade.position.set(x,.004,pivot.position.z);
      for(const {bone,patch} of feet){
        patch.visible=air<.3;
        if(patch.visible){
          bone.getWorldPosition(foot);coach.worldToLocal(foot);
          patch.position.set(foot.x,.008,foot.z);patch.material.opacity=.72*(1-s(foot.y,.08,.21));
        }
      }
      for(const update of traces)update();
    }
  }
  return {coach,team,pose};
}
