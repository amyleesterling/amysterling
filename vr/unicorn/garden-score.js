// A pocket songbook. Store only notes and relative timing, never microphone audio.
const motifs=[
 [0,2,4],[5,4,1,0],[0,3,5,7,5],[6,4,5,3,1,0],[0,2,1,3,2,4,7]
];
const valid=n=>Number.isInteger(n)&&n>=0&&n<8;
export const spell=n=>['C','D','E','F','G','A','B','C′'][n];
export const saveKey='cloudberry.music.lawn.1';
export function songbook(strike,change,storage){
 let saved=[],draft=[],cue=[],loop=null,mode='free',offset=0,t=0,stage=0,echo=0,phrase='';
 try{
   const data=JSON.parse(storage()?.getItem(saveKey));
   if(Array.isArray(data)&&data.length<=32&&data.every(([n,d],i)=>valid(n)&&Number.isFinite(d)&&d>=0&&d<=(i?3:0)))saved=data;
 }catch{}
 function finish(){
   if(mode==='record'&&draft.length){
     saved=draft;
     try{storage()?.setItem(saveKey,JSON.stringify(saved))}catch{}
   }
   mode='free';loop=null;phrase='';
 }
 function schedule(notes,name){
   cue=notes;loop=0;offset=t+.18;mode=name;
 }
 function play(action){
   const last=mode;
   finish();
   if(action==='record'&&last!=='record'){draft=[];mode='record'}
   if(action==='again'&&last!=='listen'&&saved.length)schedule(saved,'listen');
   if(action==='echo'&&!['demo','echo'].includes(last)){
     schedule(motifs[stage].map((n,i)=>[n,i?.49:0]),'demo');echo=0;
   }
   change();
 }
 function press(n){
   if(!valid(n))return;
   strike(n,1);
   if(mode==='record'){
     draft.push([n,draft.length?Math.min(3,+Math.max(0,t-offset).toFixed(3)):0]);
     offset=t;if(draft.length>=32)finish();
     change();
   }else if(mode==='echo'){
     if(n!==cue[echo][0]){
       phrase='Try '+spell(cue[echo][0])+' next.';change();return;
     }
     phrase='';echo++;
     if(echo===cue.length){
       finish();stage=(stage+1)%motifs.length;
       phrase=stage?'You got it! Try the next tune.':'You played all five tunes!';
     }
     change();
   }else if(mode==='free'&&phrase){phrase='';change()}
 }
 function frame(dt){
   t+=dt;
   while(loop!==null&&t>=offset){
     if(loop===cue.length){
       if(mode==='demo'){mode='echo';loop=null}
       else finish();
       change();return;
     }
     const [n]=cue[loop++];
     strike(n,.95);offset+=loop===cue.length?.66:cue[loop][1];
   }
 }
 function line(){
   if(mode==='record')return draft.length?'Composing · '+draft.length+'/32   '+draft.slice(-8).map(([n])=>spell(n)).join(' '):'Play the first note of your tune.';
   if(mode==='listen')return 'Your tune is playing. Join in!';
   if(mode==='demo')return 'Listen, then play it back.';
   if(mode==='echo')return (phrase||'Your turn')+'  '+cue.map(([n],i)=>i<echo?'✓':spell(n)).join('  ');
   return phrase;
 }
 return {play,press,frame,finish,line,get mode(){return mode},get size(){return saved.length},get hint(){return mode==='echo'?cue[echo][0]:-1}};
}
