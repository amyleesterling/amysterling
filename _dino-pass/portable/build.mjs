import {copyFile, cp, mkdir, readFile, realpath, writeFile} from 'node:fs/promises';
import {basename, dirname, join, resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {players} from '../build.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const service = dirname(here);
const site = dirname(service);
const vr = join(site,'vr');

export async function build(target) {
  const output = join(await realpath(dirname(resolve(target))),basename(resolve(target)));
  const source = await realpath(site);
  if (output === source || output.startsWith(source + sep)) throw Error('Build outside the public repository.');
  // Refuse to merge into a stale build or accidentally include a secret or database.
  await mkdir(output);
  const art = join(output,'public','art');
  const media = join(output,'media','vr');
  await mkdir(art,{recursive:true});
  await mkdir(join(output,'portable'));
  await mkdir(join(media,'cretaceous','assets'),{recursive:true});
  await mkdir(join(media,'images','worlds'),{recursive:true});

  for (const file of ['package.json','package-lock.json','README.md']) {
    await copyFile(join(here,file),join(output,file));
  }
  for (const file of ['host.mjs','devices.mjs']) {
    await copyFile(join(here,file),join(output,'portable',file));
  }
  await copyFile(join(here,'start.mjs'),join(output,'server.mjs'));
  for (const file of ['gate.mjs','pages.mjs','checkout.mjs']) {
    await copyFile(join(service,file),join(output,file));
  }
  await writeFile(join(output,'players.mjs'),'export default ' + JSON.stringify(await players()) + ';\n');
  const css = await readFile(join(service,'pass.css'),'utf8');
  await writeFile(join(output,'public','pass.css'),
    css.replaceAll('https://amysterling.org/vr/nursery/assets/brand/', '/art/'));
  for (const file of ['sunny-face-64.png','sunny-face.webp','body.woff2','regular.woff2',
      'dmsans-OFL.txt','fraunces-OFL.txt']) {
    await copyFile(join(vr,'nursery','assets','brand',file),join(art,file));
  }
  for (const file of ['cretaceous.webp','nursery.webp']) {
    await copyFile(join(vr,'images','worlds',file),join(art,file));
    await copyFile(join(vr,'images','worlds',file),join(media,'images','worlds',file));
  }

  // The legacy Cretaceous visit supplies a handful of engine dependencies.
  // Never copy any old or current HTML player into a static directory.
  for (const file of ['enter.js','score-player.js','cretaceous/field.js','cretaceous/botany.js']) {
    await copyFile(join(vr,file),join(media,file));
  }
  for (const file of ['three.module.js','GLTFLoader.js','BufferGeometryUtils.js','THREE-LICENSE.txt',
      'fern.glb','sunrise.png','bark_brown_02.jpg']) {
    const path = join('cretaceous','assets',file);
    await copyFile(join(vr,path),join(media,path));
  }
  for (const name of ['trex','nursery']) {
    await cp(join(vr,name),join(media,name),{recursive:true,filter:path=>{
      const file = basename(path);
      return !file.startsWith('.') && !file.startsWith('check_') && !['main.js','ride.js'].includes(file)
        && (!file.includes('.') || /\.(js|css|svg|webp|png|woff2|glb|mp3|wav|jpg|webmanifest|txt)$/.test(file));
    }});
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) throw Error('Provide a new output path outside the site.');
  await build(process.argv[2]);
}
