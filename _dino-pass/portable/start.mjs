import {fileURLToPath} from 'node:url';
import {resolve,sep} from 'node:path';
import {host,openRecords} from './portable/host.mjs';
import players from './players.mjs';

process.umask(0o077);
const root = fileURLToPath(new URL('./',import.meta.url));
const {PASS_ORIGIN, DINO_PASS_DB, STRIPE_WEBHOOK_SECRET, STRIPE_DINO_LINK_ID,
  DINO_SALES_ENABLED, PORT, HOST} = process.env;
if (DINO_PASS_DB && (DINO_PASS_DB !== resolve(DINO_PASS_DB) ||
    ['media','public'].some(folder=>DINO_PASS_DB.startsWith(resolve(root,folder)+sep)))) {
  throw Error('Use an absolute database path outside public and media folders.');
}
const records = DINO_PASS_DB && openRecords(DINO_PASS_DB);
const app = host(root,{
  origin:PASS_ORIGIN,players,records,secret:STRIPE_WEBHOOK_SECRET,
  link:STRIPE_DINO_LINK_ID,sales:DINO_SALES_ENABLED==='1'
});
app.listen(Number(PORT || 3000),HOST || '127.0.0.1');
for (const signal of ['SIGTERM','SIGINT']) process.once(signal,()=>{
  app.close(()=>{records?.close();process.exit(0)});
});
