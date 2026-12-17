// Run from a clean, reviewed checkout after verifying live fulfillment.
// Preparing a local branch is separate from publishing it to GitHub Pages.
import {readFile, writeFile, mkdir, access, rename} from 'node:fs/promises';
import {dirname, resolve, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const host = process.env.PASS_ORIGIN || 'https://soph-coco-dino-safari.vercel.app';
if (new URL(host).origin !== host || !host.startsWith('https://')) throw Error('Use an HTTPS origin without a trailing slash.');
const entries = {trex:'main.js',nursery:'ride.js'};

export function entrance(name) {
  const title = name === 'trex' ? 'The T. rex family' : 'Baby Dinosaur Zoo';
  const art = name === 'trex' ? 'cretaceous' : 'nursery';
  const url = host + '/vr/' + name + '/';
  // In the VR gallery use a poster and move checkout to a top-level page.
  // WebXR, Stripe and the pass cookie all need a first-party browser tab.
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${title} · Dino Safari</title>
<meta property="og:image" content="https://amysterling.org/vr/images/worlds/${art}.webp">
<style>
body{margin:0;display:grid;min-height:100vh;place-items:center;text-align:center;background:linear-gradient(#05241b30,#04201dba),url(../images/worlds/${art}.webp) center/cover #052e25}
a{border-radius:12px;background:#ffce63;padding:14px 20px;color:#0c352b;text-decoration:none;font:700 clamp(16px,3vw,22px) system-ui;box-shadow:0 5px 20px #0004}
</style></head><body>
<a href="${url}" target="_top">Open ${title} ↗</a>
<script>
const target = new URL(document.querySelector('a').href);
const query = new URLSearchParams(location.search);
for (const key of ['stop','view','scene','guide','map','score','show','style','compare','travel']) {
 const value = query.get(key);
 if (/^[a-z0-9_-]{1,50}$/i.test(value || '')) target.searchParams.set(key,value);
}
document.querySelector('a').href=target;
if (self === top) location.replace(target);
</script></body></html>\n`;
}

export async function cutover(root, request=fetch) {
  const status = await request(host + '/pass/status', {redirect:'error',cache:'no-store'});
  if (!status.ok || (await status.json()).checkout !== true) {
    throw Error('Checkout is disabled. Leave both current public players in place.');
  }
  for (const [name, file] of Object.entries(entries)) {
    const from = join(root,'vr',name);
    for (const item of [file,'index.html']) await access(join(from,item));
    const html = await readFile(join(from,'index.html'),'utf8');
    if (!html.includes(file) || !html.includes('id="world"')) throw Error('Review the ' + name + ' entry first');
    const response = await request(host + '/vr/' + name + '/', {redirect:'error',cache:'no-store'});
    const gate = await response.text();
    if (!response.ok || gate.includes('id="world"') || !gate.includes('action="/pass/checkout"')) {
      throw Error('Checkout did not protect ' + name);
    }
  }
  // GitHub Pages excludes underscore-prefixed source folders. Keep these
  // out of public web output even if the site generator changes later.
  const privateDir = join(root,'_dino-pass','players');
  await mkdir(privateDir);
  for (const [name, file] of Object.entries(entries)) {
    const from = join(root,'vr',name), to = join(privateDir,name);
    await mkdir(to);
    for (const item of [file,'index.html']) await rename(join(from,item),join(to,item));
    await writeFile(join(from,'index.html'),entrance(name),{flag:'wx'});
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await cutover(resolve(here,'..'));
