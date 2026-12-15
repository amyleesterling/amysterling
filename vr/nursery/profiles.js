// Offline artwork export. This module runs only when requested by the artist.
// Run await (await import('./profiles.js')).exportProfiles() at /vr/nursery/.
// Replace assets/profiles.webp with the download, then bump the atlas URLs
// in ride.css and cockpit.js. Rows follow internal encounter ID, not the route.
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';

const models=[
 'crest','runner','frill','amber','sorrel','stego','anky','para','dilo',
 'psitta','pachy','brachio','maia','theri','deino','spino','sino','micro'
];

export async function exportProfiles(){
 const loader=new GLTFLoader();
 const w=504,h=208;
 const atlas=document.createElement('canvas');atlas.width=w*3;atlas.height=h*6;
 const ctx=atlas.getContext('2d');
 const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(w,h);
 const s=new T.Scene(),c=new T.OrthographicCamera(-2,2,2,-2,.005,180);
 const shader=new T.ShaderMaterial({
  uniforms:{albedo:{value:null}},vertexShader:`
   varying vec3 n; varying vec2 u; void main(){
    n=normalMatrix*normal;u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`
    varying vec3 n; varying vec2 u;uniform sampler2D albedo;
    void main(){
     vec3 norm=normalize(n);
     float light=dot(norm,normalize(vec3(-.6,1,.37)));
     float edge=pow(1.-clamp(norm.z,0.,1.),2.);
     float grain=clamp(length(texture2D(albedo,u).rgb)*1.3,0.,1.);
     float m=.18+.45*(.5+.5*light)+edge*.78+.28*grain;
     vec3 color=m*vec3(.36,.98,1.)+.57*vec3(edge)+vec3(.02,.046,.085);
     gl_FragColor=vec4(color*(.93+.07*sin(gl_FragCoord.y*1.8)),1.);
    }`
 });
 try{
  for(const [id,name] of models.entries()){
   const model=(await loader.loadAsync('assets/rigs/'+name+'.glb?export='+Date.now())).scene;
   const skin=model.getObjectByProperty('isSkinnedMesh',true);
   model.updateMatrixWorld(true);
   shader.uniforms.albedo.value=skin.material.map;
   const m=new T.Mesh(skin.geometry,shader);
   m.applyMatrix4(skin.matrixWorld);s.add(m);
   const box=new T.Box3().setFromObject(m,true),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
   const half=Math.max(size.y,size.z*h/w)*.55;
   c.top=half;c.bottom=-half;c.left=-half*w/h;c.right=half*w/h;c.updateProjectionMatrix();
   c.position.copy(center).add(new T.Vector3(22,1.6,id===17?16:3.7));c.lookAt(center);
   r.render(s,c);
   ctx.drawImage(r.domElement,(id%3)*w,Math.floor(id/3)*h);
   s.remove(m);skin.skeleton.dispose();skin.geometry.dispose();skin.material.map.dispose();skin.material.dispose();
  }
  const link=document.createElement('a');
  link.href=atlas.toDataURL('image/webp',.94);
  if(!link.href.startsWith('data:image/webp'))throw Error('This browser cannot export WebP');
  link.download='profiles.webp';
  link.click();
 }finally{
  shader.dispose();r.dispose();
 }
}
