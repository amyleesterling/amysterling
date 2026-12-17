import {trailPoints,frame,bridges,ground,pad} from './meadow-path.js?v=range1';
import {bounds,meadowBounds,destinations,desert,evergreens,outer,sea} from './island.js?v=range1';
import {woodland,river,width} from './meadow-basin.js?v=range1';
import {lookouts} from './meadow-families.js?v=range1';
import {icon} from './atlas.js?v=flight1';

const W=1152,H=724;
const {min,max,sin,cos,PI}=Math;
const charts=new Map();
function projection(wide){
 const box=wide?bounds:meadowBounds;
 const scale=min((W-48)/(box.east-box.west),(H-40)/(box.south-box.north));
 const ox=W/2-scale*(box.west+box.east)/2,oz=H/2-scale*(box.north+box.south)/2;
 return {scale,X:x=>x*scale+ox,Z:z=>z*scale+oz,x:u=>(u-ox)/scale,z:v=>(v-oz)/scale};
}
function paint(wide,p){
 if(charts.has(wide))return charts.get(wide);
 const paper=document.createElement('canvas'),c=paper.getContext('2d');
 paper.width=W;paper.height=H;
 const {scale,X,Z}=p;
 let seed=44026;
 const rand=()=>(seed=seed*16807%2147483647)/2147483647;
 const photo=document.createElement('canvas'),n=4;
 const w=photo.width=W/n,h=photo.height=H/n,relief=photo.getContext('2d');
 const image=relief.createImageData(w,h),dt=image.data;
 const trees=[],rows=new Float32Array(w);
 // Sample the ground the aircraft actually flies over. A grazing light
 // from the northwest picks out each summit and the banks below it.
 for(let j=0;j<h;j++){
   let last=0;
   for(let i=0;i<w;i++){
     const x=p.x(i*n),z=p.z(j*n);
     const y=ground(x,z),blend=outer(x,z);
     const shade=rand()*10-6+min(46,max(-48,((i?y-last:0)+(j?y-rows[i]:0))*(wide?1.83:5)));
     rows[i]=last=y;
     const forest=blend?evergreens(x,z):woodland(x,z);
     let rgb;
     if(y<sea){
       const shallow=Math.exp(y*.09);
       rgb=[22+94*shallow,110+92*shallow,124+64*shallow];
     }else if(blend&&y<1.32)rgb=[243,218,149];
     else if(desert(x,z)*blend>.17)rgb=[222,126+29*cos(y*.097),74];
     else if(y>47+36*blend)rgb=[161+min(57,.33*y),159+min(52,.34*y),132+min(66,.39*y)];
     else{
       const r=.85*forest+sin(.0025*x+.017*z)*.074;
       rgb=[206-136*r,209-72*r,125-31*r];
     }
     if(y>1&&forest>.22&&rand()<forest*(wide?.044:.059))trees.push([i*n,j*n,6+rand()*15]);
     const k=(j*w+i)*4;
     dt[k]=rgb[0]+shade;dt[k+1]=rgb[1]+shade;dt[k+2]=rgb[2]+shade;dt[k+3]=255;
   }
 }
 relief.putImageData(image,0,0);c.drawImage(photo,0,0,W,H);
 c.lineJoin=c.lineCap='round';
 const stroke=(color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke()};
 const fill=color=>{c.fillStyle=color;c.fill()};
 const disc=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,2*PI);fill(color)};
 for(const [x,z,r] of trees){
   c.beginPath();c.ellipse(x+1,z+1,r*.47,r*.16,-.17,0,2*PI);fill('#284d394d');
   c.beginPath();c.moveTo(x-r*.31,z);c.lineTo(x,z-r);c.lineTo(x+r*.31,z);fill('#28644e');
   c.lineTo(x,z-r);c.lineTo(x,z);fill('#17443590');
 }
 for(const back of [false,true]){
   c.beginPath();
   for(let i=-703;i<=703;i+=2)c.lineTo(X(i),Z(river(i,back)+width(i,back)));
   for(let i=703;i>=-703;i-=2)c.lineTo(X(i),Z(river(i,back)-width(i,back)));
   c.closePath();
   stroke('#f6e3a0',wide?2:5);fill('#349d9f');stroke('#abefe0',wide?.68:1.52);
 }
 c.beginPath();
 for(const pt of trailPoints)c.lineTo(X(pt.x),Z(pt.z));
 c.closePath();stroke('#87652f',wide?3.7:16);stroke('#fff2c7',wide?2.39:12);
 if(!wide){
   c.setLineDash([7,9]);stroke('#be8953',3.4);c.setLineDash([]);
   for(const b of bridges){
     const {p:t,yaw}=frame(b.s),a=b.l*scale/2;
     c.save();c.translate(X(t.x),Z(t.z));c.rotate(-yaw);
     c.fillStyle='#c48854';c.fillRect(-9,-a,18,a*2);c.strokeStyle='#754229';c.lineWidth=2;
     c.strokeRect(-9,-a,18,a*2);c.beginPath();
     for(let i=-a+5;i<a-2;i+=5){c.moveTo(-9,i);c.lineTo(9,i)}
     c.stroke();c.restore();
   }
   const u=X(pad[0]),v=Z(pad[1]);
   disc(u,v,19,'#11433d');stroke('#fff6d2',3);
   c.font='750 25px system-ui';c.textAlign='center';c.fillStyle='#ffe58d';c.fillText('H',u,v+9);
 }
 // A true scale bar, and a north arrow with a light leading edge.
 const length=wide?500:100;
 c.fillStyle='#0c3833c7';c.beginPath();c.roundRect(19,H-52,length*scale+107,36,18);c.fill();
 c.beginPath();c.moveTo(36,H-38);c.lineTo(36,H-30);c.lineTo(36+length*scale,H-30);c.lineTo(36+length*scale,H-38);
 stroke('#fffadd',3);
 c.fillStyle='#fffadd';c.font='650 19px system-ui';c.textAlign='left';c.fillText(length+' m',48+length*scale,H-27);
 c.save();c.translate(W-51,51);disc(0,0,33,'#103f38d6');stroke('#fff2c7',2);
 c.fillStyle='#fff2c7';c.textAlign='center';c.fillText('N',0,-7);
 c.beginPath();c.moveTo(0,-3);c.lineTo(-12,21);c.lineTo(0,15);c.lineTo(12,21);c.closePath();fill('#ffda80');c.restore();
 charts.set(wide,paper);
 return paper;
}

export function locate(dialog,d,onSelect){
 const flight=d.mode==='flight',plan=dialog.querySelector('.ground-plan');
 const canvas=plan.querySelector('canvas'),c=canvas.getContext('2d');
 const zoom=dialog.querySelector('#flight-scale');
 zoom.hidden=!flight;
 function visit(value){dialog.close();onSelect(value)}
 function display(wide){
   const map=projection(wide);
   dialog.querySelector('h2').textContent=wide?'Island flight':'Giants’ Meadow';
   zoom.textContent=wide?'Meadow detail':'Whole island';
   zoom.onclick=()=>display(!wide);
   dialog.querySelector('p').textContent=flight?
     'Pick '+(wide?'a habitat':'a family')+' or tap anywhere to fly there. Steer to take over.':
     'Choose a family for the Jeep to drive to.';
   for(const item of plan.querySelectorAll('button,.you,.bearing'))item.remove();
   canvas.style.cursor=flight?'crosshair':'default';
   canvas.onclick=flight?event=>{
     const r=canvas.getBoundingClientRect();
     const x=map.x((event.clientX-r.left)*W/r.width),z=map.z((event.clientY-r.top)*H/r.height);
     visit([min(bounds.east,max(bounds.west,x)),min(bounds.south,max(bounds.north,z))]);
   }:null;
   c.drawImage(paint(wide,map),0,0);
   const items=wide?destinations:lookouts;
   // Small offsets keep long names apart on narrow phones. Anchor each
   // portrait to its own ground position, including the two Rex parents.
   const offsets=wide?{garden:[33,-26],valley:[-42,12],prairie:[-30,-15],meadow:[0,-113]}:
     {dread:[-54,-74],stego:[-1,3],frill:[-21,-14],amber:[-25,18],cobalt:[29,-10]};
   for(const a of items){
     const b=document.createElement('button'),t=a.name==='amber'?'Amber':a.name==='cobalt'?'Cobalt':a.title;
     const [dx,dz]=offsets[a.name]??[0,0],x=map.X(a.where.x),z=map.Z(a.where.z);
     b.innerHTML=(a.name==='garden'?'<i class="frond" aria-hidden="true">✿</i>':icon(a.icon))+'<span>'+t+'</span>';
     const cx=max(93,min(W-93,x+dx)),cz=max(68,min(H-76,z+dz));
     b.style.left=cx*100/W+'%';b.style.top=cz*100/H+'%';
     b.setAttribute('aria-label',(flight?'Fly to ':'Drive to ')+t);
     b.onclick=()=>visit(a.name);plan.append(b);
   }
   const x=map.X(d.location.x),z=map.Z(d.location.z);
   if(x>=0&&x<W&&z>=0&&z<H){
     const marker=document.createElement('div');
     marker.className='you';marker.role='img';marker.ariaLabel='You are here';
     // A short leader keeps the arrow from covering a name when
     // hovering over a family. The small end stays at the actual fix.
     const r=plan.getBoundingClientRect();
     const fromX=x*r.width/W,fromY=z*r.height/H;
     const labels=Array.from(plan.querySelectorAll('span'),el=>el.getBoundingClientRect());
     let u=fromX,v=fromY;
     search:for(let radius=0;radius<=80;radius+=5){
       for(let j=0;j<12;j++){
         const a=j*PI/6;
         const l=fromX+radius*sin(a),t=fromY-radius*cos(a);
         if(l<11||l>r.width-11||t<11||t>r.height-11)continue;
         if(labels.some(b=>l+r.x>b.x-13&&l+r.x<b.right+13&&t+r.y>b.y-13&&t+r.y<b.bottom+13))continue;
         u=l;v=t;break search;
       }
     }
     if(u!==fromX||v!==fromY){
       const line=document.createElement('div');line.className='bearing';
       Object.assign(line.style,{left:x*100/W+'%',top:z*100/H+'%',width:Math.hypot(v-fromY,u-fromX)+'px',
         transform:'rotate('+Math.atan2(v-fromY,u-fromX)+'rad)'});
       plan.append(line);
     }
     marker.style.left=100*u/r.width+'%';marker.style.top=100*v/r.height+'%';
     marker.style.transform='translate(-50%,-50%) rotate('+-d.heading+'rad)';
     plan.append(marker);
   }
 }
 dialog.showModal();
 display(flight);
}
