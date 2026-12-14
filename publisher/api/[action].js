import {Problem,origins} from '../lib/core.js';
import {authenticate,connection,setup,callback,upload,publishRequest} from '../lib/service.js';

export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store'); res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('Referrer-Policy','no-referrer');
  if(origins.has(req.headers.origin)) { res.setHeader('Access-Control-Allow-Origin',req.headers.origin); res.setHeader('Vary','Origin'); res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type'); res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS'); }
  const send=(status,data)=>res.status(status).json(data);
  try {
    if(req.method==='OPTIONS') { if(!origins.has(req.headers.origin)) throw new Problem(403,'Origin not allowed.'); return res.status(204).end(); }
    const action=req.query.action;
    if(action==='config' && req.method==='GET') return send(200,{googleClientId:process.env.GOOGLE_CLIENT_ID || '',configured:!!(process.env.GOOGLE_CLIENT_ID && process.env.OWNER_EMAIL)});
    if(action==='github-callback' && req.method==='GET') return res.redirect(303,await callback(req.query));
    if(action==='github-installed' && req.method==='GET') {
      const connected=await connection();
      if(!connected.ready) throw new Problem(428,'Select the amysterling repository to finish connecting your website.');
      return res.redirect(303,'https://amysterling.org/editor/?connected=1');
    }
    if(!['session','setup','photo','publish'].includes(action) || req.method!=='POST') throw new Problem(404,'Not found.');
    const user=await authenticate(req);
    const body=typeof req.body==='string'?JSON.parse(req.body):req.body || {};
    if(action==='session') { const c=await connection(); return send(200,{name:user.name,email:user.email,ready:c.ready}); }
    if(action==='setup') return send(200,await setup(user));
    if(action==='photo') return send(200,await upload(body,user));
    return send(200,await publishRequest(body,user));
  } catch(error) {
    // Do not log provider responses or credentials. Send only deliberate, user-safe errors.
    const status=error instanceof Problem ? error.status : 500;
    return send(status,{error:error instanceof Problem ? error.message : 'Publishing could not finish. Your draft is safe. Try again in a moment.'});
  }
}
