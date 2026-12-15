// The links stay usable without JavaScript and with open-in-new-tab gestures.
(() => {
  const find = selector => document.querySelector(selector);
  const worlds = [...document.querySelectorAll('.worlds a')];
  const feature = find('.feature');
  const studio = find('.studio');
  let frame = find('.flight-player');
  const art = find('.hero-art');
  const rail = find('.worlds');
  const menu = find('#menu');
  const navigation = find('#navigation');
  const initial = new URLSearchParams(location.search).get('world');
  let index = Math.max(0, worlds.findIndex(link => link.dataset.world === initial));

  function setMenu(expanded) {
    menu.setAttribute('aria-expanded', String(expanded));
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  navigation.addEventListener('focusout', event => {
    if (!navigation.contains(event.relatedTarget) && event.relatedTarget !== menu) setMenu(false);
  });

  function render(playing, first = false) {
    const link = worlds[index];
    const { world, category, story } = link.dataset;
    const name = link.textContent.trim();
    const wasPlaying = !studio.hidden;
    studio.hidden = !playing;
    feature.hidden = playing;
    worlds.forEach(item => item.setAttribute('aria-current', String(item === link)));
    find('.position').textContent = [index + 1, worlds.length].map(n => String(n).padStart(2, '0')).join(' / ');
    document.querySelectorAll('.open').forEach(open => {
      open.href = link.href;
      open.setAttribute('aria-label', 'Open ' + name + ' in its own tab');
    });

    if (playing) {
      find('.studio-heading h2').textContent = name;
      document.querySelectorAll('[data-caption]').forEach(p => p.hidden = p.dataset.caption !== world);
      // A fresh frame avoids accumulating iframe-only entries in browser history.
      if (frame.src !== link.href) {
        const next = frame.cloneNode(false);
        next.title = name + ' — interactive experience';
        next.src = link.href;
        frame.replaceWith(next);
        frame = next;
      }
    } else {
      if (wasPlaying) {
        const blank = frame.cloneNode(false);
        blank.removeAttribute('src');
        frame.replaceWith(blank);
        frame = blank;
      }
      feature.dataset.world = world;
      find('.category').textContent = category;
      find('h1').textContent = name;
      find('.story').textContent = story;
      find('.vr-device').hidden = world === 'safari';
      // Show the already loaded thumbnail while the full cover downloads.
      art.parentElement.style.backgroundImage = 'url("' + link.querySelector('img').src + '")';
      if (!first) art.src = 'images/worlds/' + world + '.webp';
    }

    if (!first) {
      const url = new URL(location.href);
      if (playing) url.searchParams.set('world', world);
      else url.searchParams.delete('world');
      url.hash = '';
      history.replaceState(null, '', url);
      if (playing !== wasPlaying) find(playing ? '.close' : '.play').focus({preventScroll:true});
    }
    if (rail.scrollWidth > rail.clientWidth) {
      rail.scrollLeft = link.offsetLeft - (rail.clientWidth - link.offsetWidth) / 2;
    }
    if (first && location.hash) return;
    if (playing) studio.scrollIntoView({block:'start', behavior:'instant'});
    else if (!first) window.scrollTo({top:0, behavior:'instant'});
  }

  function select(next) {
    index = (next + worlds.length) % worlds.length;
    render(!studio.hidden);
  }
  worlds.forEach((link, i) => link.addEventListener('click', event => {
    if (event.button || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    select(i);
    if (event.detail === 0) find(studio.hidden ? '.play' : '.close').focus({preventScroll:true});
  }));
  find('#prev').addEventListener('click', () => select(index - 1));
  find('#next').addEventListener('click', () => select(index + 1));
  find('.play').addEventListener('click', () => render(true));
  find('.close').addEventListener('click', () => render(false));
  render(initial === worlds[index].dataset.world, true);
})();
