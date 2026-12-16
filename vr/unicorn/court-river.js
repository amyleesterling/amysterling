import * as T from 'three';
import {Bed,plots} from './hollow-botany.js?v=forest45';
import {Inlay} from './ornaments.js?v=opal5';
import {V,C,TAU,PI,sin,cos,abs,hypot,max,min,s,seed,level,shore,deck,bridges} from './court-plan.js?v=forest45';
import {lantern,gold,red,teal,stone,linen,wine} from './court-roofs.js?v=forest45';

function water(group,{sky,grass},state){
  const mat=new T.ShaderMaterial({
    uniforms:{clock:state.clock,night:state.night,sky:{value:sky},noiseMap:{value:grass},
      dragon:state.pulses[2],wishes:state.pulses[3]},
    vertexShader:`varying vec3 world;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`varying vec3 world;
      uniform float clock,night,dragon,wishes;
      uniform sampler2D sky,noiseMap;
      void main(){
        vec2 p=world.xz;
        float time=clock*.79;
        float d=length(p+vec2(46.,39.));
        float swell=sin(d*6.79-4.1*time)*(1.-smoothstep(2.71,9.33,d))*dragon;
        float air=texture2D(noiseMap,p*.161+vec2(.013,-.041)*time).g;
        vec2 a=.023*cos(p*vec2(3.11,6.61)+time+4.*air);
        a+=.012*cos(p.yx*vec2(13.4,21.7)+time*1.633-.483*sin(11.*p-.431*time));
        a+=.037*swell;
        vec3 ray=normalize(world-cameraPosition);
        vec3 n=normalize(vec3(a.x,1.,a.y));
        vec3 r=reflect(ray,n);
        float h=clamp(.37+.581*r.y,.12,.981);
        vec3 clouds=texture2D(sky,vec2(.5+.147*atan(r.x,-r.z),h)).rgb;
        float shine=pow(max(.0,dot(r,normalize(vec3(-.86,.27,-.41)))),107.);
        float gloss=pow(1.-max(.0,dot(-ray,n)),3.);
        float lilies=smoothstep(.31,.741,air);
        vec3 body=mix(vec3(.013,.17,.156),vec3(.091,.437,.361),lilies*.43+.16*swell);
        vec3 reflected=mix(body,clouds,.089+.413*gloss);
        float under=1.-smoothstep(1.31,3.41,min(abs(p.y-8.),min(abs(p.y+67.),abs(p.y-54.))));
        vec3 color=(reflected+.93*shine)*(1.-under*.49)*(1.-night*.67);
        float gold=1.-smoothstep(5.,16.,abs(p.y-8.));
        color+=vec3(.34,.131,.041)*gold*wishes*(.5+.5*cos(p.x*3.1+a.y*17.+time));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const river=new T.Mesh(new T.PlaneGeometry(69,257),mat);
  river.name='The Jade River';river.position.set(-57,level,-5);river.rotation.x=-PI/2;group.add(river);
}
function arch(group,q,low){
  const b=new Inlay(low),steps=Math.ceil(q.l);
  const point=(u,v,h)=>V(q.x+(u*2-1)*q.l,deck(q,2*u-1)+h,q.z+v*q.w);
  b.cloth('stone',stone,(u,v)=>point(u,2*v-1,0),48,1);
  b.cloth('stone',linen,(u,v)=>point(u,2*v-1,-.631),48,1);
  for(let j=0;j<2*steps;j++){
    const a=j/(2*steps);
    b.rod('stone',0xafa79a,point(a,-1,.001),point(a,1,.001),.017,.017,4);
  }
  for(const side of [-1,1]){
    b.cloth('stone',stone,(u,v)=>point(u,side,-.663*v),48,1);
    b.strand('gilt',gold,.079,t=>point(t,side,-.513),36);
    b.strand('stone',linen,.143,t=>point(t,side,.164),41);
    b.strand('wood',q.l>10?red:teal,.137,t=>point(t,side,1.016),41);
    b.strand('gilt',gold,.029,t=>point(t,side,1.153),41);
    for(let j=0;j<=steps;j++){
      const u=j/steps,p=point(u,side,1.197);
      b.rod('stone',stone,point(u,side,-.161),p,.176,.131,8);
      b.bead('gilt',gold,p.x,p.y,p.z,.161,.191,.161,null,7);
      if(j===steps)continue;
      const w=1/steps;
      for(const k of [-1,1]){
        b.rod('stone',linen,point(u,side,.61),point(u+w*.5,side,.61+.33*k),.061,.066,5);
        b.rod('stone',linen,point(u+w,side,.61),point(u+w*.5,side,.61+.33*k),.061,.066,5);
      }
      const m=point(u+w*.5,side,.61);
      b.gem(teal,m.x,m.y,m.z,.144,.187,.136);
    }
  }
  const span=b.finish(group,false);span.name='Stone bridge '+q.x+' '+q.z;
  return span;
}
function gate(group,x,low){
  const b=new Inlay(low),z=8,h=3.491;
  const around=(a,r=3.211,dx=0)=>V(x+dx,h+r*cos(a),z+r*sin(a));
  // Leave a flush passage at the bottom of the ring.
  const arc=t=>-2.489+t*4.978;
  b.strand('stone',stone,.397,t=>around(arc(t)),54,12);
  for(const k of [-1,1]){
    b.strand('gilt',gold,.051,t=>around(arc(t),3.033,.347*k),54);
    b.strand('wood',wine,.129,t=>around(arc(t),3.683,.031*k),54);
    b.strand('gilt',gold,.047,t=>around(arc(t),3.821,.043*k),54);
    b.block('stone',stone,x,1.501,z+k*2.919,1.74,1.741,2.103);
    b.block('stone',linen,x,2.361,z+k*2.919,1.84,.173,2.301);
    b.block('gilt',gold,x,1.793,z+k*2.919,1.836,.117,2.133);
    const p=around(1.411*k,3.731);
    const fin=V(x,4.071,z+5.274*k);
    b.strand('wood',teal,.117,t=>p.clone().lerp(fin,t).add(V(0,-.316*sin(t*PI),0)),11);
    b.rod('gilt',gold,fin,fin.clone().add(V(0,-.7,0)),.047);
    lantern(b,x,3.16,fin.z,.417);
  }
  for(let j=-13;j<=13;j++){
    const a=.166*j;
    for(const k of [-1,1]){
      const p=around(a,3.237,.397*k);
      b.bead('gilt',gold,p.x,p.y,p.z,.073,.081,.073,null,6);
    }
  }
  b.bead('gilt',gold,x,7.346,z,.341,.647,.861);
  b.gem(teal,x,7.346,z,.451,.471,.413);
  b.finish(group,false).name='Moon gate';
}
function lotus(low){
  const b=new Bed(),jade=C(0x438264),lime=C(0x9cc868),rose=C(0xdf4181),pearl=C(0xffe7d8);
  b.sheet(16,3,(u,t)=>{
    const a=u*6.071;
    return [V(.571*t*cos(a),.036*t+.031*cos(5*a)*t,.631*sin(a)*t),jade.clone().lerp(lime,t)];
  });
  for(let j=0;j<(low?8:13);j++){
    const t=j/13;
    b.leaf(V(0,.021,0),2.399*j,.419-.241*t,.214+.29*t,.133,rose,pearl,0,low?3:5);
  }
  b.ellipse(V(0,.31,0),V(.131,.091,.119),C(gold),8,5);
  return b.geometry();
}
function wishes(group,low,state){
  const shape=new Bed();
  const flame=C(0xffac41),blush=C(0xff7231),cream=C(0xffe198);
  shape.sheet(11,4,(u,v)=>{
    const a=u*TAU,d=.29+.107*sin(PI*v);
    return [V(d*cos(a),.841*v,d*sin(a)),blush.clone().lerp(cream,sin(PI*v)**2)];
  },true);
  for(const y of [0,.847]){
    shape.tube(t=>V(.293*cos(t*TAU),y,.293*sin(t*TAU)),.024,flame,blush,5,11);
  }
  shape.ellipse(V(0,.417,0),V(.249,.433,.249),cream,7,4);
  const n=low?29:61;
  const lights=new T.InstancedMesh(shape.geometry(),new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide
  }),n);
  lights.name='Floating wishes';group.add(lights);lights.frustumCulled=false;
  const matrix=new T.Matrix4(),size=V(),at=V(-30.14,5.747,8);
  let last=-100;
  function tick(t,eye){
    const power=max(state.pulses[3].value,1-s(t-last,9,12));
    lights.visible=power>.004&&eye.distanceToSquared(at)<57**2;
    if(!lights.visible)return;
    const age=min(t-last,state.ages[3]);
    for(let j=0;j<n;j++){
      const a=j*2.399,u=(age*.077+j*.071)%1;
      const x=-46+7.74*sin(a)+.71*cos(t*.61+a);
      const z=8+(j%2?1:-1)*(4.431+4.77*(.5+.5*sin(a*7))+.71*sin(t+a));
      const d=(.871+.191*sin(a))*power*(1-s(u,.84,1))*s(u,0,.061);
      matrix.makeRotationZ(.09*sin(a+t)).scale(size.setScalar(max(.001,d)));
      matrix.setPosition(x,level+.071+17*u*u,z);lights.setMatrixAt(j,matrix);
    }
    lights.instanceMatrix.needsUpdate=true;
  }
  function touch(ray,t){
    if(ray.ray.origin.distanceTo(at)>24)return;
    const closest=ray.ray.closestPointToPoint(at.clone().add(V(0,-1.9,0)),V());
    const d=hypot(closest.y-3.491,closest.z-8);
    if(abs(d-3.391)>.791||abs(closest.x+30.14)>1.71)return;
    last=t;
    return {at:closest,hz:440,notes:[1,1.25,1.5,2],text:'Your wish joins the lanterns.'};
  }
  return {tick,touch};
}

export function river(root,art,state){
  water(root,art,state);
  const group=new T.Group();group.name='Moon Gate Bridge';root.add(group);
  const spans=bridges.map(q=>arch(group,q,art.low));
  const lintels=new T.Group();group.add(lintels);
  for(const x of [-30.14,-61.86])gate(lintels,x,art.low);
  const song=wishes(group,art.low,state),garden=plots(group),r=seed(481731),poses=[];
  for(let i=0;i<1871;i++){
    const x=r(-77,-32),z=r(-89,87);
    const d=shore(x,z);
    if(d>-.56||d<-3.41||bridges.some(q=>abs(z-q.z)<q.w+.74))continue;
    poses.push([x,level+.033,z,r(.411,1.17),r(0,TAU)]);
  }
  garden.add('Lotus pads',lotus(art.low),new T.MeshStandardMaterial({vertexColors:true,
    side:T.DoubleSide,roughness:.443}),poses,art.low?24:37);
  function tick(t,eye,camera){
    for(const [i,q] of bridges.entries()){
      spans[i].visible=(eye.x-q.x)**2+(eye.z-q.z)**2<(art.low?43:61)**2;
    }
    lintels.visible=spans[1].visible;garden.update(eye,camera);song.tick(t,eye);
  }
  return {tick,touch:song.touch};
}
