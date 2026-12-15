(() => {
  const plate=document.querySelector('article #supplies');
  if (!plate || document.querySelector('[contenteditable="true"]')) return;
  const grid=plate.querySelector('.tools');
  if (!grid) return;
  const items=[...grid.children].map(li=>{
    const img=li.querySelector('img');
    return {img:img.src,key:img.src.split('/').pop(),name:li.textContent.trim(),link:li.querySelector('a')};
  });
  const groups=['Desk','Crafts','Tools','Sewing'];
  const fixed=[0,1,2,11,18];
  const defaults=[0,0,0,0,0,1,1,2,2,0,2,0,3,3,2,1,1,2,0,3,3,1,1];
  const notes=['The table that holds it all.','An adjustable light for close work.','A little company by the window.','The pink scalloped mat under our projects.','Our dual-temperature Gorilla glue gun.','Sturdy paper for folding little boxes.','For sketches and patterns.','For measuring before a cut.','Draw a shape in three dimensions.','We use real scissors with a grown-up nearby.','A home for pencils and small tools.','Soph used this to sew a dress.','A landing spot for pins.','Small pieces for sewing projects.','Refills for the mini glue gun.','Fine tips for tiny details.','For permanent designs on wood.','A set of hand tools for small builds.','See-through drawers make it easy to find things.','Thread, fabric stickers and starter pins.','For holding pieces together.','Bend them into arms for a little character.','Mix different sizes for a funny face.'];
  const box=document.createElement('section');
  box.className='sd';box.setAttribute('aria-label','Explore the supplies');
  box.innerHTML=`
    <div class="sd-intro">Tap a supply to explore it, or drag it between the desk and drawers.</div>
    <div class="sd-scene">
      <div class="sd-back"></div>
      <div class="sd-top" aria-label="On the desk"></div>
      <div class="sd-edge"><button data-item="0">Maker desk</button><button data-item="18">Storage drawers</button></div>
      <div class="sd-front"></div>
      <div class="sd-tray" id="open-drawer" hidden></div>
    </div>
    <div class="sd-panel"></div>
    <div class="sd-foot"><span role="status"></span><button data-reset>Reset desk</button></div>`;
  grid.before(box);
  const q=s=>box.querySelector('.sd-'+s);
  let selected=null,opened=1,drag=null;
  const key='amy:maker-drawers:1';
  let places={};
  try {places=JSON.parse(localStorage.getItem(key))||{};} catch {}
  if (Object.hasOwn(places,'scissors.svg') && !Object.hasOwn(places,'scissors-cup.svg')) places['scissors-cup.svg']=places['scissors.svg'];
  const place=i=>fixed.includes(i)?0:[0,1,2,3].includes(places[items[i].key])?places[items[i].key]:defaults[i]||0;
  const ids=items.map((_,i)=>i).filter(i=>!fixed.includes(i));
  const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  function piece(i){
    const it=items[i];
    return `<button type="button" class="sd-piece" aria-label="${esc(it.name)}" title="${esc(it.name)}" data-item="${i}" draggable="${!fixed.includes(i)}"><img alt="" draggable="false" src="${esc(it.img)}"><span>${esc(it.name)}</span></button>`;
  }
  function render(){
    const top=ids.filter(i=>!place(i));
    q('top').innerHTML=top.map(piece).join('')||'All tucked away. Open a drawer to take something out.';
    q('top').classList.toggle('sd-fresh', top.every(i=>[3,4,9].includes(i)));
    q('front').innerHTML=groups.map((name,d)=>d?`<button data-drawer="${d}" aria-controls="open-drawer" aria-expanded="${d===opened}">${name} <small>${ids.filter(i=>place(i)===d).length}</small></button>`:'').join('');
    box.dataset.open=opened;
    q('tray').setAttribute('aria-label',groups[opened]+' drawer');
    q('tray').hidden=!opened;
    q('tray').innerHTML=opened?(ids.filter(i=>place(i)===opened).map(piece).join('')||'Empty drawer. Drop a supply here.'):'';
    detail();
  }
  function detail(){
    box.querySelectorAll('[data-item]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.item)===selected));
    const it=items[selected];
    const panel=q('panel');
    if(!it){panel.textContent=opened?(ids.some(i=>place(i)===opened)?'Pick an item from the '+groups[opened]+' drawer to take it out.':''):'Pull a drawer open to see what’s inside.';return;}
    panel.innerHTML=`<div><b>${esc(it.name)}</b> · ${notes[selected]||''}</div><div class="sd-actions"></div>`;
    const actions=q('actions');
    if(it.link){
      const link=it.link.cloneNode(false);link.textContent=it.link.hostname.includes('amazon')?'View on Amazon ↗':'View at Target ↗';
      link.target='_blank';link.rel='noopener '+it.link.rel;actions.append(link);
    }
    if(!fixed.includes(selected))groups.forEach((name,d)=>{
      if(place(selected)===d)return;
      const b=document.createElement('button');b.dataset.move=d;b.textContent=d?'Stash in '+name:'Put on desk';actions.append(b);
    });
  }
  function save(msg){
    try{localStorage.setItem(key,JSON.stringify(places));}catch{msg+=' Changes last until you reload.';}
    q('foot').firstChild.textContent=msg;
  }
  function move(i,d){
    if(!ids.includes(i)||!groups[d])return;
    places[items[i].key]=d;selected=i;opened=d;
    render();save(items[i].name+(d?' in the '+groups[d]+' drawer.':' on the desk.'));
    box.querySelector('[data-item="'+i+'"]').focus({preventScroll:true});
  }
  q('back').innerHTML=[1,2,11].map(piece).join('');
  box.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const a=b.dataset;
    if('item' in a){selected=+a.item;detail();
      if(q('panel').getBoundingClientRect().bottom>innerHeight)q('panel').scrollIntoView({block:'nearest'});
    }else if('drawer' in a){
      opened=opened===+a.drawer?0:+a.drawer;selected=null;render();
      q('front').children[+a.drawer-1].focus({preventScroll:true});
      if(opened)q('tray').scrollIntoView({block:'nearest'});
    }else if('move' in a)move(selected,+a.move);
    else if('reset' in a){places={};opened=1;selected=null;render();save('Desk reset.');}
  });
  function target(e){
    const zone=e.target.closest('[data-drawer],.sd-tray,.sd-top');
    return zone?Number(zone.dataset.drawer??(zone===q('tray')?opened:0)):null;
  }
  box.addEventListener('dragstart',e=>{
    const b=e.target.closest('[data-item]');if(!b||!ids.includes(+b.dataset.item)){e.preventDefault();return;}
    drag=+b.dataset.item;e.dataTransfer.setData('text/plain',items[drag].name);e.dataTransfer.effectAllowed='move';
  });
  const clear=()=>box.querySelectorAll('.sd-over').forEach(b=>b.classList.remove('sd-over'));
  box.addEventListener('dragover',e=>{
    if(drag===null)return;
    clear();if(target(e)===null)return;
    e.preventDefault();e.target.closest('[data-drawer],.sd-tray,.sd-top').classList.add('sd-over');
  });
  box.addEventListener('drop',e=>{
    const d=target(e);if(drag===null||d===null)return;
    e.preventDefault();clear();move(drag,d);drag=null;
  });
  box.addEventListener('dragend',()=>{drag=null;clear();});
  items.forEach((it,i)=>{
    if(it.link)return;
    const label=grid.children[i].firstElementChild;
    const button=document.createElement('button');
    button.type='button';
    button.append(...label.childNodes);
    label.replaceWith(button);
    button.addEventListener('click',()=>{
      selected=i;opened=place(i);render();
      const item=box.querySelector('[data-item="'+i+'"]');
      item.focus({preventScroll:true});
      q('panel').scrollIntoView({block:'center'});
    });
  });
  render();
})();