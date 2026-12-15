import * as T from 'three';
import {groves} from './botany.js';
import {C,V,TAU,rand,smooth,group,add,meshes,halo,Garden,batch,FLOWER} from './field.js';

function river(scene,a){
  const uniforms={dawn:{value:a.sunrise},night:{value:a.moonrise},phase:{value:0},clock:{value:0}};
  const vert=`
    varying vec3 pos;
    void main(){
      pos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`;
  const frag=`
    uniform sampler2D dawn,night;
    uniform float phase,clock;
    varying vec3 pos;
    void main(){
      vec3 d=normalize(pos-cameraPosition);
      float az=atan(d.x,-d.z);
      float u=.53+az/3.14159265;
      if(u>1.)u=1.-(u-1.)*.45;
      if(u<0.)u=-u*.45;
      float behind=smoothstep(2.1,3.14,abs(az));
      u=mix(u,.18,behind);
      float v=.34+asin(clamp(d.y,-1.,1.))/.99;
      #ifdef WATER
        vec2 q=pos.xz;
        float f=sin(q.x*3.+q.y*17.+clock*1.15)*sin(q.y*13.-clock*1.5)+sin(q.x*1.8+q.y*31.+clock*2.1)*.5;
        float wave=smoothstep(0.,.044,-d.y);
        v=clamp(.335+d.y*.97+.014*f*wave,.006,.335);
        u+=.002*f*wave;
      #endif
      vec2 uv=vec2(u,clamp(v,0.,1.));
      vec3 col=mix(texture2D(dawn,uv).rgb,texture2D(night,uv).rgb,phase);
      vec3 zenith=mix(vec3(.118,.39,.54),vec3(.001,.006,.024),phase);
      col=mix(col,zenith,smoothstep(.91,1.29,v));
      #ifdef WATER
        col+=vec3(1.,.9,.74)*smoothstep(1.15,1.5,f)*.16*wave*(1.-.72*phase);
      #endif
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`;
  const material=water=>new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,
    defines:water?{WATER:1}:{},depthWrite:water,side:water?T.DoubleSide:T.BackSide});
  const sky=add(scene,new T.SphereGeometry(115,56,32),material(false),false,false);
  sky.renderOrder=-10;sky.frustumCulled=false;
  const water=add(scene,new T.PlaneGeometry(180,180),material(true),false,false);
  water.rotation.x=-Math.PI/2;water.position.y=-.14;
  const rings=Array.from({length:6},(_,i)=>{
    const ring=add(scene,new T.RingGeometry(.983,1,60),new T.MeshBasicMaterial({color:0xffe6ac,transparent:true,depthWrite:false}),false,false);
    ring.rotation.x=-Math.PI/2;ring.position.set(i<3?-6.2:5,-.13,i<3?-9:-10.3);return ring
  });
  return (t,phase)=>{
    uniforms.phase.value=phase;uniforms.clock.value=t;
    rings.forEach((r,i)=>{
      const f=(t*.126+1-(i%3)*.045+(i>=3?.45:0))%1;
      r.scale.setScalar(.04+f*2.2);r.material.opacity=Math.max(0,(1-1.8*f))*(.41-phase*.25)
    })
  }
}
function height(x,z){
  const bank=z+16.18+.29*Math.sin(x*1.1)+.23*Math.sin(x*.7)+.25*Math.cos(1.5*z)-.016*x*x;
  const off=Math.max(smooth(Math.abs(x),9.7,12),smooth(z,4,7),smooth(-z,14.65,16),smooth(Math.abs(x),2.3,6)*smooth(z,-2.15,.45));
  return -.01+off*(.09*Math.sin(x*1.4+z)+.07*Math.cos(z*2+x*.5)+.14*Math.sin(z*.9+x))-.85*(1-smooth(bank,-1,1.2))
}
function terrain(scene,a){
  const g=new T.PlaneGeometry(36,41,126,142);
  g.rotateX(-Math.PI/2);g.translate(0,0,1.5);
  const p=g.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=height(x,z);
    p.setY(i,y);
    const n=Math.sin(2*x+z)*.24+Math.cos(2*z-x*.5)*.2+Math.cos(4*x+7*z)*.1+.45;
    const edge=smooth(Math.abs(x)+.5*z,2,6);
    const color=C('#b8a076').lerp(C('#668745'),Math.min(1,n*.48+edge*.64));
    color.multiplyScalar((.64+.62*n)*(1-.32*edge)*(1-.6*smooth(-y,.05,.2)));
    colors.push(...color.toArray())
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const ground=a.soil;
  ground.wrapS=ground.wrapT=T.RepeatWrapping;ground.repeat.set(10,11.39);ground.anisotropy=4;
  add(scene,g,new T.MeshStandardMaterial({map:ground,roughness:1,vertexColors:true,bumpMap:ground,bumpScale:.035}));
  const rock=new T.IcosahedronGeometry(1,0),pos=rock.attributes.position;
  for(let i=0;i<pos.count;i++){
    const f=.98+.14*Math.sin(13*pos.getX(i)+17*pos.getZ(i));
    pos.setXYZ(i,pos.getX(i)*f,pos.getY(i)*f,pos.getZ(i)*f)
  }
  rock.computeVertexNormals();
  const stones=[];
  for(let i=0;i<360;i++){
    const x=rand(-10,10),z=rand(-9,6),h=height(x,z);
    let r=rand(.017,.085);
    if(Math.abs(x)>9.3||z>-.7&&Math.abs(x)>4.2)r*=rand(1,8);
    if(z<-.85&&Math.abs(x)<9)r*=.38;
    if(h<-.32||Math.abs(x)<2.5&&z>0&&r>.07)continue;
    stones.push([x,h,z,[r,r*rand(.3,.8),r*rand(.65,1.55)],rand(0,TAU),C('#676354').lerp(C('#364835'),rand())])
  }
  batch(scene,rock,new T.MeshStandardMaterial({roughness:1}),stones)
}

function forest(scene,a){
  const trunk=a.bark;trunk.wrapS=trunk.wrapT=T.RepeatWrapping;trunk.repeat.set(2,7);
  const branches=new Garden(),trunks=[],foot=[],roots=[];
  const woods=[[ -6.96,.65,.55],[7.06,-.2,.56],[-12.86,-5.43,.57],[12.56,-4.55,.59],[-5.85,4.6,.37],[5.25,4.7,.31]];
  for(let i=0;i<25;i++){
    const az=rand(-1.9,1.9),r=rand(8.9,15);
    woods.push([Math.sin(az)*r,3+Math.cos(az)*r,rand(.21,.68)])
  }
  for(const [x,z,r] of woods){
    const y=height(x,z);
    if(Math.abs(x)<3.75&&z>7.5&&z<13)continue;
    const lean=rand(-.025,.025),h=rand(13,21);
    trunks.push([x-Math.sin(lean)*h*.5,y+h*.5-.3,z,[r,h,r],rand(0,.001),'#958976',lean]);
    foot.push([x,y+.35,z,[r,1.4,r],rand(0,TAU),'#786e52']);
    for(let i=0;i<7;i++){
      const angle=i*TAU/7+rand(-.3,.3),s=Math.sin(angle),c=Math.cos(angle);
      const p=V(x,y+rand(.25,.62),z),q=V(x+s*r*1.5,y+.14,z+c*r*1.5);
      const end=V(x+s*r*rand(2.2,4),y-.06,z+c*r*rand(2.2,4));
      roots.push([p,q,r*.59,r*.29],[q,end,r*.29,.025])
    }
    const start=V(x,y+rand(4.75,7.3),z),ax=rand(0,TAU);
    start.x-=Math.sin(lean)*(start.y-y);
    const b=start.clone().add(V(Math.sin(ax)*2,1.7,Math.cos(ax)*2));
    branches.stem(start,b,.20,.1,'#352f24','#463b2d',7);
    for(let k=0;k<4;k++){
      const end=b.clone().add(V(rand(-1,1),rand(.4,1.6),rand(-1,1)));
      branches.stem(b,end,.105,.025,'#463b2d','#564f28');
      for(let j=0;j<10;j++)branches.blade(end,j*2.4,rand(.46,1.65),rand(-.56,.7),rand(.12,.5),rand(.11,.34),'#254437','#487941',4)
    }
  }
  const mat=new T.MeshStandardMaterial({map:trunk,roughness:1,bumpMap:trunk,bumpScale:.09});
  batch(scene,new T.CylinderGeometry(.52,1,1,13),mat,trunks);
  batch(scene,new T.CylinderGeometry(.82,1.68,1,13),mat,foot);
  roots.forEach(([a,b,r,s])=>branches.stem(a,b,r,s,'#47392b','#3a3924',6));
  branches.build(scene);
  const ferns=meshes(a.fern.scene),patches=[[],[],[],[]];
  const undergrowth=new Garden();
  for(let i=0;i<128;i++){
    const x=rand(-12,12),z=rand(-7.8,13);
    if(z<-.7&&Math.abs(x)<10.9||Math.abs(x)<3.65&&z<7.7||Math.abs(x)<3.75&&z>7.5&&z<13||height(x,z)<-.07)continue;
    const y=height(x,z);
    const s=rand(.9,2.4);
    if(i<66)patches[i%4].push([x,y-.035,z,s,rand(0,TAU),C('#9fcb8c').lerp(C('#e6de72'),rand())]);
    for(let j=0;j<9;j++)undergrowth.blade(V(x,y-.08,z),j*2.4+rand(),rand(.16,.46)*s,rand(.09,.4)*s,rand(.06,.17)*s,rand(.018,.046)*s,'#123829',j%2?'#95b657':'#458547',7)
  }
  const close=[[-2.24,2.68,1.64],[-2.12,1.7,1.1],[-.78,1.1,.94],[-1.11,.93,1.04],[-2.5,.74,1.64],[2.2,1.4,1.8],[2.6,2.8,1.24],[1.85,2.4,1.18],[2.7,3.65,2.1],[-2.7,3.6,1.63],[-2.45,4.25,1.43],[2.2,4.4,1.46],[-2.9,-.6,1.48],[3.6,-1,1.6],[-4.2,.1,1.87],[1.8,-.25,1.06],[.8,-.13,.65],[-.12,.37,.93],[-2.9,1.27,2.25]];
  close.forEach(([x,z,s],i)=>patches[i%4].push([x,height(x,z)-.02,z,s,rand(0,TAU),i%2?'#cfef94':'#9ecd8b']));
  ferns.forEach((m,i)=>{
    m.material.roughness=1;
    m.material.onBeforeCompile=shader=>{
      shader.uniforms.breeze=a.time;
      shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed.x+=position.y*.06*sin(breeze*1.5+instanceMatrix[3].x+instanceMatrix[3].z+position.z*3.);
      `)
    };
    batch(scene,m.geometry,m.material,patches[i])
  });
  // Whorled stems at the water's edge and clusters of low spear-shaped leaves.
  for(let i=0;i<315;i++){
    const x=rand(-10,10),z=i%2?rand(-16.48,-14.87):rand(-1.05,6.31);
    if(a.clearMeadow&&Math.abs(x)<2.4&&z>-2||Math.abs(x)<2.05&&z>-.9||Math.abs(x)<3.1&&z<-1&&z>-6.65||height(x,z)<-.14)continue;
    const y=height(x,z)-.03,s=rand(.10,.54);
    for(let j=0;j<6;j++)undergrowth.blade(V(x,y,z),rand(0,TAU),s*rand(.2,.7),s*rand(.3,1),s*.23,s*.06,'#2a3821',i%4?'#87a846':'#c5bd53',3);
    if(i%5===0){
      const start=V(x,y,z),end=V(x+.02,y+s*2.3,z+.065);
      undergrowth.stem(start,end,.013,.007,'#445e28','#b4a559');
      for(let k=1;k<5;k++)for(let j=0;j<7;j++)undergrowth.blade(start.clone().lerp(end,.17*k),j*.898,s*.34,s*.19,-s*.06,.008,'#586f2c','#b8c952',3)
    }
  }
  undergrowth.build(scene);
  groves(scene,height,a.time)
}

function magnolias(scene){
  const blooms=new Garden();
  function flower(p,size,tint){
    const foot=V(p.x+size*.3,-.012,p.z-size*.55);
    blooms.stem(foot,p,size*.075,size*.026,'#56362a','#88a440',8);
    for(let j=1;j<9;j++){
      const anchor=foot.clone().lerp(p,j/10);
      blooms.blade(anchor,j*2.38,size*rand(.8,1.46),size*rand(-.3,.52),size*.29,size*.26,'#154431',j%2?'#52833d':'#295934',8)
    }
    for(let layer=0;layer<3;layer++)for(let j=0;j<7;j++){
      const angle=j*TAU/7+layer*2.41;
      const dir=V(Math.sin(angle),0,Math.cos(angle)),side=V(dir.z,0,-dir.x);
      const tilt=rand(.06,.35)+layer*.2;
      blooms.grid(12,18,(u,t)=>{
        const w=Math.pow(Math.sin(t*Math.PI),.52)*(.24+t*.18)*(1+.07*Math.sin(t*6+j*2));
        const r=size*((1-.2*layer)*t+.05);
        const v=p.clone().addScaledVector(dir,r).addScaledVector(side,size*w*(2*u-1));
        v.y+=size*(tilt*t-.128*Math.sin(Math.PI*t)+w*.39*(2*u-1)**2+.026*t*t*Math.sin(j*1.42+u*9));
        const c=C('#9f3047').lerp(C(tint),smooth(t,0,.78)).lerp(C('#fff9da'),t*.79);
        c.lerp(C('#ed7683'),(1-smooth(t,.35,1))*(.1+.17*Math.cos(u*38)));
        return [v,c]
      })
    }
    for(let i=0;i<(size>.16?54:14);i++){
      const f=rand(0,TAU),r=size*rand(.025,.245);
      const q=p.clone().add(V(Math.sin(f)*r,size*.02,Math.cos(f)*r));
      const end=q.clone().lerp(p,-.16);end.y+=size*(rand(.38,.5)-r/size*.66);
      blooms.stem(q,end,size*.009,size*.036,'#e2901d',i%2?'#fcc84f':'#e59708',4)
    }
  }
  flower(FLOWER,.272,'#ffbbab');
  [[2.13,.71,2.92,.174],[1.55,.59,2.69,.125],[2.42,.62,2.2,.101],[-2.04,.39,2.48,.11],[-1.86,.5,1.38,.13],[-1.7,.29,1.06,.083],[-2.62,.72,3.4,.134],[2.38,.48,4.4,.12],[2.64,.71,4.21,.16],[-.54,.34,1.09,.078]].forEach(([x,y,z,s])=>flower(V(x,y,z),s,'#ffdab4'));
  blooms.build(scene,true)
}

function gliders(scene){
  const groupMat=new T.MeshBasicMaterial({color:'#243336',side:T.DoubleSide});
  const animals=[];
  for(let i=0;i<5;i++){
    const body=group(scene);
    const shape=new Garden(),tip=V(.62,.06,0);
    shape.stem(V(-.29,0,0),V(.25,0,0),.018,.068,0,0);
    shape.stem(V(.17,0,0),tip,.046,.023,0,0);shape.stem(tip,V(.95,.015,0),.045,.002,0,0);
    shape.stem(tip,V(.43,.18,0),.044,.003,0,0);shape.build(body,false,groupMat);
    const wings=[];
    for(const k of [-1,1]){
      const g=new Garden();
      g.grid(1,7,(s,t)=>[V(.16+.14*Math.sin(t*Math.PI)-.34*t*t-s*(.47*(1-t)**1.9+.095*Math.sin(t*Math.PI)),.06*Math.sin(t*Math.PI),k*1.68*t),C('#222222')]);
      wings.push(g.build(body,false,groupMat))
    }
    animals.push({body,wings})
  }
  return (t,night)=>{
    animals.forEach(({body,wings},i)=>{
      const f=t*.071+i*.139-.44;
      body.position.set(25*Math.sin(f),6.9+i*.5+Math.cos(f*2+i)*.82,-24*Math.cos(f)-4-i*2);
      body.rotation.y=-f;body.rotation.z=.06*Math.sin(t+i);
      wings.forEach((w,j)=>w.rotation.x=(j?1:-1)*(.105+.32*Math.sin(t*3.4+i)*smooth(Math.sin(f*6+i),-.3,.36)));
      body.visible=night<.78
    })
  }
}

function sparks(scene){
  const geo=new T.BufferGeometry(),p=[],v=[];
  for(let i=0;i<400;i++){
    p.push(rand(-9,9),rand(.15,5.8),rand(-7,8));v.push(rand(0,TAU))
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('phase',new T.Float32BufferAttribute(v,1));
  const material=new T.ShaderMaterial({
    uniforms:{time:{value:0},dark:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float time,dark;
      attribute float phase;
      varying float intensity;
      void main(){
        vec3 p=position;
        float f=time*.54+phase;
        p+=vec3(sin(f+p.z),.38*cos(f*1.3+p.x),sin(f*1.6))*.46;
        p.y*=1.-dark*.52;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        intensity=pow(.5+.5*sin(f*3.6+p.x*2.),3.)*smoothstep(.26,1.,-mv.z);
        gl_PointSize=clamp((25.+dark*130.)/max(.2,-mv.z),3.,66.);
      }`,
    fragmentShader:`
      varying float intensity;
      uniform float dark;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float a=pow(max(0.,1.-r),3.)*.52+smoothstep(.17,.015,r);
        gl_FragColor=vec4(mix(vec3(1.,.86,.49),vec3(.87,1.,.32),dark),a*intensity);
      }`
  });
  const points=new T.Points(geo,material);points.frustumCulled=false;scene.add(points);
  return (t,n)=>{material.uniforms.time.value=t;material.uniforms.dark.value=n}
}

export function habitat(scene,a){
  a.time={value:0};
  const water=river(scene,a);
  terrain(scene,a);forest(scene,a);magnolias(scene);
  const flock=gliders(scene),lights=sparks(scene);
  const sky=new T.HemisphereLight('#ffefdc','#b59371',1.57);
  const sun=new T.DirectionalLight('#ffdb9e',3.94);sun.position.set(9,15,-20);sun.target.position.set(0,0,-6.5);
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:13,bottom:-13,near:.2,far:36});
  sun.shadow.bias=-.00022;sun.shadow.normalBias=.015;
  const fill=new T.DirectionalLight('#ffeed7',1.55);fill.position.set(-5,6,8);
  const glow=new T.PointLight('#ffba62',.4,2.8);glow.position.set(-1.25,1.05,2.08);
  scene.add(sky,sun,sun.target,fill,glow);
  scene.fog=new T.FogExp2(0xffdda4,.016);
  const scheme=(obj,key,day,night)=>{
    const m=C(day),n=C(night);return f=>obj[key].copy(m).lerp(n,f)
  };
  const colors=[scheme(sun,'color','#ffdb9e','#a8dfff'),scheme(fill,'color','#fff0da','#90b6f8'),
    scheme(sky,'color','#ffefdc','#81abef'),scheme(sky,'groundColor','#b6966a','#2a427b'),
    scheme(scene.fog,'color','#ffdda4','#27567d')];
  return (t,night,hatch)=>{
    a.time.value=t;water(t,night);flock(t,night);lights(t,night);
    colors.forEach(fn=>fn(night));sky.intensity=1.61-.22*night;
    sun.intensity=3.65-1.28*night;fill.intensity=1.53+.18*night;
    glow.intensity=(.12+night*.61)*(1+.05*Math.sin(t*2.3))+hatch*.63
  }
}
