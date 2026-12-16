// Encounter IDs stay stable for animation and audio. Slots run along the road.
export const route=[5,1,2,3,4,0,6,7,8,9,10,11,12,13,14,15,16,17];
export const slot=id=>route.indexOf(id);
// One extra stretch of coast between the marsh and the sandstone
// country. Keep the 18 stop numbers, deep links and guide in sync.
export const stopZ=n=>-26*(n+(n>7?1:0));
export const roadZ=id=>stopZ(slot(id));
export const inletZ=roadZ(7)-32.5;
export const seaward=(a,b)=>Math.min(a,b)===7&&Math.max(a,b)===8;

// Turn towards the open side of the Jeep to see the little herd's feet.
export const bearing=i=>i===9?1.24:.64;
