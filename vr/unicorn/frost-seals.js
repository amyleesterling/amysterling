import * as T from 'three';
import {supper} from './frost-supper.js?v=forest45';
import {shadow} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {iceMaterial,crystal,snow,blue,deep,frozen,teal} from './frost-ice.js?v=rooted57';
import {V,C,TAU,PI,sin,cos,min,max,s,abs,atan2,lerp,seed,tide} from './frost-plan.js?v=rooted57';

const fur=C(0xf1e4cd),grey=C(0x6d8394),cream=C(0xfff7e5),ash=C(0x576670),ink=C(0x151321);
const pearl=C(0xfffbf0),pink=C(0xf8929e),iris=C(0x6a6455);
// Sample the built snow triangles once to anchor foam to the irregular
// waterline. The strip inside the tidal shelf needs the finest texels.
function depthField(state){
  const h=224,w=257,bytes=new Uint8Array(w*h);
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
    const x=(i+.5)*53/w-93,z=(j+.5)*46/h-4;
    const depth=tide-state.snowAt(x,z);
    bytes[j*w+i]=min(255,max(0,(depth+.093)*127));
  }
  const tex=new T.DataTexture(bytes,w,h,T.RedFormat);
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}

function ocean(group,{sky,grass,riverArt},state){
  const mat=new T.ShaderMaterial({
    uniforms:{clock:state.clock,moon:state.night,view:{value:sky},splash:state.pulses[3],
      current:{value:riverArt?.current||grass},chart:{value:depthField(state)}},
    vertexShader:`varying vec3 world;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`varying vec3 world;uniform sampler2D view,current,chart;uniform float clock,moon,splash;
      void main(){
        vec2 p=world.xz;
        float d=min(length(p+vec2(54.,-14.)),length(p+vec2(54.,-22.)));
        float r=smoothstep(.4,1.7,d)*(1.-smoothstep(2.6,5.34,d));
        float a=clock*.971+.51*sin(p.x*.691-p.y*1.46);
        vec3 waves=texture2D(current,p*.121+clock*vec2(.013,.028)).rgb;
        vec3 detail=texture2D(current,p.yx*.216+clock*vec2(.016,-.027)).rgb;
        vec2 w=vec2(.029*sin(2.43*p.x+4.19*p.y+a),.019*cos(3.15*p.y-2.44*p.x-1.8*a));
        w+=(waves.rg+detail.gr-1.)*.149;
        float ring=r*(.163+.391*splash)*sin(d*12.-clock*6.+.51*sin(p.x*3.47+p.y*4.1));
        w.y+=.031*ring;
        vec3 ray=normalize(world-cameraPosition);
        vec3 n=normalize(vec3(w.x,1.,w.y));
        vec3 outRay=reflect(ray,n);
        vec2 uv=vec2(.5+.143*atan(outRay.x,-outRay.z),.39+.41*outRay.y);
        vec3 sky=texture2D(view,uv).rgb;
        float fresnel=pow(1.-max(.0,dot(-ray,n)),3.);
        float sparkle=pow(max(.0,dot(outRay,normalize(vec3(-.86,.29,.29)))),143.);
        float depth=texture2D(chart,(p+vec2(93.,4.))/vec2(53.,46.)).r;
        vec3 pool=mix(vec3(.163,.617,.663),vec3(.011,.233,.343),smoothstep(.013,.711,depth));
        pool=mix(pool,vec3(.003,.093,.239),smoothstep(54.,71.,-p.x));
        pool+=ring*vec3(.091,.141,.16)+.021*cos(a+p.y);
        float shoal=1.-smoothstep(.121,.247,depth+.067*waves.g-.041*detail.b);
        float foam=smoothstep(.637,.951,.61*detail.b+.81*waves.b+.38*(waves.g-.5));
        vec3 col=mix(pool,sky,.149+.493*fresnel)+vec3(.64,.91,1.)*.341*sparkle;
        // Darken water just beneath each floating shelf and deposit a
        // broken fringe of tiny white wave crests at its edge.
        float side=min(length((p+vec2(54.39,-14.15))*vec2(1.,1.213)),
          length((p+vec2(54.39,-22.23))*vec2(1.,1.213)))/1.47;
        float mum=length((p+vec2(56.71,-18.13))*vec2(1.,1.213))/2.;
        float edge=min(side,mum)-1.+w.x;
        float turn=1.-smoothstep(.027,.141,edge);
        col*=1.-.47*(1.-smoothstep(-.037,.347,edge+.071*foam));
        col=mix(col,vec3(.759,.921,.963),clamp(max(turn,shoal)*(.017+.391*foam),0.,.76));
        col+=vec3(.031,.119,.137)*smoothstep(.731,.873,waves.r);
        gl_FragColor=vec4(col*(1.-moon*.13),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const m=new T.Mesh(new T.PlaneGeometry(76,49),mat);
  m.rotation.x=-PI/2;m.position.set(-80,tide,19.5);m.name='Fjord water';group.add(m);
}

function floe(r,index){
  const b=new Bed(),n=12;
  const heights=[-.87,-.11,.071,.191,.219,.23];
  const widths=[.673,.89,.997,1,.846,.01];
  const color=[deep,blue,frozen,snow,snow,snow];
  b.sheet(n,5,(u,v)=>{
    const i=Math.round(5*v),a=TAU*u;
    const size=r*widths[i]*(.941+.071*sin(3*a+index)+.122*cos(5*a));
    return [V(cos(a)*size,heights[i],.83*sin(a)*size),color[i]];
  },true);
  return b.geometry();
}
function shore(group,art,state){
  const stones=new Bed(),r=seed(5673);
  for(let j=0;j<30;j++){
    const a=j/29*PI*1.14-.24;
    const x=-64-14.41*sin(a),z=18+13.756*cos(a);
    const h=r(2.67,7.216),d=r(.69,2.17);
    crystal(stones,V(x,-.84,z),d,h,deep,j%2?teal:frozen,6,r(-1,1));
    crystal(stones,V(x+.83,-.14,z),d*.53,h*.467,blue,snow,5,r(-.46,.46));
  }
  stones.build(group,'Blue ice shelf',iceMaterial(art,state));
}
function head(low,coat){
  const b=new Bed();
  b.ellipse(V(),V(.334,.307,.327),(u,v)=>coat.clone().lerp(cream,.69*(1-v)),low?14:22,low?10:15);
  for(const k of [-1,1]){
    const whisker=V(.079*k,-.074,.261);
    b.ellipse(whisker,V(.139,.116,.163),cream,12,8);
    b.ellipse(V(.214*k,-.042,.246),V(.061,.036,.03),pink,8,5);
    for(let j=0;j<4;j++){
      const root=V(k*(.103+.017*j),-.046-.019*j,.401-.013*j);
      b.ellipse(root,V(.008,.007,.007),ash,4,3);
      b.tube(t=>root.clone().add(V(k*.213*t,.053*sin(t*PI)-.033*j*t,.041*t)),t=>.006-.004*t,ash,white,3,6);
    }
    b.tube(t=>V(.127*t*k,-.121-.017*sin(t*PI)+.011*t,.408-.041*t*t),.008,ink,ash,4,5);
  }
  b.ellipse(V(0,.001,.396),V(.079,.054,.046),ink,13,7);
  b.ellipse(V(-.012,.019,.437),V(.021,.008,.006),pearl,6,4);
  return b;
}
const white=C(0xfffefe);
function eyes(){
  const b=new Bed();
  for(const side of [-1,1]){
    const p=V(side*.16,.007,.262);
    b.ellipse(p,V(.084,.092,.079),ink,11,7);
    b.ellipse(p.clone().add(V(.004*side,-.009,.017)),V(.073,.081,.066),(u,v)=>iris.clone().lerp(ink,v),10,7);
    b.ellipse(p.clone().add(V(0,.003,.033)),V(.061,.071,.061),ink,9,6);
    b.ellipse(p.clone().add(V(-.021,.036,.084)),V(.024,.026,.013),white,6,5);
    b.ellipse(p.clone().add(V(.027,-.017,.087)),V(.009,.011,.008),white,6,4);
  }
  return b;
}
function torso(coat,low){
  const b=new Bed(),r=seed(23841);
  const at=(u,t)=>{
    const a=u*TAU,w=.367*(.21+.91*sin(t*PI)**.614)*(.71+.47*t);
    return V(w*cos(a),.157+.24*t+.714*t**5+.937*w*sin(a),-.871+1.392*t);
  };
  b.sheet(low?12:22,low?13:21,(u,t)=>{
    const side=.5+.5*sin(TAU*u);
    return [at(u,t),cream.clone().lerp(coat,s(side,.121,.63))];
  },true);
  for(let j=0;j<(low?21:48);j++){
    const u=r(.013,.487),t=r(.211,.819),size=r(.012,.034);
    const hue=coat.clone().lerp(ash,.217);
    b.ellipse(at(u,t),V(size*.89,size*.53,size*1.194),hue,5,3);
  }
  for(const k of [-1,1]){
    b.sheet(8,7,(u,v)=>{
      const a=u*TAU,w=.107*sin(PI*v)**.61;
      return [V(k*(.063+.169*v)+w*cos(a),.153+.14*v-.081*sin(v*PI)+.413*w*sin(a),-.76-.477*v),
        coat.clone().lerp(ash,.53*v)];
    },true);
  }
  return b;
}
function flipper(side,coat){
  const b=new Bed();
  b.sheet(11,8,(u,t)=>{
    const a=u*TAU,w=.171*(.016+sin(PI*t)**.47);
    return [V(side*(.491*t-.071*t*t),.081*sin(a)*sin(PI*t)**.521-.277*t,-.253*t+w*cos(a)),coat.clone().lerp(ash,.54*t)];
  },true);
  return b;
}
function life(group,i,low,ice,coatMat,eyesMat){
  const young=i!==0,side=i===1?-1:1,coat=young?fur:grey;
  const bx=young?-54.391:-56.71,bz=young?18.19+side*4.04:18.13;
  const platform=new T.Mesh(floe(young?1.521:2.11,i),ice);
  platform.name='Seal floe '+i;group.add(platform);
  const root=new T.Group();root.name=young?'Harp seal pup '+i:'Mother seal';group.add(root);
  root.scale.setScalar(young?.981:1.347);
  torso(coat,low).build(root,'Dappled coat',coatMat);
  const face=new T.Group();root.add(face);
  face.scale.setScalar(young?1.169:1);
  head(low,coat).build(face,'Whiskers',coatMat);
  const gaze=eyes().build(face,'Seal eyes',eyesMat);gaze.position.y=.054;
  const fins=[-1,1].map(sign=>{
    const p=flipper(sign,coat).build(root,'Fore flipper',coatMat);p.position.set(sign*.271,.319,.193);return p;
  });
  const patch=shadow(platform,0,.244,0,young?1.83:2.341,1.317,.469);
  const curve=new T.CatmullRomCurve3([
    V(bx,.283,bz),V(bx+1.594,1.33,bz+1.117*side),V(bx+1.49,-1.197,bz+2.83*side),
    V(bx-.661,-.301,bz+4.021*side),V(bx-3.361,-.33,bz+3.88*side),V(bx-5.47,-.291,bz+2.343*side),
    V(bx-4.86,-.311,bz+.497*side),V(bx-3.131,-.63,bz),V(bx-1.79,.861,bz+.217*side),V(bx,.287,bz)
  ]);
  const base=V(),nose=V(),pos=V(),dir=V();
  let tapped=-100,meal=-100,diving=false;
  const mouth=V();
  function tick(t,age){
    const phase=i*2.16+t*1.37;
    const y=tide+.061*sin(phase);
    platform.position.set(bx,y,bz);platform.rotation.z=.027*cos(phase);
    const p=(age-(i===1?.12:6.011))/9.614;
    const swim=young?s(p,0,.039)*(1-s(p,.921,1)):0;
    diving=swim>.001;
    patch.material.opacity=.461*(1-swim);
    const tap=s(t-tapped,0,.41)*(1-s(t-tapped,2.313,3.184));
    const show=s(age,0,1.4)*(1-s(age,14,17.3));
    base.set(bx,y+.23,bz);
    let yaw=PI*.5+.197*side,tilt=0;
    if(swim>.001){
      curve.getPoint(p,pos);curve.getTangent(p,dir);
      pos.y+=.037*sin(phase*2);
      base.lerp(pos,swim);
      const angle=atan2(dir.x,dir.z)-yaw;
      yaw+=swim*atan2(sin(angle),cos(angle));
      tilt=-.463*swim*Math.asin(dir.y);
    }
    root.position.copy(base);
    root.rotation.set(tilt,yaw,.047*sin(phase),'YXZ');
    face.position.set(0,.826+.031*cos(phase)+.041*tap,.473);
    face.rotation.set(-.103-.137*cos(phase)-.163*tap,-.137*side+.19*sin(.91*phase),
      .071*sin(phase)+.237*tap);
    gaze.scale.y=.071+.929*s(abs(sin(t*.819+1.21*i+.367)),.021,.136);
    for(let j=0;j<2;j++){
      const flaps=swim+.571*show+.781*tap;
      fins[j].rotation.set(.17*flaps*cos(t*6.331+i),.36*flaps*sin(t*6.216+j),
        (2*j-1)*(.183+.46*flaps*(.81+.59*sin(t*6.137+j))));
    }
    const taste=s(t-meal,.26,1.01)*(1-s(t-meal,1.46,2.14));
    face.rotation.x-=taste*.19;
    face.position.y+=taste*.061;
    gaze.scale.y*=1-.915*taste;
    mouth.set(0,-.131,.436);face.localToWorld(mouth);
    nose.copy(face.position).multiplyScalar(root.scale.y).applyQuaternion(root.quaternion).add(root.position);
  }
  return {tick,nose,mouth,get diving(){return diving},touch:t=>{tapped=t},eat(t){meal=t;tapped=t}};
}

export function seals(parent,art,state){
  const group=new T.Group();group.name='Lantern Seal Cove';parent.add(group);
  ocean(group,art,state);shore(group,art,state);
  const ice=iceMaterial(art,state);
  const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,side:T.DoubleSide});
  const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.191,side:T.DoubleSide});
  const family=[0,1,2].map(i=>life(group,i,art.low,ice,coat,glass));
  const kitchen=supper(group,family,art.low);
  const n=art.low?31:73;
  const spray=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xbefbff}),n*2);
  spray.name='Seal splash';spray.frustumCulled=false;group.add(spray);
  const matrix=new T.Matrix4();
  function tick(t,eye){
    group.visible=(eye.x+61)**2+(eye.z-18)**2<(art.low?52:73)**2;
    if(!group.visible)return;
    const age=state.ages[3];
    for(const actor of family)actor.tick(t,age);
    kitchen.tick(t,eye);
    let count=0;
    for(const i of [1,2]){
      const pt=family[i].nose;
      if(age>16||pt.y>.67)continue;
      for(let j=0;j<n;j++){
        const a=j*2.399,u=(t*(1.51+.211*sin(a))+j*.417)%1;
        const d=.171+u*.736,r=.043*(1-u);
        matrix.makeScale(r,1.37*r,r).setPosition(pt.x+d*sin(a),tide+u*(1-u)*(1.13+.737*cos(a*3)),pt.z+d*cos(a));
        spray.setMatrixAt(count++,matrix);
      }
    }
    spray.visible=count>0;spray.count=count;if(count)spray.instanceMatrix.needsUpdate=true;
  }
  function touch(ray,t){
    if(!group.visible)return;
    for(const [i,q] of family.entries()){
      if(q.nose.y<0||ray.ray.origin.distanceTo(q.nose)>17||ray.ray.distanceSqToPoint(q.nose)>.743**2)continue;
      q.touch(t);
      return {at:q.nose.clone(),hz:i?660:440,notes:[1,1.25,1],text:'A seal waves a flipper at you.'};
    }
    return kitchen.touch(ray,t);
  }
  return {tick,touch,gamePlay:kitchen.gamePlay};
}
