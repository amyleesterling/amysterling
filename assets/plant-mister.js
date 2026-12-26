(() => {
  // Tap a part in a drawing to jump to it, and its number to jump back.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lit;
  if (!document.querySelector('[contenteditable="true"]')) document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#part-"], a[href^="#spot-"]');
    const goal = link && document.getElementById(link.getAttribute('href').slice(1));
    if (!goal || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    lit?.classList.remove('flash');
    lit = goal;
    goal.classList.add('flash');
    (goal.querySelector('circle') || goal).scrollIntoView({block: 'center', behavior: calm ? 'auto' : 'smooth'});
    const focus = goal.matches('a') ? goal : goal.querySelector('a.mm-buy, a:not(.mm-chip), a');
    focus?.focus({preventScroll: true});
    setTimeout(() => goal.classList.remove('flash'), 3500);
  });
  const bench = document.getElementById('mm-bench'), list = document.querySelector('.mm-steps');
  if (!bench || !list || document.querySelector('[contenteditable="true"]')) return;
  const steps = [...list.children].map(li => {
    const name = li.querySelector('b').textContent;
    return {name, text: li.textContent.slice(name.length).trim()};
  });
  // Where each piece waits before it is fitted, relative to its place.
  const away = [[0, -190], [70, 90], [40, -230], [-10, -270], [80, -260], [150, -240], [60, 70], [20, -300], [-120, -190], [30, 120]];
  const NS = 'http://www.w3.org/2000/svg';
  let drops = '';
  for (const x of [265, 450, 635]) for (let i = 0; i < 34; i++) {
    const a = i * 2.4, r = 60 + (i * 37) % 95;
    drops += `<circle cx="${x}" cy="326" r="${4 + i % 4}" style="--x:${(Math.cos(a) * r * .62).toFixed()}px;--y:${(Math.sin(a) * r).toFixed()}px;animation-delay:-${(i * .137 % 1).toFixed(2)}s"/>`;
  }
  bench.innerHTML = `<div class="mb">
    <div class="mb-stage"><svg viewBox="100 20 790 836" aria-hidden="true"><g class="mb-done"></g><g class="mb-next"></g><g class="mb-mist">${drops}</g></svg></div>
    <div class="mb-card">
      <div class="mb-dots" aria-hidden="true">${steps.map(() => '<i></i>').join('')}</div>
      <div aria-live="polite"><p class="mb-count"></p><h3></h3><p class="mb-text"></p></div>
      <div class="mb-btns"><button class="main" type="button"></button><button class="mist" type="button" hidden>Mist now</button><button class="back" type="button">Back</button></div>
      <p class="mb-hint"></p>
    </div></div>`;
  const q = s => bench.querySelector(s), svg = q('svg'), done = q('.mb-done'), next = q('.mb-next');
  const [main, mist, back] = ['.main', '.mist', '.back'].map(q);
  let at = 0, busy = false, stop;
  const use = (n, cls) => {
    const u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#mm-p' + n);
    if (cls) u.setAttribute('class', cls);
    return u;
  };
  const place = (u, x, y) => { u.style.transform = `translate(${x}px,${y}px)`; };

  function draw() {
    busy = false;
    clearTimeout(stop);
    q('.mb-mist').classList.remove('on');
    done.replaceChildren(...steps.slice(0, at).map((_, i) => use(i + 1)));
    next.replaceChildren();
    const end = at === steps.length;
    if (!end) {
      const live = use(at + 1, 'mb-live');
      place(live, ...away[at]);
      next.append(use(at + 1, 'mb-ghost'), live);
      drag(live);
    }
    bench.querySelectorAll('.mb-dots i').forEach((d, i) => d.classList.toggle('on', i < at));
    q('.mb-count').textContent = end ? 'Built' : `Step ${at + 1} of ${steps.length}`;
    q('h3').textContent = end ? 'Give it a spray' : steps[at].name;
    q('.mb-text').textContent = end ? 'Press Mist now and watch it reach both rows.' : steps[at].text;
    main.textContent = end ? 'Build it again' : 'Fit this piece';
    mist.hidden = at < 9;
    back.disabled = !at;
    q('.mb-hint').textContent = end ? '' : 'Drag it onto the outline, or press the button.';
  }
  function fit() {
    if (at === steps.length) { at = 0; draw(); return; }
    if (busy) return;
    busy = true;
    const live = next.querySelector('.mb-live');
    live.classList.add('go');
    live.getBoundingClientRect();
    place(live, 0, 0);
    setTimeout(() => { at++; draw(); }, 420);
  }
  function drag(live) {
    let from = null, pos = [...away[at]];
    const point = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    live.addEventListener('pointerdown', e => {
      if (busy) return;
      e.preventDefault();
      live.setPointerCapture(e.pointerId);
      const p = point(e);
      from = [p.x - pos[0], p.y - pos[1]];
    });
    live.addEventListener('pointermove', e => {
      if (!from) return;
      const p = point(e);
      pos = [p.x - from[0], p.y - from[1]];
      place(live, ...pos);
    });
    const drop = () => { if (!from) return; from = null; if (Math.hypot(...pos) < 75) fit(); };
    live.addEventListener('pointerup', drop);
    live.addEventListener('pointercancel', drop);
  }
  main.addEventListener('click', fit);
  back.addEventListener('click', () => { if (at && !busy) { at--; draw(); } });
  mist.addEventListener('click', () => {
    q('.mb-mist').classList.add('on');
    clearTimeout(stop);
    stop = setTimeout(() => q('.mb-mist').classList.remove('on'), 5000);
  });
  draw();
  bench.hidden = false;
  document.querySelector('.mm-all').open = false;

  const dial = document.getElementById('mm-dial');
  dial.innerHTML = `<div class="md"><div>
    <label>Orchids <output></output><input type="range" min="2" max="12" step="2" value="6"></label>
    <label>Seconds per spray <output></output><input type="range" min="5" max="60" step="5" value="30"></label>
    <label>Sprays each morning <output></output><input type="range" min="1" max="4" value="2"></label></div>
    <dl><div><dt>Nozzles</dt><dd></dd></div><div><dt>Frame width</dt><dd></dd></div><div><dt>Water a day</dt><dd></dd></div><div><dt>One gallon lasts</dt><dd></dd></div></dl></div>`;
  const inputs = [...dial.querySelectorAll('input')], outs = dial.querySelectorAll('output'), dd = dial.querySelectorAll('dd');
  const size = () => {
    const [n, s, t] = inputs.map(i => +i.value), oz = n / 2 * 1.7 * s / 60 * t, days = Math.floor(128 / oz);
    [n, s, t].forEach((v, i) => { outs[i].textContent = v; });
    dd[0].textContent = n / 2;
    dd[1].textContent = n / 2 * 9 + ' in';
    dd[2].textContent = (oz < 10 ? oz.toFixed(1) : Math.round(oz)) + ' oz';
    dd[3].textContent = days >= 7 ? 'Over a week' : days + (days === 1 ? ' day' : ' days');
  };
  dial.addEventListener('input', size);
  size();
  dial.hidden = false;
})();
