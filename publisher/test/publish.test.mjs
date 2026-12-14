import test from 'node:test';
import assert from 'node:assert/strict';
import {owner,photo,validPost,buildPublication,publish,sha,Problem} from '../lib/core.js';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../../blog/maker-station-at-home.html',import.meta.url),'utf8');
const index=await readFile(new URL('../../blog/index.html',import.meta.url),'utf8');
const catalogue=await readFile(new URL('../../data/editor-posts.json',import.meta.url),'utf8');
const data={path:'blog/maker-station-at-home.html',expectedSha:sha(source),html:source,title:'A maker station ☀',date:'2026-12-13',description:'Making things with Sophia',version:'a83a1bab-c459-4d65-8c07-9f73ca8e3bd1',uploads:[]};
test('owner verification denies other accounts, false verification, wrong audience, expiry',()=>{
 const p={aud:'client',iss:'https://accounts.google.com',sub:'owner',email:'amy@example.com',email_verified:true,exp:Math.floor(Date.now()/1000)+3600};
 assert.equal(owner(p,'client','amy@example.com').sub,'owner');
 for(const patch of [{email:'other@example.com'},{email_verified:false},{aud:'other'},{exp:0},{sub:''},{iss:'attacker'}]) assert.throws(()=>owner({...p,...patch},'client','amy@example.com'),e=>e.status===403);
});
test('only existing blog paths and real image bytes are accepted',()=>{
 for(const path of ['../a.html','blog/../a.html','blog/index.html','editor/index.html','.github/workflows/a.yml']) assert.equal(validPost(path),false);
 assert.equal(validPost(data.path),true);
 assert.throws(()=>photo({path:'media/blog/uploads/a83a1bab-c459-4d65-8c07-9f73ca8e3bd1.png',base64:Buffer.from('not an image').toString('base64')}));
 assert.equal(photo({path:'media/blog/uploads/a83a1bab-c459-4d65-8c07-9f73ca8e3bd1.png',base64:Buffer.from([137,80,78,71,13,10,26,10]).toString('base64')}).length,8);
});
test('server preserves page chrome and widget, updates metadata and derived indexes',()=>{
 const output=buildPublication(source,index,catalogue,{...data,html:source.replace('<title>','<title>tampered ').replace('<p>About a year ago','<p>Last winter')});
 assert.match(output.html,/<p>Last winter/); assert.match(output.html,/<title>A maker station ☀ · Amy Sterling<\/title>/); assert.match(output.html,/https:\/\/sophandcoco.com\/maker.html/);
 assert.match(output.html,/amy-editor-version/); assert.match(output.entries[2].content,/A maker station ☀/); assert.equal(output.fileSha,sha(output.html));
 assert.deepEqual(output.entries.map(e=>e.path),[data.path,'blog/index.html','data/editor-posts.json']);
 assert.throws(()=>buildPublication(source,index,catalogue,{...data,html:source.replace('</article>','<script>alert(1)</script></article>')}),e=>e.status===400);
});
function fake({conflict=false,race=false,lost=false}={}) {
 let patchCount=0; const writes=[]; let live=source;
 const file=content=>({sha:sha(content),content:Buffer.from(content).toString('base64')});
 return {writes,get patchCount(){return patchCount},request:async(path,options={})=>{
  if(options.method){writes.push({path,...options}); if(path==='/git/trees')return {sha:'tree'}; if(path==='/git/commits'){live=options._ignore || writes.findLast(w=>w.path==='/git/trees').body.tree[0].content;return {sha:'next'};} if(path==='/git/refs/heads/main'){patchCount++; if(race && patchCount===1)throw new Problem(422,'race'); if(lost)throw new Error('network lost'); return {};}}
  if(path==='/git/ref/heads/main') return {object:{sha:'head'+patchCount}};
  if(path.startsWith('/git/commits/'))return {tree:{sha:'base'+patchCount}};
  if(path.startsWith('/contents/data/'))return file(catalogue);
  if(path.startsWith('/contents/blog/index.html'))return file(index);
  if(path.includes('ref=main'))return file(live);
  return {...file(source),...(conflict?{sha:'changed'}:{})};
 }};
}
test('one atomic commit uses latest tree and never forces main',async()=>{
 const f=fake();const result=await publish({request:f.request,data});assert.equal(result.sha,'next');assert.equal(f.patchCount,1);assert.equal(f.writes.find(w=>w.path==='/git/refs/heads/main').body.force,false);
});
test('stale draft blocked before mutation',async()=>{
 const f=fake({conflict:true});await assert.rejects(()=>publish({request:f.request,data}),e=>e.status===409);assert.equal(f.writes.length,0);
});
test('unrelated branch race retries against new tree',async()=>{
 const f=fake({race:true});await publish({request:f.request,data});assert.equal(f.patchCount,2);assert.equal(f.writes.filter(w=>w.path==='/git/trees')[1].body.base_tree,'base1');
});
test('lost final response recognizes successful publication',async()=>{
 const f=fake({lost:true});const result=await publish({request:f.request,data});assert.equal(result.sha,'next');assert.equal(f.patchCount,1);
});
