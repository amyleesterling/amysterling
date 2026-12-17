// Leave the four main targets in the same order, even after opening a
// second pane. Subpages fit on one row and close without moving the guest.
export const homeRow=[['openNext','Next'],['route','Map'],['guide','Guide'],['openMore','More']];
const trips=[['garden','Garden'],['submarine','Submarine'],['finale','Meadow']];
export function fieldMenu(page,{i,coast,next,first,muted,view,driver,outing,play,landing,canFollow,replay}){
 const flight=driver?.mode==='flight',roving=driver?.mode==='drive';
 const more=page!=='openNext';
 function sheet(title,hint,items,primary){
   return {key:more?'openMore':'openNext',title,hint,items,primary};
 }
 const settings=['mixPanel','Mix'],sound=['sound',muted?'Sound':'Mute'];
 const notes=['sayName','Listen'];
 const goBack=['backMore','Back'];
 if(!page)return;
 if(page==='openNext'){
   if(flight)return sheet('From the helicopter','Stay in the meadow when you land or switch to the Jeep.',
     [...(play?[['hold',play]]:[]),...(landing?[['land','Land']]:[]),['next','Jeep'],['cabin',driver.inside?'Chase':'Cockpit']]);
   if(roving)return sheet('Meadow drive','Keep exploring here or return to the park road.',
     [['hold',play],['next','Fly'],['watch','Film'],['parkJump','Park road']],'hold');
   if(outing)return sheet('Next scene','Return to the Jeep at any time.',[
     ['next',replay?'Replay':'Next'],...(play?[['hold',play]]:[]),['back','Jeep']],'next');
   if(!next)return sheet('Giants’ Meadow','Watch the families cross, drive or fly.',[
     ['finale','Watch'],['meadowDrive','Drive'],['airlift','Fly'],['back','Previous']],'meadowDrive');
   return sheet('Next stop   ·   '+next,'Drive with the wheel and throttle, or jump straight there.',
     [['drive','Drive'],['jump','Jump'],...(!first?[['back','Previous']]:[])],'drive');
 }
 if(page==='outings')return sheet('Side trips','Your Jeep will be waiting at this stop.',[...trips,goBack]);
 if(page==='audioPage')return sheet('Sound','Hear the name or adjust each layer.',[notes,sound,settings,goBack]);
 if(page==='views')return sheet('Get closer','Point to open ground and pinch or press the trigger to move.',[
   ['baby',i===3?'Play':'Baby'],['side',i===3&&!coast?'Forest':'Side'],['chirp','Call'],...(i===3&&!coast?[['hatch','Hatch']]:[]),goBack]);
 if(page==='beachMore')return sheet('Amber Coast','Choose a moment with the family.',[
   ['walk','Walk'],['rocks','Rock hop'],['visit','Dad'],['call','Call'],['swim','Swim'],['rest','Rest']]);
 if(outing){
   const mead=outing==='finale';
   return sheet('More',mead?'Stay in the meadow or choose Park road to leave.':'Your Jeep is waiting for you.',[
     ...(mead&&!driver?[['meadowDrive','Drive'],['airlift','Fly']]:[]),
     ...(driver?[['watch','Film']]:[]),['audioPage','Sound'],...(mead?[['parkJump','Park road']]:[['back','Jeep']])]);
 }
 const tip=view==='rocks'?'Pinch a gold footprint to hop. Squeeze to recall the panel.':
   view==='jeep'?'Jump out of the Jeep to explore. Point at open ground to move.':
   'Grip the stake or panel to move it. Squeeze away from it to recall it.';
 return sheet(coast?'Explore Amber Coast':'Explore',tip,[
   view==='jeep'?['groundNear','Get out']:['jeep','Jeep'],
   ...(view==='rocks'?[['river','Beach']]:[]),
   ...(coast?[['beachMore','Family']]:[[canFollow?'follow':'river',i===3?'Beach':i===15?'Landing':i===18?'Shore':'River']]),
   ['views','Views'],['outings','Trips'],['audioPage','Sound']]);
}
export const pages=new Set(['openNext','openMore','views','audioPage','beachMore','outings']);

// Use the same pictograms in Explore on phone and headset. Preserve button
// text for keyboard, screen reader and the speech output.
export function illustrate(menu,paths){
 const aliases={walk:'groundNear'};
 for(const btn of menu.querySelectorAll('nav button,.choices button')){
   const key=aliases[btn.id]??btn.id;
   if(!paths[key])continue;
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
   const path=document.createElementNS(svg.namespaceURI,'path');
   path.setAttribute('d',paths[key]);svg.append(path);btn.prepend(svg);
 }
}
