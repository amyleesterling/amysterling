import test from 'node:test';
import assert from 'node:assert/strict';
import {publishPost, validPost, allowedWrite, encodeBytes, decodeText, ConflictError} from '../github.js';

const path = 'blog/maker-station-at-home.html';
function fixture({changed = false, race = false, forbidden = false, interrupted = false} = {}) {
  const calls = []; let reads = 0, patches = 0, committed = false;
  const request = async (url, options = {}) => {
    calls.push({url, ...options});
    if (url === '/git/ref/heads/main') return {object:{sha:committed ? 'next-commit' : 'head-' + (++reads)}};
    if (url.startsWith('/git/commits/') && !options.method) return {tree:{sha:'base-tree'}};
    if (url.startsWith('/contents/')) return {sha:changed ? 'someone-elses-edit' : 'original-file'};
    if (url === '/git/blobs') return {sha:'photo-blob'};
    if (url === '/git/trees') return {sha:'new-tree'};
    if (url === '/git/commits') return {sha:'next-commit'};
    if (url === '/git/refs/heads/main') {
      patches++;
      if (forbidden) {const error = new Error('Not allowed');error.status=403;throw error;}
      if (race && patches === 1) {const error=new Error('Not a fast forward');error.status=422;throw error;}
      committed=true;
      if (interrupted) throw new TypeError('Network interrupted after update');
      return {};
    }
    throw new Error('Unexpected request: '+url);
  };
  return {request,calls};
}
const entries = () => [{path,mode:'100644',type:'blob',content:'A changed article'},{path:'blog/index.html',mode:'100644',type:'blob',content:'Updated title'},{path:'data/editor-posts.json',mode:'100644',type:'blob',content:'{}'}];
const options = request => ({request,path,expectedSha:'original-file',buildEntries:entries,message:'Edit blog post'});

test('publishes article, catalogue, index and photo in one commit without force', async () => {
  const f=fixture();
  const result=await publishPost({...options(f.request),uploads:[{path:'media/blog/uploads/photo-123.webp',base64:'YWJj'}]});
  assert.equal(result.sha,'next-commit');
  const tree=f.calls.find(c=>c.url==='/git/trees').body;
  assert.equal(tree.base_tree,'base-tree');assert.equal(tree.tree.length,4);
  assert.equal(tree.tree.find(e=>e.path.endsWith('.webp')).sha,'photo-blob');
  const patch=f.calls.find(c=>c.url==='/git/refs/heads/main');assert.equal(patch.body.force,false);
});
test('blocks publication when the same post was edited elsewhere', async () => {
  const f=fixture({changed:true});await assert.rejects(publishPost(options(f.request)),ConflictError);
  assert.equal(f.calls.some(c=>c.url==='/git/trees'),false);
  assert.equal(f.calls.some(c=>c.url==='/git/refs/heads/main'),false);
});
test('rebuilds against the latest tree after an unrelated branch update', async () => {
  const f=fixture({race:true});await publishPost(options(f.request));
  assert.equal(f.calls.filter(c=>c.url==='/git/refs/heads/main').length,2);
  assert.equal(f.calls.filter(c=>c.url.startsWith('/contents/')).length,2);
});
test('does not retry authorization failures', async () => {
  const f=fixture({forbidden:true});await assert.rejects(publishPost(options(f.request)),/Not allowed/);
  assert.equal(f.calls.filter(c=>c.url==='/git/refs/heads/main').length,1);
});
test('recognizes a successful update if the response was interrupted', async () => {
  const f=fixture({interrupted:true});assert.equal((await publishPost(options(f.request))).sha,'next-commit');
  assert.equal(f.calls.filter(c=>c.url==='/git/refs/heads/main').length,1);
});
test('rejects writes outside the post, indexes, and photo directory', async () => {
  const f=fixture();await assert.rejects(publishPost({...options(f.request),buildEntries:()=>[{path:'.github/workflows/run.yml',content:'bad'}]}),/only update blog content/);
  assert.equal(f.calls.some(c=>c.url==='/git/trees'),false);
  assert.equal(allowedWrite('editor/editor.js',path),false);
  assert.equal(allowedWrite('media/blog/uploads/photo.svg',path),false);
});
test('rejects traversal, root files, and the blog index as posts', () => {
  assert.equal(validPost(path),true);assert.equal(validPost('blog/2010/book%20name.html'),true);
  for(const value of ['blog/../index.html','blog/index.html','assets/site.css','../blog/post.html'])assert.equal(validPost(value),false,value);
});
test('round-trips non-ASCII writing through GitHub base64 content', () => {
  const text='Sophia’s dress! ☀️ 日本語';assert.equal(decodeText(encodeBytes(new TextEncoder().encode(text))),text);
});
