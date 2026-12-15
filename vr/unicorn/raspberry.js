import * as T from 'three';

const {sin,cos,atan2,acos,abs,hypot}=Math;
const {smoothstep:s,clamp,lerp}=T.MathUtils;
const V=(x,y,z)=>new T.Vector3(x,y,z);

// Landmarks measured from the hooves up and the tail forward, in standing
// heights. The two hind hocks have a different pole direction from the knees.
// [height, body centre Z, base of neck Z, poll Z/Y, lip X/Y/Z, tail root,
//  leg X/upper Z/knee Z/fetlock Z (front pair first), eye Y/Z, median X]
const fits={
 sprinkles:[2.19,.56,.697,.747,.76,[.077,.656,.906],.389,
   [[-.073,.74,.768,.806],[.078,.696,.698,.703],[-.095,.46,.44,.479],[.098,.385,.346,.346]],.766,.832,0],
 mallow:[1.49,.677,.93,1.149,.805,[-.19,.572,1.356],.328,
   [[-.218,.946,.969,.963],[-.015,.91,.91,.874],[-.058,.482,.452,.463],[.174,.391,.258,.329]],.768,1.241,-.033],
 solstice:[2.55,.776,.998,1.17,.9,[-.008,.725,1.354],.412,
   [[-.076,1.093,1.115,1.114],[.063,1.035,1.016,.987],[-.094,.55,.524,.547],[.08,.451,.328,.395]],.873,1.247,0],
 pip:[1.35,.491,.631,.818,.875,[.003,.716,1.004],.217,
   [[-.097,.702,.716,.744],[.089,.694,.696,.721],[-.093,.315,.289,.32],[.102,.274,.224,.237]],.839,.893,0],
 raspberry:[2.32,.78,.934,1.148,.87,[-.047,.712,1.296],.504,
   [[-.06,1.027,1.002,.95],[.071,1.054,1.091,1.117],[-.065,.546,.437,.41],[.092,.563,.581,.623]],.825,1.254,0],
 briar:[2.42,.568,.72,.882,.895,[-.054,.745,1.038],.278,
   [[-.152,.778,.79,.794],[-.009,.778,.787,.793],[-.106,.398,.36,.40],[.065,.34,.257,.283]],.869,.937,-.067],
 thistle:[1.17,.48,.607,.789,.836,[-.065,.69,.961],.26,
   [[-.125,.679,.707,.727],[.02,.65,.66,.67],[-.125,.34,.284,.299],[.065,.318,.244,.236]],.79,.847,-.047],
 vesper:[2.44,.616,.758,.921,.88,[.013,.729,1.094],.287,
   [[-.088,.822,.862,.88],[.029,.817,.835,.84],[-.094,.437,.377,.434],[.054,.353,.259,.268]],.852,1.003,-.028],
 prism:[2.21,.554,.692,.854,.876,[.004,.728,1.019],.261,
   [[-.126,.769,.796,.811],[.031,.756,.751,.748],[-.123,.414,.39,.411],[.053,.336,.265,.255]],.846,.921,-.042],
 lark:[2.33,.674,.827,.978,.861,[0,.722,1.131],.348,
   [[-.079,.89,.9,.929],[.077,.838,.85,.843],[-.083,.533,.483,.54],[.098,.458,.395,.39]],.838,1.039,0],
 nereid:[2.14,.871,1.027,1.202,.88,[-.01,.718,1.385],.528,
   [[-.104,1.143,1.14,1.168],[.067,1.09,1.083,1.092],[-.11,.69,.636,.697],[.109,.60,.525,.536]],.843,1.302,0],
};
export async function raspberry(loader,id='raspberry'){
 const [height,centerZ,shoulder,poll,topY,lip,tailZ,limbs,eyeY,eyeZ,mid]=fits[id];
 const baby=['thistle','pip','sprinkles','mallow'].includes(id);
 const source=(await loader.loadAsync('assets/'+id+'.glb')).scene.getObjectByProperty('isMesh',true);
 const geo=source.geometry;
 geo.computeBoundingBox();
 const b=geo.boundingBox,h=b.max.y-b.min.y;
 geo.translate(0,-b.min.y,-b.min.z);geo.scale(1/h,1/h,1/h);
 const bones=[];
 function bone(name,x,y,z,parent){
   const b=new T.Bone();b.name=name;b.position.set(x,y,z);
   if(parent)parent.add(b);
   b.userData.id=bones.length;bones.push(b);return b;
 }
 const base=bone('Withers reference',0,0,0);
 const ribs=bone('Barrel',mid,.53,centerZ,base);
 const neck=bone('Neck',mid,.535,shoulder,base);
 const head=bone('Poll',0,topY-.535,poll-shoulder,neck);
 const tail=bone('Tail',mid,.615,tailZ,base);
 const mane=bone('Crest',0,.222,0,neck);
 const mouth=new T.Object3D();mouth.position.set(lip[0]-mid,lip[1]-topY,lip[2]-poll);head.add(mouth);
 const legs=limbs.map(([x,start,knee,foot],i)=>{
   const front=i<2,y=baby?.401:front?.455:.485,k=baby?.204:front?.227:.207;
   const joints=[[y,start],[k,knee],[.044,foot]];
   const parts=joints.map(([y,z],j)=>bone(['Upper','Lower','Hoof'][j]+i,x,y,z,base));
   const a=hypot(y-k,start-knee),b=hypot(k-.044,knee-foot);
   return {x,start,knee,foot,y,k,front,parts,a,b,top:atan2(knee-start,y-k),bottom:atan2(foot-knee,k-.044)};
 });
 const p=geo.attributes.position,indices=[],weights=[];
 const jaw=new Float32Array(p.count*3),blink=jaw.slice();
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   // A small chew follows the underside of the muzzle and falls off at the cheek.
   const jawWeight=s(z,lip[2]-.076,lip[2]-.012)*(1-s(y,lip[1]+.01,lip[1]+.043));
   jaw[i*3+1]=-.009*jawWeight;jaw[i*3+2]=-.004*jawWeight;
   const size=baby?.051:.026;
   // Compress the eye texture at the lash line and let the surrounding coat slide over it.
   blink[i*3+1]=(eyeY-y)*.94*(1-s(hypot((y-eyeY)/size,(z-eyeZ)/(size*1.45)),.55,1.6));
   const leg=legs[(z<centerZ?2:0)+(x>(id==='mallow'&&z>centerZ?-.112:mid)?1:0)];
   const center=y>leg.k?lerp(leg.knee,leg.start,s(y,leg.k,leg.y)):lerp(leg.foot,leg.knee,s(y,.055,leg.k));
   const seam=id==='raspberry'?.301+.257*y:Math.min(tailZ-.064+.16*(y-.25),center-.045);
   const wt=1-s(z,seam-.04,seam+.04);
   const wl=(1-wt)*(1-s(y,baby?.275:.33,leg.y+.026))*(1-s(abs(z-center),.078,.15));
   const rem=1-wt-wl;
   const wn=rem*s(y,.496,.688)*s(z+.48*y,shoulder+.078,shoulder+.285);
   const skull=id==='sprinkles'?s(y,.628,.741):s(z+.19*y,poll+.084,poll+.19);
   const hair=wn*(1-skull)*(1-s(z,poll-.13,poll-.012))*s(y,.56,.721);
   const hoof=1-s(y,.068,.127),upper=s(y,leg.k-.06,leg.k+.065);
   const chest=(rem-wn)*s(y,.32,.59);
   const pairs=[[base,rem-wn-chest],[ribs,chest],[mane,hair],[neck,wn*(1-skull)-hair],[head,wn*skull],[tail,wt],
    [leg.parts[0],wl*upper],[leg.parts[1],wl*(1-upper-hoof)],[leg.parts[2],wl*hoof]].sort((a,b)=>b[1]-a[1]);
   for(let j=0;j<4;j++){indices.push(pairs[j][0].userData.id);weights.push(pairs[j][1])}
 }
 geo.morphTargetsRelative=true;
 geo.morphAttributes.position=[new T.Float32BufferAttribute(jaw,3),new T.Float32BufferAttribute(blink,3)];
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 const mesh=new T.SkinnedMesh(geo,source.material);
 mesh.add(base);mesh.bind(new T.Skeleton(bones));mesh.normalizeSkinWeights();
 mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
 mesh.position.set(-mid,0,-centerZ);
 if(['solstice','pip','prism','vesper','raspberry','lark','nereid'].includes(id)){
   mesh.material.emissiveMap=mesh.material.map;mesh.material.emissive.set(0xffffff);mesh.material.emissiveIntensity=.14;
 }
 if(id==='nereid'||id==='prism'){mesh.material.metalness=.29;mesh.material.roughness=.37}
 const root=new T.Group();root.add(mesh);root.scale.setScalar(height);
 function update(t,{walk,cycle,tuck,graze,bow,turn,run=0,pet=0}){
   const lid=(t+centerZ*23)%(baby?3.55:4.37);
   mesh.morphTargetInfluences[1]=Math.max(pet*.9,1-s(abs(lid-.16),.012,.118));
   mane.rotation.z=(.045+run*.078)*sin(t*3.1+cycle);
   mane.rotation.x=.05*sin(2.7*t)+.11*tuck;
   if(mesh.material.emissiveMap)mesh.material.emissiveIntensity=.12+.06*sin(t*2.2)+.25*pet;
   mesh.morphTargetInfluences[0]=graze*(.5+.5*sin(12*t));
   const dip=.006*walk*(.5+.5*cos(cycle*Math.PI*4))+.004*graze;
   ribs.scale.y=1+.017*sin(t*1.95);ribs.scale.x=1+.026*sin(t*1.95);ribs.position.y=.53-dip;
   neck.rotation.set(.027*sin(t*1.4)+.32*bow+.12*pet+1.225*graze-.22*tuck+.037*walk*sin(cycle*6.283),turn*(1-graze),.038*sin(t));
   neck.position.set(mid,.535-dip-.075*graze,shoulder+.024*graze);
   if(id==='sprinkles')head.rotation.y=-.45*(1-graze);
   head.rotation.x=-.58*graze-.14*pet+.052*graze*sin(9*t)+.035*sin(2*t);
   tail.rotation.y=.095*sin(1.63*t)+.066*sin(2.33*t);
   tail.rotation.x=.23*tuck+.06*sin(cycle*6.283)*walk;
   for(const [i,l] of legs.entries()){
     const phase=(cycle+lerp([.25,.75,0,.5][i],[.46,.61,.03,.19][i],run))%1;
     const stance=.61-.23*run;
     const swing=clamp((phase-stance)/(1-stance),0,1);
     const advance=phase<stance?.5-phase/stance:s(swing,0,1)-.5;
     const lift=sin(Math.PI*swing)*walk;
     const ankle=.044+(.067+.045*run)*lift+tuck*(l.front?.185:.135);
     const z=l.foot+advance*(.172+.085*run)*walk+(l.front?-.037:.063)*tuck;
     const y=l.y-dip,dy=y-ankle,dz=z-l.start;
     const length=clamp(hypot(dy,dz),.02,l.a+l.b-.00001);
     const angle=atan2(dz,dy)+(l.front?1:-1)*acos(clamp((length**2+l.a**2-l.b**2)/(2*length*l.a),-1,1));
     const ky=y-l.a*cos(angle),kz=l.start+l.a*sin(angle);
     const [top,low,hoof]=l.parts;
     top.position.y=y;top.rotation.x=l.top-angle;
     low.position.set(l.x,ky,kz);low.rotation.x=l.bottom-atan2(z-kz,ky-ankle);
     hoof.position.set(l.x,ankle,z);hoof.rotation.x=.35*lift+.76*tuck;
   }
 }
 return {root,meshes:[mesh],mouth,update,head,height,stride:height*.172/.61};
}
