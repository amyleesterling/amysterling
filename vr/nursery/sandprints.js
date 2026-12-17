import * as T from 'three';

// A single small relief map for the whole family. One channel is depth, two
// are the slope of the sand, and the last one is loose sand around the lip.
// Encode the slope in foot space so the highlights stay sunward on a turn.
function relief(){
 const n=160,field=new Float32Array(n*n),map=new Uint8Array(n*n*4);
 const {sin,cos,hypot,max,min}=Math;
 const fade=T.MathUtils.smoothstep;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i/n-.5,z=j/n-.5;
   // The central walking pad, three tapering toes and three short claw tips.
   let d=.143-hypot(x*.81,(z+.196)*.97);
   for(let k=-1;k<=1;k++){
     const a=k*.665,c=cos(a),s=sin(a);
     const u=x*c-(z+.187)*s,v=x*s+(z+.187)*c;
     const end=k?.434+.009*k:.518;
     const h=min(end,max(.062,v));
     const pad=.087-.026*h/end+.0055*cos(39*h+2*k);
     const tip=min(.081,max(0,v-end));
     d=max(d,pad-hypot(u,v-h),.04-.037*tip/.081-hypot(u,v-end-tip));
   }
   const grain=2*(Math.abs(sin(i*134.7+j*279.1))*4871.34%1)-1;
   d+=.003*grain+.0034*cos(33*x+52*z+sin(65*x-54*z))+.0045*sin(38*x+13*z);
   const rim=fade(d,-.059,-.018)*(1-fade(d,-.018,.004));
   const pad=fade(d,-.013,.035)*(.95-.34*fade(d,.012,.073)+.019*grain);
   const p=j*n+i;
   field[p]=pad-.257*rim;
   map[4*p]=255*min(1,pad);map[4*p+1]=map[4*p+2]=128;
   map[4*p+3]=255*rim*(.81+.09*grain);
 }
 for(let p=n+1;p<field.length-n-1;p++){
   map[4*p+1]=T.MathUtils.clamp(128+317*(field[p+1]-field[p-1]),0,255);
   map[4*p+2]=T.MathUtils.clamp(128+317*(field[p+n]-field[p-n]),0,255);
 }
 const texture=new T.DataTexture(map,n,n);
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipMapLinearFilter;
 texture.generateMipmaps=true;texture.anisotropy=4;texture.needsUpdate=true;
 return texture;
}

// Centres, toe-out angles and sole spans from the left and right pads of
// each scan, relative to its HindFoot joint in units of standing height.
// The right foot of each rig was scanned pointing farther out than the left.
const soles={
 Amber:   [[-.021,.054,-.10,.303],[.057,.036,.55,.301]],
 Cobalt:  [[-.035,.062,-.22,.27],[.052,.029,.43,.271]],
 Cinnamon:[[-.04,.051,-.38,.263],[.086,.05,.845,.263]],
 Pepper:  [[-.048,.05,-.41,.273],[.123,.052,.64,.269]]
};
// The approach alone leaves 267 contacts in 18.6 s. Keep room for the
// next walk too, so looking back never reveals holes in the unfaded trail.
const limit=512;
export function sandprints(group,family,clock={value:0}){
 const stamp=relief();let bed;
 const marks=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const times=new T.InstancedBufferAttribute(new Float32Array(limit*2),2).setUsage(T.DynamicDrawUsage);
 marks.setAttribute('life',times);
 const layer=new T.ShaderMaterial({
   uniforms:{clock,stamp:{value:stamp}},
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`
     attribute vec2 life;
     uniform float clock;
     varying vec2 coord,light;
     varying float weight;
     void main(){
       vec4 p=instanceMatrix*vec4(position,1.);
       float age=clock-life.x;
       // The centre sets a single lifetime. Clipping individual corners
       // would stretch a print straddling the tide line as it fades.
       float dry=smoothstep(-3.55,-1.52,instanceMatrix[3].z);
       float end=mix(7.,36.,dry);
       // Cull spent impressions before rasterization in both headset views.
       if(age>=end){
         gl_Position=vec4(2.,2.,2.,1.);
         return;
       }
       weight=life.y*(1.-smoothstep(end*.5,end,age))*smoothstep(-3.74,-3.51,p.z);
       // Keep the high-frequency claw edges. In the walkable part of
       // the beach the sand itself supplies most of the depression.
       float relief=(1.-smoothstep(12.,14.,abs(p.x)))*smoothstep(-3.6,-3.4,p.z)*(1.-smoothstep(5.4,5.7,p.z));
       weight*=1.-.58*relief*smoothstep(.68,1.35,length(instanceMatrix[0].xyz));
       coord=vec2(uv.x,1.-uv.y);
       vec2 f=normalize(instanceMatrix[2].xz);
       light=vec2(-.83*f.x-.56*f.y,-.56*f.x+.83*f.y);
       gl_Position=projectionMatrix*modelViewMatrix*p;
     }`,
   fragmentShader:`
     varying vec2 coord,light;
     varying float weight;
     uniform sampler2D stamp;
     void main(){
       vec4 h=texture2D(stamp,coord);
       float slope=dot(h.gb-vec2(.502),light);
       float value=.55*h.r-.085*h.a+1.33*slope;
       if(abs(value)*weight<.002)discard;
       vec3 tint=value>0.?vec3(.036,.014,.005):vec3(.93,.72,.39);
       gl_FragColor=vec4(tint,min(.72,abs(value))*weight);
       #include <colorspace_fragment>
     }`
 });
 const batch=new T.InstancedMesh(marks,layer,limit);
 batch.name='Tracks in the sand';batch.count=0;batch.frustumCulled=false;
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
 group.add(batch);
 // Capture the bind transform before the first pose. Probes are evaluated
 // only on the beach, using the final bones, including the swim blend.
 const probes=[];
 for(const {root,skin} of family){
   const height=skin.scale.y;
   for(const [i,[x,z,yaw,span]] of soles[root.name].entries()){
     const bone=skin.getObjectByName(i?'HindRFoot':'HindLFoot');
     const pivot=skin.worldToLocal(bone.getWorldPosition(new T.Vector3()));
     const local=new T.Matrix4().makeRotationY(yaw).setPosition(pivot.x+x,0,pivot.z+z);
     local.premultiply(skin.matrixWorld).premultiply(bone.matrixWorld.clone().invert());
     probes.push({root,bone,local,size:height*span/.75,previous:new T.Vector3(Infinity,0,0)});
   }
 }
 const inverse=new T.Matrix4(),matrix=new T.Matrix4(),point=new T.Vector3(),scale=new T.Vector3();
 let cursor=0;
 function clear(){
   cursor=batch.count=0;bed?.clear();
   for(const p of probes)p.previous.set(Infinity,0,0);
 }
 function tick(t){
   if(t<clock.value-.05)clear();
   clock.value=t;
   group.updateWorldMatrix(true,false);
   inverse.copy(group.matrixWorld).invert();
   let dirty=false;
   for(const {root,bone,local,previous,size} of probes){
     if(!root.visible)continue;
     bone.updateWorldMatrix(true,false);
     matrix.multiplyMatrices(inverse,bone.matrixWorld).multiply(local);
     point.setFromMatrixPosition(matrix);
     // Only press level feet into the flat sand. No marks from swinging
     // claws, the forest, or paddling feet below the breakers.
     if(point.z< -3.49||point.y<-.009||point.y>.011||Math.abs(matrix.elements[9])>.026*size)continue;
     if(previous.distanceToSquared(point)<.057*size*size)continue;
     previous.copy(point);
     const angle=Math.atan2(matrix.elements[8],matrix.elements[10]);
     matrix.makeRotationY(angle).scale(scale.setScalar(size));
     matrix.setPosition(point.x,.001,point.z);
     batch.setMatrixAt(cursor,matrix);
     bed?.press(point.x,point.z,angle,size,t,stamp);
     times.setXY(cursor,t,size>1?1:.91);
     cursor=(cursor+1)%limit;
     batch.count=Math.min(batch.count+1,limit);dirty=true;
   }
   if(dirty){times.needsUpdate=true;batch.instanceMatrix.needsUpdate=true}
 }
 return {clear,tick,bed:value=>{bed=value},dispose:()=>stamp.dispose()};
}
