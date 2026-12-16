import * as T from 'three';
import {pattern} from './coats.js?v=crest1';
import {irises} from './irises.js?v=crest1';

// Shade directly on the photographed iris in bind space. The eyelids can
// occlude it, and even a very large head tilt cannot detach a corneal shell.
// Project the view and sky through the same bone blend used by the surface.
const varyings=`
 varying vec3 lensPoint;
 varying vec3 lensRay;
 varying vec3 lensSky;
`;
const fragment=`
 uniform vec3 eyeR,eyeL,eyeLine;
 uniform vec4 aperture;
 uniform vec3 irisColor;
 uniform float socketSlope;
 vec3 cornea(vec3 base){
   vec3 dR=lensPoint-eyeR,dL=lensPoint-eyeL;
   bool right=dot(dR,dR)<dot(dL,dL);
   vec3 d=right?dR:dL;
   vec2 radii=right?aperture.xy:aperture.zw;
   if(abs(d.x)>radii.y*2.7||abs(d.z)>max(radii.x,radii.y)*1.8)return base;
   float side=right?1.:-1.;
   vec3 front=normalize(cross(eyeLine,vec3(0.,1.,0.)));
   vec3 axis=normalize(side*eyeLine+max(.31,socketSlope)*front);
   vec3 up=normalize(cross(front,eyeLine));
   vec3 along=normalize(cross(axis,up))*side;
   // In the oblique socket the lid and pupil can share Z even though
   // they are far apart on the face. Project into that socket's plane.
   vec2 uv=socketSlope>0.?vec2(dot(d,along),dot(d,up)):d.zy;
   vec2 p=uv/radii;
   float r=length(p);
   float aa=min(.28,.43*fwidth(r));
   if(r>1.12)return base;
   vec3 N=normalize(axis*sqrt(max(.05,1.-.78*r*r))+.87*(p.x*along+p.y*up));
   vec3 V=normalize(lensRay),sky=normalize(lensSky);
   vec3 R=reflect(-V,N);
   float rim=pow(1.-clamp(dot(V,N),0.,1.),3.);
   float radial=atan(p.y,p.x+.0001);
   float strands=.97+.068*sin(39.*radial+4.*r)+.04*cos(63.*radial-14.*r);
   float shade=.74-.43*p.y;
   vec3 iris=irisColor*shade*strands;
   iris=mix(iris,min(base,irisColor*1.8),.33);
   iris*=.38+.62*(1.-smoothstep(.76,.99,r));
   vec3 eye=mix(vec3(.0028,.004,.006),iris,smoothstep(.49-aa,.57+aa,r));
   // A curved canopy edge, blue skylight and two differently sized
   // highlights move across the cornea as the viewer or animal moves.
   float skyY=dot(R,sky);
   float trees=.17+.064*sin(R.x*9.)+.038*cos(R.z*15.);
   float windowLight=smoothstep(trees-.2,trees+.26,skyY);
   float reflection=(.041+.094*rim)*windowLight;
   eye+=vec3(.64,.85,1.)*reflection*(.72+.28*skyY);
   vec3 catchRay=normalize(V+.91*sky-.49*along);
   float h=length(N-catchRay);
   float glint=1.-smoothstep(.052,.146+aa,h);
   float fleck=1.-smoothstep(.024,.07+aa*.54,length(N-normalize(catchRay+.20*along-.07*up)));
   eye+=vec3(1.,.97,.88)*(glint*1.25+.55*fleck+.08*exp(-23.*h*h));
   float wet=1.-smoothstep(.85-aa,1.09,r);
   if(socketSlope>0.){
     // Leave the rim of the painted iris and the entire lid untouched.
     wet=(1.-smoothstep(.77-aa,.99,r))*(1.-smoothstep(.40,.68,abs(dot(d,axis))/radii.y));
   }
   return mix(base,eye,wet*(1.-smoothstep(1.5,2.7,abs(d.x)/radii.y)));
 }
`;
// Both detail levels of the blue male have an unusually deep, asymmetric
// scan under each brow. Bring the lid bed forward *within the skull skin*.
// Compress only depth along each socket's normal, so the UVs and weights
// stay continuous when he lowers his head. No separate eyeball meshes.
function lids(mesh,eyes){
 const {geometry:g}=mesh,p=g.attributes.position,n=g.attributes.normal;
 const affected=[],v=new T.Vector3();
 const slope=.49,cos=1/Math.hypot(1,slope),sin=cos*slope;
 for(const [j,center] of eyes.entries()){
   const sign=j?-1:1;
   for(let i=0;i<p.count;i++){
     if(Math.abs(p.getY(i)-center.y)>.044||Math.abs(p.getZ(i)-center.z)>.062)continue;
     v.fromBufferAttribute(p,i).sub(center);
     const d=cos*sign*v.x+sin*v.z;
     if(d<-.018||d>.034)continue;
     const r=Math.hypot(cos*v.z-sin*sign*v.x,1.17*v.y);
     const fall=1-T.MathUtils.smoothstep(r,.012,.039);
     if(!fall)continue;
     const depth=.029-.006*T.MathUtils.smoothstep(r,0,.021);
     const shift=Math.max(0,depth-d)*fall*.94;
     if(!shift)continue;
     p.setXYZ(i,p.getX(i)+cos*sign*shift,p.getY(i),p.getZ(i)+sin*shift);
     affected.push(i);
   }
   center.addScaledVector(new T.Vector3(cos*sign,0,sin),.027);
 }
 // Quest stores positions, normals and joint indices in a single interleaved
 // buffer. Keep the authored normals everywhere outside the two sockets.
 g.deleteAttribute('normal');
 g.computeVertexNormals();
 for(const i of affected){
   v.fromBufferAttribute(g.attributes.normal,i);
   n.setXYZ(i,v.x,v.y,v.z);
 }
 g.setAttribute('normal',n);
 n.needsUpdate=p.needsUpdate=true;
}
// The source colour map also has a second bright, pupil-like mark on
// the wall of each orbit. Match it to the surrounding turquoise scales.
const maskOrbit=`
 vec3 offset=lensPoint-(lensPoint.x>-.009?eyeR:eyeL);
 float orbit=length(offset*vec3(.84,1.51,.87));
 if(orbit<.055){
   vec3 c=diffuseColor.rgb;
   float yellow=smoothstep(.26,.58,c.r/max(.001,c.g));
   float cheek=1.-smoothstep(.011,.022,offset.y);
   float mask=yellow*cheek*(1.-smoothstep(.041,.054,orbit));
   vec3 scale=vec3(.012,.13,.119)*(.42+min(.73,c.b*3.+c.g));
   diffuseColor.rgb=mix(c,scale,mask);
   float along=(offset.z-.49*sign(lensPoint.x+.009)*offset.x)*.898;
   vec2 lid=vec2(along,offset.y+.16*along);
   float opening=length(lid/vec2(.019,.014));
   float rim=1.-smoothstep(.88,1.22,opening);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.027,.013,.012),rim*.84);
 }
`;
export function wetEyes(model,name){
 const anchors=irises[name];
 if(!anchors)return;
 const mesh=model.getObjectByProperty('isSkinnedMesh',true),surface=mesh.material;
 const right=new T.Vector3().fromArray(anchors),left=new T.Vector3().fromArray(anchors,5);
 const axis=right.clone().sub(left).normalize();
 if(name==='amber')return binocular(model,right,left,axis);
 const male=name==='cobalt';
 const paint=pattern(name);
 if(male){lids(mesh,[right,left]);axis.set(1,0,0)}
 const gold=['amber','cobalt','sorrel','dilo','pachy','spino','cinnamon'].includes(name);
 const iris=new T.Color(gold?0xc58336:0x81502c);
 surface.onBeforeCompile=s=>{
   s.uniforms.eyeR={value:right};s.uniforms.eyeL={value:left};
   s.uniforms.eyeLine={value:axis};
   s.uniforms.socketSlope={value:male?.49:name==='honey'?Math.tan(31*Math.PI/180):0};
   s.uniforms.irisColor={value:iris};
   s.uniforms.aperture={value:male?new T.Vector4(.015,.013,.015,.013):new T.Vector4(anchors[3],anchors[4],anchors[8],anchors[9])};
   s.vertexShader=varyings+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     lensPoint=position;
     lensRay=(vec4(-mvPosition.xyz,0.)*modelViewMatrix*skinMatrix).xyz;
     lensSky=(vec4(0.,1.,.24,0.)*modelMatrix*skinMatrix).xyz;
   `);
   s.fragmentShader=varyings+fragment+s.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight=cornea(outgoingLight);
     #include <opaque_fragment>
   `);
   if(male||paint)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+paint+(male?maskOrbit:''));
 };
 // Share the program across all the other families.
 surface.customProgramCacheKey=()=>male||paint?name+'-display-1':'wet-eye-2';
}

// Amber's two scans have quite different eyelid slopes. Give the skull
// two matched corneas, inset beneath the existing brows. Orient the pair
// from the measured interocular line, never the facing of the root mesh.
function binocular(model,right,left,axis){
 const skin=model.getObjectByProperty('isSkinnedMesh',true);
 const skull=model.getObjectByName('Skull');
 const inverse=skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(skull)];
 const material=new T.MeshBasicMaterial();
 const eye=new T.InstancedMesh(new T.SphereGeometry(1,36,24),material,2);
 eye.name='Amber · corneas';
 const straight=axis.clone().cross(new T.Vector3(0,1,0)).normalize();
 const up=straight.clone().cross(axis);
 for(const [i,origin] of [right,left].entries()){
   const normal=straight.clone().addScaledVector(axis,i?-1.04:1.04).normalize();
   const vertical=up.clone().addScaledVector(normal,.17).normalize();
   normal.addScaledVector(up,-.17).normalize();
   const tangent=vertical.clone().cross(normal);
   const frame=new T.Matrix4().makeBasis(tangent,vertical,normal);
   frame.scale(new T.Vector3(.0147,.0139,.009));
   frame.setPosition(origin.clone().addScaledVector(up,-.0024).addScaledVector(normal,-.0021));
   eye.setMatrixAt(i,frame.premultiply(inverse));
 }
 const v='varying vec3 lensNormal,lensAxis,lensUp,lensSide,lensToEye;\n';
 material.onBeforeCompile=shader=>{
   shader.vertexShader=v+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     mat3 M=mat3(modelViewMatrix*instanceMatrix);
     lensAxis=normalize(M[2]);lensUp=normalize(M[1]);lensSide=normalize(M[0]);
     lensNormal=position;
     lensToEye=-mvPosition.xyz;
   `);
   shader.fragmentShader=v+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 V=normalize(lensToEye);
     vec3 U=normalize(lensUp),A=normalize(lensAxis),B=normalize(lensSide);
     vec3 S=normalize(lensNormal);
     vec3 N=normalize(S.x*B+S.y*U+S.z*A);
     vec3 viewAxis=normalize(.76*A+.24*V);
     float r=length(N-viewAxis);
     float a=atan(dot(N,U),dot(N,B)+.0001);
     float strand=1.+.095*sin(46.*a+14.*r)+.05*sin(79.*a-9.*r)+.04*sin(104.*a+7.*r);
     vec3 amber=vec3(.276,.115,.029)*strand*(1.-.65*S.y);
     vec3 pupil=vec3(.0027,.0038,.0042);
     float edge=min(.12,fwidth(r));
     vec3 color=mix(pupil,amber,smoothstep(.406-edge,.437+edge,r));
     color=mix(color,vec3(.018,.007,.004),smoothstep(.66,.88,r));
     color*=mix(.38,1.,smoothstep(-.35,.65,S.z));
     vec3 sky=normalize(vec3(-.22,.69,.65));
     float reflection=dot(reflect(-V,N),sky);
     float horizon=.26+.062*sin(18.*N.x)+.026*cos(35.*N.z);
     color+=vec3(.026,.044,.057)*smoothstep(horizon-.14,horizon+.19,reflection);
     float distanceToLight=length(N-normalize(V+sky));
     color+=vec3(1.,.97,.87)*(1.52*(1.-smoothstep(.061,.15+edge,distanceToLight))
       +.45*(1.-smoothstep(.015,.071+edge*.46,length(N-normalize(V+sky+vec3(.35,-.06,.0)))))
       +.092*exp(-19.*distanceToLight*distanceToLight));
     outgoingLight=color;
     #include <opaque_fragment>
   `);
 };
 skull.add(eye);
}
