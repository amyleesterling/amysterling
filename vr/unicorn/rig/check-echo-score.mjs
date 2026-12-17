// node rig/check-echo-score.mjs
import assert from 'node:assert/strict';
import {rounds,song,performance,scorebook,trophyKey} from '../echo-score.js';
const saved=new Map(),storage=()=>({getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)});
const play=(book,errors=0)=>{
  const run=book.begin();
  const {cleared:level,id}=run;
  const {keys,notes}=song(level,id);
  assert(notes.every(i=>keys.includes(i))&&new Set(keys).size===keys.length);
  const take=performance();
  assert.equal(book.complete(id,level,take),null);
  for(let j=0;j<errors;j++)take.strike(false);
  if(errors===3){
    take.strike(true);take.replay();
    assert.deepEqual(take.stats,{notes:0,misses:4,score:0,streak:0});
  }
  for(const [i] of notes.entries())assert.equal(take.strike(true),100+20*Math.min(i,5));
  const result=book.complete(id,level,take);
  assert.equal(result.gems,Math.max(1,3-errors));
  assert.equal(book.complete(id,level,take),null);
  return result;
};
let player=scorebook(storage);
assert.equal(player.top.length,0);
assert.equal(play(player).points,460);
assert.deepEqual(player.unlocked(),[1,5]);
const earlier=player.run;
player=scorebook(storage);
assert.deepEqual(player.run,earlier);
for(let i=1;i<rounds.length;i++)play(player);
assert.equal(player.top.length,1);
assert.equal(player.run.gems,21);
assert.equal(player.bank,21);
assert.equal(player.run.perfect,7);
assert.deepEqual(player.unlocked().sort(),[0,1,2,3,4,5,6]);
const full=player.run;
let notes=0;
for(let i=0;i<7;i++){
  notes+=rounds[i][2].length;
  assert.equal(rounds[i][2].length,3+i);
  if(i>0)assert(rounds[i][3]<rounds[i-1][3]);
}
for(const mistakes of [3,0,1,0,2,3,0,1])for(const _ of rounds)play(player,mistakes);
assert.equal(player.top.length,5);
assert.equal(new Set(player.top.map(r=>r.id)).size,5);
assert.equal(player.top[0].points,full.points);
assert(player.top[4].points<full.points);
const fallback=scorebook(()=>{throw Error('storage blocked')});
play(fallback);play(fallback,1);assert.equal(fallback.bank,5);
saved.set(trophyKey,'{"run":{"evil":true}}');
const repaired=scorebook(storage);
assert.equal(repaired.bank,0);
play(repaired,2);
const readOnly=scorebook(()=>({getItem:k=>saved.get(k),setItem(){throw Error('full')}}));
play(readOnly);play(readOnly);
assert.equal(readOnly.bank,7);
console.log(notes,'notes per concert. Perfect score',full.points,'with',full.gems,'gems. Saved scores, retries and optional storage passed.');
