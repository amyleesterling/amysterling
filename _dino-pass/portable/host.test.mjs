import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import Stripe from 'stripe';

process.env.STRIPE_DINO_LINK_URL='https://buy.stripe.com/FixtureNotAPaymentLink';
const {host,openRecords}=await import('./host.mjs');
const {deviceRequests}=await import('./devices.mjs');
const {paymentLink,newCode,proof}=await import('../checkout.mjs');

const origin = 'https://safari.example';
const secret = 'whsec_' + randomBytes(24).toString('hex');
const link = 'plink_fixture';
const players = {trex:'Family player',nursery:'Safari player'};
const config = {origin,players,secret,link,sales:true};
const id = 'cs_live_fixturepurchase';
const payment_intent = 'pi_fixturepurchase';
const media = '/vr/nursery/sample.glb';

test('a device number is one use, expires after five minutes and can be cancelled',()=>{
  let time=0;
  const devices = deviceRequests(()=>time);
  const secret = newCode();
  assert.ok(devices.begin(secret));
  const pin = devices.number(secret);
  assert.match(pin,/^[0-9]{8}$/);
  assert.equal(devices.number(newCode()),undefined);
  assert.equal(devices.claim(pin),proof(secret));
  assert.equal(devices.claim(pin),undefined);
  devices.begin(secret);
  const cancelled = devices.number(secret);
  devices.cancel(secret);
  assert.equal(devices.claim(cancelled),undefined);
  devices.begin(secret);
  const expired = devices.number(secret);
  time = 300000;
  assert.equal(devices.claim(expired),undefined);
  assert.equal(devices.number(secret),undefined);
});

test('invalid origin or missing storage cannot start sales',()=>{
  for (const o of [undefined,'http://safari.example','https://safari.example/','https://safari.example/path']) {
    assert.throws(()=>host('.', {...config,origin:o}),/PASS_ORIGIN/);
  }
  assert.throws(()=>host('.',config),/database/);
});

test('signed purchase survives restart, protects assets and can be revoked while sales are paused',async t=>{
  const root = await mkdtemp(join(tmpdir(),'safari-'));
  const db = join(root,'private.sqlite');
  let server,records,base;
  const stop = async()=>{
    if (server?.listening) {
      server.close();
      await once(server,'close');
    }
    records?.close();
    records=null;
  };
  t.after(async()=>{await stop();await rm(root,{recursive:true,force:true})});
  await mkdir(join(root,'public','art'),{recursive:true});
  await mkdir(join(root,'media','vr','nursery'),{recursive:true});
  await writeFile(join(root,'public','art','sunny-face.webp'),'icon');
  await writeFile(join(root,'media',media),'glTF-example');
  const start = async sales=>{
    records = openRecords(db);
    server = host(root,{...config,records,sales});
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    base = 'http://127.0.0.1:' + server.address().port;
  };
  const get = (path,headers={})=>fetch(base+path,{headers,redirect:'manual'});
  const post = (path,body,headers={})=>fetch(base+path,{method:'POST',body,headers,redirect:'manual'});
  const cookie = (response,name)=>response.headers.getSetCookie()
    .find(value=>value.startsWith('__Host-'+name+'=')).split(';')[0];
  const send = async (type,object)=>{
    const payload = JSON.stringify({type,livemode:true,object:'event',data:{object}});
    const signature = Stripe.webhooks.generateTestHeaderString({payload,secret});
    const res = await post('/pass/stripe',payload,{'Stripe-Signature':signature});
    assert.equal(res.status,200);
  };

  await start(false);
  const saleDetails = {livemode:true,mode:'payment',status:'complete',payment_status:'paid',
    payment_link:link,currency:'usd',amount_subtotal:499,amount_total:499,
    total_details:{amount_discount:0,amount_shipping:0,amount_tax:0}};
  await send('checkout.session.completed',{...saleDetails,id:'cs_live_validationcharge',payment_intent:'pi_merchantcheck'});
  assert.deepEqual(await (await get('/pass/status')).json(),{checkout:false});
  await stop();
  await start(true);
  assert.deepEqual(await (await get('/pass/status')).json(),{checkout:true});
  for (const path of ['/server.mjs','/private.sqlite','/players.mjs','/media'+media,'/art/../gate.mjs']) {
    assert.equal((await get(path)).status,404,path);
  }
  assert.equal((await get('/vr/nursery/guide.html')).headers.get('location'),'https://amysterling.org/vr/nursery/guide.html');
  assert.equal(await (await get('/art/sunny-face.webp')).text(),'icon');
  assert.equal((await get(media)).status,403);
  assert.equal((await post('/pass/stripe','unsigned')).status,400);
  assert.equal((await post('/pass/restore','x'.repeat(2049))).status,413);
  const locked = await get('/vr/nursery/?source=quest');
  assert.match(await locked.text(),/Unlock both for \$4\.99/);
  const sale = await post('/pass/checkout',new URLSearchParams({adult:'yes',to:'/vr/nursery/'}),
    {origin,cookie:cookie(locked,'visit')});
  assert.equal(sale.status,303);
  const destination = new URL(sale.headers.get('location'));
  assert.equal(destination.origin + destination.pathname,paymentLink);
  const client_reference_id = destination.searchParams.get('client_reference_id');
  assert.match(client_reference_id,/^dino_[a-f0-9]{64}$/);
  const pending = cookie(sale,'checkout');
  assert.match(await (await get('/pass/complete',{cookie:pending})).text(),/Check your pass/);
  const purchase = {...saleDetails,id,payment_intent,client_reference_id};
  await send('checkout.session.completed',purchase);
  const admitted = await get('/pass/complete',{cookie:pending});
  assert.equal(admitted.status,303);
  assert.equal(admitted.headers.get('location'),'/pass?to=%2Fvr%2Fnursery%2F');
  const headers = {cookie:cookie(admitted,'safari')};
  await stop();
  await start(false);

  assert.deepEqual(await (await get('/pass/status')).json(),{checkout:false});
  assert.doesNotMatch(await (await get('/pass')).text(),/action="\/pass\/checkout"/);
  for (const [name,body] of Object.entries(players)) {
    assert.equal(await (await get('/vr/'+name+'/',headers)).text(),body);
  }
  const partial = await get(media,{...headers,range:'bytes=0-3'});
  assert.equal(partial.status,206);
  assert.match(partial.headers.get('cache-control'),/private/);
  assert.equal(await partial.text(),'glTF');
  assert.equal((await get('/vr/nursery/ride.js',headers)).status,404);
  const returned = await get('/pass/complete?session_id='+id);
  assert.equal(returned.headers.get('location'),'/pass/complete');
  const direct = await get('/pass/complete',{cookie:cookie(returned,'checkout')});
  assert.equal(direct.status,303);
  const second = {cookie:cookie(direct,'safari')};
  assert.equal(await (await get('/vr/trex/',second)).text(),players.trex);

  const to = '/vr/nursery/?stop=tyrannosaurus-rex';
  const connect = await post('/pass/device',new URLSearchParams({to}),{origin});
  assert.equal(connect.status,303);
  const location = connect.headers.get('location');
  const waiting = {cookie:cookie(connect,'safari-device')};
  const screen = await (await get(location,waiting)).text();
  const number = screen.match(/<output class="number">([\d ]+)<\/output>/)[1];
  const approve = sender=>post('/pass/approve',new URLSearchParams({number}),{origin,...sender});
  assert.equal((await approve(waiting)).status,403);
  assert.equal((await approve({...headers,origin:'https://elsewhere.example'})).status,403);
  assert.equal((await get(media,waiting)).status,403);
  assert.match(await (await approve(headers)).text(),/Device connected/);
  assert.equal((await approve(headers)).status,422);
  assert.doesNotMatch(await (await get(location)).text(),/Your safari pass/);
  const approved = await get(location,waiting);
  assert.equal(approved.headers.get('location'),'/pass?to='+encodeURIComponent(to));
  const headset = {cookie:cookie(approved,'safari')};
  assert.notEqual(headset.cookie,headers.cookie);
  assert.equal(await (await get('/vr/nursery/',headset)).text(),players.nursery);
  await send('charge.refunded',{livemode:true,payment_intent});
  await send('checkout.session.completed',purchase);
  for (const device of [headers,second,headset]) {
    for (const name of Object.keys(players)) {
      assert.match(await (await get('/vr/'+name+'/',device)).text(),/no longer active/);
    }
    assert.equal((await get(media,device)).status,403);
  }
});
