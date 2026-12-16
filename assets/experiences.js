// The live Pyr viewer is large. Never prefetch it, even near the viewport.
function whenVisible(element, start) {
  const observer = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    if (!entry.isIntersecting || entry.intersectionRatio < 0.001 || document.hidden) return;
    observer.disconnect();
    document.removeEventListener('visibilitychange', refresh);
    start();
  }, { threshold: 0.001 });
  function refresh() {
    observer.unobserve(element);
    observer.observe(element);
  }
  document.addEventListener('visibilitychange', refresh);
  observer.observe(element);
}

const forest = document.querySelector('.forest-stage');
whenVisible(forest, () => {
  const frame = document.createElement('iframe');
  frame.title = 'The Magical Neuron Forest, interactive Pyr Advent calendar';
  frame.allowFullscreen = true;
  frame.src = new URL('/forest-embed?tree=forest', document.querySelector('#forest-link').href);
  frame.addEventListener('load', () => forest.querySelector('[role="status"]')?.remove(), { once:true });
  forest.append(frame);
});

// Read the public VR catalogue as inert markup. Keep one source for the
// thumbnails, destinations and stories without starting any 3D scenes.
async function loadWorlds(root) {
  const response = await fetch('/vr/');
  if (!response.ok) return;
  const template = document.createElement('template');
  template.innerHTML = await response.text();
  const worlds = [];
  for (const card of template.content.querySelectorAll('article.experience')) {
    const title = card.querySelector('h3')?.textContent.trim();
    const href = card.querySelector('a.preview')?.getAttribute('href');
    const thumb = card.querySelector('img')?.getAttribute('src');
    if (!title || !href || !thumb) continue;
    const url = new URL(href, response.url);
    if (url.protocol !== 'https:' && url.origin !== location.origin) continue;
    const image = new URL(thumb, response.url).href;
    worlds.push({
      id: card.id, title, url, image,
      trailer: card.dataset.trailer, runtime: card.dataset.runtime,
      poster: image.replace(/-sm\.webp(\?|$)/, '.webp$1'),
      story: card.dataset.story || card.querySelector('.description')?.textContent
    });
  }
  if (!worlds.length) return;

  const stage = root.querySelector('.world-stage');
  const caption = root.querySelector('.world-caption');
  const play = caption.querySelector('button');
  const stop = root.querySelector('.world-stop');
  const trailer = root.querySelector('.world-trailer');
  const start = root.querySelector('.world-start');
  const list = root.querySelector('.world-list');
  const poster = root.querySelector('.world-poster');
  const open = root.querySelector('.world-open');
  let index = 0;

  function closePlayer() {
    stage.querySelector('iframe')?.remove();
    const video = stage.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
    }
    start.hidden = true;
    caption.hidden = false;
    stop.hidden = true;
  }
  function choose(i) {
    closePlayer();
    index = (i + worlds.length) % worlds.length;
    const world = worlds[index];
    stage.dataset.world = world.id;
    poster.src = world.poster;
    trailer.hidden = !world.trailer;
    trailer.querySelector('.world-runtime').textContent = world.runtime || '';
    caption.querySelector('h3').textContent = world.title;
    caption.querySelector('p').textContent = world.story || '';
    open.href = world.url;
    open.setAttribute('aria-label', 'Open ' + world.title + ' in a new tab');
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === index)));
    const selected = buttons[index];
    const offset = selected.getBoundingClientRect().left - list.getBoundingClientRect().left;
    if (offset < 0 || offset + selected.offsetWidth > list.clientWidth) {
      list.scrollLeft += offset - (list.clientWidth - selected.offsetWidth) / 2;
    }
  }
  const buttons = worlds.map((world, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    const image = new Image();
    image.loading = 'lazy';
    image.alt = '';
    image.src = world.image;
    button.append(image, world.title);
    button.onclick = () => choose(i);
    list.append(button);
    return button;
  });
  poster.onerror = () => {
    if (poster.src !== worlds[index].image) poster.src = worlds[index].image;
  };
  const [prev, next] = root.querySelectorAll('.world-arrows button');
  prev.onclick = () => choose(index - 1);
  next.onclick = () => choose(index + 1);
  function playHere() {
    closePlayer();
    const frame = document.createElement('iframe');
    frame.title = worlds[index].title;
    frame.allow = 'fullscreen; xr-spatial-tracking';
    frame.src = worlds[index].url;
    caption.hidden = true;
    stop.hidden = false;
    stop.textContent = 'Close player';
    stage.append(frame);
    stage.scrollIntoView({ block: 'nearest' });
    frame.focus({ preventScroll: true });
  }
  start.onclick = play.onclick = playHere;

  function backToCover() {
    const target = stage.querySelector('video') ? trailer : play;
    closePlayer();
    target.focus({ preventScroll: true });
    stage.scrollIntoView({ block: 'nearest' });
  }

  // Creating the video here keeps the full trailer off the critical path.
  // Choosing another world or entering the game releases the media element.
  trailer.onclick = () => {
    const world = worlds[index];
    if (!world.trailer) return;
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.tabIndex = 0;
    video.setAttribute('aria-label', world.title + ' trailer');
    video.poster = world.poster;
    const captions = document.createElement('track');
    captions.kind = 'captions';
    captions.label = 'English';
    captions.srclang = 'en';
    captions.src = world.trailer.replace(/\.mp4$/, '.vtt');
    video.append(captions);
    video.src = world.trailer;
    caption.hidden = true;
    start.hidden = stop.hidden = false;
    stop.textContent = 'Close trailer';
    stage.append(video);
    video.addEventListener('ended', () => {
      if (video.isConnected && !document.fullscreenElement) backToCover();
    });
    video.play().catch(() => {}); // Native controls remain available.
    stage.scrollIntoView({ block: 'nearest' });
    video.focus({ preventScroll: true });
  };
  stop.onclick = backToCover;
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.fullscreenElement && !stop.hidden) backToCover();
  });
  root.hidden = false;
  const requested = new URLSearchParams(location.search).get('world');
  choose(Math.max(0, worlds.findIndex(world => world.id === requested)));
}

const gallery = document.querySelector('#experiences');
whenVisible(gallery, () => {
  loadWorlds(gallery.querySelector('.worlds')).catch(error => console.warn('VR gallery unavailable', error));
});
