// Offline press sheet for the zoo map. At /vr/nursery/map.html, run
// await (await import('./map-art.js')).printMap() and save as assets/property.webp.
// Only the selected sign and current location change at runtime.
import {grounds} from './reserve.js?v=tidal1';
const track=`M-16 275 Q115 236 243 266 C393 302 423 213 520 242
 S704 288 785 265 C999 202 1003 311 1158 263
 C1321 213 1428 274 1397 345 S1489 486 1414 550
 C1303 646 1141 564 1012 614 S840 594 720 606
 C571 620 565 668 469 636 S403 549 310 588
 C185 639 111 542 44 642 C15 688 57 775 92 832
 Q124 887 254 892 L450 920 Q501 930 562 898
 C673 857 764 959 911 901 Q951 887 988 888`;
const bridge='M382 910 L491 925';
const spurs={
 garden:'M353 266 Q361 320 285 319',
 submarine:'M326 904 Q313 956 213 948',
 finale:'M988 888 C1114 884 1198 989 1423 880'
};
export function sources(redraw){
 const files={};
 for(const key of ['zoo','animals','titans']){
   const image=new Image();files[key]=image;
   image.onload=redraw;
   image.src='assets/'+key+'.webp';
 }
 return files;
}

function line(ctx,d,color,w,dash=[]){
 ctx.save();ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash);
 ctx.stroke(new Path2D(d));ctx.restore();
}
function road(ctx,extras){
 ctx.lineCap=ctx.lineJoin='round';
 const route=track+(extras.finale?' '+spurs.finale:'');
 line(ctx,route,'#533617d9',17);
 line(ctx,route,'#fff1be',12);
 line(ctx,route,'#986229',3.6,[7,11]);
 for(const key of ['garden','submarine']){
   if(!extras[key])continue;
   line(ctx,spurs[key],'#342a19',10);line(ctx,spurs[key],'#fff6bd',5);
 }
 ctx.save();ctx.lineCap='butt';
 line(ctx,bridge,'#402712',30);line(ctx,bridge,'#ca8756',23,[6,2]);
 ctx.restore();
 // Direction arrows and the entrance arch.
 for(const [x,y,r] of [[447,243,-.29],[988,253,.14],[1407,429,1.44],[943,628,Math.PI],
    [491,642,3.4],[47,736,1.27],[524,915,-.3]]){
   ctx.save();ctx.translate(x,y);ctx.rotate(r);
   const arrow=new Path2D('M-12 -13L15 0 -12 13 -6 0Z');
   ctx.lineWidth=5;ctx.strokeStyle='#382310';ctx.stroke(arrow);
   ctx.fillStyle='#ffcc65';ctx.fill(arrow);ctx.restore();
 }
 ctx.save();ctx.translate(63,247);ctx.rotate(-.08);
 for(const c of [-34,27]){
   ctx.fillStyle='#3f2d18';ctx.fillRect(c-3,-11,13,46);
   ctx.fillStyle='#d99148';ctx.fillRect(c,-9,5,42);
 }
 const roof=new Path2D('M-50 -7 L-27 -22 26 -22 50 -7Z');
 ctx.lineWidth=5;ctx.strokeStyle='#3c2416';ctx.stroke(roof);ctx.fillStyle='#b55222';ctx.fill(roof);
 ctx.fillStyle='#192f27';ctx.fillRect(-35,-6,70,25);
 ctx.font='bold 19px system-ui';ctx.fillStyle='ivory';ctx.fillText('ZOO',0,6);
 ctx.restore();
}
function portrait(ctx,art,{id,x,y,width,flip}){
 const image=id<18?art.animals:art.titans;
 if(!image?.naturalWidth)return;
 const height=width*314/624;
 ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
 // Leave an airy sunlit patch around the silhouettes, then anchor feet.
 ctx.save();ctx.scale(width,height);
 const glow=ctx.createRadialGradient(0,-.45,.03,0,-.45,.71);
 glow.addColorStop(0,'#fff4c794');glow.addColorStop(.55,'#fff0b03d');glow.addColorStop(1,'#ffefb800');
 ctx.fillStyle=glow;ctx.fillRect(-.78,-1.16,1.56,1.46);
 ctx.restore();
 ctx.save();ctx.scale(1,.155);
 const shade=ctx.createRadialGradient(-6,0,0,-6,0,width*.42);
 shade.addColorStop(0,'#241b0bdc');shade.addColorStop(1,'#16090000');
 ctx.fillStyle=shade;ctx.fillRect(-width/2,-width/2,width,width);
 ctx.restore();
 const stamp=()=>ctx.drawImage(image,id%3*624,Math.floor(id%18/3)*314,624,314,-width/2,-height,width,height);
 ctx.shadowColor='#231808';ctx.shadowBlur=10;ctx.shadowOffsetY=7;stamp();
 ctx.shadowBlur=1;ctx.shadowColor='#fff2cd';
 for(const [a,b] of [[-2.3,0],[2.3,0],[0,-2.3],[0,2.3]]){
   ctx.shadowOffsetX=a;ctx.shadowOffsetY=b;stamp();
 }
 ctx.restore();
}
export function proof(ctx,art,extras){
 ctx.save();ctx.scale(ctx.canvas.width/1500,ctx.canvas.height/1000);
 ctx.fillStyle='#28463b';ctx.fillRect(0,0,1500,1000);
 if(art.zoo.naturalWidth)ctx.drawImage(art.zoo,0,0,1500,1000);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.imageSmoothingQuality='high';
 road(ctx,extras);
 const active=grounds.filter(area=>!area.special||extras[area.special]);
 for(const a of active){
   for(const p of [...a.residents].sort((a,b)=>a.y-b.y))portrait(ctx,art,p);
 }
 ctx.restore();
}

export async function printMap(){
 const art=sources(()=>{});
 await Promise.all(Object.values(art).map(image=>image.decode()));
 const canvas=document.createElement('canvas');canvas.width=2160;canvas.height=1440;
 proof(canvas.getContext('2d'),art,{garden:true,submarine:true,finale:true});
 const a=document.createElement('a');
 a.href=canvas.toDataURL('image/webp',.9);
 a.download='property.webp';a.click();
}
