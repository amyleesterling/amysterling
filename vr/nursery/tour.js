import {record} from './records.js?v=ruler1';
import {route} from './route.js?v=scale1';
import * as T from 'three';
import {offerVR} from '../enter.js';
const $=s=>document.querySelector(s);
import {additions} from './floodplain.js?v=lagoon1';
const stops=[
 ['crest','China','Corythoraptor','One chick is still wearing its eggshell. Can you find the tiny crest on the other one?',
 'A tall hollow crest survives on a skull from southern China. Related dinosaurs have been found brooding eggs. The blue feathers and this family scene are imagined.','A blue crested dinosaur beside two chicks and a nest of eggs'],
 ['wings','Canada','Ornithomimus','Follow the two long tails. Which way would each runner tip if its tail suddenly disappeared?',
 'Alberta fossils preserve feathers on young and adult Ornithomimus. Adults had wing-like forelimbs. Their long tails helped balance their bodies. The stripes and this family outing are imagined.','A striped youngster follows a feathered adult through the shallows'],
 ['horns','United States','Triceratops','Two small horns above the eyes, one bump on the nose. Can you spot the second calf hiding in the ferns?',
 'Young skulls show how the horns changed shape as Triceratops grew. We imagined this nuzzle, the coat of cinnamon-colored scales and the family group.','A cinnamon-colored calf leans against an adult while a second calf watches from ferns'],
 ['rex','North America','Tyrannosaurus rex','Can you spot the dragonfly Cinnamon is chasing? Pepper watches from a rock while Honey peeks out of the shell.',
 'Fossils show that young T. rex had more slender builds than adults. The down, colors and family play are artistic interpretations.', 'Amber watches three youngsters at the beach, one leaping after a dragonfly, one on a rock and one in an egg'],
 ['raptors','Mongolia','Velociraptor','How do the chicks balance? Watch Pip spread both wings, then look for Fern’s smaller hop.',
 'Quill knobs on a forearm fossil from Mongolia show that Velociraptor had long feathers on its arms. The colors and this family lesson are imagined.','A feathered mother with blue-green wing feathers watches two striped chicks practice jumping'],
 ...additions.map(s=>['portraits/'+s.key,s.place,s.title,s.prompt,s.note+' Colors and behavior are imagined.',s.title+' character study'])
];
let index=0,refresh=()=>{};
function show(i){
 index=(i+stops.length)%stops.length;
 const [pic,place,title,prompt,note,alt]=stops[route[index]];
 window.speechSynthesis?.cancel();
 $('details').open=false;
 $('small').textContent='Little Giants  ·  '+String(index+1).padStart(2,'0')+' / '+stops.length+'  ·  '+place;
 const guide=record(route[index],{title,place});
 $('h1').textContent=title;$('p').textContent=prompt;
 const detail=$('details div');
 const size=guide.length?'Fossils suggest a body length of about '+guide.length+'.':'';
 detail.textContent=[guide.period+' · '+guide.date+'.',size,guide.diet,guide.movement,guide.fossil].filter(Boolean).join(' ');
 const ref=document.createElement('a');ref.href=guide.link;
 ref.textContent=[0,8].includes(guide.id)?'Read the fossil study':'Natural History Museum';
 ref.target='_blank';ref.rel='noopener';detail.append(' ',ref);
 if(guide.museum&&guide.museum!==guide.link){
   const museum=ref.cloneNode();museum.href=guide.museum;museum.textContent='Natural History Museum';
   detail.append(' · ',museum);
 }
 $('header a').href='./?stop='+(index+1);
 $('img').src=pic+(route[index]>=5?'.webp':'.png?v=2');$('img').alt=alt;$('#next').textContent=index===stops.length-1?'Start again ↻':'Next family →';
 refresh();
}
const start=Number(new URLSearchParams(location.search).get('stop'));
show(Number.isInteger(start)&&start>0&&start<=stops.length?start-1:0);
$('#back').onclick=()=>show(index-1);$('#next').onclick=()=>show(index+1);
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1)});
if(window.speechSynthesis){
 $('#voice').hidden=false;
 $('#voice').onclick=()=>{
   speechSynthesis.cancel();const s=new SpeechSynthesisUtterance(stops[route[index]].slice(2,5).join('. '));s.lang='en-US';s.rate=.92;speechSynthesis.speak(s);
 };
 addEventListener('pagehide',()=>speechSynthesis.cancel());
}
// A stationary gallery in VR. Preserve the original illustrations at their native aspect ratio.
if(navigator.xr){
 const r=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),eye=new T.PerspectiveCamera();
 scene.background=new T.Color('#091e20');
 const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1400;
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const panel=new T.Mesh(new T.PlaneGeometry(3.84,2.8),new T.MeshBasicMaterial({map}));
 panel.position.set(0,0,-2.7);scene.add(panel);
 refresh=async()=>{
   const id=index;
   await $('img').decode().catch(()=>{});
   if(index!==id||!$('img').naturalWidth)return;
   ctx.fillStyle='#112b28';ctx.fillRect(0,0,1920,1400);const width=Math.min(1920,1080*$('img').naturalWidth/$('img').naturalHeight);ctx.drawImage($('img'),(1920-width)/2,0,width,1080);
   const family=stops[route[id]],length=record(route[id],{title:family[2],place:family[1]}).length;
   ctx.fillStyle='#ffedbc';ctx.font='66px Georgia';ctx.fillText(family[2]+'   ·   '+family[1],64,1164,1300);
   ctx.textAlign='right';ctx.font='bold 41px sans-serif';ctx.fillStyle='#93eadd';
   ctx.fillText(length?'Length ≈ '+length:'Length uncertain',1856,1164,450);ctx.textAlign='left';
   ctx.fillStyle='#fff';ctx.font='38px sans-serif';ctx.fillText(stops[route[id]][3],64,1244,1790);
   ctx.fillText('Illustrated reconstruction     /     Pinch or select for the next family     /     '+(id+1)+' of '+stops.length,64,1340);
   map.needsUpdate=true;
 };
 let last=-1000;
 function advance(){if(performance.now()-last>550){last=performance.now();show(index+1)}}
 for(let i=0;i<2;i++){
   const hand=r.xr.getHand(i),controller=r.xr.getController(i);scene.add(hand,controller);
   hand.addEventListener('pinchstart',advance);controller.addEventListener('selectstart',advance);
 }
 r.xr.addEventListener('sessionstart',()=>{refresh();r.setAnimationLoop(()=>r.render(scene,eye))});
 offerVR(r,$('#vr'),()=>r.setAnimationLoop(null));
}
