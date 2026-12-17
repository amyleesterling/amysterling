import * as T from 'three';
import {dentary} from './dentary.js?v=coast2';

// Lip landmarks in thousandths of standing height, in the neutral head's
// sagittal plane. A third ordinate is the opposite cheek when asymmetric.
// Point the hinge across the eye line, even for a head turned in the scan.
const profiles={
 // The adult's downturned beak needs a local plane pitched toward the
 // breast to carry the split past the tip, without cutting the neck.
 crest:{cz:527,cy:820,dip:1.04,gape:.196,path:[[527,820],[536,831],[547,837],[560,841],[577,843],[601,841],[622,835],[639,826],[648,810],[655,793]]},
 chick:{gape:.231,path:[[402,836,846],[426,849,858],[456,863,868],[483,872,874],[501,875,878],[506,871]]},
 patago:{gape:.205,path:[[1549,1049],[1561,1042],[1579,1033],[1594,1027],[1604,1025]]},
 argentino:{gape:.216,path:[[1482,881],[1493,874],[1507,868],[1523,861],[1539,855]]},
 dread:{gape:.207,path:[[1074,711],[1082,709],[1097,702],[1114,696],[1126,692]]},
 anky:{gape:.19,path:[[1030,532],[1054,534],[1092,524],[1145,504],[1160,494],[1169,469],[1180,450]]},
 maia:{gape:.213,path:[[742,858],[762,861],[818,840],[865,825],[889,810],[910,799],[953,788]]},
 maiakid:{gape:.23,path:[[719,820],[740,823],[797,806],[836,803],[852,799],[887,778],[922,766],[951,761]]},
 pachy:{gape:.181,path:[[778,761],[800,759],[845,737],[868,725],[880,712],[888,686]]},
 pachykid:{gape:.21,path:[[626,770],[641,769],[667,760],[701,753],[710,742],[716,718],[724,700]]},
 theri:{gape:.178,path:[[625,923],[666,926],[699,928],[735,923],[765,912],[776,906],[784,881],[788,862]]},
 therikid:{gape:.167,path:[[552,875],[581,877],[604,877],[620,874],[641,866],[648,848],[656,821]]},
 dilo:{gape:.294,teeth:12,path:[[489,843],[536,840],[573,841],[597,837],[644,824],[681,819],[718,821]]},
 dilokid:{gape:.248,teeth:9,path:[[485,784],[526,783],[554,781],[583,784],[621,777],[659,773],[727,775]]},
 micro:{gape:.227,teeth:10,path:[[392,663],[427,655],[469,643],[512,624],[542,613],[571,611]]},
 microkid:{gape:.243,teeth:9,path:[[404,733],[420,732],[457,725],[506,716],[538,707]]},
 sino:{gape:.277,teeth:12,path:[[480,898],[510,902],[551,904],[586,901],[621,893],[652,887],[701,880]]},
 sinokid:{gape:.254,teeth:8,baby:true,path:[[523,841,845],[556,844,847],[599,841,844],[627,836,837],[659,830],[702,821],[743,811]]},
 ankykid:{gape:.216,path:[[910,582],[953,577],[1008,566],[1043,560],[1061,552],[1072,521],[1099,506]]},
 honey:{yaw:.535,cz:500,gape:.263,teeth:10,baby:true,path:[[532,756,766],[542,752,762],[568,747,756],[581,742,747],[600,721,727],[615,710,718],[634,701,707],[656,694,699],[694,688,695],[713,686,690],[737,686,684]]},
 pepper:{yaw:.055,cz:615,gape:.31,teeth:10,path:[[573,782,770],[610,781,763],[652,770,762],[691,770,768],[739,783,781],[785,788]]},
 cinnamon:{cx:-19,gape:.31,teeth:10,path:[[511,765],[557,788],[590,800],[644,801],[681,807],[725,823],[772,844]]},
 para:{gape:.21,path:[[470,840],[488,836],[513,826],[540,817],[552,813],[561,808],[571,803],[587,797],[597,796],[603,795],[607,786],[620,751]]},
 parakid:{gape:.24,path:[[461,788],[480,783],[512,777],[521,774],[533,767],[550,760],[560,759],[562,756],[565,740],[576,721]]},
 spino:{yaw:.186,cx:70,cz:968,gape:.345,teeth:15,path:[[842,821,817],[858,825,820],[890,822,815],[917,819,814],[937,815,809],[958,810,801],[981,800,793],[1001,794,784],[1022,779,765],[1048,755,752],[1068,749,748],[1104,748,747],[1141,746,743]]},
 spinokid:{gape:.27,teeth:12,path:[[625,835],[658,833],[680,827],[707,817],[739,804],[758,796],[782,780],[806,769],[829,764],[854,761],[871,762],[882,765],[892,769]]},
 pip:{gape:.268,teeth:9,path:[[602,710],[649,706],[686,699],[739,689],[774,682],[797,675],[838,664]]},
 fern:{gape:.263,teeth:8,path:[[394,847],[420,864],[469,884],[507,901],[552,914]]},
 sorrel:{gape:.242,teeth:11,path:[[531,815],[556,787],[578,752],[600,718],[618,686],[637,661],[662,632]]},
 stego:{gape:.21,path:[[677,565],[699,571],[718,568],[746,560],[778,556],[807,544],[815,539],[822,520]]},
 stegokid:{gape:.253,path:[[681,526],[696,530],[719,525],[743,519],[762,515],[778,510],[782,498],[803,487]]},
 frill:{gape:.188,path:[[1029,449],[1041,449],[1073,435],[1101,422],[1126,406],[1134,394],[1139,357],[1175,323]]},
 calf:{cx:0,cz:908,yaw:-.33,gape:.245,path:[[1034,582,593],[1079,582,593],[1107,583,589],[1136,579,580],[1150,573],[1156,565],[1165,536],[1200,513]]},
 brachio:{gape:.21,path:[[687,948],[703,944],[725,939],[743,934],[763,931]]},
 brachiokid:{gape:.225,path:[[544,898],[576,890],[599,881],[625,876],[658,874]]},
 psitta:{gape:.22,path:[[799,843],[832,835],[881,823],[916,805],[921,798],[925,773],[956,749]]},
 psittakid:{gape:.22,path:[[684,833],[705,833],[765,826],[801,820],[807,815],[813,787],[842,748]]},
 runner:{gape:.23,path:[[593,930],[634,933],[665,931],[711,926],[744,922]]},
 stripe:{gape:.23,path:[[647,888],[680,889],[721,892],[767,887],[820,881],[854,875]]}
};
const {min,max,sin,cos,PI}=Math;
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
const axis=new T.Vector3(1,0,0),rotation=new T.Quaternion();
// Capture, playback and the model loader can be different ES module
// instances. Store this non-serialised link on the *individual* hinge.
// A clone gets its own link when its skeleton is rebound in duplicate().
const palate=Symbol.for('BabyDinosaurZoo.palate');
import {asset} from './load-asset.js?v=sprig1';
let tissues;
function tissueMaps(){
 if(!tissues){
   const loader=new T.TextureLoader();
   tissues=Promise.all(['oral-colour','oral-relief'].map(id=>asset(loader,'assets/'+id+'.webp')))
    .then(([map,normal])=>{
      map.colorSpace=T.SRGBColorSpace;
      return [map,normal];
    }).catch(()=>{
      // Keep the base pigments on a dropped connection. Allow a retry
      // the next time a family arrives.
      tissues=undefined;
      return null;
    });
 }
 return tissues;
}
// A clone shares the skin and palate geometry, but must show its own
// tongue only when its particular skull calls.
export function bindPalate(mesh){
 if(!mesh.userData.palate)return;
 const jaw=mesh.skeleton.bones.find(b=>b.name==='Mandible');
 if(jaw)jaw[palate]=mesh;
}
export function voiceJaw(skull,level=0){
 const hinge=skull?.children?.find(b=>b.name==='Mandible');
 if(!hinge)return;
 const {rest,gape}=hinge.userData;
 const lining=hinge[palate];
 if(lining)lining.visible=level>.018;
 hinge.quaternion.fromArray(rest).multiply(rotation.setFromAxisAngle(axis,gape*min(1,max(0,level))));
}

// Split the triangles straddling the lip crease at load time. Interpolate
// their original UVs and normals on both edges. All other faces stay put.
export async function vocalRig(scene,name){
 const spec=profiles[name];
 if(!spec)return;
 const mesh=scene.getObjectByProperty('isSkinnedMesh',true);
 const skull=scene.getObjectByName('Skull'),rig=mesh.skeleton;
 const sk=rig.bones.indexOf(skull),ja=rig.bones.length;
 const {yaw=0,path,cx=0,cy=0,cz=0,dip=0,gape}=spec;
 const cp=cos(dip),sp=sin(dip);
 const c=cos(yaw),s=sin(yaw),first=path[0][0],last=path.at(-1)[0],length=last-first;
 // In a pitched head frame the neck can project in front of the
 // hinge. Only include tissue above the underside of the lower bill.
 const floor=min(...path.map(k=>k[1]))-(dip?.41:.91)*length;
 function point(x,y,z){
   const depth=(z-cz)*cp+(y-cy)*sp;
   return new T.Vector3((cx+x*c+depth*s)*.001,(cy+(y-cy)*cp-(z-cz)*sp)*.001,(cz+depth*c-x*s)*.001);
 }
 function seam(x,z){
   let i=1;
   while(i<path.length-1&&z>path[i][0])i++;
   const a=path[i-1],b=path[i],v=ease(x,-.22*length,.22*length);
   const y=k=>k[1]+((k[2]??k[1])-k[1])*v;
   return y(a)+(y(b)-y(a))*min(1,max(0,(z-a[0])/(b[0]-a[0])));
 }
 const hinge=new T.Bone();hinge.name='Mandible';
 const bind=new T.Matrix4().makeRotationY(yaw);
 bind.setPosition(point(0,seam(0,first),first-.028*length));
 const local=rig.boneInverses[sk].clone().multiply(bind);
 local.decompose(hinge.position,hinge.quaternion,hinge.scale);
 hinge.userData={rest:hinge.quaternion.toArray(),gape};
 skull.add(hinge);
 rig.bones.push(hinge);rig.boneInverses.push(bind.invert());
 rig.init();
 const geo=mesh.geometry,attr=geo.attributes;
 const upper=rig.bones.findIndex(b=>b.name==='UpperNeck');
 const p=attr.position,count=p.count,src=geo.index.array;
 const gap=new Float32Array(count),along=new Float32Array(count),lateral=new Float32Array(count);
 const edges=[],points=[],indices=[];
 for(let i=0;i<count;i++){
   const x=p.getX(i)*1000-cx,y=p.getY(i)*1000,z=p.getZ(i)*1000-cz;
   const depth=z*c+x*s,d=cz+depth*cp-(y-cy)*sp,h=cy+(y-cy)*cp+depth*sp;
   if(d<first-.3*length||h<floor){along[i]=-10000;continue}
   let headWeight=0;
   for(let j=0;j<4;j++){
     const joint=attr.skinIndex.getComponent(i,j);
     if(joint===sk||joint===upper)headWeight+=attr.skinWeight.getComponent(i,j);
   }
   if(headWeight<.15){along[i]=-10000;continue}
   along[i]=d;lateral[i]=x*c-z*s;
   gap[i]=h-seam(lateral[i],d);
 }
 function divide(a,b){
   const u=gap[a]/(gap[a]-gap[b]);
   const d=along[a]*(1-u)+along[b]*u;
   const x=lateral[a]*(1-u)+lateral[b]*u;
   // The keratin tip can turn very sharply. Its real cut lies on the
   // triangulated surface, not necessarily on the landmark spline.
   const y=(gap[a]+seam(lateral[a],along[a]))*(1-u)+(gap[b]+seam(lateral[b],along[b]))*u;
   points.push({a,b,u,d,x,y});
   return count+2*(points.length-1);
 }
 const modified=[];
 for(let j=0;j<src.length;j+=3){
   const a=src[j],b=src[j+1],d=src[j+2];
   if(max(along[a],along[b],along[d])<=first||min(along[a],along[b],along[d])<0||
      ((gap[a]<0)===(gap[b]<0)&&(gap[b]<0)===(gap[d]<0)))continue;
   const top=[],bottom=[],rim=[];
   for(let k=0;k<3;k++){
     const i=src[j+k],next=src[j+(k+1)%3],low=gap[i]<0;
     (low?bottom:top).push(i);
     if(low!==(gap[next]<0)){
       const q=divide(i,next);
       top.push(q);bottom.push(q+1);rim.push(points.at(-1));
     }
   }
   modified.push(j);
   for(const face of [top,bottom])for(let k=2;k<face.length;k++)indices.push(face[0],face[k-1],face[k]);
   edges.push(rim);
 }
 const N=count+points.length*2;
 const Index=N>65535?Uint32Array:Uint16Array;
 const ids=new Index(src.length-modified.length*3+indices.length);
 let from=0,at=0;
 for(const j of modified){
   ids.set(src.subarray(from,j),at);at+=j-from;from=j+3;
 }
 ids.set(src.subarray(from),at);ids.set(indices,at+src.length-from);
 geo.setIndex(new T.BufferAttribute(ids,1));
 for(const [key,a] of Object.entries(attr)){
   const n=a.itemSize,buf=new a.array.constructor(N*n);
   if(a.isInterleavedBufferAttribute){
     for(let i=0;i<count;i++)for(let k=0;k<n;k++)buf[i*n+k]=a.array[i*a.data.stride+a.offset+k];
   }else buf.set(a.array);
   let dest=count*n;
   for(const {a,b,u} of points){
     for(let k=0;k<n;k++){
       const v=(1-u)*buf[n*a+k]+u*buf[n*b+k];
       buf[dest+k]=buf[dest+n+k]=v;
     }
     dest+=2*n;
   }
   geo.setAttribute(key,new T.BufferAttribute(buf,n,a.normalized));
 }
 const flex=z=>ease(z,first,first+length*.18);
 const swimmer=name==='spino'||name==='spinokid';
 const jaw=swimmer?dentary(mesh,point,seam,first,length,name==='spinokid'):null;
 const {skinWeight:w,skinIndex:j}=geo.attributes;
 function weight(i,f){j.setXYZW(i,sk,ja,0,0);w.setXYZW(i,1-f,f,0,0)}
 for(let i=0;i<count;i++)if(along[i]>first){
   weight(i,gap[i]<0?flex(along[i]):0);
   if(jaw)(gap[i]<0?jaw.fit:jaw.upper)(i,lateral[i],along[i],gap[i]);
 }
 for(let i=0;i<points.length;i++){
   const k=count+2*i;
   weight(k,0);weight(k+1,flex(points[i].d));
   if(jaw)jaw.fit(k+1,points[i].x,points[i].d,points[i].y-seam(points[i].x,points[i].d));
   if(jaw)jaw.upper(k,points[i].x,points[i].d,0);
 }
 const lining=oralSurface(edges,spec,point,seam,flex,sk,ja,jaw);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.57,side:T.DoubleSide});
 const pair=await tissueMaps();
 if(pair){
   // Clone the handles so each family can unload independently. Clones
   // share the source, so identical samplers share a single GPU texture.
   mat.map=pair[0].clone();
   mat.normalMap=pair[1].clone();
   mat.normalScale.set(.65,.65);
   mat.color.setRGB(1.16,1.16,1.16);
 }
 mat.name='Palate and tongue';
 // A spinosaur has an interlocking bite. Its upper teeth sit just
 // outside the lower lip and remain attached when the jaw shuts.
 function part(geometry,label){
   const m=new T.SkinnedMesh(geometry,mat);
   m.name=name+' '+label;m.frustumCulled=false;
   m.position.copy(mesh.position);m.quaternion.copy(mesh.quaternion);m.scale.copy(mesh.scale);
   mesh.parent.add(m);m.bind(rig,mesh.bindMatrix);
   return m;
 }
 const inside=part(lining,'throat');
 inside.userData.palate=true;
 inside.visible=false;hinge[palate]=inside;
 if(jaw)part(jaw.teeth,'interlocking bite');
}

function oralSurface(edges,spec,point,seam,flex,sk,ja,jaw){
 const {path,teeth}=spec,z0=path[0][0],len=path.at(-1)[0]-z0;
 const p=[],c=[],idx=[],joint=[],weight=[],uv=[];
 const tint=new T.Color();
 let half=1;
 for(const [a,b] of edges)half=max(half,Math.abs(a.x),Math.abs(b.x));
 function add(x,y,z,rgb,lower,gain=1,tissue=0,u=.5+.5*x/half,v=(z-z0)/len){
   p.push(...(jaw&&lower?jaw.shape(x,y,z,lower):point(x,y,z)));
   c.push(...tint.setHex(rgb).multiplyScalar(gain));
   // Eight texels of bleed around each island for the distance mips.
   uv.push(.5*(tissue%2)+.011+.478*min(1,max(u,0)),
           .5*(tissue>>1)+.011+.478*min(1,max(v,0)));
   const f=lower*flex(z);
   joint.push(sk,ja,0,0);weight.push(1-f,f,0,0);
   return weight.length/4-1;
 }
 const face=(a,b,d,e)=>idx.push(a,b,d,b,e,d);
 const rear=z0+(spec.baby?.36:.305)*len;
 // Construct a ruled surface from each measured cut to the midline.
 // A straight fan to one point in the throat pierced the gum on the
 // concave section of the duck bill and the long spinosaur jaw.
 const widths=new Map();
 function span(z){
   if(widths.has(z))return widths.get(z);
   let l=Infinity,r=-Infinity;
   for(const [a,b] of edges){
     if(z<min(a.d,b.d)||z>max(a.d,b.d))continue;
     const x=a.x+(b.x-a.x)*(z-a.d)/(b.d-a.d||1);
     l=min(l,x);r=max(r,x);
   }
   const chord=l<=r?[l,r]:[0,0];
   widths.set(z,chord);
   return chord;
 }
 // Continuous palate and mouth floor. Both start precisely on the cut.
 for(const [a,b] of edges){
   for(const lower of [0,1]){
     let last;
     const rows=[0,.065,.23,.52,1];
     const colour=lower?[0x542625,0xac5a51,0x8b373a,0x602334,0x2b1014]:[0x422022,0x99534c,0x84393b,0x541f23,0x210e12];
     for(let j=0;j<rows.length;j++){
       // Duplicate the edge at the gum line. Never interpolate through
       // the neighbouring UV island to get to the roof of the mouth.
       for(const gum of j===2?[true,false]:[j<2]){
         if(j===2&&!gum)last=undefined;
         const t=rows[j];
         for(const {x,d,y:lip} of [a,b]){
           const [l,r]=span(d),mid=(l+r)/2;
           const z=d,f=x+(mid-x)*t;
           const line=seam(f,z)+(1-t)*(lip-seam(x,d));
           const tip=teeth?0:ease(d,z0+len*.605,z0+len*.94);
           const cup=min(len*.034,(r-l)*.119);
           const y=line+(lower?-1:1)*sin(t*PI*.5)*cup;
           const light=(.4+.60*ease(z,z0,z0+len*.62))*(teeth?1:1-.33*ease(z,z0+len*.68,z0+len*.98));
           const edge=tip>.79&&j<3?[0x372619,0x71452e,0x683426][j]:colour[j];
           if(gum)add(f,y,z,edge,lower,light,1,(d-z0)/len,t/.23);
           else add(f,y,z,edge,lower,light);
         }
         const k=weight.length/4-2;
         if(last!==undefined)face(last,last+1,k,k+1);
         last=k;
       }
     }
   }
   if(min(a.d,b.d)<rear){
     // A thin, folded triangle of cheek skin stretches between the
     // corners. Keep it recessed slightly between the two lips.
     for(let j=0;j<=6;j++){
       const u=j/6,sag=Math.sin(PI*u);
       for(const {x,d,y:lip} of [a,b]){
         const v=ease(d,z0,rear),z=d-.044*len*sag*v;
         const y=lip+(seam(x,z)-seam(x,d));
         add(x*(1-.25*sag*v),y,z,spec.baby?0xa45b49:0x884343,u,.55-.28*v+.062*sag,1,v,u);
       }
       const k=weight.length/4-4;if(j)face(k,k+1,k+2,k+3);
     }
   }
 }
 // Intersect an actual lip edge with each cross-section. No one width
 // works for both a duck bill and the terminal rosette of Spinosaurus.
 const grid=(n,m,fn)=>{
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
     const k=fn(i/n,j/m);
     if(i&&j)face(k-m-2,k-m-1,k-1,k);
   }
 };
 grid(14,22,(u,v)=>{
   // Tuck the dark back wall into the cheek, tapering the edge to the
   // same height as the lip so it cannot show below the jaw in profile.
   const z=rear-len*(.066+.071*sin(v*PI)*sin(u*PI));
   const [l,r]=span(z),x=(l+r)/2+(r-l)*(v-.5)*(.974-.17*sin(PI*u));
   const throat=sin(v*PI)*sin(u*PI);
   return add(x,seam(x,z)+(1-2*u)*len*.042*sin(v*PI),z,0x521d24,u,.83-.73*throat,1,v,u);
 });
 // A broad tongue with a shallow median groove, curving back down
 // into the mouth floor along its edges and rounded tip.
 grid(29,20,(u,v)=>{
   const z=z0+len*(.214+(jaw?.614:teeth?.551:.521)*u),[l,r]=span(z);
   const bell=Math.sqrt(max(0,1-Math.pow(u,8)));
   const x=(l+r)*.5+(v-.5)*(r-l)*(teeth?.705:.816)*bell;
   const rise=Math.pow(sin(PI*v),.54)*bell;
   const h=(.065+.011*sin(PI*u)-.008*Math.exp(-153*(v-.5)**2))*rise-.034;
   const light=(.19+.81*ease(u,.04,.71))*(.52+.48*rise);
   return add(x,seam(x,z)+len*h,z,0xc16870,1,light,2,v,u);
 });
 const enamel=p.length/3,firstTriangle=idx.length;
 if(teeth)for(const s of [-1,1])for(const lower of [0,1])for(let i=0;i<teeth;i++){
   const u=(i+.35+.46*lower)/teeth,z=z0+len*(spec.baby?.476+.411*u:jaw?.339+(.626-lower*.027)*u:.327+.568*u);
   const [l,r]=span(z),mid=.5*(l+r),width=.5*(r-l);
   if(width<.006*len)continue;
   const x=mid+s*width*(jaw?(lower?.823:.887):(lower?.803:.864));
   const rosette=jaw?1+.19*Math.exp(-133*(u-.79)**2):1;
   const radius=len*(spec.baby?.139:jaw?.201:.171)/teeth*(1+.084*cos(i*9-s))*rosette;
   const h=len*(spec.baby?.026:jaw?(jaw.young?.046:.057):.037)*(lower?.74:1)*rosette*
      (.96+.21*cos(19*u)+.137*sin(40*u+s*.19)+.054*cos(i*11+s));
   grid(jaw?7:5,jaw?10:8,(t,v)=>{
     const r=radius*(1-.986*t**1.54),f=v*2*PI;
     const bend=(jaw?.121:.32)*t*t;
     const a=x+r*sin(f)-s*t*t*.27*radius,d=z+r*cos(f)-h*bend;
     return add(a,seam(a,d)+(lower?1:-1)*h*(1.15*t-.264),
       d,0xe9d3ad,lower,.31+.735*ease(t,.12,.89),3,v,t);
   });
 }
 function surface(first,last,indices){
   const geo=new T.BufferGeometry();
   for(const [n,a,k] of [['position',p,3],['color',c,3],['uv',uv,2],['skinWeight',weight,4]])
     geo.setAttribute(n,new T.Float32BufferAttribute(a.slice(first*k,last*k),k));
   geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joint.slice(first*4,last*4),4));
   geo.setIndex(indices);geo.computeVertexNormals();return geo;
 }
 if(jaw){
   jaw.teeth=surface(enamel,p.length/3,idx.slice(firstTriangle).map(i=>i-enamel));
   return surface(0,enamel,idx.slice(0,firstTriangle));
 }
 return surface(0,p.length/3,idx);
}
