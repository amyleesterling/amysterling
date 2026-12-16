// Wild rose thickets along the rapids, alder and spruce at the skyline.
// The same ground triangles are sampled here as in the terrain renderer,
// including the steeper edges above the stream and below the falls.
import * as T from 'three';
import {V,C,PI,TAU,cos,sin,abs,lerp,hypot,s,seed,
  bank,ground,reach,pathGap,sites,cherries,boulders,spans} from './wildrose-plan.js?v=falls11';
import {Bed,plots,softPetals} from './hollow-botany.js?v=honey43';

const pine=C(0x114135),shadow=C(0x082e32),needle=C(0x337856),light=C(0x709646);
const bark=C(0x503226),earth=C(0x603421),larch=C(0xc5d75b),sun=C(0xf7b443),milk=C(0xfff6e4);
const rosebud=C(0xf19da9),leaf=C(0x6ab635),fern=C(0x2e6e34),dark=C(0x17422f);

function soil(root){
  const {geometry}=root.getObjectByName('Woodland trails');
  const h=geometry.attributes.position,row=Math.round(Math.sqrt(h.count)),m=row-1,scale=m/204;
  return (x,z)=>{
    const u=(x+102)*scale,v=(z+107)*scale;
    if(u<0||u>=m||v<0||v>=m)return ground(x,z);
    const i=Math.floor(u),j=Math.floor(v),a=j*row+i;
    const dx=u-i,dz=v-j;
    return dx+dz<=1?(1-dx-dz)*h.getY(a)+dx*h.getY(a+1)+dz*h.getY(a+row):
      (dx+dz-1)*h.getY(a+row+1)+(1-dx)*h.getY(a+row)+(1-dz)*h.getY(a+1);
  };
}
export function spruce(low){
  const b=new Bed(),rand=seed(47119),n=low?41:61;
  b.tube(t=>V(.017*sin(t*4.3),t,0),t=>.022-.02*t,bark,pine,5,5);
  for(let i=0;i<n;i++){
    const f=i/n,h=.237+.719*f,a=i*2.399+rand(-.231,.231);
    const l=(.246-.194*f)*rand(.721,1.117),w=l*rand(.421,.791);
    const hue=needle.clone().lerp(light,rand(.02,.34)).multiplyScalar(rand(.93,1.412));
    const curl=rand(-.39,.11),tilt=rand(-.23,.21);
    b.sheet(low?3:5,2,(u,v)=>{
      const k=2*u-1,edge=1-.26*abs(k);
      const width=k*w*v,dist=l*v*(edge+.112*sin(31*u+i));
      const pos=V(.017*sin(h*4.3)+dist*cos(a)-width*sin(a),
        h+.031+dist*curl+.52*v*(.13-l)+abs(k)*tilt*w-.029*abs(k)-.053*sin(PI*v),
        width*cos(a)+dist*sin(a));
      const c=shadow.clone().lerp(hue,.113+.779*v+.107*abs(k));
      return [pos,c];
    });
  }
  return b.geometry();
}

function alder(low){
  const b=new Bed(),rand=seed(97613);
  b.tube(t=>V(.028*sin(3.1*t),.82*t,0),t=>.031-.029*t,bark,earth,6,4);
  for(let j=0;j<8;j++){
    const a=j*2.399,r=j===0?0:rand(.113,.256),p=V(r*cos(a),.806-r*rand(.63,1.091),r*sin(a));
    const k=rand(.194,.287);
    b.tube(t=>V(0,.21,0).lerp(p,t).add(V(.046*sin(t*PI),.07*sin(t*PI),0)),t=>.022-.016*t,bark,earth,4,2);
    const tint=needle.clone().lerp(larch,rand(.19,.64));
    b.sheet(low?8:12,low?4:6,(u,v)=>{
      const a=TAU*u,z=PI*(v-.5),span=k*cos(z)*(.86+.24*sin(6*a+4*z)+.166*cos(9*a+z));
      const color=pine.clone().lerp(tint,s(v,.094,1.)*rand(.72,1.31));
      return [p.clone().add(V(span*sin(a),k*sin(z)+.021*sin(6*a+z),span*cos(a))),color];
    },true);
  }
  return b.geometry();
}
function hillsides(batch,y,low,rand){
  const shrubs=[],trees=[];
  for(let i=0;i<(low?131:192);i++){
    const a=i*2.399;
    const r=reach(cos(a),sin(a)-5)+rand(.031,4.251);
    for(let j=0;j<(low?2:3);j++){
      const h=rand(2.47,5.93)+(j===0?3.03:0);
      const x=(r+.374*j)*cos(a)+j*.827,z=(r+.771*j)*sin(a)-5;
      const front=rand()<.41;
      const group=front?shrubs:trees;
      group.push([x,y(x,z)-.671,z,[h*rand(.79,1.11),h,h],a,front?(i%7?0xe7ffcc:0xffca85):(i%3?0xafebd7:0xc4c6cd)]);
    }
  }
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.96});
  batch.add('Alder ravines',alder(true),material,shrubs,low?79:103);
  batch.add('Spruce ridgeline',spruce(true),material,trees,low?88:108);
}
// Curved sepal cups carry the colour; a very small golden eye caps
// each daisy. Stems and leaves share the same breeze as the tall briars.
function daisies(low){
  const b=new Bed();
  for(let j=0;j<(low?3:4);j++){
    const a=j*2.399,h=.581+.148*sin(j*3.81),r=.244-.127*cos(j*4.1);
    const foot=V(.784*r*cos(a),-.077,.784*r*sin(a)),cap=V(r*cos(a),h,r*sin(a));
    b.tube(t=>foot.clone().lerp(cap,t),.012,fern,fern,3,1,.3);
    b.sheet(low?10:14,1,(u,v)=>{
      const a=TAU*u,rad=v*(.126+.048*cos(5*a+2*j));
      return [cap.clone().add(V(rad*sin(a),.047*v+.024*sin(a)*v,rad*cos(a))),
        rosebud.clone().lerp(milk,v),.3];
    },true);
    if(!low)b.ellipse(cap.clone().add(V(0,.024,0)),V(.031,.021,.031),sun,5,2,.3);
  }
  for(let i=0;i<6;i++){
    const a=2.399*i,r=.429+.164*sin(a*4.2);
    b.sheet(1,2,(u,v)=>{
      const k=(u-.5)*.124*(1-v*v),d=r*(.112+.826*v);
      return [V(d*cos(a)-k*sin(a),.367*v+.131*sin(v*PI)-.027,d*sin(a)+k*cos(a)),fern.clone().lerp(leaf,v),.21*v];
    });
  }
  return b.geometry();
}
function hedge(low){
  const b=new Bed();
  b.sheet(low?11:17,5,(u,v)=>{
    const a=TAU*u,n=PI*(v-.5)*.991,r=cos(n)*(.554+.123*cos(5*a+2*n)+.041*sin(11*a));
    return [V(r*cos(a),.096+.317*sin(n),r*sin(a)),dark.clone().lerp(fern,.55*v*v),.11*v];
  },true);
  for(let j=0;j<(low?13:21);j++){
    const a=j*2.399,r=.681+.22*sin(3*a);
    const y=.489+.213*sin(1.941*j),tip=V(.741*r*cos(a),y,.741*r*sin(a));
    const tint=fern.clone().lerp(larch,.126+.347*y);
    b.leaf(V(.192*cos(a),.111,.192*sin(a)),a,r*.91,y-.027,.183,dark,tint,.139,3);
    if(j%3===0){
      const p=tip.clone().add(V(0,.026,0));
      b.tube(t=>V(0,.171,0).lerp(p,t),.015,fern,leaf,3,2,.128);
      const c=(j%2?rosebud:milk);
      b.sheet(low?10:14,2,(u,v)=>{
        const t=TAU*u,r=v*(.134+.039*cos(5*t));
        return [p.clone().add(V(r*cos(t),.053*v+.074*v*cos(t+a),r*sin(t))),rosebud.clone().lerp(c,.93*v),.13];
      },true);
      b.ellipse(p,V(.028,.043,.031),sun,5,3,.13);
    }
  }
  return b.geometry();
}
function reeds(){
  const b=new Bed();
  for(let j=0;j<13;j++){
    const a=j*2.399,r=.233+.125*sin(a*3),h=.669+.313*cos(a*1.47);
    b.sheet(1,3,(u,v)=>{
      const k=(u-.5)*.128*(1-v**3),d=r*(.627+.837*v*v);
      return [V(d*cos(a)-k*sin(a),h*v-.137,d*sin(a)+k*cos(a)),dark.clone().lerp(larch,.73*v),.36*v];
    });
    if(j%5===0){
      const p=V(.716*r*cos(a),h,.716*r*sin(a));
      b.tube(t=>p.clone().add(V(.057*t,.211*t-.097,0)),t=>.029+.01*sin(PI*t),earth,sun,5,4,.36);
    }
  }
  return b.geometry();
}

function blocked(x,z){
  if(x>-21&&x<-5&&z<-61&&z>-72)return true;
  for(const q of spans)if(abs(x-q.x)<(q.axis?q.half+.29:q.len)&&abs(z-q.z)<(q.axis?q.len:q.half+.29))return true;
  return false;
}

export function valley(parent,{low},state){
  const batch=plots(parent),y=soil(parent),rand=seed(2723812);
  const meadow=softPetals(state.clock);
  hillsides(batch,y,low,rand);
  const small=[],tall=[],rushes=[];
  const hues=[0xffeec4,0xffcadf,0xfffffd,0xc7c6ff,0xffbc9b];
  function fringe(x,z,v){
    const d=hypot(x,z+5),dist=pathGap(x,z);
    if(d<6.48||blocked(x,z)||dist<.971)return;
    const edge=bank(x,z);
    if(edge<-.237)return;
    const h=y(x,z);
    if(edge<.97){
      if(v<.63)rushes.push([x,h-.04,z,rand(.351,1.164),rand(0,TAU)]);
      return;
    }
    if(hypot(x+46,z-31)<3.471||hypot(x-37,z-21)<3.126)return;
    const height=rand(.426,.893)*(.77+.366*sin(.19*x-.32*z)**2);
    const tint=hues[Math.floor(rand(0,hues.length))];
    if(dist>2.221&&v<.133&&d>7.258&&sites.every(({entry:[a,b]})=>hypot(x-a,z-b)>3.946)){
      tall.push([x,h-.041,z,height*1.619,rand(0,TAU),tint]);
    }else{
      small.push([x,h-.021,z,height,rand(0,TAU),tint]);
    }
  }
  for(let i=0;i<(low?2744:3831);i++){
    const x=rand(-76,76),z=rand(-83,71);
    const n=pathGap(x,z)<3.47?5:2;
    for(let j=0;j<n;j++)fringe(x+rand(-.861,.861),z+rand(-.796,.796),rand());
  }
  for(const [x,z] of [...cherries,...sites.map(q=>q.entry),...boulders]){
    for(let k=0;k<(low?9:16);k++){
      const a=2.399*k,h=rand(.782,3.96);
      fringe(x+h*cos(a),z+h*sin(a),rand()*1.083);
    }
  }
  for(let i=0;i<(low?2047:3217);i++){
    const x=rand(-58,56),z=rand(-59,69),d=bank(x,z);
    if(d>2.23||d<-.687||blocked(x,z))continue;
    for(let j=0;j<3;j++)fringe(x+rand(-.427,.527),z+rand(-1,.99),rand()*.447);
  }
  // A higher density along the paths catches the low camera in a saddle.
  for(let j=0;j<(low?331:578);j++){
    const x=rand(-8.331,8.331),z=rand(-2.3,10.371);
    if(hypot(x,z+5)<5.983||blocked(x,z)||bank(x,z)<.648||pathGap(x,z)<.833)continue;
    small.push([x,y(x,z)-.042,z,rand(.171,.611),rand(0,TAU),hues[j%5]]);
  }
  batch.add('Spray of daisies' ,daisies(low),meadow,small,low?14:19);
  batch.add('Rose hedge',hedge(low),meadow,tall,low?22:34);
  batch.add('Bullrushes',reeds(),meadow,rushes,low?22:32);
  return (t,eye,camera)=>batch.update(eye,camera);
}
