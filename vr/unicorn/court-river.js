import {dressStone} from './court-stone.js?v=pomelo49';
import {cuticle} from './wildreal-botany.js';
import {lotus} from './court-blooms.js?v=pomelo49';
import * as T from 'three';
import {Bed,plots} from './hollow-botany.js?v=forest45';
import {Inlay} from './ornaments.js?v=opal5';
import {V,C,TAU,PI,sin,cos,abs,hypot,max,min,s,seed,level,shore,deck,bridges} from './court-plan.js?v=forest45';
import {lantern,gold,red,teal,stone,linen,wine} from './court-roofs.js?v=forest45';

function water(group,art,state){
  const {sky,grass,riverArt={},low,yAt}=art;
  const mat=new T.ShaderMaterial({
    uniforms:{clock:state.clock,night:state.night,sky:{value:sky},ripples:{value:riverArt.current||grass},
      riverbed:{value:riverArt.granite||grass},dragon:state.pulses[2],wishes:state.pulses[3]},
    vertexShader:`attribute float depth;
      varying vec3 world;
      varying float below;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;below=depth;gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`varying vec3 world;
      varying float below;
      uniform float clock,night,dragon,wishes;
      uniform sampler2D sky,ripples,riverbed;
      void main(){
        vec2 p=world.xz;
        float time=clock*.211;
        float d=length(p+vec2(46.,39.));
        float swell=sin(d*6.79-15.36*time)*(1.-smoothstep(2.71,9.33,d))*dragon;
        vec3 wave=texture2D(ripples,p*vec2(.181,.217)+vec2(.017,-.093)*time).rgb;
        vec3 chop=texture2D(ripples,p.yx*vec2(.471,.771)+vec2(.127,.043)*time).rgb;
        vec2 h=(wave.xy-.5)*vec2(.171,.117)+.087*(chop.yx-.5);
        h+=.026*swell;
        vec3 ray=normalize(world-cameraPosition);
        vec3 n=normalize(vec3(h.x,1.,h.y));
        vec3 r=reflect(ray,n);
        vec2 uv=vec2(.5+.15915494*atan(r.x,-r.z),.419+.556*r.y);
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
        vec3 clouds=textureGrad(sky,uv,dx,dy).rgb;
        clouds=mix(vec3(.39,.61,.74),clouds,smoothstep(0.,.017,min(uv.x,1.-uv.x)));
        clouds=mix(vec3(.073,.183,.091),clouds,smoothstep(-.03,.239,r.y+.12*wave.b));
        float sun=pow(max(.0,dot(r,normalize(vec3(-.86,.27,-.41)))),201.);
        float view=clamp(dot(-ray,n),0.,1.);
        float gloss=.057+.763*pow(1.-view,4.);
        float depth=max(0.,below);
        vec2 location=p+.371*h+depth*.347*ray.xz;
        vec3 stones=texture2D(riverbed,location*.539).rgb;
        float pool=smoothstep(.013,2.761,depth+.141*wave.z);
        vec3 shallow=stones*vec3(.691,1.41,1.19);
        vec3 jade=mix(vec3(.023,.273,.191),vec3(.009,.116,.127),pool);
        float line=smoothstep(.761,.921,.47*wave.z+.531*chop.z);
        vec3 body=mix(shallow,jade,smoothstep(.031,1.143,pool+.247-.18*view));
        body+=vec3(.73,1.,.69)*line*(.071+.279*(1.-pool));
        body+=vec3(.239,.411,.29)*swell*.107;
        float under=1.-smoothstep(1.23,4.37,min(abs(p.y-8.),min(abs(p.y+67.),abs(p.y-54.))));
        float fringe=1.-smoothstep(.13,.891,depth);
        vec3 color=mix(body,clouds,gloss)+.761*sun;
        color*=(1.-under*.641)*(1.-night*.731)*(1.-.31*fringe);
        float gold=1.-smoothstep(5.,16.,abs(p.y-8.));
        color+=vec3(.41,.147,.041)*gold*wishes*(.43+.43*cos(p.x*3.1+h.y*19.+time));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  // Interpolate depth from the real terrain. The river needs no extra
  // reflection camera, screen buffers or transparent depth sorting.
  const n=low?43:67,m=low?151:207;
  const surface=new T.PlaneGeometry(69,257,n,m);
  surface.rotateX(-PI/2);surface.translate(-57,level,-5);
  const p=surface.attributes.position,d=[];
  for(let i=0;i<p.count;i++)d.push(level-yAt(p.getX(i),p.getZ(i)));
  surface.setAttribute('depth',new T.Float32BufferAttribute(d,1));
  const visible=[],a=surface.index.array;
  for(let i=0;i<a.length;i+=3){
    if(max(d[a[i]],d[a[i+1]],d[a[i+2]])< -1.71)continue;
    visible.push(a[i],a[i+1],a[i+2]);
  }
  surface.setIndex(visible);
  const river=new T.Mesh(surface,mat);river.name='The Jade River';group.add(river);
}
function arch(group,q,art){
  const {low}=art;
  const b=new Inlay(low),decking=new Inlay(low),steps=Math.ceil(q.l);
  const point=(u,v,h)=>V(q.x+(u*2-1)*q.l,deck(q,2*u-1)+h,q.z+v*q.w);
  decking.cloth('stone',stone,(u,v)=>point(u,2*v-1,0),61,1);
  decking.cloth('stone',linen,(u,v)=>point(u,2*v-1,-.631),48,1);
  for(const side of [-1,1]){
    decking.cloth('stone',stone,(u,v)=>point(u,side,-.663*v),48,1);
    b.strand('stone',stone,.093,t=>point(t,.917*side,.019),47,7);
    b.strand('wood',teal,.027,t=>point(t,.871*side,.009),47,5);
    b.strand('gilt',gold,.063,t=>point(t,side,-.513),36);
    b.strand('stone',linen,.143,t=>point(t,side,.164),41);
    b.strand('wood',q.l>10?red:teal,.137,t=>point(t,side,1.016),41);
    b.strand('gilt',gold,.029,t=>point(t,side,1.153),41);
    for(let j=0;j<=steps;j++){
      const u=j/steps,p=point(u,side,1.197);
      b.rod('stone',stone,point(u,side,-.161),p,.176,.131,8);
      for(const offset of [.29,.953]){
        const cap=point(u,side,offset);
        b.rod('stone',stone,cap,cap.clone().add(V(0,.103,0)),.207,.174,8);
      }
      b.bead('gilt',gold,p.x,p.y,p.z,.161,.191,.161,null,8);
      b.gem(teal,p.x,p.y+.134,p.z,.104,.147,.104);
      if(j%3===1&&j<steps-1&&j>1){
        const depth=max(.533,p.y-.91);
        b.rod('stone',stone,point(u,side,-depth-1.471),point(u,side,-.347),.486,.291,9);
        b.rod('stone',stone,point(u,side,-1.011),point(u,side,-.419),.319,.671,9);
      }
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
  dressStone(span,art);
  dressStone(decking.finish(span,false),art,true);
  return span;
}
function gate(group,x,art){
  const {low}=art;
  const base=new Inlay(low),b=new Inlay(low),z=8,h=3.491;
  const around=(a,r=3.211,dx=0)=>V(x+dx,h+r*cos(a),z+r*sin(a));
  // Leave a flush passage at the bottom of the ring.
  const arc=t=>-2.489+t*4.978;
  b.strand('stone',stone,.397,t=>around(arc(t)),54,12);
  for(const k of [-1,1]){
    b.strand('stone',linen,.074,t=>around(arc(t),3.471,.279*k),63,8);
    b.strand('gilt',gold,.029,t=>around(arc(t),3.391,.371*k),63,7);
    b.strand('gilt',gold,.051,t=>around(arc(t),3.033,.347*k),54);
    b.strand('wood',wine,.129,t=>around(arc(t),3.683,.031*k),54);
    b.strand('gilt',gold,.047,t=>around(arc(t),3.821,.043*k),54);
    base.block('stone',stone,x,1.501,z+k*2.919,1.74,1.741,2.103);
    art.press(x,z+k*2.919,2.631,.831);
    for(const [h,w,d] of [[1.237,1.911,2.29],[1.37,1.813,2.217],[2.23,1.811,2.221],[2.473,1.731,2.173]]){
      b.block('stone',h>2?stone:linen,x,h,z+k*2.919,w,.123,d);
    }
    for(const f of [-1,1]){
      const face=x+f*.923,center=z+k*2.919;
      b.block('wood',teal,face,1.783,center,.063,.71,1.761);
      b.block('gilt',gold,face+f*.039,1.783,center,.051,.623,1.621);
      b.block('wood',wine,face+f*.071,1.783,center,.039,.573,1.573);
      for(let j=0;j<8;j++){
        const a=TAU*j/8;
        b.bead('gilt',gold,face+f*.101,1.783+.136*cos(a),center+.139*sin(a),.034,.127,.061,[a,0,0],7);
      }
      b.gem(teal,face+.147*f,1.783,center,.053,.107,.107);
      for(const side of [-1,1]){
        b.block('gilt',gold,face+f*.113,1.783,center+.533*side,.041,.271,.273,[PI/4,0,0]);
        b.block('wood',teal,face+f*.143,1.783,center+.533*side,.031,.213,.219,[PI/4,0,0]);
      }
    }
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
  const main=b.finish(group,false);main.name='Moon gate';
  dressStone(main,art);
  dressStone(base.finish(main,false),art,true);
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
  const spans=bridges.map(q=>arch(group,q,art));
  const lintels=new T.Group();group.add(lintels);
  for(const x of [-30.14,-61.86])gate(lintels,x,art);
  const song=wishes(group,art.low,state),garden=plots(group),r=seed(481731),poses=[];
  for(let i=0;i<1871;i++){
    const x=r(-77,-32),z=r(-89,87);
    const d=shore(x,z);
    if(d>-.56||d<-3.41||bridges.some(q=>abs(z-q.z)<q.w+.74))continue;
    poses.push([x,level+.033,z,r(.411,1.17),r(0,TAU)]);
  }
  const leaves=cuticle(art,state.clock,.147),split=art.low?5:9;
  garden.add('Lotus pads',lotus(1),leaves,poses,split);
  garden.add('Lotus pads · far',lotus(0),leaves,poses,art.low?29:43,split);
  function tick(t,eye,camera){
    for(const [i,q] of bridges.entries()){
      spans[i].visible=(eye.x-q.x)**2+(eye.z-q.z)**2<(art.low?43:61)**2;
    }
    lintels.visible=spans[1].visible;garden.update(eye,camera);song.tick(t,eye);
  }
  return {tick,touch:song.touch};
}
