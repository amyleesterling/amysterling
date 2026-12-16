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
      title, url, image,
      poster: image.replace(/-sm\.webp(\?|$)/, '.webp$1'),
      story: card.dataset.story || card.querySelector('.description')?.textContent
    });
  }
  if (!worlds.length) return;

  const stage = root.querySelector('.world-stage');
  const caption = root.querySelector('.world-caption');
  const play = caption.querySelector('button');
  const stop = root.querySelector('.world-stop');
  const list = root.querySelector('.world-list');
  const poster = root.querySelector('.world-poster');
  const open = root.querySelector('.world-open');
  let index = 0;

  function closePlayer() {
    stage.querySelector('iframe')?.remove();
    caption.hidden = false;
    stop.hidden = true;
  }
  function choose(i) {
    closePlayer();
    index = (i + worlds.length) % worlds.length;
    const world = worlds[index];
    poster.src = world.poster;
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
  play.onclick = () => {
    const frame = document.createElement('iframe');
    frame.title = worlds[index].title;
    frame.allow = 'fullscreen; xr-spatial-tracking';
    frame.src = worlds[index].url;
    caption.hidden = true;
    stop.hidden = false;
    stage.append(frame);
    stage.scrollIntoView({ block: 'nearest' });
    frame.focus({ preventScroll: true });
  };
  stop.onclick = () => { closePlayer(); play.focus(); };
  root.hidden = false;
  choose(0);
}

const gallery = document.querySelector('#experiences');
whenVisible(gallery, () => {
  loadWorlds(gallery.querySelector('.worlds')).catch(error => console.warn('VR gallery unavailable', error));
});
