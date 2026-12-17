// Write eight notes on the pearl thread. The three jellyfish pulse when
// their bell is played and the same pulses conduct the finished piece.
import * as T from 'three';
import {V,C,group,shadow,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {picked} from './little-friends.js?v=forest45';

const {PI,cos,sin,abs,max,min,atan2}=Math,{smoothstep:s}=T.MathUtils;
const {gold,cream,kelp,jade,ink,blush}={gold:C(0xffb741),cream:C(0xfff8cf),kelp:C(0x144f63),jade:C(0x28d89b),ink:C(0x190d31),blush:C(0xff6e80)};
const tones=[
  ['Blue',C(0x4864fa),C(0x27ffed),392],
  ['Rose',C(0xd82781),C(0xff8185),493.8833],
  ['Honey',C(0xec6a0b),C(0xffeb4b),587.3295]
];
const labels=[tones.map(q=>q[0]),['Play my tune','Add harmony','Start over']];
const intro='Write eight notes! Tap a jellyfish or pluck a kelp string.';
export const musicAt=V(18.284,-.49,30.72);
const yaw=atan2(16-musicAt.x,28-musicAt.z);
const scoreAt=t=>V(2.213*(t-.5),2.784+.243*(2*t-1)**2,-.184);
const homeAt=i=>V((i-1)*.98,i===1?1.659:1.822,.128);
const keyAt=i=>V((i-1)*.978,.608,.349);
function frame(stage,material,low){
  const b=new Bed();
  for(const d of [-1,1]){
    // A horn-shaped arch growing from kelp rootstock.
    const horn=t=>V(d*(1.153+.511*sin(PI*t)+.176*t**6),-.036+3.181*t,-.116-.17*sin(PI*t));
    b.tube(horn,t=>.071+.132*(1-t)**3,kelp,jade,10,26);
    for(let j=0;j<3;j++){
      const a=TAU*j/3;
      b.tube(t=>{
        const r=.071+.132*(1-t)**3;
        return horn(t).add(V(r*cos(a+8.117*t),0,r*sin(a+8.117*t)));
      },.018,gold,cream,5,24);
    }
    for(let j=0;j<11;j++){
      const p=horn((j+.35)/12);
      const h=.379+.267*cos(17.73*j)**2;
      const side=d===1?0:PI;
      b.leaf(p,side+.773*cos(j*1.33),.274,h,.107,kelp,j%3?jade:gold,0,low?5:9);
      if(j%3===2){
        const bud=p.clone().add(V(d*.27,h*.67,0));
        b.tube(t=>p.clone().lerp(bud,t),.019,jade,cream,4,4);
        b.ellipse(bud,V(.091,.115,.097),cream,8,6);
      }
    }
    b.ellipse(horn(1),V(.119,.156,.133),gold,12,8);
    b.tube(t=>V(d*(1.347+.138*cos(t*TAU)),3.289+.203*sin(t*TAU),-.144),.021,gold,cream,6,18);
    b.ellipse(V(1.347*d,3.289,-.144),V(.092,.144,.066),cream,10,8);
  }
  for(const d of [-1,1]){
    b.tube(t=>scoreAt((d+1)/2).lerp(V(d*1.356,3.134,-.112),t),.026,cream,gold,5,4);
  }
  b.tube(scoreAt,.029,gold,cream,6,25);
  for(let j=0;j<8;j++){
    const p=scoreAt(j/7);
    b.tube(t=>p.clone().add(V(.108*cos(t*TAU),.108*sin(t*TAU),.018)),.026,gold,cream,6,17);
  }
  b.tube(t=>V((t-.5)*2.491,.194+.123*sin(t*PI),0),.216,kelp,jade,10,21);
  for(let i=0;i<3;i++){
    const p=keyAt(i),c=tones[i][1],f=tones[i][2];
    b.ellipse(p.clone().add(V(0,-.294,-.206)),V(.394,.304,.226),(_,t)=>kelp.clone().lerp(c,t),13,8);
    for(let j=-8;j<=8;j++){
      const a=j*.144;
      const stalk=t=>V(p.x+.478*t*sin(a),p.y-.242+.536*t*cos(a),p.z-.081-.181*t+.081*sin(t*PI));
      b.tube(stalk,t=>.064*t+.012,c,f,5,6);
      if(!(j%2))b.ellipse(stalk(1),V(.046,.047,.042),cream,6,5);
    }
    const jewelU=t=>V(p.x+.311*cos(t*TAU),p.y-.283+.218*sin(t*TAU),p.z-.014);
    b.tube(jewelU,.022,gold,cream,6,24);
    for(let j=0;j<7;j++){
      const a=PI*(.103+.794*j/6),x=.221*cos(a),y=-.271-.149*sin(a);
      b.ellipse(p.clone().add(V(x,y,-.007)),V(.032,.033,.032),cream,7,5);
    }
    for(let j=0;j<9;j++){
      b.leaf(p.clone().add(V(0,-.656,-.403)),j*2.373,.378,.391,.096,kelp,jade);
    }
  }
  b.build(stage,'Kelp lyre',material);
  shadow(stage,0,.011,.016,4.271,1.989,.471);
}
function jelly(stage,mat,i,low){
  const [name,pink,foam]=tones[i],home=homeAt(i);
  const body=group(stage);body.name=name+' jellyfish';
  const pom=new Bed();
  const bell=(u,v)=>{
    const a=u*TAU,b=v*PI*.574;
    const r=(.393+.022*sin(a*12)*v**3)*sin(b);
    return V(r*cos(a),.392*cos(b)+.017*sin(12*a)*v**3,r*sin(a));
  };
  // Two lacy, ruffled skirts under a glassy umbrella.
  for(let layer=0;layer<2;layer++){
    pom.sheet(low?64:96,8,(u,v)=>{
      const a=u*TAU,r=(.239+.166*v+.024*v*cos(8*a))*(layer?.957:1.061);
      const y=-.086-.093*v-.049*layer+.039*cos(8*a+layer*1.324)*v;
      return [V(r*cos(a),y,r*sin(a)),pink.clone().lerp(layer?foam:cream,.21+.73*v)];
    },true);
  }
  pom.ellipse(V(0,.082,0),V(.331,.282,.323),(_,v)=>pink.clone().lerp(foam,.741*v),low?14:21,10);
  pom.ellipse(V(0,-.116,0),V(.208,.196,.213),cream,11,8);
  for(let j=0;j<12;j++){
    const u=(j+.111)/12;
    pom.tube(v=>bell(u,v),t=>.009+.009*t,pink,cream,4,9);
    for(const h of [.189,.521,.827]){
      const p=bell(u+.031,h),w=.013+.013*sin(j*.412+h*TAU)**2;
      pom.ellipse(p,V(w,w,w),cream,6,4);
    }
    const p=bell(u,1).add(V(0,-.033,.043*sin(u*TAU)));
    pom.ellipse(p,V(.033,.042,.033),foam,6,4);
  }
  pom.build(body,name+' lace and pearls',mat);
  const dome=new Bed();
  dome.sheet(low?36:60,14,(u,v)=>[bell(u,v),pink.clone().lerp(foam,.612+.193*cos(12*TAU*u)-.342*v)],true);
  const film=mat.clone();film.transparent=true;film.opacity=.577;film.depthWrite=false;
  film.roughness=.138;film.emissive.copy(foam).multiplyScalar(.126);film.forceSinglePass=true;
  dome.build(body,name+' glass bell',film);
  const face=new Bed(),eyes=new Bed();
  for(const d of [-1,1]){
    eyes.ellipse(V(.154*d,0,.351),V(.055,.074,.041),ink,10,8);
    eyes.ellipse(V(.149*d,.034,.389),V(.018,.022,.012),cream,8,6);
    eyes.ellipse(V(.163*d,-.016,.393),V(.009,.009,.007),cream,6,5);
    face.ellipse(V(.224*d,.047,.336),V(.052,.028,.023),blush,9,6);
  }
  face.tube(t=>V(.112*(t-.5),.041+.024*(2*t-1)**2,.408),.011,ink,ink,5,7);
  face.build(body,name+' smile',mat);
  const blink=eyes.build(body,name+' eyes',mat);blink.position.y=.117;
  // Position-based waves travel down each arm. Growth stores the distance
  // from the bell, so the ends stream freely and the roots stay attached.
  const veil=new Bed();
  for(let j=0;j<11;j++){
    const angle=TAU*j/11,r=j%3?.188:.269;
    const drop=.573+.287*sin(j*1.147)**2;
    const bend=t=>{
      const a=angle+.431*t*t*sin(j*2.64)+.133*sin(9.11*t+1.712*j);
      const k=r*(1+.173*sin(t*PI*4));
      return V(k*cos(a),-.11-drop*t,k*sin(a));
    };
    if(j%3){
      veil.tube(bend,t=>.022-.013*t,pink,cream,5,low?9:16,1);
      veil.ellipse(bend(1),V(.031,.041,.033),foam,6,5,1);
    }else{
      veil.sheet(4,low?14:23,(u,v)=>{
        const p=bend(v),w=(u-.5)*(.131-.068*v)*(1+.28*cos(v*TAU*6));
        const a=angle+8.71*v;
        return [p.add(V(w*cos(a),.033*cos(a)*abs(w),w*sin(a))),pink.clone().lerp(foam,.269+.66*v),v*v];
      });
    }
  }
  const wave=mat.clone(),clock={value:0},accent={value:0};
  wave.onBeforeCompile=shader=>{
    shader.uniforms.seaTime=clock;shader.uniforms.accent=accent;
    shader.vertexShader='uniform float seaTime,accent;attribute float growth;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float a=seaTime+position.y*5.+position.z*3.;
        float w=growth*(1.+.69*accent);
        transformed.x+=.141*sin(a)*w;
        transformed.y+=.062*cos(a*.81)*w;
        transformed.z+=.091*cos(a+position.x*2.)*w;
      `);
  };
  veil.build(body,name+' drifting ribbons',wave);
  const key=keyAt(i),bellKey=new Bed();
  bellKey.ellipse(V(),V(.198,.197,.171),(_,v)=>pink.clone().lerp(foam,.132+.83*v),14,9);
  bellKey.tube(t=>V(.204*sin(t*TAU),.204*cos(t*TAU),.007),.027,cream,gold,6,21);
  const button=bellKey.build(stage,name+' string',mat);
  button.position.copy(key);
  const line=new Bed();
  line.tube(t=>V(0,t,0),.018,gold,cream,5,4);
  const string=line.build(stage,'Vibrating '+name,mat),direction=V(),up=V(0,1,0);
  string.position.copy(key);
  const point=V(),handle=V();
  let last=-100;
  function tick(t,dance){
    const age=t-last,beat=s(age,0,.149)*(1-s(age,.19,.627));
    const wave=t*2.617+i*2.774;
    const propulsion=.066*sin(wave)+beat*.227;
    body.position.copy(home);
    body.position.y+=.119*sin(wave-.631)+.203*beat+.124*dance*cos(t*3.731+i*.812);
    body.position.x+=.052*cos(wave*.761)+.087*dance*sin(2.913*t);
    body.position.z+=.051*cos(wave)+.13*beat;
    body.rotation.set(.082*cos(wave),.169*sin(wave*.527)+.103*dance,.104*cos(wave)+dance*.193*sin(t*4.23+i));
    body.scale.set(1-propulsion,1+propulsion*.613,1-propulsion*.467);
    blink.scale.y=1-.931*max(s(cos(wave*.53),.979,.998),beat);
    accent.value=beat;clock.value=t*3.244+i*TAU/3;
    button.scale.setScalar(1+.241*beat);
    button.rotation.z=.317*beat*sin(17.426*t);
    direction.copy(body.position).sub(key);
    string.scale.y=direction.length()-.203;
    string.quaternion.setFromUnitVectors(up,direction.normalize());
    body.getWorldPosition(point);button.getWorldPosition(handle);
  }
  function sing(t){last=t}
  return {point,handle,tick,sing};
}
export function concert(parent,{low,sound}){
  const stage=group(parent,...musicAt.toArray());stage.rotation.y=yaw;stage.name='Moonbell trio';
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.37});
  frame(stage,mat,low);
  const players=tones.map((_,i)=>jelly(stage,mat,i,low));
  const beads=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({roughness:.179}),8);
  stage.add(beads);beads.name='Eight note pearls';beads.frustumCulled=false;
  const matrix=new T.Matrix4(),aim=V(),score=[];
  const points=Array.from({length:8},(_,j)=>scoreAt(j/7));
  const empty=C(0x113d6a);
  let start=-100,step=8,harmony=false,prompt=intro;
  const stored='vale.moonbells.1';
  try{
    const song=JSON.parse(localStorage.getItem(stored));
    if(Array.isArray(song)&&song.length===8&&song.every(n=>Number.isInteger(n)&&n>=0&&n<=2)){
      score.push(...song);
      prompt='Your jellyfish remember your tune. Shall we play it?';
    }
  }catch{/* Silent storage keeps the instrument playable. */}
  function tick(t,eye){
    stage.visible=musicAt.distanceToSquared(eye)<(low?19:28)**2;
    if(!stage.visible){step=8;start=-100;return}
    const age=t-start,beat=harmony?.422:.512;
    const count=Math.floor(age/beat);
    const dance=s(age,-.013,.416)*(1-s(age,beat*7.882,beat*8.957));
    if(step<8&&count>=step){
      if(count<8){
        const i=score[count],q=players[i],hz=tones[i][3];
        q.sing(t);aim.copy(q.point).lerp(eye,.73);
        sound?.sing?.(aim.clone(),hz,[1],.197);
        if(harmony)sound?.sing?.(aim.clone(),hz*.5,[1,1.5],.112);
      }
      step=min(8,count+1);
    }
    for(const q of players)q.tick(t,dance);
    for(let i=0;i<8;i++){
      const now=step===i+1&&age<beat*(i+1);
      const r=now?.137:score[i]!==undefined?.113:.072;
      matrix.makeScale(r,r,r).setPosition(points[i]);
      beads.setMatrixAt(i,matrix);
      beads.setColorAt(i,score[i]===undefined?empty:tones[score[i]][now?2:1]);
    }
    beads.instanceMatrix.needsUpdate=beads.instanceColor.needsUpdate=true;
  }
  function note(i,t){
    players[i].sing(t);
    return {at:players[i].point.clone(),hz:tones[i][3],notes:[1],text:prompt};
  }
  function choose(i,t){
    if(!Number.isInteger(i)||i<0||i>2)return;
    if(score.length<8){
      score.push(i);
      if(score.length===8)try{localStorage.setItem(stored,JSON.stringify(score))}catch{}
      prompt=score.length===8?'Eight notes! Listen to your tune on its own or with a bass part.':
        score.length+' of 8. What should the next note be?';
      return note(i,t);
    }
    if(i===2){
      try{localStorage.removeItem(stored)}catch{}
      score.length=0;start=-100;step=8;prompt=intro;
      return {text:prompt};
    }
    harmony=i===1;start=t;step=0;
    prompt=harmony?'Listen for the deeper notes with your tune.':'Watch the colors. Here comes your song!';
    return {text:prompt};
  }
  function touch({ray},t){
    if(!stage.visible)return;
    const n=picked(ray,players.flatMap(p=>[[p.point,.433],[p.handle,.328],[p.point.clone().lerp(p.handle,.523),.266]]));
    if(n>=0){
      const i=Math.floor(n/3);
      return score.length<8?choose(i,t):note(i,t);
    }
    if(score.length===8&&picked(ray,points.map(p=>[stage.localToWorld(p.clone()),.158]))>=0)return choose(0,t);
  }
  return {tick,touch,gamePlay:{title:'Jellyfish trio',musical:true,choose,get choices(){return labels[score.length===8?1:0]},get prompt(){return prompt}}};
}
