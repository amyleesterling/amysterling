import {createHash, createHmac, randomBytes} from 'node:crypto';
import Stripe from 'stripe';

// Configure the merchant's checkout destination only on the server.
const configuredURL = process.env.STRIPE_DINO_LINK_URL || '';
export const paymentLink = /^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9]{10,96}$/.test(configuredURL) ? configuredURL : '';
export const amount = 499;
export const price = '$' + (amount / 100).toFixed(2);
export const newCode = () => randomBytes(15).toString('hex');
export const readCode = value => {
  const code = (value || '').replace(/[\s-]/g, '').toLowerCase();
  return /^[a-f0-9]{30}$/.test(code) ? code : '';
};
export const formatCode = code => code.match(/.{5}/g).join('-').toUpperCase();
const digest = text => createHash('sha256').update(text).digest('hex');
export const proof = code => digest('dino-safari-v1/' + code);
const validSession = /^cs_live_[A-Za-z0-9]{12,128}$/;
export const returnCode = id => validSession.test(id || '') ? digest('return/' + id).slice(0,30) : '';
export const paymentURL = code => paymentLink + '?client_reference_id=dino_' + proof(code);
const success = new Set(['checkout.session.completed','checkout.session.async_payment_succeeded']);
const revoke = new Set(['charge.refunded','charge.dispute.created','checkout.session.async_payment_failed']);

function eligible(session, link) {
  const totals = session.total_details;
  // Match the advertised subtotal. Stripe may add tax based on the
  // customer's address or include tax in the advertised amount.
  const tax = totals?.amount_tax;
  return session.livemode === true && validSession.test(session.id) &&
    session.payment_link === link && session.mode === 'payment' &&
    session.status === 'complete' && session.payment_status === 'paid' &&
    session.currency === 'usd' && session.amount_subtotal === amount &&
    Number.isSafeInteger(tax) && tax >= 0 && totals.amount_discount === 0 &&
    (totals.amount_shipping === 0 || totals.amount_shipping === null) &&
    (session.amount_total === amount || session.amount_total === amount + tax);
}

// Only a verified Stripe notification can create access. Each grant stores
// two digests, never a raw pass, Checkout ID, email, address or card data.
export function passes({link, secret, records}) {
  if (!paymentLink || !records || !/^plink_[a-zA-Z0-9]+$/.test(link || '') || !secret?.startsWith('whsec_')) return null;

  // An environment flag alone cannot open the sale. The endpoint must have
  // handled a valid live payment with this configuration and private store.
  const verification = 'verified/' + createHmac('sha256',secret)
    .update(JSON.stringify([link,paymentLink,'usd',amount])).digest('hex');
  const verified = async () => (await records.read(verification)) === '1';

  async function activePayment(code) {
    if (!readCode(code)) return null;
    const payment = await records.read('pass/' + proof(code));
    return payment && !(await records.read('revoked/' + payment)) ? payment : null;
  }
  const active = async code => !!(await activePayment(code));

  // Only a browser already holding a paid pass may approve a device.
  // Both codes refer to the same payment, including any future reversal.
  async function approveDevice(code, deviceHash) {
    if (!/^[0-9a-f]{64}$/.test(deviceHash || '')) return false;
    const payment = await activePayment(code);
    if (!payment) return false;
    await records.write('pass/' + deviceHash,payment);
    return true;
  }

  async function webhook(request) {
    if (request.method !== 'POST') return new Response(null,{status:405});
    if (Number(request.headers.get('content-length')) > 256000) return new Response(null,{status:413});
    let event;
    try {
      const raw = await request.text();
      if (raw.length > 256000) return new Response(null,{status:413});
      event = Stripe.webhooks.constructEvent(raw, request.headers.get('stripe-signature'), secret, 300);
    } catch {
      return new Response(null,{status:400});
    }
    const accepted = new Response(null,{status:200});
    const data = event.data?.object;
    if (!event.livemode || !data?.livemode || event.account ||
        !(success.has(event.type) || revoke.has(event.type))) return accepted;
    if (!/^pi_[a-zA-Z0-9]{8,128}$/.test(data.payment_intent || '')) return accepted;
    const payment = digest('payment/' + data.payment_intent);
    try {
      if (revoke.has(event.type)) {
        // A revocation is separate from a grant. Late or retried success
        // notifications therefore cannot reactivate a reversed charge.
        if (event.type === 'checkout.session.async_payment_failed' && data.payment_link !== link) return accepted;
        await records.write('revoked/' + payment,'1');
      } else if (eligible(data,link)) {
        // The Payment Link also works when opened directly outside the zoo.
        // Only the signed, paid event creates the return-code lookup.
        await records.write('pass/' + proof(returnCode(data.id)),payment);
        const ref = /^dino_([a-f0-9]{64})$/.exec(data.client_reference_id || '');
        if (ref) await records.write('pass/' + ref[1],payment);
        if (!await verified()) await records.write(verification,'1');
      }
      return accepted;
    } catch {
      // Ask Stripe to retry. Never acknowledge a failed delivery as fulfilled.
      return new Response(null,{status:503});
    }
  }
  return {active,webhook,approveDevice,verified};
}
