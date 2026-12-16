// Model a measured open hand and flex each phalanx separately. This fixture
// supplies poses for WebGL and the sign, without a real XR device.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 const errors=[];
 try{
   const p=await b.newPage({viewport:{width:1000,height:684}});
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,900))});
   await p.route('**/gloves.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><script type="importmap">{"imports":{"three":"../cretaceous/assets/three.module.js"}}</script></head><body style="margin:0"><link rel="icon" href="data:,"></body></html>'}));
   await p.goto(new URL('gloves.html',base).href);
   await p.evaluate(async()=>{
     const T=await import('three'),{silkHand}=await import('./silk-hand.js'),{palmPose}=await import('./hand-grab.js');
     const {atelier}=await import('./lagoon-atelier.js');
     const V=(...v)=>new T.Vector3(...v),check=(ok,text)=>{if(!ok)throw Error(text)};
     const r=new T.WebGLRenderer({antialias:true,alpha:true});
     r.setSize(1000,684);document.body.append(r.domElement);
     const scene=new T.Scene(),eye=new T.PerspectiveCamera(38,1000/684,.035,8);
     const sky=await new T.TextureLoader().loadAsync('assets/sky.webp');
     sky.colorSpace=T.SRGBColorSpace;
     scene.background=sky;
     const sun=new T.DirectionalLight(0xffe6ce,2.65);
     sun.position.set(-.5,.6,.87);
     scene.add(new T.HemisphereLight(0xfff4ff,0xf8d1ec,1.86),sun);
     eye.position.set(0,.071,.375);eye.lookAt(0,.064,0);
     const ui=atelier(new T.Group(),{low:true}).gamePlay;
     const hands=[0,1].map(side=>{
       const h=new T.Group(),s=side?1:-1;
       h.joints={};scene.add(h);
       const glove=silkHand(scene,h);
       const ready=glove.connect({hand:true,handedness:side?'right':'left'});
       const at=(id,v)=>{
         const joint=h.joints[id]||=new T.Object3D();
         joint.position.copy(v);joint.visible=true;
       };
       function sample(t,twist,size=1){
         const tilt=new T.Euler(-.135,s*twist,s*.113,'YXZ');
         function position(x,y,z){
           return V(x*s,y,z).applyEuler(tilt).multiplyScalar(size*.001).add(V(.104*s,-.015,0));
         }
         at('wrist',position(0,0,0));
         at('thumb-metacarpal',position(21+1*t,19,12+3*t));
         at('thumb-phalanx-proximal',position(42-9*t,39+2*t,18+19*t));
         at('thumb-phalanx-distal',position(57-42*t,61+2*t,22+29*t));
         at('thumb-tip',position(68-70*t,74-6*t,24+29*t));
         for(const [i,name] of ['index-finger','middle-finger','ring-finger','pinky-finger'].entries()){
           let x=[29,9,-11,-29][i],y=[81,85,78,68][i],z=[0,-4,-4,1][i];
           at(name+'-metacarpal',position(x*.49,17,z));
           at(name+'-phalanx-proximal',position(x,y,z));
           for(const [k,j] of ['phalanx-intermediate','phalanx-distal','tip'].entries()){
             const a=t*[1.36,3.15,4.27][k]+.044*(i-1);
             const d=[[39,23,19],[44,27,20],[40,26,19],[33,18,17]][i][k];
             x+=[.243,.067,-.083,-.295][i]*d*(1-t);
             z+=Math.sin(a)*d;
             y+=Math.cos(a)*d;
             at(name+'-'+j,position(x,y,z));
           }
         }
         // The local -Z axis points down the phalanx. Articulate the
         // input rig, including twist, exactly as the viewer turns a hand.
         const joints=h.joints,basis=new T.Matrix4();
         function orient(id,next,thumb=false){
           const part=joints[id],z=part.position.clone().sub(joints[next].position).normalize();
           const x=(thumb?V(-.15,.48*s,-.87*s):V(-1,0,0)).applyEuler(tilt);
           const y=V().crossVectors(z,x).normalize();
           x.crossVectors(y,z).normalize();
           part.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z));
         }
         orient('wrist','middle-finger-phalanx-proximal');
         for(const prefix of ['index-finger','middle-finger','pinky-finger','ring-finger','thumb']){
           const ids=Object.keys(joints).filter(n=>n.startsWith(prefix));
           for(let k=0;k<ids.length-1;k++)orient(ids[k],ids[k+1],prefix==='thumb');
           joints[ids.at(-1)].quaternion.copy(joints[ids.at(-2)].quaternion);
         }
         const pose=palmPose(h,V());
         if(t===0||t===1)check(pose===(t?'closed':'open'),'Pose '+pose+' at '+t);
         glove.update(.116,pose==='closed');
         check(glove.root.visible,'Tracking off');
         glove.root.updateMatrixWorld(true);
         return glove.root.getObjectByName('Pearl silk');
       }
       return {sample,glove,h,ready};
     });
     await Promise.all(hands.map(hand=>hand.ready));
     const showcase=window.showcase=(t,jewel,twist=.28)=>{
       if(ui.choices[0]==='See it close')ui.choose(2,0);
       if(jewel>=0)for(const i of [0,1,2])ui.choose(jewel,i+1);
       for(const {sample,glove} of hands){
         sample(t,twist);
         const cuff=glove.root.getObjectByName('My Pearl Lagoon bracelet');
         check(!!cuff?.visible===(jewel>=0),'Bracelet state');
         if(cuff?.visible)check(cuff.getObjectByName('My wrist pearls').count===[28,34,26][jewel],'Bead count');
       }
       r.render(scene,eye);
     };
     showcase(0,1);
     for(const {sample,h,glove} of hands){
       for(let n=0;n<=120;n++){
         const model=sample(n/120,n/20,.71+.562*n/120);
         const a=model.geometry.attributes;
         check(model.skeleton.bones.length===25,'Bone count');
         const wrist=h.joints.wrist.position,v=V();
         for(let i=0;i<a.position.count;i++){
           const r=model.applyBoneTransform(i,v.fromBufferAttribute(a.position,i)).distanceTo(wrist);
           if(!(r<.28))throw Error('Stray finger vertex '+r);
           const len=v.fromBufferAttribute(a.normal,i).length();
           if(!(len>.98&&len<1.02))throw Error('Bad normal '+len);
         }
       }
       h.joints['ring-finger-tip'].visible=false;glove.update(.02);
       check(glove.root.visible,'Lost the whole hand for one tip');
       h.joints.wrist.visible=false;glove.update(.02);
       check(!glove.root.visible,'Ghost wrist');
       sample(.1,.26);h.visible=false;glove.update(.02);
       check(!glove.root.visible,'Ghost hand');
       h.visible=true;
     }
   });
   for(const [i,params] of [[0,-1,0],[.19,0,.53],[1,1,0],[0,2,3.3],[.45,2,1.5]].entries()){
     await p.evaluate(a=>showcase(...a),params);
     if(process.env.VALE_CAPTURE)await p.screenshot({path:process.env.VALE_CAPTURE+'-'+i+'.png'});
   }
   assert.deepEqual(errors,[]);
   console.log('Two hands, 242 flexion poses, joint loss, all bracelet clasps and WebGL passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
