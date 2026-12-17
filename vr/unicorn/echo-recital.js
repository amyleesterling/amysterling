// The three input paths (the strings, the high jewels and the travelling
// sign) all play through the same score. The game is untimed once the
// last note of each demonstration has rung.
import {cuts} from './goldsmith.js?v=harp59';
import {song,rounds,performance,trophies} from './echo-score.js?v=harp59';

const all=cuts.map((_,i)=>i),name=i=>cuts[i][0];
const gems=n=>n+(n===1?' gem':' gems');

export function recital(ring,stop,book=trophies){
  let mode='lobby',piece,take,run,level,next,beginAt,ending,prize;
  let version=0,lit=-1,dim=0,answer='',celebrate=-30;
  const playing=()=>mode==='listen'||mode==='echo';
  const keys=()=>playing()?piece.keys:all;
  const songLabel=()=>book.run.cleared===7?'Play again':book.run.cleared?'Next round':'Play Lullaby';
  function hint(){
    if(answer)return answer;
    switch(mode){
      case 'listen':return 'Listen to '+piece.name+' · '+piece.notes.length+' notes';
      case 'echo':return 'Your turn! Play the gems in order.';
      case 'free':return 'Play the strings or tap any of the seven gems.';
      case 'top':return book.top.length?'Your best concerts on this device':'Play a round to put a score on the board.';
      case 'rules':return 'Each note earns 100 points. A streak adds up to 100 more.';
      case 'rewards':return 'Use the gems you earn to decorate the Sand Palace.';
      default:return book.run.cleared===7?'You played every song! Try a new arrangement.':
        book.run.cleared?'Ready for '+rounds[book.run.cleared][0]+'?':'Watch the gems light up, then play the tune back.';
    }
  }
  function change(phase,text=''){
    mode=phase;answer=text;lit=-1;version++;
    return {text:hint()};
  }
  function listen(t){
    stop();next=0;beginAt=t+.414;
    ending=beginAt+piece.interval*(piece.notes.length-.365);
    return change('listen');
  }
  function start(t,newPlayer=false){
    run=book.begin(newPlayer);level=run.cleared;
    piece=song(level,run.id);take=performance();
    return listen(t);
  }
  function focus(on){
    if(!on){stop();change('lobby')}
    else if(mode==='lobby'){stop();book.load()}
  }
  function tool(t){
    if(mode==='echo'){take.replay();return listen(t)}
    if(mode==='listen')return {text:'Listen to the last note before playing it back.'};
    return change('lobby');
  }
  function accent(i,t,length){
    lit=keys().indexOf(i);dim=t+length;version++;
  }
  function demonstrate(t,play){
    if(lit!==-1&&t>=dim){lit=-1;version++}
    if(mode!=='listen')return;
    while(next<piece.notes.length&&t>=beginAt+next*piece.interval){
      const when=beginAt+next*piece.interval,i=piece.notes[next++];
      play(ring(i,t));
      accent(i,when,piece.interval*.73);
    }
    if(t>=ending)change('echo');
  }
  function note(i,t){
    if(!all.includes(i))return;
    if(mode==='listen')return tool(t);
    const event=ring(i,t);
    if(mode!=='echo'){
      if(mode==='lobby'||mode==='free'){
        change('free');accent(i,t,.304);
      }
      return {...event,text:hint()};
    }
    const position=take.stats.notes,correct=piece.notes[position];
    if(i!==correct){
      take.strike(false);accent(correct,t,.74);
      answer='Try '+name(correct)+' next.';
      return {...event,text:hint(),guide:correct};
    }
    const points=take.strike(true),stats=take.stats;
    if(stats.notes<piece.notes.length){
      accent(i,t,.238);
      answer=stats.notes+' of '+piece.notes.length+'  ·  +'+points+' pts'+(stats.streak>1?'  ·  '+stats.streak+' in a row!':'');
      return {...event,text:hint()};
    }
    prize=book.complete(run.id,level,take);
    if(!prize)return change('lobby','Your other concert is saved. Pick up from there!');
    celebrate=t;
    const message=prize.perfect?'A perfect echo! You earned three gems.':
      prize.gems===2?'You did it! You earned two gems.':'You finished the song! You earned a gem.';
    change('result',message);
    return {...event,notes:[1,1.25,1.5,2],text:message};
  }
  function choose(i,t){
    if(playing()||mode==='free')return note(keys()[i],t);
    if(i===0)return start(t);
    if(i===1)return change(mode==='top'?'rules':mode==='rules'?'rewards':'top');
    if(i===2&&mode==='top'&&book.run.cleared>0&&book.run.cleared<7)return start(t,true);
    if(i===2){stop();return change('free')}
  }
  function status(){
    const current=playing(),points=current?run.points+take.stats.score:book.run.points;
    const round=current?level+1:Math.min(7,book.run.cleared+(mode==='result'?0:1));
    const line='Round '+round+'/7  ·  '+points+' pts  ·  '+gems(book.bank);
    const result={line};
    if(current||mode==='free'){
      result.gems=keys();result.cue=lit;
      result.tool=mode==='listen'?'Listening…':mode==='echo'?'Hear again':'Challenge';
      result.locked=mode==='listen';
    }
    if(mode==='result'){
      const unlocked=prize.prize.map(i=>name(i)).join(' + ');
      result.line=(level===6?'Final':piece.name)+'  ·  '+points+' pts  ·  '+gems(book.bank);
      result.award=unlocked?'New for your Sand Palace · '+unlocked:'+'+prize.points+' points this round';
    }
    if(mode==='top'){
      result.rows=book.top.map((r,i)=>[i+1+'.   '+r.points+' pts',r.cleared+'/7 songs',gems(r.gems)]);
    }
    if(mode==='rules'){
      result.rows=[['Perfect song','+100 pts','3 gems'],['One slip or replay','','2 gems'],['Two or more','','1 gem']];
    }
    if(mode==='rewards'){
      result.rows=[['1   Star','3   Heart','5   Leaf'],['8   Bloom','11   Kite','14   Drop'],['18   Sun','','']];
    }
    return result;
  }
  const gamePlay={
    title:'Crystal echoes',musical:true,choose,focus,tool,
    get revision(){return version},
    get readout(){return status()},
    get prompt(){return hint()},
    get choices(){
      if(playing()||mode==='free')return keys().map(name);
      const other=mode==='top'?'Scoring':mode==='rules'?'Gem prizes':'Best scores';
      const turn=mode==='top'&&book.run.cleared>0&&book.run.cleared<7;
      return [songLabel(),other,turn?'New concert':'Free play'];
    }
  };
  return {gamePlay,note,demonstrate,
    get bonus(){return celebrate},
    get keys(){return keys()},
    replay:t=>playing()?tool(t):start(t),
    cancel:()=>focus(false)
  };
}
