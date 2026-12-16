// Keys are stable in bookmarks, the guide and model caches. Only families
// on the SAME line can share a clearing. A biome can contain several stops.
export const pullouts=[
 [5,1], [2], [3], [4], [0], [6,7], [18], [8], [9,10], [11,12], [13,14], [15], [16], [17]
];
export const route=pullouts.flat(),slot=id=>route.indexOf(id);
export const together=id=>pullouts.find(p=>p.includes(id));
export const stopNo=id=>pullouts.indexOf(together(id))+1;
export const sameStop=(a,b)=>a!==b&&together(a)?.includes(b);
export const badgeNo=id=>String(stopNo(id)).padStart(2,'0');
