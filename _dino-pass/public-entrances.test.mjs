import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const get = path => readFile(new URL('../vr/' + path, import.meta.url), 'utf8');
const script = await get('zoo-entry.js');
const host = 'https://soph-coco-dino-safari.vercel.app/vr/';
function open(page, search, embed=false) {
  const url = new URL('https://amysterling.org/vr/' +
    (page==='trex' ? 'trex/' : 'nursery/') + (page==='clearing'?'first-stop.html':'') + search);
  const self={}, link={}, classes=[];
  let actual;
  runInNewContext(script, {
    self, top:embed?{}:self, URL, URLSearchParams,
    location:{href:url.href, search:url.search, replace(to){actual=to}},
    document:{currentScript:{dataset:{entry:page}}, getElementById(){return link},
      body:{classList:{add(value){classes.push(value)}}}}
  });
  return {actual,link,classes};
}

test('original URLs, including old version and preview flags, use the pass host',()=>{
  for(const q of ['?stop=triceratops&v=ruler1','?stop=triceratops&source=quest',
    '?preview=1&stop=triceratops&return=https://example.org&token=bad',
    '?stop=1&stop=3','?stop=ornithomimus&view=side&view=beach']){
    assert.equal(open('nursery',q).actual,host+'nursery/?stop=triceratops');
  }
  for(const suffix of ['','?view=walk','?view=beach']){
    assert.equal(open('trex',suffix).actual,host+'trex/'+suffix);
  }
  for(const q of ['?stop=3','?stop=4&view=beach','?view=finale&scene=flight',
    '?view=submarine','?stop=tyrannosaurus-rex&view=walk','?stop=ankylosaurus']){
    assert.equal(open('nursery',q).actual,host+'nursery/'+q);
  }
  assert.equal(open('nursery','').actual,host+'nursery/');
  assert.equal(open('nursery','?stop=2&view=baby').actual,host+'nursery/?stop=2&view=baby');
});

test('gallery and installed visitors can use only the local free clearing',()=>{
  const visit = 'https://amysterling.org/vr/nursery/';
  assert.equal(open('nursery','?source=quest').actual,visit+'first-stop.html?source=quest');
  assert.equal(open('nursery','?stop=1&preview=1',true).actual,visit+'first-stop.html?stop=1&preview=1');
  assert.equal(open('clearing','?stop=ornithomimus').actual,undefined);
  assert.equal(open('clearing','?stop=triceratops&v=ruler1').actual,visit+'?stop=triceratops');
  const poster=open('nursery','?stop=4&view=beach&preview=1',true);
  assert.equal(poster.actual,undefined);
  assert.equal(poster.link.href,host+'nursery/?stop=4&view=beach');
  assert.deepEqual(poster.classes,['beach']);
  assert.equal(open('trex','',true).link.href,host+'trex/');
});

test('Pages cannot serve either complete player',async()=>{
  for(const file of ['nursery/ride.js','trex/main.js']) {
    await assert.rejects(get(file),{code:'ENOENT'});
  }
  for(const area of ['nursery','trex']){
    const entry=await get(area+'/index.html');
    assert.match(entry,/target="_top"/);
    assert.ok(entry.includes('data-entry="'+area+'"'));
    assert.doesNotMatch(entry,/id="world"|main\.js|ride\.js|buy\.stripe/);
  }
  const first=await get('nursery/first-stop.html');
  assert.match(first,/const first=5,second=1/);
  assert.match(first,/const nextStop='\.\/'\+href\(2\)/);
  assert.match(first,/data-free-clearing/);
  assert.doesNotMatch(first,/id="world"|main\.js|ride\.js|buy\.stripe/);
});
