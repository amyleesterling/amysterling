import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import serveStatic from 'serve-static';
import {gate, savedCode} from '../gate.mjs';
import {passes} from '../checkout.mjs';
import {deviceRequests} from './devices.mjs';

export function openRecords(file) {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000; ' +
    'CREATE TABLE IF NOT EXISTS records (name TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT');
  const read = db.prepare('SELECT value FROM records WHERE name=?');
  const write = db.prepare('INSERT INTO records(name,value) VALUES(?,?) ' +
    'ON CONFLICT(name) DO UPDATE SET value=excluded.value');
  return {
    read:name=>read.get(name)?.value,
    write:(name,value)=>write.run(name,value),
    close:()=>db.close()
  };
}

const publicInfo = new Set(['/vr/','/vr/nursery/guide.html','/vr/nursery/map.html',
  '/vr/cretaceous/','/vr/zoo/privacy/','/vr/zoo/support/']);
const entry = /^\/vr\/(?:trex|nursery)(?:\/(?:index\.html)?)?$/;

// Only two explicitly populated directories ever serve files. The server,
// players, SQLite database and webhook configuration are outside both.
export function host(root,config) {
  const {origin} = config;
  if (!origin?.startsWith('https://') || new URL(origin).origin !== origin) {
    throw Error('Set PASS_ORIGIN to the public HTTPS origin without a trailing slash.');
  }
  const app = gate({...config,localArt:true,devices:deviceRequests()});
  const store = passes(config);
  if (config.sales && !store) throw Error('Configure the payment link, signature and pass database first.');
  const art = serveStatic(join(root,'public'),{redirect:false,index:false,dotfiles:'deny'});
  const media = serveStatic(join(root,'media'),{
    redirect:false,index:false,dotfiles:'deny',cacheControl:false,
    setHeaders:res=>res.setHeader('Cache-Control','private, no-cache')
  });
  return createServer(async(req,res)=>{
    const fail = status => {
      if (res.headersSent) return res.destroy();
      res.writeHead(status,{'Cache-Control':'no-store'});res.end();
    };
    try {
      if (!req.url.startsWith('/') || req.url.startsWith('//')) return fail(400);
      const url = new URL(origin + req.url);
      const path = url.pathname;
      res.setHeader('X-Content-Type-Options','nosniff');
      if (req.method === 'GET' || req.method === 'HEAD') {
        if (path === '/pass.css' || path.startsWith('/art/')) return art(req,res,()=>fail(404));
        if (publicInfo.has(path)) {
          res.writeHead(302,{Location:'https://amysterling.org' + path + url.search});res.end();return;
        }
        if (path.startsWith('/vr/') && !entry.test(path)) {
          const code = savedCode(new Request(url,{headers:req.headers}));
          if (!code || !store || !(await store.active(code))) return fail(403);
          return media(req,res,err=>fail(err?.status===416?416:404));
        }
      } else if (req.method !== 'POST') return fail(405);

      const limit = path === '/pass/stripe' ? 256000 : 2048;
      if (Number(req.headers['content-length']) > limit) return fail(413);
      let length=0;
      const chunks=[];
      for await (const chunk of req) {
        length+=chunk.length;
        if(length>limit)return fail(413);
        chunks.push(chunk);
      }
      const result = await app(new Request(url,{
        method:req.method,headers:req.headers,body:length ? Buffer.concat(chunks) : undefined
      }));
      const headers = Object.fromEntries(result.headers);
      const cookies = result.headers.getSetCookie();
      if (cookies.length) headers['set-cookie']=cookies;
      res.writeHead(result.status,headers);
      res.end(Buffer.from(await result.arrayBuffer()));
    } catch {
      // Don't write cookies, Stripe payloads, addresses or database paths to logs.
      fail(503);
    }
  });
}
