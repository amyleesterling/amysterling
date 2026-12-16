import * as T from 'three';
import {sequence,cavernY,bank,trail,waterY,pools,rocks,vaults} from './starcave-layout.js?v=pearl7';

const {sin,cos,PI,max,min}=Math;
const V=(...a)=>new T.Vector3(...a),C=x=>new T.Color(x),TAU=PI*2;
const {smoothstep:s}=T.MathUtils;

export function floor(parent,{grass,gem,low},lights){
  const n=low?146:212,width=205;
  const shape=new T.PlaneGeometry(width,width,n,n);
  shape.rotateX(-PI/2);shape.translate(0,0,-5);
  const p=shape.attributes.position,col=[],heat=new Float32Array(p.count*3);
  const basalt=C(0x261d47),heather=C(0x553280),shore=C(0x2473af),path=C(0x9a85c3);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=cavernY(x,z),d=trail(x,z),f=bank(x,z);
    p.setY(i,y);
    const q=.5*sin(.31*x+.51*z)+.49*cos(z*.74-x*.35);
    const c=basalt.clone().lerp(heather,.41+.35*q).lerp(shore,1-s(f,-.21,3.6));
    c.lerp(path,(1-s(d,.68,2.68+q*.47))*(.74+.111*q));
    c.multiplyScalar(.68);col.push(c.r,c.g,c.b);
  }
  // Project a soft contact glow onto the actual floor from each group
  // of crystals. The footprint follows the slope without alpha cards.
  for(const [x,z,r,tint] of lights){
    const radius=min(9,r*2.18+1.47),k=1/radius;
    const midX=(x/width+.5)*n,midZ=((z+5)/width+.5)*n;
    const span=1+radius*n/width;
    for(let v=max(0,Math.floor(midZ-span));v<=min(n,midZ+span);v++){
      for(let u=max(0,Math.floor(midX-span));u<=min(n,midX+span);u++){
        const index=v*(n+1)+u;
        const d2=((x-p.getX(index))**2+(z-p.getZ(index))**2)*k*k;
        if(d2>1)continue;
        const glow=.18*(1-d2)**3;
        heat[3*index]+=glow*tint.r;
        heat[3*index+1]+=glow*tint.g;
        heat[3*index+2]+=glow*tint.b;
      }
    }
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(col,3));
  shape.setAttribute('glow',new T.BufferAttribute(heat,3));shape.computeVertexNormals();
  grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.needsUpdate=true;
  grass.repeat.set(65,65);grass.anisotropy=low?2:6;
  const mat=new T.MeshStandardMaterial({
    vertexColors:true,roughness:.73,bumpMap:grass,bumpScale:.071,transparent:true
  });
  mat.onBeforeCompile=shader=>{
    shader.uniforms.stars={value:gem};
    shader.vertexShader='attribute vec3 glow; varying vec3 aurora,stone;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n aurora=glow;stone=position;');
    shader.fragmentShader='uniform sampler2D stars;varying vec3 aurora,stone;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        if(stone.y<-.483)discard;
        vec3 seams=texture2D(stars,stone.xz*.22).rgb;
        vec3 chip=texture2D(stars,stone.xz*.721).rgb;
        outgoingLight=outgoingLight*(.34+.29*seams.g+.41*chip.g)+aurora*(.44+.61*seams.b);
        outgoingLight+=vec3(.29,.64,1.)*.041*smoothstep(.21,.81,seams.g);
        outgoingLight+=vec3(.28,.61,.93)*pow(chip.g,14.)*.33;
        float rim=1.-smoothstep(-.49,-.25,stone.y);
        outgoingLight+=vec3(.04,.35,.74)*rim*rim;
        diffuseColor.a=1.-smoothstep(32.,73.,length(cameraPosition.xz-stone.xz));
        #include <opaque_fragment>`);
  };
  const mesh=new T.Mesh(shape,mat);mesh.name='Moonstone paths';mesh.renderOrder=-6;mesh.receiveShadow=true;parent.add(mesh);
}

export function lakes(parent,{sky,gem},clock){
  const material=new T.ShaderMaterial({
    fog:true,transparent:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock,sky:{value:sky||gem},gem:{value:gem}},
    vertexShader:`#include <fog_pars_vertex>
      varying vec3 shore;
      void main(){
        vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
        shore=world.xyz;
        vec4 mvPosition=viewMatrix*world;
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`#include <fog_pars_fragment>
      varying vec3 shore;
      uniform float clock;
      uniform sampler2D sky,gem;
      void main(){
        vec3 look=normalize(shore-cameraPosition);
        vec2 p=shore.xz;
        vec2 g=texture2D(gem,.06*p+.011*clock).gb;
        float tides=sin(dot(p,vec2(2.1,22.3))+clock*2.1+3.*g.x)
          +.51*cos(.35*p.x-37.7*p.y+clock*2.2)+.33*sin(-p.x*4.+p.y*29.4-clock*1.61);
        vec2 ripple=vec2(.016*tides+.027*(g.x-.5),.039*tides+.031*(g.y-.5));
        vec3 ray=reflect(look,normalize(vec3(ripple.x,1.,ripple.y)));
        float a=atan(ray.x,-ray.z);
        float height=.307+.92*asin(clamp(ray.y,-.99,.99));
        float u=.5+.288*a+.082*sin(2.*a);
        u=1.-abs(mod(u,2.)-1.);
        vec3 skyLight=texture2D(sky,vec2(u,clamp(height,.01,.8))).rgb;
        vec3 pool=mix(vec3(.002,.028,.131),vec3(.041,.084,.228),g.y);
        float spec=pow(max(0.,dot(ray,normalize(vec3(-.226,.43,-.85)))),47.);
        pool+=skyLight*vec3(.81,.89,1.1)+vec3(.31,.51,.718)*spec;
        pool+=vec3(.08,.14,.17)*pow(max(0.,tides*.57),5.)*.58;
        gl_FragColor=vec4(pool,.72+.08*tides+.081*ray.y);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  const disk=new T.CircleGeometry(1,52);disk.rotateX(-PI/2);
  const mesh=new T.InstancedMesh(disk,material,pools.length);
  pools.forEach(([x,z,w,h],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeScale(w+2,1,h+2).setPosition(x,waterY,z)));
  mesh.renderOrder=-5;mesh.name='Mirror lakes';parent.add(mesh);
}

// Ribbed basalt vaults. Each cross-section keeps an irregular profile
// from footing to crown. Separate groups allow normal frustum culling.
function crags(parent,stone){
  const points=[],colors=[],indices=[];
  function tube(section,n,m,hue){
    const start=points.length/3;
    for(let i=0;i<=m;i++){
      const v=i/m,b=section(v);
      for(let j=0;j<n;j++){
        const a=TAU*j/n,facet=.087*sin(a*5+v*6)+.062*cos(a*3+v*7.8)+.041*cos(a*7-14*v);
        const w=1+facet;
        const p=b.pos.clone().addScaledVector(b.radial,w*sin(a)).addScaledVector(b.width,w*cos(a));
        const c=hue.clone().multiplyScalar((.66+.27*sin(3*a+v*5)+facet)*b.light);
        points.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);
        if(i>0){
          const d=start+i*n+j,e=start+i*n+(j+1)%n;
          indices.push(d,e,d-n,d-n,e,e-n);
        }
      }
    }
  }
  function finish(name){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,stone);mesh.name=name;parent.add(mesh);
    return mesh;
  }
  return {tube,finish};
}

export function geology(parent,{gem,low},crystal){
  const stone=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.64,transparent:true});
  stone.forceSinglePass=true;
  stone.onBeforeCompile=shader=>{
    shader.uniforms.veins={value:gem};
    shader.vertexShader='varying vec3 lava;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n lava=position;');
    shader.fragmentShader='varying vec3 lava;uniform sampler2D veins;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        vec3 a=texture2D(veins,.135*(lava.xy+lava.zy*vec2(.63,.28))).rgb;
        vec3 b=texture2D(veins,.29*lava.yz+lava.xz*.18).rgb;
        float seam=pow(a.g*b.g,2.)+.16*a.b;
        float frost=.09*pow(b.g,8.)+.18*pow(a.g,8.);
        outgoingLight*=.38+.6*b.g+.49*a.g;
        outgoingLight+=diffuseColor.rgb*(.26+.48*seam);
        outgoingLight+=vec3(.091,.19,.61)*(frost+.66*seam);
        diffuseColor.a*=1.-smoothstep(33.,55.,length(lava-cameraPosition));
        #include <opaque_fragment>`);
  };
  const rnd=sequence(78342),places=[];
  for(const [i,[x,z,w,h,a,r,d]] of vaults.entries()){
    const body=crags(parent,stone),lateral=V(cos(a),0,sin(a)),axis=V(-sin(a),0,cos(a));
    const y=cavernY(x,z);
    const section=u=>{
      const t=u*PI;
      const q=1+.126*sin(11*t)+.149*cos(5*t+.72)+.106*cos(22*t)+.072*sin(34*t);
      const p=V(x,y-1.73+(h+1.73)*sin(t),z).addScaledVector(lateral,w*cos(t))
                 .addScaledVector(axis,.151*d*sin(t*4.8));
      return {
        pos:p,
        radial:lateral.clone().multiplyScalar(cos(t)).setY(sin(t)).multiplyScalar(r*q),
        width:axis.clone().multiplyScalar(d*(1+.092*sin(7.78*t))),
        light:1.16+.42*cos(3*t)
      };
    };
    body.tube(section,low?10:18,low?23:44,C(i%2?0x3e4697:0x363f92));
    for(const side of [-1,1]){
      for(let j=0;j<(low?8:15);j++){
        const t=rnd(.138,.87),b=section(t),slope=rnd(-.34,.34);
        const p=b.pos.clone().addScaledVector(b.width,.71*side).addScaledVector(b.radial,-.39);
        const axis=b.radial.normalize().multiplyScalar(-1).add(V(slope,0,.31*side));
        const h=rnd(.74,1.42)*r;
        crystal.add(p.x,p.y,p.z,h,min(h*.188,.89),axis,[0x53d8fb,0x9383fc,0x4a65ec][j%3]);
      }
      const p=section(side<0?.96:.04).pos;
      for(const k of [-1,1]){
        const q=p.clone().addScaledVector(axis,k*.92*d);
        if(cavernY(q.x,q.z)>waterY+.12)crystal.bloom(q.x,cavernY(q.x,q.z),q.z,min(6,r*rnd(1.24,1.9)),r*.84,i%4,low?6:11);
      }
    }
    const mesh=body.finish('Basalt vault '+i);
    places.push({mesh,x,z,span:w+d+r});
  }
  const banks=new Map();
  for(const {x,y,z,r,h} of rocks){
    const key=Math.floor(x/46)+','+Math.floor(z/46);
    if(!banks.has(key))banks.set(key,crags(parent,stone));
    const body=banks.get(key);
    for(let j=0;j<(low?2:3);j++){
      const a=j*2.49,px=x+(j?.58*r*cos(a):0),pz=z+(j?.58*r*sin(a):0);
      const radius=r*(j?.49:.901),tall=h*(j?rnd(.42,.78):1);
      body.tube(u=>{
        const w=radius*(1+.074*cos(u*9))*(1-.999*s(u,.58,1)**1.62);
        const p=V(px+.14*r*sin(a)*u,y+tall*(u*1.37-.37),pz+.13*r*cos(a)*u);
        return {pos:p,radial:V(w,0,0),width:V(0,0,w),light:.73+.65*u};
      },low?7:11,low?5:8,C(j?0x585094:0x344884));
    }
    crystal.bloom(x,y+h*.89,z,min(h,3.1),r*.43,Math.floor(rnd(0,4)),low?4:7);
  }
  for(const body of banks.values()){
    const mesh=body.finish('Basalt towers');
    mesh.geometry.computeBoundingSphere();
    const {center:p,radius}=mesh.geometry.boundingSphere;
    places.push({mesh,x:p.x,z:p.z,span:radius});
  }
  return {stone,update(eye){
    for(const {mesh,x,z,span} of places)mesh.visible=(eye.x-x)**2+(eye.z-z)**2<((low?37:53)+span)**2;
  }};
}
