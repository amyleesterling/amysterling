// The top, turf lip and broken cliff profile all use the same ring
// coordinates. Small rocks reuse the Vale's existing scanned moss set.
import {foothills,attachCap} from './ribbon-strata.js?v=post51';
import * as T from 'three';
import {V,C,sin,cos,PI,TAU,hypot,abs,max,min,s,sequence,isles,trees,radius,lawn,footpath,pasture} from './ribbon-layout.js?v=silk8';

export class Fabric {
  p=[];uv=[];colors=[];indices=[];seams=[];
  patch(n,m,fn,closed=false,reverse=false){
    const offset=this.p.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [v,color,u=i/n,w=j/m]=fn(i/n,j/m);
      this.p.push(v.x,v.y,v.z);this.uv.push(u,w);this.colors.push(color.r,color.g,color.b);
      if(!i||!j)continue;
      const d=offset+j*(n+1)+i,c=d-1,b=d-n-1,a=b-1;
      if(reverse)this.indices.push(a,c,b,b,c,d);
      else this.indices.push(a,b,c,b,d,c);
    }
    if(closed)for(let k=0;k<=m;k++)this.seams.push([offset+k*(n+1),offset+k*(n+1)+n]);
  }
  finish(parent,mat,name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    g.setIndex(this.indices);g.computeVertexNormals();
    const n=g.attributes.normal,a=V(),b=V();
    for(const [i,j] of this.seams){
      a.fromBufferAttribute(n,i).add(b.fromBufferAttribute(n,j)).normalize();
      n.setXYZ(i,a.x,a.y,a.z);n.setXYZ(j,a.x,a.y,a.z);
    }
    g.computeBoundingSphere();
    const mesh=new T.Mesh(g,mat);mesh.name=name;parent.add(mesh);
    return mesh;
  }
}

export function grasslands(parent,art,state){
  const {grass,rocks,low}=art;
  const rng=sequence(13931),gems=[],data=[];
  rocks.scene.traverse(m=>{if(m.isMesh)gems.push(m)});
  const moss=gems[2]||gems[0];
  const boulder=moss.geometry.clone();
  boulder.computeBoundingBox();
  const size=boulder.boundingBox.getSize(V());
  boulder.center();boulder.scale(2/size.x,2/size.y,2/size.z);
  const p=boulder.attributes.position,tone=new Float32Array(p.count*3);
  for(let j=0;j<p.count;j++){
    const f=.631+.177*p.getY(j);tone[3*j]=1.04*f;tone[3*j+1]=.91*f;tone[3*j+2]=.819*f;
  }
  boulder.setAttribute('color',new T.BufferAttribute(tone,3));
  grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.needsUpdate=true;
  grass.anisotropy=low?2:6;grass.repeat.set(1,1);
  const {lawn:soil,crag:stone,heights}=foothills(art);
  const lawnPalette=[0xa5cb77,0xbedd86,0xb4e5a1,0xcbe267,0xadf29a,0xaeef95,0xbfe682,0xcbdc8b];
  const soilBrown=C(0x7b6446),afternoon=C(0xffdeb7),shadow=C(0x837497);
  for(const isle of isles){
    const {x,z,w,d,h,i}=isle,group=new T.Group();
    group.name='Travel meadow '+i;parent.add(group);
    const top=new Fabric(),base=new Fabric(),channels=[];
    const blade=C(lawnPalette[i]),clover=C(0x669b53);
    const n=low?72:112,rows=low?18:33;
    const rim=(u,v=1)=>{
      const a=u*TAU,r=radius(isle,a)*v,px=x+cos(a)*r,pz=z+sin(a)*r;
      return V(px,lawn(isle,px,pz),pz);
    };
    top.patch(n,rows,(u,v)=>{
      const p=rim(u,v),a=p.x,b=p.z;
      const wave=.28*sin(a*.67+.32*b)+.19*sin(b*.92-.59*a)+.15*sin(a*2.45+b*1.64);
      const color=blade.clone().lerp(clover,max(0,.27+.57*wave));
      const d=footpath(isle,a,b);
      const path=(1-s(d,.45,1.58+.19*wave))*s(v,i===0?.52:.19,i===0?.86:.57);
      const age=s(v,.9,1);
      color.multiplyScalar(1.45+.46*wave-.28*age);
      // Cool contact shade sits in the turf, with softer dappled
      // edges beneath the sunward part of each crown.
      let shade=0;
      for(const [tx,tz,k] of trees){
        const dx=a-tx,dz=b-tz;
        if(abs(dx)>k||abs(dz)>k)continue;
        const root=1-s(dx*dx+dz*dz,0,.09*k*k);
        const crown=1-s((dx-.174*k)**2+(dz+.14*k)**2,.013*k*k,.318*k*k);
        shade=max(shade,.47*root+crown*(.19+.042*sin(4.61*dx)*sin(5.24*dz)));
      }
      color.r*=1-shade;color.g*=1-.853*shade;color.b*=1-.614*shade;
      const depth=i===4?1-s(p.y,4.55,4.81):0;
      channels.push(.979-shade*.513-.147*age,path,.611+.588*wave+.213*color.g,depth);
      return [p,color,a*.299,b*.299];
    },true);
    top.patch(n,3,(u,v)=>{
      const p=rim(u),lip=.128*sin(v*PI)-.14*v;
      p.x+=cos(u*TAU)*lip;p.z+=sin(u*TAU)*lip;
      p.y-=v*(.274+.169*sin(u*TAU*9)+.061*cos(u*TAU*24)+.115*v);
      const color=blade.clone().lerp(soilBrown,v*v).multiplyScalar(1.08-.25*v);
      channels.push(.91-.33*v,0,.68,v*v);
      return [p,color,u*19,.22*v];
    },true);
    // Broken, tapering flanks with vertical shelves of rock. Flatten
    // only the very last ring to close the underside below the clouds.
    base.patch(n,low?9:16,(u,v)=>{
      const a=u*TAU,p=rim(u);
      const crease=.064*cos(14*a+2.14*v)+.046*sin(21*a+3.71*v)+.021*sin(38*a-.81*v);
      const taper=max(.0,1-v**1.21)**.71;
      const ledge=.967+.053*cos(12*v+1.8*sin(a*4)+a)+.043*sin(21*v+11*a)-.26*v;
      const scale=1+(taper*(ledge+crease)-1)*s(v,.0,.083);
      const span=radius(isle,a)*scale;
      const px=x+span*cos(a)+w*.19*v*v,pz=z+span*sin(a)+d*.22*v;
      const drop=v*(1+.053*sin(5*a+i)*(1-v)+.029*cos(12*a+v)*sin(PI*v));
      const level=p.y+(isle.y-p.y)*v-.089-h*drop;
      const color=afternoon.clone().lerp(shadow,s(v,.19,.89));
      color.multiplyScalar(.988+.17*cos(13*a+v)+.11*sin(29*a-2*v)-.13*s(v,.48,.98));
      return [V(px,level,pz),color,u,v];
    },true);
    const turf=top.finish(group,soil,'Flowering lawn');turf.receiveShadow=true;
    turf.geometry.setAttribute('garden',new T.Float32BufferAttribute(channels,4));
    heights[i]=attachCap(isle,turf.geometry,n,rows);
    base.finish(group,stone,'Stone of the sky');
    const boulders=[];
    for(let j=0;j<(low?15:33);j++){
      const a=j*2.3999+rng(-.12,.12),rr=radius(isle,a);
      const rad=rng(.099,.219)*min(w,d),t=rng(.216,.481);
      const r=rr*rng(.702,.827),height=h*t*.844;
      const p=V(x+cos(a)*r,isle.y-h*t-.116,z+sin(a)*r);
      const rot=new T.Quaternion().setFromEuler(new T.Euler(rng(-.11,.19),a+PI/2,rng(-.22,.21)));
      boulders.push(new T.Matrix4().compose(p,rot,V(rad,height,rad*.82)));
    }
    const outcrops=new T.InstancedMesh(boulder,stone,boulders.length);
    for(const [j,m] of boulders.entries())outcrops.setMatrixAt(j,m);
    outcrops.name='Weathered ledges';group.add(outcrops);
    data.push({x,z,w,outcrops});
  }
  return eye=>{
    for(const {x,z,w,outcrops} of data)outcrops.visible=hypot(eye.x-x,eye.z-z)<w+(low?21:39);
  };
}
