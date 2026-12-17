// Loaded only on a soundcheck link. User-picked files stay in this tab.
// There is no upload, directory permission persistence or local storage.
import {roles,identify,fromFolder,identifyAudio,report} from './music-files.js?v=listen54';

const note='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 17V6.5l11-3v11M8 10l11-3"/><ellipse cx="5" cy="18" rx="3.2" ry="2.45"/><ellipse cx="16" cy="15" rx="3.2" ry="2.45"/></svg>';
const clocks=t=>Math.floor(Math.round(t)/60)+':'+String(Math.round(t)%60).padStart(2,'0');
const append=(parent,tag,label,cls)=>{
  const el=document.createElement(tag);if(label)el.textContent=label;
  if(cls)el.className=cls;parent.append(el);return el;
};
export function musicCheckPanel({ready,play,sync,current}){
 const style=append(document.head,'link');
 style.rel='stylesheet';style.href='./music-check.css?v=listen54';
 const open=append(document.body,'button');
 open.id='open-music-room';open.innerHTML=note+'<span>Music room</span>';
 open.ariaLabel='Open music room';open.setAttribute('aria-haspopup','dialog');
 const panel=append(document.body,'dialog');panel.id='music-room';
 panel.setAttribute('aria-labelledby','music-title');
 panel.innerHTML=`
   <div class="stage">
     <button id="close-music" aria-label="Close music room" title="Close"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
     <div class="eyebrow">Cloudberry Vale</div>
     <h2 id="music-title">Music room</h2>
     <div>Hear your own WAVs in the game.</div>
   </div>
   <div class="score">
     <div id="instructions">Choose the folder where you keep your music. Only the eight song titles below will be checked.</div>
     <div class="pick">
       <button class="gold" id="pick-folder" autofocus><svg viewBox="0 0 24 24"><path d="M3 19V5h7l3 3h8v3M6 11h16l-3 8H3z"/></svg>Choose folder</button>
       <button id="pick-songs">${note}Pick WAVs</button>
       <input type=file multiple hidden webkitdirectory id="music-folder">
       <input type=file multiple hidden accept=".wav,.wave" id="music-wavs">
     </div>
     <div class="safe"><svg viewBox="0 0 20 20"><rect x="4" y="8" width="12" height="9" rx="2"/><path d="M7 8V6a3 3 0 0 1 6 0v2"/></svg>
       <span>Your music stays on this device. Nothing is uploaded. Reload to clear.</span></div>
     <div class="feedback" role="status" id="music-status"></div>
     <details id="expected"><summary>Which songs can I try?</summary><div></div></details>
     <div id="receipt" hidden>
       <details><summary>Review matches</summary><textarea id="matches" aria-label="Matched titles" rows="5" readonly></textarea></details>
       <div class="done">
         <button class="gold" id="music-copy">Copy matches</button>
         <button id="music-revert" hidden>Use game music</button>
       </div>
       <div role="status" id="music-copied"></div>
     </div>
     <div id="songs"></div>
   </div>`;
 const el=id=>panel.querySelector('#'+id),message=text=>el('music-status').textContent=text;
 el('expected').lastChild.textContent=roles.map(s=>s.title).join('  ·  ');
 const list=el('songs'),selected=new Map(),welcome=el('instructions').textContent;
 let version=0,active=new Map(),rows=[];
 function stopFiles(){
   for(const url of active.values())URL.revokeObjectURL(url);
   active.clear();
 }
 function clear(){
   version++;
   play(null);stopFiles();
   list.replaceChildren();rows=[];selected.clear();
   el('receipt').hidden=true;el('matches').value='';el('music-revert').hidden=true;
   el('instructions').textContent=welcome;
   el('expected').hidden=false;el('expected').open=false;
   message('Local files cleared. The game soundtrack is back on.');
 }
 function refresh(){
   const song=current();
   for(const row of rows)if(row.button)row.button.classList.toggle('here',song===row.role.key&&active.get(song)===row.url);
 }
 function listen(row){
   if(!ready()){message('Let this world finish opening, then tap the song again.');return}
   selected.set(row.role,row);choose();
   const urls=new Map();
   for(const {role,file} of selected.values())urls.set(role.key,URL.createObjectURL(file));
   el('music-revert').hidden=false;
   panel.close();
   play(urls,row.role.key,row.role.realm);
   stopFiles();active=urls;
   for(const q of rows)q.url=q===selected.get(q.role)?urls.get(q.role.key):null;
 }
 function choose(){
   const accepted=rows.filter(q=>selected.get(q.role)===q);
   for(const q of rows)if(q.select)q.select.checked=selected.get(q.role)===q;
   const unusual=accepted.filter(q=>q.audio.match!==q.role.publicName).length;
   message(accepted.length+' of '+roles.length+' songs ready'+(unusual?' · '+unusual+' to review':''));
   el('matches').value=report(accepted);
   el('music-copied').textContent='';
 }
 function draw(){
   const count=selected.size;
   el('instructions').textContent=count?'Tap the world beside a song to hear it there. Your selected tracks will rotate in this tab.':welcome;
   el('expected').hidden=count===roles.length;
   for(const q of rows){
     const {role,file,audio}=q;
     const row=append(list,'div',null,'music-track');
     const title=append(row,'div',null,'choice');
     if(audio&&rows.some(z=>z!==q&&z.role===role&&z.audio)){
       const radio=append(title,'input');
       radio.type='radio';radio.name=role.key;radio.ariaLabel='Use '+file.name;
       radio.onchange=()=>{selected.set(role,q);choose()};
       q.select=radio;
     }
     const info=append(title,'div');
     append(info,'b',file.name.startsWith('.')?role.title:file.name.replace(/\.wave?$/i,''));
     if(!audio){append(info,'div',q.error,'review');continue}
     const same=audio.match===role.publicName;
     const detail=audio.match?(same?'In game':'Other take')+' · '+audio.match:'Check by ear';
     append(info,'div',detail+' · '+clocks(audio.duration),same?'same':'review');
     const btn=append(row,'button',null,'try');
     btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4L20 12L6 20Z" fill="currentColor"/></svg>';
     append(btn,'span',role.place.split(' &')[0]);btn.ariaLabel='Play '+file.name+' in '+role.place;
     btn.onclick=()=>listen(q);q.button=btn;
   }
   el('receipt').hidden=!count&&!active.size;
   el('music-copy').hidden=!count;
   el('receipt').querySelector('details').hidden=!count;
   choose();refresh();
 }
 async function check(found){
   if(!found.length){
     message('No matching WAVs here. Choose another folder or pick one of the songs below.');
     el('expected').hidden=false;el('expected').open=true;return;
   }
   const ticket=++version;
   el('expected').open=false;el('expected').hidden=false;
   el('receipt').hidden=true;list.replaceChildren();rows=[];selected.clear();
   found.sort((a,b)=>roles.indexOf(a.role)-roles.indexOf(b.role));
   for(const [i,track] of found.entries()){
     const {role,file}=track;
     message('Checking '+(i+1)+' of '+found.length+' · '+role.title);
     try{
       track.audio=await identifyAudio(file);
     }catch{track.error='This WAV could not be read.'}
     if(ticket!==version)return;
     rows.push(track);
     if(track.audio&&(!selected.has(role)||file.name.toLowerCase()===role.title.toLowerCase()+'.wav'))selected.set(role,track);
   }
   draw();
 }
 function picked(input){
   const found=Array.from(input.files,file=>({role:identify(file),file})).filter(q=>q.role);
   input.value='';check(found);
 }
 for(const id of ['music-folder','music-wavs'])el(id).onchange=e=>picked(e.target);
 el('pick-folder').onclick=async()=>{
   if(window.showDirectoryPicker&&window.self===window.top){
     let handle;
     try{
       handle=await window.showDirectoryPicker({mode:'read',startIn:'music'});
       await check(await fromFolder(handle));return;
     }catch(error){
       if(error.name==='AbortError')return;
       if(handle){message('This folder could not be read. Try Pick WAVs.');return}
     }
   }
   if('webkitdirectory' in el('music-folder'))el('music-folder').click();
   else el('music-wavs').click();
 };
 el('pick-songs').onclick=()=>el('music-wavs').click();
 el('music-revert').onclick=clear;
 el('music-copy').onclick=async()=>{
   const matches=el('matches');
   try{
     await navigator.clipboard.writeText(matches.value);
     el('music-copied').textContent='Copied. Paste the list into your chat.';
   }catch{
     matches.parentElement.open=true;matches.focus();matches.select();
     el('music-copied').textContent='Copy the highlighted list to share it.';
   }
 };
 const show=()=>{refresh();panel.showModal();panel.scrollTop=0;sync()};
 open.onclick=()=>{if(ready())show()};
 el('close-music').onclick=()=>panel.close();
 panel.addEventListener('keydown',ev=>ev.stopPropagation());
 panel.addEventListener('pointerdown',ev=>ev.stopPropagation());
 panel.addEventListener('close',sync);
 addEventListener('pagehide',e=>{if(!e.persisted)stopFiles()});
 show();
 return panel;
}
