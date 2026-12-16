import * as T from 'three';
const {smoothstep:s}=T.MathUtils;

// Fit the terrestrial skins at load and the Pegasus pair at export. The
// lip anchor is measured in mesh space, before scaling to game height.
export function refineSkin(geometry,skeleton,lip){
 const source=geometry.attributes.skinWeight;
 if(source.array instanceof Uint8Array&&source.normalized){
   // Widen before blending so slender curls do not show the byte steps.
   const data=new Uint16Array(source.array.length);
   for(let i=0;i<data.length;i++)data[i]=257*source.array[i];
   geometry.setAttribute('skinWeight',new T.BufferAttribute(data,4,true));
 }
 const {position,skinIndex:j,skinWeight:w}=geometry.attributes;
 const {bones}=skeleton;
 const index=name=>bones.findIndex(b=>b.name===name);
 const spine=index('Spine'),ribs=index('Ribcage'),neck=index('Neck'),head=index('Poll'),crest=index('Crest');
 const dock=index('Dock'),tip=index('Tail'),rear=bones[dock].position.z;
 const shoulder=bones[neck].position.z;
 const poll=shoulder+bones[head].position.z;
 const top=bones[neck].position.y+bones[spine].position.y+bones[head].position.y;
 const short=poll-shoulder<.065;
 const fetlocks=bones.map(b=>b.name.endsWith('_Fetlock'));
 const hinges=bones.map((bone,i)=>{
   if(!fetlocks[i+1])return 0;
   let y=0;
   for(let b=bone;b;b=b.parent)y+=b.position.y;
   return y;
 });
 // The ponies with low hocks flex farther under a short barrel. Let the
 // torso take some load above the knee as the legs tuck. A quadratic
 // taper leaves the small weights at the boundary of the leg almost
 // unchanged, including where the hindquarters meet the tail.
 const compact=hinges.some(y=>y>0&&y<.20);
 let support=0,returned=0;
 function leg(joint,weight){
   const share=support*weight*weight;
   returned+=share;
   add(joint,weight-share);
 }
 // Track a fifth candidate as a cutoff. Fade the fourth influence as a
 // new joint takes its place to keep both sides of the boundary smooth.
 const joints=new Uint8Array(5),weights=new Float32Array(5);
 function add(joint,weight){
   if(weight<=weights[4])return;
   let k=4;
   while(k>0&&weight>weights[k-1]){
     weights[k]=weights[k-1];joints[k]=joints[k-1];k--;
   }
   weights[k]=weight;joints[k]=joint;
 }
 for(let i=0;i<position.count;i++){
   const y=position.getY(i),z=position.getZ(i);
   if(y<.156){
     // The GLBs hard-switch the whole hoof to the fetlock at y=.057.
     // Fade through the pastern instead, leaving the sole completely rigid.
     let ankle=j.getX(i);
     if(fetlocks[ankle-1])ankle--;
     else if(fetlocks[ankle+1])ankle++;
     if(fetlocks[ankle]){
       const hoof=1-s(y,.032,.094),cannon=s(y,.069,.156);
       j.setXYZW(i,ankle+1,ankle,ankle-1,0);
       w.setXYZW(i,hoof,1-hoof-cannon,cannon,0);
       continue;
     }
   }
   // Reduce the abrupt shoulder/hip boundaries but retain the original
   // geodesic separation between the four legs. Close to the belly, blend
   // into the spine first, then breathe with the upper ribcage.
   weights.fill(0);
   let available=1,cannon=0,flex=0;
   support=compact?.47*s(y,.156,.25)*(1-s(y,.43,.516)):0;
   returned=0;
   const falloff=(1-s(y,short?.161:.164,short?.458:.5))*(1-.54*s(y,.367,.443)*s(z,shoulder-.06,shoulder+.015));
   for(let k=0;k<4;k++){
     const joint=j.getComponent(i,k);
     if(joint<=tip)continue;
     const influence=w.getComponent(i,k)*falloff;
     available-=influence;
     const hinge=hinges[joint]?joint:hinges[joint+1]?joint+1:0;
     if(hinge&&y>=.156&&y<hinges[hinge]+.099&&(!cannon||cannon===hinge)){
       cannon=hinge;flex+=influence;
     }else if(hinge)leg(joint,influence);
     else add(joint,influence);
   }
   // Divide the leg contribution around the carpus or hock, at the
   // height of this particular knee in the bind pose.
   if(cannon){
     const y0=hinges[cannon],upper=s(y,Math.max(.156,y0-.089),y0+.099);
     leg(cannon-1,flex*upper);leg(cannon,flex*(1-upper));
   }else if(available<.001&&!returned)continue;
   // Let the tail spread out below the dock without pulling the hind legs.
   const limb=1-s(available,.1,.92),drape=1-s(y,.19,.54);
   const tail=available*(1-limb*drape)*(1-s(z,rear-.116-.044*drape,rear+.064+.145*drape));
   const end=tail*(1-s(y,.213,.456));
   add(tip,end);add(dock,tail-end);
   available-=tail;
   // Blend from the shoulder along the neck, including the underside of
   // the chin. Keep the face, horn and the painted eyes rigid on the poll.
   // Measure alignment with the neck axis. The wider falloff over the
   // mane carries long curls along when the animal lowers its head.
   const rise=(.84*(y-.535)+.55*(z-shoulder))/Math.hypot(y-.535,z-shoulder,short?.165:.211);
   const veil=s(y,.428,.679);
   const throat=s(rise,(short?-.74:-.601)-.178*veil,.725+.047*veil)*s(z,shoulder-.66,shoulder-.185)*s(y,.219,short?.642:.672);
   const distance=Math.hypot(position.getX(i)-lip[0],y-lip[1],z-lip[2]);
   const neckShare=1-(1-throat)*s(distance,.033,.23);
   const face=.8*(z-poll)+.4*(y-top);
   const headShare=s(Math.max(face,.81*(y-top)),short?-.249:-.21,-.007)*s(z,poll-.25,poll-.062);
   const hair=s(y,.55,.76)*(1-s(z,poll-.17,poll-.036));
   const body=available*(1-neckShare),base=available*neckShare*(1-headShare);
   const chest=s(y,.426,.585);
   add(spine,body*(1-chest)+returned);add(ribs,body*chest);
   add(neck,base*(1-hair));add(crest,base*hair);add(head,available*neckShare*headShare);
   if(weights[4]>0){
     const edge=weights[4];
     let sum=0;
     for(let k=0;k<4;k++){weights[k]*=s(weights[k],edge,edge*2);sum+=weights[k]}
     if(sum>.00001)for(let k=0;k<4;k++)weights[k]/=sum;
     else {weights.fill(0);weights[0]=1}
   }
   j.setXYZW(i,joints[0],joints[1],joints[2],joints[3]);
   w.setXYZW(i,weights[0],weights[1],weights[2],weights[3]);
 }
 // Quantised weights need an exact sum. Fractional values here also
 // cover visitors, whose simplified skins are stored as floating point.
 for(let i=0;i<position.count;i++){
   const sum=w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i);
   if(sum>0&&Math.abs(sum-1)>1e-6){
     let best=0;
     for(let k=1;k<4;k++)if(w.getComponent(i,k)>w.getComponent(i,best))best=k;
     w.setComponent(i,best,w.getComponent(i,best)+1-sum);
   }
 }
}
