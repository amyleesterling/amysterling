// Encounter IDs stay stable for animation and audio. Slots run along the road.
export const route=[5,1,2,3,4,0,6,7,8,9,10,11,12,13,14,15,16,17];
export const slot=id=>route.indexOf(id);
export const roadZ=id=>-26*slot(id);

// Turn towards the open side of the Jeep to see the little herd's feet.
export const bearing=i=>i===9?1.24:.64;
