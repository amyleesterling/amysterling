import * as T from 'three';
import {texture} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=honey43';
import {Inlay} from './ornaments.js?v=opal5';
import {V,C,PI,TAU,sin,cos,max,s,sqrt,seed} from './court-plan.js?v=petals36';
import {red,gold,teal,stone,cedar} from './court-roofs.js?v=petals36';

// Paint each leaf once in its open, flat coordinates. The fabric and the
// painted branches then accordion between the physical lacquer ribs.
function paper(i){
  const r=seed(18293+i);
  return texture(1024,384,c=>{
    const silk=c.createLinearGradient(0,0,0,384);
    silk.addColorStop(0,['#10465d','#ffcf93','#662040'][i]);
    silk.addColorStop(1,['#53b6a7','#fff9dc','#cc5275'][i]);
    c.fillStyle=silk;c.fillRect(0,0,1024,384);
    c.lineCap='round';
    function oval(x,y,a,b,turn,hue){
      c.fillStyle=hue;c.beginPath();c.ellipse(x,y,a,b,turn,0,TAU);c.fill();
    }
    function blossom(x,y,w){
      const pink=i===1?r()<.54?'#cf3060':'#fc8391':r()<.41?'#ffc4bd':'#fff8d6';
      for(let j=0;j<5;j++){
        const a=j*TAU/5+w;
        oval(x+.631*w*cos(a),y+.631*w*sin(a),w*.619,w*.387,a,pink);
        oval(x+.391*w*cos(a),y+.391*w*sin(a),w*.277,w*.179,a,'#ffd895');
      }
      oval(x,y,w*.217,w*.217,0,'#cb6c24');
    }
    function shoot(x,y,a,w,L,depth){
      for(let j=0;j<4;j++){
        const dx=L*.25*cos(a),dy=L*.25*sin(a);
        c.strokeStyle=depth>=2?'#532238':'#843946';
        c.lineWidth=w*(1-.13*j);c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
        x+=dx;y+=dy;a+=r(-.45,.46);
        if(depth>0&&j%2)shoot(x,y,a+r(-.74,.71),w*.53,L*r(.47,.71),depth-1);
        if(depth<2){
          oval(x+9*cos(a),y+12*sin(a),r(9,24),r(3,7),a,'#407168');
          if(r()<.67)blossom(x+r(-13,13),y+r(-7,11),r(9,22));
        }
      }
    }
    for(let j=0;j<4;j++)shoot(316*j+r(6,74),411,r(-2.43,-.77),13,r(147,223),3);
    for(let j=0;j<49;j++)oval(r(0,1024),r(13,364),r(2,7),r(2,4),r(0,TAU),'#ffcb70');
    for(const y of [0,354]){
      c.fillStyle='#f3bc54';c.fillRect(0,y,1024,3);c.fillRect(0,y+25,1024,5);
      for(let j=0;j<64;j++)oval(8+16*j,y+14,5,8,(j%2?1:-1)*.11,'#ffd279');
    }
  });
}

function fan(parent,index,low){
  const k=index-1,radius=k?2.741:4.391,n=low?24:36;
  const group=new T.Group();parent.add(group);
  group.position.set(7+4.217*k,2.747+(k?1.07:1.393),60-(k?.847:0));
  group.rotation.y=PI+.281*k;
  const mount=new Inlay(low);
  mount.turn('stone',stone,0,0,0,[[.83,-1.461],[.83,-.879],[.534,-.711],[.36,-.411],[.247,-.071]],12);
  mount.bead('gilt',gold,0,0,0,.241,.241,.347);
  for(const sign of [-1,1]){
    mount.bead('crystal',teal,0,0,sign*.337,.144,.161,.081);
    mount.rod('gilt',gold,V(),V(.563*sign,-.33,0),.037);
    mount.rod('silk',red,V(.563*sign,-.33,0),V(.563*sign,-.881,0),.033,.137);
  }
  mount.finish(group,false).name='Gilded pivots';
  const arm=new T.Group();group.add(arm);
  const leaf=new T.Mesh(new T.PlaneGeometry(1,1,n,3),new T.MeshStandardMaterial({
    side:T.DoubleSide,map:paper(index),roughness:.711
  }));
  leaf.name='Blossom fan '+(index+1);arm.add(leaf);leaf.frustumCulled=false;
  const p=leaf.geometry.attributes.position;p.setUsage(T.DynamicDrawUsage);
  const ribs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({
    color:cedar,metalness:.167,roughness:.387
  }),n/2+1);
  ribs.name='Lacquer ribs';ribs.frustumCulled=false;arm.add(ribs);
  const size=V(.043,radius,.054),matrix=new T.Matrix4(),tilt=new T.Matrix4(),at=V();
  // One click ray continues to find the same pleat as the fan opens.
  leaf.geometry.boundingSphere=new T.Sphere(V(),radius*1.037);
  const held={value:0};
  let played=-100;
  function tick(t,show){
    const amount=max(show,held.value,s(t-played,0,1.119)*(1-s(t-played,5.31,7.17)));
    const open=.247+.053*cos(t*.716+k)+amount*(1.047+.046*cos(t*2.31+.781*k));
    const fold=sqrt(max(.001,1.441**2-open*open))/n;
    for(let i=0;i<=n;i++){
      const a=(2*i/n-1)*open,dx=sin(a),dy=cos(a);
      for(let j=0;j<=3;j++){
        const r=radius*(1-.163*j);
        p.setXYZ(j*(n+1)+i,dx*r,dy*r,fold*r*(i%2?-1:1));
      }
      if(i%2)continue;
      matrix.makeRotationZ(-a).multiply(tilt.makeRotationX(fold));
      matrix.scale(size).setPosition(dx*radius*.5,dy*radius*.5,fold*radius*.5-.014);
      ribs.setMatrixAt(i/2,matrix);
    }
    p.needsUpdate=ribs.instanceMatrix.needsUpdate=true;
    leaf.geometry.computeVertexNormals();
    arm.rotation.z=k*(.291+.121*amount)+.066*sin(.921*t+.73*k);
    at.set(0,radius*.73,0);arm.localToWorld(at);
  }
  return {tick,at,leaf,held,tap:t=>{played=t}};
}

function petals(parent,low,center,opening){
  const n=low?71:173,m=new Bed();
  m.leaf(V(),0,.171,.054,.067,C(0xec5b84),C(0xffe7cf),0,4);
  const burst=new T.InstancedMesh(m.geometry(),new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.681
  }),n);
  burst.name=opening?'Petal waltz':'Dancing petals';burst.frustumCulled=false;parent.add(burst);
  const matrix=new T.Matrix4(),turn=new T.Euler(),scale=V();
  return (t,show)=>{
    burst.visible=show>.013;if(!burst.visible)return;
    for(let j=0;j<n;j++){
      const a=2.399*j+.491*t,v=(.137*t+.371*j)%1;
      const d=(opening?1.63:2.941)+v*(opening?1.813:5.14)+.341*cos(3*a);
      const size=(.637+.29*sin(j))*(opening?.776:1.461)*show;
      turn.set(2.417*t+a,3.171*a,t-j,'YXZ');
      matrix.makeRotationFromEuler(turn).scale(scale.setScalar(size));
      matrix.setPosition(center.x+d*cos(a),center.y+v*(opening?3.716:6.413),center.z+d*sin(a));
      burst.setMatrixAt(j,matrix);
    }
    burst.instanceMatrix.needsUpdate=true;
  };
}
export function fans(parent,art,state){
  const group=new T.Group();parent.add(group);group.name='Peach Blossom Orchard';
  const leaves=[0,1,2].map(i=>fan(group,i,art.low));
  const orbit=petals(group,art.low,V(7,2.816,60),false),cross=petals(parent,art.low,V(0,.317,-5),true);
  function tick(t,eye){
    cross(t,state.pulses[0].value);
    group.visible=(eye.x-7)**2+(eye.z-60)**2<(art.low?37:57)**2;
    if(!group.visible)return;
    const show=state.pulses[6].value;
    orbit(t,show);
    for(const q of leaves)q.tick(t,show);
  }
  function touch(ray,t){
    if(!group.visible)return;
    for(const [i,q] of leaves.entries()){
      if(ray.ray.origin.distanceTo(q.at)>19||ray.ray.distanceSqToPoint(q.at)>1.319**2)continue;
      q.tap(t);
      return {at:q.at.clone(),hz:[392,440,554.37][i],notes:[1,1.25,1.5],text:'The painted blossoms open.'};
    }
  }
  return {tick,touch,artist:leaves[1]};
}
