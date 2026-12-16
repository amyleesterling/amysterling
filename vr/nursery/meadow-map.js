import {pad,trailPoints} from './meadow-path.js?v=flight1';
import {river,width} from './meadow.js?v=flight1';
import {lookouts} from './meadow-families.js?v=flight1';
import {icon} from './atlas.js?v=flight1';
const X=x=>x*8.49+698,Z=z=>z*7.77+573;
export function locate(dialog,d,onSelect){
 const ground=dialog.querySelector('.ground-plan'),canvas=ground.querySelector('canvas'),c=canvas.getContext('2d');
 dialog.querySelector('p').textContent=(d.mode==='flight'?'Fly':'Drive')+' to a family or choose Zoo map to visit another stop.';
 for(const item of ground.querySelectorAll('button'))item.remove();
 c.fillStyle='#cdd997';c.fillRect(0,0,1152,724);
 let seed=1;
 const r=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<442;i++){
   c.beginPath();c.ellipse(r()*1152,r()*724,16+r()*66,12+r()*43,0,0,6.29);
   c.fillStyle=i%3?'#92bd753b':'#f6e5874f';c.fill();
 }
 for(const back of [false,true]){
   c.beginPath();
   for(let i=-90;i<=56;i++)c.lineTo(X(i),Z(river(i,back)+width(i,back)));
   for(let i=56;i>=-90;i--)c.lineTo(X(i),Z(river(i,back)-width(i,back)));
   c.closePath();c.strokeStyle='#f5e5a6';c.lineWidth=13;c.stroke();c.fillStyle='#429f9f';c.fill();
 }
 c.beginPath();for(const p of trailPoints)c.lineTo(X(p.x),Z(p.z));c.closePath();
 c.lineJoin='round';c.strokeStyle='#9c764e';c.lineWidth=27;c.stroke();
 c.strokeStyle='#fff5d7';c.lineWidth=20;c.stroke();
 c.setLineDash([12,12]);c.lineWidth=5;c.strokeStyle='#be8953';c.stroke();c.setLineDash([]);
 const px=X(pad[0]),pz=Z(pad[1]);
 c.beginPath();c.arc(px,pz,28,0,Math.PI*2);c.fillStyle='#325e4f';c.fill();
 c.fillStyle='#ffdd91';c.font='bold 31px system-ui';c.textAlign='center';c.fillText('H',px,pz+11);
 for(let j=0;j<266;j++){
   const x=r()*1152,z=r()*724;
   if(x>70&&x<1070&&z>56&&z<681)continue;
   c.fillStyle=j%2?'#5e975a':'#377556';
   c.beginPath();c.moveTo(x-13,z+21);c.lineTo(x,z-28);c.lineTo(x+13,z+21);c.fill();
 }
 const xy=[[53,74],[40,73],[27,72],[13.18,69],[31,22],[59,22],[61,46],[40,46],[77.6,66]];
 const ids=[2,5,6,21,19,20,3,3,1];
 lookouts.forEach((a,i)=>{
   const b=document.createElement('button');
   b.innerHTML=icon(ids[i])+'<span>'+(a.name==='amber'?'Amber':a.name==='cobalt'?'Cobalt':a.title)+'</span>';
   b.style.left=xy[i][0]+'%';b.style.top=xy[i][1]+'%';
   b.setAttribute('aria-label',(d.mode==='flight'?'Fly over ':'Drive to ')+b.textContent);
   b.onclick=()=>{dialog.close();onSelect(a.name)};
   ground.append(b);
 });
 c.save();c.translate(X(d.location.x),Z(d.location.z));c.rotate(-d.heading);
 c.strokeStyle='#fff9db';c.lineWidth=5;c.fillStyle='#0c403f';
 c.beginPath();c.arc(0,0,24,0,Math.PI*2);c.fill();c.stroke();
 c.fillStyle='#ffbe4a';c.beginPath();c.moveTo(0,-19);c.lineTo(15,14);c.lineTo(0,8);c.lineTo(-15,14);c.closePath();c.fill();c.restore();
 dialog.showModal();
}
