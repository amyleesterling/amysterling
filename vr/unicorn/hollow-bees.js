import * as T from 'three';
import {V,C,sin,cos,s,PI,TAU,atan2,abs,max,clamp,lerp,sequence} from './hollow-plan.js?v=honey43';
import {Bed} from './hollow-botany.js?v=forest45';

const ink=C(0x332035),umber=C(0x522c23),pollen=C(0xffb31b),cream=C(0xffebb6),gloss=C(0xfffcf7);

function bee(low){
  const b=new Bed();
  // Broad golden saddles follow the full circumference of the abdomen.
  const belts=[0,.08,.23,.245,.37,.385,.57,.59,.71,.73,.86,.89,1];
  b.sheet(low?9:16,belts.length-1,(u,f)=>{
    const j=Math.round(f*(belts.length-1)),t=belts[j],a=u*TAU;
    const r=.343*(sin(PI*t)**.56+.021)*(1.19-.49*t);
    const color=[0,1,2,5,6,9,10].includes(j)?pollen:ink;
    const p=V(r*cos(a),r*.91*sin(a)-.141*t*t,.16-.947*t);
    return [p,color.clone().multiplyScalar(.86+.174*sin(a))];
  },true);
  b.ellipse(V(0,.019,.204),V(.313,.329,.324),(u,v)=>umber.clone().lerp(pollen,.37+.49*v),low?8:14,low?5:8);
  b.ellipse(V(0,.116,.524),V(.332,.303,.282),ink,low?10:17,low?7:10);
  b.ellipse(V(0,.031,.718),V(.227,.151,.126),pollen,low?8:12,6);
  for(const k of [-1,1]){
    b.ellipse(V(.211*k,.142,.702),V(.137,.16,.113),C(0x160d1c),low?8:12,6);
    b.ellipse(V(.181*k,.204,.806),V(.043,.051,.021),gloss,6,4);
    b.ellipse(V(.242*k,.112,.814),V(.017,.019,.008),cream,5,3);
    b.ellipse(V(.208*k,.014,.748),V(.061,.033,.046),C(0xff8e52),7,4);
    const feeler=t=>V(k*(.131+.184*t),.331+.307*t-.064*t**3,.56+.211*t*t);
    b.tube(feeler,t=>.029-.013*t,ink,ink,5,5);
    b.ellipse(feeler(1),V(.052,.058,.052),pollen,6,4);
    for(let j=0;j<3;j++){
      const a=V(.199*k,-.121,.372-j*.264),z=V(.302*k,-.374,.329-j*.328);
      const bend=t=>a.clone().lerp(z,t).add(V(k*.142*sin(t*PI),.057*sin(t*TAU),.073*sin(t*PI)));
      b.tube(bend,t=>.037-.013*t,ink,umber,4,4);
      b.ellipse(z,V(.036,.035,.042),ink,5,3);
      if(j===2)b.ellipse(bend(.54),V(.101,.099,.127),pollen,7,4);
    }
  }
  b.tube(t=>V((t-.5)*.218,-.039+.047*(2*t-1)**2,.83),.014,umber,ink,5,6);
  return b.geometry();
}

// A forewing and hindwing at each shoulder. Individual local chord
// curves taper the leading edge, tip and root. The leading spars and
// cells follow the same surfaces as the opalescent membranes.
function pair(sign,low){
  const b=new Bed(),rim=C(0xe9b765),glass=C(0xfee8ff),tip=C(0xa0e3ff);
  for(const small of [false,true]){
    const p=(u,v)=>{
      const w=(u-.5)*2*(small?.146:.246)*sin(v*PI)**.61;
      const z=(small?-.071:.046)+w+v*(small?-.52:.023);
      return V(sign*(v*(small?.73:1.06)+.021),.089*sin(v*PI)-.16*w*w,z);
    };
    b.sheet(low?2:4,low?6:11,(u,v)=>[p(u,v),glass.clone().lerp(tip,v)]);
    for(const u of [0,1])b.tube(t=>p(u,t),t=>.019-.008*t,rim,cream,4,low?5:9);
    const fan=low?2:4;
    for(let j=0;j<fan;j++){
      const q=j/fan;
      b.tube(t=>p(t,.22+.51*q+.154*t),.006,rim,cream,3,3);
    }
    b.tube(t=>p(.57+.19*sin(t*PI),t),.008,rim,cream,3,6);
  }
  return b.geometry();
}
export function bees(parent,{low},state){
  const rand=sequence(47631),workers=[];
  function orchard(site,x,y,z,w,d,count){
    for(let i=0;i<(low?Math.ceil(count*.73):count);i++){
      workers.push({
        site,x,y,z,w:w*rand(.67,1.17),d:d*rand(.68,1.22),offset:i*TAU/count,
        pace:rand(.38,.64),scale:rand(.24,.41),flight:rand(.74,1.21),phase:rand(0,TAU),
        focus:-99,center:V(),active:false
      });
    }
  }
  orchard(0,-4.66,2.3,-10.6,2.73,1.74,5);
  orchard(0,5.19,2.49,-10.41,2.91,2.32,5);
  orchard(1,28,4.28,-38,1.28,12.62,10);
  orchard(1,28,5.62,-38,5.62,5.71,6);
  orchard(2,-34,4.48,-33,4.81,2.77,5);
  orchard(3,-39,3.93,26,4.38,4.26,3);
  orchard(4,8,1.47,39,7.1,5.51,6);
  orchard(5,45,5.61,25,6.11,4.29,5);
  orchard(6,1,10.74,-57,4.48,3.31,4);
  const bodies=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.57});
  bodies.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 coat;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncoat=position;');
    shader.fragmentShader='varying vec3 coat;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        float down=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
        float velvet=.47+.41*sin(511.*coat.x+317.*coat.y+11.*sin(113.*coat.z));
        float fuzz=1.-smoothstep(.39,.62,coat.z);
        outgoingLight*=1.-.14*velvet*fuzz;
        outgoingLight+=vec3(.83,.46,.11)*down*fuzz*.81;
        #include <opaque_fragment>`);
  };
  const membranes=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.19,metalness:.16,
    transparent:true,opacity:.67,depthWrite:false});
  membranes.forceSinglePass=true;
  function swarm(geometry,material,label){
    const mesh=new T.InstancedMesh(geometry,material,workers.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.count=0;
    mesh.name=label;parent.add(mesh);return mesh;
  }
  const body=swarm(bee(low),bodies,'Honeybee workers');
  const wings=[-1,1].map(side=>swarm(pair(side,low),membranes,'Hinged wings '+side));
  const near=[V(-2.4,1.94,-7.71),V(2.57,1.79,-7.39)];
  function sample(q,t,out){
    const a=q.offset+t*q.pace,b=sin(q.phase+t*.291);
    const base=q.y+.57*sin(3*a)+.31*b;
    out.set(q.x+q.w*cos(a),base,q.z+q.d*sin(a));
    const activity=state.pulses[q.site].value;
    if(q.site===0){
      // Pause at different flowers between visits to the figure eight.
      const flower=state.buds[(q.x<0?0:3)+Math.floor((q.phase*3)%3)];
      const wait=s(cos(a*.52+q.phase),.781,.999);
      out.lerp(flower,.944*wait);
      if(activity>0){
        const h=near[q.x<0?0:1],f=t*1.49+q.offset;
        out.x=lerp(out.x,h.x+1.23*sin(f),activity);
        out.y=lerp(out.y,h.y+.58*sin(f*2)+.116*b,activity);
        out.z=lerp(out.z,h.z+.49*cos(f),activity);
      }
    }else if(q.site===1){
      out.y+=.18*cos(a*2)+activity*(.68+.55*sin(a*4));
      // Cross the threshold alongside the lantern, never through it.
      const lane=s(out.z,-31.91,-29.92);
      const side=sin(q.phase)>.0?1:-1;
      out.x=lerp(out.x,28+side*(2.081+.262*sin(a*1.38)),lane);
      out.y=lerp(out.y,3.379+.261*cos(3.17*a),lane);
    }else if(q.site===3){
      // Loop behind the jam cake in the table's local axes. Keep the
      // front edge free for a visitor trying the teacups.
      const w=q.w*cos(a),d=-2.43-.631*sin(a);
      out.x=q.x+(-5*w+4*d)/6.4031;
      out.z=q.z+(-4*w-5*d)/6.4031;
      out.y+=activity*.392*sin(t*1.8+q.phase);
    }else out.y+=activity*.73*sin(t*1.8+q.phase);
    const age=t-q.focus;
    if(age>=0&&age<4.21){
      const amount=s(age,0,1.13)*(1-s(age,3.11,4.21));
      out.x=lerp(out.x,q.from.x+.41*sin(age*3.11),amount);
      out.y=lerp(out.y,q.from.y+.74*sin(age*.79)+.23*sin(age*5.24),amount);
      out.z=lerp(out.z,q.from.z+.51*cos(age*3.19),amount);
    }
    return out;
  }
  const nose=V(),scale=V(),rot=new T.Euler(),turn=new T.Quaternion();
  const m=new T.Matrix4(),flap=new T.Matrix4(),pose=new T.Matrix4();
  function tick(t,eye){
    let n=0;
    for(const q of workers){
      const p=sample(q,t,q.center);
      q.active=eye.distanceToSquared(p)<(low?22:32)**2;
      if(!q.active)continue;
      const d=sample(q,t+.067,nose).sub(p).normalize();
      const yaw=atan2(d.x,d.z),pitch=clamp(-Math.asin(d.y),-.53,.53);
      const bank=.22*sin(q.phase+t*1.61);
      turn.setFromEuler(rot.set(pitch,yaw,bank,'YXZ'));
      m.compose(p,turn,scale.setScalar(q.scale));
      body.setMatrixAt(n,m);
      for(let j=0;j<2;j++){
        const side=j*2-1;
        const swing=.71+.55*sin(t*35*q.flight+.28*j+q.phase);
        flap.makeRotationZ(swing*side).setPosition(side*.149,.231,.197);
        wings[j].setMatrixAt(n,pose.multiplyMatrices(m,flap));
      }
      n++;
    }
    for(const mesh of [body,...wings]){
      mesh.count=n;mesh.visible=n>0;
      if(n)mesh.instanceMatrix.needsUpdate=true;
    }
  }
  function touch(ray,t){
    let pick=null,dist=15;
    for(const q of workers){
      if(!q.active||ray.ray.distanceSqToPoint(q.center)>(q.scale*.96)**2)continue;
      const d=ray.ray.origin.distanceTo(q.center);
      if(d<dist){pick=q;dist=d}
    }
    if(!pick)return;
    pick.from=pick.center.clone();pick.focus=t;
    return {at:pick.from,hz:660,notes:[1,1.25,1.5,1.25],text:'A little bee dances a loop for you.'};
  }
  return {tick,touch};
}
