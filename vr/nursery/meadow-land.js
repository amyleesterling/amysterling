// One continuous valley floor. Concentrate the triangles at banks, bends
// and the visitor clearing. The outer slopes can be sampled much more sparsely.
import * as T from 'three';
import {airlight,openings} from './meadow-airlight.js?v=ginkgo1';
import {add,group} from '../cretaceous/field.js';
import {bounds,desert,colonies,outer,evergreens} from './island.js?v=range1';
import {economical,tile,seed} from './landscape.js?v=ginkgo1';
import {banks,margin} from './meadow-basin.js?v=roost1';
import {tributaryMargin} from './cascade-site.js?v=roost1';
import {project,ground} from './meadow-path.js?v=roost1';
const {abs}=Math;
const patch={west:-768,east:768,north:-832,south:320};
function floorMesh(parent,mat,wide=false){
 const corners=new Map(),leaves=[],columns=new Map();
 const key=(x,z)=>x+8192*z;
 function distance(x,z){
   let b=columns.get(x);
   if(!b){b=banks(x);columns.set(x,b)}
   return Math.min(margin(z,b),tributaryMargin(x,z));
 }
 function cell(x,z,size){
   const mid=size*.5,a=x+mid,b=z+mid;
   const d=wide?ground(a,b):distance(a,b);
   const close=abs(a+19)<100&&abs(b+24)<43;
   const road=wide?null:project(a,b);
   const boundary=x===patch.west||x+size===patch.east||z===patch.north||z+size===patch.south;
   const edge=wide?(x===patch.east||x+size===patch.west||z===patch.south||z+size===patch.north):boundary;
   const refine=wide?(
     (abs(d)<2&&size>4)||(size>8&&!economical&&d>-6)||
     (abs(a+2286)<32&&abs(b+1284)<32&&size>1)||
     (abs(a-120)<108&&abs(b+1078)<41&&size>2)||
     (size>4&&colonies.some(p=>abs(p.x-a)<70&&abs(p.z-b)<70))):(
     (road&&abs(road.offset)<3.3+size&&size>(economical?2:1))||
     (abs(d)<1.5+size*1.45&&size>(close||!economical?1:2))||
     (close&&size>(economical?2:1))||
     (size>(economical?16:8)&&abs(a)<686&&abs(b+260)<484));
   if(size>1&&!edge&&refine){
     cell(x,z,mid);cell(a,z,mid);cell(x,b,mid);cell(a,b,mid);
     return;
   }
   leaves.push(x,z,size);
   for(const k of [key(x,z),key(x+size,z),key(x+size,z+size),key(x,z+size)])corners.set(k,-1);
 }
 const area=wide?bounds:patch;
 for(let z=area.north;z<area.south;z+=16)for(let x=area.west;x<area.east;x+=16){
   if(wide&&x>=patch.west&&x<patch.east&&z>=patch.north&&z<patch.south)continue;
   cell(x,z,16);
 }
 const xyz=[],cross=[],tints=[],parts=new Map();
 function vertex(x,z){
   const k=key(x,z),j=corners.get(k);
   if(j>=0)return j;
   const n=xyz.length/3;
   const road=wide?null:project(x,z),d=wide?undefined:distance(x,z),y=ground(x,z,d,road);
   const offset=road?.offset??24;
   const border=outer(x,z);
   xyz.push(x,y,z);cross.push(offset,abs(offset),wide?y*1.34:d);
   tints.push(border*desert(x,z),border*evergreens(x,z),border);
   corners.set(k,n);
   return n;
 }
 // Add the finer neighbour's edge vertices to the coarse cell. There
 // are no cracks when looking back up a bank or through the windscreen.
 const edge=[];
 for(let j=0;j<leaves.length;j+=3){
   const x=leaves[j],z=leaves[j+1],s=leaves[j+2];
   const span=wide?384:192;
   const bin=Math.floor(x/span)+Math.floor(z/span)*128;
   if(!parts.has(bin))parts.set(bin,[]);
   const ix=parts.get(bin);
   edge.length=0;
   const side=(a,b,u,v)=>{
     edge.push(vertex(a,b));
     for(let i=1;i<s;i++)if(corners.has(key(a+u*i,b+v*i)))edge.push(vertex(a+u*i,b+v*i));
   };
   side(x,z,0,1);side(x,z+s,1,0);side(x+s,z+s,0,-1);side(x+s,z,-1,0);
   if(edge.length===4)ix.push(edge[0],edge[1],edge[2],edge[0],edge[2],edge[3]);
   else{
     const m=vertex(x+s/2,z+s/2);
     for(let i=0;i<edge.length;i++)ix.push(m,edge[i],edge[(i+1)%edge.length]);
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('profile',new T.Float32BufferAttribute(cross,3));
 geo.setAttribute('biome',new T.Float32BufferAttribute(tints,3));
 geo.setIndex(Array.from(parts.values()).flat());geo.computeVertexNormals();
 // Share the vertex buffers and normals. Each tile submits only its own
 // index range and has independent frustum, distance and shadow culling.
 const v=new T.Vector3(),tiles=[];
 let start=0;
 for(const indices of parts.values()){
   const g=new T.BufferGeometry();
   g.attributes=geo.attributes;g.setIndex(geo.index);
   g.setDrawRange(start,indices.length);start+=indices.length;
   const box=g.boundingBox=new T.Box3();
   for(const i of indices)box.expandByPoint(v.fromBufferAttribute(geo.attributes.position,i));
   g.boundingSphere=box.getBoundingSphere(new T.Sphere());
   const tile=add(parent,g,mat,false,!wide);tiles.push(tile);
 }
 return tiles;
}
// The tyre ruts are part of the terrain material. No second sheet of
// asphalt to shimmer in the distance or float over a dip in the track.
export function grassland(scene,shadows,roots){
 const tex=tile('assets/brown_mud_leaves_01_diff.webp'),rock=tile('assets/forest_ground_04_diff.webp');
 const r=seed(91426),data=Uint8Array.from({length:256*256},()=>r()*256);
 const grain=new T.DataTexture(data,256,256,T.RedFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;
 grain.magFilter=grain.minFilter=T.LinearFilter;grain.needsUpdate=true;
 const mat=new T.MeshLambertMaterial({fog:false});
 const green=tile('assets/leafy-grass.webp');
 mat.uniforms={moss:{value:tex},granite:{value:rock},grain:{value:grain},shadows:{value:shadows}};
 mat.uniforms.footing={value:roots};mat.uniforms.turfMap={value:green};
 mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,mat.uniforms);
   s.vertexShader='attribute vec3 profile,biome; varying vec3 track,land,zone;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      track=profile;land=position;zone=biome;`);
   s.fragmentShader=airlight+openings+`varying vec3 track,land,zone;
     uniform sampler2D moss,granite,grain,shadows,footing,turfMap;
     float n(vec2 q){return texture2D(grain,q*(1./256.)).r;}
     float field(vec2 q){return .48*n(q)+.29*n(q*2.33)+.16*n(q*5.01)+.07*n(q*12.7);}
     `+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 q=land.xz;
      float bed=field(q*.067),scud=field(q*.0096+31.);
      float grit=n(q*1.47)-.5;
      vec2 uv=q*.147+vec2(bed*.27,.31*bed);
      vec3 soil=texture2D(moss,uv).rgb;
      vec3 stone=texture2D(granite,vec2(uv.y-uv.x,-uv.x-uv.y)*.74).rgb;
      vec3 dry=mix(vec3(.083,.117,.03),vec3(.284,.206,.066),smoothstep(.33,.78,bed+.5*(scud-.5)));
      vec3 meadow=mix(vec3(.025,.069,.032),dry,smoothstep(.26,.64,scud+.46*(bed-.5)));
      float nearView=1.-smoothstep(16.,89.,distance(cameraPosition,land));
      vec3 turf=meadow*(.60+soil.g*4.5+grit*.14)+soil*vec3(.14,.26,.04);
      vec3 shoots=texture2D(turfMap,q*.294+vec2(bed*.21,.17*bed)).rgb;
      vec3 path=soil*vec3(.81,.92,.51)+meadow*.22;
      vec3 cover=mix(path,shoots*vec3(.82,1.13,.61)+meadow*.17,smoothstep(.27,.62,bed+.14*grit));
      vec3 earth=mix(turf,cover,nearView*.87);
      float bluff=smoothstep(10.,51.,land.y+bed*9.);
      earth=mix(earth,stone*vec3(.84,1.32,1.23)+vec3(.013,.033,.011),bluff*.91);
      float strata=.75+.21*bed+.14*sin(land.y*.81+scud*4.)+.08*sin(land.y*2.96);
      vec3 mesa=mix(vec3(.62,.308,.109),vec3(.337,.083,.031),smoothstep(28.,54.,land.y+bed*11.))*strata;
      // Iron-rich sand and gravel survive the transition into a flat
      // canyon floor, where elevation bands alone have no detail.
      mesa*=.68+soil.r*1.23+stone.g*1.48+.21*grit;
      mesa=mix(mesa,stone*vec3(1.55,.98,.47),.32*smoothstep(.33,.77,bed+grit*.44));
      earth=mix(earth,mesa,zone.x);
      earth=mix(earth,vec3(.049,.106,.036)*(.64+bed),zone.y*.57);
      float wet=mix(track.z,land.y*1.21,zone.z);
      float beach=1.-smoothstep(-.13,1.74,wet+.34*grit+bed-.52);
      earth=mix(earth,stone*vec3(1.6,1.58,1.03)+vec3(.082,.052,.026),beach);
      // Use the signed distance near the centreline, the unsigned guard
      // on either side of it, where a cell can span two different bends.
      float w=abs(track.x)+grit*.064+.032*(bed-.5);
      float aa=min(.54,fwidth(track.x)*.58);
      float trackMix=(1.-smoothstep(1.68-aa,2.52+aa,w))*(1.-smoothstep(3.,4.,track.y));
      float rut=1.-smoothstep(.05,.205+aa,abs(w-.85));
      vec3 gravel=stone*vec3(1.96,1.7,1.16)+vec3(.124,.074,.032);
      gravel*=.93+.33*bed+.063*grit-(.28-.16*aa)*rut-.074*cos(w*4.4);
      earth=mix(earth,gravel,trackMix*.95);
      float light=mix(texture2D(shadows,(q+vec2(1024.,1280.))/2048.).r,1.,zone.z);
      vec2 rootUv=(q+vec2(88.,101.))/144.;
      float boundary=max(abs(rootUv.x-.5),abs(rootUv.y-.5));
      float contact=mix(texture2D(footing,clamp(rootUv,.0,1.)).r,1.,smoothstep(.44,.499,boundary));
      light=(.38+.62*light)*(.3+.7*contact);
      float clearing=1.-smoothstep(2.3,13.,abs(land.z+3.1));
      float shade=smoothstep(.27,.57,field(q*.047+vec2(71.,24.)));
      float pool=mix(.66+.45*shade,.54+.51*shade,clearing);
      diffuseColor.rgb=earth*(.67+.58*scud)*light*mix(pool,1.,max(zone.z,trackMix));
      diffuseColor.rgb+=vec3(.008,.017,.019)*(1.-light);
    `).replace('#include <opaque_fragment>',`
      vec3 pathToGround=land-cameraPosition;
      float d=length(pathToGround);
      float shaft=mix(1.,canopy(land),nearView*(1.-zone.z));
      outgoingLight*=mix(vec3(.16,.29,.44),vec3(.88,.96,.92),shaft);
      outgoingLight=throughAir(outgoingLight,d*smoothstep(9.,105.,d),facingDawn(pathToGround),land.y);
      #include <opaque_fragment>
    `);
 };
 const floor=group(scene),tiles=floorMesh(floor,mat);
 floor.name='Meadow floor and Jeep loop';
 let island;
 return {
   extend(){
     if(island)return;
     island=group(scene);island.name='Zoo island';
     tiles.push(...floorMesh(island,mat,true));
   },
   update(eye){
     const radius=economical?1240:1740;
     for(const tile of tiles)tile.visible=tile.geometry.boundingBox.distanceToPoint(eye)<radius;
   }
 };
}
