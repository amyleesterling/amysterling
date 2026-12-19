// Older cached landing pages can still load this script while the new
// game pages propagate. Send them directly to the full, free safari.
(() => {
  const page = document.currentScript.dataset.entry;
  const route = page === 'trex' ? 'trex' : 'nursery';
  const url = new URL('https://soph-coco-dino-safari.vercel.app/vr/' + route + '/');
  url.search = location.search;
  url.hash = location.hash;
  location.replace(url.href);
})();
