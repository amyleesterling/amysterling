import * as T from 'three';
import {V,C,sin,cos,PI,TAU,hypot,max,min,abs,s,sequence,ground,pathGap,solids,seedHeads,sunflowers,bells,trees,crags,daisies} from './hollow-plan.js?v=tide13b';
import {Bed,plots,softPetals} from './hollow-botany.js?v=nectar9';

const blade=C(0x90b94c),root=C(0x296030),tip=C(0xcfef87),amber=C(0xffb236),seed=C(0x884113);
const hues=[0xffe9be,0xffbe35,0xff759b,0xffbd8b,0xd581ed];
function turf(parent,{grass,low},bark){
  const n=low?135:179;
  const field=new T.PlaneGeometry(202,202,n,n);
  field.rotateX(-PI/2);field.translate(0,0,-5);
  const p=field.attributes.position,attributes=[];
  const obstacles=[...trees,...crags,...daisies,...seedHeads,...sunflowers,...bells.map(q=>[q.x,q.z,q.h*.617])];
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),z=p.getZ(j),d=hypot(x,z+5),y=ground(x,z);
    p.setY(j,y);
    const lane=pathGap(x,z),noise=.19*sin(x*.73+.41*z)+.22*sin(x*.36-.91*z);
    const track=s(d,5.83,10.71)*(1-s(lane,.45,1.86+noise));
    let shade=1;
    for(const [px,pz,h] of obstacles){
      const dd=(x-px-.113*h)**2+(z-pz+.12*h)**2;
      if(dd>h*h*.68)continue;
      shade=min(shade,.43+.57*s(dd,.0,h*h*.49));
    }
    if(z<-26&&z>-50&&x>16&&x<40)shade*=.49+.51*s(hypot(x-28,z+38),7.1,10.2);
    attributes.push(track,shade,y);
  }
  field.setAttribute('sun',new T.Float32BufferAttribute(attributes,3));
  field.computeVertexNormals();
  grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(59,59);
  grass.anisotropy=low?2:6;grass.needsUpdate=true;
  // Contact wash under every tree and stool. A small baked atlas follows
  // the actual turf and remains visible beyond the dynamic shadow camera.
  const size=low?768:1024,pixels=new Uint8Array(size*size),density=size/202;
  for(const [x,z,w] of solids){
    const r=(1.74*w+.24)*density,px=x*density+size/2,pz=(z+5)*density+size/2;
    for(let j=max(0,Math.floor(pz-r));j<=min(pz+r,size-1);j++){
      for(let i=max(0,Math.floor(px-r));i<=min(px+r,size-1);i++){
        const index=i+j*size;
        const wash=1-s(hypot(i+.5-px,j+.5-pz),.13*r,r);
        pixels[index]=max(pixels[index],Math.round(wash*204));
      }
    }
  }
  const shadows=new T.DataTexture(pixels,size,size,T.RedFormat);
  shadows.magFilter=shadows.minFilter=T.LinearFilter;shadows.needsUpdate=true;
  const mat=new T.MeshStandardMaterial({map:grass,bumpMap:grass,roughness:.91,bumpScale:.054});
  mat.addEventListener('dispose',()=>shadows.dispose());
  mat.onBeforeCompile=shader=>{
    shader.uniforms.bark={value:bark};shader.uniforms.shadows={value:shadows};
    const prefix='varying vec3 lightField,landscape;\n';
    shader.vertexShader=prefix+'attribute vec3 sun;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nlightField=sun;landscape=position;');
    shader.fragmentShader=prefix+'uniform sampler2D bark,shadows;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        vec2 p=landscape.xz;
        vec3 grit=texture2D(bark,.041+.198*abs(mod(p*.36,2.)-1.)).rgb;
        float field=.48+.27*cos(dot(p,vec2(.53,.29)))+.16*sin(dot(p,vec2(.15,-.41)));
        vec3 soil=diffuseColor.rgb*mix(vec3(1.41,1.01,.73),vec3(1.04,1.14,.83),field);
        float band=lightField.x*.87;
        vec3 path=vec3(.68,.398,.147)*(.67+.61*grit.r+.46*diffuseColor.r);
        float contact=texture2D(shadows,(p+vec2(101.,106.))/202.).r;
        diffuseColor.rgb=mix(soil,path,band)*lightField.y*(1.-contact);
        float shade=1.-smoothstep(.04,.38,lightField.z);
        diffuseColor.rgb+=vec3(.031,.046,.007)*shade;`);
  };
  const earth=new T.Mesh(field,mat);earth.name='Honey-gold paths';earth.receiveShadow=true;parent.add(earth);
}

function farMagnolia(){
  const b=new Bed(),rand=sequence(1613),wood=C(0x664033),light=C(0x966747);
  const green=C(0x316125),sun=C(0xb4bb5b),white=C(0xffe7cb);
  b.tube(v=>V(.021*sin(v*PI),.82*v,0),v=>.038-.031*v,wood,light,7,5);
  for(let i=0;i<10;i++){
    const a=i*2.4,d=i?.26+.057*cos(a*3):.027,h=i?.54+.173*cos(a*2.11)+d*.21:.814;
    const p=V(d*cos(a),h,d*sin(a));
    b.tube(t=>V(0,.19,0).lerp(p,t).add(V(0,.025*sin(t*TAU),0)),v=>.019-.015*v,wood,light,5,4);
    for(let j=0;j<6;j++){
      const theta=j*2.4+i;
      const branch=p.clone().add(V(.123*cos(theta),rand(-.041,.14),.119*sin(theta)));
      b.tube(t=>p.clone().lerp(branch,t),v=>.008-.005*v,light,green,3,1);
      const flowers=rand()<.17;
      for(let k=0;k<6;k++){
        const beta=theta+TAU*k/6,dx=cos(beta),dz=sin(beta),height=rand(-.09,.135);
        const bloom=flowers&&k>2;
        const tint=bloom?white:sun.clone().lerp(green,rand(.08,.44));
        b.sheet(1,2,(u,v)=>{
          const w=(u-.5)*(.005+.072*sin(PI*v)),r=(bloom?.078:.151)*v;
          return [branch.clone().add(V(r*dx-w*dz,bloom?.079*v:height*v+.042*sin(PI*v),r*dz+w*dx)),
            green.clone().lerp(tint,.041+.91*v)];
        });
      }
    }
  }
  return b.geometry();
}
function clump(low){
  const b=new Bed(),rand=sequence(639);
  for(let i=0;i<(low?8:15);i++){
    const a=i*2.4,d=rand(.017,.57),h=rand(.47,1.09);
    b.sheet(1,3,(u,v)=>{
      const r=d+.38*v*v,w=(u-.5)*.099*(1-v**3);
      return [V(cos(a)*r+w*sin(a),v*h-.084,sin(a)*r-w*cos(a)),root.clone().lerp(tip,.29+.67*v),v*v];
    });
  }
  return b.geometry();
}
function flower(low,small=false){
  const b=new Bed(),n=small?7:low?9:15;
  const white=C(0xfff9d9),edge=C(0xffecca);
  const point=V(.113,1,0);
  b.tube(t=>V(.113*t*t,t*1.07-.086,0),t=>(small?.036:.026)*(1.31-.68*t),root,blade,small?5:8,small?4:9,1);
  for(let k=0;k<(small?2:5);k++){
    const h=.11+.138*k;
    b.leaf(V(.113*h*h,h,0),k*2.39,.367,.192,.093,root,blade,h*h,small?2:6);
  }
  const right=V(0,.462,-.887),normal=V(0,.887,.462);
  const shape=(a,r,u,v)=>{
    const breadth=.079*(2*u-1)*(.09+.95*sin(PI*v)**.54);
    const d=.091+r*v;
    const lift=.061*sin(v*PI*1.17)+.093*v**3+.022*abs(2*u-1);
    const p=point.clone().addScaledVector(right,sin(a)*d+cos(a)*breadth)
      .addScaledVector(normal,lift);
    p.x+=cos(a)*d-sin(a)*breadth;
    return p;
  };
  for(let j=0;j<n;j++){
    const a=TAU*j/n,r=.282+.036*cos(j*2.439);
    b.sheet(small?2:4,small?3:low?5:8,(u,v)=>{
      const col=amber.clone().lerp(white,.11+.84*s(v,.0,.71));
      col.lerp(edge,v**8).multiplyScalar(.81+.18*sin(u*PI));
      return [shape(a,r,u,v),col,1];
    });
  }
  b.ellipse(point.clone().addScaledVector(normal,.044),V(.143,.096,.132),(u,v)=>seed.clone().lerp(amber,v),small?7:14,small?4:8,1);
  if(!small)for(let j=0;j<(low?13:34);j++){
    const d=.133*(j/(low?13:34))**.58,a=2.399*j;
    const p=point.clone().addScaledVector(right,d*sin(a)).addScaledVector(normal,.137-.044*(d/.133)**2);
    p.x+=d*cos(a);
    b.ellipse(p,V(.013,.019,.013),edge,5,3,1);
  }
  return b.geometry();
}

export function field(parent,{tree,rocks,grass,low},state){
  const rnd=sequence(72814),batches=plots(parent);
  const row=tree.scene.getObjectByProperty('isMesh',true),shape=row.geometry.clone();
  shape.computeBoundingBox();
  const box=shape.boundingBox,center=box.getCenter(V()),k=1/(box.max.y-box.min.y);
  shape.translate(-center.x,-box.min.y,-center.z);shape.scale(k,k,k);
  const poses=trees.map(([x,z,h])=>[x,ground(x,z)-.21,z,h,Math.atan2(-x,-z-5)+rnd(-.47,.47),0xffefdc]);
  const near=low?13:19;
  batches.add('Magnolias',shape,row.material,poses,near);
  const rough=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide});
  batches.add('Distant canopies',farMagnolia(),rough,poses,low?44:61,near);
  const pieces=[];rocks.scene.traverse(m=>{if(m.isMesh)pieces.push(m)});
  const rock=pieces[2]||pieces[0],geo=rock.geometry.clone();
  geo.computeBoundingBox();
  const dimensions=geo.boundingBox.getSize(V());geo.center();geo.scale(2/dimensions.x,2/dimensions.y,2/dimensions.z);
  const stones=crags.map(([x,z,r])=>[x,ground(x,z)-.214,z,[r,r*.739,r],rnd(0,TAU),0xffefcd]);
  batches.add('Sun-warmed stones',geo,rock.material,stones,low?34:52);
  turf(parent,{grass,low},rock.material.map);
  const petals=softPetals(state.clock);
  const heads=daisies.map(([x,z,h,index])=>[x,ground(x,z),z,h,rnd(-1.54,1.54),hues[index]]);
  state.buds=heads.map(([x,y,z,h,a])=>V(x+.113*h*cos(a),y+1.16*h,z-.113*h*sin(a)));
  batches.add('Giant daisies',flower(low),petals,heads,low?19:29);
  batches.add('Wildflower hills',flower(true,true),petals,heads,low?46:63,low?19:29);
  const tufts=[],posies=[];
  function sow(x,z,h,flower){
    const y=ground(x,z);
    if(y<.36&&z>21)return;
    tufts.push([x,y-.021,z,[h*1.42,h,h*1.32],rnd(0,TAU),0xe8ee96]);
    if(flower)posies.push([x,y,z,h*1.37,rnd(0,TAU),hues[Math.floor(rnd(0,hues.length))]]);
  }
  for(let i=0;i<16500;i++){
    const x=rnd(-73,73),z=rnd(-78,68),d=hypot(x,z+5);
    if(pathGap(x,z)<1.12||d<6.13||hypot(x-28,z+38)<9.11||hypot(x+39,z-26)<3.93)continue;
    const wave=.45*sin(x*.419-.27*z)+.52*cos(.311*x+.517*z);
    sow(x,z,rnd(.17,.39)+.094*wave,rnd()<.35+.24*wave);
  }
  for(let i=0;i<(low?310:567);i++){
    const a=i*2.399,r=rnd(.81,10.83),h=rnd(.057,.142)+s(r,4.17,6.21)*rnd(.08,.37);
    sow(r*sin(a),r*cos(a)-5,h,rnd()<(r<4?.16:.41));
  }
  batches.add('Flower meadow',flower(true,true),petals,posies,low?11:17);
  batches.add('Clover and grass',clump(low),petals,tufts,low?9:14);
  return batches.update;
}
