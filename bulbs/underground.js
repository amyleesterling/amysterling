// Enlarged dormant specimens for the garden field guide.
function underground(kind, id = '') {
  const pre = 'u' + (underground.seq=(underground.seq||0)+1) + '-';
  const ref = k => 'url(#'+pre+k+')';
  const path = (d,f,o=1)=>'<path d="'+d+'" fill="'+f+'" opacity="'+o+'"/>';
  const line = (d,c,w=1,o=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" opacity="'+o+'"/>';
  const grad = (name,colors,vertical=false)=>'<linearGradient id="'+pre+name+'" '+(vertical?'x2="0" y2="1"':'')+'>'+colors.split(' ').map((col,i,arr)=>'<stop offset="'+i/(arr.length-1)+'" stop-color="#'+col+'"/>').join('')+'</linearGradient>';
  let seed=23;
  const r=()=>((seed=seed*16807%2147483647)/2147483647);
  const c=kind==='crocus', a=kind==='amaryllis', d=kind==='daffodil', t=kind==='tulip', h=kind==='hyacinth', b=kind==='heart';
  const colors=c?'734423 be854f edc98a d6a369 b57a43 774422 502e1f':
    h?(id==='pink'?'8e4748 d78481 f8cbb6 df9d94 b65b60 893c45 582c38':'482741 855083 cf95bb b275aa 824881 522d58 36243c'):
    a?'4f311f a46539 d69962 b87646 925128 683319 42291f':
    d?'694027 b47d41 f0c885 d8a255 b57433 784222 583222':
    '622716 ae5125 eb9246 c46831 9d411d 793019 441b13';
  let defs=grad('skin',colors)+grad('bud','5d6738 cadd83 dbdeb0 e5b67f',true)+grad('wood','f4cd91 b27443 6e3b25 46281e',true)+grad('tip',b?'982e41 fb9f9c ffdfbb b54851':'845135 f0d3a0 ca985a 764528');
  let g='';
  if(b||kind==='sunflower'){
    // The fleshy crown of bleeding heart and the sunflower's branching rhizome.
    for(let i=0;i<(b?11:26);i++){
      let x=98+r()*154,y=102+r()*24, end=x+Math.round((x-175)*.46+r()*72-36);
      let ey=228+r()*84, n=(r()-.5)*112;
      let s='M'+x+' '+y+' C'+(x+n)+' 179 '+(end-n)+' 195 '+end+' '+ey;
      let w=b?10+r()*12:1+r()*5;
      g+=line(s,'#5e341e',w)+line(s,'#ac693d',w*.76)+line(s,'#e9b882',w*.28,.8);
      for(let j=0;j<4;j++){
        let u=.25+r()*.75, v=1-u, px=v*v*v*x+3*v*v*u*(x+n)+3*u*u*v*(end-n)+u*u*u*end;
        let py=v*v*v*y+3*v*v*u*179+3*u*u*v*195+u*u*u*ey;
        let m=(r()-.5)*85;
        g+=line('M'+px+' '+py+' q'+m+' 8 '+m*.64+' 30 t'+m*.37+' '+Math.min(22,286-py),'#86522f',.7+r()*1.5);
      }
    }
    let tips=b?[[105,99,-34,1],[131,105,-15,.86],[176,91,3,1.28],[201,98,24,.84],[240,115,28,.93]]:[[77,127,-48,.58],[212,100,14,.65],[276,134,46,.6]];
    if(!b)g+=path('M149 109 L138 35 147 38 153 30 162 34 178 114Z',ref('tip'))+line('M145 42L156 94 M156 40L167 102','#683c25',2,.6);
    for(const [x,y,ang,z] of tips)g+='<g transform="translate('+x+' '+y+') rotate('+ang+') scale('+z+')">'+path('M0 19 Q-26 1 0 -47 Q24 -3 0 19',ref('tip'))+path('M-13 -17 Q-3 0 11 6 L-6 15Z',ref('tip'))+'</g>';
    g+=path(b?'M73 114 Q77 78 130 86 Q149 66 166 76 Q215 78 222 95 Q251 87 269 114 Q253 147 194 139 Q157 157 126 135 Q81 153 73 114':'M44 144 Q64 102 109 110 Q132 84 158 86 L213 90 Q249 117 305 126 L316 141 Q258 146 215 125 L165 137 Q142 145 114 131Z',ref('wood'));
    for(let i=0;i<45;i++){
      let x=89+r()*158,y=99+r()*30;
      g+=line('M'+x+' '+y+'q-6 3 -2 8',r()>.5?'#f5d2a8':'#432013',1+r()*2,.53);
    }
  }else{
    const body=c?'M167 112 Q173 90 151 59 L181 82 187 62 194 100 Q204 113 242 119 C336 145 311 241 214 252 L161 253 C44 252 27 145 128 121 Z':
      t?'M206 34 C202 82 178 78 134 105 C48 160 90 259 153 271 L206 270 C299 245 274 157 247 121 Q227 99 217 46 L211 60Z':
      d?'M158 30 L178 40 196 26 Q190 84 217 114 C283 197 240 254 202 263 L151 262 C63 230 106 153 140 106 Q159 82 158 30Z':
      a?'M136 49 L151 41 166 51 178 37 194 45 213 39 Q207 89 238 108 C313 151 279 236 212 251 L154 250 C57 228 69 132 117 111 Q148 93 136 49Z':
      'M154 72 L175 88 197 68 Q204 96 241 115 C312 151 283 245 208 265 L157 265 C56 239 62 130 119 112 Q149 101 154 72';
    let y=c?247:a?242:d?254:260, top=c?96:t?52:d?44:a?58:85;
    for(let i=0;i<(a?14:25);i++){
      let x=150+r()*61, dx=(x-180)*(a?2.6:1.1)+48*r()-24, dy=a?34+r()*46:12+r()*39;
      let s='M'+x+' '+y+'q'+(dx*.32)+' '+(dy*.58)+' '+(dx*.75)+' '+(dy*.7)+' t'+(dx*.25)+' '+(dy*.3);
      let w=a?3+r()*6:r()*2.6+.7;
      g+=line(s,'#835b39',w)+line(s,'#e5be88',w*.55);
    }
    if(d)g+=path('M198 249 Q195 174 257 135 L269 92 278 112 289 101 C273 149 323 242 198 249',ref('skin'))+line('M225 234Q264 204 270 132','#76451e',3,.6);
    if(h||a||t)g+=path(h?'M163 106 Q161 69 175 47 L184 61 193 55 192 108':a?'M144 70 L146 27 166 32 176 24 207 28 206 63':'M199 67 L206 30 211 41 220 23 216 76',ref('bud'));
    defs+='<clipPath id="'+pre+'clip">'+path(body,'white')+'</clipPath>';
    g+='<g clip-path="'+ref('clip')+'">'+path(body,ref('skin'));
    for(let i=0;i<94;i++){
      let k=(r()-.5)*2, x=(t?211:178)+k*(a?39:13), start=top-38+r()*51;
      let q=180+k*(c?196:135), v=180+k*(c?169:110), end=180+k*32;
      let s='M'+x+' '+start+' C'+(x+k*9)+' 125 '+q+' 100 '+v+' 198 Q'+(v-k*8)+' '+(y-9)+' '+end+' '+(y+17);
      let color=r()>.5?'#fff4cc':'#361627';
      g+=line(s,color,r()*2+.6,.05+r()*.26);
    }
    if(c)for(let i=0;i<12;i++)g+=line('M50 '+(110+i*12)+' Q174 '+(196+i*10)+' 309 '+(104+i*12),'#744525',1.1,.47);
    for(let i=0;i<115;i++)g+=line('M'+(77+r()*208)+' '+(59+r()*191)+'l'+(r()*4-2)+' '+(r()*6+1),r()>.5?'#401f18':'#fff4d1',r()*2+.5,.25);
    g+=path('M75 182 Q172 303 301 183 L278 289 66 293Z','#331622',.15);
    if(!c)g+=path('M181 103 Q251 135 224 249 Q275 169 181 103','#41201e',.35)+line('M186 106 Q251 135 224 249','#ffedbe',2,.5);
    g+='</g>'+line(body,'#502522',1.2,.54);
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 340"><defs>'+defs+'</defs>'+g+'</svg>';
}
