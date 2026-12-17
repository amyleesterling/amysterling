import {price, formatCode} from './checkout.mjs';

const park = 'https://amysterling.org/vr';
const guide = park + '/nursery/guide.html';
const escape = value => value.replaceAll('&','&amp;').replaceAll('"','&quot;')
  .replaceAll('<','&lt;').replaceAll('>','&gt;');

export function destination(value) {
  // Carry the requested view through checkout. Never accept an arbitrary
  // return URL, embedded gallery mode or launcher parameters.
  if (!/^\/vr\/(trex|nursery)\/(index\.html)?(\?|$)/.test(value)) return '/vr/trex/';
  const [path, search] = value.split('?');
  const params = new URLSearchParams(search);
  const clean = new URLSearchParams();
  for (const name of ['view','stop','scene','guide','map','score','show','style','compare','travel']) {
    const option = params.get(name);
    if (/^[a-z\d_-]{1,50}$/i.test(option || '')) clean.set(name, option);
  }
  return path.replace('index.html','') + (clean.size ? '?' + clean : '');
}

function photos(safari, worlds) {
  const views = [
    ['cretaceous','Amber and her young at the water’s edge','The T. rex family'],
    ['nursery','Two young Triceratops nuzzling their parent','The full Jeep safari']
  ];
  if (safari) views.reverse();
  return views.map(([picture, alt, text]) => `<figure>
    <img src="${worlds}/${picture}.webp" alt="${alt}">
    <figcaption>${text}</figcaption></figure>`).join('');
}

function ticket(next, ready, restore, returning, pairOrigin) {
  const to = `<input type="hidden" name="to" value="${escape(next)}">`;
  return `<h1>Dino Safari</h1>
    <p class="offer">One web pass opens both adventures.</p>
    <p>Help Honey hatch, hear Cobalt roar and follow the T.&nbsp;rex family to the beach. Then ride the Jeep to meet all 19 prehistoric families.</p>
    ${ready ? `<form method="post" action="/pass/checkout">
      ${to}<label class="adult"><input type="checkbox" name="adult" value="yes" required>
        <span>I’m a parent or guardian.</span></label>
      <button class="primary">Unlock both for ${price}</button>
      <p class="fine">One payment in USD, plus applicable tax. No subscription. Stripe will show NEURON at checkout.</p>
    </form>` : `<div class="waiting"><strong>${price} USD · One-time purchase</strong>
      <p>Checkout isn’t open yet. Meet the animals in the free illustrated guide while you wait.</p>
      <a class="primary" href="${guide}">Explore the field guide</a></div>`}
    ${returning ? `<details ${restore ? 'open' : ''}>
      <summary>Already have a pass?${pairOrigin ? ' Connect a device' : ''}</summary>
      ${pairOrigin ? `<form action="/pass/device" method="post">
        ${to}<p>On a headset? Use your phone to connect this browser without typing your long pass code.</p>
        <button class="secondary">Connect with my phone</button>
      </form>` : ''}
      <form action="/pass/restore" method="post">
        ${to}<label for="code">Enter the code you saved after checkout.</label>
        <input id="code" name="code" autocomplete="off" spellcheck="false" minlength="30" maxlength="55" required>
        <button class="secondary">Restore my pass</button>
      </form>
      <a href="mailto:Hello@sophieandcora.com?subject=Dino%20Safari%20pass">Get help with a lost code</a>
    </details>` : ''}
    <p class="note">For phones, computers and compatible headset browsers. The pass covers the web version only.</p>`;
}

function connect(next, number, origin) {
  return `<h1>Connect this device</h1>
    <p class="offer">Use the phone or computer with your pass.</p>
    <p>Go to <strong class="pass-url">${escape(new URL(origin).host)}/pass</strong>. Choose <strong>Add a device</strong> and enter this number.</p>
    <output class="number">${number.slice(0,4)} ${number.slice(4)}</output>
    <p>This number works for five minutes. Keep this page open while you connect.</p>
    <a class="primary" href="/pass/device?to=${encodeURIComponent(next)}">Check connection</a>
    <form method="post" action="/pass/device">
      <input type="hidden" name="to" value="${escape(next)}">
      <button class="cancel" name="cancel" value="yes">Cancel</button>
    </form>`;
}

function passport(next, code, pairOrigin, approve) {
  const safari = next.startsWith('/vr/nursery/');
  return `<h1>Your safari pass</h1>
    <p class="offer">Both adventures are yours.</p>
    <p>Save this private code for another device or browser. Anyone with the code can use the pass.</p>
    <code>${formatCode(code)}</code>
    <a class="primary" href="${escape(next)}">${safari ? 'Start the Jeep safari' : 'Visit the T. rex family'}</a>
    <a class="secondary" href="${safari ? '/vr/trex/' : '/vr/nursery/'}">${safari ? 'Visit the T. rex family' : 'Start the Jeep safari'}</a>
    ${pairOrigin ? `<details ${approve ? 'open' : ''}><summary>Add a device</summary>
      <p>In the other browser, open Dino Safari and choose <strong>Already have a pass?</strong> then <strong>Connect with my phone</strong>.</p>
      <form action="/pass/approve" method="post">
        <input type="hidden" name="to" value="${escape(next)}">
        <label for="number">Only enter the eight digits shown on your own device. It will get access to both visits.</label>
        <input id="number" name="number" inputmode="numeric" autocomplete="off" minlength="8" maxlength="10" required>
        <button class="secondary">Approve device</button>
      </form></details>` : ''}
    <details><summary>Using a shared device?</summary><p>Keep your code before removing this pass from the browser.</p>
    <form action="/pass/forget" method="post"><button class="secondary">Remove from this device</button></form></details>`;
}

export function page({next, ready, code, notice, restore, retry, returning, waiting, checks, localArt, pairOrigin, number, approve}) {
  const safari = next.startsWith('/vr/nursery/');
  const brand = localArt ? '/art' : park + '/nursery/assets/brand';
  const worlds = localArt ? '/art' : park + '/images/worlds';
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#092f29"><meta name="robots" content="noindex">
${waiting && checks<6 ? '<meta http-equiv="refresh" content="4;url=/pass/complete?check='+(checks+1)+'">' : ''}
${number ? '<meta http-equiv="refresh" content="5">' : ''}
<title>Dino Safari web pass · Baby Dinosaur Zoo</title>
<link rel="icon" href="${brand}/sunny-face-64.png">
<link rel="stylesheet" href="/pass.css">
</head><body>
<header><a class="brand" href="/pass"><img alt="" width="53" height="48" src="${brand}/sunny-face.webp">Baby Dinosaur Zoo</a>
<a class="guide" href="${guide}">Field guide ↗</a></header>
<main>
  <div class="pictures">${photos(safari, worlds)}</div>
  <section>
    <div class="eyebrow">Web pass &nbsp; · &nbsp; For grown-ups</div>
    ${notice ? `<p role="alert">${escape(notice)}</p>` : ''}
    ${number ? connect(next,number,pairOrigin) : retry ? `<h1>Check your pass</h1>
      <p>We’re waiting for payment confirmation. If you’ve paid, please don’t pay again. Some bank payments take a few days.</p>
      <a class="primary" href="${escape(retry)}">Check again</a>
      <a class="secondary" href="mailto:Hello@sophieandcora.com?subject=Dino%20Safari%20pass">Get help</a>
      ${waiting ? `<form method="post" action="/pass/cancel">
        <input type="hidden" name="to" value="${escape(next)}">
        <button class="cancel">I left checkout without paying</button>
      </form>` : ''}` :
    code ? passport(next,code,pairOrigin,approve) : ticket(next,ready,restore,returning,pairOrigin)}
  </section>
</main>
<details class="data"><summary>How the web pass uses your information</summary>
<p>Stripe handles payment and sends us confirmation. The pass service stores one-way codes for purchases and reversals in private storage. These let us restore a pass or remove access after a refund or dispute. The pass records contain no card details or email addresses.</p>
<p>We use secure browser cookies during checkout and to remember the pass for up to 360 days. Save your restore code before clearing site data or removing a pass on a shared device. Read <a href="https://stripe.com/privacy">Stripe’s privacy policy</a> or <a href="${park}/zoo/privacy/#contact">contact the studio</a>.</p></details>
<footer><span>Soph &amp; Coco Studios</span>
<nav><a href="${park}/zoo/support/">Help</a><a href="${park}/zoo/privacy/">Privacy</a></nav></footer>
</body></html>`;
}
