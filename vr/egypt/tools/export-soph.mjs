// Run by hand from the Egypt checkout. Export only the public game and its
// licenses, with a closed list for Soph & Coco's static Pages packager.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'

const root=fileURLToPath(new URL('../',import.meta.url))
const target=path.resolve(process.argv[2]||'.')
if(!fs.existsSync(path.join(target,'tools/package-pages.js'))||
   fs.readFileSync(path.join(target,'CNAME'),'utf8').trim()!=='sophandcoco.com'){
 throw Error('Pass the Soph & Coco site checkout as the first argument')
}
const tracked=new Set(execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0'))
const include=new Set(['index.html','voices/index.html','soundtrack/index.html','soundtrack/first-light/index.html',
 'style.css','clay.css','soundtrack/soundtrack.css','voices/guide.css','studio.hdr','glyph.ttf','title.woff2','ui.woff2',
 'estate/hands/LICENSE.md','estate/movement.bin','FONT-LICENSE','MESHOPT-LICENSE','THREE-LICENSE','ui-license.txt','title-license.txt'])
for(const file of tracked){
 if(/^[\w-]+\.(webp|jpg)$/.test(file)||/^met\/s?[\d-]+\.webp$/.test(file)||
    /^estate\/(?:(?:sun|pocket|hands|previews)\/)?[\w.-]+\.(webp|mp3|glb)$/.test(file)||
    /^voices\/(?:(?:sounds|portraits)\/)?[\w-]+\.(webp|mp3)$/.test(file)||
    /^soundtrack\/(gallery|garden)\.jpg$/.test(file))include.add(file)
}
function source(file){
 const name=path.join(root,file)
 if(!tracked.has(file)||!fs.lstatSync(name).isFile())throw Error('Missing public file '+file)
 return fs.readFileSync(name)
}
function addModule(file){
 if(include.has(file))return
 if(!/^(?:(?:voices|soundtrack)\/)?[\w.-]+\.js$/.test(file))throw Error('Unexpected module '+file)
 include.add(file)
 const imports=source(file).toString().matchAll(/(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)["'](\.{1,2}\/[^"'?]+\.js)(?:\?[^"']*)?["']/g)
 for(const [,dep] of imports)addModule(path.posix.join(path.posix.dirname(file),dep))
}
for(const entry of ['app.js','voices/guide.js','soundtrack/player.js'])addModule(entry)

function publicPage(file,html){
 const hashes=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),([,js])=>
  "'sha256-"+createHash('sha256').update(js).digest('base64')+"'")
 const policy="default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'; img-src 'self' data: blob:; "+
  "style-src 'self' 'unsafe-inline'; connect-src 'self' blob: data:; worker-src 'self' blob:; script-src 'self' 'wasm-unsafe-eval'"+
  (hashes.length?' '+hashes.join(' '):'')
 const address='https://sophandcoco.com/ancientegypt/'+file.replace(/index\.html$/,'')
 const meta=[
  '<meta http-equiv="Content-Security-Policy" content="'+policy+'">',
  '<meta name="referrer" content="no-referrer">',
  '<link rel="canonical" href="'+address+'">'
 ]
 if(file==='index.html')meta.push(
  '<meta name="description" content="Shape a pot at the market, sail the Nile and meet King Menkaure. Play all 11 stops free in your browser or in VR.">',
  '<meta property="og:title" content="Ancient Egypt · Sophie’s Time Machine">',
  '<meta property="og:description" content="Can you spot the crocodile swimming beside your boat? Explore all 11 stops for free on a phone, computer or VR headset.">',
  '<meta property="og:site_name" content="Soph &amp; Coco">',
  '<meta property="og:type" content="website">',
  '<meta property="og:url" content="'+address+'">',
  '<meta property="og:image" content="'+address+'share.jpg">',
  '<meta property="og:image:type" content="image/jpeg">',
  '<meta property="og:image:width" content="1664">',
  '<meta property="og:image:height" content="936">',
  '<meta property="og:image:alt" content="Sophie’s Time Machine · Ancient Egypt. Travelers pass the Great Sphinx and a sunlit pyramid.">',
  '<meta name="twitter:image" content="'+address+'share.jpg">',
  '<meta name="twitter:card" content="summary_large_image">')
 return html.replace(/<meta charset="utf-8">/i,tag=>tag+'\n'+meta.join('\n')+'\n')
}

const shipped=new Map()
for(const file of [...include].sort()){
 let data=source(file)
 if(file.endsWith('.html'))data=publicPage(file,data.toString())
 if(file==='world.js')data=data.toString().replace('../images/worlds/cretaceous-sm.webp','cretaceous-sm.webp')
 const dest=file==='estate/hands/LICENSE.md'?'estate/hands/LICENSE.txt':file
 shipped.set('ancientegypt/'+dest,data)
}
shipped.set('ancientegypt/cretaceous-sm.webp',fs.readFileSync(path.join(root,'../images/worlds/cretaceous-sm.webp')))
const names=[...shipped.keys()].sort()
const missing=[...tracked].filter(f=>f&&!include.has(f)&&!/^((tests|tools|compare)\/|.*\.(js|md)$)/.test(f))
if(missing.length)throw Error('Review unclassified files: '+missing.join(', '))
for(const f of names.filter(f=>f.endsWith('.html'))){
 if(!shipped.get(f).includes('Content-Security-Policy'))throw Error('Missing policy in '+f)
}
shipped.set('tools/ancient-egypt-files.js',[
 '// Generated with vr/egypt/tools/export-soph.mjs in amyleesterling/amysterling.',
 '// Only the tour, guides, licenses and their required assets ship.',
 "'use strict';",
 'module.exports = new Set([',
 ...names.map(f=>"  '"+f+"',"),
 ']);',''
].join('\n'))
const check=process.argv.includes('--check')
for(const [name,data] of shipped){
 const out=path.join(target,name)
 if(check){
  if(!fs.readFileSync(out).equals(Buffer.from(data)))throw Error('Out of date: '+name)
 }else{
  fs.mkdirSync(path.dirname(out),{recursive:true})
  fs.writeFileSync(out,data)
 }
}
console.log(check?'Verified':'Exported',names.length,'public files under /ancientegypt/')
