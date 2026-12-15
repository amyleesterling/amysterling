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
      const frame = document.createElement('iframe');
      frame.title = 'Animated preview of ' + card.querySelector('h3').textContent;
      frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true');
      frame.setAttribute('allow', "autoplay 'none'; microphone 'none'; camera 'none'; xr-spatial-tracking 'none'");
      frame.addEventListener('load', () => {
        setTimeout(() => { if (active === card && frame.isConnected) frame.classList.add('ready'); }, 500);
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
  document.getElementById('request-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = 'New interactive experience idea\n\n' + form.get('idea') +
      '\n\nPreferred device: ' + form.get('device') +
      '\nName: ' + (form.get('name') || 'Not provided') +
      '\nEmail: ' + (form.get('email') || 'Not provided');
    const status = document.getElementById('request-status');
    status.hidden = false;
    status.textContent = 'Your email draft is ready to open. If no email app opens, copy your idea and email amysterling@princeton.edu directly.';
    location.href = 'mailto:amysterling@princeton.edu?subject=' + encodeURIComponent('Request a new interactive experience') + '&body=' + encodeURIComponent(body);
  });
})();
