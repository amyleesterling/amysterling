import { places } from './places.js';

const find = selector => document.querySelector(selector);
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const trails = [
  { id: 'petals', name: 'Petal trail', mark: 'bloom', maps: ['meadow', 'shore', 'hollow'] },
  { id: 'snow', name: 'Snowbell trail', mark: 'flake', maps: ['court', 'frost', 'grove'] },
  { id: 'stars', name: 'Starlight trail', mark: 'spark', maps: ['grotto', 'lagoon', 'sky'] }
];
const maps = places.map(({id, title, tip, stops, photo}, index) => {
  // Waterfall Castle travels through Wildrose Falls, but has its own field book.
  const home = '../?place=' + (id === 'castle' ? 'grove' : id);
  const base = home + (id === 'garden' ? '&garden=' : '&spot=');
  const sheet = id === 'garden' ? base+'map' : (id === 'castle' ? base+'castle' : home)+'&map=1';
  const trail = trails.find(t => t.maps.includes(id));
  return {
    id, title, tip, photo, sheet, trail, index,
    key: 'vale.steps.1.' + (id === 'castle' ? 'waterfall-castle' : id),
    stops: stops.map(([key, name, activity, x, y, words], i) => ({
      key, name, activity, x, y, words, number: i+1, href: base+key, visited: false
    }))
  };
});
const byId = id => maps.find(m => m.id === id);
const total = maps.reduce((n, m) => n + m.stops.length, 0);
const dialog = find('#finder'), input = find('input[type=search]'), onlyNew = find('#new-only');
const spread = find('#spread'), markers = find('#markers'), list = find('#stops');
let current;

function contents() {
  function entry(id) {
    const { title } = byId(id);
    const src = id === 'garden' || id === 'castle' ? 'maps/'+id : '../guide/'+id;
    return `<a class="entry" href="#${id}">
      <img src="${src}.webp" loading="lazy" width="84" height="60" alt="">
      <span>${title}<small></small></span>${icon('next')}
    </a>`;
  }
  find('.shortcuts').innerHTML = entry('garden') + entry('castle');
  find('#trails').innerHTML = trails.map(trail => `
    <section class="trail ${trail.id}">
      <h3>${icon(trail.mark)}${trail.name}</h3>
      ${trail.maps.map(entry).join('')}
      <a class="action" href="../?trail=${trail.id}" aria-label="Start the ${trail.name}">Start trail${icon('next')}</a>
    </section>`).join('');
  find('#index').hidden = false;
}

// Only consult the game's previously saved stop IDs. Opening a map, hovering
// a pin and following a link here never count as visits.
function readVisits() {
  let visited = 0, available = true;
  for (const map of maps) {
    let ids = [];
    try {
      const data = JSON.parse(localStorage.getItem(map.key));
      if (Array.isArray(data?.stops)) ids = data.stops;
    } catch {
      available = false;
    }
    map.count = 0;
    for (const stop of map.stops) {
      stop.visited = ids.includes(stop.key);
      if (stop.visited) map.count++;
    }
    visited += map.count;
    const entry = find(`.entry[href="#${map.id}"]`);
    entry.querySelector('small').textContent = countText(map);
    entry.toggleAttribute('data-complete', map.count === map.stops.length);
  }
  find('#progress').textContent = `${maps.length} maps · ${trails.length} guided trails · ${visited} of ${total} stops visited`;
  find('#privacy').textContent = available
    ? 'Check marks show stops you’ve visited in the game on this browser.'
    : 'Some saved visits are unavailable in this browser. You can still visit every stop.';
  if (current) markVisits();
  if (dialog.open) search();
}

function countText(map) {
  const n = map.stops.length;
  return map.count === n ? `All ${n} visited` : `${map.count} of ${n} visited`;
}

function stopLabel(s) {
  return `${s.number}. ${s.name} · ${s.activity}${s.visited ? ' · Visited' : ''}`;
}

function markVisits() {
  find('#count').innerHTML = `${icon('check')}${countText(current)}`;
  current.stops.forEach((s, i) => {
    for (const item of [list.children[i], markers.children[i]]) {
      item.toggleAttribute('data-visited', s.visited);
      item.setAttribute('aria-label', stopLabel(s));
    }
  });
}

function extras({id, sheet, trail}) {
  const link = (href, text) => `<a class="action" href="${href}">${text}${icon('next')}</a>`;
  let html = link(sheet, 'Map in game');
  if (id === 'garden') {
    html += link('../?place=garden&garden=walk', 'Walk with Rose');
    html += link('../?place=garden&garden=flight', 'Butterfly tour');
  } else if (id === 'castle') {
    html += link('../?place=grove&spot=castle', 'Start at the bridge');
  } else if (['grove', 'court', 'hollow'].includes(id)) {
    html += link('#castle', 'Waterfall Castle');
  } else if (id === 'lagoon' || id === 'shore') {
    const twin = byId(id === 'shore' ? 'lagoon' : 'shore');
    html += link('#'+twin.id, twin.title);
  } else {
    if (id === 'grotto') html += link('../?place=grotto&owl=1', 'Meet the moon owlet');
    html += link('../?trail='+trail.id, 'Start the '+trail.name);
  }
  find('#extras').innerHTML = html;
}

function photo(map) {
  const frame = find('#photo');
  frame.hidden = !map.photo;
  if (frame.hidden) {
    frame.removeAttribute('href');
    return;
  }
  const [id, caption] = map.photo, s = map.stops.find(s => s.key === id);
  frame.href = s.href;
  frame.querySelector('img').src = '../guide/'+map.id+'.webp';
  frame.querySelector('h4').textContent = s.name;
  frame.querySelector('p').textContent = caption;
}

function number(s) {
  return `<span class="number">${s.number}${icon('check')}</span>`;
}

function showMap(map) {
  current = map;
  const {id, title, index, trail, stops} = map;
  for (const [selector, delta, direction] of [['#previous', -1, 'Previous'], ['#forward', 1, 'Next']]) {
    const dest = maps[(index+delta+maps.length) % maps.length];
    const link = find(selector);
    link.href = '#'+dest.id;
    link.title = direction+' map · '+dest.title;
    link.setAttribute('aria-label', link.title);
  }
  const chapter = trail?.name || (id === 'garden' ? 'Palace grounds' : 'Above Wildrose Falls');
  find('#chapter').innerHTML = `Map ${String(index+1).padStart(2,'0')} ${icon('star')} ${chapter}`;
  find('#title').textContent = title;
  find('#tip').textContent = map.tip;
  find('#terrain').src = 'maps/'+id+'.webp';
  document.title = title+' · Kingdom Atlas · Cloudberry Vale';
  markers.innerHTML = stops.map(s =>
    `<a class="pin" href="${s.href}" data-n="${s.number}">
      ${number(s)}<span class="tag" aria-hidden="true">${s.name}</span>
    </a>`).join('');
  list.innerHTML = stops.map(s =>
    `<a class="stop" href="${s.href}" data-n="${s.number}">
      ${number(s)}<b>${s.name}</b><span class="activity">${s.activity}</span>${icon('next')}
    </a>`).join('');
  extras(map);
  photo(map);
  markVisits();
  spread.hidden = false;
  positionPins();
}

// Keep a finger-sized target even when several landmarks are very close.
// Only separate neighbors as far as needed on the current display.
function positionPins() {
  const width = markers.clientWidth;
  if (!width) return;
  const gap = (markers.firstChild.offsetWidth+6) * 100 / width;
  const points = current.stops.map(({x, y}) => ({x, y}));
  for (let pass = 0; pass < 20; pass++) {
    let done = true;
    points.forEach((a, i) => {
      for (let j=0; j<i; j++) {
        const b = points[j], dx = a.x-b.x, dy = a.y-b.y, d = Math.hypot(dx,dy);
        if (d >= gap-.001) continue;
        const f = (gap-d) / (d*2);
        a.x += dx*f; a.y += dy*f;
        b.x -= dx*f; b.y -= dy*f;
        done = false;
      }
    });
    if (done) break;
  }
  points.forEach(({x, y}, i) => {
    const pin = markers.children[i];
    pin.style.left = x+'%';
    pin.style.top = y+'%';
    const tag = pin.querySelector('.tag');
    tag.style.setProperty('--shift', (Math.max(30, Math.min(70, x))-x)*width/100+'px');
    tag.classList.toggle('below', y<17);
  });
}

function highlight(n) {
  for (const el of spread.querySelectorAll('[data-n]')) {
    el.classList.toggle('lit', el.dataset.n === n);
  }
}
for (const box of [list, markers]) {
  box.addEventListener('focusin', event => highlight(event.target.dataset.n));
  box.addEventListener('focusout', () => highlight());
  box.addEventListener('pointerover', event => {
    if (event.pointerType === 'mouse') highlight(event.target.closest('a')?.dataset.n);
  });
  box.addEventListener('pointerleave', () => highlight(document.activeElement.dataset.n));
}

function route(scroll) {
  const [id, key] = location.hash.slice(1).split('/');
  const map = byId(id) || maps[0];
  const stop = map.stops.find(s => s.key === key);
  if (map !== current) showMap(map);
  if (dialog.open) dialog.close();
  const turn = document.activeElement.matches('.turn');
  if (scroll && !turn) find('#title').focus({preventScroll:true});
  if (scroll && spread.getBoundingClientRect().top < 0) spread.scrollIntoView();
  if (stop) {
    const pin = markers.children[stop.number-1];
    pin.focus({preventScroll:true});
    pin.scrollIntoView({block:'nearest'});
  }
}

const normalize = text => text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
function search() {
  const words = normalize(input.value).split(' ');
  let count = 0;
  const results = find('#results');
  results.innerHTML = maps.map(map => {
    const items = map.stops.filter(s => {
      const text = normalize([s.name, s.activity, map.title, s.words].join(' '));
      return (!onlyNew.checked || !s.visited) && words.every(word => text.includes(word));
    });
    count += items.length;
    if (!items.length) return '';
    return `<h3>${map.title}</h3>`+items.map(s =>
      `<a href="#${map.id}/${s.key}" aria-label="${stopLabel(s)} · Show on map" ${s.visited?'data-visited':''}>
        ${number(s)}<span>${s.name}<small>${s.activity}</small></span>${icon('next')}
      </a>`).join('');
  }).join('');
  find('#matches').textContent = count+' '+(count === 1 ? 'stop' : 'stops')+' · Show on map';
  if (!count) results.innerHTML = '<p>No matches. Try a different name or activity.</p>';
  results.scrollTop = 0;
}

find('#find').onclick = () => {
  search();
  dialog.showModal();
  input.select();
};
find('#close-search').onclick = () => dialog.close();
input.oninput = search;
onlyNew.onchange = search;
find('#contents').onclick = () => {
  find('#contents-title').focus({preventScroll:true});
  find('#index').scrollIntoView();
};

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  if (link.hash === location.hash) {
    event.preventDefault();
    route(true);
  }
});
document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    find(event.key === 'ArrowRight' ? '#forward' : '#previous').click();
  }
});

contents();
readVisits();
route(false);
new ResizeObserver(positionPins).observe(markers);
addEventListener('hashchange', () => route(true));
addEventListener('pageshow', event => { if (event.persisted) readVisits(); });
addEventListener('storage', event => {
  if (!event.key || maps.some(m => m.key === event.key)) readVisits();
});
