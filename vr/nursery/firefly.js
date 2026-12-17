// A short ident for the loading screen and the film. Coordinates are in
// the original Sunny lockup. The same score can be sampled at a fixed
// frame rate or run on the browser clock while the park streams in.
const {sin,cos,PI,exp,pow,max,min,abs}=Math;
const clamp=x=>max(0,min(1,x));
function ease(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
function layer(w,h){
 const el=document.createElement('canvas');
 el.width=Math.ceil(w);el.height=Math.ceil(h);
 return el.getContext('2d');
}
function glow(stops){
 const c=layer(128,128),r=c.createRadialGradient(64,64,0,64,64,64);
 for(const [pos,col] of stops)r.addColorStop(pos,col);
 c.fillStyle=r;c.fillRect(0,0,128,128);return c.canvas;
}
const bounds=[
 [341,77,396,145],[398,95,439,143],[437,77,482,143],[478,95,527,162],
 [536,79,593,144],[595,81,616,144],[618,96,662,144],[663,96,702,144],
 [704,96,735,145],[737,96,775,144],[775,95,819,144],[821,96,855,144],
 [349.6,155.7,470.2,272.2],[470.3,155.3,587.7,273.4],[591,154,711.6,274]
];

// Isolate characters by their connected ink, preserving the actual
// hand-drawn outlines and counters even where two bounding boxes overlap.
function cast(source){
 const w=source.width,h=source.height,k=w/864;
 const field=layer(w,h);
 field.drawImage(source,0,0);
 const pixels=field.getImageData(0,0,w,h),d=pixels.data;
 const masks=new Uint8Array(w*h),work=new Int32Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const p=j*w+i,n=p*4,x=i/k,y=j/k;
   const r=d[n],g=d[n+1],b=d[n+2];
   // Sunny's four plates pick up the same sun-yellow as the type.
   if(x<253&&y<272&&r>g&&r>b){
     const m=ease(15,65,r-g)*ease(18,82,g-b)*ease(224,156,x+y*.31);
     d[n+1]+=m*(r-g)*.37;
   }
   if(x<337||y<71||d[n+3]<80||r<99)continue;
   if(y<148||x>479&&x<510&&y<164&&b>99){
     if(g>102&&b>94&&x>340)masks[p]=1;
   }else if(x>=349.5&&b<108&&g>75&&y>151)masks[p]=2;
 }
 const owners=new Uint8Array(w*h);
 for(let p=0;p<masks.length;p++){
   const ink=masks[p];if(!ink)continue;
   let size=1,left=w,right=0,top=h,bottom=0;
   work[0]=p;masks[p]=0;
   for(let i=0;i<size;i++){
     const a=work[i],x=a%w,y=(a/w)|0;
     left=min(x,left);right=max(x,right);top=min(y,top);bottom=max(y,bottom);
     for(const q of [a-1,a+1,a-w,a+w]){
       if(masks[q]===ink){masks[q]=0;work[size++]=q}
     }
   }
   if(size<23*k*k)continue;
   const x=(left+right+1)*.5/k,y=(top+bottom+1)*.5/k;
   let which=-1,score=Infinity;
   for(let i=ink===1?0:12;i<(ink===1?12:15);i++){
     const [a,b,c,e]=bounds[i],dist=abs((a+c)*.5-x)+.32*abs((b+e)*.5-y);
     if(dist<score){which=i;score=dist}
   }
   if(score>31)continue;
   for(let i=0;i<size;i++)owners[work[i]]=which+1;
 }
 const type=bounds.map(([a,b,c,e],i)=>{
   const x=Math.floor((a-16)*k),y=Math.floor((b-16)*k);
   const ww=Math.ceil((c+16)*k)-x,hh=Math.ceil((e+16)*k)-y;
   const front=layer(ww,hh),matte=layer(ww,hh),rim=layer(ww,hh);
   const data=front.createImageData(ww,hh);
   const big=i>11;
   // The raised faces have a bevel on their sun-facing edges. Sample
   // at the edge to keep the punctuation and counters dark and crisp.
   const inc=max(1,Math.round(k*(big?1.56:.78)));
   for(let q=0;q<ww*hh;q++){
     const p=(y+((q/ww)|0))*w+x+q%ww;
     let coverage=owners[p]===i+1?1:0;
     if(!coverage){
       if(owners[p]||![p-1,p+1,p+w,p-w].some(n=>owners[n]===i+1))continue;
       if(d[4*p+3]<100)continue;
     }
     coverage=clamp((d[4*p]-4)/249);
     if(coverage<.012)continue;
     const lit=owners[p-w*inc]!==i+1||owners[p-inc]!==i+1;
     const dark=owners[p+w*inc]!==i+1;
     const u=clamp((p/w/k-b)/(e-b));
     const z=4*q,v=data.data;
     v[z]=255;
     v[z+1]=big?(lit?243:dark?178:226-18*u):(lit?253:dark?226:246-6*u);
     v[z+2]=big?(lit?105:dark?5:38-25*u):(lit?226:dark?184:215-10*u);
     v[z+3]=255*coverage;
   }
   front.putImageData(data,0,0);
   // Dilate into the original spruce keyline, independently for each
   // character, so no neighbour is dragged along on a moving piece.
   matte.drawImage(front.canvas,0,0);
   matte.globalCompositeOperation='source-in';matte.fillStyle='#052623';matte.fillRect(0,0,ww,hh);
   const radius=(big?9.8:8.5)*k;
   for(let n=0;n<36;n++){
     const phase=n*PI/18;
     rim.drawImage(matte.canvas,cos(phase)*radius,sin(phase)*radius);
   }
   rim.drawImage(matte.canvas,0,0);
   return {x:(x+ww*.5)/k,y:(y+hh*.5)/k,w:ww/k,h:hh/k,front:front.canvas,rim:rim.canvas,
     shine:layer(ww,hh)};
 });
 // A separate plate for the portrait allows a rigid pivot at the base
 // of the neck. Its pose, smile and proportions stay true to the art.
 field.putImageData(pixels,0,0);
 const face=layer(354*k,h);face.scale(k,k);
 face.beginPath();face.moveTo(0,0);face.lineTo(330,0);face.lineTo(335,134);
 face.bezierCurveTo(345,143,353,151,353,174);
 face.bezierCurveTo(353,188,342,199,340,205);
 face.lineTo(302,252);face.lineTo(288,309);face.lineTo(0,309);
 face.closePath();face.clip();face.drawImage(field.canvas,0,0,864,h/k);
 return {type,face:face.canvas};
}

// The comet follows a continuous path. Points carry tangents through
// each key, so its wake bends smoothly around the head and under the O's.
const route=[
 [-.12,-206,206],[.08,-23,212],[.29,99,98],[.47,244,46],
 [.67,387,108],[.91,586,82],[1.14,812,105],[1.28,886,180],
 [1.46,776,266],[1.72,508,294],[1.91,367,259],[2.04,361,196],
 [2.22,476,163],[2.44,675,207],[2.66,748,154],[2.85,846,37],[3,1020,9]
];
function path(t){
 let i=1;
 while(i<route.length-2&&t>route[i][0])i++;
 const a=route[i-1],b=route[i],p=route[max(0,i-2)],q=route[min(route.length-1,i+1)];
 const u=clamp((t-a[0])/(b[0]-a[0])),s=u*u*(3-2*u),f=u*(1-u)*(b[0]-a[0]);
 function coord(k){return a[k]+(b[k]-a[k])*s+f*((1-u)*(b[k]-p[k])/(b[0]-p[0])-u*(q[k]-a[k])/(q[0]-a[0]))}
 return [coord(1),coord(2)];
}
function mote(c,sprite,x,y,r,strength){
 if(strength<=.002||r<.1)return;
 c.globalAlpha=clamp(strength);c.drawImage(sprite,x-r,y-r,r*2,r*2);
}
function star(c,sprite,x,y,r,v,t){
 if(v<=.001)return;
 mote(c,sprite,x,y,r*1.92,.73*v);
 c.save();c.translate(x,y);c.rotate(t);
 c.globalAlpha=clamp(v);c.fillStyle='#ffffde';
 c.beginPath();c.moveTo(r,0);
 for(let j=0;j<4;j++){c.quadraticCurveTo(.045*r,.045*r,0,r*(j%2===0?.68:1));c.rotate(PI*.5)}
 c.fill();c.restore();
}
function flit(c,fire,t,front){
 const alpha=ease(-.08,.06,t)*ease(2.88,2.58,t);
 if(!alpha)return;
 const mix=ease(1.14,1.29,t)*ease(2.18,1.98,t);
 const a=alpha*(front?mix:1-mix);if(!a)return;
 // Tapered trails. The second filament drifts away near a turn.
 c.save();c.globalCompositeOperation='lighter';
 for(let j=0;j<32;j++){
   const q=j/32,p=t-q*.49;
   const [x,y]=path(p),[xx,yy]=path(p-.49/32);
   const k=1-q;
   mote(c,fire,x,y,28*k+8,.112*a*k);
   c.lineCap='round';
   for(let h=0;h<2;h++){
     c.globalAlpha=a*(h?.58:.88)*k*k;
     c.strokeStyle=h?'#ffb72e':'#fff2a4';
     c.lineWidth=(h?1.04:2.3)*k+.16;
     c.beginPath();c.moveTo(x,y+h*14*q*sin(p*8));c.lineTo(xx,yy+h*14*(q+1/32)*sin((p-.49/32)*8));c.stroke();
   }
 }
 const [x,y]=path(t);
 mote(c,fire,x,y,65,.9*a);star(c,fire,x,y,17,a,.54*t);
 c.restore();
}

export function firefly(source,{compact=false}={}){
 const {type,face}=cast(source);
 const light=glow([[0,'#fffde6'],[.08,'#fff1a8e1'],[.27,'#ffb92166'],[.51,'#ff980c25'],[1,'#ff840000']]);
 const halo=glow([[0,'#ffdb85a4'],[.33,'#ffb63055'],[1,'#ff9d0000']]);
 let seed=13293;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const dust=Array.from({length:compact?108:284},(_,i)=>{
   const flight=random()*2.77,[x,y]=path(flight);
   const phase=random()*PI*2;
   return {flight,x,y,life:.34+random()*1.06,phase,drift:10+random()*67,size:1.7+4.3*random(),spark:i%19===0};
 });
 const fall=Array.from({length:compact?32:73},()=>({
   r:1+4*random(),x:random()*1360-250,y:random()*607-106,phase:random()*PI*2,near:random()
 }));
 const pieces=type.map(()=>({}));
 function draw(ctx,time,{cx,cy,width,still=false}={}){
   const t=still?6:time;
   const scale=width/864;
   ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale);ctx.translate(-432,-154.25);
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=compact?'low':'high';
   const a=ease(.11,.49,t);
   if(!still){
     ctx.save();ctx.globalCompositeOperation='lighter';
     for(const {x,y,r,near,phase} of fall){
       const m=(.5+.5*cos(t*2.3+phase))*.59;
       const rad=near>.88?r*5:r;
       mote(ctx,light,x+24*cos(phase+t*.73),y-14*t*(.3+near),rad,m*(near>.88?.29:1)*a);
     }
     mote(ctx,halo,176,165,308,a*.24+.48*ease(.12,.42,t)*ease(1.36,.49,t));
     mote(ctx,halo,555,186,295,.47*ease(1.36,1.73,t)*ease(2.94,1.98,t));
     ctx.restore();
     flit(ctx,light,t,false);
   }
   // Rising type and three weighted impacts a half beat apart.
   for(let i=0;i<type.length;i++){
     const big=i>11,step=big?i-12:i;
     const p=type[i],s=pieces[i];
     const local=big?t-(1.72+.285*step):t-(.475+.046*step);
     const u=big?clamp(1+local/.47):clamp(local/.43);
     const landed=max(0,local);
     const travel=big?pow(1-u,2.18):pow(1-u,2.48);
     const rebound=big?exp(-8.8*landed)*abs(sin(landed*13)):0;
     const x=p.x+(big?(step-1)*41:-10)*travel;
     const y=p.y+(big?145:62)*travel-rebound*17-sin(PI*u)*(big?14:13);
     const angle=(big?(.22-.215*step):.31)*travel+rebound*.127*(1-step);
     const size=1-(big?.61:.55)*travel+.03*rebound;
     s.x=x;s.y=y;s.a=angle;s.scale=size;s.yaw=cos(travel*(big?1.25:.83));
     s.level=ease(.01,big?.56:.48,u);
     if(!still&&big&&local>=0&&local<.56){
       const hit=local/.56;ctx.globalCompositeOperation='lighter';
       mote(ctx,light,x,268,73+76*hit,(1-hit)**2);
       for(let j=0;j<22;j++){
         const dx=(j&1?1:-1)*(42+55*sin(4*j)**2);
         const px=x+dx*(.39+hit*1.13),py=268-hit*(116+83*cos(j*7))+175*hit*hit;
         mote(ctx,light,px,py,2.3+3.7*cos(j)**2,(1-hit)*.94);
       }
       ctx.globalCompositeOperation='source-over';
     }
   }
   // Draw all bezels before the faces so that adjacent letters can
   // settle onto a common keyline without a dark seam between them.
   for(let pass=0;pass<2;pass++)for(let i=0;i<type.length;i++){
     const s=pieces[i];if(!s.level)continue;
     const p=type[i];ctx.save();ctx.globalAlpha=s.level;
     ctx.translate(s.x,s.y);ctx.rotate(s.a);ctx.scale(s.scale*s.yaw,s.scale);
     if(!pass){
       if(!compact){
         ctx.shadowColor='#0318118a';ctx.shadowOffsetY=7*scale;ctx.shadowBlur=11*scale;
       }
       ctx.drawImage(p.rim,-p.w/2,-p.h/2+3,p.w,p.h);ctx.shadowColor='transparent';
       ctx.drawImage(p.rim,-p.w/2,-p.h/2,p.w,p.h);
     }else{
       ctx.drawImage(p.front,-p.w/2,-p.h/2,p.w,p.h);
       const sweep=286+(t-2.39)*945-p.x;
       if(!still&&sweep>-156&&sweep<156){
         const g=p.shine,w=g.canvas.width,h=g.canvas.height;
         g.globalCompositeOperation='copy';g.drawImage(p.front,0,0);
         const middle=w*.5+sweep*w/p.w,band=65*w/p.w;
         const line=g.createLinearGradient(middle-band,h*.5-19,middle+band,h*.5+19);
         for(const [v,color] of [[0,'#fffddb00'],[.34,'#fffede3c'],[.52,'#ffffedb7'],[.61,'#fffcd650'],[1,'#fffedd00']])line.addColorStop(v,color);
         g.globalCompositeOperation='source-in';g.fillStyle=line;g.fillRect(0,0,w,h);
         ctx.drawImage(g.canvas,-p.w/2,-p.h/2,p.w,p.h);
       }
     }
     ctx.restore();
   }
   if(a>0){
     const u=clamp((t-.118)/.812),travel=pow(1-u,3),lean=sin(u*PI);
     const size=1-.72*travel+.074*lean*lean;
     ctx.save();ctx.globalAlpha=a;
     ctx.translate(154-41*travel,292+91*travel-17*lean);
     ctx.rotate(-.33*travel+.049*lean);ctx.scale(size,size);
     ctx.shadowColor='#021813a0';ctx.shadowOffsetY=7*scale;ctx.shadowBlur=(compact?6:15)*scale;
     ctx.drawImage(face,-154,-292,354,face.height/(source.width/864));ctx.restore();
   }
   if(!still){
     flit(ctx,light,t,true);
     ctx.save();ctx.globalCompositeOperation='lighter';
     for(const {x,y,flight,life,size,drift,phase,spark} of dust){
       const age=t-flight;if(age<0||age>life)continue;
       const u=age/life,v=ease(0,.108,u)*ease(1,.37,u);
       const xx=x+drift*cos(phase)*age,yy=y+(drift*sin(phase)-36)*age+age*age*27;
       if(spark)star(ctx,light,xx,yy,size*1.62,v*.78,phase+u);
       else mote(ctx,light,xx,yy,size,v*(.62+.32*cos(phase+u*13)));
     }
     for(const [time,x,y,r] of [[.47,79,77,17],[.62,156,8,22],[.87,214,142,20],
       [1.13,605,87,11],[1.736,393,270,14],[2.024,535,268,19],[2.305,658,269,21],
       [2.52,377,91,13],[2.72,564,165,18],[2.853,683,163,29],[3.39,215,142,12]]){
       const v=exp(-((t-time)**2)/.011);
       star(ctx,light,x,y,r*v,v,.49+(t-time)*2.2);
     }
     ctx.restore();
   }
   ctx.restore();
 }
 return draw;
}
