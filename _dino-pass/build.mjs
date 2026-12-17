import {mkdir, readFile, writeFile, copyFile, access} from 'node:fs/promises';
import {resolve, join, dirname} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here,'..');
const text = file => readFile(file,'utf8');

export async function players() {
  const output = {};
  for (const [name, controller] of [['trex','main.js'],['nursery','ride.js']]) {
    // Keep using the development players until the Pages cutover moves
    // these four files out of the publicly served directories.
    let folder = join(here,'players',name);
    try { await access(folder); } catch { folder = join(site,'vr',name); }
    let html = await text(join(folder,'index.html'));
    let js = await text(join(folder,controller));
    if (/<\/script/i.test(js)) throw Error('Unexpected script terminator in ' + controller);
    if (name === 'trex') {
      // The family page has a nursery base for the shared zoo assets.
      js = js.replaceAll("from './", "from '../trex/");
      html = html.replace('<h2 id="help-title">Meet the family</h2>',
        '$&<p><a href="/pass">My safari pass</a></p>');
    } else {
      html = html.replace('Visitor help</a>', '$& · <a href="/pass">My safari pass</a>');
    }
    const script = /<script type="module" src="[^"]+"([^>]*)><\/script>/;
    if (!script.test(html) || !html.includes('href="/pass"')) throw Error('Review ' + name + ' shell');
    output[name] = html.replace(script, (_, attrs) => '<script type="module"' + attrs + '>\n' + js + '\n</script>');
  }
  return output;
}

export async function build(output) {
  if (output === site || output.startsWith(site + '/')) throw Error('Build outside the public repository.');
  const api = join(output,'api');
  const assets = join(output,'public');
  await mkdir(api,{recursive:true});
  await mkdir(assets,{recursive:true});
  await copyFile(join(here,'pass.css'),join(assets,'pass.css'));
  for (const file of ['vercel.json','package.json','package-lock.json']) await copyFile(join(here,file),join(output,file));
  // Only pass.css is static. Player HTML and controllers are function
  // resources, never a JSON endpoint or public build output.
  await mkdir(join(output,'lib'),{recursive:true});
  for (const file of ['checkout.mjs','pages.mjs','gate.mjs','records.mjs']) {
    await copyFile(join(here,file),join(output,'lib',file));
  }
  await writeFile(join(output,'lib','players.mjs'), 'export default ' + JSON.stringify(await players()) + ';\n');
  await writeFile(join(api,'index.mjs'), `import {gate} from '../lib/gate.mjs';
import players from '../lib/players.mjs';
import {records} from '../lib/records.mjs';
const env = process.env;
const origin = env.PASS_ORIGIN || 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL;
const live = env.VERCEL_ENV === 'production' && (env.BLOB_STORE_ID || env.BLOB_READ_WRITE_TOKEN);
const serve = gate({origin,players,records:live ? records : null,
  secret:env.STRIPE_WEBHOOK_SECRET,link:env.STRIPE_DINO_LINK_ID,sales:env.DINO_SALES_ENABLED==='1'});

export function GET(req) { return serve(req); }
export function HEAD(req) { return serve(req); }
export function POST(req) { return serve(req); }
`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) throw Error('Provide a fresh output directory outside the site');
  await build(resolve(process.argv[2]));
}
