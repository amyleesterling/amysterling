import {rainbowLoom,stones} from './rainbow-loom.js?v=prism37';

export function prismControls({scene,sound,head,reduced,changed,finish}){
  const sky=rainbowLoom(scene,sound,reduced);
  const pad=document.querySelector('#prism'),text=pad.querySelector('output');
  const tools=pad.querySelector('.jewels');
  const launch=pad.querySelector('[data-prism=send]');
  let drawing=null,site='',gesture='',status='';
  const names=stones.map(({name,bands},i)=>{
    const gem=document.createElement('button');
    gem.type='button';gem.title=name+' ('+(i+1)+')';
    gem.setAttribute('aria-label',name+' colors');
    gem.style.setProperty('--gem','linear-gradient(144deg,'+bands.join(',')+')');
    gem.addEventListener('click',()=>sky.tool(i));tools.append(gem);
    return gem;
  });
  const sendLabel=()=>site==='clouds'?(sky.count?'Call the Pegasi':'Watch the show'):'Send to sky';
  function sync(){
    status=sky.seed?'Tap a second spot to join the two jewels.':
      sky.count?stones[sky.color].name+' · '+sky.count+(sky.count===1?' ribbon':' ribbons')+' in the sky':
        'Draw in the sky, or tap two spots to make an arch.';
    text.textContent=status;
    for(const [i,b] of names.entries())b.setAttribute('aria-pressed',String(i===sky.color));
    launch.textContent=sendLabel();
    launch.disabled=site!=='clouds'&&!sky.count;
    pad.querySelector('[data-prism=undo]').disabled=!sky.count&&!sky.seed;
    changed();
  }
  function open(id){
    if(sky.active)return;
    sound.unlock();drawing=null;site=id;
    document.body.classList.add('weaving');
    pad.hidden=false;
    sky.open(id,head(),sync);
  }
  function stop(action='exit'){
    if(!sky.active)return;
    if(action==='send'&&!sky.count&&site!=='clouds')return;
    drawing=null;
    pad.hidden=true;document.body.classList.remove('weaving');
    sky.close(action!=='exit');
    changed();
    document.body.classList.toggle('painted-sky',!!(action!=='exit'&&sky.count));
    if(action==='send')finish(site);
  }
  function choose(k){
    if(['exit','send','keep'].includes(k))stop(k);
    else sky.tool(k);
  }
  for(const el of pad.querySelectorAll('[data-prism]')){
    el.addEventListener('click',()=>choose(el.dataset.prism));
  }
  function sign(){
    const action=(name,key,mode='',size=35)=>[name,()=>choose(key),mode,size];
    return [
      [.177,['Paint the sky',null,'heading',43],action('Close','exit')],
      [.213,[sky.seed?'Point and tap for the second jewel.':sky.count?status:'Hold the trigger or pinch. Trace a rainbow.',null,'',34]],
      [.214,...stones.map(({name},i)=>action(name,i,'gem'+(i===sky.color?'+':''),30))],
      [.185,action('Arch','arch'),action('Undo','undo'),action('Clear','clear')],
      [.211,action('Keep here','keep'),action(sendLabel(),'send','gold')]
    ];
  }
  function down(id,mode,r){
    if(!sky.active)return false;
    if(drawing===null&&sky.down(r)){drawing=id;gesture=mode}
    return true;
  }
  function move(id,r){
    if(sky.active&&id===drawing)sky.move(r);
  }
  function up(id,mode,cancel=false){
    if(drawing!==null&&id===drawing&&(!mode||gesture===mode)){
      drawing=null;sky.up(cancel);return true;
    }
    return false;
  }
  function keys(e){
    if(!sky.active)return false;
    if(e.ctrlKey||e.altKey||e.metaKey)return true;
    const key=e.key.toLowerCase();
    if(key==='escape'){stop();return true}
    if(e.target instanceof HTMLButtonElement&&(key==='enter'||key===' '))return true;
    if(key==='backspace'||key.startsWith('arrow')||key===' '||key==='enter'||/^[1-5]$/.test(key)){
      e.preventDefault();if(!e.repeat||key.startsWith('arrow'))sky.key(key);
    }
    return true;
  }
  function tick(dt,id){
    if(sky.active&&id!==site)stop();
    if(id!==site&&site){document.body.classList.remove('painted-sky');site=''}
    sky.update(dt,id);
  }
  return {open,stop,sign,down,move,up,tick,keys,
    get active(){return sky.active},get site(){return site},get count(){return sky.count},
    get held(){return drawing},get gesture(){return gesture}};
}
