import * as T from 'three';

// Coloured shafts passing through the vault draw a shell onto the inlaid
// stone. The lantern reflection and soft shadow stay under the dancer.
const verse=`
 varying vec2 tide;
 void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   tide=world.xz;
   gl_Position=projectionMatrix*viewMatrix*world;
 }
`;
const pattern=`
 varying vec2 tide;
 uniform vec3 dancer;
 uniform float time;
 uniform float bloom;
 float stripe(float d,float w){
   float edge=max(.003,.72*fwidth(d));
   return 1.-smoothstep(w-edge,w+edge,abs(d));
 }
 void main(){
   vec2 q=tide-dancer.xz;
   vec2 p=tide-vec2(12.,-27.84);
   float bank=(1.-smoothstep(2.96,3.39,abs(p.x)))*(1.-smoothstep(6.73,7.44,abs(p.y)));
   float reach=length(p*vec2(1.,.53));
   float theta=atan(p.y*.53,p.x);
   float pulse=.5-.5*cos(time*3.14159);
   float lobe=.5-.5*cos(10.*theta+.61*sin(time*.79));
   float leaf=2.12+.93*sqrt(lobe)+.073*pulse;
   float ring=stripe(reach-leaf,.023)+.68*stripe(reach-leaf*.96,.011);
   float core=exp(-6.*abs(reach-leaf))+.61*exp(-15.*abs(reach-leaf*.66));
   float inner=.91*exp(-21.*abs(reach-leaf*.48));
   float edge=exp(-8.*abs(reach-leaf*1.04));
   float swell=.5+.5*cos(5.*theta+time*1.23);
   float glow=exp(-.59*dot(q,q));
   float ripple=exp(-12.*abs(length(q)-1.57-.18*pulse));
   vec3 colour=mix(vec3(.086,.41,.96),vec3(.827,.108,.74),swell);
   colour=mix(colour,vec3(1.26,.91,.33),clamp(ring+.33*edge,0.,1.));
   float ink=bank*bloom*(.45*ring+.413*core+.21*edge+.37*inner+
     .031*glow+.09*ripple+.12*(1.-smoothstep(1.1,3.56,reach)));
   float shadow=exp(-dot(q*vec2(1.02,1.53),q*vec2(1.02,1.53)))*(.24-.058*dancer.y)*bank;
   float a=clamp(ink+shadow,0.,.89);
   gl_FragColor=vec4(mix(colour,vec3(.003,.02,.136),shadow/max(a,.001)),a);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }
`;

export function luminousFloor(root,reduced){
 const uniforms={dancer:{value:new T.Vector3()},time:{value:0},bloom:{value:0}};
 const floor=new T.Mesh(new T.PlaneGeometry(6.82,15.02),new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,vertexShader:verse,fragmentShader:pattern
 }));
 floor.name='Pearl mosaic';floor.rotation.x=-Math.PI*.5;
 floor.position.set(12,.153,-27.84);
 floor.renderOrder=1;root.add(floor);
 return (pos,t)=>{
   const s=T.MathUtils.smoothstep;
   uniforms.dancer.value.copy(pos);
   uniforms.time.value=reduced?0:t;
   uniforms.bloom.value=(reduced?.48:1)*s(t,.4,4.1)*(1-.59*s(t,29.8,32));
 };
}
