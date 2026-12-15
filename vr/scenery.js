(() => {
  'use strict';

  const hero = document.querySelector('.feature');
  const motionButton = document.querySelector('#motion');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  let visible = true;

  function updateAnimation() {
    const playing = !paused && visible && !document.hidden;
    hero.classList.toggle('scenery-playing', playing);
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.title = paused ? 'Play scenery' : 'Pause scenery';
    motionButton.querySelector('span').textContent = motionButton.title;
  }

  motionButton.addEventListener('click', () => {
    paused = !paused;
    updateAnimation();
  });

  reducedMotion.addEventListener('change', () => {
    paused = reducedMotion.matches;
    updateAnimation();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      updateAnimation();
    });
    observer.observe(hero);
  }

  document.addEventListener('visibilitychange', updateAnimation);
  updateAnimation();
})();
