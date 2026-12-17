// A two-seat bubble-canopy observation helicopter for the zoo.
// Local -Z points through the windshield. The skids rest on local Y=0.
import * as T from 'three';
import {V,C,add,group,texture,TAU,shadow,smooth} from '../cretaceous/field.js';
import {enamel,polish,axis,bore,surfaces} from './airframe.js?v=sprig1';
const {PI,sin,cos,abs,max,min}=Math;
const gold=0xf8a11c,lemon=0xffcd4c,paint=0x11615d,pine=0x0b3234,cream=0xfff0c9;
const black=0x142323,tyre=0x1c2020,chrome=0xb5c0bd,silver=0x768887,red=0xe94821;
const Y=V(0,1,0);
function dialMap(){
 const tex=texture(768,190,c=>{
   const metal=c.createLinearGradient(0,0,0,190);
   ['#394641','#1d2e2c','#141d1f'].forEach((t,i)=>metal.addColorStop(i/2,t));
   c.fillStyle=metal;c.fillRect(0,0,768,190);
   for(let i=0;i<4;i++){
     c.save();c.translate(96+192*i,95);
     function disc(r,shade){c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=shade;c.fill()}
     disc(89,'#0c1314');disc(86,'#667a76');disc(83,'#c7c1a9');disc(81,'#0b1416');disc(74,'#0c2328');
     for(const u of [-1,1])for(const v of [-1,1]){
       c.save();c.translate(81*u,81*v);disc(5.4,'#0d1215');disc(3.6,'#9baaa4');
       c.fillStyle='#3c4140';c.fillRect(-3,-1,6,2);c.restore()
     }
     if(i===1){
       disc(67,'#5196ae');c.fillStyle='#966e46';c.beginPath();c.arc(0,0,67,0,PI);c.fill();
       c.fillStyle='#fff7d6';for(const y of [-24,-12,0,12,24])c.fillRect(-21,y,42,2);
       c.fillStyle='#ffbd43';c.fillRect(-48,0,33,5);c.fillRect(15,0,33,5);
     }
     c.textAlign='center';c.font='bold 13px system-ui';
     for(let j=0;j<=40;j++){
       const a=(j/40-.5)*4.4;
       c.save();c.rotate(a);c.fillStyle=i!==1&&j>=37?'#fb8156':'#fdf6dd';
       c.fillRect(-1.35,-73,2.7,j%5?5:11);c.restore();
       if(i!==1&&j%10===0){
          c.fillStyle='#fff5d3';c.fillText(String(Math.round([80,1,200,100][i]*j/40)),sin(a)*49,5-cos(a)*49)
       }
     }
     disc(9,'#c2b699');disc(6,'#192125');
     c.font='bold 14px system-ui';c.fillStyle='#a6edd7';c.fillText(['KTS','','M AGL','RPM %'][i],0,49);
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
 const shell=enamel(model,point);
 polish(shell.material,model);
 bake(patch(.405,.69,-.68,.68,.005,12,12),gold);
 bake(patch(.0,.018,-2.47,2.47),paint);
 const canopy=group(model);
 const glaze=new T.MeshPhongMaterial({color:0x174649,specular:0xb4e8ff,shininess:91,transparent:true,opacity:.54,side:T.DoubleSide,depthWrite:false});
 polish(glaze,model,true);
 const windshield=add(canopy,patch(.018,.626,-2.47,2.47,-.002,38,68),glaze,false,false);
 windshield.name='Panoramic windscreen';windshield.renderOrder=2;
 const sweep=(u,a,b)=>Array.from({length:21},(_,i)=>point(u,a+(b-a)*i/20,.012));
 // Keep the forward side pillar aft of the seated eye. A full side sweep
 // in the guided view must not put a door hinge in front of the animal.
 for(const f of [.018,.466,.568,.625]){
   tube(f===.568?gold:pine,sweep(f,-2.47,2.47),f===.018?.018:f===.466?.019:.044,32);
 }
 tube(black,sweep(.56,-2.465,2.465),.042,36);
 for(const s of [-1,1]){
   for(const a of [2.47,.648]){
     const start=a>2?.014:.425;
     tube(a>2?pine:gold,Array.from({length:24},(_,i)=>point(start+(.681-start)*i/23,s*a,.013)),.035);
   }
   // Landing gear with kicked up tips and boarding steps.
   const x=s*1.084;
   tube(black,[V(x,.287,-1.76),V(x,.101,-1.47),V(x,.063,-1.07),V(x,.063,.41),V(x,.063,1.75),V(x,.098,1.91)],.064);
   tube(gold,[V(x,.287,-1.77),V(x,.143,-1.59),V(x,.1,-1.47)],.066,9);
   for(const z of [-.957,.908]){
     rod(black,[s*.47,.737,z],[x,.115,z],.072);
     rod(silver,[s*.523,.683,z],[s*.96,.241,z],.073);
     rod(chrome,[s*.901,.302,z],[s*.96,.241,z],.076);
     rod(black,[x,.107,z-.116],[x,.107,z+.116],.079);
     for(const e of [-1,1]){
       rod(silver,[x,.063,z+.158*e],[x,.063,z+.187*e],.07);
       rod(silver,[s*1.187,.296,z+.093*e],[s*1.187,.296,z+.129*e],.051);
     }
     rod(chrome,[s*.925,.338,z],[s*1.211,.302,z],.037);
   }
   rod(pine,[s*1.209,.3,-1],[s*1.209,.3,.96],.041);
   box(black,s*1.216,.329,-.171,.155,.04,.88);
   for(let j=0;j<13;j++)box(j%3===0?chrome:silver,s*1.216,.353,-.578+j*.067,.144,.008,.026);
   // Recessed side handle, latch, hinges and rear air intakes.
   const handle=point(.519,s*2.054,.024);
   oval(black,handle.x,handle.y,handle.z,.056,.077,.159,[0,0,-s*.42]);
   rod(cream,[handle.x+s*.065,handle.y-.016,handle.z-.1],[handle.x+s*.065,handle.y-.016,handle.z+.1],.019);
   for(const a of [.875,1.978]){
     const v=point(.466,s*a,.02);
     box(tyre,v.x,v.y,v.z,.036,.099,.059,[0,0,s*(a-PI/2)]);
     box(silver,v.x+s*.017,v.y,v.z,.034,.071,.036,[0,0,s*(a-PI/2)]);
   }
   // Twin lined exhausts with retaining rings and recessed cores.
   const stack=t=>[s*(.411+.032*t),2.36+.037*t,.69+1.014*t];
   rod(0x767870,stack(0),stack(.938),.163,.131,24);
   rod(0x605347,stack(.93),stack(.991),.134,.128,24);
   rod(0x141918,stack(.987),stack(1.002),.113,.114,24);
   rod(0x040808,stack(.999),stack(1.004),.096,.096,24);
   for(const t of [.364,.654,.71,.969]){
     const r=.17-.031*t;
     rod(t>.95?0xb7b3a3:0x46504d,stack(t),stack(t+.022),r,r,24);
   }
   // Upholstery, seat backs and headrests.
   box(tyre,s*.407,.792,-.35,.63,.148,.6);
   box(black,s*.407,1.22,-.053,.62,.96,.128,[.16,0,0]);
   oval(pine,s*.407,1.829,.024,.22,.17,.097);
   for(const e of [-1,1])box(cream,s*.407+e*.128,1.438,-.109,.05,.511,.035,[.159,0,e*s*.1]);
   // Two forward landing lights either side of the chin.
   oval(black,s*.337,.684,-1.914,.116,.088,.079);
   oval(cream,s*.337,.674,-1.966,.093,.066,.036);
 }
 // A dark upholstered firewall screens the inside of the engine housing.
 const v=point(.623,0),u=point(.623,PI/2);
 oval(tyre,0,u.y,v.z-.013,u.x*.992,(v.y-u.y)*.997,.124);
 oval(pine,0,u.y,v.z-.051,u.x*.955,(v.y-u.y)*.94,.103);
 tube(pine,Array.from({length:19},(_,i)=>point(.016+i*.0219,0,.016)),.012);
 // Engine cover, mast and articulated blade grips.
 oval(pine,0,2.51,.672,.644,.362,1.025);
 oval(paint,0,2.569,.672,.644,.336,1.005);
 oval(gold,0,2.686,.712,.529,.248,.818);
 for(const s of [-1,1]){
   tube(black,[V(s*.328,2.829,.81),V(s*.306,2.817,1.022),V(s*.211,2.747,1.274)],.018,12);
   for(let j=0;j<6;j++){
     const z=.743+j*.077;
     const y=2.686+.248*Math.sqrt(1-(z-.712)**2/.669);
     rod(tyre,[s*.063,y-.003,z],[s*.244,y-.029,z],.016,.015,6);
   }
 }
 rod(black,[0,2.605,.247],[0,2.909,.247],.313,.178);
 rod(chrome,[0,2.866,.247],[0,3.202,.247],.082,.082,16);
 for(const [y,r,t] of [[2.886,.216,silver],[2.916,.202,tyre],[3.027,.139,black],[3.064,.155,chrome],[3.088,.128,tyre]]){
   rod(t,[0,y,.247],[0,y+.026,.247],r,r,24);
 }
 for(let j=0;j<4;j++){
   const a=j*PI/2;
   rod(silver,[.176*cos(a),2.862,.247+.176*sin(a)],[.127*cos(a-.26),3.16,.247+.127*sin(a-.26)],.019);
 }
 // Tail rotor drive fairing, attachment hoops and gearbox.
 const spline=t=>{const [x,y,z]=axis(t);return V(x,y+bore(t)*.976,z-.134*bore(t))};
 tube(pine,[spline(.04),spline(.54),spline(.994)],.045,12);
 for(const [k,w,t] of [[.063,.025,pine],[.091,.007,chrome],[.225,.008,paint],[.638,.008,pine],[.909,.012,pine],[.968,.025,tyre]]){
   rod(t,axis(k),axis(k+w),bore(k)+.014,bore(k+w)+.014,36);
 }
 surfaces({bake,rod,oval});
 rod(pine,[-.148,2.427,6.19],[.146,2.427,6.19],.18,.171,20);
 rod(silver,[.14,2.427,6.19],[.216,2.427,6.19],.145,.094,16);
 rod(black,[.215,2.427,6.19],[.29,2.427,6.19],.076);
 oval(black,-.116,2.427,6.19,.089,.14,.137);
 oval(cream,-.197,2.427,6.19,.026,.058,.058);
 // The gauges sit below the pilot's line of sight.
 box(tyre,0,.784,-1.294,.78,.384,.273);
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
 const fixed=finish();fixed.name='Frame · Sprig 01';polish(fixed.material,model);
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
   needles[0].rotation.z=2.2-4.4*min(1,abs(speed)*1.94384/80);
   needles[1].rotation.z=model.rotation.z;
   needles[2].rotation.z=2.2-4.4*min(1,max(0,altitude)/200);
   needles[3].rotation.z=2.2-power*4.4;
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
