const artwork = document.querySelector('.journal-art');
const image = artwork?.querySelector('img');
if (image) {
  const reveal = () => artwork.classList.add('is-ready');
  if (image.complete) reveal();
  else { image.addEventListener('load', reveal, {once: true}); image.addEventListener('error', reveal, {once: true}); }
  if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    artwork.addEventListener('pointermove', event => {
      const bounds = artwork.getBoundingClientRect();
      artwork.style.setProperty('--art-pan', ((event.clientX - bounds.left) / bounds.width - .5) * 14 + 'px');
      artwork.style.setProperty('--art-x', ((event.clientY - bounds.top) / bounds.height - .5) * -4 + 'deg');
    });
    artwork.addEventListener('pointerleave', () => { artwork.style.removeProperty('--art-pan'); artwork.style.removeProperty('--art-x'); });
  }
}
