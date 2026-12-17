import * as T from 'three';
import {stream,sandHeight,occlusion} from './reef-layout.js?v=pearl7';

export const {sin,cos,PI,abs,sqrt,max,min,pow}=Math;
export const V=(...p)=>new T.Vector3(...p),C=c=>new T.Color(c);
export const TAU=2*PI;
const {smoothstep:s}=T.MathUtils;

export function shoalTide(){
  // A repeating field of refracted wave ridges. Two moving projections
  // through it produce intersecting caustics without a second ground pass.
  const size=256,n=8,data=new Uint8Array(size*size*4),rand=stream(391);
  const dots=Array.from({length:n*n},()=>[rand(.12,.88),rand(.09,.91)]);
  let k=0;
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const u=i*n/size,v=j*n/size;
    const p=u+.135*sin(TAU*(3*v-u)/n)+.066*cos(TAU*5*u/n);
    const q=v+.118*cos(TAU*(2*u+v)/n)+.042*sin(TAU*4*v/n);
    let a=9,b=10;
    for(let x=Math.floor(p)-1;x<=Math.floor(p)+1;x++){
      for(let y=Math.floor(q)-1;y<=Math.floor(q)+1;y++){
        const dot=dots[(x+n)%n+n*((y+n)%n)];
        const d=(p-x-dot[0])**2+(q-y-dot[1])**2;
        if(d<a){b=a;a=d}else if(d<b)b=d;
      }
    }
    const line=sqrt(b)-sqrt(a);
    data[k++]=255*(.82*Math.exp(-138*line*line)+.18*Math.exp(-13*line*line));
    data[k++]=rand()*255;
    data[k++]=min(255,254*sqrt(a));
    data[k++]=255;
  }
  const film=new T.DataTexture(data,size,size);
  film.generateMipmaps=true;film.minFilter=T.LinearMipmapLinearFilter;film.magFilter=T.LinearFilter;
  film.wrapS=film.wrapT=T.RepeatWrapping;film.needsUpdate=true;
  return {time:{value:0},film:{value:film}};
}

// A 3.64 m patch of scanned sand carries real grains and fine ripples.
// A second projection at a different angle breaks up the repeat. Preserve
// hue through the dense water by using the lightness of the shells.
function seabed(shader,layer){
  shader.uniforms.specks={value:layer};
  shader.fragmentShader='uniform sampler2D specks;\n'+shader.fragmentShader.replace(
    '#include <map_fragment>',`
      vec2 shells=mat2(.32,-.27,.27,.32)*vWater.xz;
      vec3 fines=texture2D(map,vMapUv).rgb;
      float pieces=dot(texture2D(specks,shells).rgb,vec3(.21,.65,.14));
      float stoneSize=smoothstep(.12,.52,pieces);
      float sandLight=sqrt(dot(fines,vec3(.24,.6,.16)));
      float sandBank=.5+.5*cos(vWater.z*.98+2.7*cos(vWater.x*.62));
      vec3 mixedSand=mix(vec3(2.26,2.53,2.47),vec3(2.4,2.47,2.16),sandBank);
      diffuseColor.rgb*=mixedSand*sandLight*(.837+.655*pieces+.115*stoneSize);
    `);
}
// Project fossil coral by world distance. Residual normal slopes on each
// axis let the same sculpt keep its grain across steep edges and the rim.
function limestone(shader,mat,low){
  shader.uniforms.deposit={value:mat.deposit};
  shader.uniforms.cavity={value:mat.cavity};
  shader.fragmentShader='uniform sampler2D deposit; uniform sampler2D cavity;\n'+shader.fragmentShader.replace(
    '#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 n=inverseTransformDirection(normal,viewMatrix);
      vec3 band=vWater*.31;
      ${low?`
        vec2 uvR=band.xz+band.y*vec2(.83,.692);
        vec3 lime=texture2D(deposit,uvR).rgb;
        vec2 pp=texture2D(cavity,uvR).xy*2.-1.;
        vec3 slope=vec3(pp.x,.83*pp.x+.692*pp.y,pp.y);
      `:`
        vec3 w=n*n; w*=w;
        w/=max(.001,w.x+w.y+w.z);
        vec3 lime=w.x*texture2D(deposit,band.zy).rgb
                 +w.y*texture2D(deposit,band.xz).rgb
                 +w.z*texture2D(deposit,band.xy).rgb;
        vec2 sx=texture2D(cavity,band.zy).xy*2.-1.;
        vec2 sy=texture2D(cavity,band.xz).xy*2.-1.;
        vec2 sz=texture2D(cavity,band.xy).xy*2.-1.;
        vec3 slope=w.x*vec3(0.,sx.yx)+w.y*vec3(sy.x,0.,sy.y)+w.z*vec3(sz,0.);
      `}
      normal=transformDirection(n+.54*(slope-dot(n,slope)*n),viewMatrix);
      float dust=dot(lime,vec3(.31,.57,.12));
      diffuseColor.rgb*=mix(vec3(.53,.61,.71),vec3(1.72,1.53,1.34),smoothstep(.023,.41,dust));
      diffuseColor.rgb+=vec3(.039,.035,.022)*smoothstep(.24,.51,dust);
    `);
}

// Share the same light projection across the sand, animals and plants.
// Bind-space weights keep the holdfast of the grass anchored in the rock.
export function sunlit(mat,tide,key,bend=''){
  const original=mat.onBeforeCompile;
  const prefix='uniform float tide; varying vec3 vWater;\n'+(key==='flora'?'varying vec3 vPolyp;\n':'');
  const stone=key==='rock'||key==='arcade-stone',sand=key==='sand';
  const deposit=stone&&tide.scans;
  if(deposit){mat.deposit=deposit.coral;mat.cavity=deposit.cavities}
  if(sand&&tide.scans)mat.specks=tide.scans.grit;
  mat.customProgramCacheKey=()=> 'lagoon-v2-'+key+(deposit||mat.specks?tide.low?'-low':'-full':'');
  mat.onBeforeCompile=shader=>{
    original.call(mat,shader);
    Object.assign(shader.uniforms,{tide:tide.time,film:tide.film});
    shader.vertexShader=prefix+(bend?'attribute float flow;\n':'')+shader.vertexShader.replace(
      '#include <project_vertex>',`
        ${key==='flora'?'vPolyp=position;':''}
        ${bend}
        vec4 lagoonPosition=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          lagoonPosition=instanceMatrix*lagoonPosition;
        #endif
        vWater=(modelMatrix*lagoonPosition).xyz;
        #include <project_vertex>`);
    shader.fragmentShader=prefix+'uniform sampler2D film;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        vec2 wave=(vWater.xz+vWater.y*vec2(.37,-.2))*.1094;
        wave+=.031*sin(8.1*wave.yx+tide*.45);
        vec3 fa=texture2D(film,wave+vec2(.026,.017)*tide).rgb;
        vec3 fb=texture2D(film,wave.yx*1.28+vec2(.23,-.009*tide)).rgb;
        float shine=fa.r*.63+fb.r*.29+fa.r*fb.r;
        float projectedLight=.75+.059*sin(vWater.x*.72-vWater.z*.32+tide*.36);
        ${stone?`
        vec3 crevice=texture2D(film,vWater.xy*.66+vWater.zy*.42).rgb;
        projectedLight*=.58+.45*crevice.y+.27*crevice.b+.16*fa.b;
        outgoingLight+=vec3(.006,.062,.07)*smoothstep(.47,.7,crevice.b);`:''}
        ${key==='flora'?`
        vec3 polyp=texture2D(film,(vPolyp.xz+.73*vPolyp.zy)*.86).rgb;
        float vein=43.*atan(vPolyp.x,vPolyp.z+.001)+vPolyp.y*4.;
        float striation=max(0.,cos(vein))*(1.-smoothstep(.64,2.71,fwidth(vein)));
        float ring=.5+.5*sin(49.*length(vPolyp.xz)-.16*striation+polyp.b);
        projectedLight*=.65+.26*polyp.y+.14*polyp.b+.18*polyp.r+.19*striation+.17*ring;
        outgoingLight+=diffuseColor.rgb*(.15+.12*striation+.13*ring);
        outgoingLight+=vec3(.19,.137,.33)*pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.2);`:''}
        outgoingLight*=vec3(.83,1.,1.)*(projectedLight+shine*${sand?'.91':'.72'});
        outgoingLight+=vec3(.29,.87,1.)*shine*${sand?'.14':'.063'};
        ${sand?`
          outgoingLight*=vec3(.4,.674,.85);
          float distanceToEye=length(vWater.xz-cameraPosition.xz);
          diffuseColor.a*=1.-smoothstep(33.,68.,distanceToEye);`:''}
        #include <opaque_fragment>`);
    if(mat.specks)seabed(shader,mat.specks);
    if(deposit)limestone(shader,mat,tide.low);
  };
  mat.userData.reef=true;
  return mat;
}

export function terrain(parent,sand,low,tide){
  const n=low?118:182;
  const g=new T.PlaneGeometry(193,193,n,n);
  g.rotateX(-PI/2);g.translate(0,0,-5);
  const p=g.attributes.position,colors=[];
  const color=C(),sun=C(0x9ce4dd),shade=C(0x397ba2);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    const d=Math.hypot(x,z+5),contact=occlusion(x,z);
    p.setY(i,sandHeight(x,z));
    const shadow=.22+.085*sin(z*.622+sin(x*.343))+.09*cos(x*1.04+.28*z)+.96*contact;
    color.copy(sun).lerp(shade,min(1,shadow+.26*s(d,56,86)));
    colors.push(color.r,color.g,color.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  sand.wrapS=sand.wrapT=T.RepeatWrapping;
  sand.repeat.set(53,53);sand.anisotropy=low?2:6;sand.needsUpdate=true;
  const grains=tide.scans?.grains;
  if(grains)grains.repeat.copy(sand.repeat);
  const material=sunlit(new T.MeshStandardMaterial({
    vertexColors:true,map:sand,normalMap:grains||null,normalScale:new T.Vector2(.62,.62),roughness:.86
  }),tide,'sand');
  // Expose the shared DataTexture to the world's normal disposal path.
  material.reefLight=tide.film.value;
  material.transparent=true;
  const floor=new T.Mesh(g,material);floor.receiveShadow=true;floor.renderOrder=-9;
  floor.name='Pearl Lagoon · rippled sand';parent.add(floor);
}

// A small indexed parametric surface builder. Variable width across each
// section gives the fins and membranes a folded, rounded silhouette.
export class Surface{
  p=[];c=[];f=[];indices=[];seams=[];
  grid(nx,ny,point,closed=false){
    const start=this.p.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const [p,col,weight=0]=point(i/nx,j/ny);
      this.p.push(p.x,p.y,p.z);this.c.push(col.r,col.g,col.b);this.f.push(weight);
      if(closed&&i===nx)this.seams.push([this.f.length-nx-1,this.f.length-1]);
      if(!i||!j)continue;
      const d=start+j*(nx+1)+i,c=d-1,b=d-nx-1,a=b-1;
      this.indices.push(a,b,c,c,b,d);
    }
  }
  bead(center,scale,col,n=8,k=4,flow=0){
    this.grid(n,k,(u,v)=>{
      const a=u*TAU,b=(v-.5)*PI*.998;
      const p=V(cos(b)*sin(a),sin(b),cos(b)*cos(a)).multiply(scale).add(center);
      const c=typeof col==='function'?col(u,v):col;
      return [p,c,flow];
    },true);
  }
  tube(points,radii,base,tip,n=6,flow=0){
    let axis=V(0,0,1);
    const sections=points.map((p,i)=>{
      const t=points[min(points.length-1,i+1)].clone().sub(points[max(0,i-1)]).normalize();
      if(abs(t.dot(axis))>.97)axis.set(1,0,0);
      const right=t.clone().cross(axis).normalize();
      axis=right.clone().cross(t).normalize();
      return [right,axis];
    });
    this.grid(n,points.length-1,(u,f)=>{
      const j=Math.round(f*(points.length-1)),r=radii[j],b=sections[j],a=u*TAU;
      const p=points[j].clone().addScaledVector(b[0],r*cos(a)).addScaledVector(b[1],r*sin(a));
      return [p,base.clone().lerp(tip,f),flow*max(0,p.y)**1.48];
    },true);
  }
  geometry(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    g.setAttribute('flow',new T.Float32BufferAttribute(this.f,1));
    g.setIndex(this.indices);g.computeVertexNormals();
    const n=g.attributes.normal,a=V(),b=V();
    for(const [first,last] of this.seams){
      a.fromBufferAttribute(n,first).add(b.fromBufferAttribute(n,last)).normalize();
      n.setXYZ(first,a.x,a.y,a.z);n.setXYZ(last,a.x,a.y,a.z);
    }
    return g;
  }
}

export function clusters(parent){
  const groups=[],matrix=new T.Matrix4(),frustum=new T.Frustum();
  const q=new T.Quaternion(),rotation=new T.Euler();
  function batch(name,geo,mat,poses,limit,farGeo=null,detail=14){
    if(!poses.length)return;
    const meshes=(farGeo?[geo,farGeo]:[geo]).map((shape,i)=>{
      const mesh=new T.InstancedMesh(shape,mat,poses.length);
      mesh.name=name+(i?' · distance':'');mesh.frustumCulled=false;mesh.count=0;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      parent.add(mesh);
      return mesh;
    });
    geo.computeBoundingSphere();
    const records=poses.map(([x,y,z,size,yaw=0,tint=0xffffff,lean=0])=>{
      const scale=typeof size==='number'?V(size,size,size):size;
      q.setFromEuler(rotation.set(0,yaw,lean,'YXZ'));
      const transform=new T.Matrix4().compose(V(x,y,z),q,scale);
      return {x,z,transform,color:C(tint),bounds:geo.boundingSphere.clone().applyMatrix4(transform)};
    });
    groups.push({meshes,records,limit,detail});
  }
  function update(eye,camera){
    const use=camera?.isPerspectiveCamera;
    if(use){
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    }
    for(const {meshes,records,limit,detail} of groups){
      for(const mesh of meshes)mesh.count=0;
      for(const {x,z,bounds,transform,color} of records){
        const r=bounds.radius+limit;
        const d2=(eye.x-x)**2+(eye.z-z)**2;
        if(d2>r*r||use&&!frustum.intersectsSphere(bounds))continue;
        const mesh=meshes[1]&&d2>(detail+bounds.radius)**2?meshes[1]:meshes[0];
        mesh.setMatrixAt(mesh.count,transform);mesh.setColorAt(mesh.count++,color);
      }
      for(const mesh of meshes){
        mesh.visible=mesh.count!==0;
        if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
      }
    }
  }
  return {batch,update};
}
