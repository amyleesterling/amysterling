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
      const result=await response.json();
      if(!response.ok||!result.ok)throw new Error(result.error||'Unable to save your idea.');
      form.reset();status.classList.remove('error');status.textContent='Thank you! Your idea has been received.';status.hidden=false;
    }catch(error){status.classList.add('error');status.textContent=error.message||'Unable to submit. Please try again.';status.hidden=false;}
    finally{button.disabled=false;button.textContent='Submit request ↗';}
  });
})();
