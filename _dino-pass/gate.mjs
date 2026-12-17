import {passes, newCode, readCode, paymentURL, returnCode} from './checkout.mjs';
import {page, destination} from './pages.mjs';

const session = '__Host-safari';
const pending = '__Host-checkout';
const seed = '__Host-visit';
const device = '__Host-safari-device';
const month = 30 * 86400;
const player = /^\/vr\/(trex|nursery)\/(?:index\.html)?$/;
const readCookies = request => Object.fromEntries((request.headers.get('Cookie') || '')
  .split(';').map(pair => pair.trim().split('=')));
export const savedCode = req => readCode(readCookies(req)[session]);
const cookie = (name, value, age) =>
  name + '=' + value + '; Secure; HttpOnly; Path=/; SameSite=Lax; Max-Age=' + age;

export function gate({origin, players, sales=false, localArt=false, devices, ...config}) {
  const store = passes(config);
  return async function serve(req) {
    const url = new URL(req.url);
    const path = url.pathname;
    const pairing = devices && path === '/pass/device';
    const approving = devices && path === '/pass/approve';
    if (path === '/pass/stripe') return store ? store.webhook(req) : new Response(null,{status:503});
    const get = req.method === 'GET' || req.method === 'HEAD';
    const match = player.exec(path);
    const headers = new Headers({
      'Cache-Control':'private, no-store, max-age=0',
      'Vercel-CDN-Cache-Control':'no-store',
      'Referrer-Policy':'same-origin',
      'X-Content-Type-Options':'nosniff',
      'X-Frame-Options':'DENY',
      'Content-Type':'text/html; charset=utf-8',
      'Vary':'Cookie'
    });
    const respond = (body, status=200) => new Response(req.method === 'HEAD' ? null : body, {headers, status});
    const redirect = location => {
      headers.set('Location',location);
      return respond('',303);
    };
    const set = (name,value='',age=0) => headers.append('Set-Cookie',cookie(name,value,age));
    if (!get && req.method !== 'POST') return respond('Method not allowed',405);
    // Check again on form submission, even if the customer had an open
    // checkout page when the store or Stripe settings changed.
    const ready = !!store && sales && await store.verified().catch(()=>false);
    if (path === '/pass/status' && get) {
      headers.set('Content-Type','application/json');
      return respond(JSON.stringify({checkout:ready}));
    }
    if (get && /^\/vr\/(trex|nursery)$/.test(path)) return redirect(path + '/' + url.search);
    if (get && !match && !pairing && !['/','/pass','/pass/','/pass/complete'].includes(path)) return respond('Not found',404);
    let form;
    if (!get) {
      if (req.headers.get('Origin') !== origin) return respond('Wrong origin',403);
      if (!req.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) {
        return respond('Form required',415);
      }
      if (+req.headers.get('Content-Length') > 2048) return respond('Form too large',413);
      const body = await req.text();
      if (body.length > 2048) return respond('Form too large',413);
      form = new URLSearchParams(body);
      if (path === '/pass/forget') {
        set(session); set(pending); set(seed);
        if (devices) {
          devices.cancel(readCode(readCookies(req)[device]));
          set(device);
        }
        return redirect('/pass');
      }
      if (!pairing && !approving && !['/pass/restore','/pass/checkout','/pass/cancel'].includes(path)) return respond('Not found',404);
    }

    const jar = readCookies(req);
    const token = savedCode(req);
    const receiver = devices && readCode(jar[device]);
    const [waiting, encoded] = (jar[pending] || '').split('.');
    const secret = readCode(waiting);
    let next = destination(match ? path + url.search : form?.get('to') || url.searchParams.get('to') || '');
    if (secret && !form && !match && encoded) next = destination(Buffer.from(encoded,'base64url').toString());
    const remember = code => set(pending, code + '.' + Buffer.from(next).toString('base64url'),month);
    const show = (options={}, status) => {
      headers.set('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self' https://amysterling.org; font-src 'self' https://amysterling.org; form-action 'self' https://buy.stripe.com https://checkout.stripe.com; base-uri 'none'; frame-ancestors 'none'");
      return respond(page({next,ready,localArt,returning:!!store,pairOrigin:devices && store && origin, ...options}),status);
    };
    const admit = code => {
      set(session, code, 12 * month);
      set(pending); set(seed);
      if (receiver) { devices.cancel(receiver); set(device); }
      return redirect('/pass?to=' + encodeURIComponent(next));
    };
    const recover = () => show({notice:'We couldn’t confirm your pass yet.',retry:next},503);

    // Strip the Stripe return parameter before rendering any resources.
    // This only starts a lookup. The redirect itself never grants a pass.
    if (path === '/pass/complete' && url.searchParams.has('session_id')) {
      const receipt = returnCode(url.searchParams.get('session_id'));
      if (receipt) remember(receipt);
      return redirect('/pass/complete');
    }
    if (!store) return (secret || token) ? recover() : show({}, get ? 200 : 503);
    try {
      if (token && await store.active(token)) {
        if (match && get) return respond(players[match[1]]);
        if (approving) {
          const hash = devices.claim(form.get('number'));
          if (!hash || !(await store.approveDevice(token,hash))) {
            return show({code:token,approve:true,notice:'Check the number on your other screen. It may have expired.'},422);
          }
          return show({code:token,notice:'Device connected. Both adventures will open on your other screen.'});
        }
        return show({code:token});
      }
      if (jar[session]) set(session);
      if (approving) return show({restore:true,notice:'Restore your own pass before connecting a device.'},403);
      if (secret && await store.active(secret)) return admit(secret);
      if (receiver && await store.active(receiver)) return admit(receiver);
      if (path === '/pass/restore') {
        const code = readCode(form.get('code'));
        if (code && await store.active(code)) return admit(code);
        return show({restore:true,notice:'That code didn’t match an active pass. Check the code or try again in a minute.'},422);
      }
      if (path === '/pass/cancel') {
        set(pending);
        return redirect(next);
      }
      if (secret) {
        const checks = Number(url.searchParams.get('check')) || 0;
        return show({retry:'/pass/complete',waiting:true,checks:Math.max(0,Math.floor(checks))});
      }
      if (pairing) {
        const number = devices.number(receiver);
        if (get) {
          if (number) return show({number});
          return show({restore:true,notice:'This number expired. Request a new one on this device.'});
        }
        if (form.get('cancel')) {
          devices.cancel(receiver);
          set(device);
          return redirect(next);
        }
        if (!number) {
          const code = newCode();
          if (!devices.begin(code)) return show({restore:true,notice:'Please try again in a few minutes or use your pass code.'},503);
          set(device,code,360);
        }
        return redirect('/pass/device?to=' + encodeURIComponent(next));
      }
      if (path === '/pass/checkout') {
        if (!ready) return show({},503);
        if (form.get('adult') !== 'yes') return show({notice:'A parent or guardian needs to confirm before checkout.'},400);
        const code = readCode(jar[seed]);
        if (!code) {
          set(seed,newCode(),3600);
          return show({notice:'Please allow cookies in this browser, then confirm once more.'},400);
        }
        remember(code);
        set(seed);
        return redirect(paymentURL(code));
      }
      if (path === '/pass/complete') {
        return show({notice:'No checkout was found in this browser.',retry:'/pass'},409);
      }
      if (ready && !readCode(jar[seed])) set(seed,newCode(),3600);
      const notice = jar[session] ? 'This pass is no longer active. Restore another pass or contact visitor help.' : '';
      return show({notice});
    } catch {
      // Storage errors never grant access, erase a code or invite a repeat charge.
      return recover();
    }
  };
}
