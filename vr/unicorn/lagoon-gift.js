// The necklace, bow and bracelets share a pattern. Only the bead colors
// and the three choices are kept on this device.
export const enamel=[
  [0xdffeff,0x12bab0,0x4469db,0x78fdd9],
  [0xfff1df,0xf05180,0xbd2849,0xffb590],
  [0xf8e8ff,0x9856ee,0x5141be,0xefb3ff]
];
const key='vale.pearl-necklace.1';
const valid=(i,n=3)=>Number.isInteger(i)&&i>=0&&i<n;
function recall(){
  try{
    const gift=JSON.parse(localStorage.getItem(key));
    if(!gift)return null;
    const {shape,color,jewel,beads}=gift;
    if(valid(shape)&&valid(color)&&valid(jewel)&&Array.isArray(beads)&&
      beads.length===[28,34,26][shape]&&beads.every(i=>valid(i,4)))return gift;
  }catch{/* No storage is needed for this visit. */}
  return null;
}
export let necklace=recall();
const listeners=[];
export function wear(gift){
  necklace=gift;
  try{
    if(gift)localStorage.setItem(key,JSON.stringify(gift));
    else localStorage.removeItem(key);
  }catch{/* Private browsing still has the matching bracelet. */}
  for(const f of listeners)f();
}

export function pearlBow(c,x,y,w){
  if(!necklace)return;
  const {color,jewel,shape,beads}=necklace,palette=enamel[color];
  const tau=Math.PI*2;
  c.save();c.translate(x,y);c.scale(w/228,w/228);
  c.lineWidth=4;c.strokeStyle='#fff0a2';
  c.shadowColor='#330020b0';c.shadowBlur=4;c.shadowOffsetY=3;
  // Two swags hang from the loops. Space the larger pearls at the bottom.
  const point=(u,h)=>[184*(u-.5),41+h*Math.sin(Math.PI*u)];
  for(let i=0;i<(shape===1?2:1);i++){
    const h=i?21:51;
    c.beginPath();
    for(let j=0;j<=24;j++)c.lineTo(...point(j/24,h));
    c.stroke();
    for(let j=0;j<13;j++){
      const [u,v]=point(j/12,h);
      const r=(i?6.7:9)+(j%2?1.1:0);
      const col=palette[beads[Math.round((beads.length-1)*(j+13*i)/(shape===1?25:12))]];
      const l=c.createRadialGradient(u-3,v-4,1,u,v,r);
      l.addColorStop(0,'#ffffff');l.addColorStop(.41,'#'+col.toString(16).padStart(6,'0'));l.addColorStop(.91,'#443275');l.addColorStop(1,'#fff4d3');
      c.fillStyle=l;c.beginPath();c.arc(u,v,r,0,tau);c.fill();
    }
  }
  c.translate(0,86);
  c.strokeStyle='#c86c31';c.lineJoin='round';c.lineWidth=4;
  const l=c.createLinearGradient(-18,-22,11,15);
  l.addColorStop(0,'#fffbe3');l.addColorStop(.32,'#ffe798');l.addColorStop(.72,'#ff9c54');l.addColorStop(1,'#fff3ac');
  c.fillStyle=l;c.beginPath();
  if(jewel===0){
    c.moveTo(0,15);c.bezierCurveTo(-43,-3,-16,-34,0,-21);
    c.bezierCurveTo(16,-34,43,-3,0,15);
  }else if(jewel===1)c.arc(0,-3,20,0,tau);
  else for(let i=0;i<10;i++){
    const a=i*tau/10,r=i%2?11:26;
    c.lineTo(r*Math.sin(a),-r*Math.cos(a));
  }
  c.closePath();c.stroke();c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
  c.lineWidth=3;c.beginPath();
  if(jewel===0){
    for(const a of [-12,0,12]){c.moveTo(a,-16);c.lineTo(a*.34,4)}
  }else if(jewel===1){
    for(let i=0;i<=41;i++)c.lineTo(i*.366*Math.sin(i*.272),-4+i*.366*Math.cos(i*.272));
  }else c.arc(0,0,5,0,tau);
  c.stroke();c.restore();
}

export function dressBows(refresh){
  function dress(){
    for(const id of ['story-bow','sight-bow']){
      const bow=document.getElementById(id);
      const old=bow.querySelector('canvas');
      if(!necklace){old?.remove();continue}
      const cloth=old||document.createElement('canvas');
      cloth.width=228;cloth.height=200;
      cloth.setAttribute('aria-hidden','true');
      cloth.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      pearlBow(cloth.getContext('2d'),114,92,203);
      if(!old)bow.append(cloth);
    }
  }
  listeners.push(()=>{dress();refresh()});
  if(necklace)dress();
}
