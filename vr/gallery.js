(() => {
  const cards = [...document.querySelectorAll('.experience')];
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null, timer = null;
  function stop() {
    clearTimeout(timer);
    timer = null;
    if (!active) return;
    active.querySelector('iframe')?.remove();
    active.querySelector('.preview').classList.remove('loading');
    const b = active.querySelector('.peek');
    b.setAttribute('aria-pressed', 'false'); b.textContent = 'Preview';
    active = null;
  }
  function start(card, immediate = false) {
    if (active === card) return;
    stop();
    active = card;
    const link = card.querySelector('.preview');
    const button = card.querySelector('.peek');
    button.setAttribute('aria-pressed', 'true');
    button.textContent = 'Stop preview';
    timer = setTimeout(() => {
      if (active !== card || document.hidden) return;
      link.classList.add('loading');
      const frame = document.createElement('iframe');
      frame.title = 'Animated preview of ' + card.querySelector('h3').textContent;
      frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true');
      frame.setAttribute('allow', "autoplay 'none'; microphone 'none'; camera 'none'; xr-spatial-tracking 'none'");
      frame.addEventListener('load', () => {
        setTimeout(() => { if (active === card && frame.isConnected) {frame.classList.add('ready');link.classList.remove('loading');} }, 1400);
      }, {once:true});
      frame.src = link.dataset.preview;
      link.insertBefore(frame, link.querySelector('.preview-mask'));
    }, immediate ? 0 : 550);
  }
  cards.forEach(card => {
    const button = card.querySelector('.peek');
    button.hidden = false;
    card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && hover.matches && !reduce.matches) start(card); });
    card.addEventListener('pointerleave', () => { if (hover.matches && active === card) stop(); });
    button.addEventListener('click', () => { active === card ? stop() : start(card, true); });
    card.addEventListener('focusout', e => { if (active === card && !card.contains(e.relatedTarget) && !card.matches(':hover')) stop(); });
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if (!entry.isIntersecting && entry.target === active) stop(); });
    cards.forEach(card => observer.observe(card));
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
  reduce.addEventListener('change', () => { if (reduce.matches) stop(); });
  const requested = new URLSearchParams(location.search).get('world');
  if (requested && cards.some(card => card.id === requested)) document.getElementById(requested).scrollIntoView({block:'center'});
  const rail=[...document.querySelectorAll('.rail article')],stage=document.querySelector('#stage');
  const cover=document.querySelector('#cover'),play=document.querySelector('#play');
  let index=0,near=false,playing='';
  function mount(){
    const card=rail[index],url=card.querySelector('a').href;
    if(document.hidden)return;
    if(!near){if(playing!==url){stage.replaceChildren();playing=''}return}
    if(playing===url)return;
    playing=url;
    const f=document.createElement('iframe');
    f.title=card.querySelector('h3').textContent+' interactive experience';
    f.allow='fullscreen; xr-spatial-tracking';f.allowFullscreen=true;f.src=url;
    stage.setAttribute('aria-busy','true');
    f.onload=()=>{if(f.isConnected)stage.setAttribute('aria-busy','false')};
    stage.replaceChildren(f);
  }
  function choose(i,enter=false){
    index=(i+rail.length)%rail.length;
    const card=rail[index],name=card.querySelector('h3').textContent,url=card.querySelector('a').href;
    const src=card.querySelector('img').src.replace(/-sm\.webp(\?|$)/,'.webp$1');
    cover.src=src;stage.style.backgroundImage='url('+src+')';
    rail.forEach(c=>c.querySelector('a').setAttribute('aria-current',String(c===card)));
    play.textContent='Play '+name;
    document.querySelectorAll('.direct').forEach(a=>a.href=url);
    document.querySelector('#playing').textContent=name;
    document.querySelector('#story').textContent=card.dataset.story;
    card.parentElement.scrollLeft=card.offsetLeft-card.parentElement.offsetLeft-4;
    if(enter){stop();near=true;document.querySelector('#player').scrollIntoView({block:'start'})}
    mount();
  }
  rail.forEach((card,i)=>card.querySelectorAll('a').forEach(a=>a.onclick=e=>{
    if(e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return;
    e.preventDefault();choose(i,true);
  }));
  document.querySelector('#prev').onclick=()=>choose(index-1);
  document.querySelector('#next').onclick=()=>choose(index+1);
  choose(Math.max(0,rail.findIndex(c=>c.id===requested)));
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{near=e.intersectionRatio>=.32;mount()},{threshold:.32}).observe(stage);
  else{near=true;mount()}
  document.addEventListener('visibilitychange',mount);
  // Only load the large animated canvases near the viewport. Fade over the poster rather than showing a blank screen.
  const cinematic = [...document.querySelectorAll('[data-cinematic]')];
  const scenes = cinematic.map(el=>{
    const section=el.closest('section') || el.parentElement;
    const button=el.parentElement.querySelector('.motion-toggle');
    const state={el,button,visible:false,paused:reduce.matches,frame:null};
    function refresh(){
      button.setAttribute('aria-pressed',String(state.paused));
      button.textContent=state.paused?'Play animation':'Pause animation';
      el.classList.toggle('cinematic-paused',state.paused);
      if(state.paused||!state.visible||document.hidden){state.frame?.remove();state.frame=null;return;}
      if(state.frame)return;
      const frame=document.createElement('iframe');state.frame=frame;
      frame.title='Animated scene preview';frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
      frame.setAttribute('allow',"autoplay 'none'; xr-spatial-tracking 'none'");
      frame.onload=()=>setTimeout(()=>{if(state.frame===frame)frame.classList.add('ready');},1800);
      frame.src=el.dataset.cinematic;el.querySelector('.cinematic-frame').append(frame);
    }
    button.addEventListener('click',()=>{state.paused=!state.paused;refresh();});
    state.refresh=refresh;refresh();return state;
  });
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>{for(const e of entries){const state=scenes.find(s=>s.el===e.target);state.visible=e.isIntersecting;state.refresh();}},{threshold:.12});
    cinematic.forEach(el=>io.observe(el));
  }
  document.addEventListener('visibilitychange',()=>scenes.forEach(s=>s.refresh()));
  reduce.addEventListener('change',()=>scenes.forEach(s=>{s.paused=reduce.matches;s.refresh();}));
  const form=document.getElementById('request-form');
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=form.querySelector('button[type="submit"]'), status=document.getElementById('request-status');
    button.disabled=true;button.textContent='Submitting…';status.hidden=true;
    try{
      const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
      // An HTML error page or a dropped connection must not put a raw parser or network message in front of a visitor.
      const result=await response.json().catch(()=>({}));
      if(!response.ok||!result.ok)throw Object.assign(new Error(result.error||'Unable to save your idea.'),{shown:true});
      form.reset();status.classList.remove('error');status.textContent='Thank you! Your idea has been received.';status.hidden=false;
    }catch(error){status.classList.add('error');status.textContent=error.shown?error.message:'Unable to submit. Please try again.';status.hidden=false;}
    finally{button.disabled=false;button.textContent='Submit request ↗';}
  });
})();
