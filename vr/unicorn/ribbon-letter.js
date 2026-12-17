// Miniature watercolours for the Sky Post. The five rows of the dial
// atlas and the postcard are created on demand and mipmapped for long views.
import * as T from 'three';
const {sin,cos,PI}=Math,tau=2*PI;
function paper(w,h){
  const page=document.createElement('canvas');
  page.width=w;page.height=h;
  const ink=new T.CanvasTexture(page);
  ink.colorSpace=T.SRGBColorSpace;ink.anisotropy=4;
  return {ink,c:page.getContext('2d')};
}
function brushes(c){
  function fill(color,pen,width=1){
    if(color){c.fillStyle=color;c.fill()}
    if(pen){c.lineWidth=width;c.strokeStyle=pen;c.stroke()}
  }
  function oval(x,y,w,h,color,pen,width=1,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);fill(color,pen,width);
  }
  function wash(a,b,...colors){
    const fade=c.createLinearGradient(0,a,0,b);
    colors.forEach((q,i)=>fade.addColorStop(i/(colors.length-1),q));
    return fade;
  }
  function line(x,y,X,Y,color,w=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);fill(null,color,w);
  }
  function star(x,y,r,n=4,color='#fff7c2',shade=null){
    c.beginPath();
    for(let i=0;i<n*2;i++){
      const a=i*PI/n,d=r*(i%2?.393:1),u=x+d*sin(a),v=y-d*cos(a);
      if(i)c.lineTo(u,v);else c.moveTo(u,v);
    }
    c.closePath();fill(color,shade,r*.061);
  }
  function flower(x,y,r,petal,eye='#ffc252'){
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      oval(x+sin(a)*r*.562,y-cos(a)*r*.562,r*.352,r*.49,petal,null,0,a);
    }
    oval(x,y,.28*r,.28*r,eye);
    oval(x-r*.09,y-r*.072,.088*r,.083*r,'#fff7d5');
  }
  function heart(x,y,r,color){
    c.save();c.translate(x,y);c.scale(r,r);
    c.beginPath();c.moveTo(0,.87);
    for(const k of [-1,1]){
      if(k===1)c.moveTo(0,.87);
      c.bezierCurveTo(.42*k,.5,1*k,.13,.91*k,-.36);
      c.bezierCurveTo(.86*k,-.91,.33*k,-1,0,-.51);
    }
    fill(color);c.restore();
  }
  function clouds(x,y,r,shade){
    for(let i=0;i<5;i++){
      const a=i-2;
      oval(x+.47*r*a,y-.162*r*(1+cos(1.6*a)),r*.513,(a===0?.6:Math.abs(a)===1?.46:.23)*r,shade);
    }
  }
  function rainbow(x,y,r){
    const colors=['#ff5468','#ff9e52','#ffdf57','#4fd3a5','#37c6f6','#9753c8'];
    c.lineCap='round';
    for(let i=0;i<6;i++){
      c.beginPath();c.arc(x,y,r*(1-.075*i),PI,tau);
      fill(null,colors[i],r*.081);
    }
    c.lineCap='butt';
    for(const k of [-1,1])clouds(x+r*.811*k,y+r*.071,.301*r,'#fffefa');
  }
  return {fill,oval,wash,line,star,flower,heart,clouds,rainbow};
}

function paint(c,p){
  const {fill,oval,wash,line,star,flower,clouds,rainbow}=brushes(c);
  const gold='#e39a40',rim='#fff7c2',night=p===2;
  const sky=[['#299cdc','#84e1ff','#ffdbb5','#f89dc9'],['#8d5db7','#ff849e','#ffd466','#ffbf90'],['#130f60','#4936a6','#d173c5','#ffab9c']][p];
  c.fillStyle=wash(0,518,...sky);c.fillRect(0,0,896,544);
  c.save();c.beginPath();c.rect(17,17,862,510);c.clip();
  if(!p)rainbow(431,330,252);
  if(p===1){
    c.save();c.translate(384,247);
    for(let i=0;i<32;i++){
      c.rotate(tau/32);
      c.beginPath();c.moveTo(0,0);c.lineTo(12,241);c.lineTo(-12,241);fill('#fffac161');
    }
    c.restore();
    oval(384,247,119,119,wash(150,370,'#fffde5','#ffb83e'),rim,6);
    for(let i=0;i<38;i++){
      const a=i*tau/38;oval(384+138*cos(a),247+138*sin(a),4,4,rim);
    }
  }
  if(night){
    // A crescent cut out of gold leaf.
    c.beginPath();c.arc(382,203,123,-1.421,1.025,true);
    c.bezierCurveTo(294,318,270,128,400,81);
    fill(wash(87,318,'#fffecd','#ffce6c'),'#fff9bd',4);
    for(let i=0;i<24;i++){
      const x=208+i*17,y=206+27*cos(i*.68)-67*sin(i*.24);
      if(x>368)star(x,y,i%7===2?25:6,i%7===2?5:4);
    }
  }
  for(let i=0;i<57;i++){
    const x=23+(i*257)%837,y=34+(i*i*67)%300;
    if((y<124||x<213||x>603||night)&&!(night&&x>276&&x<426&&y>86))star(x,y,i%7?3+i%5:12);
  }
  for(let i=0;i<11;i++){
    const x=(i*163+41)%914,y=362+sin(i*8.1)*35;
    clouds(x,y,52+9*(i%5),night?'#f5c1f2aa':'#fffdf5bd');
  }
  function tower(x,y,h,w,cap){
    const roof=h*.371;
    c.fillStyle=wash(y-h,y,'#fff7ea','#ffce9c');
    c.fillRect(x-w*.5,y-h+roof,w,h-roof);
    c.fillStyle='#a243795a';c.fillRect(x+w*.19,y-h+roof,w*.31,h-roof);
    c.beginPath();c.moveTo(x,y-h);c.quadraticCurveTo(x+w*.23,y-h+.83*roof,x+w*.771,y-h+roof);
    c.lineTo(x-w*.771,y-h+roof);c.quadraticCurveTo(x-w*.3,y-h+.85*roof,x,y-h);
    fill(wash(y-h,y-h+roof,cap,'#552472'),gold,3);
    line(x-w*.59,y-h*.533,x+w*.59,y-h*.533,gold,4);
    for(const k of [-1,1])oval(x+k*w*.22,y-h*.397,w*.097,w*.185,night?rim:'#854283');
    oval(x,y-h,w*.082,w*.086,rim);
    line(x,y-h,x,y-h-19,rim,2);
    c.beginPath();c.moveTo(x,y-h-19);c.lineTo(x+26,y-h-13);c.lineTo(x,y-h-7);fill('#ff7395');
  }
  for(const [x,y,r] of [[151,300,105],[614,281,134]]){
    c.save();c.translate(x,y);c.scale(r/100,r/100);
    c.beginPath();c.moveTo(-99,0);c.lineTo(-72,47);c.lineTo(-44,54);c.lineTo(-27,92);
    c.lineTo(13,112);c.lineTo(56,48);c.lineTo(66,57);c.lineTo(98,1);fill(wash(0,105,'#9c478d','#70428b','#ef928d'));
    for(let i=0;i<5;i++){
      const x=-82+32*i;
      c.beginPath();c.moveTo(x,2);c.lineTo(x+24,38+i%3*18);c.lineTo(x+24,2);fill('#3419624f');
    }
    oval(0,0,102,18,'#ffe899');oval(0,-4,102,19,'#236d71');
    c.fillStyle=wash(1,121,'#37cded','#e4fcff00');c.fillRect(-51,1,14,120);
    tower(-30,1,83,26,'#fc4a93');tower(8,-2,148,47,'#00bee7');tower(42,2,103,31,'#fe736f');
    oval(7,-4,12,16,'#8c4373');
    for(const k of [-1,1]){
      for(let i=0;i<6;i++){
        const u=48+7*i,a=-26+11*sin(i*.84);
        oval(k*u,a,12,15,k===1?'#f977ab':'#fdafbd');
        flower(k*u,a,8,i%3?'#fce699':'#fff0e8');
      }
    }
    for(let i=0;i<18;i++)flower(-88+i*10,2+8*sin(i*1.56),4+i%4,i%2?'#fff0da':'#ff7b98');
    c.restore();
  }
  for(let i=0;i<7;i++){
    const r=113+37*sin(i*6.6);
    clouds(i*148-34,499+24*cos(.718*i),r,night?'#a49fe9':'#fff2dc');
  }
  for(let j=0;j<6;j++){
    const x=276+j*38,y=301+Math.sin(j*.91)*24;
    c.beginPath();c.moveTo(x-15,y-8);
    c.quadraticCurveTo(x-3,y-8,x,y);c.quadraticCurveTo(x+3,y-8,x+17,y-9);
    fill(null,night?'#fff6b4':'#664082',3);
  }
  for(let j=0;j<71;j++){
    const x=(j*561)%900,y=474+31*sin(x*.008)+24*sin(2.1*j);
    oval(x-7,y-6,14,31,j%2?'#26998b':'#46c88d',null,0,1.71*cos(j*.81));
    flower(x,y,11+j%16,['#ff5e8c','#fff8d2','#ed86d1','#ffbb4f'][j%4]);
  }
  c.restore();
  for(const [pad,w,col] of [[4,21,'#ffe6bd'],[13,6,'#bd6029'],[17,5,rim],[27,2,rim]]){
    c.lineWidth=w;c.strokeStyle=col;c.strokeRect(pad,pad,896-2*pad,544-2*pad);
  }
  for(let i=0;i<4;i++){
    const x=i%2?870:26,y=i<2?26:518;
    star(x,y,21,8,gold,rim);star(x,y,15);
  }
}

function tile(c,id){
  const {fill,oval,wash,star,flower,heart,rainbow,line}=brushes(c);
  const gold='#f5af49',luster='#fff4aa',cream='#ffffe6',berry='#b91c59';
  const sign=id%3;
  const bg=['#3299c6','#e95f5a','#4c2e93','#be3238','#ba2054','#883477','#592594','#15826d','#a92956',
    '#1c6c90','#352d8f','#94296f','#2e8085','#1f5f77','#5663b5'][id];
  c.fillStyle=wash(-90,87,bg,'#3e285f');c.fillRect(-98,-98,196,196);
  oval(0,0,91,91,wash(-91,91,bg+'f5',bg+'72'),luster,4);
  if(id===0)rainbow(0,16,59);
  if(id===1)star(0,0,73,13,gold,luster);
  if(id===2){
    c.beginPath();c.arc(-6,0,53,-1.236,.682,true);
    c.bezierCurveTo(-24,54,-32,-31,12,-50);fill(luster);
    star(34,-22,27,5);
  }
  if(id===1||id>=3&&id<=5){
    oval(0,0,id===1?42:68,id===1?42:68,id===1?cream:wash(-56,69,'#ff6c64','#a40734'),gold,4);
    if(id===3)star(0,0,56,5,luster);
    if(id===4)heart(0,1,51,luster);
    if(id===5)flower(0,0,51,cream,gold);
  }
  if(id===6){
    oval(23,-43,20,35,'#7ed960',null,0,.86);
    for(let j=0;j<7;j++){
      const a=tau*j/7,u=33*cos(a),v=29*sin(a)+12;
      oval(u,v,26,26,wash(v-26,v+26,'#ffe761','#df551f'));
      oval(u-6,v-8,6,5,cream);
    }
    oval(0,9,21,21,gold);
  }
  if(id===7){
    flower(0,0,67,'#ffc6d6');flower(0,0,38,'#f96a9e',cream);
  }
  if(id===8){
    for(let k=0;k<15;k++){
      const a=k*2.4,r=42-k*2.3;
      oval(r*cos(a),r*sin(a),r*.51+6,r*.65+6,wash(-36,33,'#ffb19c',berry),'#ffb287',3,a);
    }
  }
  if(id===9||id===12||id===14){
    c.fillStyle=cream;c.fillRect(-54,-35,108,70);
    for(const k of [-1,1])line(54*k,-34,0,7,gold,4);
    heart(0,6,22,berry);
    if(id!==12)star(46,-36,27);
  }
  if(id===10)for(const k of [-1,0,1])star(43*k,17*Math.sin(k*3.73)+14-47*(k===0),27,5);
  if(id===11||id===13){
    heart(0,0,57,'#ff9aba');
    if(id===13)for(const k of [-1,1])for(let i=0;i<3;i++)oval(k*(51-5*i),i*9-12,24-i*4,8,luster,null,0,-k*.68);
  }
  for(let i=0;i<30;i++)oval(82*cos(i*tau/30),82*sin(i*tau/30),2,2,cream);
}

export function stationery(low){
  const n=low?136:192,atlas=paper(3*n,5*n);
  for(let i=0;i<15;i++){
    const c=atlas.c;
    c.save();c.translate((i%3+.5)*n,(Math.floor(i/3)+.5)*n);
    c.scale(n/192,n/192);tile(c,i);c.restore();
  }
  const w=low?672:896,letter=paper(w,w*544/896);
  function illustrate(p){
    const c=letter.c;
    c.save();c.scale(w/896,w/896);paint(c,p);c.restore();
    letter.ink.needsUpdate=true;
  }
  function badge(r){
    const g=new T.CircleGeometry(r,low?24:40),uv=g.attributes.uv,base=uv.array.slice();
    const m=new T.Mesh(g,new T.MeshStandardMaterial({map:atlas.ink,roughness:.73,emissiveMap:atlas.ink,emissive:0x777777}));
    m.select=i=>{
      for(let k=0;k<uv.count;k++)uv.setXY(k,(i%3+.5+(base[2*k]-.5)*.953)/3,
        (4.5-Math.floor(i/3)+(base[k*2+1]-.5)*.953)/5);
      uv.needsUpdate=true;
    };
    return m;
  }
  const picture=new T.Mesh(new T.BoxGeometry(1.71,1.038,.026),
    new T.MeshStandardMaterial({map:letter.ink,roughness:.78,emissiveMap:letter.ink,emissive:0x747474}));
  return {picture,badge,illustrate};
}
