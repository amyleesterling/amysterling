import * as T from 'three';

const {sin,cos,atan2,acos,abs,hypot}=Math;
const {smoothstep:s,clamp,lerp}=T.MathUtils;
const V=(x,y,z)=>new T.Vector3(x,y,z);

// Landmarks measured from the hooves up and the tail forward, in standing
// heights. The two hind hocks have a different pole direction from the knees.
export async function raspberry(loader){
 const source=(await loader.loadAsync('assets/raspberry.glb')).scene.getObjectByProperty('isMesh',true);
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
 const ribs=bone('Barrel',0,.53,.78,base);
 const neck=bone('Neck',0,.535,.934,base);
 const head=bone('Poll',0,.335,.214,neck);
 const tail=bone('Tail',0,.615,.504,base);
 const mouth=new T.Object3D();mouth.position.set(-.047,-.158,.148);head.add(mouth);
 const legs=[
  [-.06,1.027,1.002,.95],[.071,1.054,1.091,1.117],
  [-.065,.546,.437,.41],[.092,.563,.581,.623]
 ].map(([x,start,knee,foot],i)=>{
   const front=i<2,y=front?.455:.485,k=front?.227:.207;
   const joints=[[y,start],[k,knee],[.044,foot]];
   const parts=joints.map(([y,z],j)=>bone(['Upper','Lower','Hoof'][j]+i,x,y,z,base));
   const a=hypot(y-k,start-knee),b=hypot(k-.044,knee-foot);
   return {x,start,knee,foot,y,k,front,parts,a,b,top:atan2(knee-start,y-k),bottom:atan2(foot-knee,k-.044)};
 });
 const p=geo.attributes.position,indices=[],weights=[];
 const jaw=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   // A small chew follows the underside of the muzzle and falls off at the cheek.
   const lip=s(z,1.206,1.277)*(1-s(y,.709,.75));
   jaw[i*3+1]=-.009*lip;jaw[i*3+2]=-.004*lip;
   const leg=legs[(z<.78?2:0)+(x>0?1:0)];
   const center=y>leg.k?lerp(leg.knee,leg.start,s(y,leg.k,leg.y)):lerp(leg.foot,leg.knee,s(y,.055,leg.k));
   const wt=(1-s(z,.267+.225*y,.335+.29*y));
   const wl=(1-wt)*(1-s(y,.305,leg.y+.028))*(1-s(abs(z-center),.09,.185));
   const rem=1-wt-wl;
   const wn=rem*s(y,.505,.723)*s(z+.48*y,1.037,1.258);
   const skull=s(z+.21*y,1.242,1.369);
   const hoof=1-s(y,.068,.127),upper=s(y,leg.k-.06,leg.k+.065);
   const chest=(rem-wn)*s(y,.32,.59);
   const pairs=[[base,rem-wn-chest],[ribs,chest],[neck,wn*(1-skull)],[head,wn*skull],[tail,wt],
    [leg.parts[0],wl*upper],[leg.parts[1],wl*(1-upper-hoof)],[leg.parts[2],wl*hoof]].sort((a,b)=>b[1]-a[1]);
   for(let j=0;j<4;j++){indices.push(pairs[j][0].userData.id);weights.push(pairs[j][1])}
 }
 geo.morphTargetsRelative=true;
 geo.morphAttributes.position=[new T.Float32BufferAttribute(jaw,3)];
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 const mesh=new T.SkinnedMesh(geo,source.material);
 mesh.add(base);mesh.bind(new T.Skeleton(bones));mesh.normalizeSkinWeights();
 mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
 mesh.position.z=-.78;
 const root=new T.Group();root.add(mesh);root.scale.setScalar(2.32);
 function update(t,{walk,cycle,tuck,graze,bow,turn}){
   mesh.morphTargetInfluences[0]=graze*(.5+.5*sin(12*t));
   const dip=.006*walk*(.5+.5*cos(cycle*Math.PI*4))+.004*graze;
   ribs.scale.y=1+.017*sin(t*1.95);ribs.scale.x=1+.026*sin(t*1.95);ribs.position.y=.53-dip;
   neck.rotation.set(.027*sin(t*1.4)+.32*bow+1.225*graze-.22*tuck+.037*walk*sin(cycle*6.283),turn*(1-graze),.038*sin(t));
   neck.position.set(0,.535-dip-.075*graze,.934+.024*graze);
   head.rotation.x=-.58*graze+.052*graze*sin(9*t)+.035*sin(2*t);
   tail.rotation.y=.095*sin(1.63*t)+.066*sin(2.33*t);
   tail.rotation.x=.23*tuck+.06*sin(cycle*6.283)*walk;
   for(const [i,l] of legs.entries()){
     const phase=(cycle+[.25,.75,0,.5][i])%1;
     const swing=clamp((phase-.61)/.39,0,1);
     const advance=phase<.61?.5-phase/.61:s(swing,0,1)-.5;
     const lift=sin(Math.PI*swing)*walk;
     const ankle=.044+.067*lift+tuck*(l.front?.185:.135);
     const z=l.foot+advance*.172*walk+(l.front?-.037:.063)*tuck;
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
 return {root,meshes:[mesh],mouth,update};
}
