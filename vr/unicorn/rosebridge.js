import * as T from 'three';
import {V,Garden,texture,add,batch,halo,TAU} from '../cretaceous/field.js';

// A single curved slab. Inlaid brass and the rainbow run along the span.
export function roseBridge(group,deck,frost,low){
 const {sin,cos,PI}=Math;
 const tile=texture(512,1024,(c,w,h)=>{
   const glass=c.createLinearGradient(0,0,w,0);
   ['#76558e','#eee2ff','#a090fd','#5de7fc','#98ffdc','#fff3c8','#ffb9cf','#c69cff','#fff0f2','#754794'].forEach((col,i)=>glass.addColorStop(i/9,col));
   c.fillStyle=glass;c.fillRect(0,0,w,h);
   for(let i=0;i<110;i++){
     c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=.6+2*(1+sin(i*24));
     c.beginPath();c.moveTo(i*5,0);c.bezierCurveTo(i*5+20,250,i*5-30,650,i*5,1024);c.stroke();
   }
   function line(color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
   function trim(){line('#a06566',6);line('#ffdf91',4);line('#fffde2',1.6)}
   for(const x of [19,34,478,493]){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);trim()}
   c.translate(256,512);
   for(let j=0;j<4;j++){
     c.beginPath();c.moveTo(0,-152);c.bezierCurveTo(12,-98,55,-64,0,-18);c.bezierCurveTo(-55,-64,-12,-98,0,-152);trim();
     c.beginPath();c.moveTo(0,-152);c.quadraticCurveTo(0,-30,152,0);trim();
     c.rotate(PI/2);
   }
   for(const y of [-360,-234,0,234,360]){
     c.save();c.translate(0,y);c.scale(1,1.65);c.rotate(PI/4);
     c.fillStyle='#6893c4';c.beginPath();c.rect(-11,-11,22,22);c.fill();trim();c.restore();
   }
 });
 tile.anisotropy=4;
 // Fine veins continue over the carved uprights and the handrail.
 const marble=texture(256,256,(c,w,h)=>{
   c.fillStyle='#fff6e9';c.fillRect(0,0,w,h);
   for(let i=0;i<85;i++){
     c.lineWidth=i%6===0?4:1;c.strokeStyle=i%6===0?'#af80962a':'#64416336';
     c.beginPath();
     for(let x=0;x<=w;x+=2)c.lineTo(x,(i*43%346)-40+11*sin(x*.022+i)+5*sin(x*.053+i*.3)+1.4*sin(x*.16+i));
     c.stroke();
   }
 });
 const stone=new T.MeshStandardMaterial({map:marble,color:0xfff7fe,roughness:.43,emissive:0x201327});
 const gilt=new T.MeshStandardMaterial({color:0xffce75,emissive:0x713504,roughness:.26,metalness:.38});
 const shell=new T.MeshStandardMaterial({map:tile,emissiveMap:tile,emissive:0xffffff,emissiveIntensity:.32,roughness:.23,side:T.DoubleSide});
 const span=7.5,start=-17.75;
 const bed=new T.PlaneGeometry(3.04,span,1,48);
 bed.rotateX(-PI/2);bed.translate(0,0,-14);
 const p=bed.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,deck(p.getZ(i)));
 bed.computeVertexNormals();add(group,bed,shell);
 // Combine all the curved mouldings of each finish into one draw.
 const garland=new Garden();
 function rose(x,y,z,sign,size){
   const c=V(x,y,z);
   const pink=frost?'#f490e3':'#ff8cab';
   for(let i=0;i<(low?9:15);i++){
     const a=i*2.4,d=i/(low?9:15);
     garland.grid(low?3:5,2,(u,t)=>{
       const theta=a+(u-.5)*2.18;
       const r=size*(.12+d*.44+t*(.27+.21*d))*sin(.18+u*2.78)**.62;
       const h=size*(t*(.93-.42*d)+.1*sin(PI*u));
       const petal=V(r*cos(theta),h*.82+sign*r*sin(theta)*.57,r*sin(theta)*.82-sign*h*.57);
       return [c.clone().add(petal),new T.Color('#921653').lerp(new T.Color(pink),t).lerp(new T.Color('#fff3ff'),t*t*.52)];
     });
   }
 }
 const pearl=[],gold=[],lanterns=[],posts=[],settings=[],lights=[];
 function strand(list,r,curve,steps=30){
   const points=Array.from({length:steps+1},(_,i)=>curve(i/steps));
   list.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),steps,r,6,false));
 }
 for(const side of [-1,1]){
   const x=1.47*side;
   for(const [list,r,y] of [[pearl,.145,-.124],[gold,.042,.016],[gold,.045,-.24],[pearl,.058,.66],[gold,.034,.715],[gold,.025,.56]]){
     strand(list,r,u=>{const z=start+span*u;return V(x,deck(z)+y,z)});
   }
   // Winding rose vines echo the living arch. One batched floral mesh.
   let last;
   for(let j=0;j<=80;j++){
     const z=start+span*j/80,a=j*.47;
     const point=V(x+.079*sin(a),deck(z)+.682+.078*cos(a),z);
     if(last)garland.stem(last,point,.014,.016,'#305334','#638342',4);
     if(!low||j%2===0){
       garland.blade(point,a,.115+.065*sin(a*3),.052*sin(j*1.41),.054,.045,'#153323','#78a142',3);
       garland.blade(point,a+2.1,.16,-.09,.047,.043,'#244931','#45885a',3);
     }
     if(j%10===2||(!low&&j%20===17))rose(x+.08*sin(a),deck(z)+.72,z,side,j%10===2?.143:.104);
     last=point;
   }
   for(let i=0;i<=4;i++){
     const z=start+i*span/4,y=deck(z),end=i===0||i===4,h=end?.93:.735;
     posts.push([x,y,z,end?1.22:1,0]);
     for(const dy of [.07,h-.05,h+.02])settings.push([x,y+dy,z,[.155,.04,.155],0]);
     lanterns.push([x,y+h+.18,z,[.113,.205,.113],0,i%2?0xfa6da9:0x1ac4fb]);
     lights.push(x,y+h+.20,z+.12,x,y+h+.20,z-.12);
     for(let k=0;k<6;k++){
       const a=k*TAU/6;
       strand(gold,.012,u=>V(x+cos(a)*(.075+.056*sin(PI*u)),y+h+.015+.245*u,z+sin(a)*(.075+.056*sin(PI*u))),6);
     }
     if(end){
       for(let j=0;j<22;j++){
         const a=j*.49,b=V(x+.139*sin(a),y+.08+.037*j,z+.139*cos(a));
         garland.blade(b,a,.125,.035,.051,.047,'#294c37','#79ac53',3);
         if(j%8===0)rose(b.x,b.y,b.z,side,.104);
       }
     }
     if(i===4)continue;
     const mid=z+span/8;
     // Paired ogees framing a jewel in each open bay.
     for(const sign of [-1,1]){
       strand(pearl,.037,u=>{
         const zz=mid+sign*(span/8)*(1-sin(PI*u*.5));
         return V(x,deck(zz)+.06+.49*u,zz);
       },10);
       strand(gold,.019,u=>{
         const a=u*PI*1.76,r=.27-.205*u,zz=mid+sign*(.355+r*sin(a));
         return V(x,deck(zz)+.29-r*cos(a),zz);
       },16);
     }
     lanterns.push([x,deck(mid)+.28,mid,[.065,.152,.103],0,frost?0xffa2db:0x72ffef]);
   }
 }
 for(const [list,mat] of [[pearl,stone],[gold,gilt]]){
   const pos=[],idx=[],uv=[];
   for(const g of list){const offset=pos.length/3;pos.push(...g.attributes.position.array);uv.push(...g.attributes.uv.array);for(const j of g.index.array)idx.push(j+offset);g.dispose()}
   const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute("uv",new T.Float32BufferAttribute(uv,2));b.setIndex(idx);b.computeVertexNormals();add(group,b,mat);
 }
 garland.build(group);
 // A fascia and threshold at both banks conceal terrain sampling gaps.
 const sill=[],edging=[];
 for(const z of [start,start+span]){
   sill.push([0,deck(z)-.17,z,[3.08,.33,.2],0]);
   edging.push([0,deck(z),z,[3.09,.026,.085],0]);
 }
 batch(group,new T.BoxGeometry(),stone,sill);
 batch(group,new T.BoxGeometry(),gilt,edging);
 const profile=[[.185,0],[.185,.105],[.13,.14],[.088,.23],[.067,.5],[.108,.615],[.157,.66],[.157,.75],[.09,.79],[0,.79]];
 batch(group,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),10),stone,posts);
 batch(group,new T.CylinderGeometry(1,1,2,10),gilt,settings);
 const crystal=new T.OctahedronGeometry(1,1),facets=[];
 for(let i=0;i<crystal.attributes.position.count;i++){
   const y=crystal.attributes.position.getY(i);
   const shine=.55+1.8*(.5+.5*y)**3+.55*sin(Math.floor(i/3)*5.41);
   facets.push(shine,shine,shine);
 }
 crystal.setAttribute('color',new T.Float32BufferAttribute(facets,3));
 batch(group,crystal,new T.MeshStandardMaterial({vertexColors:true,roughness:.15,flatShading:true,emissive:0x17375b}),lanterns);
 const stars=new T.BufferGeometry();stars.setAttribute('position',new T.Float32BufferAttribute(lights,3));
 const glow=new T.Points(stars,new T.PointsMaterial({map:halo([[0,1],[.18,.67],[.55,.18],[1,0]]),blending:T.AdditiveBlending,transparent:true,depthWrite:false,size:1.11,color:0xffebce}));
 group.add(glow);
 return t=>{glow.material.opacity=.65+.16*sin(t*2);shell.emissiveIntensity=.19+.08*sin(t*1.5)};
}
