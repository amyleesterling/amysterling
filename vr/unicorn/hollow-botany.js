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
  function update(eye,camera){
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

// Both versions have their root at zero, so switching at a distance
// keeps the canopy in place even on high ground.
export function magnolias(batches,tree,poses,near,far,rand){
  const row=tree?.scene.getObjectByProperty('isMesh',true);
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
