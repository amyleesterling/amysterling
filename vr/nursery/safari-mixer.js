// The same channel levels drive the flat-screen controls and Quest dashboard.
const labels={animals:'Animals',guide:'Guide',habitat:'Habitat',vehicle:'Vehicles',music:'Music'};
const defaults={animals:100,guide:85,habitat:100,vehicle:0,music:0};
export function mixer(audio,{music,setMusic,onChange,vehicles=true}){
 const panel=document.querySelector('#mix'),controls=panel.querySelector('.channels');
 const values=new Map();
 const read=key=>key==='music'?music():Math.round(audio.levels[key]*100);
 const change=(key,value)=>{
   if(key==='music')setMusic(value);
   else audio.setLevel(key,value/100);
   sync();onChange?.(key);
 };
 function sync(){
   for(const [key,{input,output}] of values){
     const n=read(key);
     input.value=n;output.textContent=n?n+'%':'Off';
     input.setAttribute('aria-valuetext',n?n+' percent':'Off');
   }
 }
 for(const [key,title] of Object.entries(labels)){
   if(key==='vehicle'&&!vehicles)continue;
   const label=document.createElement('label'),input=document.createElement('input'),output=document.createElement('output');
   label.className='channel';label.append(title,input,output);
   input.type='range';input.min=0;input.max=100;input.dataset.channel=key;
   input.setAttribute('aria-label',title+' volume');input.oninput=()=>change(key,+input.value);
   values.set(key,{input,output});controls.append(label);
 }
 panel.querySelector('.reset').onclick=()=>{for(const key of values.keys())change(key,defaults[key])};
 panel.querySelector('.done').onclick=()=>panel.close();
 function show(){sync();if(!panel.open)panel.showModal()}
 // Some side trips have neither Explore nor Routes. Keep the usual tap
 // for master mute and allow a long press to adjust levels from any view.
 const sound=document.querySelector('#sound');
 let timer;
 const cancel=()=>clearTimeout(timer);
 sound.addEventListener('pointerdown',e=>{
   if(e.button===0&&e.isPrimary)timer=setTimeout(show,530);
 });
 for(const event of ['pointerleave','pointercancel','pointerup','lostpointercapture']){
   sound.addEventListener(event,cancel);
 }
 sound.addEventListener('contextmenu',e=>{e.preventDefault();cancel();show()});
 sound.addEventListener('click',e=>{
   if(panel.open){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 function addButton(row){
   const b=document.createElement('button');
   b.className='mix-open';b.textContent='Mix';b.type='button';
   b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','mix');
   b.setAttribute('aria-keyshortcuts','b');b.setAttribute('aria-label','Sound mix');
   b.onclick=show;row.append(b);
 }
 function buttons(){
   return [...Array.from(values.keys(),key=>['level-'+key,labels[key]+' '+(read(key)?read(key)+'%':'off')]),['mixDone','Done']];
 }
 function cycle(key){
   const n=read(key);
   change(key,n<=0?100:Math.ceil(n/25-1)*25);
 }
 return {show,addButton,buttons,cycle,get open(){return panel.open}};
}
