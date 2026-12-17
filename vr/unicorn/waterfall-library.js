// The picture book opens on a lectern facing the crossing. Each turn
// takes the printed sheet around the gutter, with a different picture
// and text on the two faces. All pages can also be read on the sign.
import * as T from 'three';
import {V,half,tau,pearl,gold,champagne,rose,brass,sea,ink,teal,lamp} from './waterfall-stone.js?v=falls48';
import {hall} from './waterfall-plan.js?v=falls48';
import {dice} from './gardens.js?v=petals36';
import {playLines} from './play-lines.js?v=pomelo49';

const {sin,cos,PI,abs,floor}=Math;
const oak=0xa7522f,walnut=0x60302b,binder=0x297771,leather=0x882f47;
const steps=['brook-note','brook-scarlet','brook-fly','brook-high'];
const prose=steps.map(id=>playLines[id]);
const headings=['The little bell','A glint of gold','Over the falls','Two voices'];
const signs=['Below the bridge','The red ribbon','Up, up, up!','The answer'];

function bookcase(b,random,length,count,tiers){
  const colors=[0xcb5746,0x392440,0x25555a,0xaa3638,0x3a6396,0x46344d,0x415443,
                0x714830,0x752541,0x92655a,0x3a344b,0x994e29,0x216978,0x4c3d6a];
  const unit=length/count,tier=.837,H=tiers*tier+.54;
  b.block('wood',walnut,0,H*.5,0,length,H,.82);
  b.block('velvet',0x2d1630,0,H*.5,.424,length-.22,H-.42,.024);
  for(let i=0;i<=count;i++){
    const X=i*unit-length*.5;
    b.block('wood',oak,X,H*.5,.592,.192,H,.44);
    b.block('gilt',brass,X,H*.5,.827,.046,H,.049);
    for(const y of [.59,H-.25])b.block('gilt',gold,X,y,.57,.303,.087,.56);
    if(i===0)continue;
    const start=X-unit+.129,stop=X-.118;
    for(let k=0;k<tiers;k++){
      const Y=.48+k*tier;
      b.block('wood',oak,X-unit*.5,Y,.639,unit-.19,.085,.431);
      b.block('gilt',gold,X-unit*.5,Y+.023,.856,unit-.19,.014,.026);
      let x=start;
      while(x<stop-.081){
        const w=Math.min(stop-x,random()*.163+.101),h=(.4+random()*.329);
        const y=Y+.048,x0=x+w*.5,z=.622+random()*.031,c=colors[floor(random()*colors.length)];
        b.block('velvet',c,x0,y+h*.5,z,w-.011,h,.336);
        const band=random()>.41;
        for(const v of (band?[.175,.774]:[.83])){
          b.block('gilt',band?brass:gold,x0,y+.025+h*v,z+.171,w-.024,.026,.012);
        }
        if(random()>.63){
          b.block('silk',0x351b2a,x0,y+.533*h,z+.171,w*.72,.14,.011);
          b.block('gilt',champagne,x0,y+.536*h,z+.183,w*.311,.042,.01,[0,0,PI/4]);
        }
        x+=w+.003;
      }
    }
    const centre=X-unit*.5;
    b.block('wood',walnut,centre,.214,.61,unit-.21,.388,.42);
    b.block('wood',oak,centre,.218,.84,unit-.336,.297,.075);
    b.bead('gilt',gold,centre,.222,.894,.046,.045,.064,undefined,7);
  }
  for(const [y,w,d,r,m,c] of [[.1,.21,.82,.13,'wood',oak],[.211,.035,.89,.28,'gilt',brass],
    [H-.128,.211,.901,.188,'wood',oak],[H+.011,.079,.932,.21,'gilt',gold],[H+.119,.124,.97,.314,'wood',walnut]]){
    b.block(m,c,0,y,d/2-.036,length+r,w,d);
  }
  for(let j=0;j<count;j++){
    const x=unit*(j+.5)-length*.5;
    b.strand('gilt',gold,.033,u=>V(x-unit*.443*cos(PI*u),H+.17+.613*sin(PI*u),.63),12,5);
    b.gem(rose,x,H+.421,.623,.11,.225,.093);
    b.ring('gilt',gold,x,H+.421,.623,.202,.02,undefined,V(.77,1.19,1),12);
    for(const d of [-1,1])b.strand('gilt',gold,.03,u=>V(x+d*(.23+.57*u),H+.227+.334*sin(PI*u),.619),9,5);
  }
}

function archive(room,atelier){
  const {make,finish}=atelier,r=dice(123);
  for(const [x,z,angle,w,n,tiers] of [[.5,-7.805,0,14.17,6,9],
    [-9.21,5.977,half,3.648,2,7],[8.316,-2.331,-half,8.517,4,7]]){
    const b=make();
    bookcase(b,r,w,n,tiers);
    const shelf=finish(room,b,'Walnut shelves and gilt bindings',false);
    shelf.position.set(x,0,z);shelf.rotation.y=angle;
  }
  const b=make();
  for(const sign of [-1,1]){
    const x=sign*3.42;
    b.turn('wood',oak,x,0,-4.9,[[.52,0],[.52,.16],[.371,.285],[.21,.54],[.177,1.05],[.353,1.17],[.313,1.4],[.097,2.96],[.226,3.11]],12);
    for(const y of [.11,.249,1.21,1.41,2.98])b.turn('gilt',gold,x,y,-4.9,[[.34-.074*y,0],[.468-.059*y,.061],[.33-.082*y,.111]],15);
    lamp(b,x,3.087,-4.9,1.93);
    for(const d of [-1,1]){
      b.strand('gilt',gold,.047,u=>V(x+d*.557*sin(u*half),1.86+.38*sin(u*PI)+.94*u,-4.9),16,6);
      lamp(b,x+d*.56,2.784,-4.9,1.423);
    }
  }
  finish(room,b,'The library lamps');
}
function stand(room,atelier){
  const {make,finish}=atelier,b=make();
  b.turn('wood',oak,0,0,0,[[1.21,0],[1.251,.141],[.96,.217],[.86,.255],[.56,.39],[.611,.553],[.496,.63],[.33,.79],[.312,.824],[.004,.83]],26,V(1,1,.63));
  for(const [h,w] of [[.12,1.24],[.24,.9],[.538,.63],[.64,.539]]){
    b.turn('gilt',gold,0,h,0,[[w-.02,-.046],[w+.04,-.019],[w+.04,.008],[w,.034]],26,V(1,1,.63));
  }
  for(const d of [-1,1]){
    b.strand('wood',oak,.124,[V(0,.58,0),V(d*.614,.741,.02),V(d*1.212,.518,.13),V(d*1.455,.815,.1),V(d*1.333,.974,.082)],21,9);
    b.strand('gilt',gold,.033,u=>V(d*(.06+u*1.37),.583+.173*sin(u*PI*2),.202),19,5);
    b.bead('gilt',gold,d*1.382,.771,.158,.217,.201,.166);
  }
  finish(room,b,'The reading stand');
  const cover=make();
  for(const d of [-1,1]){
    cover.block('wood',walnut,d*.886,0,-.219,1.786,2.095,.173);
    cover.block('enamel',binder,d*.886,0,-.149,1.776,2.068,.064);
    cover.block('silk',0xffdfae,d*.844,0,-.068,1.68,1.971,.116);
    for(let i=0;i<5;i++){
      const z=-.023-i*.018;
      cover.block('gilt',i%2?champagne:brass,d*1.687,0,z,.009,1.983,.011);
      cover.block('gilt',i%2?champagne:brass,d*.843,-.982,z,1.68,.009,.011);
    }
    for(const s of [-1,1]){
      cover.block('gilt',gold,d*1.609,s*.96,-.125,.284,.13,.097);
      cover.block('gilt',champagne,d*1.702,s*.865,-.118,.103,.329,.077);
      cover.gem(rose,d*1.711,s*.975,-.072,.06,.056,.043);
    }
  }
  cover.rod('gilt',gold,V(0,-1.082,-.22),V(0,1.082,-.22),.159,.159,12);
  cover.block('wood',oak,0,-1.024,-.123,3.775,.099,.599);
  cover.block('gilt',gold,0,-1.039,.17,3.809,.041,.058);
  cover.cloth('velvet',leather,(u,v)=>V(-.82+u*.13,-.961-v*(.421-.09*abs(u-.5)),.037+.219*sin(half*v)),6,10);
  return finish(room,cover,'The book of Brook');
}


// Lay out the initial, folios and fillets at the same scale on every page.
// Two atlases are shared by the fixed paper and the turning leaf.
function printing(brook,left,low){
  const W=low?478:746,H=Math.round(W*1.174);
  const page=document.createElement('canvas'),c=page.getContext('2d');
  page.width=W*2;page.height=H*2;
  const rand=dice(7248),gold='#bd7628',berry='#91394b';
  function border(x,y,w,h,s=3,color=gold){
    c.strokeStyle=color;c.lineWidth=s;c.strokeRect(x,y,w,h);
  }
  function flower(x,y,r){
    c.save();c.translate(x,y);
    for(let j=0;j<5;j++){
      c.rotate(tau/5);c.beginPath();c.fillStyle=j%2?'#dd7364':'#ad4651';
      c.ellipse(0,-r*.48,r*.32,r*.56,0,0,tau);c.fill();
    }
    c.fillStyle='#e5ac42';c.beginPath();c.arc(0,0,r*.31,0,tau);c.fill();c.restore();
  }
  function word(s,y,pt,col,italic=false){
    c.fillStyle=col;c.font=(italic?'italic ':'bold ')+pt+'px Georgia,serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText(s,376,y,603);
  }
  for(let k=0;k<4;k++){
    const i=k%2,j=floor(k/2);
    c.save();c.translate(i*W,j*H);c.scale(W/752,H/884);
    const shade=c.createLinearGradient(left?752:0,0,left?0:752,0);
    for(const [s,v] of [[0,'#b59572'],[.096,'#fff4d9'],[.38,'#fffce6'],[.81,'#fff3d7'],[1,'#eed5ac']])shade.addColorStop(s,v);
    c.fillStyle=shade;c.fillRect(0,0,752,884);
    c.fillStyle='#c0996123';
    for(let f=0;f<4760;f++)c.fillRect(rand()*752,rand()*884,1+rand()*2,1+rand());
    border(34,28,684,828,3);border(40,34,672,816,1.8,'#d6a043');
    border(58,52,636,780,2,'#417075');
    for(const x of [58,694])for(const y of [52,832])flower(x,y,23);
    for(const y of [101,778]){
      for(const x of [142,610]){
        border(x-56,y,111,1,2);flower(x,y,13);
      }
      flower(376,y,21);
      for(const d of [-1,1]){
        c.beginPath();c.moveTo(376+d*23,y);c.quadraticCurveTo(376+d*94,y-29,376+d*133,y+3);
        c.quadraticCurveTo(376+d*143,y+23,376+d*132,y+11);c.strokeStyle='#ba7f30';c.lineWidth=3;c.stroke();
      }
    }
    if(left){
      const w=brook.width/2,h=brook.height/2;
      word(headings[k],193,65,berry,true);
      c.drawImage(brook,w*i+4,h*j+4,w-8,h-8,76,254,600,401);
      border(75,253,602,403,5);border(82,260,588,389,1.6,'#ffe6a7');
      word('‹    '+['I','II','III','IV'][k]+'    ›',707,47,'#755432');
    }else{
      const lines=[
        ['Brook heard','a tiny “ting!”','beneath the','silver bridge.'],
        ['A little bell,','tied with a red','ribbon, lay among','the pebbles.'],
        ['Brook caught','the ribbon and','flew straight','up the falls.'],
        ['Ting! The great','bell answered.','Can you ring','it, too?']
      ][k];
      word(signs[k],201,51,'#155765');
      for(let n=0;n<lines.length;n++)word(lines[n],329+n*91,72,'#492339');
      word((k===3?'Read again':'Turn the page')+'  ›',706,44,berry,true);
    }
    c.restore();
  }
  const tex=new T.CanvasTexture(page);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  return tex;
}
function paper(book,atlas,side,turn){
  const g=new T.PlaneGeometry(1,1,turn?32:12,turn?10:2);
  const {position,uv}=g.attributes,cols=g.parameters.widthSegments+1;
  const colors=new T.BufferAttribute(new Float32Array(position.count*3),3);
  g.setAttribute('color',colors);
  const mat=new T.MeshBasicMaterial({map:atlas,vertexColors:true,toneMapped:false,side:side<0?T.BackSide:T.FrontSide});
  const mesh=new T.Mesh(g,mat);
  mesh.frustumCulled=false;
  book.add(mesh);
  function print(page){
    const i=page%2,j=floor(page/2);
    for(let n=0;n<uv.count;n++){
      const u=(n%cols)/(cols-1),v=1-floor(n/cols)/g.parameters.heightSegments;
      uv.setXY(n,.5*(i+.005+.99*(side<0?1-u:u)),.5*(1-j+.005+.99*v));
    }
    uv.needsUpdate=true;
  }
  function bend(p){
    const curl=sin(PI*p);
    for(let row=0;row<=g.parameters.heightSegments;row++){
      const v=row/g.parameters.heightSegments,y=(.5-v)*1.954;
      let x=0,z=turn?.042:.019;
      for(let k=0;k<cols;k++){
        const u=k/(cols-1),n=row*cols+k;
        const angle=PI*p+.148*cos(PI*(u-.5/(cols-1)))*(1-2*p)+curl*((.52-u)*.97+.164*(v-.5));
        if(k){x+=cos(angle)*1.677/(cols-1);z+=sin(angle)*1.677/(cols-1)}
        position.setXYZ(n,x,y,z);
        const shade=1-.21*curl-.26*Math.exp(-u*12);
        colors.setXYZ(n,shade,shade,shade);
      }
    }
    position.needsUpdate=colors.needsUpdate=true;g.computeBoundingSphere();
  }
  print(0);bend(side<0?1:0);mesh.visible=!turn;
  return {mesh,print,bend};
}
export function library(root,atelier,sound){
  const room=new T.Group();root.add(room);
  room.position.set(-22.46,hall,-29);room.rotation.y=half;
  room.name='The story library';
  archive(room,atelier);
  const casework=stand(room,atelier);
  casework.position.set(0,1.821,-.03);casework.rotation.x=-.269;
  const {maps,low}=atelier;
  const art=printing(maps.brook.image,true,low),text=printing(maps.brook.image,false,low);
  maps.brook.dispose();delete maps.brook;
  const left=paper(casework,art,-1,false),right=paper(casework,text,1,false);
  const back=paper(casework,art,-1,true),front=paper(casework,text,1,true);
  const at=V(-22.4,hall+1.89,-29);
  let page=0,to=0,sign=1,begin=-1,flipping=false;
  function turn(t,d=1){
    if(flipping)return {};
    sign=d;to=(page+d+4)%4;
    begin=t;flipping=true;front.mesh.visible=back.mesh.visible=true;
    front.print(d>0?page:to);back.print(d>0?to:page);
    front.bend(d>0?0:1);back.bend(d>0?0:1);
    if(d>0)right.print(to);else left.print(to);
    sound?.page?.(at);
    return {text:prose[to]};
  }
  function tick(t){
    if(!flipping)return;
    const p=Math.min(1,(t-begin)/1.03),u=.5-sign*.5*cos(p*PI);
    front.bend(u);back.bend(u);
    if(p>=1){
      page=to;
      left.print(page);right.print(page);
      front.mesh.visible=back.mesh.visible=flipping=false;
    }
  }
  function touch(ray,t){
    const hit=ray.intersectObjects([left.mesh,right.mesh],false)[0];
    if(hit&&hit.distance<12)return turn(t,hit.object===left.mesh?-1:1);
  }
  return {room,tick,touch,turn,get page(){return page}};
}
