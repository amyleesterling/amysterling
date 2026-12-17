import * as T from 'three';
import {V,group,add,texture,TAU,Garden} from '../cretaceous/field.js';
import {s,rng} from './upland-plan.js?v=swan13';
import {bouquets,population} from './estate-plants.js?v=rooted57';
import {blossomTrees} from './sakura.js?v=rooted57';

const {sin,cos,abs,PI,hypot,max,min,floor}=Math;
const extent=224;
function trailMap(plan,low,formal){
 const n=low?1152:2048;
 const map=texture(n,n,c=>{
   c.fillStyle='#000000';c.fillRect(0,0,n,n);
   c.translate(n/2,n/2);c.scale(n/extent,n/extent);c.translate(0,5);
   c.lineCap=c.lineJoin='round';
   const roads=new Path2D();
   for(const line of plan.routes){
     roads.moveTo(...line[0]);
     for(const p of line.slice(1))roads.lineTo(...p);
   }
   for(const [width,col] of [[4.46,'#130000'],[3.71,'#530000'],[3.154,'#c30000'],[2.966,'#f600ee'],[2.62,'#ff0000']]){
     c.strokeStyle=col;c.lineWidth=width;c.stroke(roads);
   }
   for(const [j,site] of plan.sites.entries()){
     if(!j)continue;
     const [x,z]=site.entry,r=site.court??(formal?3.42:2.83);
     c.beginPath();c.arc(x,z,r,0,TAU);
     c.fillStyle='#ff0000';c.fill();
     c.strokeStyle='#ff00fc';c.lineWidth=.173;c.stroke();
   }
   c.globalCompositeOperation='lighter';
   function shade(x,z,l,w,opacity){
     c.save();c.translate(x,z);c.scale(l,w);
     const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,'rgba(0,255,0,'+opacity+')');
     g.addColorStop(.53,'rgba(0,255,0,'+.71*opacity+')');
     g.addColorStop(1,'rgba(0,255,0,0)');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
   }
   for(const [x,,z,h,,type] of [...plan.stands,...(plan.shadows||[])]){
     const r=type===0?.91:.61;
     shade(x,z,.21*h,.21*h,.86);
     shade(x+.32*h,z-.15*h,h*r,.81*h*r,.98);
     shade(x+.39*h,z+.14*h,h*r*.66,.56*h*r,.76);
   }
   for(const [x,z,w,h] of plan.bases||[]){
     shade(x,z,w*1.4,w*1.35,.94);
     shade(x+.39*h,z-.09*h,w+.43*h,w*1.03,.82);
   }
 });
 map.colorSpace=T.NoColorSpace;map.anisotropy=4;return map;
}
function pasture(root,plan,grass,low,formal){
 grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.anisotropy=6;
 const mat=new T.MeshStandardMaterial({map:grass,bumpMap:grass,bumpScale:.021,roughness:.867,vertexColors:true});
 mat.plan=trailMap(plan,low,formal);
 mat.customProgramCacheKey=()=>formal?'uplands-stone-1':'uplands-loam-1';
 mat.onBeforeCompile=shader=>{
   shader.uniforms.plan={value:mat.plan};
   shader.vertexShader='varying vec3 vLand;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vLand=position;
   `);
   shader.fragmentShader='uniform sampler2D plan; varying vec3 vLand;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     vec2 p=vLand.xz;
     vec3 planData=texture2D(plan,vec2(p.x,-p.y-5.)/224.+.5).rgb;
     vec3 soil=texture2D(map,p*.283).rgb;
     vec3 wide=texture2D(map,p.yx*.079+.341).rgb;
     vec3 fine=texture2D(map,p*1.48).rgb;
     vec3 lawn=soil*(.77+wide*1.35)*vec3(.941,1.27,1.12)+fine*vec3(.012,.031,.027);
     float herb=.57+.18*sin(.176*p.x+3.*sin(.146*p.y))+.15*cos(p.y*.198+cos(.47*p.x));
     lawn*=mix(vec3(.64,.93,.84),vec3(1.13,1.09,1.37),herb);
     float detail=dot(fine,vec3(.68,1.14,.46));
     float track=planData.r*smoothstep(4.55,10.68,length(p+vec2(0.,5.)));
     float glint=clamp(wide.g*2.9+fine.r*.77,0.,1.);
     ${formal?`
     vec2 tiles=abs(fract(mat2(.71,.71,-.71,.71)*p*1.34)-.5);
     float joint=smoothstep(.455,.498,max(tiles.x,tiles.y));
     float star=smoothstep(.857,.891,tiles.x+tiles.y);
     vec3 walk=mix(vec3(.89,.608,.47),vec3(.5,.171,.047),max(star,.82*planData.b));
     walk*=(.834+.098*glint+.18*detail-.13*joint);
     `:`
     track=smoothstep(.083,.97,track*.91+.69*(wide.g-.116)+.19*(fine.g-.094));
     vec3 walk=mix(vec3(.376,.172,.052),vec3(.862,.565,.287),.026+glint);
     walk*=.72+.51*detail;
     `}
     float shadow=1.-planData.g*clamp(.764-1.42*soil.g+.13*sin(42.*wide.g),.39,.85);
     diffuseColor.rgb*=mix(lawn,walk,track)*shadow;
   `);
 };
 const sections=[],n=low?30:41;
 for(let u=0;u<8;u++)for(let v=0;v<8;v++){
   const cx=(u-3.5)*28,cz=(v-3.5)*28-5;
   const g=new T.PlaneGeometry(28,28,n,n);g.rotateX(-PI/2);
   const {position:p,uv}=g.attributes,tones=[];
   let high=-100;
   for(let j=0;j<p.count;j++){
     const x=cx+p.getX(j),z=cz+p.getZ(j),y=plan.ground(x,z);
     p.setXYZ(j,x,y,z);uv.setXY(j,x*.43,z*.43);
     const h=.858+.14*sin(x*.38+cos(z*.467))+.091*cos(.18*z+.12*x),shore=1-s(y,-.5,.17);
     tones.push(h+.24*shore,h+.18*shore,h+.163*shore);
     high=max(high,y);
   }
   if(high<-.27){g.dispose();continue}
   g.setAttribute('color',new T.Float32BufferAttribute(tones,3));g.computeVertexNormals();
   // Normals shared at the boundaries prevent light catching on a tile seam.
   const normal=g.attributes.normal;
   for(let k=0;k<=n;k++)for(const i of [k,k*(n+1),n+k*(n+1),n*(n+1)+k]){
     const x=p.getX(i),z=p.getZ(i);
     const d=V(plan.ground(x-.43,z)-plan.ground(x+.43,z),.86,plan.ground(x,z-.43)-plan.ground(x,z+.43)).normalize();
     normal.setXYZ(i,d.x,d.y,d.z);
   }
   const mesh=add(root,g,mat);mesh.name='Living hillside';
   sections.push([cx,cz,mesh]);
 }
 return eye=>{for(const [x,z,m] of sections)m.visible=(eye.x-x)**2+(eye.z-z)**2<(low?136:178)**2};
}

function blooms(plan,low,formal){
 const r=rng(4185),tufts=[],buds=[];
 function sprig(x,z,h,k,flowers=true){
   const y=plan.floor(x,z);
   if(y===null||plan.near(x,z,.82)||plan.distance(x,z)<1.74||hypot(x,z+5)<4.65)return;
   const a=r(0,TAU);
   if(plan.clipFlowers)h*=plan.clipFlowers(x,z);
   if(flowers)buds.push([x,y-.044,z,h,a,k]);
   tufts.push([x,y-.051,z,h*r(.51,.96),a,0]);
 }
 for(const [i,route] of plan.routes.entries())for(const [j,[x,z]] of route.entries()){
   if(!j)continue;
   const [a,b]=route[j-1],dx=x-a,dz=z-b;
   for(const side of [-1,1]){
     const d=side*r(1.83,3.54)/max(.01,hypot(dx,dz));
     const px=x+dz*d,pz=z-dx*d;
     sprig(px,pz,r(.55,1.16),formal?(i+j+39)%2?0:3:(i+floor(j/6)+5)%6,formal||r()>.28);
   }
 }
 for(let j=0;j<(low?183:263);j++){
   const cx=r(-94,94),cz=r(-101,90),type=floor(r(0,6)),h=r(.45,1.13);
   for(let k=0;k<14;k++)sprig(cx+r(-4,4),cz+r(-2.6,2.6),r(.73,1.26)*h,type,k%4!==0);
 }
 for(const [x,z,w] of plan.bases||[]){
   if(w<2.6)continue;
   for(let j=0;j<61;j++){
     const a=j*TAU/61+r(-.127,.127),d=w+r(.83,1.98);
     sprig(x+d*sin(a),z+d*cos(a),r(.57,1.24),j%3===0?0:3,j%6!==0);
   }
 }
 for(let j=0;j<(low?330:620);j++){
   const d=r(3,18),a=r(0,TAU);
   const x=sin(a)*d,z=cos(a)*d-5;
   sprig(x,z,r(.28,.76),j%3===0?2:3,j%5===0);
 }
 return {tufts,buds};
}

function sedges(root,poses,low){
 const r=rng(294);
 const model=(_,level)=>{
   const g=new Garden();
   for(let j=0;j<(level?7:19);j++){
     const a=2.4*j,d=r(0,.26),h=r(.186,.52);
     g.blade(V(sin(a)*d,0,cos(a)*d),a+.3,.17,h,.033,r(.025,.078),0x234226,j%2?0x92cf33:0xbbdd5b,level?3:5);
   }
   return g.build(new T.Group(),false,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 };
 return population(root,model,poses,[7.6,31],low,.68);
}

export function uplands(parent,plan,{grass,bark,low,formal=false,orchard}){
 const root=group(parent);root.name='Hills and orchards';
 const ground=pasture(root,plan,grass,low,formal),grassTips=undergrowth(root,plan,low);
 const blossoms=blossomTrees(root,bark,plan.stands.filter(p=>!p[5]),low,false,plan.ground);
 const trees=orchard(root,plan.stands.filter(p=>p[5]),low,bark);
 const {tufts,buds}=blooms(plan,low,formal),bushes=sedges(root,tufts,low),flowers=bouquets(root,buds,low);
 return (t,eye,camera)=>{
   ground(eye);grassTips(t,eye,camera);blossoms(t,eye,camera);trees(t,eye,camera);bushes(t,eye,camera);flowers(t,eye,camera);
 };
}

// Sparse little clusters between the flowers. Grow the whole stand
// from the same ground samples that hold the hooves on the slopes.
function undergrowth(root,plan,low){
 const r=rng(616917),poses=[],wind={value:0};
 const gap=low?1.046:.877;
 for(let row=-97;row<91;row+=gap){
   for(let col=-94;col<94;col+=gap){
     const x=col+r(-.5,.5)*gap,z=row+r(-.5,.5)*gap;
     if(plan.distance(x,z)<1.814&&hypot(x,z+5)>5.21)continue;
     const y=plan.floor(x,z);
     if(y===null||r()>.842||plan.near(x,z,-.12))continue;
     const h=r(.57,1.48)*(.87+.24*sin(z*.76+cos(x*.427)));
     poses.push([x,y-.069,z,h,r(0,TAU),0]);
   }
 }
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
   shader.uniforms.summer=wind;
   shader.vertexShader='uniform float summer;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 home=instanceMatrix[3].xyz;
     float dist=length(home.xz-cameraPosition.xz);
     float phase=home.z*1.91+home.x*.85;
     transformed.x+=position.y*position.y*1.16*sin(phase+summer*1.57);
     transformed.y*=1.0-smoothstep(${low?'6.,11.':'10.,18.'},dist);
   `);
 };
 mat.customProgramCacheKey=()=>low?'summer-small':'summer';
 const draw=population(root,()=>{
   const g=new Garden();
   for(let j=0;j<(low?23:32);j++){
     const a=2.4*j,d=r(0,.32),h=r(.094,.252),w=r(.008,.023);
     const shade=j%5===0?0xd0d957:0xa7c83a;
     g.grid(1,2,(u,v)=>{
       const l=d+.18*v*v,e=(u*2-1)*w*(1-v*v);
       return [V(l*sin(a)+e*cos(a),h*v,l*cos(a)-e*sin(a)),
         new T.Color(0x295f2a).lerp(new T.Color(shade),v**2)];
     });
   }
   return g.build(new T.Group(),false,mat);
 },poses,[19],low,1,mat);
 return (t,eye,camera)=>{wind.value=t;draw(t,eye,camera)};
}
