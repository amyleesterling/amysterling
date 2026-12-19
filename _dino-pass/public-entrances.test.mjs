import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const get = path => readFile(new URL('../vr/' + path, import.meta.url), 'utf8');

test('The main safari and the T. rex visit both open their complete players',async()=>{
  for(const [name,script,src] of [['nursery','ride.js','ride.js'],['trex','main.js','../trex/main.js']]){
    const page=await get(name+'/index.html');
    assert.ok(page.includes('src="'+src+'?'));
    assert.doesNotMatch(page,/zoo-entry\.js|data-free-clearing|href="\/pass|soph-coco-dino-safari/);
    const player=await get(name+'/'+script);
    assert.match(player,/import /);
    assert.doesNotMatch(player,/web pass|\/pass\/start/i);
  }
});

test('The Quest manifest still launches the main player in scope',async()=>{
  const manifest=JSON.parse(await get('nursery/manifest.webmanifest'));
  assert.equal(manifest.start_url,'./?source=quest');
  assert.match(await get('nursery/ride.js'), /launchInstalled/);
});

test('Old first-stop bookmarks keep their query and hash in the full tour',async()=>{
  const page=await get('nursery/first-stop.html');
  const url=new URL('https://amysterling.org/vr/nursery/first-stop.html?source=quest&stop=triceratops#view');
  let target;
  runInNewContext(page.match(/<script>([\s\S]*?)<\/script>/)[1],{location:{search:url.search,hash:url.hash,replace:s=>target=new URL(s,url)}});
  assert.equal(target.href,'https://amysterling.org/vr/nursery/?source=quest&stop=triceratops#view');
});

test('Cached entry shells route to the correct game without an extra stop', async()=>{
  const script=await get('zoo-entry.js');
  for(const entry of ['trex','nursery','clearing']){
    let target;
    runInNewContext(script,{URL, document:{currentScript:{dataset:{entry}}},location:{search:'?stop=triceratops',hash:'',replace:s=>target=s}});
    assert.equal(target,'https://soph-coco-dino-safari.vercel.app/vr/'+(entry==='trex'?'trex':'nursery')+'/?stop=triceratops');
  }
});
