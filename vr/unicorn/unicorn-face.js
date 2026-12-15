import * as THREE from 'three';
import eyes from './assets/eyelid-surfaces.js';

/** Fitted eyelid surfaces and a local jaw morph, preserving the supplied face. */
export function addFaceAnimation(mesh,head,alignment,headPivot){
  const geometry=mesh.geometry,position=geometry.attributes.position;
  const native=new THREE.Vector3(),moved=new THREE.Vector3(),inverse=alignment.clone().invert();
  const closePositions=new Float32Array(position.count*3);
  for(let i=0;i<position.count;i++){
    native.fromBufferAttribute(position,i).applyMatrix4(inverse);moved.copy(native);
    const x=native.x+.269,line=-.025+.30*x;
    const width=1-THREE.MathUtils.smoothstep(Math.abs(x),.065,.125);
    const chin=THREE.MathUtils.smoothstep(native.y,-.205,-.13);
    const lower=THREE.MathUtils.clamp((line-native.y)/.075,0,1);
    const front=THREE.MathUtils.smoothstep(native.z,.49,.61);
    const weight=width*chin*lower*front;
    moved.y+=.043*weight;moved.z+=.006*weight;
    moved.applyMatrix4(alignment);closePositions[i*3]=moved.x;closePositions[i*3+1]=moved.y;closePositions[i*3+2]=moved.z;
  }
  geometry.morphTargetsRelative=false;
  geometry.morphAttributes.position=[new THREE.Float32BufferAttribute(closePositions,3)];
  // Recalculate the closed jaw normals once; Three blends them alongside positions.
  const closed=geometry.clone();closed.computeVertexNormals();const restNormals=closed.attributes.normal.clone();
  closed.setAttribute('position',geometry.morphAttributes.position[0]);closed.computeVertexNormals();
  const jawNormals=geometry.attributes.normal.clone(),normal=new THREE.Vector3();
  for(let i=0;i<position.count;i++){normal.fromBufferAttribute(jawNormals,i);normal.x+=closed.attributes.normal.getX(i)-restNormals.getX(i);normal.y+=closed.attributes.normal.getY(i)-restNormals.getY(i);normal.z+=closed.attributes.normal.getZ(i)-restNormals.getZ(i);normal.normalize();jawNormals.setXYZ(i,normal.x,normal.y,normal.z);}
  geometry.morphAttributes.normal=[jawNormals];closed.dispose();
  mesh.updateMorphTargets();
  const blink={value:0};const lids=[];
  for(const eye of eyes){
    const vertices=[],uv=[],triangles=[];
    for(let i=0;i<eye.depth.length;i++){
      const ring=i===0?0:Math.floor((i-1)/64)+1,segment=i===0?0:(i-1)%64,a=segment/64*Math.PI*2;
      const u=ring/16*Math.cos(a),v=ring/16*Math.sin(a),x=u*eye.rx,y=v*eye.ry;
      native.set(eye.cx+Math.cos(eye.angle)*x-Math.sin(eye.angle)*y,eye.cy+Math.sin(eye.angle)*x+Math.cos(eye.angle)*y,eye.depth[i]);
      native.applyMatrix4(alignment).sub(headPivot);vertices.push(...native);uv.push(u,v);
    }
    for(let s=0;s<64;s++)triangles.push(0,1+s,1+(s+1)%64);
    for(let r=1;r<16;r++)for(let s=0;s<64;s++){
      const a=1+(r-1)*64+s,b=1+(r-1)*64+(s+1)%64,c=1+r*64+s,d=1+r*64+(s+1)%64;triangles.push(a,c,b,b,c,d);
    }
    const lidGeometry=new THREE.BufferGeometry();lidGeometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));lidGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));lidGeometry.setIndex(triangles);lidGeometry.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({color:'#eddad5',roughness:.72,side:THREE.DoubleSide,transparent:true,depthWrite:false});
    material.onBeforeCompile=shader=>{
      shader.uniforms.uBlink=blink;
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vLid;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLid=uv;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uBlink;varying vec2 vLid;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        float rim=sqrt(max(0.,1.-vLid.x*vLid.x));
        float seam=-.10+.15*vLid.x*vLid.x,upper=mix(rim+.01,seam,uBlink),lower=mix(-rim-.01,seam,uBlink);
        if(vLid.y<upper&&vLid.y>lower)discard;
      `).replace('#include <opaque_fragment>',`float lash=1.-smoothstep(.018,.045,abs(vLid.y-upper));
        outgoingLight=mix(outgoingLight,vec3(.055,.025,.045),lash*.88);
        diffuseColor.a*=1.-smoothstep(.94,1.,length(vLid));
        #include <opaque_fragment>`);
    };
    material.customProgramCacheKey=()=> 'coco-fitted-blink-v1';
    const lid=new THREE.Mesh(lidGeometry,material);lid.name='Animated eyelid';lid.visible=false;head.add(lid);lids.push(lid);
  }
  return {update(t,eat=0){
    const phase=(t+2.5)%4.4;
    const amount=phase<.10?THREE.MathUtils.smoothstep(phase,0,.10):phase<.15?1:phase<.31?1-THREE.MathUtils.smoothstep(phase,.15,.31):0;
    blink.value=amount;lids.forEach(lid=>lid.visible=amount>.001);
    mesh.morphTargetInfluences[0]=eat*(.25+.75*(Math.sin(t*16)*.5+.5));
  },lids,blink};
}
