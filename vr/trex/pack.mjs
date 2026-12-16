// Optional one-file export. The website serves the original ES modules.
// From vr/trex with esbuild 0.25 installed, run node pack.mjs /tmp/T-rex-family.html
import {build} from 'esbuild';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {resolve,dirname,extname,sep} from 'node:path';

const out=process.argv[2];
if(!out||!out.endsWith('.html')||resolve(out).startsWith(resolve('../..')+sep))throw Error('Choose an output HTML file outside the website');
const read=f=>readFileSync(f,'utf8'),b64=f=>readFileSync(f).toString('base64');
const mime=file=>({'.glb':'model/gltf-binary','.mp3':'audio/mpeg','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp'})[extname(file)];
const data=f=>'data:'+mime(f)+';base64,'+b64(f);
const art=['buttress','cycad','dead_tree_trunk','magnolia','rock_moss_set_01'];
const members=['amber','cinnamon','cobalt','honey','pepper'];
const coast=['coast_Diffuse','coast_nor_gl'];
const files=[
 '../cretaceous/assets/bark_brown_02.jpg','../cretaceous/assets/sunrise.png','../cretaceous/assets/fern.glb',
 ...[
  'brand/touch.png','cobalt-call.mp3',
  ...['amber','cinnamon','croon','greet','honey','pepper'].map(k=>'calls/'+k+'.mp3'),
  ...['coast_land_rocks_02','coastal_cliff_01','coastal_cliff_02','sand_rocks_small_01','rookery','darner',...art,
    ...members.map(k=>'rigs/'+k),...[...art,...members,'field_fern'].map(k=>'mobile/'+k)].map(k=>k+'.glb'),
  ...['dawn','lining','papillae','mud_forest','river_small_rocks','needles','forest_ground_04_diff','forest_ground_04_nor_gl',
    'brown_mud_leaves_01_diff','brown_mud_leaves_01_nor_gl',...coast,...coast.map(k=>'mobile/'+k)].map(k=>k+'.webp')
 ].map(f=>'assets/'+f)
];
// Each GLB is decoded only when that device or view actually requests it.
const assets=files.map(key=>{
 const path='../nursery/'+key;
 return '<script type="'+mime(path)+'" data-asset="'+key+'">'+b64(path)+'</script>';
}).join('\n');
const online='https://amysterling.org/vr/';
const entry=[
 "import {DefaultLoadingManager} from 'three';",
 "const all=new Map([...document.querySelectorAll('script[data-asset]')].map(el=>[el.dataset.asset,el]));",
 "function resource(url){",
 " if(url.startsWith('blob:')||url.startsWith('data:'))return url;",
 " const key=url.split('?')[0],el=all.get(key);",
 " if(!el)throw Error('Missing local asset '+key);",
 " if(typeof el==='string')return el;",
 " const bin=atob(el.textContent),bytes=new Uint8Array(bin.length);",
 " for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);",
 " const local=URL.createObjectURL(new Blob([bytes],{type:el.type}));",
 " el.remove();all.set(key,local);return local;",
 "}",
 "DefaultLoadingManager.setURLModifier(resource);",
 "await import('./main.js');"
].join('\n');
const result=await build({
 stdin:{contents:entry,resolveDir:process.cwd()},format:'esm',target:'es2022',bundle:true,
 write:false,minify:true,keepNames:true,alias:{three:resolve('../cretaceous/assets/three.module.js')},
 plugins:[{name:'local-media',setup(b){
   // Versioned imports are identical within this snapshot.
   b.onResolve({filter:/\.js\?/},args=>({path:resolve(args.resolveDir,args.path.split('?')[0])}));
   b.onLoad({filter:/\/(animal-audio|fieldguide|cockpit|headset|links|moments)\.js$/},({path})=>{
     const source=read(path)
       .replace('new URL(file,import.meta.url)','DefaultLoadingManager.resolveURL(file)')
       .replace("pterosaur.src='assets/brand/quetzal-scan.webp'","pterosaur.src='"+data('../nursery/assets/brand/quetzal-scan.webp')+"'")
       .replace("atlas.src='assets/profiles.webp?v=ruler1'","atlas.src='"+data('../nursery/assets/profiles.webp')+"'")
       .replace(":'guide.html'+href(id)",":'"+online+"nursery/guide.html'+href(id)")
       .replace('Full illustrated guide','Full illustrated guide (online)')
       .replace('const link=new URL(location.href);',"const link=new URL('"+online+"trex/');")
       .replace("history.replaceState(","if(location.protocol!=='file:')history.replaceState(");
     const imports=path.endsWith('/animal-audio.js')?"import {DefaultLoadingManager} from 'three';\n":'';
     return {contents:imports+source};
   });
 }}]
});
const js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const css=['../nursery/ride.css','family.css'].map(f=>read(f).replace(/url\(([^?)]+)(?:\?[^)]*)?\)/g,(_,p)=>'url('+data(resolve(dirname(f),p))+')')).join('\n');
const licenses=['../cretaceous/assets/THREE-LICENSE.txt','../nursery/assets/brand/fraunces-OFL.txt','../nursery/assets/brand/dmsans-OFL.txt'].map(read).join('\n\n');
const html=read('index.html')
 .replace(/<!-- The shared scene[\s\S]*?<\/script>/,()=>'<link rel="icon" href="'+data('../nursery/assets/rex.svg')+'"><style>'+css+'</style>')
 .replaceAll('href="guide.html?', 'href="'+online+'nursery/guide.html?')
 .replace('href="../cretaceous/assets/THREE-LICENSE.txt"','download="Licenses.txt" href="'+dataText(licenses)+'"')
 .replace('Open the T. rex family directly','Open the T. rex family online')
 .replace(/<script type="module"[^>]+><\/script>/,()=>assets+'\n<script type="module">'+js+'</script>');
function dataText(text){return 'data:text/plain;charset=utf-8;base64,'+Buffer.from(text).toString('base64')}
if(html.includes('<base ')||!html.includes('data-asset="assets/cobalt-call.mp3"')||html.includes('src="../trex/main.js'))
 throw Error('Page markup changed. Check the standalone export.');
writeFileSync(out,html);
console.log(files.length,'media files embedded.',Math.round(statSync(out).size/1024/1024),'MiB');
