(() => {
  'use strict';
  const cards = [...document.querySelectorAll('.card')];
  const search = document.querySelector('#search');
  const count = document.querySelector('#results');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const empty = document.querySelector('#empty');
  const storageKey = 'amy-vr-saved-v1';
  let selected = 'all';
  let saved = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(stored)) saved = new Set(stored.filter(id => cards.some(card => card.id === id)));
  } catch (_) { /* Browsing works when storage is unavailable. */ }
  function update() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const category = selected === 'all' || card.dataset.platform === selected || (card.dataset.tags || '').split(' ').includes(selected) || (selected === 'saved' && saved.has(card.id));
      card.hidden = !category || !card.textContent.toLowerCase().includes(query);
      if (!card.hidden) visible++;
      const save = card.querySelector('.save');
      const isSaved = saved.has(card.id);
      save.setAttribute('aria-pressed', String(isSaved));
      save.setAttribute('aria-label', `${isSaved ? 'Remove' : 'Save'} ${card.dataset.title}${isSaved ? ' from your list' : ''}`);
      save.textContent = isSaved ? '★' : '☆';
    });
    document.querySelectorAll('[data-results-section]').forEach(section => { section.hidden = !section.querySelector('.card:not([hidden])'); });
    count.textContent = `${visible} of ${cards.length} experiences${selected === 'saved' ? ' · saved on this browser' : ''}`;
    empty.hidden = visible > 0;
    empty.textContent = selected === 'saved' && saved.size === 0 ? 'Tap a star on an experience to save it here.' : 'No worlds match that search. Try another word or choose All experiences.';
  }
  filters.forEach(button => button.addEventListener('click', () => {
    selected = button.dataset.filter;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    update();
  }));
  search.addEventListener('input', update);
  cards.forEach(card => card.querySelector('.save').addEventListener('click', () => {
    if (saved.has(card.id)) saved.delete(card.id); else saved.add(card.id);
    try { localStorage.setItem(storageKey, JSON.stringify([...saved])); } catch (_) { /* Keep this session's list. */ }
    update();
  }));
  document.querySelectorAll('[data-show]').forEach(link => link.addEventListener('click', () => {
    selected = link.dataset.show; search.value = '';
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === selected)));
    update();
  }));
  document.querySelector('#surprise').addEventListener('click', () => {
    let options = cards.filter(card => !card.hidden && !['reflections', 'koi', 'lumen'].includes(card.id));
    if (!options.length) options = cards.filter(card => !card.hidden);
    if (!options.length) { count.textContent = 'Choose All experiences or clear your search to find a surprise.'; return; }
    const card = options[Math.floor(Math.random() * options.length)];
    card.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    cards.forEach(c => c.classList.remove('trip-glow'));
    card.classList.add('trip-glow');
    card.querySelector('h3').focus({ preventScroll: true });
  });
  document.querySelectorAll('[data-enhanced]').forEach(element => { element.hidden = false; });
  document.querySelectorAll('img').forEach(img => img.addEventListener('error', () => { img.hidden = true; }));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
    }), { rootMargin: '80px 0px', threshold: 0.01 });
    cards.forEach(card => observer.observe(card));
  }
  update();
})();
