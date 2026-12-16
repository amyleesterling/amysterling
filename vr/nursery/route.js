import {route,slot} from './itinerary.js?v=tidal1';
export * from './itinerary.js?v=tidal1';

// Short rolls along a straight shoulder keep both families in the world.
// Leave full bends between the separate enclosures, plus a longer coast.
const distances=[0,9,52,78,104,130,171,182,214.5,234,260,268.5,312,324,375,390,416,442,468];
export const stopZ=n=>-(distances[n]??26*n);
export const roadZ=id=>stopZ(slot(id));
export const inletZ=roadZ(18);
export const seaward=(a,b)=>a===18||b===18;
export const bearing=i=>i===18?Math.PI/2:i===9?1.24:.64;
// Keep the sweep of the hood and both wheels on the road, with an
// extra verge for tail tips, low-flying gliders and wandering calves.
export const shoulder=id=>id===18?-3.12:id===9?-.55:id===3?-3.95:id===10?-3.58:[1,2,4,5,6,7,11,12,17].includes(id)?-3.35:-2.85;
// The seat is on the viewing side of the chassis. Lean toward the
// door for the tiny forest animals so the mirror clears their path.
export const seatOffset=id=>id===9?.33:id===16?.69:.53;
export const eyeLine=id=>shoulder(id)+seatOffset(id);
export const jeepRange=(id,d)=>Math.hypot(Math.sin(bearing(id))*d-eyeLine(id),Math.cos(bearing(id))*d);
