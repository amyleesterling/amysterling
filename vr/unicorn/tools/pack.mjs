// Run from the unicorn directory with esbuild 0.25.12 on PATH.
// npm exec --yes --package=esbuild@0.25.12 -- node tools/pack.mjs
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const compiler=process.env.ESBUILD||'esbuild',filename='cloudberry.min.js';
const version=execFileSync(compiler,['--version'],{encoding:'utf8'}).trim();
assert.equal(version,'0.25.12','Use the pinned compiler for a reproducible release');
// Keep the shared Three.js module, loader and VR entry external. The body's
// URLs still refer to assets under the current page, never to the build host.
const js=execFileSync(compiler,[
  'meadow.js','--format=esm','--target=es2020','--minify','--bundle','--legal-comments=eof',
  '--external:three','--external:../cretaceous/assets/three.module.js',
  '--external:../cretaceous/assets/GLTFLoader.js','--external:../enter.js',
  '--banner:js=// Generated from meadow.js and its imports by tools/pack.mjs. Edit the source modules.'
],{encoding:'utf8',maxBuffer:8*1024*1024});
assert(!js.includes(process.cwd()),'Unexpected absolute path in output');
const files=new Set([...js.matchAll(/\bfrom"([^"]+)"/g)].map(m=>m[1]));
assert(files.has('three')&&files.has('../cretaceous/assets/GLTFLoader.js')&&files.has('../enter.js'));
for(const f of files)assert(['three','../cretaceous/assets/GLTFLoader.js','../cretaceous/assets/three.module.js','../enter.js'].includes(f),'Unexpected dependency '+f);
const hash=createHash('sha256').update(js).digest('hex').slice(0,14);
const html=readFileSync('index.html','utf8');
const next=html.replace(/const bundle='\.\/cloudberry\.min\.js\?v=[\w.-]+';/,"const bundle='./"+filename+"?v="+hash+"';");
assert(next.includes(filename+'?v='+hash),'Missing bundle entry in index.html');
if(process.argv.includes('--check')){
  assert(js===readFileSync(filename,'utf8')&&html===next,'Rebuild the public copy with tools/pack.mjs');
}else{
  writeFileSync(filename,js);
  writeFileSync('index.html',next);
}
console.log(filename,hash,Buffer.byteLength(js),'bytes,',gzipSync(js).length,'bytes gzipped');
