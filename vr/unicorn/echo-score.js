// Crystal Echoes is untimed. Bank a performance once per completed
// round, always replacing that run's previous entry on the local board.
export const rounds=[
  ['Lullaby',       [1,3,5],         [1,3,5],                  .862],
  ['Little march',  [1,2,3,5],       [3,1,2,5],                .807],
  ['Star waltz',    [1,2,3,4,5],     [5,4,1,2,3],              .762],
  ['River dance',   [0,1,2,3,4,5],   [0,3,1,4,5,2],            .714],
  ['Silver bells',  [0,1,2,3,4,5,6], [5,4,6,3,2,0,1],          .671],
  ['Firefly reel',  [0,1,2,3,4,5,6], [1,3,5,2,4,6,3,0],        .62],
  ['Crown of stars',[0,1,2,3,4,5,6], [6,5,3,0,2,4,1,3,5],      .571]
];
export const jewelPrizes=[[1,1],[3,5],[5,3],[8,6],[11,4],[14,0],[18,2]];
export const trophyKey='vale.echoes.1';
const natural=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999;
const valid=r=>r&&natural(r.id)&&natural(r.cleared)&&r.cleared<=rounds.length&&
  natural(r.points)&&natural(r.gems)&&natural(r.perfect);
const empty=id=>({id,cleared:0,points:0,gems:0,perfect:0});
const better=(a,b)=>b.points-a.points||b.perfect-a.perfect||b.cleared-a.cleared||b.id-a.id;

export function song(level,id){
  const [name,keys,base,interval]=rounds[level];
  // A different arrangement after the opening concert. Preserve the
  // phrase and the playable set of pitches, even on the last round.
  const turns=level===0?0:(id-1)%keys.length;
  const notes=base.map(k=>keys[(keys.indexOf(k)+turns)%keys.length]);
  return {name,keys,notes,interval};
}
export function performance(){
  let streak=0,misses=0,notes=0,score=0;
  return {
    strike(good){
      if(!good){misses++;streak=0;return 0}
      const points=100+20*Math.min(5,streak++);
      score+=points;notes++;
      return points;
    },
    replay(){
      // Listening a second time returns the phrase to the start. A note
      // cannot be counted twice, even after many replays.
      score=streak=notes=0;misses++;
    },
    get stats(){return {streak,misses,notes,score}},
    award(){
      return {points:score+(misses?0:100),gems:Math.max(1,3-misses),perfect:Number(!misses)};
    }
  };
}

export function scorebook(storage=()=>localStorage){
  let data={run:empty(1),bank:0,top:[]};
  let memoryOnly=false;
  function load(){
    if(memoryOnly)return data;
    try{
      const raw=JSON.parse(storage().getItem(trophyKey));
      if(valid(raw?.run)&&natural(raw.bank)&&Array.isArray(raw.top)){
        data={run:raw.run,bank:raw.bank,top:raw.top.filter(valid).sort(better).slice(0,5)};
      }
    }catch{/* Storage is optional. */}
    return data;
  }
  load();
  function save(){
    try{storage().setItem(trophyKey,JSON.stringify(data))}
    catch{memoryOnly=true}
  }
  function begin(newPlayer=false){
    load();
    if(data.run.cleared===rounds.length||newPlayer&&data.run.cleared){
      data.run=empty(data.run.id+1);
      save();
    }
    return data.run;
  }
  function complete(id,level,take){
    load();
    const {run}=data;
    if(run.id!==id||run.cleared!==level||level>=rounds.length||
       take.stats.notes!==rounds[level][2].length)return null;
    const award=take.award();
    const updated={id,cleared:level+1,points:run.points+award.points,
      gems:run.gems+award.gems,perfect:run.perfect+award.perfect};
    data.run=updated;
    const prize=jewelPrizes.filter(([n])=>n>data.bank&&n<=data.bank+award.gems).map(([,i])=>i);
    data.bank+=award.gems;
    data.top=data.top.filter(r=>r.id!==id).concat(updated).sort(better).slice(0,5);
    save();
    return {...award,prize};
  }
  return {
    begin,complete,load,
    get run(){return data.run},
    get top(){return data.top},
    get bank(){return data.bank},
    unlocked(){return jewelPrizes.filter(([n])=>data.bank>=n).map(([,i])=>i)}
  };
}

// The palace and grotto share this even when storage is unavailable.
export const trophies=scorebook();
if(typeof window!=='undefined')window.addEventListener('storage',e=>{
  if(e.key===trophyKey)trophies.load();
});
