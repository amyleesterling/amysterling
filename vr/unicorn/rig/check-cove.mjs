// Sample the actual shipped skins, not a simplified stand-in. Run from
// vr/unicorn with Node 22.15+ to exercise both detail settings.
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
registerHooks({resolve(name,ctx,next){
 if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(name,ctx);
}});
const canvas=new Proxy({},{get:()=>()=>canvas});
globalThis.document={createElement:()=>({getContext:()=>canvas})};
const T=await import('three');
const {sculptLoader}=await import('./sculpt-loader.mjs');
const {menagerie,distanceSets,detailRange}=await import('../fur-light.js');
const {kelpie}=await import('../kelpie.js');
const {miso}=await import('../miso.js');
const {turns,places,pearls}=await import('../pool-pearls.js');
const {V,polishes}=await import('../coast-jewels.js');
const {turtleCove}=await import('../turtle-cove.js');
const {sand}=await import('../coast-plan.js');
const {min,max,sin,cos}=Math;
const input=['miso','kelpie'],source=await menagerie(sculptLoader(),...input);
const data=readFileSync(new URL('../assets/coast-distance.bin',import.meta.url));
distanceSets(source,data.buffer.slice(data.byteOffset,data.byteOffset+data.length),input);
let checks=0;
for(const [index,name] of input.entries()){
 const src=source[name],g=src.geometry;
 assert.equal(src.skeleton.bones.length,[30,22][index]);
 assert(g.index.array.every(i=>i<g.attributes.position.count));
 detailRange(g,true);assert.equal(g.drawRange.count,13056*3);
 detailRange(g,false);const count=g.drawRange.count;
 assert(count>=95000*3&&g.drawRange.start===0);
 const scene=new T.Group(),model=index?kelpie(scene,src):miso(scene,src),skin=model.mesh;
 scene.updateMatrixWorld(true);
 const rest=Array.from({length:g.attributes.position.count},(_,i)=>skin.getVertexPosition(i,V()));
 const moved=rest.map(()=>V());
 const edges=[];
 for(let i=0;i<count;i+=3)for(let k=0;k<3;k++){
   const a=g.index.array[i+k],b=g.index.array[i+(k+1)%3];
   const len=rest[a].distanceTo(rest[b]);
   if(a<b&&len>.001)edges.push([a,b,len]);
 }
 let low=Infinity,high=0,above=0,below=0,total=0;
 const actions=['rest','dig','wave','pet','clap','hop'];
 for(let j=0;j<36;j++){
   if(!index)model.pose(j*1.6324,actions[j%6],.293+(j*1.464)%1.68,.71*cos(j*1.36));
   else model.pose(.47*j,j%3*.5,sin(j*2.17),.88);
   scene.updateMatrixWorld(true);
   for(let k=0;k<moved.length;k++)skin.getVertexPosition(k,moved[k]);
   for(const [a,b,d] of edges){
     const ratio=moved[a].distanceTo(moved[b])/d;
     low=min(low,ratio);high=max(high,ratio);total++;
     if(ratio<.55)below++;if(ratio>1.5)above++;
   }
 }
 console.log(name,total,'edges',low.toFixed(3),high.toFixed(3),'outside .55–1.5',below+above);
 assert(high<2.5&&low>.033&&(below+above)/total<.00081);
 checks+=total;
}

for(const low of [true,false]){
 const world=new T.Group(),mat=polishes(),maps={coral:new T.Texture(),cavities:new T.Texture()};
 const toy=pearls(world,low,mat,source.miso,maps),first=V(-26,1.55,-4),game=toy.gamePlay;
 let t=0,gap=Infinity;
 const step=d=>{t+=d;toy.tick(t,first);world.updateMatrixWorld(true)};
 for(let lap=0;lap<4;lap++){
   for(let round=0;round<3;round++){
     const order=turns(round,lap),target=(round*2+lap+1)%3;
     game.choose(0,t);step(2.044);
     let speed=1;
     if(lap%2){game.choose(0,t);speed=.556}
     assert(game.choose(1,t).text.includes('glint'));
     for(let frame=0;frame<60*order.length;frame++){
       step(1/60/speed);
       const {q}=places(order,frame/60);
       for(let i=0;i<3;i++)gap=min(gap,q[i].distanceTo(q[(i+1)%3]));
     }
     const at=places(order,order.length).slots.indexOf(target);
     assert(game.choose((at+1)%3,t).text.includes('empty'));
     step(.825);
     assert.match(game.choose(at,t).text,round===2?/tiny crown/:/another pearl/);
     step(1.063);
   }
   assert.match(game.choose(1,t).text,/chin rub/);
   game.choose(2,t);step(.1);
 }
 assert(gap>.65);
 console.log('Shuffle and hint in 12 rounds. Minimum shell spacing',gap.toFixed(3));
 const c=turtleCove(world,low,mat,source.kelpie);
 const {family,gamePlay:play}=c,eye=V(41.5,1.52,-8.45);
 assert.notEqual(family[0].mesh.skeleton,family[1].mesh.skeleton);
 let clearance=Infinity,pop=0,restGap=0,trough=Infinity,steps=0;
 const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 const last=family.map(()=>V());
 function sample(n){
   for(let h=1;h<=n;h++){
     t+=1/30;c.tick(t,eye);
     for(const [j,b] of family.entries()){
       const p=b.mesh.position,q=family[(j+1)%3].mesh.position;
       const y=sand(p.x+c.root.position.x,p.z+c.root.position.z);
       clearance=min(clearance,p.distanceTo(q));
       if(steps)pop=max(pop,p.distanceTo(last[j]));
       last[j].copy(p);
       if(t-b.departed<.943)restGap=max(restGap,p.y-y);
       trough=min(trough,p.y-y);
     }
     steps++;
   }
 }
 for(const [i,sequence] of orders.entries()){
   steps=0;sample(30);
   for(const j of sequence){
     play.choose(j,t);sample(i%3===0?1:i%3===1?70:216);
   }
   sample(248);
   assert.equal(play.choices[0],'Make a heart');
   play.choose(0,t);sample(431);play.choose(1,t);sample(268);
   assert.equal(family.filter(k=>k.splash>0).length,3);
   play.choose(2,t);
 }
 console.log('Six departure orders, heart and dive',low,{clearance,pop,restGap,trough});
 assert(clearance>.5&&pop<.29&&restGap<.03&&trough>=0);
 c.tick(t,V(0,1.4,50));assert(!c.root.visible);
}
console.log(checks,'skin edge measurements passed.');
