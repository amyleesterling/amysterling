import * as T from 'three';
const {smoothstep:s}=T.MathUtils;

// Correct binding artifacts on the delivered GLBs at load, before the
// first upload. Preserve each sculpture's leg islands, accessories and UVs.
export function refineSkin(geometry,skeleton){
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
 // Four largest influences, normalised after pruning. Reuse the existing
 // buffers and leave the hierarchy, inverse binds and clip data untouched.
 const joints=new Uint8Array(4),weights=new Float32Array(4);
 function add(joint,weight){
   if(weight<=weights[3])return;
   let k=3;
   while(k>0&&weight>weights[k-1]){
     weights[k]=weights[k-1];joints[k]=joints[k-1];k--;
   }
   weights[k]=weight;joints[k]=joint;
 }
 for(let i=0;i<position.count;i++){
   const y=position.getY(i),z=position.getZ(i);
   if(y<.145){
     // The GLBs hard-switch the whole hoof to the fetlock at y=.057.
     // Fade through the pastern instead, leaving the sole completely rigid.
     let ankle=j.getX(i);
     if(fetlocks[ankle-1])ankle--;
     else if(fetlocks[ankle+1])ankle++;
     if(fetlocks[ankle]){
       const hoof=1-s(y,.032,.092),cannon=s(y,.061,.145);
       j.setXYZW(i,ankle+1,ankle,ankle-1,0);
       w.setXYZW(i,hoof,1-hoof-cannon,cannon,0);
       continue;
     }
   }
   // Reduce the abrupt shoulder/hip boundaries but retain the original
   // geodesic separation between the four legs. Close to the belly, blend
   // into the spine first, then breathe with the upper ribcage.
   weights.fill(0);
   let available=1;
   for(let k=0;k<4;k++){
     const joint=j.getComponent(i,k);
     if(joint<=tip)continue;
     const influence=w.getComponent(i,k)*(1-s(y,short?.225:.28,short?.418:.477));
     add(joint,influence);
     available-=influence;
   }
   if(available<.001)continue;
   const tail=available*(1-s(z,rear-.116,rear+.064));
   const end=tail*(1-s(y,.213,.456));
   add(tip,end);add(dock,tail-end);
   available-=tail;
   // Blend from the shoulder along the neck, including the underside of
   // the chin. Keep the face, horn and the painted eyes rigid on the poll.
   const rise=.84*(y-.535)+.6*(z-shoulder);
   const neckShare=s(rise,-.142,short?.123:.184)*s(z,shoulder-.4,shoulder-.078)*s(y,.373,.55);
   const face=.8*(z-poll)+.4*(y-top);
   const headShare=s(Math.max(face,.81*(y-top)),-.151,.022)*s(z,poll-.25,poll-.062);
   const hair=s(y,.55,.76)*(1-s(z,poll-.17,poll-.036));
   const body=available*(1-neckShare),base=available*neckShare*(1-headShare);
   const chest=s(y,.426,.585);
   add(spine,body*(1-chest));add(ribs,body*chest);
   add(neck,base*(1-hair));add(crest,base*hair);add(head,available*neckShare*headShare);
   j.setXYZW(i,joints[0],joints[1],joints[2],joints[3]);
   w.setXYZW(i,weights[0],weights[1],weights[2],weights[3]);
 }
 // Quantised byte weights need an exact sum. Fractional values here also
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
