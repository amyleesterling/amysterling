(() => {
  'use strict';
  let canvas = document.querySelector('#scenery');
  const motion = document.querySelector('#motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = canvas.getContext('webgl', {alpha:false,antialias:false,powerPreference:'low-power'});
  if (!gl) { paintFallback(); return; }

  function paintFallback(){
    const ctx=canvas.getContext('2d');
    if(!ctx){motion.hidden=true;document.querySelector('.sky-switch').hidden=true;return;}
    canvas.dataset.renderer='canvas2d';
    let w=0,h=0,dpr=1,t=0,last=0,paused=reduce.matches,visible=true,frame=0,dark=0,targetDark=0,px=0,targetX=0;
    const rand=n=>{const v=Math.sin(n*127.13+7.45)*43758.54;return v-Math.floor(v);};
    function blend(a,b,n){return a.map((v,i)=>Math.round(v+(b[i]-v)*n));}
    function rgb(a,alpha=1){return `rgba(${a.join(',')},${alpha})`;}
    function gradient(x,y,r,colors){const g=ctx.createRadialGradient(x,y,0,x,y,r);colors.forEach(([stop,c])=>g.addColorStop(stop,c));return g;}
    function glow(x,y,r,color,opacity){ctx.fillStyle=gradient(x,y,r,[[0,rgb(color,opacity)],[1,rgb(color,0)]]);ctx.fillRect(x-r,y-r,r*2,r*2);}
    function size(){const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;dpr=Math.min(devicePixelRatio||1,1.3,1250/w);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
    function render(ms){
      frame=0;if(!visible||document.hidden)return;const delta=Math.min((ms-last)/1000||0,.05);last=ms;
      if(!paused)t+=delta;dark+=(targetDark-dark)*.035;px+=(targetX-px)*.04;
      const horizon=h*.62;
      const sky=ctx.createLinearGradient(0,0,0,horizon);
      sky.addColorStop(0,rgb(blend([14,54,76],[9,16,49],dark)));sky.addColorStop(.55,rgb(blend([58,119,133],[35,63,92],dark)));sky.addColorStop(1,rgb(blend([164,218,207],[78,132,147],dark)));
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,horizon+2);
      const moonX=w*.76+px*12,moonY=h*.24,moonR=Math.min(w,h)*.068;
      glow(moonX,moonY,moonR*4,[153,235,214],.30);
      ctx.fillStyle=gradient(moonX-moonR*.3,moonY-moonR*.3,moonR*1.8,[[0,'#f1ffec'],[1,'#a3e6d7']]);ctx.beginPath();ctx.arc(moonX,moonY,moonR,0,Math.PI*2);ctx.fill();
      // High, translucent aurora veils.
      ctx.save();ctx.globalCompositeOperation='screen';
      for(let band=0;band<4;band++){
        ctx.beginPath();for(let x=0;x<=w;x+=12){const y=h*.15+band*16+Math.sin(x/w*5+t*.04+band*.2)*h*.045+Math.sin(x/w*12+t*.07)*h*.012;x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}
        ctx.strokeStyle=`rgba(${band%2?'152,167,239':'109,223,188'},${.07+dark*.05})`;ctx.lineWidth=20;ctx.shadowColor='#71d8be';ctx.shadowBlur=30;ctx.stroke();
      }ctx.restore();
      // Stars and tiny drifting points of light.
      for(let i=0;i<85;i++){const x=rand(i+40)*w,y=rand(i+90)*h*.47;const a=(.16+dark*.56)*(.6+.4*Math.sin(t*.28+i));ctx.fillStyle=`rgba(225,255,246,${a})`;ctx.beginPath();ctx.arc(x,y,.5+rand(i)*1.1,0,Math.PI*2);ctx.fill();}
      // A loose flock crosses the far sky.
      ctx.strokeStyle=rgb(blend([49,97,111],[80,130,143],dark),.45);ctx.lineWidth=1;
      for(let i=0;i<7;i++){const x=((w*.85+i*20-t*2)%(w+100)),y=h*.37+Math.sin(i*2)*12;ctx.beginPath();ctx.moveTo(x-4,y+2);ctx.quadraticCurveTo(x-2,y-1,x,y+1);ctx.quadraticCurveTo(x+2,y-1,x+5,y+2);ctx.stroke();}
      // Layered, jagged island ridges emerge from the cloud sea.
      for(let layer=0;layer<5;layer++){
        ctx.beginPath();ctx.moveTo(-20,horizon+20);
        const step=8;for(let x=-20;x<=w+20;x+=step){const z=x/w;const hills=Math.pow(Math.abs(Math.sin(z*5.3+layer*.82)),3)*h*(.055+layer*.008);const fine=Math.sin(z*43+layer)*h*.005+Math.sin(z*91)*h*.002;const y=horizon-layer*7-hills+fine+Math.sin(t*.05+layer)*2;ctx.lineTo(x+px*layer*3,y);}
        ctx.lineTo(w+20,horizon+30);ctx.closePath();ctx.fillStyle=rgb(blend([76-layer*11,134-layer*14,142-layer*14],[35-layer*4,76-layer*8,99-layer*10],dark),.45+layer*.10);ctx.fill();
      }
      // Slow ribbons of mist gather along the distant shore.
      for(let i=0;i<5;i++){const x=((i*.28+t*.003)%1.45-.2)*w;ctx.fillStyle=gradient(x,horizon-35,w*.28,[[0,rgb(blend([161,219,207],[65,128,140],dark),.25)],[1,'rgba(150,220,210,0)']]);ctx.fillRect(x-w*.3,horizon-h*.16,w*.6,h*.33);}
      const water=ctx.createLinearGradient(0,horizon,0,h);water.addColorStop(0,rgb(blend([54,134,145],[28,73,99],dark)));water.addColorStop(.4,rgb(blend([17,78,98],[10,40,66],dark)));water.addColorStop(1,rgb(blend([3,32,50],[3,16,39],dark)));ctx.fillStyle=water;ctx.fillRect(0,horizon,w,h-horizon);
      // The portal hangs in the air; reflected light breaks on the water.
      const ringX=w*.77+px*18,ringY=h*.47+Math.sin(t*.16)*3,rx=Math.min(w*.12,h*.19),ry=rx*1.16;
      ctx.save();ctx.translate(ringX,ringY);ctx.rotate(Math.sin(t*.04)*.025);ctx.strokeStyle='rgba(139,244,220,.4)';ctx.lineWidth=1;ctx.shadowBlur=25;ctx.shadowColor='#9cffe1';ctx.beginPath();ctx.ellipse(0,0,rx,ry,-.10,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='rgba(224,255,237,.75)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,0,rx*.96,ry*.98,-.1,Math.PI*.95,Math.PI*1.98);ctx.stroke();ctx.strokeStyle='rgba(125,198,223,.28)';ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(0,0,rx*1.16,ry*1.02,.2,0,Math.PI*2);ctx.stroke();ctx.restore();
      for(let i=0;i<48;i++){const y=horizon+Math.pow(i/48,1.7)*(h-horizon);const depth=(y-horizon)/(h-horizon);const span=8+depth*45;const x=ringX+Math.sin(i*2+t*.4)*span*.42;ctx.strokeStyle=`rgba(166,236,216,${.09*(1-depth)})`;ctx.lineWidth=.6+depth;ctx.beginPath();ctx.moveTo(x-span,y);ctx.lineTo(x+span,y);ctx.stroke();}
      // Thin perspective ripples: always moving, never scrolling like a texture.
      for(let i=0;i<95;i++){const depth=(i/95);const y=horizon+depth*depth*(h-horizon);const amplitude=2+depth*10;ctx.strokeStyle=rgb([122,201,208],.025+depth*.045);ctx.lineWidth=.5+depth*.6;ctx.beginPath();for(let x=0;x<=w;x+=18){const yy=y+Math.sin(x*.013+t*.25+i*2)*amplitude*.12;x===0?ctx.moveTo(x,yy):ctx.lineTo(x,yy);}ctx.stroke();}
      // Weightless bubbles catch a crescent of light as they drift upward.
      for(let i=0;i<12;i++){const x=rand(i+211)*w+Math.sin(t*.07+i)*12;const y=(1-((rand(i+300)+t*.006)%1))*h;const r=4+rand(i+500)*14;ctx.strokeStyle='rgba(208,255,245,.18)';ctx.lineWidth=.65;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='rgba(230,255,246,.4)';ctx.beginPath();ctx.arc(x,y,r*.88,3.5,4.5);ctx.stroke();}
      const vignette=ctx.createRadialGradient(w*.5,h*.4,h*.1,w*.5,h*.5,w*.7);vignette.addColorStop(0,'rgba(0,20,35,0)');vignette.addColorStop(1,'rgba(0,13,29,.3)');ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
      if(!paused||Math.abs(dark-targetDark)>.003)frame=requestAnimationFrame(render);
    }
    function start(){if(!frame&&visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(render);}}
    function stop(value){paused=value;motion.setAttribute('aria-pressed',String(paused));motion.querySelector('span').textContent=paused?'Play scenery':'Pause scenery';document.documentElement.classList.toggle('motion-paused',paused);start();}
    motion.addEventListener('click',()=>stop(!paused));reduce.addEventListener('change',()=>stop(reduce.matches));
    document.querySelectorAll('[data-sky]').forEach(button=>button.addEventListener('click',()=>{targetDark=button.dataset.sky==='night'?1:0;document.querySelectorAll('[data-sky]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));start();}));
    document.querySelector('.hero').addEventListener('pointermove',event=>{if(!paused&&!reduce.matches)targetX=event.clientX/w-.5;});
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else if(frame){cancelAnimationFrame(frame);frame=0;}},{threshold:0}).observe(canvas);
    document.addEventListener('visibilitychange',start);window.addEventListener('resize',()=>{size();start();});size();stop(paused);
  }

  const vertex = `attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`;
  const fragment = `precision highp float;
  uniform vec2 resolution; uniform vec2 pointer; uniform float time; uniform float night;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+4.1;a*=.5;}return v;}
  void main(){
    vec2 uv=gl_FragCoord.xy/resolution; float aspect=resolution.x/resolution.y;
    vec2 p=(uv-.5)*vec2(aspect,1.); p+=pointer*vec2(.018,.009);
    float t=time*.025; float horizon=.40;
    vec3 top=mix(vec3(.025,.15,.26),vec3(.025,.035,.13),night);
    vec3 low=mix(vec3(.48,.80,.79),vec3(.18,.35,.48),night);
    vec3 color=mix(low,top,smoothstep(.34,1.,uv.y));
    vec2 sun=vec2(.31*aspect,.23); float sunD=length(p-sun);
    color+=vec3(.30,.53,.47)*exp(-sunD*3.5)*(1.-night*.45);
    float moon=smoothstep(.097,.094,sunD); color=mix(color,vec3(.89,.98,.94),moon*.9);
    color+=vec3(.30,.60,.57)*exp(-abs(sunD-.113)*100.)*.16;
    float clouds=fbm(vec2(p.x*2.5+t,p.y*5.-t*.25));
    float cloudBand=exp(-pow((uv.y-.54)*6.,2.));
    color=mix(color,low*.94,smoothstep(.43,.76,clouds)*cloudBand*.78);
    float ribbon=p.y-.30-sin(p.x*2.1+t)*.07-sin(p.x*4.2-t)*.018;
    float aurora=exp(-abs(ribbon)*23.)*(.48+.52*noise(vec2(p.x*8.-t,t)));
    color+=mix(vec3(.06,.20,.13),vec3(.12,.32,.25),night)*aurora;
    vec2 st=floor(uv*vec2(230.*aspect,230.)); float stars=step(.9983,hash(st));
    vec2 cell=fract(uv*vec2(230.*aspect,230.))-.5;
    color+=stars*exp(-length(cell)*9.)*smoothstep(.45,.85,uv.y)*(.4+night*.6)*(.65+.35*sin(time*.3+hash(st)*30.));
    // Distant mountain layers drift at different speeds across a sea of haze.
    for(int j=0;j<3;j++){
      float k=float(j); float x=p.x*(1.7+k*.9)+pointer.x*.02+k*7.;
      float ridge=.40+(.028+k*.018)*(sin(x*3.1)*.5+noise(vec2(x*1.7,5.))*1.2)+k*.015;
      float mountain=smoothstep(ridge+.002,ridge-.003,uv.y)*smoothstep(.31,.43,uv.y);
      vec3 rock=mix(vec3(.13,.39,.43),vec3(.03,.17,.23),k/2.);
      color=mix(color,rock,mountain*.58);
    }
    // An impossible, luminous ring above the water.
    vec2 q=p-vec2(.31*aspect,-.015+sin(time*.09)*.006);
    q.x*=.82; float ring=length(q)-.20;
    float ringCore=exp(-abs(ring)*520.); float ringGlow=exp(-abs(ring)*42.);
    float glints=.6+.4*sin(atan(q.y,q.x)*9.+time*.2);
    color+=vec3(.22,.76,.74)*ringGlow*.40+vec3(.68,1.,.91)*ringCore*glints;
    float inner=smoothstep(.20,.185,length(q));
    color=mix(color,color+vec3(.02,.09,.11)*sin(q.y*22.+time*.15),inner*.55);
    // Water: perspective ripples, a softly broken reflection and moving highlights.
    if(uv.y<horizon){
      float depth=(horizon-uv.y)/(horizon+.01);
      float z=1./(depth+.028); vec2 water=vec2(p.x*z,z*.65);
      float wave=fbm(water*.9+vec2(t,-t*2.));
      vec3 sea=mix(vec3(.13,.49,.53),vec3(.012,.12,.20),pow(depth,.50));
      float reflection=exp(-abs(p.x-sun.x+sin(z*3.+time*.4)*.018)*mix(35.,5.,depth));
      sea+=vec3(.30,.48,.43)*reflection*pow(wave,3.)*.8;
      float ripple=pow(max(0.,sin(z*3.5+wave*5.+time*.25)),18.);
      sea+=vec3(.18,.40,.42)*ripple*.16;
      color=sea;
      // A path of reflected portal light, broken into ripples.
      float portalReflection=exp(-abs(p.x-.31*aspect+sin(z*2.)*.014)*18.);
      color+=vec3(.09,.38,.37)*portalReflection*pow(wave,4.)*.8;
    }
    // Small islands on the far shore.
    for(int k=0;k<4;k++){
      float fi=float(k);float center=(fi-1.5)*.34+.25;
      float width=.038+fi*.006;float hill=.387+(.04+fi*.008)*exp(-pow((p.x-center)/width,2.));
      float mask=smoothstep(hill+.001,hill-.002,uv.y)*smoothstep(.367,.383,uv.y);
      color=mix(color,vec3(.022,.16,.20),mask*.8);
    }
    // Bubbles rise slowly: tiny lenses catching the sky.
    for(int b=0;b<9;b++){
      float i=float(b); vec2 c=vec2((hash(vec2(i,2.))-.5)*aspect,fract(hash(vec2(i,4.))+time*(.008+i*.00035))-.5);
      c.x+=sin(time*.08+i)*.018;float r=.009+hash(vec2(i,7.))*.024;
      float d=length(p-c);float rim=exp(-abs(d-r)*850.);
      color+=vec3(.38,.72,.72)*rim*.24;
      color+=vec3(.40,.70,.64)*exp(-length(p-c-vec2(-r*.3,r*.4))*400.)*.6;
    }
    float grain=(hash(gl_FragCoord.xy)-.5)*.012;
    color+=grain; color*=1.-.16*pow(length((uv-.5)*1.3),2.);
    gl_FragColor=vec4(color,1.);
  }`;
  function compile(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
  let program;
  try{program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Scenery could not link');}catch(error){console.warn('Scenery shader:',error.message);const replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement;paintFallback();return;}
  canvas.dataset.renderer='webgl';gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const uniforms={};['resolution','pointer','time','night'].forEach(n=>uniforms[n]=gl.getUniformLocation(program,n));
  let elapsed=0,previous=0,paused=reduce.matches,active=true,raf=0,target=[0,0],current=[0,0],dark=0,darkTarget=0;
  function resize(){const r=canvas.getBoundingClientRect();const scale=Math.min(devicePixelRatio||1,1.25,1100/r.width);canvas.width=Math.max(1,Math.round(r.width*scale));canvas.height=Math.max(1,Math.round(r.height*scale));gl.viewport(0,0,canvas.width,canvas.height);}
  function draw(ts){raf=0;if(!active||document.hidden)return;const dt=Math.min((ts-previous)/1000||0,.05);previous=ts;if(!paused)elapsed+=dt;current=current.map((v,i)=>v+(target[i]-v)*.04);dark+=(darkTarget-dark)*.025;gl.uniform2f(uniforms.resolution,canvas.width,canvas.height);gl.uniform2f(uniforms.pointer,...current);gl.uniform1f(uniforms.time,elapsed);gl.uniform1f(uniforms.night,dark);gl.drawArrays(gl.TRIANGLES,0,6);if(!paused||Math.abs(dark-darkTarget)>.003)raf=requestAnimationFrame(draw);}
  function start(){if(!raf&&active&&!document.hidden){previous=performance.now();raf=requestAnimationFrame(draw);}}
  function setPaused(value){paused=value;motion.setAttribute('aria-pressed',String(paused));motion.querySelector('span').textContent=paused?'Play scenery':'Pause scenery';document.documentElement.classList.toggle('motion-paused',paused);start();}
  document.querySelector('.hero').addEventListener('pointermove',event=>{if(reduce.matches||paused)return;const r=canvas.getBoundingClientRect();target=[(event.clientX-r.left)/r.width-.5,(event.clientY-r.top)/r.height-.5];});
  motion.addEventListener('click',()=>setPaused(!paused));
  reduce.addEventListener('change',()=>setPaused(reduce.matches));
  document.querySelectorAll('[data-sky]').forEach(button=>button.addEventListener('click',()=>{darkTarget=button.dataset.sky==='night'?1:0;document.querySelectorAll('[data-sky]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));start();}));
  new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active)start();else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:0}).observe(canvas);
  document.addEventListener('visibilitychange',start);window.addEventListener('resize',()=>{resize();start();});
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();if(raf)cancelAnimationFrame(raf);canvas.style.opacity='0';motion.hidden=true;});
  resize();setPaused(paused);
})();
