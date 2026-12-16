/* Botanical studies of the emerging foliage. SVG paths are generated at display size. */
function sprout(kind) {
  const prefix='shoot'+(sprout.count=(sprout.count||0)+1)+'-';
  const defs=[], forms=[];
  const fill=(name)=>'url(#'+prefix+name+')';
  const grad=(name,colors,x=0,y=1)=>{
    defs.push('<linearGradient id="'+prefix+name+'" x1="0" y1="0" x2="'+x+'" y2="'+y+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>');
  };
  const path=(d,c,extra='')=>forms.push('<path d="'+d+'" fill="'+c+'" '+extra+'/>');
  const line=(d,c,w=1,a=.6)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'" stroke-linecap="round"');
  const ellipse=(x,y,rx,ry,c,extra='')=>forms.push('<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" '+extra+'/>');
  grad('earth',['b58353','926342','674334','513628']);
  grad('twig',['bcdf76','6ca649','447138']);
  grad('bud',['cee697','94ba48','386636']);
  grad('stem',['acdc89','579455','754943']);
  grad('leaf',['bad862','7caf3b','357638','22553b'],.25,1);
  grad('fern',['9acd82','59995a','327455','284d46'],.3,1);
  grad('waxy',['c6dcc0','7daf8e','40765e','244c40'],.3,1);
  grad('blade',['c9e479','7eaf41','477f39','224b33'],.32,.96);
  grad('deep',['9dc852','3b8a42','175940','233f2e'],.2,.9);
  grad('blue',['b4dcb7','73ae88','307052','1b4d39'],.2,1);
  grad('shiny',['b8d962','589e36','317333','1d482d'],.2,1);
  grad('ivory',['edf1b9','ccbf79','997948']);
  const soil=()=>{
    ellipse(180,283,144,19,'#563112','opacity=".085"');
    path('M42 281Q48 275 68 274Q80 264 97 267Q115 255 131 257Q151 249 174 254Q190 247 213 256Q235 249 254 263Q278 262 285 272Q306 271 319 283Q276 295 183 297Q110 298 42 281Z',fill('earth'));
    let seed=17;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let k=0;k<134;k++) {
      const u=rand()*2-1, x=180+u*132, y=275+u*u*5+(rand()*2-1)*18*(1-u*u);
      ellipse(x.toFixed(1),y.toFixed(1),(rand()*5+.6).toFixed(1),(rand()*2.1+.35).toFixed(1),['#e5ae6f','#4a2e26','#b68758','#efc888'][k%4],'opacity="'+(rand()*.49+.14).toFixed(2)+'" transform="rotate('+Math.round(rand()*60-30)+' '+Math.round(x)+' '+Math.round(y)+')"');
    }
    ellipse(180,271,45,8,'#36221a','opacity=".48"');
  };
  soil();
  // Each blade follows a cubic midrib. Edges and veins follow its normal.
  const blade=(x0,x1,y1,x2,y2,x3,y3,w,tone,shape='point',y0=271)=>{
    const curve=(s,to=1,from=0)=>{
      const pts=[];
      for(let j=0;j<=22;j++){
        const t=from+(to-from)*j/22, a=1-t;
        const x=x0*a**3+3*x1*t*a*a+3*x2*t*t*a+x3*t**3, y=y0*a**3+3*y1*t*a*a+3*y2*t*t*a+y3*t**3;
        const dx=(x1-x0)*a*a+2*(x2-x1)*a*t+(x3-x2)*t*t,dy=(y1-y0)*a*a+2*(y2-y1)*a*t+(y3-y2)*t*t;
        const width=shape==='point'? (1-t)**.89*(.33+2.62*t) : shape==='round'? (.55+.52*Math.sin(t*2.62))*(Math.min(1,(1-t)*8)**.55) : (.76+.25*Math.sin(t*3))*(Math.min(1,(1-t)*15)**.43);
        const d=s*w*.5*width/Math.hypot(dx,dy);
        pts.push((x-dy*d).toFixed(1)+' '+(y+dx*d).toFixed(1));
      }
      return pts.join(' ');
    };
    path('M'+curve(-1)+'L'+curve(1,0,1)+'Z',fill(tone),'stroke="#245532" stroke-width=".55" stroke-opacity=".45"');
    path('M'+curve(0)+'L'+curve(1,0,1)+'Z','#123727','opacity=".24"');
    path('M'+curve(-.88)+'L'+curve(-.44,0,1)+'Z','#fffec3','opacity=".13"');
    if(w>16) for(const s of [-.77,-.45,-.19,.25,.51,.8])line('M'+curve(s,.975,.02),'#e1f1c7',.7,.23);
    line('M'+curve(0,.98,.03),'#efefac',kind==='crocus'?2.1:1.25,kind==='crocus'?.94:.59);
    line('M'+curve(-.98,.99,.09),'#dbef99',1,.58);
  };
  if(kind==='crocus'){
    for(const p of [[173,164,224,155,85,135,50],[182,183,175,200,120,201,64],[190,211,167,246,130,276,93],[168,139,190,102,128,76,116],[175,170,192,176,89,169,35],[187,192,189,221,109,227,84],[167,157,235,102,161,44,165],[179,155,209,135,135,110,85],[189,223,177,258,171,315,144],[183,192,213,220,162,249,147]])blade(...p,10.5,'deep','strap');
    path('M159 271L152 213Q175 237 187 273Z',fill('ivory'));
    path('M198 272L210 206Q187 227 175 272Z',fill('ivory'));
    line('M182 270 Q195 240 203 223','#fffdcd',2);
  } else if(kind==='daffodil'){
    for(const p of [[161,139,193,122,110,83,62],[174,173,142,184,78,173,35],[190,205,191,246,133,285,96],[187,192,207,212,94,223,54],[157,133,189,92,149,57,133],[167,140,169,150,93,133,56],[194,220,181,259,169,299,158],[173,186,184,179,127,189,95]])blade(...p,20,'blue','strap');
  } else if(kind==='tulip'){
    blade(181,193,177,224,89,257,52,71,'waxy');
    blade(178,171,165,168,100,147,33,59,'blue');
    blade(173,161,160,80,123,53,87,80,'waxy');
    blade(182,193,185,256,167,311,129,79,'blue');
    blade(170,174,223,151,177,124,146,47,'waxy');
  } else if(kind==='hyacinth'){
    for(const p of [[163,139,179,135,88,112,53],[190,206,190,186,101,196,42],[200,220,205,240,143,262,99],[174,166,165,154,108,152,72],[160,122,186,79,171,50,154],[190,211,194,233,175,292,156],[182,175,238,165,185,146,149]])blade(...p,40,'shiny','round');
  } else if(kind==='amaryllis'){
    grad('scape',['325d2d','91bd45','699538','2a5326'],1,0);
    grad('spathe',['f0dcb1','c0ce62','6b9636','446931']);
    blade(177,169,180,107,139,71,135,30,'deep','strap');
    blade(193,204,186,244,120,272,118,32,'deep','strap');
    path('M168 240Q175 165 168 94L190 94Q197 168 191 233Z',fill('scape'));
    path('M168 100 C145 84 158 48 191 22 Q193 40 201 55 Q211 83 189 100Z',fill('spathe'));
    path('M169 99Q156 63 191 24Q186 53 171 66Q178 86 186 100Z','#edf4aa','opacity=".58"');
    path('M188 29Q165 54 177 76Q191 73 195 53Z','#c15d5f','opacity=".60"');
    line('M172 99 Q201 73 191 24','#e9efb8',1.6,.95);
    line('M185 98 Q203 73 195 48','#416c33',1.2,.55);
    path('M141 270Q143 246 158 228L166 206Q183 228 196 204L205 231Q223 241 224 271Q207 281 141 270Z','#89754a');
    path('M145 266Q158 240 165 227Q165 245 194 255Q172 255 169 271Z','#b69b6c');
    path('M210 272Q204 248 178 235Q198 238 197 216Q197 238 219 258Z','#d8bc82');
  } else if(kind==='heart'){
    const frond=(x,y,r,z)=>{
      forms.push('<g transform="translate('+x+' '+y+') rotate('+r+') scale('+z+')">');
      path('M0 8 Q-14 1 -38 4 Q-40 -3 -31 -10Q-48 -16 -47 -36Q-33 -37 -20 -27Q-32 -45 -22 -52L-11 -42Q-15 -62 1 -79Q17 -65 13 -41L23 -53Q33 -43 21 -26Q33 -36 47 -34Q46 -17 30 -11Q40 -3 37 6Q15 2 0 8Z',fill('fern'));
      path('M0 7L1 -78Q16 -65 12 -41L23 -52Q32 -40 20 -26Q35 -36 47 -34Q44 -18 28 -11Q15 -9 0 7Z','#163e2b','opacity=".17"');
      line('M0 12L1 -70M0 4Q-17 -18 -40 -30M0 4Q23 -20 39 -28M0 -16L-20 -44M0 -16L20 -44','#d4e8a2',1.8);
      forms.push('</g>');
    };
    for(const d of ['M171 273Q156 198 99 170','M181 271Q199 176 167 108','M187 272Q199 177 262 128','M177 271Q183 218 226 202','M167 270Q165 244 132 237']) {
      line(d,fill('stem'),7,1);line(d,'#e4d999',1,.45);
    }
    for(const p of [[165,111,-12,.98],[140,136,-59,.71],[192,114,44,.65],[96,171,-55,.94],[89,183,-105,.69],[114,172,-7,.62],[260,126,29,.94],[258,150,81,.71],[238,134,-24,.69],[225,203,29,.86],[242,211,90,.8],[210,213,-18,.61],[134,238,-56,.85],[145,232,-5,.69]])frond(...p);
  } else {
    line('M179 271Q177 182 181 83',fill('twig'),12,1);
    line('M176 271Q174 182 178 83','#cfdb92',2,.8);
    const leaf=(x,y,r,z,f)=>{
      forms.push('<g transform="translate('+x+' '+y+') rotate('+r+') scale('+z+' '+(z*f)+')">');
      line('M-4 0L26 -5','#729743',5,1);
      path('M20 -5 Q27 -36 54 -39 L52 -43 Q64 -43 79 -38 L78 -42 Q95 -40 107 -29 L108 -34 Q129 -21 147 -4 Q123 7 110 17 L111 13 Q97 24 85 24L88 20 Q76 28 63 28L67 24Q51 31 37 21L40 20Q25 16 20 -5Z',fill('leaf'));
      path('M20 -5Q75 -16 147 -4Q121 7 109 16L109 13Q85 29 68 24Q36 31 20 -5Z','#1f4b28','opacity=".18"');
      line('M14 -5Q71 -15 142 -4M32 -8Q42 -24 62 -38M53 -10Q62 -23 83 -36M79 -10L104 -26M101 -9L119 -17M33 -8Q48 8 59 23M54 -10L83 20M79 -10L104 12M102 -8L124 3','#e3ec95',1.3,.67);
      forms.push('</g>');
    };
    leaf(181,92,-69,.52,.75);leaf(180,107,215,.88,-1);leaf(182,116,-21,.94,1);leaf(179,168,173,.94,-1);leaf(179,184,15,1,1);
    leaf(181,221,149,.56,-.74);
  }
  for(const [x,y,w,h,c] of [[148,273,10,4,'#795238'],[164,276,9,3,'#845638'],[204,274,14,3,'#805237'],[187,274,9,2,'#6f4733'],[161,274,4,2,'#b37c50'],[214,272,6,2,'#b0804c']])ellipse(x,y,w,h,c);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 340" role="img" aria-label="Young '+(kind==='heart'?'bleeding heart':kind)+' plant"><defs>'+defs.join('')+'</defs>'+forms.join('')+'</svg>';
}
