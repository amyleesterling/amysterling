// Draw the necklace along gold wires, with independently selectable pearls.
// Each pattern has a different number and arrangement of drops. The curved
// midnight shell lifts off the workbench so the visitor can see the setting.
import {necklace,wear,enamel} from './lagoon-gift.js?v=nacre42';
import * as T from 'three';
import {V,C,group,shadow,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {picked} from './little-friends.js?v=forest45';

const {PI,sin,cos,max,min,abs,atan2}=Math,{smoothstep:s}=T.MathUtils;
const gold=C(0xec9c32),butter=C(0xffecaf),ivory=C(0xfff5df),tide=C(0x038994),dark=C(0x091133),pink=C(0xe94d73);
const hues=enamel.map(arr=>arr.map(C));
const menus=[['Dewdrops','Double loop','Sun lace'],['Sea glass','Cherry pink','Moon lilac'],['Scallop','Spiral shell','Sea star'],
  ['See it close','Edit pearls','Start over'],['Recolor','Next pearl','Done']];
const lines=['Choose a pattern. Tap one of the little samples or choose a name.',
  'Choose the colors for the pearls.','Pick a pendant to hang from the center.'];
export const bench=V(7.79,-.62,-55.711);

export function pearlFinish(){
  const m=new T.MeshStandardMaterial({roughness:.236,metalness:.084});
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 facing=normalize(vViewPosition);
      float rim=clamp(1.-dot(normal,facing),0.,1.);
      vec3 glint=reflect(-facing,normal);
      vec3 opal=vec3(.72,.61,.79)+.34*cos(7.23*rim+glint.y*3.13+vec3(5.22,2.27,.77));
      float band=pow(max(0.,glint.y*.5+.5),5.);
      float gleam=max(0.,dot(glint,normalize(vec3(-.52,.72,.63))));
      float spark=pow(gleam,33.)+.21*pow(gleam,3.);
      float floorLight=pow(max(0.,-glint.y),2.)*.279;
      outgoingLight=outgoingLight*.73+opal*(rim*.32+band*.11+floorLight)
        +diffuseColor.rgb*.263+vec3(1.,.93,.84)*spark;
      #include <opaque_fragment>
    `);
  };
  return m;
}

export function carving(b,id){
  // Sculpted scallop, spiral snail shell and a five-armed star.
  if(id===0){
    for(const side of [-1,1]){
      const patch=(u,v)=>{
        const a=(u-.5)*2.17,h=1+.061*cos(u*TAU*12);
        return V(v*h*.417*sin(a),.174-v*h*.434*cos(a),side*.193*v*(1.061-v)*h+.038*cos(u*TAU*12)*v);
      };
      b.sheet(49,8,(u,v)=>[patch(u,v),ivory.clone().lerp(pink,.123+.62*v+.079*sin(u*TAU*12))]);
      if(side<0)continue;
      b.tube(t=>patch(t,1),.018,gold,butter,6,51);
      for(let j=0;j<=12;j++)b.tube(t=>patch(j/12,t),.011,ivory,gold,4,7);
    }
  }else if(id===1){
    const turn=t=>{
      const a=TAU*t*2.117,w=.023+.277*t*t;
      return V(w*sin(a),w*cos(a),.031+.073*(1-t));
    };
    b.tube(turn,t=>.021+.099*t,ivory,C(0xe3717d),12,49);
    for(let j=0;j<5;j++){
      const a=TAU*j/5;
      b.tube(t=>turn(t).add(V((.021+.1*t)*sin(a),0,(.021+.1*t)*cos(a))),.009,gold,butter,4,31);
    }
    b.ellipse(V(),V(.171,.251,.073),ivory,12,8);
  }else{
    for(let j=0;j<5;j++){
      const a=j*TAU/5;
      const surface=(u,v)=>{
        const w=.008+.114*(1-v)**.768;
        const x=w*sin(u*TAU),z=w*cos(u*TAU);
        const r=.087+v*.273;
        return V(r*sin(a)+x*cos(a),r*cos(a)-x*sin(a),z+.111*v*v);
      };
      b.sheet(11,9,(u,v)=>[surface(u,v),pink.clone().lerp(butter,s(v,.32,.991))],true);
      for(let k=0;k<4;k++)b.ellipse(surface(0,k*.186),V(.017,.02,.021),ivory,6,4);
    }
  }
  b.ellipse(V(0,0,.097),V(.092,.091,.074),ivory,12,8);
  b.tube(t=>V(.117*sin(TAU*t),.117*cos(TAU*t),.112),.02,gold,butter,6,23);
  b.tube(t=>V(.037*sin(TAU*t),.319+.049*cos(TAU*t),.037),.016,gold,butter,6,15);
  if(id!==2)b.tube(t=>V(0,.116+.181*t,.062),.017,gold,butter,6,5);
}

function stand(root,mat,low){
  const b=new Bed();
  const profile=[[.006,-.142,dark],[1.829,-.116,dark],[1.841,.143,tide],[1.71,.207,gold],
    [1.55,.259,ivory],[1.37,.294,tide],[1.34,.34,gold],[.006,.341,ivory]];
  b.sheet(41,7,(u,v)=>{
    const a=TAU*u,[r,y,c]=profile[Math.round(7*v)];
    return [V(r*cos(a),y,.414*r*sin(a)),c];
  },true);
  for(const i of [-1,0,1]){
    const x=i*.839,y=.377,z=.617;
    b.tube(t=>V(x+.373*sin(TAU*t),y,.304*cos(TAU*t)+z),.034,gold,butter,6,20);
    b.ellipse(V(x,.347,z),V(.391,.081,.326),dark,12,7);
  }
  for(const side of [-1,1]){
    b.tube(t=>V(1.13*side-.511*side*sin(PI*t),.287+1.34*t,-.173-.27*t),
      t=>.131-.051*t,tide,ivory,9,13);
    for(let j=0;j<8;j++){
      b.leaf(V(side*1.431,.163,0),2.4*j,.313+.231*sin(2.371*j)**2,.417+.29*cos(j),.097,tide,ivory,0,low?4:7);
    }
  }
  b.build(root,'The jeweler’s table',mat);
  shadow(root,0,.021,0,4.91,2.181,.43);
}
function shell(root,mat,low){
  const b=new Bed();
  const edge=(a,r)=>{
    const scallop=1+.031*cos(14*a)*r;
    return V(1.561*sin(a)*r*scallop,1.372*cos(a)*r*scallop,-.137*r*r+.036*cos(14*a)*r);
  };
  b.sheet(low?55:85,13,(u,v)=>{
    const a=TAU*u,q=cos(14*a);
    const color=dark.clone().lerp(C(0x1b4663),.121+.13*q+.271*v).multiplyScalar(.711+.417*s(v,.73,.945));
    return [edge(a,v),color];
  },true);
  for(const w of [.961,1])b.tube(t=>edge(t*TAU,w),w===1?.039:.013,gold,butter,6,82);
  for(let i=0;i<42;i++){
    const a=TAU*i/42,r=i%3?.029:.064;
    b.ellipse(edge(a,.982),V(r,r,r),i%3?ivory:tide,8,6);
  }
  b.build(root,'Scalloped midnight velvet',mat);
}
function strand(b,pattern){
  const beads=[];
  for(let line=0;line<(pattern===1?2:1);line++){
    const u=line?.776:1;
    const drop=t=>{
      const a=(t-.5)*PI;
      const f=pattern===2?.069*cos(t*TAU*5):0;
      return V(1.036*sin(a)*u,.801-(1.113+f)*cos(a)*u,.081+.029*cos(a));
    };
    const rail=new T.CatmullRomCurve3(Array.from({length:41},(_,i)=>drop(i/40)));
    const n=line?14:18;
    b.tube(t=>rail.getPointAt(t),.029,gold,butter,6,36);
    for(let j=0;j<=n;j++){
      const p=rail.getPointAt(j/n);
      const size=.083+.021*cos(PI*(.5-j/n));
      beads.push({p,r:V(size,size,size),color:(j%2?1:j%4===0?0:2),target:V()});
      if(j===0||j===n){
        const top=p.clone().add(V(0,.056,-.043));
        b.ellipse(top,V(.12,.121,.112),gold,10,8);
      }
      if(j<n){
        const q=rail.getPointAt((j+.5)/n);
        b.ellipse(q,V(.039,.039,.039),butter,7,5);
      }
      if(pattern===0&&j%2===1||pattern===2&&j%3===0){
        const r=pattern===0?.077:.063,h=pattern===0?.133:.066;
        const q=p.clone().add(V(0,-.273,.013));
        b.tube(t=>p.clone().lerp(q,t),.017,gold,butter,5,3);
        beads.push({p:q,r:V(r,h,r),color:3,target:V()});
        if(pattern===2)for(let k=0;k<5;k++){
          const a=k*TAU/5;
          b.tube(t=>q.clone().add(V(.144*sin(a)*t,.144*cos(a)*t,0)),t=>.033-.023*t,ivory,gold,5,3);
        }
      }
    }
  }
  b.tube(t=>V(0,-.267-.244*t,.129),.022,gold,butter,6,4);
  return beads;
}

function samplers(root,mat){
  return [0,1,2].map(i=>{
    const base=group(root,(i-1)*.839,.731,.607);
    const sample=new Bed();
    for(let j=0;j<(i===1?2:1);j++){
      for(let k=-2;k<=2;k++){
        const p=V(k*.144,.159*(k/2)**2-.13+.164*j,0);
        const r=.077+.026*sin(k*1.761)**2;
        sample.ellipse(p,V(r,r,r),k%2?ivory:hues[i][1],10,7);
        if(i!==1&&k%2===0)sample.ellipse(p.clone().add(V(0,-.114,.041)),V(.046,i===0?.092:.04,.049),gold,8,5);
      }
    }
    const pattern=sample.build(base,'Pattern '+i,mat);
    const tones=new Bed();
    for(let k=0;k<4;k++)tones.ellipse(V((k-1.5)*.152,.06*sin(3.93*k),0),
      V(.114,.116,.112),hues[i][k],11,7);
    const palette=tones.build(base,'Dye '+i,mat);
    const work=new Bed();carving(work,i);
    const jewel=work.build(base,menus[2][i]+' sample',mat);jewel.scale.setScalar(.841);
    return {base,pattern,palette,jewel,target:V()};
  });
}
export function atelier(parent,{low}){
  const studio=group(parent,...bench.toArray());studio.name='Pearl atelier';
  studio.rotation.y=atan2(6-bench.x,-51-bench.z);
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.314,metalness:.137});
  stand(studio,mat,low);
  const display=group(studio);display.name='Show my necklace';
  shell(display,mat,low);
  const styles=menus[0].map((name,i)=>{
    const wire=new Bed(),beads=strand(wire,i),mesh=wire.build(display,name,mat);
    for(const bead of beads)bead.initial=bead.color;
    return {beads,mesh};
  });
  const charms=menus[2].map((name,i)=>{
    const b=new Bed();carving(b,i);const m=b.build(display,name,mat);
    m.position.set(0,-.827,.129);return m;
  });
  const pearls=new T.InstancedMesh(new T.SphereGeometry(1,low?13:21,low?9:14),pearlFinish(),36);
  pearls.name='The pearl necklace';pearls.frustumCulled=false;display.add(pearls);
  const active=new T.Mesh(new T.TorusGeometry(.146,.017,6,23),new T.MeshBasicMaterial({color:0xffdf58}));
  active.name='Selected pearl';display.add(active);
  const examples=samplers(studio,mat);
  const matrix=new T.Matrix4(),pendant=V(),body=V();
  let shape=0,color=0,jewel=0,part=0,cursor=0,remade=-100,closer=-100,edit=-100,done=-100;
  let hint=lines[0];
  if(necklace&&styles[necklace.shape].beads.length===necklace.beads.length){
    ({shape,color,jewel}=necklace);part=3;
    styles[shape].beads.forEach((item,i)=>{item.color=necklace.beads[i]});
    hint='Welcome back! Your pearls are just as you left them.';
  }
  function stringPearls(){
    wear({shape,color,jewel,beads:styles[shape].beads.map(b=>b.color)});
  }
  function tick(t,eye){
    studio.visible=bench.distanceToSquared(eye)<(low?21:34)**2;
    if(!studio.visible)return;
    const since=t-closer,show=max(s(since,0,1.61)*(1-s(since,4.46,6.116)),
      s(t-edit,0,1.171)*(edit>done?1:1-s(t-done,0,1.21)));
    display.position.set(-.437*show,1.997+.044*sin(1.17*t)+.136*show,-.103+1.122*show);
    display.rotation.set(.051+.167*show,.077*sin(t*.711)+show*.173*sin(1.746*t),.019*cos(1.291*t),'YXZ');
    display.getWorldPosition(body);
    for(const [i,{mesh}] of styles.entries())mesh.visible=i===shape;
    for(const [i,m] of charms.entries()){
      m.visible=jewel===i;
      m.rotation.z=.134*sin(t*2.177)+.133*cos(9.611*t)*(1-s(t-remade,0,1.718));
      m.rotation.y=.369*sin(t*1.371);
    }
    charms[jewel].getWorldPosition(pendant);
    for(const [i,q] of examples.entries()){
      q.pattern.visible=part===0;
      q.palette.visible=part===1;
      q.jewel.visible=part>=2;
      q.base.rotation.y=.217*sin(1.613*t+i);
      q.base.position.y=(part>=3?.581:.711)+.039*sin(t*1.816+i);
      q.base.scale.setScalar(part>=3?.73:1);
      q.base.getWorldPosition(q.target);
    }
    const beads=styles[shape].beads;
    for(const [i,item] of beads.entries()){
      const {p,r,target}=item;
      const d=t-remade-(i%11)*.027;
      const h=.371*s(d,0,.171)*(1-s(d,.237,.691));
      const size=1+.116*h;
      matrix.makeScale(r.x*size,r.y*size,r.z*size);
      matrix.setPosition(p.x,p.y+h,p.z+.073*h);
      pearls.setMatrixAt(i,matrix);pearls.setColorAt(i,hues[color][item.color]);
      target.copy(p);target.y+=h;display.localToWorld(target);
    }
    pearls.count=beads.length;pearls.instanceMatrix.needsUpdate=true;pearls.instanceColor.needsUpdate=true;
    active.visible=part===4;
    active.position.copy(beads[cursor].p);active.position.z+=.09;
    active.scale.setScalar(1+.061*sin(t*4.17));
  }
  function response(i,text=hint){
    return {at:body.clone(),text,hz:[440,554,659][i],notes:[1,1.25,1.5,2]};
  }
  function choose(i,t){
    if(i<0||i>2)return;
    if(part<3){
      if(part===0){shape=i;cursor=0}
      if(part===1)color=i;
      if(part===2)jewel=i;
      remade=t;part++;
      if(part===3)stringPearls();
      hint=part===3?'Your bow has matching pearls! Look for your bracelet in VR.':lines[part];
    }else if(part===3){
      if(i===0){closer=t;hint='Your necklace! Tap any pearl to change its color.'}
      if(i===1){edit=t;part=4;hint='Tap a bead to recolor it, or change the one with a gold ring.'}
      if(i===2){
        part=0;done=t;closer=-100;cursor=0;wear(null);
        for(const style of styles){
          for(const bead of style.beads)bead.color=bead.initial;
        }
        hint=lines[0];
      }
    }else{
      const beads=styles[shape].beads;
      if(i===0){
        beads[cursor].color=(beads[cursor].color+1)%4;stringPearls();
        hint='A new color for pearl '+(cursor+1)+'. Which one is next?';
      }
      if(i===1){
        cursor=(cursor+1)%beads.length;
        hint='Pearl '+(cursor+1)+' of '+beads.length+'. Choose a new color or move along.';
      }
      if(i===2){part=3;done=t;hint='Your pattern is ready. Take a closer look!'}
    }
    return response(i);
  }
  function touch({ray},t){
    if(!studio.visible)return;
    const n=picked(ray,examples.map(q=>[q.target,.388]));
    if(n!==-1){
      if(part<3)return choose(n,t);
      jewel=n;stringPearls();
      return response(n,'A '+menus[2][n].toLowerCase()+' pendant!');
    }
    if(part>=3){
      let i=-1,nearest=.124**2;
      for(const [j,q] of styles[shape].beads.entries()){
        const d=ray.distanceSqToPoint(q.target);
        if(d<nearest&&ray.origin.distanceToSquared(q.target)<196){nearest=d;i=j}
      }
      if(i!==-1){
        cursor=i;if(part!==4)choose(1,t);
        return choose(0,t);
      }
      if(picked(ray,[[pendant,.431]])!==-1)return choose(part===3?0:2,t);
    }
    if(picked(ray,[[body,1.417]])!==-1)return response(0);
  }
  return {tick,touch,gamePlay:{title:'Pearl maker',get choices(){return menus[part]},get prompt(){return hint},choose}};
}
