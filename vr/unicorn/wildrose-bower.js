// The rock garden behind the curtain, climbing roses on the stair
// and a garland of warm woodland flowers over Foxglove Hollow.
import * as T from 'three';
import {group,halo} from '../cretaceous/field.js';
import {Bed,softPetals} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,sin,cos,pow,abs,s,seed,arborPosts} from './wildrose-plan.js?v=falls11';
import {rose} from './wildrose-woods.js?v=forest45';

const dark=C(0x123f35),moss=C(0x3f7928),lime=C(0xadde6a),wood=C(0x704924),bark=C(0x4b2619);
const blue=C(0x1d609c),petal=C(0xf5669a),cream=C(0xfffae5),pearl=C(0xdafcff),honey=C(0xffb33d);
const copper=C(0xa8432d),purple=C(0x6c35cd),jade=C(0x30c2bc),lilac=C(0xbd8cfe);
function garland(b,path,n,r,rand){
  b.tube(path,t=>r*(.213+.789*abs(cos(PI*t))),wood,moss,6,n);
  for(let j=0;j<n;j++){
    const p=path(rand()),a=j*2.399;
    b.leaf(p,a,rand(.211,.412),rand(-.319,.199),rand(.061,.176),dark,lime,.176,4);
    if(j%5===0)rose(b,p,rand(.112,.226),V(rand(-.467,.467),rand(.214,.893),.713).normalize(),j%2===0,0);
  }
}

function crystal(b,p,h,r,a,color){
  const shift=V(h*sin(a),h*cos(a),.12*h);
  b.sheet(6,4,(u,v)=>{
    const i=Math.round(4*v),angle=TAU*u+.53;
    const q=[0,.231,.769,.858,1][i],w=r*[.773,.961,1,.864,.01][i];
    const pos=p.clone().addScaledVector(shift,q).add(V(w*cos(angle)*cos(a),-w*cos(angle)*sin(a),w*sin(angle)));
    return [pos,blue.clone().lerp(color,.341+.619*q).lerp(pearl,q**5).multiplyScalar(.817+.317*sin(angle*3))];
  },true);
}
function blossom(b){
  for(let row=0;row<4;row++)for(let j=0;j<8;j++){
    const a=TAU*j/8+row*.491;
    const tip=petal.clone().lerp(cream,.767-.149*row);
    b.sheet(8,9,(u,v)=>{
      const w=(u-.5)*(.891-.114*row)*(.087+pow(sin(PI*v),.613));
      const y=.163*v+.497*v*v+.076*abs(w)+.061*row;
      const r=.091+.193*sin(PI*v)+(.932-.183*row)*v;
      const c=purple.clone().lerp(petal,s(v,0,.671)).lerp(tip,s(v,.51,1));
      return [V(r*cos(a)-w*sin(a),y,r*sin(a)+w*cos(a)),c];
    });
  }
  for(let j=0;j<14;j++){
    const a=TAU*j/14;
    const path=t=>V(.211*t*cos(a),.161+.729*t,.211*t*sin(a));
    b.tube(path,.015,honey,cream,4,4);b.ellipse(path(1),V(.034,.051,.034),honey,6,4);
  }
}
function rockGarden(parent,{low},state,rand){
  const spring=group(parent,-13.17,6.132,-68.71),b=new Bed(),stem=new Bed();
  const gems=new Bed(),gemMaterial=new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.139,metalness:.247,emissive:0x311446,flatShading:true
  });
  spring.name='Rainwing’s secret spring';
  for(const d of [-1,1]){
    for(let j=0;j<7;j++){
      const h=j%3===1?1.632:.653,r=rand(.381,.717),x=(1.241+j*.642)*d;
      const q=V(x,.227,.219*cos(j));
      for(let k=0;k<4;k++)crystal(gems,q.clone().add(V(rand(-.191,.323),0,rand(-.294,.376))),
        rand(.421,.961)*h,r*rand(.134,.374),rand(-.516,.496),[jade,purple,lilac][(k+j)%3]);
      b.ellipse(q,V(r,rand(.294,.513),r*.764),(_,v)=>dark.clone().lerp(moss,v*v),11,6);
      for(let k=0;k<9;k++){
        b.leaf(q,k*2.399,.774,rand(.17,.618),rand(.093,.173),dark,rand()<.5?jade:lime,.21,5);
      }
    }
    for(let j=0;j<3;j++){
      const path=t=>V(d*(4.17+1.491*j+.374*sin(9.34*t)-3.64*t*t),.39+4.838*t,-.437-.421*cos(11.3*t)+.168*j);
      stem.tube(path,t=>.297-.231*t,wood,dark,9,23);
      garland(b,path,41,.14,rand);
      const spray=t=>V(d*(1.411*j+1.017+.327*cos(9.113*t)),4.68-2.872*t,-.149+.257*sin(6.33*t));
      stem.tube(spray,t=>.033-.024*t,fern,blue,5,17);
      for(let k=0;k<26;k++){
        const t=k/26,h=.121-.087*t,p=spray(t);
        const flower=V(.142*cos(k*2.399),-.065,.142*sin(2.399*k)).add(p);
        b.leaf(p,k*2.399,.163,-.114,.054,moss,jade,.061,3);
        b.ellipse(flower,V(h,.147,h),(_,v)=>purple.clone().lerp(lilac,(1-v)**.31),6,4,.071);
      }
    }
  }
  const lintel=t=>{
    const x=-4.97+9.94*t;
    return V(x,5.228+.091*cos(7*PI*t),-.564+.112*(abs(x)-.56));
  };
  stem.tube(lintel,t=>.174+.066*cos(6*PI*t),wood,dark,7,26);
  garland(b,lintel,61,.097,seed(27433));
  // Back the stone joints with a second layer, then run tiny ferns
  // across the foot of the mossy shelf.
  stem.sheet(46,11,(u,v)=>{
    const x=(u-.5)*19.67,vein=sin(5*x+.66*v)+.56*sin(x*9-v);
    return [V(x,v*7.661-.137,-2.118+.781*vein),
      dark.clone().lerp(blue,.275+.17*vein).multiplyScalar(.36+.041*vein)];
  });
  for(let j=0;j<(low?63:104);j++){
    const x=rand(-6.28,6.21),p=V(x,-.017,.487+.451*cos(1.075*x)+rand(-.161,.134));
    for(let k=0;k<5;k++){
      b.leaf(p,k*2.399+.794*j,.474,rand(.117,.451),.067,dark,rand()<.46?jade:lime,.13,3);
    }
    if(j%4===0)rose(b,p.clone().add(V(0,.127,.107)),.154,V(.12,.643,.743),j%3===0,0);
  }
  for(let j=0;j<41;j++){
    const a=2.399*j,r=rand(.081,1.163);
    const p=V(r*cos(a),.187,r*sin(a)*.67+.287);
    b.leaf(p,a,.791,rand(.181,.837),.18,dark,j%3===0?jade:lime,.164,6);
    if(j%3===0)crystal(gems,p,rand(.41,.83),.097,.62*cos(a),jade);
  }
  b.ellipse(V(0,.316,0),V(1.257,.461,.786),(_,v)=>dark.clone().lerp(moss,v),19,8);
  b.build(spring,'Wisteria in the rock garden',softPetals(state.clock));
  stem.build(spring,'Blue willow',new T.MeshStandardMaterial({vertexColors:true,roughness:.793,side:T.DoubleSide}));
  gems.build(spring,'Heartstones',gemMaterial);
  const cup=new Bed();blossom(cup);
  const petals=cup.build(spring,'Lotus of the spring',new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x4f1933}));
  petals.position.set(0,.569,.27);
  const pearlLight=new T.Mesh(new T.SphereGeometry(.219,18,12),new T.MeshStandardMaterial({
    color:0xfbf0f8,emissive:0xff7843,roughness:.147,metalness:.131
  }));
  pearlLight.name='A drop of gold';spring.add(pearlLight);
  const glow=new T.Sprite(new T.SpriteMaterial({map:halo([[0,1],[.31,.573],[1,0]]),color:0xffc975,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false,opacity:.593}));
  spring.add(glow);
  const fireflies=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),low?22:66);
  fireflies.name='Pearl light';spring.add(fireflies);fireflies.frustumCulled=false;
  const matrix=new T.Matrix4();
  for(let j=0;j<fireflies.count;j++)fireflies.setColorAt(j,[pearl,honey,lilac][j%3]);
  const frustum=new T.Frustum(),pv=new T.Matrix4();
  const stone=new T.Box3(V(-23.51,5.17,-72.61),V(-2.77,14.71,-66.432));
  return (t,eye,camera)=>{
    spring.visible=spring.position.distanceToSquared(eye)<(low?19:26)**2;
    if(spring.visible&&camera?.isPerspectiveCamera){
      frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      spring.visible=frustum.intersectsBox(stone);
    }
    if(!spring.visible)return;
    const bloom=state.pulses[1].value;
    gemMaterial.emissiveIntensity=.711+1.073*bloom;
    const size=.92+.347*bloom+.029*sin(2*t);
    petals.scale.setScalar(size);
    pearlLight.position.set(0,1.621+.154*sin(2.437*t)+.924*bloom,.289);
    glow.position.copy(pearlLight.position);glow.scale.setScalar(1.93+.36*bloom);
    for(let i=0;i<fireflies.count;i++){
      const a=i*2.399+t*.417,d=.677+2.89*(i%13)/13;
      const h=(t*.214+i*.781)%1,r=.002+(.031+.014*sin(6.223*t+i))*sin(PI*h);
      matrix.makeScale(r,r*1.29,r).setPosition(d*cos(a),.941+2.876*h,.397+.377*d*sin(a));
      fireflies.setMatrixAt(i,matrix);
    }
    fireflies.instanceMatrix.needsUpdate=true;
  };
}
const fern=C(0x287859);
function toadstool(b,p,h){
  const stem=t=>p.clone().add(V(.114*h*sin(t*PI),h*t,0));
  b.tube(stem,t=>h*(.141-.05*t),honey,cream,7,6);
  const point=(u,v)=>{
    const a=TAU*u,r=h*.654*sin(PI*v)**.913;
    return stem(1).add(V(r*cos(a),h*(.643*v+.131*cos(PI*2*v)),r*sin(a)));
  };
  b.sheet(13,8,(u,v)=>[point(u,v),v<.421?cream:copper.clone().lerp(petal,v*.631)],true);
  for(let j=0;j<6;j++){
    const q=point(j/6,.657+.074*cos(j));q.y+=.014*h;
    b.ellipse(q,V(.071,.063,.071).multiplyScalar(h),cream,6,4);
  }
}

function glades(parent,{low},state,rand){
  const cave=parent.getObjectByName('Foxglove Hollow'),b=new Bed();
  const arch=t=>V(2.316*cos(PI*t),.061+2.469*sin(PI*t),1.271+.047*cos(t*21.33));
  garland(b,arch,79,.136,rand);
  const oak=cave.getObjectByName('Old oak den');
  oak.material.emissive.set(0x291413);
  for(let j=0;j<9;j++){
    const point=arch(.083+.103*j);
    const rim=t=>point.clone().add(V(.066*sin(5.81*t),-.236*t-.114*t*t,-.149*sin(t*PI)));
    b.tube(rim,.017,moss,dark,5,7);
    for(let k=0;k<5;k++)b.leaf(rim(k/5),j+2.399*k,.131,-.047,.061,dark,lime,.149,3);
  }
  for(const d of [-1,1]){
    for(let j=0;j<4;j++){
      const p=V(d*(2.11+rand(.037,.557)),.019,1.643+rand(.117,.913));
      toadstool(b,p,rand(.193,.476));
    }
    for(let j=0;j<9;j++){
      const point=V(d*(2+rand(.216,1.721)),.041,rand(1.51,3.571));
      for(let k=0;k<6;k++)b.leaf(point,2.399*k,.467,rand(.121,.433),.07,dark,fern,.173,3);
      rose(b,point.clone().add(V(0,.311,0)),.161,V(.127,.631,.78),j%2,0);
    }
    const vine=t=>V(d*(1.517+.112*sin(t*8)),2.023-1.33*t,.817-.323*t*t);
    b.tube(vine,.047,moss,wood,6,9);
    for(let i=0;i<21;i++)b.leaf(vine(i/21),i*2.399,.231,-.181,.063,moss,lime,.176,4);
  }
  b.build(cave,'Briar roses on the den',softPetals(state.clock));
  // Warm amber shelves just inside the hollow. The cubs keep the
  // front of their mossy bed to themselves.
  const lamps=new Bed();
  for(let k=0;k<23;k++){
    const x=1.747*cos(k*2.399),y=.196+.51*abs(x)+.124*sin(5.11*k),z=-1.737+.381*sin(k*2.399);
    const p=V(x,y,z),a=V(.049,.039,.057);
    lamps.ellipse(p,a,(_,v)=>honey.clone().lerp(cream,1-v),7,4);
    lamps.tube(t=>V(x+.237*sin(t*3.141),.041+y*t,z-.014*t),.017,copper,honey,6,7);
  }
  lamps.build(cave,'Foxfire',new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,emissive:0xae450b}));
}
function hillside(parent,art,state,rand){
  const splash=new Bed();
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const high=4.71+j*4.613;
      const sx=side*(5.78-.996*j);
      const path=t=>V(sx+side*(.947*t+.387*sin(t*11.71)),high-2.011*t-j*.437*t,-2.82*j+.17-.741*cos(PI*t));
      garland(splash,path,32,.059,rand);
    }
  }
  const stairs=splash.build(parent,'Rose garlands on the stair',softPetals(state.clock));
  stairs.position.set(-53,.291,-23.874);
  const hedge=new Bed();
  for(const [x,z,j] of arborPosts)for(const d of [-1,1]){
    const p=V(x+d*3.71,5.31,z);
    if(j%2===0)toadstool(hedge,p.clone().add(V(-d*.671,0,.027)),.273);
    for(let i=0;i<4;i++){
      const v=p.clone().add(V((.071+.393*sin(i*2.399))*d,.027,.211-.529*i));
      for(let k=0;k<8;k++)hedge.leaf(v,k*2.399,.497,rand(.163,.511),.073,dark,fern,.17,4);
      if(j%2===0&&i%2===0)rose(hedge,v.clone().add(V(0,.337,0)),.199,V(0,.661,.75),true,0);
    }
  }
  const border=hedge.build(parent,'Rose walk',softPetals(state.clock));
  return (t,eye)=>{
    const radius=art.low?24:38;
    stairs.visible=stairs.position.distanceToSquared(eye)<radius*radius;
    border.visible=(eye.x-38)**2+(eye.z+34)**2<radius*radius;
  };
}
export function bower(parent,art,state){
  const rand=seed(8826416);
  const spring=rockGarden(parent,art,state,rand);
  glades(parent,art,state,rand);
  const gardens=hillside(parent,art,state,rand);
  return (t,eye,camera)=>{spring(t,eye,camera);gardens(t,eye)};
}
