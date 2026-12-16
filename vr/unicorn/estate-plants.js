import * as T from 'three';
import {V,TAU,Garden,texture,group,batch} from '../cretaceous/field.js';
import {gardenRandom,gardenHeight,waterline,sites,atSite,paths,pathDistance,inEstate} from './estate-plan.js?v=garden4';

const {cos,sin,PI,abs,sqrt,hypot,floor,pow,min,max}=Math;
const sets=[
  [0xdf346a,0xff74aa,0xffb5b4], // fragrant roses
  [0x9454ce,0x7e75ea,0xc895ee], // lilac
  [0xffac35,0xff7636,0xffef73], // marigolds
  [0xffede2,0xffdbab,0xffffff], // white anemones
  [0x426ed6,0x73c2ff,0x9072f4], // bluebells
  [0xff5888,0xffc758,0xfff1e7]
];

function stalk(g,base,top,angle,h,fine){
  g.stem(base,top,.012*h,.007*h,0x22412f,0x7ca536,fine?7:4);
  const n=fine?7:4;
  for(let i=0;i<n;i++){
    const a=angle+2.4*i,origin=base.clone().lerp(top,.05+i/n*.56);
    const run=.21*h*(1+.25*sin(i*74));
    g.grid(fine?4:2,fine?6:3,(u,v)=>{
      const edge=(u-.5)*2,f=sin(v*PI)**.81;
      const l=v*run,w=run*.29*edge*f*(1+.085*sin(39*v));
      const y=h*(.15*v+.068*f+abs(edge)*.023*f-.051*v*v);
      const p=origin.clone().add(V(sin(a)*l+cos(a)*w,y,cos(a)*l-sin(a)*w));
      const c=new T.Color(0x154431).lerp(new T.Color(0x81a645),v*.94);
      c.multiplyScalar(1-.19*abs(edge)+.27*(u===.5));
      return [p,c];
    });
  }
}
function rosette(g,base,r,tint,az,tilt,fine,rose){
  const up=V(sin(az)*sin(tilt),cos(tilt),cos(az)*sin(tilt));
  const x=V(cos(az),0,-sin(az)),z=x.clone().cross(up);
  const count=rose?fine?16:9:fine?9:6;
  const dark=new T.Color(tint).multiplyScalar(.25),mid=new T.Color(tint);
  const light=mid.clone().lerp(new T.Color(0xfff9ea),.5);
  for(let j=0;j<count;j++){
    const a=rose?j*2.4:TAU*j/count,bias=rose?j/count:.86;
    g.grid(fine?6:3,fine?5:2,(u,v)=>{
      const e=2*u-1,w=sin(u*PI)**.45;
      const l=r*(rose?(.054+.32*bias+(.22+.54*bias)*v*v)*(.43+.57*w):(.14+.86*v)*(.72+.28*w));
      const curve=rose?a+e*(1.21-.48*bias)+.36*v:a+e*(.124+.346*sin(.76*PI*v));
      const y=r*(rose?(.98-.57*bias)*v+.18*w-.17*bias+.072*sin(3*u*PI+.81*j)*v**4:
        .23*sin(PI*v)+.17*v+.11*abs(e)+.054*cos(6*u+.8*j)*v);
      const p=base.clone().addScaledVector(x,l*cos(curve)).addScaledVector(z,l*sin(curve)).addScaledVector(up,y);
      const color=dark.clone().lerp(mid,.1+.9*sqrt(v)).lerp(light,.68*pow(v,3.6));
      color.multiplyScalar(.74+.17*w+.12*cos(j)+.19*bias);
      return [p,color];
    });
  }
  if(!rose){
    const top=base.clone().addScaledVector(up,r*.33);
    g.stem(base,top,r*.27,r*.16,0xff8a24,0xffe349,8);
    if(fine)for(let i=0;i<11;i++){
      const a=i*2.4;
      g.stem(base,top.clone().addScaledVector(x,r*.21*cos(a)).addScaledVector(z,r*.21*sin(a)),
        r*.036,r*.056,0xc86110,0xffe266,4);
    }
  }
}
function bed(type,detail){
  const g=new Garden(),r=gardenRandom(type*331+99);
  const fine=detail===0;
  const n=type===0?3:fine?6:5;
  for(let j=0;j<n;j++){
    const a=j*2.4,h=(.47+.34*r())*(type===1?1.21:1);
    const d=j?.124+r()*.195:0,base=V(d*sin(a)*.74,-.045,d*cos(a)*.74),top=V((d+.074)*sin(a),h,(d+.074)*cos(a));
    const tint=sets[type][j%3];
    stalk(g,base,top,a,h*1.39,fine);
    if(type===1||type===4){
      const count=type===1?9:6;
      const dark=new T.Color(tint).multiplyScalar(.46);
      for(let k=0;k<count;k++){
        const b=k*2.399+a,r=(.052-.012*k/count)*(type===4?1.22:.83);
        const c=base.clone().lerp(top,1-.3*k/count).add(V(sin(b)*r,-.011,cos(b)*r));
        g.grid(fine?8:5,fine?3:2,(u,v)=>{
          const l=u*TAU,w=r*(.14+.52*v+.26*v*v*v);
          const dy=type===1?1:-1;
          const point=c.clone().add(V(w*sin(l)+r*sin(b)*v,dy*r*v*(1.41+.21*sin(l*5)*v),w*cos(l)+r*cos(b)*v));
          const col=dark.clone().lerp(new T.Color(tint),v).lerp(new T.Color(0xfff7fe),v**6*.36);
          return [point,col];
        });
      }
    }else rosette(g,top,.112+r()*.054,tint,a,.24+r()*.88,fine,type===0);
  }
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const mesh=g.build(new T.Group(),false,material);return mesh;
}
function flowerMaterial(time){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=s=>{
    s.uniforms.breeze=time;
    s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=.047*position.y*position.y*sin(2.13*breeze+instanceMatrix[3].x+2.4*instanceMatrix[3].z);
    `);
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.21,.22);
      #include <opaque_fragment>
    `);
  };
  return mat;
}
function cloudBed(type){
  const g=new Garden(),r=gardenRandom(1312+type);
  for(let i=0;i<6;i++){
    const a=2.4*i,d=.34*r(),h=r(.35,.72);
    const root=V(.5*d*sin(a),0,.5*d*cos(a)),top=V(d*sin(a),h,d*cos(a));
    g.blade(root,a,.32,h,.056,.18,0x184124,0x719342,2);
    g.blade(root,a+1.54,.31,h*.85,.082,.153,0x184124,0x469550,2);
    const tint=sets[type][i%3];
    g.grid(6,1,(u,v)=>{
      const b=u*TAU,l=.135*v;
      return [top.clone().add(V(l*sin(b),.084*v,l*cos(b))),new T.Color(tint).multiplyScalar(.65+.56*v)];
    });
  }
  return g.build(new T.Group());
}

// Distant flower beds and their near, individually modelled counterparts use
// one transformation. Repack only the instances needed for this view.
function population(parent,models,poses,radii,low,pad,material){
  const types=Array.from(new Set(poses.map(a=>a[5]))).sort();
  const sets=new Map(types.map(type=>{
    const n=poses.filter(p=>p[5]===type).length;
    const batches=radii.map((_,level)=>{
      const model=models(type,level);
      const o=new T.InstancedMesh(model.geometry,material||model.material,n);
      o.instanceMatrix.setUsage(T.DynamicDrawUsage);
      o.visible=false;o.frustumCulled=false;o.count=0;o.receiveShadow=true;parent.add(o);return o;
    });
    return [type,batches];
  }));
  const tiles=new Map();
  for(const [x,y,z,h,a,type] of poses){
    const key=floor(x/12)*256+floor(z/12);
    if(!tiles.has(key)){
      const bounds=new T.Sphere(V(floor(x/12)*12+6,2,floor(z/12)*12+6),9.3+pad);
      tiles.set(key,{bounds,items:[]});
    }
    tiles.get(key).items.push({x,z,sets:sets.get(type),
      matrix:new T.Matrix4().makeRotationY(a).scale(V(h,h,h)).setPosition(x,y,z)});
  }
  const far=radii[radii.length-1],pv=new T.Matrix4(),frustum=new T.Frustum();
  const all=[...sets.values()].flat(),scale=low?1.39:1;
  const sphere=new T.Sphere(V(),pad+.66);
  return (t,eye,camera)=>{
    if(camera){
      parent.updateWorldMatrix(true,false);
      frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(parent.matrixWorld));
    }
    for(const o of all)o.count=0;
    for(const {items,bounds} of tiles.values()){
      if(eye&&eye.distanceTo(bounds.center)>far/scale+bounds.radius||camera&&!frustum.intersectsSphere(bounds))continue;
      for(const item of items){
        const d=eye?hypot(eye.x-item.x,eye.z-item.z)*scale:0;
        if(d>far)continue;
        if(camera){
          sphere.center.setFromMatrixPosition(item.matrix);
          sphere.center.y+=.67*pad;
          if(!frustum.intersectsSphere(sphere))continue;
        }
        let level=0;
        while(level<radii.length&&d>radii[level])level++;
        const o=item.sets[level];
        if(!o)continue;
        o.setMatrixAt(o.count++,item.matrix);
      }
    }
    for(const o of all){
      o.visible=o.count>0;
      if(o.visible){
        o.instanceMatrix.clearUpdateRanges?.();o.instanceMatrix.addUpdateRange?.(0,o.count*16);
        o.instanceMatrix.needsUpdate=true;
      }
    }
  };
}

export function bouquets(parent,poses,low=false){
  const wind={value:0},mat=flowerMaterial(wind);
  const draw=population(parent,(type,level)=>level===2?cloudBed(type):bed(type,level),poses,[4.85,13.8,49],low,1,mat);
  return (t,eye,camera)=>{wind.value=t;draw(t,eye,camera)};
}
export function meadowBeds(root,low){
  const r=gardenRandom(8701),plants=[];
  function grow(x,z,h,k){
    if(!inEstate(x,z,1.4)||waterline(x,z)<1.003||hypot(x,z+51)<14.7)return;
    const place=atSite(x,z);
    if(place===6&&abs(x+86)<17.8&&abs(z+249)<17.8||place===4&&hypot(x,z+162)<10.66||place===7&&hypot(x,z+238)<6.8||place===9&&hypot(x,z+341)<9.23)return;
    if(place===5)k=4;
    if(place===6)k=1;
    if(place===2)k=3;
    if(place===1)k=0;
    if(place===8)k=r()>.46?1:4;
    plants.push([x,gardenHeight(x,z)-.047,z,h,r(0,TAU),k]);
  }
  // Two winding herbaceous borders. Each fork has a different colour.
  for(const [index,path] of paths.entries()){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,l=hypot(dx,dz);
      for(const k of [-1,1])for(let j=0;j<4;j++){
        const u=(j+r())*.25,off=k*r(2.53,4.42)/l;
        const a=x+dx*u-dz*off,b=z+dz*u+dx*off;
        if(pathDistance(a,b)<2.18)continue;
        grow(a,b,r(.55,1.4),(index+floor(i/6)+k+7)%6);
      }
    }
  }
  // Large patches between paths, with open lawns for galloping.
  for(let j=0;j<386;j++){
    const a=r(-158,158),b=r(-350,-65),kind=floor(r(0,6));
    if(!inEstate(a,b)||pathDistance(a,b)<5.9)continue;
    const length=r(2.4,8.2),size=r(.63,1.45);
    for(let k=0;k<(low?18:32);k++){
      const x=a+r(-length,length),z=b+sin(k*2.4)*r(0,3.46);
      if(pathDistance(x,z)>2.67)grow(x,z,size*r(.61,1.1),kind);
    }
  }
  return bouquets(root,plants,low);
}

export function groves(root,poses,low){
  const tree=(_,level)=>{
    const shape=new Garden(),r=gardenRandom(947);
    shape.stem(V(),V(0,.86,0),.047,.012,0x48262f,0x5b4834,level?5:11);
    for(let j=0;j<(level?1:4);j++){
      const a=j*2.4,side=j?.063:0,h=1-.082*j;
      shape.grid(level?8:16,level?6:23,(u,v)=>{
        const theta=u*TAU,scale=sin(PI*pow(v,.72));
        const w=(level?.173:.126)*pow(max(.000001,scale),.55)*(1+.08*sin(theta*5+v*6)+.21*r());
        const p=V(side*sin(a)+sin(theta)*w,.061+(h-.065)*v,side*cos(a)+cos(theta)*w);
        const col=new T.Color(0x0e4133).lerp(new T.Color(0x76a158),v*v).multiplyScalar(.55+r()*.78);
        return [p,col];
      });
    }
    return shape.build(new T.Group(),false,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  };
  return population(root,tree,poses,[41,128],low,8);
}
