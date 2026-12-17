import * as T from 'three';
import {V,C,sin,cos,TAU,hypot,s,isles,radius,footpath,pasture,sequence} from './ribbon-layout.js?v=silk8';
import {rootZones} from './rootstock.js?v=rooted57';
import {blossomTrees} from './sakura.js?v=rooted57';
import {plots,Bed} from './hollow-botany.js?v=forest45';
import {borders} from './ribbon-borders.js?v=rooted57';
import {orchard} from './ribbon-orchard.js?v=rooted57';
import {flowerBeds,sprig,lace} from './botanic-shoots.js?v=rooted57';
import {daisies,bunch} from './wildreal-botany.js';
import {seedGrass} from './botanic-groundcover.js?v=rooted57';

const petals=[0xffdf74,0xff87be,0xfffff4,0xdec4ff,0xff9757];
function floret(){
  const b=new Bed(),white=C(0xfffee7),stem=C(0x559660),pollen=C(0xffaa37);
  for(let j=0;j<2;j++){
    const a=2.399*j+.3,p=V(.243*cos(a),.623-.139*j,.214*sin(a));
    b.sheet(1,1,(u,v)=>[V(p.x*(v*.29+.71)+(u-.5)*.024,p.y*v-.039,p.z),stem,.277*v]);
    for(let k=0;k<7;k++){
      const angle=k*TAU/7;
      b.sheet(1,2,(u,v)=>{
        const w=(u-.5)*(.059-.051*v*v),d=.095*v;
        const q=p.clone().add(V(w*cos(angle)+d*sin(angle),v*(.014+.032*cos(angle)),d*cos(angle)-w*sin(angle)));
        return [q,pollen.clone().lerp(white,v>.24?1:.04),.277,2.023+.945*u,.061+.89*v];
      });
    }
  }
  return b.geometry();
}

// Multiple levels of pendulous foliage. A trailing branch is a set
// of connected sprays. Its leaf size never stretches with cliff height.
function curtain(level){
  const ivy=new Bed(),n=level?10:6;
  for(let j=0;j<n;j++){
    const u=j/(n-1),k=j%2?1:-1;
    const base=V(.081*sin(6.11*u),-.987*u,.094+.049*cos(7.71*u));
    const a=1.579+k*1.027;
    sprig(ivy,base,a,.151-.053*u,-.279+.081*u,.274-.123*u,j%2,
      {level:0,curl:.097,roll:.58*k,light:1.217-.14*u,
        wind:.131,tint:j%3?0xbde986:0xf8df81});
    if(level&&j<6)sprig(ivy,base,1.58-k*1.59,.171,-.204,.147,1,{level:0,light:1.31,wind:.15});
  }
  return ivy.geometry();
}

export function meadows(parent,art,state){
  const {low,bark}=art;
  const rand=sequence(5272),batch=plots(parent);
  const cherries=orchard(batch,art,state);
  art.inWood=rootZones(cherries);
  const blossom=bark&&blossomTrees(parent,bark,cherries,low,true,art.yAt);
  const garden=flowerBeds(parent,art,state);
  const grass=garden.bed('Wind in the grass',[[seedGrass(),low?18:26]],1);
  const tuft=garden.bed('Seed heads',[[bunch(0),low?7.7:12.7]]);
  const daisy=garden.bed('Island daisies',[[daisies(1),low?4.4:6.4],[floret(),low?16:23]]);
  const vines=[],crowns=[];
  for(const q of isles){
    const area=q.w*q.d*(q.i<3?1.484:1);
    for(let i=0;i<area*(low?6.22:10.18);i++){
      const a=i*2.4,r=radius(q,a)*Math.sqrt(rand(.016,.995));
      const x=q.x+r*cos(a),z=q.z+r*sin(a),y=art.yAt(x,z,q);
      const path=footpath(q,x,z),central=q.i===0&&r<5.71;
      if((q.i===6&&r<6.37)||(q.i===5&&r<5.58)||(q.i===3&&r<4.29))continue;
      if(art.crossing(q,x,z,.217))continue;
      if(pasture(q,x,z)<.113){
        grass(x,y,z,rand(.047,.106),a,0xd6eab3);
        if(i%7===0)daisy(x,y,z,rand(.127,.237),a,petals[i%5]);
        continue;
      }
      if(q.i===4&&y<4.583||q.i===3&&hypot(x+42.18,z+30.02)<1.593)continue;
      if(!central&&path<1.51||central&&rand()<.114)continue;
      const cluster=.5+.217*sin(x*2.91+z)+.199*cos(x*.931-z*.794)+.189*sin(x*.791+z*.413);
      const size=central?rand(.098,.237):rand(.137,.34)*(.849+cluster*.473);
      const hue=i%3?0xe6ffdd:0xffefcb;
      grass(x,y,z,size,a,hue);
      if(i%4===0)tuft(x,y,z,size*.92,a,hue);
      if(i%(central?3:4)===1&&cluster>.21){
        const pick=(q.i+Math.floor(5*(.49+.48*sin(x*.51+z*.39))))%5;
        daisy(x,y,z,size*1.819,a,petals[pick]);
      }
    }
    const count=low?66:108;
    for(let i=0;i<count;i++){
      const a=i*TAU/count+q.i*.763,r=radius(q,a);
      const x=q.x+r*cos(a),z=q.z+r*sin(a),y=art.yAt(x,z,q);
      if(art.crossing(q,x,z,.457)||footpath(q,x,z)<1.927||q.i===4&&y<4.57)continue;
      const h=rand(.83,1.41)*(.67+s(sin(a*9.318),-.92,.74));
      const hue=i%3?0xffe391:0xfcf8bb;
      vines.push([x,y+.049,z,[h*1.11,h*1.31,h*.891],-a+TAU*.25,hue]);
      if(rand()<.16)crowns.push([x,y-.29,z,[1.641,2.571,1.219],-a+TAU*.25,0xf2eed7]);
      grass(x,y,z,rand(.38,.69),a);
      if(i%3!==2)daisy(x,y,z,rand(.387,.74),a,petals[i%5]);
    }
  }
  const leaves=lace(art,state),near=low?18:26;
  batch.add('Hanging gardens',curtain(true),leaves,vines,near);
  batch.add('Trailing ivy',curtain(false),leaves,vines,low?57:81,near);
  batch.add('Curtains of fern',curtain(false),leaves,crowns,low?69:102);
  const bloom=borders(parent,garden,art,state);
  const field=garden.finish();
  const frustum=new T.Frustum(),m=new T.Matrix4();
  return (eye,camera)=>{
    const cull=camera?.isPerspectiveCamera;
    field(eye,camera);batch.update(eye,camera);
    if(cull)frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    bloom(cull?frustum:null,eye);
    if(blossom)blossom(state.clock.value,eye,cull?camera:null,null,193);
  };
}
