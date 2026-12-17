// A two-seat bubble-canopy observation helicopter for the zoo.
// Local -Z points through the windshield. The skids rest on local Y=0.
import * as T from 'three';
import {V,C,add,group,texture,TAU,shadow,smooth} from '../cretaceous/field.js';
const {PI,sin,cos,abs,max,min}=Math;
const gold=0xf8a11c,lemon=0xffcd4c,paint=0x11615d,pine=0x0b3234,cream=0xfff0c9;
const black=0x142323,tyre=0x1c2020,chrome=0xb5c0bd,silver=0x768887,red=0xe94821;
const Y=V(0,1,0);
function dialMap(){
 const tex=texture(768,190,c=>{
   c.fillStyle='#182925';c.fillRect(0,0,768,190);
   for(let i=0;i<4;i++){
     c.save();c.translate(96+192*i,95);
     function disc(r,shade){c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=shade;c.fill()}
     disc(84,'#859792');disc(80,'#0b1416');disc(74,'#153131');
     if(i===1){
       disc(67,'#5196ae');c.fillStyle='#966e46';c.beginPath();c.arc(0,0,67,0,PI);c.fill();
       c.fillStyle='#fff7d6';for(const y of [-24,-12,0,12,24])c.fillRect(-21,y,42,2);
       c.fillStyle='#ffbd43';c.fillRect(-48,0,33,5);c.fillRect(15,0,33,5);
     }
     for(let j=0;j<50;j++){
       c.rotate(TAU/50);c.fillStyle=i!==1&&j>=42?'#e35f2a':'#fffae7';
       c.fillRect(-1.6,-73,3.2,j%5?6:12);
     }
     c.font='bold 15px system-ui';c.textAlign='center';c.fillStyle='#fffce4';c.fillText(['KTS','','ALT','RPM'][i],0,40);
     c.restore();
   }
 });
 tex.anisotropy=4;return tex;
}
// Static painted parts share a vertex-coloured draw. Keep only the rotors,
// instrument needles and glazing separate for animation and reflection.
function parts(parent){
 const vertices=[],normals=[],colors=[],indices=[],temp=V(),color=C(0xffffff);
 const normal=new T.Matrix3(),matrix=new T.Matrix4(),rotation=new T.Quaternion();
 const one=V(1,1,1),up=V(0,1,0);
 function bake(geo,tint,x=0,y=0,z=0,q=null,scale=one){
   const {position:p,normal:n}=geo.attributes,offset=vertices.length/3;
   matrix.compose(temp.set(x,y,z),q?.isQuaternion?q:rotation.setFromEuler(new T.Euler(...(q||[]))),scale);
   normal.getNormalMatrix(matrix);color.set(tint);
   for(let i=0;i<p.count;i++){
     temp.fromBufferAttribute(p,i).applyMatrix4(matrix);vertices.push(temp.x,temp.y,temp.z);
     temp.fromBufferAttribute(n,i).applyNormalMatrix(normal);normals.push(temp.x,temp.y,temp.z);
     colors.push(color.r,color.g,color.b);
   }
   const ix=geo.index;
   if(ix)for(const i of ix.array)indices.push(offset+i);else for(let i=0;i<p.count;i++)indices.push(offset+i);
   geo.dispose();
 }
 function box(t,x,y,z,w,h,d,q){bake(new T.BoxGeometry(w,h,d),t,x,y,z,q)}
 function oval(t,x,y,z,w,h,d,q){bake(new T.SphereGeometry(1,20,12),t,x,y,z,q,V(w,h,d))}
 function rod(t,a,b,w,wEnd=w,n=10){
   const delta=V(...b).sub(V(...a)),mid=V(...a).lerp(V(...b),.5);
   const geo=new T.CylinderGeometry(wEnd,w,delta.length(),n);
   bake(geo,t,...mid.toArray(),new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
 }
 function tube(t,p,w,n=25){bake(new T.TubeGeometry(new T.CatmullRomCurve3(p),n,w,8),t)}
 function finish(){
   const g=new T.BufferGeometry();
   for(const [key,a] of [['position',vertices],['normal',normals],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
   g.setIndex(indices);
   return add(parent,g,new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.42,side:T.DoubleSide}),true);
 }
 return {bake,box,oval,rod,tube,finish};
}

export function helicopter(parent){
 const model=group(parent);model.name='Sprig 01 · Observation helicopter';
 const {bake,box,rod,oval,tube,finish}=parts(model);
 const outline=[
   [-2.17,.937,.014,.015],[-2.124,1.034,.347,.304],[-1.953,1.184,.653,.621],
   [-1.52,1.391,.876,.917],[-.84,1.495,1.024,1.081],[-.117,1.5,1.064,1.105],
   [.43,1.537,1.04,1.103],[1.06,1.593,.895,1.013],[1.62,1.72,.636,.728],
   [2.08,1.84,.362,.396],[2.33,1.92,.212,.22]
 ];
 const xy=new T.CatmullRomCurve3(outline.map(([z,y,w])=>V(w,y,z)));
 const ht=new T.CatmullRomCurve3(outline.map(([z,,w,h])=>V(h,w,z)));
 function point(f,a,off=0){
   const p=xy.getPoint(f);
   return V((p.x+off)*sin(a),p.y+(ht.getPoint(f).x+off)*cos(a),p.z);
 }
 function patch(s0,s1,a0,a1,off=0,sc=20,ac=24){
   const g=new T.BufferGeometry(),pos=[],ix=[];
   for(let j=0;j<=sc;j++){
     const f=s0+(s1-s0)*j/sc;
     for(let i=0;i<=ac;i++){
       const p=point(f,a0+(a1-a0)*i/ac,off);
       pos.push(p.x,p.y,p.z);
       if(i&&j){
         const b=j*(ac+1)+i;
         ix.push(b-ac-2,b,b-ac-1,b-ac-2,b-1,b);
       }
     }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g;
 }
 // Painted belly, cream accent and stepped cabin roof.
 bake(patch(.00,1,2.47,TAU-2.47,0,38),gold);
 bake(patch(.033,1,2.82,TAU-2.82,.009,36),pine);
 bake(patch(.01,.97,2.58,2.666,.012,32,3),cream);
 bake(patch(.01,.97,-2.666,-2.58,.012,32,3),cream);
 bake(patch(.626,1,-2.47,2.47,0,20,32),gold);
 bake(patch(.405,.69,-.68,.68,.005,12,12),gold);
 bake(patch(.0,.018,-2.47,2.47),paint);
 const canopy=group(model);
 const glaze=new T.MeshPhongMaterial({color:0x174649,specular:0xb4e8ff,shininess:91,transparent:true,opacity:.54,side:T.DoubleSide,depthWrite:false});
 glaze.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float sky=dot(normalize(inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix)),vec3(0.,1.,0.));
   outgoingLight=mix(outgoingLight,vec3(.36,.68,.8),.49*smoothstep(-.06,.55,sky));
   diffuseColor.a=.53+.37*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
   #include <opaque_fragment>
 `)};
 const windshield=add(canopy,patch(.018,.626,-2.47,2.47,-.002,26,42),glaze,false,false);
 windshield.name='Panoramic windscreen';windshield.renderOrder=2;
 const sweep=(u,a,b)=>Array.from({length:21},(_,i)=>point(u,a+(b-a)*i/20,.012));
 for(const f of [.018,.369,.568,.625]){
   tube(f===.568?gold:pine,sweep(f,-2.47,2.47),f===.018?.018:f===.369?.028:.044,32);
 }
 for(const s of [-1,1]){
   for(const a of [2.47,.648]){
     const start=a>2?.014:.368;
     tube(a>2?pine:gold,Array.from({length:24},(_,i)=>point(start+(.681-start)*i/23,s*a,.013)),.035);
   }
   // Landing gear with kicked up tips and boarding steps.
   const x=s*1.084;
   tube(black,[V(x,.287,-1.76),V(x,.101,-1.47),V(x,.063,-1.07),V(x,.063,.41),V(x,.063,1.75),V(x,.098,1.91)],.064);
   tube(gold,[V(x,.287,-1.77),V(x,.143,-1.59),V(x,.1,-1.47)],.066,9);
   for(const z of [-.957,.908]){
     rod(silver,[s*.47,.737,z],[x,.115,z],.071);
     rod(black,[x,.107,z-.116],[x,.107,z+.116],.079);
     rod(chrome,[s*.925,.338,z],[s*1.211,.302,z],.037);
   }
   rod(pine,[s*1.209,.3,-1],[s*1.209,.3,.96],.041);
   // Recessed side handle, latch, hinges and rear air intakes.
   box(pine,s*.874,.87,-.105,.076,.058,.254);
   box(cream,s*.919,.878,-.105,.024,.024,.17);
   for(let j=0;j<7;j++){
     const a=point(.667+j*.011,s*1.071,.011);
     box(pine,a.x,a.y,a.z,.055,.276,.032,[-.05,0,-s*.52]);
   }
   const exhaust=[s*.43,2.382,1.628];
   rod(silver,[s*.42,2.346,.42],exhaust,.154,.133,20);
   rod(black,exhaust,[s*.43,2.386,1.645],.115,.117,20);
   // Upholstery, seat backs and headrests.
   box(tyre,s*.407,.792,-.35,.63,.148,.6);
   box(black,s*.407,1.22,-.053,.62,.96,.128,[.16,0,0]);
   oval(pine,s*.407,1.829,.024,.22,.17,.097);
   for(const e of [-1,1])box(cream,s*.407+e*.128,1.438,-.109,.05,.511,.035,[.159,0,e*s*.1]);
   // Two forward landing lights either side of the chin.
   oval(black,s*.337,.684,-1.914,.116,.088,.079);
   oval(cream,s*.337,.674,-1.966,.093,.066,.036);
 }
 tube(pine,Array.from({length:19},(_,i)=>point(.016+i*.0196,0,.016)),.012);
 // Engine cover, mast and articulated blade grips.
 oval(paint,0,2.508,.672,.65,.372,1.02);
 oval(gold,0,2.655,.736,.553,.271,.824);
 rod(black,[0,2.605,.247],[0,2.909,.247],.313,.178);
 rod(chrome,[0,2.866,.247],[0,3.202,.247],.082,.082,16);
 for(let j=0;j<4;j++){
   const a=j*PI/2;
   rod(silver,[.176*cos(a),2.862,.247+.176*sin(a)],[.127*cos(a-.26),3.16,.247+.127*sin(a-.26)],.019);
 }
 // Tail cone and alternating identification bands.
 const boom=t=>[0,1.869+.611*t,1.79+4.493*t];
 const radius=t=>.379-.249*t;
 rod(paint,boom(0),boom(1),radius(0),radius(1),24);
 for(const [a,b,shade] of [[.268,.304,cream],[.325,.418,gold],[.819,.904,gold],[.923,.967,cream]])rod(shade,boom(a),boom(b),radius(a)+.01,radius(b)+.01,24);
 for(const s of [-1,1]){
   box(paint,s*.568,2.401,5.184,1.087,.084,.387,[0,-s*.174,0]);
   box(gold,s*1.065,2.413,5.28,.123,.093,.408,[0,-s*.174,0]);
   oval(s===1?0x84ffd0:red,s*1.141,2.452,5.28,.054,.044,.052);
 }
 box(gold,0,2.712,6.237,.106,1.934,.536,[.392,0,0]);
 box(cream,0,3.308,6.483,.124,.184,.556,[.392,0,0]);
 box(pine,0,3.538,6.58,.13,.267,.567,[.392,0,0]);
 oval(red,0,3.698,6.652,.083,.069,.107);
 rod(black,[-.211,2.427,6.19],[.29,2.427,6.19],.104);
 rod(tyre,[0,1.86,5.953],[0,1.17,6.75],.043);
 // The gauges sit below the pilot's line of sight.
 box(tyre,0,.846,-1.25,.78,.464,.38);
 box(pine,0,1.114,-1.244,1.057,.34,.17,[-.32,0,0]);
 const panel=add(model,new T.PlaneGeometry(.997,.248),new T.MeshBasicMaterial({map:dialMap()}));
 panel.position.set(0,1.132,-1.141);panel.rotation.x=-.32;
 const needles=[];
 for(let i=0;i<4;i++){
   const o=group(panel,(i-1.5)*.249,0,.002);
   const hand=add(o,new T.BoxGeometry(.008,.114,.004),new T.MeshBasicMaterial({color:i===1?lemon:0xf86235}));
   hand.position.y=.036;needles.push(o);
 }
 for(const s of [-1,1]){
   rod(tyre,[s*.4,.751,-.868],[s*.4,1.033,-.763],.026);
   rod(black,[s*.4,1.027,-.764],[s*.4,1.096,-.742],.046);
 }
 finish();
 const rotor=group(model,0,3.171,.247),tail=group(model,.28,2.427,6.19);
 const hub=parts(rotor),fin=parts(tail);
 hub.oval(black,0,0,0,.22,.122,.22);hub.oval(cream,0,.083,0,.149,.082,.149);
 for(let j=0;j<3;j++){
   const a=TAU*j/3;
   for(const [inR,outR,tint,w] of [[.1,.59,silver,.103],[.59,4.159,tyre,.197],[4.159,4.33,cream,.207],[4.33,4.548,gold,.207]]){
     const r=.5*(inR+outR);
     hub.box(tint,sin(a)*r,0,cos(a)*r,w,.035,outR-inR,[.013,a,.063,'YXZ']);
   }
 }
 for(const s of [-1,1]){
   fin.box(tyre,0,s*.376,0,.037,.72,.114);
   fin.box(red,0,s*.716,0,.042,.09,.12);
 }
 fin.oval(cream,.037,0,0,.092,.1,.1);
 const blades=hub.finish(),tips=fin.finish();
 // At speed, use an azimuthally averaged disc to prevent strobing in VR.
 function film(p,r,a,b){
   const m=add(p,new T.RingGeometry(r*.117,r,72),new T.MeshBasicMaterial({color:0x253536,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));
   m.rotation.set(a,b,0);m.renderOrder=3;
   const rim=add(m,new T.RingGeometry(r*.931,r,72),new T.MeshBasicMaterial({color:gold,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));
   return k=>{m.material.opacity=k*.086;rim.material.opacity=k*.14;m.visible=k>.01};
 }
 const blur=film(rotor,4.54,-PI/2,0),back=film(tail,.756,0,PI/2);
 // Lettering is visible from both skids and from the chase camera.
 const id=texture(512,110,c=>{
   c.fillStyle='#fff0cd';c.font='900 88px system-ui';c.textAlign='center';c.fillText('ZOO 01',256,87);
 });
 const letters=new T.MeshBasicMaterial({map:id,transparent:true,alphaTest:.26});
 for(const s of [-1,1]){
   const n=add(model,new T.PlaneGeometry(1.112,.238),letters);
   n.position.set(s*.248,2.246,4.54);n.rotation.set(-.13,s*PI/2,-s*.13,'YXZ');
 }
 const pool=shadow(parent,0,.156,0,3.78,7,.46);
 return {model,animate(dt,power,speed,altitude,inside,surface){
   canopy.visible=!inside;
   rotor.rotation.y+=dt*(4.06*power+.34)*power;tail.rotation.x-=dt*9.4*power;
   const k=smooth(power,.24,.85);
   blur(k);back(k);
   for(const blade of [blades,tips]){
     blade.material.transparent=true;blade.material.opacity=1-.806*k;
     blade.castShadow=power<.52;
   }
   needles[0].rotation.z=2.2-speed*.135;
   needles[1].rotation.z=model.rotation.z;
   needles[2].rotation.z=2.17-3.97*smooth(altitude,0,165);
   needles[3].rotation.z=2.2-power*3.95;
   // Use height above the local surface for both the dial and the shadow.
   // A low pass above high ground should still cast a shadow.
   const p=model.position;
   const x=p.x+.46*altitude,z=p.z-.28*altitude;
   const h=surface&&altitude<19?max(0,surface(x,z)):0;
   pool.position.set(x,h+.142,z);pool.rotation.z=model.rotation.y;
   pool.material.opacity=.48*(1-smooth(altitude,0,19));
   pool.visible=pool.material.opacity>.02;
 }};
}
