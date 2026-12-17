// Keep the 3D toys, headset, keyboard and screen controls on the same
// sequence. The region owns the state, even when we walk to another stop.
import {gameCard,playSign} from './play-readout.js?v=queen60';

export function playDates({garden=false,time,reading,onAction,caption,changed,voiceButton,showMap,nextLandmark}){
 const el=id=>document.getElementById(id);
 const panel=el(garden?'storybook':'sight');
 const normal=el(garden?'journey-actions':'local-actions'),row=el(garden?'garden-game':'local-game');
 const invite=el(garden?'garden-play':'local-play'),back=el(garden?'garden-back':'game-back');
 const title=text=>{if(!garden)el('local-title').textContent=text};
 const choices=Array.from(row.querySelectorAll('[data-choice]'));
 const card=garden?null:gameCard(panel,row,back,tool,tray);
 let revision;
 let site,game,open=false,baseline='',answer='',heard='',until=0;
 function enter(stop,next,prose){
   site=stop;baseline=prose;
   if(next&&next===game&&open){caption(heard);return}
   if(open)game?.focus?.(false,time());
   game=next;
   open=false;heard='';answer='';until=0;
   normal.hidden=false;row.hidden=true;card?.();
   for(const b of choices){
     b.removeAttribute('data-cue');b.removeAttribute('data-stone');
   }
   panel.classList.toggle('offering',!!game);panel.classList.remove('at-play');
   invite.hidden=!game;
   if(game)invite.textContent=game.title;
   if(site)title(site.title);
 }
 function sync(){
   const line=answer||game.prompt;
   if(line!==heard){caption(line);heard=line}
   const names=game.choices;
   while(choices.length<names.length){
     const i=choices.length,b=document.createElement('button');
     b.dataset.choice=i;b.setAttribute('aria-keyshortcuts',String(i+1));
     b.onclick=()=>press(i);
     choices.at(-1).after(b);choices.push(b);
   }
   for(const [i,b] of choices.entries()){
     b.hidden=!names[i];b.textContent=names[i]||'';
     if(names[i])b.title=names[i]+' ('+(i+1)+')';
   }
   revision=game.revision;
   card?.(game.readout,choices);
   changed();
 }
 function launch(action){
   if(!game)return;
   if(!open)game.focus?.(true,time());
   open=true;normal.hidden=true;row.hidden=false;
   panel.classList.add('at-play');
   title(game.title);
   answer=action?.text||'';until=time()+2.44;
   sync();
 }
 function close(){
   if(!open)return;
   game?.focus?.(false,time());open=false;enter(site,game,baseline);caption(baseline);changed();
 }
 function press(i){
   if(!open||!game.choices[i])return;
   const result=game.choose(i,time());
   if(result)onAction(result);
   else launch();
 }
 function tray(id){
   if(!open||!game.readout?.tray)return;
   const result=game.tray(id,time());
   if(result)onAction(result);
   else launch();
 }
 function tool(){
   if(!open||!game.readout?.tool)return;
   const result=game.tool(time());
   if(result)onAction(result);else launch();
 }
 function key(e){
   if(!open)return false;
   if(e.key==='Escape'){close();return true}
   if(!garden&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&e.key.toLowerCase()==='n'){
     e.preventDefault();if(!e.repeat)nextLandmark();return true;
   }
   if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&['[',']'].includes(e.key)&&game.readout?.tray){
     e.preventDefault();if(!e.repeat)tray(e.key==='['?'prev':'next');return true;
   }
   if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.toLowerCase()==='h'&&game.readout?.tool){
     e.preventDefault();if(!e.repeat)tool();return true;
   }
   if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[1-9]$/.test(e.key)&&(game.choices[Number(e.key)-1]||game.readout?.gems)){
     e.preventDefault();if(!e.repeat)press(Number(e.key)-1);return true;
   }
   return false;
 }
 function sign(){
   const nav=garden?[['Back',close],['Garden map',()=>showMap(false)]]:
     [['Back',close],['Local map',()=>showMap(true)],['Next stop',nextLandmark,'gold',35]];
   if(game.readout)return playSign({game,heard,press,tool,tray,voiceButton,nav});
   return [
     [.20,[game.title,null,'heading',43],voiceButton()],
     [.28,[heard,null,'',34]],
     [.25,...game.choices.map((label,i)=>[label,()=>press(i),i===0?'gold':'',33])],
     [.27,...nav]
   ];
 }
 function tick(){
   if(!open)return;
   // Keep the reply visible while Read aloud finishes. A deliberate new
   // choice can interrupt it. Never wait indefinitely for a slow request.
   if(answer&&time()>=until&&(!reading?.(heard)||time()>=until+4))answer='';
   if(game.revision!==revision){answer='';sync()}
   else if(!answer&&heard!==game.prompt)sync();
 }
 for(const [i,b] of choices.entries())b.onclick=()=>press(i);
 invite.onclick=()=>launch();back.onclick=close;
 if(!garden){
   el('game-map').onclick=()=>showMap(true);
   el('game-next').onclick=nextLandmark;
 }
 return {get active(){return open},get title(){return game?.title},enter,launch,close,key,tick,sign};
}
