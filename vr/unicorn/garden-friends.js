// Small encounters on opposite sides of the aisle from Maribel's marks.
// Every action also has a physical target. The shapes are built and bound
// in the same frame as the local landmark, before it is batched for picking.
import * as T from 'three';
import {V,C,group,TAU,shadow} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {rig,velvet} from './little-friends.js?v=forest45';

const {sin,cos,abs,atan2,sqrt,max,min,PI}=Math,{smoothstep:s,clamp,lerp}=T.MathUtils;
const amber=C(0xec943b),mahogany=C(0x733421),chestnut=C(0x9d5226),ink=C(0x250f1b);
const parchment=C(0xffdfa6),ice=C(0xfffdf3),peach=C(0xf89381),rose=C(0xdf2354),gold=C(0xffb82b);
const fern=C(0x146047),lime=C(0xaeda41),teal=C(0x009f99),blue=C(0x064e83);
const signs=[-1,1];
const sleep=(a,start,end)=>s(a,0,start)*(1-s(a,end,end+start));
const event=(text,hz=494,notes=[1,1.25,1.5])=>({game:true,text,hz,notes});
const enamel=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.446,side:T.DoubleSide});
function bind(mesh,fn){
  mesh.userData.playToy=fn;
  return mesh;
}
function leaf(b,p,a,length,w,shade,tip){
  const point=(u,v)=>{
    const x=length*v,y=w*(2*u-1)*sin(PI*v)**.771;
    return V(x*cos(a)-y*sin(a),.026+.179*length*sin(PI*v)+abs(y)*.117,x*sin(a)+y*cos(a)).add(p);
  };
  b.sheet(6,9,(u,v)=>[point(u,v),shade.clone().lerp(tip,.117+.716*v+.167*cos(22*u))]);
  b.tube(v=>point(.5,v).add(V(0,.004,0)),.007,shade,tip,4,8);
}
function spines(coat,low){
  // A sunflower distribution lets each striped quill follow the local
  // normal. Leave a round opening under the hood for the face and feet.
  const n=low?371:693;
  for(let i=0;i<n;i++){
    const y=1-1.71*(i+.5)/n,angle=i*2.399963,r=sqrt(1-y*y);
    const z=r*sin(angle),x=r*cos(angle);
    if(z>.331&&y<.603+.033*cos(angle*3))continue;
    const root=V(.426*x,.41*y,.478*z);
    const out=V(x,y+.094,z-.427).normalize();
    const side=V(-out.z,0,out.x).normalize(),back=side.clone().cross(out);
    const length=.084+.074*sin(i*1.61)**2;
    const stripes=[mahogany,chestnut,parchment,mahogany,i%3?parchment:amber];
    coat.sheet(low?4:5,4,(u,v)=>{
      const a=TAU*u,w=(low?.051:.039)*(.081+1-v**1.61);
      const p=root.clone().addScaledVector(out,length*v).addScaledVector(side,w*cos(a)).addScaledVector(back,w*sin(a));
      p.z-=.023*v*v;
      const c=stripes[Math.round(4*v)];
      return [p,c.clone().multiplyScalar(.916+.13*cos(i*3.169))];
    },true);
  }
}
function hedgehog(parent,low){
  const {shape,joint,trunk,finish}=rig('Bramble',velvet());
  const back=joint('Quill mantle',trunk,0,.419,-.041),coat=shape(back);
  coat.ellipse(V(),V(.439,.417,.491),(u,v)=>chestnut.clone().lerp(mahogany,s(v,.216,.571)),low?21:29,16);
  spines(coat,low);
  const chin=shape();
  chin.ellipse(V(0,.318,.107),V(.371,.307,.431),parchment,16,12);
  const neck=joint('Peek',trunk,0,.493,.481),face=shape(neck);
  const eyes=joint('Bramble blink',neck,0,.041,.171);
  const gaze=shape(eyes);
  face.sheet(23,22,(u,v)=>{
    const a=TAU*u,w=.023+.361*sin(PI*v)**.526*(1.492-1.276*v);
    const p=V(w*sin(a),.836*w*cos(a)-.091*v,-.291+.764*v);
    const color=parchment.clone().lerp(chestnut,s(p.y,.061,.294)*.817).lerp(mahogany,s(v,.701,1)*.62);
    return [p,color];
  },true);
  for(const sign of signs){
    face.ellipse(V(.181*sign,-.057,.129),V(.209,.148,.134),parchment,13,9);
    face.ellipse(V(.277*sign,-.067,.244),V(.063,.031,.026),peach,9,6);
    const p=V(sign*.194,0,0);
    gaze.ellipse(p,V(.112,.123,.109),mahogany,14,10);
    gaze.ellipse(p.clone().add(V(0,.003,.031)),V(.088,.106,.101),ink,13,9);
    gaze.ellipse(p.clone().add(V(-.03,.034,.121)),V(.024,.034,.017),ice,7,5);
    gaze.ellipse(p.clone().add(V(.031,-.031,.124)),V(.011,.016,.009),ice,6,4);
    for(let j=-1;j<=1;j++){
      face.tube(t=>V(sign*(.124+.261*t),-.083+.03*j*(1.013+1.11*t),.337-.074*t*t),
        t=>.0041-.002*t,mahogany,parchment,4,5);
    }
    face.ellipse(V(.284*sign,.181,-.024),V(.097,.134,.066),chestnut,11,8);
    face.ellipse(V(.284*sign,.181,.007),V(.076,.097,.061),peach,11,8);
  }
  const nose=joint('Button nose',neck,0,-.082,.459),snout=shape(nose);
  snout.ellipse(V(),V(.081,.069,.073),ink,13,9);
  snout.ellipse(V(-.023,.034,.057),V(.018,.011,.011),ice,7,5);
  const feet=[];
  for(const side of signs)for(const fore of [false,true]){
    const leg=joint('Little foot',trunk,.231*side,.14,fore?.289:-.184),b=shape(leg);
    b.ellipse(V(0,-.04,.026),V(.097,.107,.131),chestnut,11,7);
    for(let i=-1;i<=1;i++){
      b.ellipse(V(.044*i,-.079,.143-.023*abs(i)),V(.034,.049,.047),peach,7,5);
    }
    feet.push(leg);
  }
  const mesh=finish(parent);
  mesh.boundingSphere=new T.Sphere(V(0,.443,.161),1.062);mesh.frustumCulled=true;
  function pose(t,curl,sip,sneeze,step){
    const beat=2.97*t;
    back.scale.set(.941+.14*curl,1+.127*curl+.019*cos(beat),1.027-.107*curl);
    back.position.set(0,.421+.017*sin(beat)+.037*curl,-.056+.107*curl);
    back.rotation.x=.396*curl-.11*sip;
    neck.position.set(0,.47+.021*sin(beat)-.084*curl-.043*sip+.047*sneeze,.446-.091*curl+.046*sip);
    neck.rotation.set(.053+.052*sin(beat)*(1-.821*sip)+.233*curl+.337*sip-.213*sneeze,
      (1-sip)*.137*sin(1.116*t),.107*cos(1.669*t)*(1-sip));
    eyes.scale.y=.051+.949*s(abs(sin(1.413*t)),.027,.176)*(1-.961*max(sneeze,curl));
    nose.position.y=-.082+.014*sin(21.27*t)*(.47+.53*cos(beat));
    for(const [i,foot] of feet.entries()){
      foot.position.y=.139+.139*curl+step*.061*max(0,sin(12.166*t+((i%3)?PI:0)));
      foot.rotation.x=step*.237*cos(12.166*t+i*PI);
    }
  }
  return {mesh,nose,pose};
}

function teacup(root,mat){
  const b=new Bed();
  const profile=[[.011,.012,teal],[.187,.021,blue],[.297,.119,teal],[.296,.147,gold],
    [.263,.143,parchment],[.242,.107,ice],[.023,.059,blue]];
  b.sheet(28,6,(u,v)=>{
    const [w,y,c]=profile[Math.round(v*6)];
    return [V(w*cos(TAU*u),y,w*sin(TAU*u)),c];
  },true);
  for(let i=0;i<13;i++){
    const a=i*TAU/13;
    b.ellipse(V(.273*sin(a),.084,.273*cos(a)),V(.017,.023,.016),parchment,7,4);
  }
  b.ellipse(V(0,.11,0),V(.257,.017,.251),C(0x66ccee),21,7);
  return b.build(root,'A saucer of water',mat);
}
function bramble(anchor,low){
  const den=group(anchor,1.353,.021,6.021);den.name='Rose leaf hollow';
  const mat=enamel(),animal=hedgehog(den,low);
  shadow(den,0,.019,0,1.651,1.36,.47);
  const cover=new Bed();
  for(let j=0;j<31;j++){
    const a=j*2.401,r=.371+.147*sin(a*3);
    const p=V(cos(a)*r,.01+.007*(j%4),sin(a)*r);
    leaf(cover,p,a+.456*sin(j),.277+.231*sin(j*2.37)**2,.119,j%3?fern:chestnut,j%3?lime:amber);
  }
  const pile=cover.build(den,'Bramble’s leaves',mat);
  const dish=teacup(den,mat);dish.position.set(.626,.026,-.647);
  const wave=new T.Mesh(new T.TorusGeometry(.124,.008,5,24),
    new T.MeshBasicMaterial({color:0xfaffff,transparent:true,opacity:.64,depthWrite:false}));
  wave.rotation.x=-PI/2;wave.position.copy(dish.position);wave.position.y+=.133;den.add(wave);
  const petal=new Bed();
  petal.sheet(13,9,(u,v)=>{
    const w=.136*sin(PI*v)**.619*(2*u-1);
    return [V(w,.043*sin(PI*u),v*.196-.113),rose.clone().lerp(C(0xffc4cb),u)];
  });
  const pet=petal.build(den,'A tickly petal',mat);
  const nose=V(),temp=V();
  let awake=-100,nap=-40,drink=-100,tickle=-100,peek=-100,prior=-100,angle=0;
  let hint='Wait by the roses. Will Bramble peek out?';
  const isUp=()=>awake>nap;
  function tick(t,eye,age){
    den.visible=eye.distanceToSquared(den.position)<(low?18:25)**2;
    if(!den.visible)return;
    const dt=t-prior;prior=t;
    const sip=s(t-drink,.97,1.751)*(1-s(t-drink,3.194,3.883));
    const face=atan2(eye.x-den.position.x,eye.z-den.position.z);
    // Travel by the smaller yaw arc, including on the return approach
    // where the visitor and Maribel are on the far side of the saucer.
    const towards=atan2(dish.position.x,dish.position.z);
    const turn=s(t-drink,0,1.16)*(1-s(t-drink,3.63,4.81));
    const target=face+atan2(sin(towards-face),cos(towards-face))*turn;
    const delta=atan2(sin(target-angle),cos(target-angle));
    const moving=dt<.52?clamp(delta,-2.931*dt,2.931*dt):delta;
    angle+=moving;animal.mesh.rotation.y=angle;
    const curious=max(.614*sleep(t-peek,.71,1.526),age>=0?.484*sleep(age,.93,3.57):0);
    const curl=isUp()?1-s(t-awake,0,1.436):s(t-nap,0,.98)*(1-curious);
    const flutter=t-tickle,sneeze=sleep(flutter-1.097,.213,1.276);
    animal.pose(t,curl,sip,sneeze,min(1,abs(moving)/max(.003,2*dt)));
    pile.rotation.y=sin(t*11.26)*(.081*curious+.121*sneeze);
    wave.visible=sip>.59;wave.scale.setScalar(.31+1.39*((t*1.91)%1));
    pet.visible=flutter>=0&&flutter<3.634;
    if(pet.visible){
      animal.nose.getWorldPosition(nose);den.worldToLocal(nose);
      const settle=s(flutter,0,1.237),away=s(flutter,2.197,3.673);
      temp.copy(nose);temp.y+=.056+1.513*(1-settle)+.241*sin(PI*away);
      temp.x+=.341*(1-settle)*sin(flutter*5.33)-.511*away;
      temp.z+=.301*(1-settle)+.291*away;
      pet.position.copy(temp);pet.rotation.set(.17+.614*(1-settle),-.43,1.48*(1-settle)+4.42*away);
      pet.scale.setScalar(max(.012,1-s(away,.613,.97)));
    }
  }
  function choose(i,t){
    if(i<0||i>2)return;
    if(!isUp()){
      if(i===0){awake=t;hint='Bramble unrolls! Look at that tiny button nose.'}
      else if(i===1){peek=t;hint='A little sniff. Keep very still and Bramble will come out.'}
      else{peek=t;tickle=t;hint='A rose petal drifts down. Keep still and watch that nose.'}
    }else{
      if(t-awake<1.31||t-drink<3.79)return {game:true,text:'Give Bramble one more moment.'};
      if(i===0){drink=t;hint='A sip of fresh water. Watch for ripples in the saucer.'}
      else if(i===1){tickle=t;hint='A rose petal lands on that ticklish nose. Achoo!'}
      else{nap=t;peek=drink=tickle=-100;hint='A cosy ball of spines. Keep still to see Bramble again.'}
    }
    return event(hint,[392,523,330][i],i===2?[1.5,1.25,1]:[1,1.25,1.5,1.25]);
  }
  bind(animal.mesh,t=>choose(isUp()?1:0,t));
  bind(pet,t=>choose(1,t));bind(pile,t=>choose(isUp()?2:1,t));bind(dish,t=>choose(0,t));
  return {tick,gamePlay:{title:'Bramble',get prompt(){return hint},
    get choices(){return isUp()?['Fresh water','Petal tickle','Curl up']:['Keep still','Rustle leaves','Drop a petal']},choose}};
}
// Three individual chrysalises hang under a living arch. A single stroke
// ripples from each forewing to the hindwing as the butterfly takes off.
const species=['Monarch','Blue morpho','Birdwing'];
const dyes=[C(0xf57024),C(0x1193f0),C(0x25ca7b)];
function scales(){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.34});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 pattern;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npattern=uv;');
    shader.fragmentShader='varying vec2 pattern;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(pattern.x>1.5){
        float u=mod(pattern.x,2.), v=pattern.y;
        float b=step(3.5,pattern.x);
        float grain=sin(816.*u+3.*v)*(1.-smoothstep(.003,.011,fwidth(u)));
        float arch=.59+.082*cos(6.283*u)+.072*cos(u*28.);
        float scallop=.84+.041*sin(u*48.);
        float k=(u+.017*v*v)*8.;
        vec3 shade=diffuseColor.rgb*(.91+.113*cos(8.*u+3.*v)+.047*grain);
        vec3 dark=vec3(.029,.012,.046);
        float vein=abs(fract(k)-.5);
        float fw=clamp(fwidth(k),.002,.35);
        shade=mix(dark,shade,smoothstep(.028,.061+fw,vein));
        shade=mix(dark,shade,smoothstep(.012,.031,abs(v-arch)));
        shade=mix(shade,dark,smoothstep(scallop-.084,scallop,v));
        shade=mix(shade,dark,1.-smoothstep(.036,.083,min(u,1.-u)));
        float pearls=length(vec2((fract(k+.5)-.5)*1.33,(v-scallop-.046)*5.4));
        float spots=length(vec2((fract(u*21.)-.5)*.91,(v-.951)*8.1));
        float mark=min(pearls,spots+.049);
        shade=mix(shade,vec3(1.,.91,.69),1.-smoothstep(.13,.239+fw*.3,mark));
        float eye=length(vec2((u-.321)*1.41,(v-.671)*1.82))+1.-b;
        shade=mix(shade,dark,1.-smoothstep(.184,.219,eye));
        shade=mix(shade,vec3(1.,.434,.063),1.-smoothstep(.133,.167,eye));
        shade=mix(shade,dark,1.-smoothstep(.101,.123,eye));
        shade+=vec3(.163,.419,.714)*(1.-smoothstep(.057,.081,eye));
        diffuseColor.rgb=shade;
      }
    `).replace('#include <opaque_fragment>',`
      if(pattern.x>1.5){
        float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        outgoingLight=outgoingLight*.831+diffuseColor.rgb*(.377+.47*edge);
      }
      #include <opaque_fragment>
    `);
  };
  return mat;
}
function butterfly(parent,mat,id,low){
  const {joint,trunk,shape,finish}=rig(species[id],mat),body=shape();
  const shade=dyes[id];
  body.ellipse(V(0,-.121,.017),V(.067,.346,.081),(u,v)=>ink.clone().lerp(shade,.217+.14*sin(44*v)),13,17);
  body.ellipse(V(0,.131,.041),V(.111,.167,.126),ink,12,9);
  const wings=[];
  const head=joint('Palps',trunk,0,.307,.037),crown=shape(head);
  crown.ellipse(V(),V(.103,.096,.093),ink,13,9);
  for(const side of signs){
    crown.ellipse(V(side*.057,.024,.064),V(.051,.059,.041),C(0x411954),11,7);
    crown.ellipse(V(side*.041,.05,.093),V(.016,.02,.014),ice,8,5);
    const antenna=t=>V(side*(.039+.183*t),.057+.25*sin(t*1.416)+.097*t,.079+.081*t-.09*t*t);
    crown.tube(antenna,.012,ink,gold,5,11);
    crown.ellipse(antenna(1),V(.026,.049,.023),gold,7,5);
    for(let j=0;j<4;j++){
      body.ellipse(V(side*.057,-.093+.074*j,.104),V(.014,.021,.014),ice,6,4);
    }
    for(const hind of [false,true]){
      const wing=joint(hind?'Hindwing':'Forewing',trunk,side*.046,hind?.066:.143,hind?.003:.066);
      const skin=shape(wing);
      function edge(u,v){
        const a=hind?-1.483+1.791*u:-.217+1.163*u;
        const tail=hind&&id===2?.304*Math.exp(-((u-.29)**2)*109):0;
        const w=max(0,sin(u*PI))**(hind?.44:.587);
        const r=hind?(.421+.341*w+.039*sin(37*u)):(.321+(.647+.279*u)*w+.021*cos(38*u));
        return V(side*r*v*cos(a),r*v*sin(a)-tail*v,.141*sin(PI*v)+.027*v*sin(48*u)-.144*v*v);
      }
      skin.sheet(low?22:36,low?12:17,(u,v)=>{
        const mix=shade.clone().lerp(id===0?amber:id===1?C(0x37efea):lime,.216+.671*(1-v)**2);
        return [edge(u,v),mix,0,u+(hind?4:2),v];
      });
      wings.push({side,hind,wing});
    }
  }
  const mesh=finish(parent);mesh.boundingSphere=new T.Sphere(V(),1.831);mesh.frustumCulled=true;
  function flap(t,rate,open){
    for(const {side,hind,wing} of wings){
      const beat=TAU*2.48*t+.714*id+(hind?-.419:0);
      const spread=.223+.134*sin(1.691*t)+rate*(.241+.753*sin(beat));
      wing.rotation.set(.031*cos(beat),side*lerp(1.467,spread,open),side*(.073+.077*rate*sin(beat)));
      wing.scale.set(max(.191,open),.617+.383*open,.613+.387*open);
    }
    head.rotation.y=.21*cos(t*1.723);
  }
  return {mesh,flap};
}
function leafStand(parent,mat,holders){
  const b=new Bed(),base=V(3.763,.023,1.98);
  const spine=t=>V(3.763-2.87*t*t*t,2.997*sin(t*PI*.547),1.98-1.32*t);
  b.tube(spine,t=>.109-.082*t,fern,lime,9,26);
  b.ellipse(base,V(.628,.29,.637),fern,18,9);
  for(let j=0;j<16;j++){
    const a=2.4*j;
    leaf(b,base,a,.611+.326*sin(a*7)**2,.174,fern,lime);
  }
  for(let j=0;j<9;j++){
    const u=.121+.084*j;
    leaf(b,spine(u),j%2?2.937:.843,.681,.174,fern,lime);
  }
  for(const [i,p] of holders.entries()){
    const from=spine([.996,.899,.786][i]);
    b.tube(t=>from.clone().lerp(p,t),t=>.033-.019*t,fern,lime,6,7);
    for(const side of signs)leaf(b,from,side*1.57,.417,.151,fern,lime);
  }
  const flower=V(2.753,.921,1.41);
  b.tube(t=>base.clone().lerp(flower,t).add(V(0,.181*sin(PI*t),0)),.046,fern,lime,8,9);
  for(let j=0;j<16;j++){
    const a=j*2.4,k=.497-.011*j;
    b.sheet(6,9,(u,v)=>{
      const r=.026+v*k,d=a+.817*(u-.5)*sin(PI*v)**.714;
      const y=(.224+j*.01)*v+.043*sin(u*PI);
      return [V(r*cos(d),y,r*sin(d)).add(flower),rose.clone().lerp(peach,.617*v)];
    });
  }
  b.ellipse(flower.clone().add(V(0,.211,0)),V(.217,.179,.217),gold,13,7);
  return b.build(parent,'A flower for nectar',mat);
}
function chrysalis(parent,p,id,material,low){
  const cluster=group(parent,...p.toArray());
  const hue=dyes[id],husk=[];
  for(const side of signs){
    const b=new Bed();
    const point=(u,v)=>{
      const a=PI*u;
      const w=.023+.237*sin(PI*v)**.611*(.681+.614*v)+.014*cos(a*6)*sin(PI*v);
      return V(side*w*sin(a),-.919*v,w*cos(a));
    };
    b.sheet(low?11:17,low?14:22,(u,v)=>{
      const c=hue.clone().lerp(fern,.263+.144*cos(TAU*v*6)).lerp(ice,.51*s(v,.49,.981));
      return [point(u,v),c];
    });
    for(const j of [.171,.327,.639,.806])b.tube(t=>point(t,j+.043*sin(PI*t)),j===.639?.023:.011,amber,gold,5,13);
    for(let j=0;j<5;j++){
      const q=point(j*.2+.1,.581);
      b.ellipse(q,V(.031,.037,.036),gold,8,6);
    }
    husk.push(b.build(cluster,species[id]+' chrysalis',material));
  }
  return {cluster,husk};
}
function jewels(anchor,low){
  const root=group(anchor);root.name='Butterfly nursery';
  const mat=enamel(),membrane=scales();
  const hearts=[V(.751,2.502,.614),V(1.444,2.852,.634),V(2.129,2.481,.74)];
  const branch=leafStand(root,mat,hearts);
  const bugs=hearts.map((p,i)=>({...chrysalis(root,p,i,mat,low),...butterfly(root,membrane,i,low)}));
  const pos=V(),close=V();
  const first='Three tiny jewels! Which butterfly shall we follow?';
  let hint=first,active=-1,start=-100,flight=-100,fed=-100,visit=-100,other=-1,last=-100;
  function tick(t,eye,age,camera){
    root.visible=eye.distanceToSquared(hearts[1])<(low?22:31)**2;
    if(!root.visible)return;
    const dt=t-last;last=t;
    for(const [i,{cluster,husk,mesh,flap}] of bugs.entries()){
      const now=active===i,prior=i===other;
      const sec=t-start;
      const breeze=age>=0?sleep(age,1.491,7.113):0;
      cluster.rotation.z=(.044+.093*breeze)*sin(i+2.46*t);
      const parted=now?s(sec,0,.997):prior?1-s(sec,0,.77):0;
      for(let j=0;j<2;j++)husk[j].rotation.z=(j?1:-1)*.261*parted;
      mesh.visible=now||prior&&sec<.616;
      if(!mesh.visible)continue;
      if(prior){
        mesh.scale.setScalar(.69*max(.003,1-s(sec,0,.611)));continue;
      }
      // The wings inflate first, then open at the hinges. The oblique
      // flight plane leaves the central walkway and the guide free.
      const emerge=s(sec,.39,1.981),unfold=s(sec,1.423,3.537);
      const tour=t-flight,trip=s(tour,0,1.111)*(1-s(tour,5.383,6.894));
      const drink=t-fed,sip=s(drink,0,1.91)*(1-s(drink,4.45,6.337));
      const visitAge=t-visit,greet=s(visitAge,0,1.779)*(1-s(visitAge,4.814,6.516));
      const phase=TAU*s(tour,0,6.894);
      pos.copy(hearts[i]);pos.y-=.643+.861*emerge;
      pos.x=lerp(pos.x,1.519,emerge);
      pos.z+=.083*sin(2*t)*emerge;
      pos.y+=.147*sin(t*2.713)*unfold;
      pos.x+=1.489*trip*sin(phase);pos.y+=trip*(1.279-.71*cos(phase*2));pos.z+=2.731*trip;
      close.set(2.741,1.431,1.441);
      pos.lerp(close,sip);
      const narrow=camera?.aspect<.78;
      close.set(narrow?.076:hearts[1].x,0,hearts[1].z).sub(eye);
      close.y=0;
      if(close.lengthSq()<.04)close.set(0,0,1);
      close.normalize().multiplyScalar(narrow?3.217:2.456).add(eye);
      close.y+=.126*sin(2.71*t);
      pos.lerp(close,greet);
      mesh.position.copy(pos);
      const yaw=atan2(eye.x-pos.x,eye.z-pos.z),turn=atan2(sin(yaw-mesh.rotation.y),cos(yaw-mesh.rotation.y));
      const head=dt>.72||sec<.5?yaw:mesh.rotation.y+clamp(turn,-dt*2.07,dt*2.07);
      mesh.rotation.set(-.217+.093*sin(t*1.849)-.217*trip,head,.084*cos(2.13*t)+.314*trip*sin(phase),'YXZ');
      mesh.scale.setScalar(.712*max(.002,emerge));
      flap(t,.26+.64*max(trip,greet)+.237*breeze,unfold);
    }
  }
  function select(i,t){
    other=active===i?-1:active;
    active=i;start=t;flight=fed=visit=-100;
    hint=species[i]+'! Watch the soft wings unfold.';
    return event(hint,[523,659,784][i],[1,1.25,1.5,2]);
  }
  function choose(i,t){
    if(i<0||i>2)return;
    if(active===-1)return select(i,t);
    if(t-start<3.311)return {game:true,text:'Watch the wings open first.'};
    if(i===2){
      other=active;active=-1;start=t;hint=first;
    }else{
      if(t-max(visit,flight,fed)<6.727)return {game:true,text:'One moment. The butterfly is on its way back.'};
      if(i===0){flight=t;hint='First flight! Follow those wings around the flowers.'}
      else{visit=t;hint='Look closely at the markings and the two pairs of wings.'}
    }
    return event(hint,[587,659,392][i]);
  }
  for(const [i,{husk,mesh}] of bugs.entries()){
    for(const half of husk)bind(half,t=>i===active?choose(0,t):select(i,t));
    bind(mesh,t=>active===i?choose(1,t):select(i,t));
  }
  bind(branch,t=>{
    if(active===-1)return select(0,t);
    if(t-start<3.311||t-max(visit,flight,fed)<6.727)return {game:true,text:'Wait for the butterfly to settle.'};
    fed=t;hint='A little nectar to drink from the pink flower.';
    return event(hint,659);
  });
  return {tick,gamePlay:{title:'Chrysalises',get prompt(){return hint},
    get choices(){return active===-1?species:['First flight','Come closer','More jewels']},choose}};
}

export function gardenFriends(id,anchor,low){
  if(id===1)return bramble(anchor,low);
  if(id===4)return jewels(anchor,low);
  return null;
}
