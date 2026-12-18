// The public site serves only the two-family clearing. Full visits open on
// the pass host so the browser can present its first-party session cookie.
(() => {
  'use strict';
  const page = document.currentScript.dataset.entry;
  const params = new URLSearchParams(location.search);
  const single = key => params.getAll(key).length <= 1;
  const first = page !== 'trex' && single('stop') && single('view') &&
    ['', 'stegosaurus', 'ornithomimus', '1', '2'].includes((params.get('stop') || '').toLowerCase()) &&
    ['', 'jeep', 'baby', 'side'].includes(params.get('view') || '') &&
    !params.has('scene');
  const installed = params.get('source') === 'quest';
  const embed = self !== top;
  const valid = /^[a-z0-9_-]{1,50}$/i;
  const query = new URLSearchParams();
  for (const key of ['stop','view','scene','guide','map','score','show','style','compare','travel']) {
    const value = params.get(key);
    if (value && valid.test(value)) query.set(key, value);
  }
  // An ambiguous paid URL must never be treated as a free request.
  if (!first && page !== 'trex' && (!single('stop') || !single('view') ||
    ['stop','view','scene'].some(key => params.has(key) && !query.has(key)))) {
    query.delete('view');
    query.delete('scene');
    query.set('stop', 'triceratops');
  }
  const base = page === 'trex' ? 'trex' : 'nursery';
  const target = new URL('https://soph-coco-dino-safari.vercel.app/vr/' + base + '/');
  target.search = query;

  if (page === 'clearing') {
    if (!first) {
      const main = new URL('./', location.href);
      main.search = query;
      location.replace(main.href);
    }
    return;
  }
  // Keep the game inside the gallery or installed PWA for the free visit.
  // The launch hint never grants access to a paid player.
  if (first && (embed || installed)) {
    if (installed) query.set('source', 'quest');
    if (embed && params.get('preview') === '1') query.set('preview', '1');
    const local = new URL('first-stop.html', location.href);
    local.search = query;
    location.replace(local.href);
    return;
  }
  const link = document.getElementById('open-tour');
  link.href = target.href;
  if (!embed) {
    location.replace(target.href);
  } else if (page === 'trex' || /^(4|t-?rex|rex|tyrannosaurus-rex)$/i.test(query.get('stop'))) {
    document.body.classList.add('beach');
    link.textContent = 'Visit the T. rex family ↗';
  } else if (!first) {
    link.textContent = 'View the full tour pass ↗';
  }
})();
