// Parametric garden surfaces. The growth attribute drives wind, keeping
// roots fixed. Closed rings share normals without losing the seam UVs.
import * as T from 'three';
const {sin,cos,PI,max,min,abs}=Math,TAU=2*PI;
const V=(...v)=>new T.Vector3(...v),C=c=>new T.Color(c);

export class Bed {
  positions=[];indices=[];colors=[];uv=[];growth=[];join=[];
  sheet(n,k,fn,closed=false,flip=false){
    const first=this.growth.length;
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
      const [p,c,weight=0,u=i/n,v=j/k]=fn(i/n,j/k);
      this.positions.push(p.x,p.y,p.z);
      this.colors.push(c.r,c.g,c.b);this.growth.push(weight);this.uv.push(u,v);
      if(i===0||j===0)continue;
      const d=first+j*(n+1)+i,c1=d-1,b=d-n-1,a=b-1;
      if(flip)this.indices.push(a,b,c1,b,d,c1);else this.indices.push(a,c1,b,b,c1,d);
    }
    if(closed)for(let j=0;j<=k;j++)this.join.push([first+j*(n+1),first+j*(n+1)+n]);
  }
  ellipse(center,size,tint,n=10,k=6,growth=0){
    const c=typeof tint==='function'?tint:()=>tint;
    this.sheet(n,k,(u,v)=>{
      const a=u*TAU,b=(v-.5)*PI*.9997;
      return [V(cos(a)*cos(b),sin(b),sin(a)*cos(b)).multiply(size).add(center),c(u,v),growth];
    },true);
  }
  tube(curve,radius,start,tip,n=8,k=6,wind=0){
    let normal=V(0,0,1);
    const sections=[];
    for(let i=0;i<=k;i++){
      const t=i/k,base=curve(t);
      const tangent=curve(min(1,t+.002)).sub(curve(max(0,t-.002))).normalize();
      if(abs(normal.dot(tangent))>.94)normal.set(1,0,0);
      const u=normal.clone().cross(tangent).normalize();
      normal=tangent.clone().cross(u).normalize();
      sections.push([base,u,normal,typeof radius==='number'?radius:radius(t)]);
    }
    this.sheet(n,k,(u,v)=>{
      const [p,x,y,r]=sections[Math.round(v*k)],a=u*TAU;
      const q=p.clone().addScaledVector(x,r*cos(a)).addScaledVector(y,r*sin(a));
      return [q,start.clone().lerp(tip,v),wind*v*v];
    },true);
  }
  leaf(base,a,r,h,width,from,to,wind=0,detail=6){
    this.sheet(4,detail,(u,v)=>{
      const w=width*(2*u-1)*(sin(v*PI)**.8+.008);
      const d=v*r,y=v*h+.194*r*sin(PI*v)+.37*abs(w);
      const p=V(cos(a)*d-w*sin(a),y,sin(a)*d+w*cos(a)).add(base);
      const c=from.clone().lerp(to,v).multiplyScalar(u===.5?1.37:.92+.091*sin(v*TAU*3));
      return [p,c,wind*(.41+.59*v)];
    });
  }
  geometry(){
    const geometry=new T.BufferGeometry();
    const set=(name,values,n)=>geometry.setAttribute(name,new T.Float32BufferAttribute(values,n));
    set('position',this.positions,3);set('color',this.colors,3);set('uv',this.uv,2);set('growth',this.growth,1);
    geometry.setIndex(this.indices);geometry.computeVertexNormals();
    const n=geometry.attributes.normal,a=V(),b=V();
    for(const [i,j] of this.join){
      a.fromBufferAttribute(n,i).add(b.fromBufferAttribute(n,j)).normalize();
      n.setXYZ(i,a.x,a.y,a.z);n.setXYZ(j,a.x,a.y,a.z);
    }
    geometry.computeBoundingSphere();
    return geometry;
  }
  build(parent,name,mat){
    const m=new T.Mesh(this.geometry(),mat);m.name=name;parent.add(m);return m;
  }
}

export function plots(parent){
  const rows=[],turn=new T.Quaternion(),rot=new T.Euler(),scale=V();
  const frustum=new T.Frustum(),pv=new T.Matrix4();
  function add(name,geometry,material,places,far,near=0){
    if(!places.length)return;
    const mesh=new T.InstancedMesh(geometry,material,places.length);
    mesh.name=name;mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if(!geometry.boundingSphere)geometry.computeBoundingSphere();
    const records=places.map(([x,y,z,size,yaw=0,tint=0xffffff,lean=0])=>{
      turn.setFromEuler(rot.set(0,yaw,lean,'YXZ'));
      if(Array.isArray(size))scale.fromArray(size);else scale.setScalar(size);
      const p=V(x,y,z),m=new T.Matrix4().compose(p,turn,scale);
      return {p,m,c:C(tint),sphere:geometry.boundingSphere.clone().applyMatrix4(m)};
    });
    mesh.setColorAt(0,C(0xffffff));mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.count=0;
    parent.add(mesh);rows.push({mesh,records,far,near});
    return mesh;
  }
  function update(eye,camera,rider){
    const cull=camera?.isPerspectiveCamera;
    if(cull){
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    }
    for(const {mesh,records,far,near} of rows){
      let count=0;
      for(const {p,m,c,sphere} of records){
        const d=p.distanceToSquared(eye);
        if(d>far*far||d<=near*near||cull&&!frustum.intersectsSphere(sphere))continue;
        if(rider){
          const dx=rider.x-eye.x,dz=rider.z-eye.z;
          const f=max(0,min(1,((p.x-eye.x)*dx+(p.z-eye.z)*dz)/max(.001,dx*dx+dz*dz)));
          if((p.x-eye.x-f*dx)**2+(p.z-eye.z-f*dz)**2<(.241*m.elements[5])**2)continue;
        }
        mesh.setMatrixAt(count,m);mesh.setColorAt(count++,c);
      }
      mesh.count=count;mesh.visible=count>0;
      if(count){mesh.instanceColor.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true}
    }
  }
  return {add,update};
}

export function softPetals(clock){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.timeInGarden=clock;
    shader.vertexShader='attribute float growth;uniform float timeInGarden;varying vec2 veins;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`
        veins=uv;
        float phase=timeInGarden*1.61;
        #ifdef USE_INSTANCING
          phase+=.77*instanceMatrix[3].x+.39*instanceMatrix[3].z;
        #else
          phase+=.4*modelMatrix[3].x;
        #endif
        vec2 wind=vec2(.051*sin(phase)+.021*sin(2.13*phase),.027*cos(phase*.93));
        transformed.xz+=wind*growth;
        #include <project_vertex>`);
    shader.fragmentShader='varying vec2 veins;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        float line=veins.x*71.+.73*sin(veins.y*13.+veins.x*7.6);
        float fine=1.-smoothstep(.43,2.8,fwidth(line));
        float grain=.5+.5*sin(line);
        float edge=pow(max(.0,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
        outgoingLight*=1.-fine*grain*.14;
        outgoingLight+=diffuseColor.rgb*(.18+.17*edge);
        outgoingLight+=vec3(.184,.119,.049)*edge;
        #include <opaque_fragment>`);
  };
  return mat;
}

function farMagnolia(rand){
  const b=new Bed(),wood=C(0x664033),light=C(0x966747);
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

// The nursery sprig is almost flat when seen edge on. Three forks give
// visitors the same dense crown from the path, the back and underneath.
const forks=[
  [.271,.374,-.057,.012,.709,.642,.064],
  [.223,.279,.104,.073,2.003,.556,-.191],
  [.134,.248,-.031,-.146,3.462,.586,.169]
];
function magnoliaWood(distant=false){
  const b=new Bed(),bark=C(0x683937),shade=C(0x503127),gold=C(0x875331);
  function limb(curve,radii,n,k){
    if(distant){n=max(5,Math.round(n*.48));k=max(3,Math.round(k*.46))}
    const axis=V(),x=V(1,.2,.7),z=V();
    const frames=[];
    for(let i=0;i<=k;i++){
      const t=i/k;
      axis.copy(curve(min(1,t+.001))).sub(curve(max(0,t-.001))).normalize();
      z.crossVectors(x,axis).normalize();x.crossVectors(axis,z).normalize();
      frames.push([curve(t),x.clone(),z.clone(),radii(t)]);
    }
    b.sheet(n,k,(u,t)=>{
      const a=u*TAU,[p,x,z,r]=frames[Math.round(t*k)];
      const grain=.5+.5*cos(11*a+.46*sin(a*3+t*13)+.98*sin(t*6.21+a));
      const lobes=1+.066*grain+.116*cos(3*a+2.39*t)+.063*sin(5*a);
      const col=shade.clone().lerp(bark,grain*.6+.25).lerp(gold,.519*t);
      return [p.clone().addScaledVector(x,r*lobes*sin(a)).addScaledVector(z,r*lobes*cos(a)),col];
    },true);
  }
  const base=t=>V(.019*sin(5.346*t)+.011*cos(t*11),.417*t-.038,.017*cos(8.723*t));
  const upper=V(forks[0][2],forks[0][1],forks[0][3]);
  function trunk(t){
    return base(t).lerp(upper,T.MathUtils.smoothstep(t,.49,1));
  }
  limb(trunk,t=>.041-.032*t+.043*(1-t)**7,29,25);
  for(let i=0;i<7;i++){
    const a=i*2.399;
    limb(t=>trunk(.245*(1-t)**2).add(V(.152*t*cos(a),.018*sin(PI*t),.173*t*sin(a))),
      t=>.026-.023*t,10,8);
  }
  for(const [j,[start,y,x,z]] of forks.entries()){
    const from=trunk(start/.417),end=V(x,y,z);
    if(j){
      const branch=t=>from.clone().lerp(end,t).add(V(.018*sin(PI*t),-.031*sin(PI*t),.019*sin(PI*t)));
      limb(branch,t=>.021-.013*t+.006*(1-t)**5,15,15);
      // Nodes and small offshoots grow just below a fork.
      for(const side of [-1,1]){
        const at=branch(.34+.189*side);
        const tip=end.clone().add(V(.083*side,.082,.056));
        const q=t=>at.clone().lerp(tip,t).add(V(.043*side*sin(t*PI),.017*sin(t*PI),0));
        limb(q,t=>.0089-.007*t,8,8);
        if(distant)continue;
        for(let k=0;k<5;k++)b.leaf(q(.73+k*.061),2.4*k+j,.062,.056,.022,C(0x194c33),C(0x609238));
      }
    }
    limb(t=>end.clone().add(V(-.006*sin(5*t),.112*t,.004*sin(t*PI))),t=>.011-.009*t,9,9);
  }
  return b.geometry();
}

function wovenBark(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.779,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 wood;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nwood=position;');
   shader.fragmentShader='varying vec3 wood;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=wood*vec3(184.,18.23,175.);
     p.xz+=.633*sin(p.yy+1.073*p.zx)+.34*sin(p.yy*2.243+p.xz*.239);
     float grain=(.5+.5*cos(p.x*2.831-p.z*2.297+.492*sin(p.y*3.114+p.x)));
     float scales=sin(p.x*1.41+p.z*.97)*sin(p.z*2.27-p.y*2.);
     float strength=1.-smoothstep(.243,1.6,length(fwidth(p)));
     vec3 mottled=fract(floor(wood*vec3(1736.,581.,1783.))*.1641);
     mottled+=dot(mottled,mottled.zxy+64.23);
     float fleck=fract(mottled.x*mottled.y+mottled.z);
     diffuseColor.rgb*=.942+strength*(.36*(fleck-.5)+.361*(grain-.44)+.32*scales);
     float lichens=sin(wood.x*54.-wood.y*46.8)*sin(wood.z*88.-wood.x*9.81);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.089,.136,.026),
       (1.-smoothstep(.046,.293,wood.y))*smoothstep(-.74,.27,lichens+.24*scales)*.732);
   `);
 };
 return mat;
}
function orchard(batches,row,tree,poses,near,far){
  const model=row.geometry.clone();
  model.computeBoundingBox();
  const box=model.boundingBox,p=model.attributes.position;
  const h=box.max.y-box.min.y,root=V(),point=V();
  let count=0;
  for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i);
    if(point.y<box.min.y+h*.031){root.add(point);count++}
  }
  root.multiplyScalar(1/count);
  model.translate(-root.x,-root.y,-root.z);model.scale(1/h,1/h,1/h);
  model.computeBoundingSphere();
  const thin=new T.BufferGeometry();
  for(const [name,attr] of Object.entries(model.attributes))thin.setAttribute(name,attr);
  thin.setIndex(new T.BufferAttribute(tree.canopy,1));
  thin.boundingSphere=model.boundingSphere.clone();
  const high=[],low=[];
  for(const [x,y,z,size,yaw,tint] of poses){
    for(const [j,[,dy,dx,dz,a,len,tilt]] of forks.entries()){
      const w=size*len;
      const place=[x+size*(cos(yaw)*dx+sin(yaw)*dz),y+size*dy,z+size*(cos(yaw)*dz-sin(yaw)*dx),
        [w*1.167,w,w*1.63],yaw+a,tint,tilt];
      // The highest fork is also a silhouette at the horizon.
      (j===0?high:low).push(place);
    }
  }
  const all=[...high,...low],farthest=Math.min(48,near*1.94,far);
  const close=Math.min(16,near*.79);
  const rough=wovenBark();
  const mat=row.material;
  if(mat.map)mat.map.anisotropy=4;
  batches.add('Magnolia wood',magnoliaWood(),rough,poses,close);
  batches.add('Magnolia grove',magnoliaWood(true),rough,poses,far,close);
  batches.add('Magnolias',model,mat,all,close);
  batches.add('Distant canopies',thin,mat,high,far,close);
  batches.add('Magnolia branches',thin,mat,low,farthest,close);
}

// Both versions have their root at zero, so switching at a distance
// keeps the canopy in place even on high ground.
export function magnolias(batches,tree,poses,near,far,rand){
  const row=tree?.scene.getObjectByProperty('isMesh',true);
  if(row&&tree.canopy&&row.geometry.attributes.position.count===21720){
    orchard(batches,row,tree,poses,near,far);return;
  }
  if(row){
    const shape=row.geometry.clone();
    shape.computeBoundingBox();
    const box=shape.boundingBox,center=box.getCenter(V()),k=1/(box.max.y-box.min.y);
    shape.translate(-center.x,-box.min.y,-center.z);shape.scale(k,k,k);
    batches.add('Magnolias',shape,row.material,poses,near);
  }
  const rough=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide});
  batches.add('Distant canopies',farMagnolia(rand),rough,poses,far,row?near:-1);
}
