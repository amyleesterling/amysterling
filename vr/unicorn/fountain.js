import * as T from 'three';
import {V,group,add,TAU,halo} from '../cretaceous/field.js';
import {Inlay,repeat,gold,champagne,pearl,rose,teal} from './ornaments.js?v=opal5';
import {waterSurface} from './estate-water.js?v=silhouette28';
import {wishes} from './palace-magic.js?v=lilybells32';
import {fountainZ} from './estate-plan.js?v=vista25';

const {PI,sin,cos,pow}=Math;
const point=(a,r,y)=>V(r*sin(a),y,r*cos(a));
const coral=0xf38ba0,claret=0xc83868,celadon=0x07707d;

function dishes(font,low){
  const b=new Inlay(low),n=low?68:108;
  const coping=(r,h,thick=.036,tint=gold)=>{
    b.ring('gilt',tint,0,h,0,r,thick,[PI/2,0,0],null,n);
  };
  b.turn('stone',pearl,0,0,0,[[2.83,-.081],[2.853,.041],[2.816,.128],[2.67,.168],
    [2.66,.225],[2.516,.266],[2.48,.586],[2.644,.623],[2.712,.704],[2.68,.754],
    [2.636,.783],[2.426,.783],[2.331,.708],[2.281,.31],[.13,.245],[0,.245]],n);
  b.turn('panel',celadon,0,0,0,[[2.561,.23],[2.537,.62]],n);
  b.turn('nacre',0xffd5be,0,0,0,[[2.831,.081],[2.824,.134],[2.718,.164]],n);
  for(const [r,y,w,k] of [[2.832,.051],[2.679,.166],[2.614,.231,.028],[2.564,.273,.014,champagne],
    [2.532,.58,.017,champagne],[2.68,.661],[2.698,.731,.022],[2.521,.786,.017],[2.392,.761,.019]])coping(r,y,w,k);
  // The bowl is recessed and holds real tiles. Fish-scale petals on the
  // outside run up to the rim, like the cape of an opening flower.
  b.turn('stone',0xfff5ee,0,0,0,[[.77,.292],[.866,.528],[.802,.727],[.528,.87],
    [.219,1.191],[.227,1.289],[.391,1.407],[.748,1.501],[1.026,1.623],[1.226,1.889],
    [1.23,1.988],[1.093,1.988],[.94,1.759],[.102,1.7],[0,1.7]],n);
  for(const [r,h,w] of [[.739,.778],[.338,1.091],[.294,1.212],[.327,1.32],[1.208,1.93],[1.239,1.976,.04],[1.125,1.992,.02]])coping(r,h,w);
  for(let j=0;j<14;j++){
    const a=j*TAU/14;
    const rib=(u,v)=>{
      const e=2*u-1,curve=sin(PI*v);
      const r=.31+.914*pow(v,.68)+curve*(.112-.14*e*e);
      const h=1.33+.579*v-.061*curve+.113*e*e*curve;
      return point(a+.213*e*(.37+.64*pow(curve,.62)),r,h);
    };
    b.cloth('nacre',(u,v)=>new T.Color(j%2?0xf288a8:0xf0ad91).lerp(new T.Color(pearl),v),rib,7,10);
    b.strand('gilt',champagne,.014,t=>rib(.5,t),13,5);
    const x=sin(a),z=cos(a);
    b.bead('enamel',pearl,.82*x,.702,.82*z,.062,.127,.061,[.57,a,0],8);
  }
  b.finish(font,false);
  const pattern=new Inlay(true);
  for(const sign of [-1,1]){
    pattern.strand('gilt',gold,.017,t=>V(sign*.442*t,.423+.125*sin(t*TAU),2.586-.037*t*t),22,5);
    for(let j=0;j<4;j++){
      const x=.205+.054*j;
      pattern.bead('gilt',champagne,sign*x,.397+.036*j,2.55,.036,.064,.018,[0,0,sign*(.82+.14*j)],6);
    }
  }
  for(const [r,w] of [[.128,.016],[.101,.014]])pattern.ring('gilt',champagne,0,.427,2.592,r,w,null,V(1.29,1,1),18);
  pattern.bead('nacre',pearl,0,.427,2.611,.111,.102,.069,null,12);
  pattern.gem(rose,0,.427,2.657,.077,.092,.049);
  repeat(font,pattern.finish(font,false),Array.from({length:18},(_,i)=>[0,0,0,i*PI/9]));
}

function lotus(b,w,base,N,peach){
  for(let j=0;j<N;j++){
    const a=j*2.4,f=j/N;
    const leaf=(u,v)=>{
      const t=(u-.5)*2,c=sin(PI*v);
      const r=w*(.076+(.32+.7*f)*v+.19*c);
      const q=a+t*.57*pow(c,.64);
      return point(q,r,base+w*(v*(.948-.52*f)+.091*c*(t*t-.46)-.13*f));
    };
    b.cloth('nacre',(u,v)=>new T.Color(peach?claret:0xd25d95).lerp(new T.Color(peach?0xffb5ac:0xffc8df),v)
      .lerp(new T.Color(pearl),v**4),leaf,6,9);
    if(w>.3){
      for(const u of [0,1])b.strand('gilt',champagne,.009,t=>leaf(u,t),11,4);
    }
  }
  b.bead('gilt',gold,0,base+.38*w,0,w*.18,w*.293,w*.18);
}

function bed(font,low){
  const b=new Inlay(low);
  for(let j=0;j<32;j++){
    const center=j*TAU/32;
    b.cloth('enamel',j%2?0x0da8ad:0x62cdca,(u,v)=>point(
      center+.091*(2*u-1)*(.24+.76*sin(v*PI)),.656+1.602*v,.361),5,9);
  }
  b.turn('pane',0x318897,0,.292,0,[[2.34,0],[0,0]],64);
  b.turn('pane',0x36a6ac,0,1.822,0,[[1.061,0],[0,0]],48);
  lotus(b,.698,1.978,16,false);
  b.finish(font,false);
  const pad=new Inlay(true);
  lotus(pad,.172,.012,10,true);
  for(let i=0;i<3;i++){
    const a=TAU*i/3;
    pad.bead('enamel',i%2?0x287f59:0x559b5c,.114*sin(a),i*.006,.114*cos(a),.117,.015,.221,[0,a,0],9);
  }
  repeat(font,pad.finish(font,false),Array.from({length:7},(_,j)=>{
    const a=j*2.4,r=1.549+.41*sin(7*j);
    return [r*sin(a),.687,r*cos(a),a,.727+.35*cos(1.78*j)**2];
  }));
}

function cascades(font,low){
  const n=low?10:12,per=low?19:33;
  const water=new Inlay(low),nozzles=new Inlay(low);
  const arc=(j,u,lift,p)=>{
    const theta=j*TAU/n+.13*u,r=.963+1.127*u;
    return p.set(r*sin(theta),1.994+4*u*(1-u)*(.732+lift*1.67+.34*(j%2))-1.331*u*u,r*cos(theta));
  };
  for(let j=0;j<n;j++){
    const pos=arc(j,0,0,V());
    nozzles.bead('gilt',gold,...pos.toArray(),.074,.087,.074,null,10);
    water.strand('enamel',0x93e8ff,.029,t=>arc(j,t,0,V()),low?23:34,7);
  }
  nozzles.finish(font,false);
  const jets=water.finish(font,false),time={value:0},lit={value:0};
  for(const {material:m} of jets.children){
    m.transparent=true;m.opacity=.51;m.depthWrite=false;m.forceSinglePass=true;
    m.roughness=.11;m.metalness=.16;
    m.customProgramCacheKey=()=>'fountain-jets';
    m.onBeforeCompile=shader=>{
      shader.uniforms.flow=time;shader.uniforms.joy=lit;
      const vars='uniform float flow,joy;varying vec2 vJet;\n';
      shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vJet=uv;
        transformed.y+=joy*6.68*uv.x*(1.-uv.x);
      `);
      shader.fragmentShader=vars+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float rush=.5+.5*cos(76.*vJet.x-35.*flow+5.*vJet.y);
        float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
        outgoingLight+=vec3(.18,.31,.4)+vec3(.6,.84,1.)*(.21*rush+rim+joy*.38);
        diffuseColor.a=.27+.29*rush+.34*rim;
        #include <opaque_fragment>
      `);
    };
  }
  const positions=new T.BufferAttribute(new Float32Array(n*per*3),3),g=new T.BufferGeometry();
  g.setAttribute('position',positions);
  const spray=new T.Points(g,new T.PointsMaterial({map:halo([[0,1],[.34,.91],[1,0]]),size:.072,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xbff9ff}));
  spray.frustumCulled=false;spray.renderOrder=3;font.add(spray);
  const ripple=new T.InstancedMesh(new T.RingGeometry(.928,1,30),
    new T.MeshBasicMaterial({color:0xcaffff,transparent:true,opacity:.59,depthWrite:false}),n*2);
  ripple.frustumCulled=false;ripple.renderOrder=2;font.add(ripple);
  const p=V(),o=new T.Object3D();o.rotation.x=-PI/2;
  return (t,wish)=>{
    lit.value=wish;time.value=t;
    for(let i=0;i<n*per;i++){
      const u=(t*(.792+.11*sin(71*i))+.71821*i)%1;
      const scatter=.019+.109*u*u;
      arc(i%n,u,wish,p);
      positions.setXYZ(i,p.x+scatter*cos(i*69),p.y+.047*sin(i*11),p.z+scatter*sin(i*21));
    }
    positions.needsUpdate=true;
    for(let j=0;j<n*2;j++){
      arc(j%n,1,0,o.position);o.position.y=.674;
      o.scale.setScalar(.083+.261*((t*1.28+j*3.2012+.44*(j>=n))%1));o.updateMatrix();ripple.setMatrixAt(j,o.matrix);
    }
    ripple.instanceMatrix.needsUpdate=true;
  };
}

export function fountain(root,low,prizes,sky){
  const font=group(root,0,0,fountainZ);
  dishes(font,low);bed(font,low);
  const water=waterSurface(sky,{small:true});
  for(const [r,h] of [[2.345,.669],[1.13,1.964]]){
    const pool=add(font,new T.CircleGeometry(1,88),water.mat);
    pool.rotation.x=-PI/2;pool.position.y=h;pool.scale.set(r,r,1);
  }
  const heart=new Inlay(low);
  heart.gem(0xea2c6f,0,0,0,.302,.585,.302);
  for(let j=0;j<5;j++){
    const a=j*TAU/5;
    heart.strand('gilt',gold,.017,t=>point(a+.48*(t-.5),.458*sin(t*PI)**.88,-.676+1.338*t),22);
    const p=point(a,.451,0);
    heart.bead('nacre',pearl,...p.toArray(),.041);
    heart.strand('gilt',champagne,.014,t=>point(a+.259*sin(t*PI),.143*sin(PI*t),.621+.208*t),11);
  }
  heart.bead('light',0xffdeb0,0,.83,0,.061);
  const crystal=heart.finish(font,false);
  const jets=cascades(font,low),dazzle=wishes(font,prizes);
  const targets=[];
  font.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)targets.push(o)});
  function update(t,wish){
    water.update(t,wish);jets(t,wish);dazzle(t,wish);
    crystal.rotation.y=t*.43+wish*1.81;crystal.position.y=3.164+.086*sin(t*1.68)+wish;
  }
  return {targets,update};
}
