// Optional one-file export. The website serves the original ES modules.
// From vr/trex with esbuild 0.25 installed, run node pack.mjs /tmp/T-rex-family.html
import {build} from 'esbuild';
import {existsSync,readFileSync,readdirSync,writeFileSync,statSync} from 'node:fs';
import {resolve,dirname,extname,sep} from 'node:path';

const out=process.argv[2];
if(!out||!out.endsWith('.html')||resolve(out).startsWith(resolve('../..')+sep))throw Error('Choose an output HTML file outside the website');
const read=f=>readFileSync(f,'utf8'),b64=f=>readFileSync(f).toString('base64');
const sourceDir=existsSync('../../_dino-pass/players/trex/main.js')?'../../_dino-pass/players/trex':'.';
const mime=file=>({'.glb':'model/gltf-binary','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp'})[extname(file)];
const data=f=>'data:'+mime(f)+';base64,'+b64(f);
const art=['buttress','cycad','dead_tree_trunk','magnolia','rock_moss_set_01'];
const members=['amber','cinnamon','cobalt','honey','pepper'];
const coast=['coast_Diffuse','coast_nor_gl'];
// All variations of the family voices, steps and the three habitat loops.
const calls=readdirSync('../nursery/assets/safari')
 .filter(name=>/^(?:(?:Amber|Cobalt|Cinnamon|Pepper|Honey|Baby-step|Giant-step)-[\w-]+|Breeze|Stream|Insects)\.wav$/.test(name))
 .map(name=>'safari/'+name);
const files=[
 '../cretaceous/assets/bark_brown_02.jpg','../cretaceous/assets/sunrise.png','../cretaceous/assets/fern.glb',
 ...[
  'brand/touch.png','brand/march.webp','cobalt-call.mp3','names/03.mp3','music/dino-5.mp3','music/sunbreak.mp3',...calls,
  ...['amber','cinnamon','croon','greet','honey','pepper'].map(k=>'calls/'+k+'.mp3'),
  ...['coast_land_rocks_02','coastal_cliff_01','coastal_cliff_02','sand_rocks_small_01','tricranium','rookery','darner',...art,
    ...members.map(k=>'rigs/'+k),...[...art,...members,'field_fern'].map(k=>'mobile/'+k)].map(k=>k+'.glb'),
  ...['dawn','lining','papillae','oral-colour','oral-relief','mossy-rock','mossy-rock-normal','leafy-grass','crowns','riverside',
    'mud_forest','river_small_rocks','needles','forest_ground_04_diff','forest_ground_04_nor_gl',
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
   b.onResolve({filter:/^\.\/main\.js$/},()=>({path:resolve(sourceDir,'main.js')}));
   b.onLoad({filter:/\/main\.js$/},({path})=>({contents:read(path),resolveDir:process.cwd()}));
   // Versioned imports are identical within this snapshot.
   b.onResolve({filter:/\.js\?/},args=>({path:resolve(args.resolveDir,args.path.split('?')[0])}));
   b.onLoad({filter:/\/(animal-audio|safari-bank|name-guide|score-player|fieldguide|cockpit|headset|links|moments)\.js$/},({path})=>{
     const source=read(path)
       .replace('new URL(file,import.meta.url)','DefaultLoadingManager.resolveURL(file)')
       .replace("new URL('./assets/'+path,import.meta.url)","DefaultLoadingManager.resolveURL('assets/'+path)")
       .replace("new URL('./assets/brand/march.webp',import.meta.url)","DefaultLoadingManager.resolveURL('assets/brand/march.webp')")
       .replace('fetch(key)','fetch(DefaultLoadingManager.resolveURL(key))')
       .replace('player.src=track.url','player.src=DefaultLoadingManager.resolveURL(track.url)')
       .replace("pterosaur.src='assets/brand/quetzal-scan.webp'","pterosaur.src='"+data('../nursery/assets/brand/quetzal-scan.webp')+"'")
       .replaceAll("atlas.src='assets/profiles.webp?v=ruler1'","atlas.src='"+data('../nursery/assets/profiles.webp')+"'")
       .replace(":'guide.html'+href(id)",":'"+online+"nursery/guide.html'+href(id)")
       .replace('Full illustrated guide','Full illustrated guide (online)')
       .replace('const link=new URL(location.href);',"const link=new URL('"+online+"trex/');")
       .replace("history.replaceState(","if(location.protocol!=='file:')history.replaceState(");
     const imports=source.includes('DefaultLoadingManager.resolveURL(')?"import {DefaultLoadingManager} from 'three';\n":'';
     return {contents:imports+source};
   });
 }}]
});
const js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const css=['../nursery/ride.css','family.css'].map(f=>read(f).replace(/url\(([^?)]+)(?:\?[^)]*)?\)/g,(_,p)=>'url('+data(resolve(dirname(f),p))+')')).join('\n');
const licenses=['../cretaceous/assets/THREE-LICENSE.txt','../nursery/assets/brand/fraunces-OFL.txt','../nursery/assets/brand/dmsans-OFL.txt'].map(read).join('\n\n');
const html=read(resolve(sourceDir,'index.html'))
 .replace(/<!-- The shared scene[\s\S]*?<\/script>/,()=>'<link rel="icon" href="'+data('../nursery/assets/rex.svg')+'"><style>'+css+'</style>')
 .replaceAll('href="guide.html?', 'href="'+online+'nursery/guide.html?')
 .replace('href="./?stop=tyrannosaurus-rex"','href="'+online+'nursery/?stop=tyrannosaurus-rex"')
 .replace('Explore the whole safari ↗','Explore the whole safari online ↗')
 .replace('href="../cretaceous/assets/THREE-LICENSE.txt"','download="Licenses.txt" href="'+dataText(licenses)+'"')
 .replace('Open the T. rex family directly','Open the T. rex family online')
 .replace(/<script type="module"[^>]+><\/script>/,()=>assets+'\n<script type="module">'+js+'</script>');
function dataText(text){return 'data:text/plain;charset=utf-8;base64,'+Buffer.from(text).toString('base64')}
if(html.includes('<base ')||!html.includes('data-asset="assets/safari/Cobalt-bellow.wav"')||html.includes('src="../trex/main.js'))
 throw Error('Page markup changed. Check the standalone export.');
writeFileSync(out,html);
console.log(files.length,'media files embedded.',Math.round(statSync(out).size/1024/1024),'MiB');
