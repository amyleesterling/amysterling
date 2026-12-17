import {address,href,flag,requestedId} from './links.js?v=meadow1';
import {recording} from './name-guide.js?v=holo1';
import {record} from './records.js?v=crest1';
import {route,pullouts,badgeNo,slot} from './route.js?v=tidal1';
import * as T from 'three';
import {offerVR} from '../enter.js';
const $=s=>document.querySelector(s);
import {additions} from './floodplain.js?v=crest1';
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
 'Quill knobs on a forearm fossil from Mongolia show that Velociraptor had long feathers on its arms. We imagined the colors, the family lesson and the glides across the canyon.','A feathered mother with blue-green wing feathers watches two striped chicks practice jumping'],
 ...additions.map(s=>['portraits/'+s.key,s.place,s.title,s.prompt,s.note+' Colors and behavior are imagined.',s.title+' character study'])
];
// Render only when opened. These are orthographic views, so a metre has
// the same width on both sides of the chart and in the stacked phone layout.
const chart=$('#lengths'),giants=new Map([
 [11,['brachio',2100,1224]],[18,['spino',1640,623]],[3,['amber',1640,738]]
]);
function compare(){
 const profiles=$('#profiles');
 if(!profiles.childElementCount){
   const sizes=[];
   for(const [id,[key,width,height]] of giants){
     const [,place,title]=stops[id],data=record(id,{place,title});
     sizes.push(data.metres);
     const row=document.createElement('article'),ruler=document.createElement('div');
     row.style.setProperty('--metres',data.metres);
     ruler.className='ruler';
     const side=new Image(width,height);side.src='portraits/length-'+key+'.webp';side.alt='';
     ruler.append(side);
     const link=document.createElement('a'),label=document.createElement('span');
     link.href=data.museum;link.target='_blank';link.rel='noopener';
     label.textContent=data.length;
     link.append(title,label);row.append(ruler,link);profiles.append(row);
   }
   profiles.style.setProperty('--long',sizes[0]+'fr');
   profiles.style.setProperty('--short',sizes[1]+'fr');
   profiles.style.setProperty('--first',sizes[0]);
   profiles.style.setProperty('--second',sizes[1]);
 }
 window.speechSynthesis?.cancel();
 chart.showModal();chart.scrollTop=0;flag("compare",true);
}
chart.addEventListener('close',()=>flag('compare',false));
chart.addEventListener('click',e=>{
 const r=chart.getBoundingClientRect();
 if(e.target===chart&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))chart.close();
});
const readName=new Audio(),speaker=document.createElement('button');
speaker.className='name-button';speaker.textContent='Hear the name';
speaker.onclick=()=>{
 window.speechSynthesis?.cancel();
 readName.src=recording(route[index]);readName.play().catch(()=>{});
};
$('small').after(speaker);
addEventListener('pagehide',()=>readName.pause());
let index=0,refresh=()=>{};
function show(i,push=true){
 readName.pause();index=(i+stops.length)%stops.length;
 const [pic,place,title,prompt,note,alt]=stops[route[index]];
 window.speechSynthesis?.cancel();
 $('details').open=false;
 $('small').textContent='Baby Dinosaur Zoo  ·  '+badgeNo(route[index])+' / '+pullouts.length+'  ·  '+place;
 const guide=record(route[index],{title,place});
 $('h1').textContent=title;$('p').textContent=prompt;
 const detail=$('details div');
 const size=guide.length?'Fossils suggest a '+(guide.id===15?'wingspan':'body length')+' of about '+guide.length+'.':'';
 detail.textContent=[guide.period+' · '+guide.date+'.',size,guide.diet,guide.movement,guide.fossil].filter(Boolean).join(' ');
 const ref=document.createElement('a');ref.href=guide.link;
 ref.textContent=guide.link!==guide.museum?'Read the study':'Natural History Museum';
 ref.target='_blank';ref.rel='noopener';detail.append(' ',ref);
 if(guide.museum&&guide.museum!==guide.link){
   const museum=ref.cloneNode();museum.href=guide.museum;museum.textContent='Natural History Museum';
   detail.append(' · ',museum);
 }
 if(giants.has(guide.id)){
   const compareLink=document.createElement('button');compareLink.className='compare';
   compareLink.setAttribute('aria-haspopup','dialog');compareLink.setAttribute('aria-controls','lengths');
   compareLink.textContent='Compare lengths';compareLink.onclick=compare;
   detail.append(' · ',compareLink);
 }
 $('header a').href='./'+href(route[index]);
 address(route[index],title+' · Field guide','',push);
 $('figure > img').src=pic+(route[index]>=5?'.webp':'.png?v=2');$('figure > img').alt=alt;$('#next').textContent=index===stops.length-1?'Start again ↻':'Next family →';
 refresh();
}
function current(){return slot(requestedId(new URLSearchParams(location.search)))}
show(current(),false);
addEventListener('popstate',()=>{
 if(chart.open)chart.close();
 show(current(),false);
});
if(giants.has(route[index])&&new URLSearchParams(location.search).get('compare')==='1')compare();
$('#back').onclick=()=>show(index-1);$('#next').onclick=()=>show(index+1);
addEventListener('keydown',e=>{if(chart.open)return;if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1)});
if(window.speechSynthesis){
 $('#voice').hidden=false;
 $('#voice').onclick=()=>{
   readName.pause();
   speechSynthesis.cancel();
   const id=route[index],[,place,title]=stops[id],data=record(id,{place,title});
   const length=data.metres?'Estimated '+data.measure.toLowerCase()+', '+data.metres+' metres.':'';
   const speech=$('details').open?[title+'.',data.period+'.',data.date+'.',length,data.diet,data.movement,data.fossil].join(' '):
     stops[id].slice(2,5).join('. ');
   const s=new SpeechSynthesisUtterance(speech);s.lang='en-US';s.rate=.92;speechSynthesis.speak(s);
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
   await $('figure > img').decode().catch(()=>{});
   if(index!==id||!$('figure > img').naturalWidth)return;
   ctx.fillStyle='#112b28';ctx.fillRect(0,0,1920,1400);const width=Math.min(1920,1080*$('figure > img').naturalWidth/$('figure > img').naturalHeight);ctx.drawImage($('figure > img'),(1920-width)/2,0,width,1080);
   const family=stops[route[id]],length=record(route[id],{title:family[2],place:family[1]}).length;
   ctx.fillStyle='#ffedbc';ctx.font='66px Georgia';ctx.fillText(family[2]+'   ·   '+family[1],64,1164,1300);
   ctx.textAlign='right';ctx.font='bold 41px sans-serif';ctx.fillStyle='#93eadd';
   ctx.fillText(length?(route[id]===15?'Wingspan':'Length')+' ≈ '+length:'Length uncertain',1856,1164,450);ctx.textAlign='left';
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
