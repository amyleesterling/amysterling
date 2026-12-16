// Keep the next stretch of a walk visible through the trees. From
// above, open up the view to the far banks of the same garden.
import * as T from 'three';
import {gardenRandom,estate} from './estate-plan.js?v=vista25';
import {distantLandmarks,distantCourt} from './estate-distance.js?v=silhouette28';
const {sin,cos,PI}=Math;
export function highView(height){
  return T.MathUtils.smoothstep(height,3.9,11.2);
}

export function fogEnd(low,lift){
  return (low?83:116)+lift*(low?188:196);
}

// One sorted draw for the two banks of cloud below the lip of the island.
// Keep the approaches to the palace and the lookout clear. The foreground
// wisps are always behind the nearest bank of flowers, also in stereo.
function bank(parent,map,low){
  const cloud=[],rnd=gardenRandom(1933);
  for(let band=0;band<2;band++){
    const n=band?(low?24:35):(low?35:48);
    for(let k=0;k<n;k++){
      const a=2*PI*(k+rnd(-.34,.34))/n;
      const drift=11*sin(6*a)+14*cos(5*a);
      const radius=band?rnd(209,236)+drift:rnd(153,191)+drift;
      const w=band?rnd(86,166):rnd(31,99);
      const x=radius*sin(a),z=estate.z+radius*cos(a);
      const clear=Math.abs(x)<42&&z> -69;
      const y=(band?rnd(-46,-17):rnd(-24,-5))-(clear?.38:.177)*w+7*cos(5*a);
      cloud.push({x,y,z,w,phase:rnd(0,PI*2),tile:k%4});
    }
  }
  const g=new T.InstancedBufferGeometry();
  const quad=new T.PlaneGeometry();
  g.setIndex(quad.index);g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv);
  const pos=new T.InstancedBufferAttribute(new Float32Array(cloud.length*4),4).setUsage(T.DynamicDrawUsage);
  const layer=new T.InstancedBufferAttribute(new Float32Array(cloud.length),1).setUsage(T.DynamicDrawUsage);
  g.setAttribute('centre',pos);g.setAttribute('tile',layer);
  const m=new T.ShaderMaterial({
    uniforms:{atlas:{value:map},presence:{value:0}},transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 centre;attribute float tile;
      uniform float presence;
      varying vec2 st;varying float alpha;
      void main(){
        vec4 p=modelViewMatrix*vec4(centre.xyz,1.);
        st=(uv*.995+.0025+vec2(mod(tile,2.),floor(tile*.5)))*.5;
        alpha=presence*smoothstep(18.,46.,-p.z)*(1.-smoothstep(392.,665.,-p.z));
        p.xy+=position.xy*centre.w*vec2(1.,.65625);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`uniform sampler2D atlas;varying vec2 st;varying float alpha;
      void main(){
        vec4 puff=texture2D(atlas,st);
        if(puff.a*alpha<.007)discard;
        vec3 lit=mix(puff.rgb,vec3(1.,.69,.72),.31);
        gl_FragColor=vec4(lit,puff.a*alpha*.88);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;
  mesh.name='Clouds at the garden rim';mesh.renderOrder=-4;
  parent.add(mesh);
  return (t,eye,amount)=>{
    mesh.visible=amount>0;
    if(!mesh.visible)return;
    for(const c of cloud)c.d=(c.x-eye.x)**2+(c.y-eye.y)**2+(c.z-eye.z)**2;
    cloud.sort((a,b)=>b.d-a.d);
    let j=0;
    for(const {x,y,z,w,phase,tile}of cloud){
      pos.setXYZW(j,x+1.54*sin(t*.074+phase),y+.56*sin(.14*t+phase),z,w);
      layer.setX(j++,tile);
    }
    pos.needsUpdate=layer.needsUpdate=true;
    g.instanceCount=j;m.uniforms.presence.value=amount*.94;
  };
}
export function skyline(parent,map,low){
  const root=new T.Group();root.name='Garden from above';
  parent.add(root);
  const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const sights=distantLandmarks(root,low,paint),court=distantCourt(root,paint);
  const billows=bank(root,map,low);
  return (t,eye)=>{
    const height=highView(eye.y);
    // The château gates can still be seen on foot from the end
    // of the walk. Switch the arches and lake at their normal distances.
    const reach=eye.y>75?825:fogEnd(low,height);
    sights(eye,reach);court(eye,reach);
    billows(t,eye,eye.y>75?.665:height);
    if(!height)return 0;
    return eye.y>75?825:(low?96:141)+(low?254:239)*height;
  };
}

// Fit the visible garden and palace in a single shot. Compute the
// directions to the rim and roofline before choosing the field of view.
const edge=[];
for(let j=0;j<96;j++){
  const a=2*PI*j/96;
  edge.push([estate.rx*sin(a),4,estate.rz*cos(a)]);
  edge.push([(estate.rx+5)*sin(a),-57,(estate.rz+5)*cos(a)]);
}
for(const x of [-14,14])for(const z of [185,215]){
  edge.push([x,32,z],[x,-15,z]);
}
export function highCamera(camera,origin,turn=0,tilt=0){
  const bearing=.43+turn*3.1;
  const angle=T.MathUtils.clamp(.577-.83*tilt,.343,1.51);
  const distance=375,r=distance*cos(angle);
  const x=sin(bearing),z=cos(bearing),height=distance*sin(angle);
  const local=new T.Vector3(r*x,height,estate.z+r*z);
  let lo=PI,hi=-PI;
  for(const [a,h,b] of edge){
    const pitch=Math.atan2(height-h,r-x*a-z*b);
    lo=Math.min(lo,pitch);hi=Math.max(hi,pitch);
  }
  const aim=(lo+hi)*.5;
  let half=Math.tan((hi-lo)*.5);
  const c=cos(aim),s=sin(aim);
  for(const [a,h,b] of edge){
    const depth=(r-x*a-z*b)*c+(height-h)*s;
    half=Math.max(half,Math.abs(a*z-b*x)/(camera.aspect*depth));
  }
  camera.position.copy(local).add(origin);
  camera.lookAt(camera.position.x-x*c,camera.position.y-s,camera.position.z-z*c);
  camera.fov=360/PI*Math.atan(1.123*half);
  // The nearest point of the island is over 130 m away. Keep enough
  // depth precision for the gold tracery laid over the approach tiles.
  camera.far=825;camera.near=36;
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  return local;
}
