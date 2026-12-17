import {randomInt} from 'node:crypto';
import {proof} from '../checkout.mjs';

// For the single-process server only. The short number identifies a request,
// never a pass. Only the requesting browser knows the 120-bit device secret.
// Unapproved requests leave no database records and expire after five minutes.
export function deviceRequests(now=Date.now) {
  const requests = new Map();
  const clearExpired = () => {
    const time = now();
    for (const [pin,item] of requests) if (time >= item.expires) requests.delete(pin);
  };
  function number(code) {
    if (!code) return;
    clearExpired();
    const key = proof(code);
    for (const [pin,item] of requests) if (item.key === key) return pin;
  }
  function begin(code) {
    clearExpired();
    if (requests.size >= 512) return false;
    let pin;
    do { pin=String(randomInt(100000000)).padStart(8,'0'); } while (requests.has(pin));
    requests.set(pin,{key:proof(code),expires:now()+300000});
    return true;
  }
  function claim(value) {
    clearExpired();
    const pin = (value || '').replace(/[ -]/g,'');
    if (!/^\d{8}$/.test(pin)) return;
    const request = requests.get(pin);
    requests.delete(pin);
    return request?.key;
  }
  return {number,begin,claim,cancel:code=>requests.delete(number(code))};
}
