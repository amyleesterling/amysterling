// Only loaded by ?soundcheck=1. Local recordings use browser blob URLs.
// No uploads, persistent file handles or file names in shared links.
function tryFile(file){
 return new Promise(resolve=>{
   if(!/\.(wav|mp3|m4a|flac|ogg|opus|aac)$/i.test(file.name)||!file.size)return resolve(null);
   const url=URL.createObjectURL(file),probe=new Audio();
   const finish=ok=>{
     clearTimeout(timer);
     probe.onloadedmetadata=probe.onerror=null;
     probe.removeAttribute('src');probe.load();
     if(!ok)URL.revokeObjectURL(url);
     resolve(ok?{url,title:file.name.replace(/\.[^.]+$/,''),gain:.34}:null);
   };
   const timer=setTimeout(()=>finish(false),12000);
   probe.preload='metadata';
   probe.onloadedmetadata=()=>finish(Number.isFinite(probe.duration)&&probe.duration>0);
   probe.onerror=()=>finish(false);
   probe.src=url;
 });
}
export function soundcheck(audio,room,slider,play){
 const panel=document.createElement('dialog'),open=document.createElement('button');
 panel.id='soundcheck';panel.setAttribute('aria-labelledby','listen-title');
 open.id='open-soundcheck';open.setAttribute('aria-haspopup','dialog');open.setAttribute('aria-controls',panel.id);
 open.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10v4m5-9v14m5-17v20m5-15v10m5-7v4"/></svg> Soundcheck';
 panel.innerHTML=`
 <style>
 #open-soundcheck{position:fixed;z-index:2;top:clamp(74px,12vh,115px);left:3vw;display:flex;gap:8px;align-items:center;padding-inline:16px;font-size:14px}
 #open-soundcheck svg{color:#ffdb8b}
 #open-soundcheck:hover svg{color:inherit}
 body:has(#field-card[open]) #open-soundcheck{display:none}
 #soundcheck{background:linear-gradient(138deg,#143e39,#082422);color:ivory;width:min(92vw,420px);border:1px solid #e8ffeb45;padding:clamp(17px,4vw,26px);box-shadow:0 14px 70px #03191578}
 #soundcheck::backdrop{background:#0318145c}
 #soundcheck h2{font:35px/1.1 Georgia;letter-spacing:-.04em;margin:0 0 22px}
 #soundcheck form button{font-size:23px;width:40px;min-height:40px;line-height:1;padding:0}
 #soundcheck nav{display:flex;padding:4px;background:#041e1d;border:1px solid #b4d8c731;border-radius:28px;margin-bottom:22px}
 #soundcheck nav button{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 4px;min-height:38px;font-size:14px;border:none}
 #soundcheck nav button[aria-pressed=false]:not(:hover){background:transparent;color:#d2e7db}
 #soundcheck label[for]{display:block;text-transform:uppercase;color:#ffde97;font:700 11px/1.3 system-ui;letter-spacing:.14em}
 #soundcheck select{display:block;font:600 14px system-ui;margin:8px 0 12px;width:100%;padding:0 12px;height:45px;color:ivory;border-radius:10px;border:1px solid #cfe9d459;background-color:#173d37;cursor:pointer}
 #soundcheck select:focus-visible{outline:3px solid #ffe09f;outline-offset:2px}
 #soundcheck .pick{border:0;background:none;padding:0;min-height:33px;color:#a4e4d8;text-align:left;display:flex;align-items:center;gap:7px;font-size:14px}
 #soundcheck .pick:hover{color:ivory}
 #soundcheck p{font-size:13px;line-height:1.45;color:#cee2d8;margin:6px 0 16px}
 #soundcheck [role=status]{color:#ffdf9d}
 #soundcheck [role=status]:empty{display:none}
 #soundcheck .music-level{border-top:1px solid #b7dfcf45;padding:14px 0 15px}
 #soundcheck .music-level input{flex:1;width:auto}
 #soundcheck .music-level span{display:none}
 #soundcheck .play{background:#ffdb88;color:#112f29;width:100%;border-color:#fff2be;min-height:46px}
 #soundcheck .play:hover{background:ivory}
 @media(max-height:540px){#open-soundcheck{top:63px;font-size:12px;min-height:34px}}
 @media(max-height:540px) and (min-width:540px){
   #soundcheck[open]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 40px;gap:10px 16px;
     grid-template-areas:'title title close' 'tabs files files' 'song files files' 'volume play play';
     width:min(94vw,680px);max-width:94vw;max-height:96dvh;padding:14px 19px;align-items:center}
   #soundcheck h2{grid-area:title;font-size:29px;margin:0}
   #soundcheck form{grid-area:close}
   #soundcheck nav{grid-area:tabs;margin:0}
   #soundcheck nav button{font-size:13px}
   #soundcheck .song{grid-area:song}
   #soundcheck select{margin:5px 0 0}
   #soundcheck .files{grid-area:files;align-self:start}
   #soundcheck p{margin-bottom:0}
   #soundcheck .music-level{grid-area:volume;border:none;padding:0}
   #soundcheck .music-level input{min-width:0}
   #soundcheck .play{grid-area:play}
 }
 </style>
 <form method="dialog"><button aria-label="Close soundcheck">×</button></form>
 <h2 id="listen-title">Soundcheck</h2>
 <nav aria-label="Soundtrack">
  <button data-room="park"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 5 12h3l-5 6h18l-5-6h3ZM12 18v4"/></svg>Park</button>
  <button data-room="submarine"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7q2.5-3 5 0t5 0 5 0 5 0M2 13q2.5-3 5 0t5 0 5 0 5 0M2 19q2.5-3 5 0t5 0 5 0 5 0"/></svg>Submarine</button>
 </nav>
 <div class="song"><label for="listen-track">Start with</label>
 <select id="listen-track"></select></div>
 <div class="files">
 <input type="file" accept=".wav,.mp3,.m4a,.flac,.ogg,.opus,.aac" multiple hidden>
 <button class="pick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M12 4v16"/></svg>Add music from this device</button>
 <p>Files join this playlist for one visit. They stay on your device and clear when you reload.</p>
 <p role="status"></p></div>
 <button class="play"></button>`;
 const q=s=>panel.querySelector(s),tabs=panel.querySelectorAll('[data-room]');
 const select=q('select'),files=q('[type=file]'),pick=q('.pick'),start=q('.play'),note=q('[role=status]');
 const chosen={park:0,submarine:0},local=new Map();
 let tab=room(),reading=false;
 function fill(target){
   tab=target;
   for(const button of tabs)button.setAttribute('aria-pressed',String(button.dataset.room===tab));
   const titles=new Map();
   select.replaceChildren(...audio.scores[tab].map(({title},i)=>{
     const n=(titles.get(title)||0)+1;
     titles.set(title,n);
     return new Option(title+(n>1?' · '+n:''),String(i));
   }));
   select.selectedIndex=chosen[tab];
   start.textContent=tab==='park'?'Play in the park':'Play in the submarine';
   note.textContent='';
 }
 function show(){
   const target=room(),index=audio.scores[target].indexOf(audio.recording);
   if(index>=0)chosen[target]=index;
   fill(target);panel.showModal();
 }
 for(const button of tabs)button.onclick=()=>fill(button.dataset.room);
 select.onchange=()=>{chosen[tab]=select.selectedIndex;note.textContent=''};
 pick.onclick=()=>files.click();
 files.onchange=async()=>{
   const queue=Array.from(files.files),target=tab,list=audio.scores[target];
   files.value='';
   if(reading||!queue.length)return;
   reading=pick.disabled=start.disabled=true;
   note.textContent='Checking the recording…';
   let first=-1,errors=0;
   for(const file of queue){
     const key=JSON.stringify([file.name,file.size,file.lastModified]);
     const track=local.get(key)||await tryFile(file);
     if(!track){errors++;continue}
     local.set(key,track);
     if(!list.includes(track))list.push(track);
     if(first<0)first=list.indexOf(track);
   }
   reading=pick.disabled=start.disabled=false;
   if(first>=0)chosen[target]=first;
   if(tab===target){
     fill(target);
     if(errors)note.textContent=first<0?'This browser couldn’t play that file. Try a WAV or MP3.':'Some files couldn’t play. The others are ready.';
     else note.textContent='Ready to play.';
   }
 };
 start.onclick=()=>{
   if(play(tab,chosen[tab]))panel.close();
   else note.textContent='Wait for the ride to finish loading, then press play.';
 };
 open.onclick=show;
 document.body.append(open,panel);
 slider(start);
 if(!document.querySelector('dialog:modal'))show();
 // Keep files playable if the visitor restores the page from the back/forward cache.
 window.addEventListener('pagehide',event=>{
   if(!event.persisted)for(const track of local.values())URL.revokeObjectURL(track.url);
 });
 return panel;
}
