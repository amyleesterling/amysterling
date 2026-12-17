// This optional tool handles only the eight background songs. The public
// list identifies audio samples, without publishing any local paths or IDs.
const recordings={
  '9dfc014b946c1c00bcadb0566d5af761f378fdce48dc0ed84924734f6535af24':'Weightless Descent',
  '0ba144c90a781e91e466384ea96e7ca9a80d117c28033e66ed01122045da7aaf':'Deep Currents',
  '3c2c0f2cf8a0319d7ae7feeb2727e6d52d92b4fa7de7736372e5f8823d81005f':'Celestial Stillness',
  '4156889d2023d92010ed6d0f73f1f3349fd93b81c89de7bed0d8bac7bea53890':'Weightless Drift',
  'b14febd06b5d3bcda561b29a618e9ad53eab01e40cafd8f34ab79acf9f1eec06':'Glassy Haze',
  '2dac478bc767fbf8ad90171065fe7fcc2bf41673ff2d4de716310060142b3221':'Aurora over Winter',
  'cd4736b717d6bd585ba88c57154ec28b21e1f1a3e1659c5ff3bf364b1c6ec9eb':'Gentle Uplift',
  '9bb8d062b7d3e9beb4b0340b1b236c04215aa6e9253b1faf335bf59505e3f1c6':'Welcome to the Realm',
  '64d882912e9c344f519ff194c2cf4419c86094768555337772233fbb9f70a41e':'Unicorn Meadow'
};

const titles=[
  ['Aquatic Wonder','Deep Currents','lagoon','Pearl Lagoon'],
  ['Weightless Drift SPACE','Weightless Drift','lagoon','Pearl Lagoon & sky'],
  ['Gentle Unicorn','Gentle Uplift','meadow','Meadow & garden'],
  ['Unicorn Meadow','Unicorn Meadow','meadow','Meadow & garden'],
  ['Welcome to the Realm','Welcome to the Realm','meadow','Meadow & garden'],
  ['aurora night unicorn v1','Glassy Haze','frost','Aurora Fjord'],
  ['Aurora over Winter','Aurora over Winter','frost','Aurora Fjord'],
  ['Celestial Stillness','Celestial Stillness','grotto','Starlight Grotto & sky']
];
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\W_]+/g,'');
export const roles=titles.map(([title,publicName,realm,place])=>({
  title,publicName,realm,place,key:publicName.toLowerCase().replaceAll(' ','-')
}));
function find(name){
  const key=norm(name);
  return roles.find(item=>key===norm(item.title)||key===norm(item.publicName)||
    key==='auroranightunicorn'&&item.realm==='frost');
}
export function identify(file,folder=''){
  if(!/\.wave?$/i.test(file.name))return;
  let name=file.name.replace(/\.wave?$/i,'').replace(/\s*\(\d+\)$/,'').trim();
  if(!name)name=folder||file.webkitRelativePath?.split('/').at(-2)||'';
  return find(name);
}

// Ask for read access once. Inspect file names first. Only open matching
// songs, including the case of a folder with the song title and ".wav" within.
export async function fromFolder(handle){
  const found=[];
  async function collect(dir,nested){
    for await(const item of dir.values()){
      if(item.kind==='file'){
        const role=identify(item,dir.name);
        if(role)found.push({role,file:await item.getFile()});
      }else if(!nested&&item.kind==='directory'&&find(item.name))await collect(item,true);
    }
  }
  await collect(handle,false);
  return found;
}

export async function identifyAudio(file){
  const bad='Choose a complete PCM WAV';
  if(!file.size||file.size>128*1024*1024)throw Error('Choose a WAV under 128 MB');
  // Hash the PCM itself. Ignoring the header means a renamed or retagged
  // file still matches. Process one track at a time, then release the buffer.
  const data=await file.arrayBuffer(),v=new DataView(data);
  const get=i=>v.getUint32(i,true);
  const tag=i=>String.fromCharCode(...new Uint8Array(data,i,4));
  if(data.byteLength<44||tag(0)!=='RIFF'||tag(8)!=='WAVE')throw Error(bad);
  let rate=0,block=0,start=0,size=0;
  for(let i=12;i+8<=data.byteLength;){
    const n=get(i+4),k=i+8;
    if(n+k>data.byteLength)throw Error(bad);
    if(tag(i)==='fmt '&&n>=16){
      const format=v.getUint16(k,true);
      rate=get(k+8);block=v.getUint16(k+12,true);
      if(![1,3,65534].includes(format)||block*get(k+4)!==rate)throw Error(bad);
    }else if(tag(i)==='data'){start=k;size=n}
    i=k+n+(n&1);
  }
  if(!block||!start||!size||!rate||size%block)throw Error(bad);
  const duration=size/rate;
  if(!globalThis.crypto?.subtle)return {duration,match:null};
  const digest=await crypto.subtle.digest('SHA-256',new Uint8Array(data,start,size));
  const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
  return {duration,match:recordings[hash]||null};
}

// The report deliberately omits file names, paths and unrelated metadata.
export function report(rows){
  return ['Cloudberry Vale · Local WAV matches',...rows.filter(x=>x.file).map(({role,audio})=>{
    if(!audio)return role.title+' — could not read this file';
    const title=audio.match||'Unidentified WAV';
    const how=audio.match?(audio.match===role.publicName?'same audio':'different take'):'name only';
    return role.title+' → '+title+' ('+audio.duration.toFixed(2)+' s, '+how+')';
  })].join('\n');
}
