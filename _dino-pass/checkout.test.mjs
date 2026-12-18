import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import Stripe from 'stripe';

process.env.STRIPE_DINO_LINK_URL='https://buy.stripe.com/FixtureNotAPaymentLink';
const {gate}=await import('./gate.mjs');
const {players}=await import('./build.mjs');
const {destination}=await import('./pages.mjs');
const {newCode, paymentLink, readCode}=await import('./checkout.mjs');

const origin = 'https://safari.example';
// Exercise the bundler with private-player stand-ins. Never put game
// controllers back into the public site to run server tests.
async function samplePlayers() {
  const {mkdtemp,mkdir,writeFile,rm}=await import('node:fs/promises');
  const {join}=await import('node:path');
  const {tmpdir}=await import('node:os');
  const root=await mkdtemp(join(tmpdir(),'zoo-test-'));
  try {
    for (const [name,file] of [['trex','main.js'],['nursery','ride.js']]) {
      const area=join(root,name);
      await mkdir(area);
      const help=name==='trex'?'<h2 id="help-title">Meet the family</h2>':'<a>Visitor help</a>';
      await writeFile(join(area,'index.html'),'<canvas id="world"></canvas>'+help+'<script type="module" src="'+file+'"></script>');
      await writeFile(join(area,file),"import {scene} from './scene.js';");
    }
    return await players(root);
  } finally { await rm(root,{recursive:true,force:true}); }
}
const games = await samplePlayers();
const secret = 'whsec_' + randomBytes(24).toString('hex');
const link = 'plink_fixture';
const id = 'cs_live_fixturesession';
const pi = 'pi_fixtureintent';
const checkout = '/pass/checkout';

function fixture(overrides={}) {
  const data = new Map(), cookies = new Map();
  const records = {
    async read(path) { return data.get(path); },
    async write(path,value) { data.set(path,value); }
  };
  const serve = gate({origin,secret,link,records,sales:true,players:games,...overrides});
  const session = {
    id,livemode:true,mode:'payment',status:'complete',payment_status:'paid', payment_intent:pi,
    payment_link:link,amount_subtotal:499,amount_total:499,currency:'usd',
    total_details:{amount_tax:0,amount_shipping:0,amount_discount:0}
  };
  async function deliver(type='checkout.session.completed', changes={}, event={}, signing={}) {
    const payload = JSON.stringify({type,object:'event',livemode:true,data:{object:{...session,...changes}},...event});
    const signature = Stripe.webhooks.generateTestHeaderString({payload,secret,...signing});
    const result = await serve(new Request(origin+'/pass/stripe',{
      method:'POST',headers:{'stripe-signature':signature},body:payload
    }));
    return result.status;
  }
  async function visit(path, body, source=origin) {
    const headers = {cookie:[...cookies].map(pair=>pair.join('=')).join('; '), origin:source};
    const init = body ? {headers, method:'POST', body:new URLSearchParams(body)} : {headers};
    const response = await serve(new Request(origin + path, init));
    assert.match(response.headers.get('cache-control'),/no-store/);
    for (const line of response.headers.getSetCookie()) {
      assert.match(line,/; Secure; HttpOnly; Path=\/; SameSite=Lax;/);
      const [name, value] = line.split(';')[0].split('=');
      if (value) cookies.set(name, value);
      else cookies.delete(name);
    }
    return {location:response.headers.get('location'),status:response.status,html:await response.text()};
  }
  const verify = () => deliver(undefined,{id:'cs_live_validationcharge',payment_intent:'pi_merchantcheck'});
  async function start(to='/vr/trex/?view=visit') {
    await verify();
    await visit(to);
    const result = await visit(checkout,{adult:'yes',to,amount:1,mode:'subscription'});
    assert.equal(result.status,303);
    assert.equal(result.location.split('?')[0],paymentLink);
    session.client_reference_id = new URL(result.location).searchParams.get('client_reference_id');
    assert.match(session.client_reference_id,/^dino_[0-9a-f]{64}$/);
    assert.ok(!result.location.includes(cookies.get('__Host-checkout').split('.')[0]));
  }
  return {visit,deliver,start,cookies,records,data,session,verify};
}

test('purchase disabled until every launch setting is present',async()=>{
  for (const value of [{secret:''},{link:''},{records:null},{sales:false}]) {
    const {visit}=fixture(value);
    const {html}=await visit('/vr/nursery/');
    assert.match(html,/Checkout isn’t open/);
    assert.doesNotMatch(html,/id="world"|action="\/pass\/checkout"/);
    assert.equal((await visit(checkout,{adult:'yes'})).status,503);
  }
});

test('the sales setting alone cannot expose checkout before a signed paid delivery or during an outage',async()=>{
  const {visit,verify,deliver,records} = fixture();
  const ready = async()=>JSON.parse((await visit('/pass/status')).html).checkout;
  assert.equal(await ready(),false);
  await deliver(undefined,{payment_link:'plink_another'});
  await deliver(undefined,{payment_status:'unpaid'});
  await deliver(undefined,{amount_subtotal:599,amount_total:599});
  assert.equal(await ready(),false);
  assert.equal((await visit(checkout,{adult:'yes'})).status,503);
  await verify();
  assert.equal(await ready(),true);
  await visit('/pass');
  const other = fixture({records,link:'plink_different'});
  assert.equal(JSON.parse((await other.visit('/pass/status')).html).checkout,false);
  const rotated = fixture({records,secret:'whsec_'+randomBytes(18).toString('hex')});
  assert.equal(JSON.parse((await rotated.visit('/pass/status')).html).checkout,false);
  records.read=async()=>{throw Error('storage unavailable')};
  assert.equal(await ready(),false);
  const stopped=await visit(checkout,{adult:'yes'});
  assert.equal(stopped.status,503);
  assert.equal(stopped.location,null);
});

test('direct entries, gallery, headset hint and fabricated returns are all gated',async()=>{
  const {visit,cookies} = fixture();
  cookies.set('__Host-safari','yes');
  for(const path of ['/vr/trex/','/vr/nursery/index.html','/vr/nursery/?source=quest',
    '/vr/nursery/?preview=1','/vr/trex/?success=1&session_id='+id,'/pass/complete?paid=true']) {
    const {html} = await visit(path);
    assert.doesNotMatch(html,/id="world"|<script|Your safari pass/);
    assert.match(html,/Web pass/);
  }
  for(const path of ['/vr/nursery/ride.js','/vr/trex/main.js','/lib/players.mjs']) {
    assert.equal((await visit(path)).status,404);
  }
});

test('requires an adult, cookies and a same-origin form. Returns to the same view after cancellation',async()=>{
  const {visit,start,verify} = fixture();
  await verify();
  assert.equal((await visit(checkout,{adult:'yes'},'https://other.example')).status,403);
  assert.equal((await visit(checkout,{adult:'yes'})).status,400);
  assert.equal((await visit(checkout,{amount:4})).status,400);
  await start();
  assert.equal((await visit(checkout,{adult:'yes'})).location,null);
  assert.match((await visit('/pass')).html,/don’t pay again/);
  assert.equal((await visit('/pass/cancel',{to:'/vr/trex/?view=visit'})).location,'/vr/trex/?view=visit');
  assert.match((await visit('/pass')).html,/Unlock both for \$4.99/);
});

test('one paid event opens both complete players. A private code restores after forgetting',async()=>{
  const {visit,cookies,start,deliver,data} = fixture();
  await start('/vr/nursery/?stop=triceratops&view=jeep&preview=1');
  const before = data.size;
  assert.match((await visit('/pass/complete')).html,/waiting for payment/);
  assert.equal(await deliver(),200);
  assert.equal(await deliver(),200);
  assert.equal(data.size,before+2);
  const success = await visit('/pass/complete');
  assert.equal(success.status,303);
  assert.ok(!success.location.includes(id));
  assert.ok(!cookies.has('__Host-checkout'));
  const pass = await visit(success.location);
  assert.match(pass.html,/href="\/vr\/nursery\/\?view=jeep&amp;stop=triceratops"/);
  const code = pass.html.match(/<code>([^<]+)<\/code>/)[1];
  assert.equal(readCode(code).length,30);
  for (const value of [readCode(code),id,pi,secret]) assert.ok(!JSON.stringify([...data]).includes(value));
  for(const player of ['trex','nursery']) {
    const result=await visit('/vr/'+player+'/');
    assert.match(result.html,/id="world"/);
    assert.match(result.html,/My safari pass/);
    assert.match(result.html,/import .* from /);
    assert.doesNotMatch(result.html,/<script type="module" src=|Unlock both/);
  }
  await visit('/pass/forget',{});
  assert.equal(cookies.size,0);
  assert.match((await visit('/vr/nursery/')).html,/Unlock both for \$4.99/);
  assert.equal((await visit('/pass/restore',{code:newCode()})).status,422);
  assert.equal((await visit('/pass/restore',{code,to:'/vr/trex/?view=rocks'})).status,303);
  assert.match((await visit('/vr/trex/')).html,/id="world"/);
  assert.match((await visit('/vr/nursery/')).html,/id="world"/);
});

test('direct Payment Link purchase requires the verified event. Session ID is stripped immediately',async()=>{
  const {visit,deliver,cookies} = fixture();
  assert.equal((await visit('/pass/complete?session_id='+id)).location,'/pass/complete');
  assert.doesNotMatch((await visit('/pass/complete')).html,/Your safari pass/);
  assert.ok(!cookies.has('__Host-safari'));
  assert.equal(await deliver(),200);
  assert.equal((await visit('/pass/complete')).status,303);
  assert.match((await visit('/vr/trex/')).html,/id="world"/);
});

test('asynchronous payments wait for confirmation and permit added tax on the $4.99 subtotal',async()=>{
  const {visit,start,deliver} = fixture();
  await start();
  await deliver('checkout.session.completed',{payment_status:'unpaid'});
  assert.doesNotMatch((await visit('/vr/trex/')).html,/id="world"/);
  await deliver('checkout.session.async_payment_succeeded',{
    amount_total:546,total_details:{amount_tax:47,amount_discount:0,amount_shipping:null}
  });
  assert.equal((await visit('/vr/nursery/')).status,303);
  assert.match((await visit('/vr/trex/')).html,/id="world"/);
});

test('refunds, disputes and delayed failures block both players, even with out-of-order retries',async()=>{
  for(const event of ['charge.refunded','charge.dispute.created','checkout.session.async_payment_failed']) {
    const {visit,start,deliver} = fixture();
    await start(); await deliver();
    assert.equal((await visit('/pass')).status,303);
    assert.match((await visit('/vr/trex/')).html,/id="world"/);
    await deliver(event); await deliver();
    for(const path of ['/vr/trex/','/vr/nursery/']) assert.doesNotMatch((await visit(path)).html,/id="world"/);
  }
});

test('reject forged or stale signatures and ignore unrelated, unpaid, test or incorrect purchases',async()=>{
  const {start,deliver,data}=fixture();
  await start();
  const before = [...data];
  assert.equal(await deliver(undefined,{},{},{secret:'different'}),400);
  assert.equal(await deliver(undefined,{},{},{timestamp:Math.floor(Date.now()/1000)-901}),400);
  for(const change of [{payment_status:'unpaid'},{payment_link:'plink_other'},{amount_total:99},
    {amount_subtotal:100},{currency:'eur'},{livemode:false},{mode:'subscription'},{status:'open'},
    {total_details:{amount_discount:1,amount_tax:1,amount_shipping:0}},{payment_intent:null}]) {
    assert.equal(await deliver(undefined,change),200);
  }
  await deliver(undefined,{},{livemode:false});
  await deliver(undefined,{},{account:'acct_other'});
  await deliver('other.event');
  assert.deepEqual([...data],before);
});

test('storage errors request Stripe retry without erasing a valid pass or prompting another charge',async()=>{
  const {visit,start,deliver,cookies,records} = fixture();
  await start(); await deliver(); await visit('/pass/complete');
  records.read=records.write=async()=>{throw Error('private upstream message')};
  assert.equal(await deliver(),503);
  const {status,html} = await visit('/vr/trex/');
  assert.equal(status,503);
  assert.doesNotMatch(html,/id="world"|private upstream message|Unlock both/);
  assert.ok(cookies.has('__Host-safari'));
});

test('no arbitrary redirects or script injection',()=>{
  for(const path of ['//evil.test','/vr/nursery/../bad','https://evil.test']) assert.equal(destination(path),'/vr/trex/');
  assert.equal(destination('/vr/trex/?view=visit&map=<script>&source=quest'),'/vr/trex/?view=visit');
});

test('cutover leaves both public players alone while checkout is off, then prepares both together',async()=>{
  const {cutover}=await import('./cutover.mjs');
  const {mkdtemp,mkdir,writeFile,readFile,access,rm}=await import('node:fs/promises');
  const {join}=await import('node:path');
  const {tmpdir}=await import('node:os');
  const root=await mkdtemp(join(tmpdir(),'safari-release-'));
  const entries=[['trex','main.js'],['nursery','ride.js']];
  try {
    await mkdir(join(root,'_dino-pass'));
    for(const [name,file] of entries) {
      const folder=join(root,'vr',name);
      await mkdir(folder,{recursive:true});
      await writeFile(join(folder,'index.html'),'<canvas id="world"></canvas><script src="'+file+'"></script>');
      await writeFile(join(folder,file),'private controller');
    }
    await assert.rejects(cutover(root,async()=>Response.json({checkout:false})),/disabled/);
    for(const [name,file] of entries) await access(join(root,'vr',name,file));
    await cutover(root,async url=>url.endsWith('status') ? Response.json({checkout:true}) :
      new Response('<form action="/pass/checkout">'));
    for(const [name,file] of entries) {
      await assert.rejects(access(join(root,'vr',name,file)),{code:'ENOENT'});
      await access(join(root,'_dino-pass','players',name,file));
      const html=await readFile(join(root,'vr',name,'index.html'),'utf8');
      assert.ok(html.includes((process.env.PASS_ORIGIN || 'https://soph-coco-dino-safari.vercel.app')+'/vr/'+name+'/'));
      assert.doesNotMatch(html,/id="world"|source=quest|localStorage/);
    }
  } finally {
    await rm(root,{recursive:true,force:true});
  }
});
