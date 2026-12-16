// The Orchard Heart carpet is woven for this cabin. Draw the pattern once
// at loom resolution, so the distant carriage and both eyes share its mips.
import * as T from 'three';
import {V,add,texture,TAU} from '../cretaceous/field.js';

const {sin,cos,PI}=Math;
const wine='#651532',ink='#420f2a',honey='#c68448',gold='#f5c878',light='#ffedbc',
  jade='#144853',celadon='#77aba1',pink='#e97385';

function tapestry(c,w,h){
  c.translate(w/2,h/2);c.scale(w/1440,h/1920);
  c.lineJoin=c.lineCap='round';
  function at(x,y,a,k,draw){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);draw();c.restore();
  }
  function gradient(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function line(color,width){
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  function paint(fill,edge,width=2){
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge)line(edge,width);
  }
  // Move to the first pair, then quadratic or cubic curves.
  function stem(x,y,...sections){
    c.beginPath();c.moveTo(x,y);
    for(const p of sections){
      if(p.length===6)c.bezierCurveTo(...p);
      else if(p.length===4)c.quadraticCurveTo(...p);
      else c.lineTo(...p);
    }
  }
  function stone(x,y,r,color,trim){
    c.beginPath();c.arc(x,y,r,0,TAU);paint(color,trim,2);
  }
  function couch(width){
    line(ink,width+5);line(honey,width+2);line(gold,width*.65);
    c.setLineDash([3,6]);line(light,width*.48);c.setLineDash([]);
  }
  function leaf(x,y,a,k,warm=false){
    at(x,y,a,k,()=>{
      stem(0,0,[-37,-20,-18,-63,6,-86],[6,-56,44,-23,0,0]);
      paint(warm?honey:jade,gold,3);
      stem(0,-5,[-11,-40,4,-69],[36,-11,0,-5]);
      paint(warm?gold:celadon);
      stem(-2,-1,[-10,-34,6,-82]);line(warm?light:gold,2);
      for(let j=0;j<4;j++){
        stem(0,-10-10*j,[13-j,-25-9*j]);line(warm?honey:jade,1.4);
      }
    });
  }
  function blossom(x,y,a,k,pale=false){
    at(x,y,a,k,()=>{
      const petal=gradient(0,-4,0,-54,pale?'#e17b6b':'#c03158',pale?'#ffe1b7':pink,pale?'#fff6d8':'#ffccb6');
      for(let j=0;j<5;j++){
        stem(0,3,[-18,-4,-34,-45,-7,-54],[0,-48],[7,-54],[34,-45,18,-4,0,3]);
        paint(petal,ink,4.6);line(light,2.6);
        for(let i=-1;i<=1;i++){
          stem(i,-5,[13*i,-26,i*9,-40]);line(pale?'#fff4db':'#ffe1b9',1.65);
        }
        c.rotate(TAU/5);
      }
      stone(0,0,13,wine,gold);
      for(let i=0;i<10;i++){
        stem(0,-6,[0,-17-i%2*4]);line(light,1.65);
        stone(0,-17-i%2*4,2.4,gold);c.rotate(TAU/10);
      }
      stone(0,0,6,gold);stone(-1,-1,3,light);
    });
  }
  // A peacock-blue guard stripe. A leaf and blossom repeat follows the
  // measured length of its rounded corners without a join at the foot.
  function frame(d){
    c.beginPath();c.roundRect(-720+d,-960+d,1440-2*d,1920-2*d,Math.max(10,178-d));
  }
  c.fillStyle=wine;c.fillRect(-720,-960,1440,1920);
  frame(14);paint(jade);couch(10);
  frame(28);line(gold,2);
  frame(103);line(gold,2);
  frame(116);paint(gradient(0,-960,0,960,ink,wine,'#99264a',wine,ink));couch(11);
  frame(131);line('#d57452',3);
  for(const k of [-1,1]){
    at(0,0,k<0?PI:0,1,()=>{
      const r=113,unit=PI*r/2;
      // Two corners and a long and a short side.
      for(let j=0;j<20;j++){
        let d=(j+.5)*(1084+1564+2*unit)/20,x,y,a;
        if(d<1084){x=d-542;y=-895;a=0}
        else if(d<1084+unit){
          a=(d-1084)/r;x=542+r*sin(a);y=-782-r*cos(a);
        }else if(d<2648+unit){x=655;y=-782+d-1084-unit;a=PI/2}
        else{
          a=PI/2+(d-2648-unit)/r;x=542+r*sin(a);y=782-r*cos(a);
        }
        at(x,y,a,1,()=>{
          stem(-78,0,[-26,58,26,-58,78,0]);line(honey,4.6);line(gold,2.1);
          leaf(-10,12,-1.67,.54,true);leaf(10,-12,1.47,.54,true);
          blossom(0,0,j*.42,.49,j%2===0);
        });
      }
    });
  }
  frame(137);c.save();c.clip();
  // Woven-in pomegranate lattice. Kept quiet behind the brighter brocade.
  c.globalAlpha=.18;
  for(let j=-8;j<=8;j++)for(let i=-3;i<=3;i++){
    at(i*218+j%2*109,j*111,0,1,()=>{
      stem(0,-111,[32,-54,97,-74,109,0],[97,74,32,54,0,111]);line('#ee8b76',3.5);
      stem(0,-49,[-4,-33,-43,-27,0,27],[43,-27,4,-33,0,-49]);paint('#fd9282');
      for(const k of [-1,1]){
        stem(k*19,25,[k*82,-11,k*39,-26,k*31,5],[k*48,7,k*25,12,k*19,25]);
        paint('#fd9282');
      }
      stone(0,39,6,gold);
    });
  }
  c.restore();
  // Four flowering cherry sprays curl towards the heart. Mirror the vines
  // to keep the big shapes balanced from either passenger's seat.
  for(const side of [-1,1])for(const end of [-1,1]){
    c.save();c.scale(side,end);
    stem(3,-681,[148,-883,483,-747,497,-508],[514,-265,263,-358,343,-499],[377,-559,462,-516,417,-467]);
    couch(10);
    stem(511,-220,[481,-413,240,-234,219,-580],[215,-689,87,-673,89,-590],[90,-539,160,-545,149,-595]);
    couch(8);
    stem(496,-505,[476,-622,585,-700,469,-768],[366,-828,266,-720,310,-647]);
    couch(7);
    stem(508,-225,[508,-125,397,-239,379,-100],[366,12,551,-7,501,-106],[475,-148,433,-102,457,-76]);
    couch(8);
    stem(408,-164,[354,-133,325,-82,339,-27]);line(gold,4);
    stem(250,-465,[265,-556,338,-568,367,-539]);line(gold,4);
    stem(498,-379,[539,-315,487,-293,495,-227]);line(gold,4);
    stem(423,-581,[457,-675,318,-637,266,-592]);line(gold,4);
    for(const [x,y,a,k,warm] of [[54,-726,.11,.73,1],[69,-738,1.15,.99],[166,-767,-.36,.61,1],
      [244,-651,1.71,.96],[295,-676,-.5,.81,1],[411,-660,.24,1.05],[487,-598,.97,.86,1],
      [425,-586,-1.33,1.12],[473,-532,-.34,.84,1],[498,-379,.52,.84],[463,-364,-.41,.74,1],
      [310,-386,.94,1.17],[262,-421,2.33,1],[220,-534,1.56,.91,1],[152,-637,2.46,.99],
      [66,-622,-.3,.81,1],[76,-555,2.67,.76],[435,-273,1.03,.94,1],[492,-264,.5,.83],
      [466,-182,-1.54,.94],[404,-170,2.66,.91,1],[521,-78,.25,.72,1],[343,-92,2.7,.86]])leaf(x,y,a,k,warm);
    blossom(484,-726,side*.4,1.4,true);blossom(371,-752,.19,.87);
    blossom(497,-547,.17,.87);blossom(385,-447,.28,1.32,end===1);blossom(474,-383,.79,.61,true);
    blossom(194,-693,.42,1.21,end!==1);blossom(123,-582,-.43,.75);
    blossom(251,-462,-.5,.6,true);blossom(479,-212,.3,1.02,true);blossom(443,-81,.61,.67);
    c.restore();
  }
  for(const a of [0,PI])at(0,0,a,1,()=>{
    stem(0,-773,[-132,-665,-79,-531,0,-475],[79,-531,132,-665,0,-773]);
    paint(jade,ink,12);couch(8);
    leaf(0,-591,0,1.16,true);
    blossom(0,-555,.13,.9,true);blossom(0,-763,.13,.7);
  });
  // Twelve lobes of silk around an opal heart, with a couched gold edge.
  function scallop(radius,bloom,dy){
    c.beginPath();
    for(let i=0;i<=384;i++){
      const a=TAU*i/384,r=radius+bloom*cos(12*a)+dy*cos(2*a);
      c.lineTo(r*sin(a),-1.15*r*cos(a));
    }
    c.closePath();
  }
  scallop(323,17,31);paint('#43213d');couch(15);
  scallop(308,17,31);paint(jade,gold,3);
  for(let j=0;j<12;j++){
    const a=TAU*j/12,r=278+20*cos(2*a);
    at(r*sin(a),-1.15*r*cos(a),a,1,()=>{
      for(const k of [-1,1])leaf(20*k,-1,k*1.63,.73,true);
      blossom(0,0,.18,.62+.17*cos(a)**2,j%3===0);
    });
  }
  scallop(221,4,8);paint('#8a2146');couch(11);
  scallop(202,3,8);line(gold,3);
  for(let i=0;i<60;i++){
    const a=TAU*i/60,r=194+8*cos(2*a);
    stone(r*sin(a),-1.15*r*cos(a),i%5?1.8:3.3,light);
  }
  for(const a of [0,PI]){
    at(0,0,a,1,()=>{
      for(const k of [-1,1]){
        stem(0,-139,[k*35,-155,k*83,-191,k*121,-132]);couch(5);
        leaf(k*119,-131,-k*1.07,.46,true);
        stone(k*121,-132,5,light,honey);
        stem(k*155,-69,[k*180,-17,k*161,17,k*114,30]);line(honey,6);line(gold,3);
        leaf(k*159,-66,k*2.29,.49,true);
        leaf(k*4,-147,k*.64,.73,true);
      }
      blossom(0,-188,.19,.57,true);
    });
  }
  stem(0,-77,[-98,-215,-265,-60,0,147],[265,-60,98,-215,0,-77]);
  paint(gradient(-60,-138,71,101,'#ffe6bf','#fff3db','#e4b9d1','#98d6dc','#57a8bc'));couch(19);
  c.save();c.clip();
  for(let i=2;i<=33;i++){
    c.save();c.translate(0,i*5);
    stem(-140,-115,[-59,-215,-30,-25,1,-83],[45,-174,129,-145,190,-94]);
    line('#fff7de50',2);c.restore();
  }
  c.restore();
  stem(-104,-35,[-107,-89,-51,-109,-23,-73]);line('#fff9e4',11);
  stone(-94,-3,6,light);
  for(const [x,y,k] of [[61,-45,1],[32,-22,.44],[83,-14,.32]]){
    at(x,y,0,k,()=>{
      stem(0,-30,[2,-3,21,0],[2,3,0,30],[-2,3,-21,0],[-2,-3,0,-30]);paint('#fffbed');
    });
  }
  // A small tile of interlaced silk. Bake the pile into the mip chain
  // instead of a per-pixel noise shader that sparkles at grazing angles.
  const tile=document.createElement('canvas');tile.width=tile.height=128;
  const p=tile.getContext('2d');
  let seed=712;
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){
    seed=seed*16807%2147483647;
    const v=(seed%126)+65;
    p.fillStyle='rgb('+v+','+v+','+v+')';p.fillRect(i*2,j*2,2,2);
    p.fillStyle=(j+i)%2?'#ffffff66':'#0000007a';
    p.fillRect(i*2,j*2,1+(i+j)%2,2-(i+j)%2);
  }
  c.globalCompositeOperation='overlay';c.globalAlpha=.45;
  c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(-720,-960,1440,1920);
}

// The front edge rolls up into a padded footrest where the two hitch
// struts enter the cabin. Use the existing upholstery and trim batches.
function bolster(b){
  const smooth=T.MathUtils.smoothstep;
  function roll(u,v){
    const x=(u-.5)*1.625,theta=v*PI/2;
    const side=smooth(Math.abs(x),.63,.814);
    const rear=-1.383+.083*side;
    const front=-(1.41+.408*Math.sqrt(1-(x/.945)**2))*.992;
    const fullness=.139-.013*cos(18*PI*u)-.015*side;
    return V(x,.708+fullness*sin(theta),front+(rear-front)*cos(theta));
  }
  const n=b.low?54:90;
  b.cloth('velvet',0x841d43,roll,n,8);
  for(const u of [0,1]){
    b.cloth('velvet',0x631331,(t,v)=>{
      const p=roll(u,t);p.y=.708+(p.y-.708)*v;return p;
    },8,1);
  }
  for(const [v,r,tint] of [[.41,.005,0xe49158],[.47,.004,0xffce79],[.96,.009,0xf7b964]]){
    b.strand('silk',tint,r,u=>roll(u,v),n,4);
  }
  for(let i=0;i<=9;i++){
    b.strand('silk',0xe99b76,.004,t=>roll(i/9,t),10,4);
    b.bead('gilt',0xf9bc59,...roll(i/9,.49).toArray(),.016,.011,.013,null,6);
  }
}

export function coachRug(body,low,inlay){
  if(inlay)bolster(inlay);
  const map=texture(low?960:1536,low?1280:2048,tapestry);
  map.anisotropy=4;
  const material=new T.MeshStandardMaterial({map,roughness:.82,vertexColors:true,
    bumpMap:low?null:map,bumpScale:.0011});
  // A rounded woven selvedge and rolled welt with a soft ridge over
  // each of the two springs. All rings share a continuous planar UV.
  const points=[],uv=[],colors=[],idx=[];
  const smooth=T.MathUtils.smoothstep;
  let previous=0;
  for(const [d,h,shade] of [[0,.707,.25],[1,.732,.56],[5,.741,.9],[12,.746,1],[18,.745,1],[23,.742,.87],[31,.743,1],
      [64,.743,1],[110,.745,1],[119,.745,1],[130,.742,.91],[150,.744,1],[213,.746,1],[300,.746,1],[430,.746,1],[570,.746,1],[671,.746,1]]){
    const start=points.length/3,r=Math.min(178,(720-d)*.75),a=720-d-r,b=960-d-r;
    function stitch(u,v){
      const x=u*.813/720,z=v*.975/960-.426;
      const spring=.053*smooth(-z,.94,1.4)*smooth(Math.abs(x),.37,.58)*(1-smooth(Math.abs(x),.69,.813));
      points.push(x,d?h+spring:h,z);
      uv.push(.5+u/1440,.5-v/1920);colors.push(shade,shade,shade);
    }
    for(let j=0;j<4;j++){
      const angle=(j-1)*PI/2;
      const x=j===0||j===1?a:-a,y=j===0||j===3?-b:b;
      for(let i=0;i<8;i++)stitch(x+r*cos(angle+i*PI/16),y+r*sin(angle+i*PI/16));
      const count=j%2===0?15:19;
      for(let i=0;i<count;i++){
        const f=1-2*i/count;
        if(j%2===0)stitch(x+r*cos(j*PI/2),y*f);
        else stitch(x*f,y+r*sin(j*PI/2));
      }
    }
    const n=points.length/3-start;
    if(d===671)stitch(0,0);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      if(start)idx.push(previous+i,start+i,start+j,start+j,previous+j,previous+i);
      if(d===671)idx.push(start+n,start+j,start+i);
    }
    previous=start;
  }
  const g=new T.BufferGeometry();
  for(const [name,list,size] of [['position',points,3],['uv',uv,2],['color',colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(list,size));
  g.setIndex(idx);g.computeVertexNormals();
  const rug=add(body,g,material);rug.name='Orchard Heart';
  return rug;
}
