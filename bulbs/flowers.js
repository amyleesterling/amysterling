// Botanical silhouettes drawn in a 300-unit frame, from the soil to the highest petal.
function flower(id) {
  const key = 'fg'+(flower.serial=(flower.serial||0)+1)+'-';
  let defs = '';
  const grad=(n,...cols)=>{
    defs+='<linearGradient id="'+key+n+'" x1="0%" x2="30%" y1="0%" y2="100%">'+cols.map((c,i)=>'<stop offset="'+i/(cols.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
    return 'url(#'+key+n+')';
  };
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const path=(d,c,s="none",w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const stem=(d,w=6,c="#4f803a")=>path(d,"none",c,w);
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const at=(x,y,art,r=0,s=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')">'+art+'</g>';
  const leaves=grad('leaf','#a2ca52','#53953e','#225b43'), cool=grad('cool','#8dbe7c','#42885d','#215e54');
  const leaf=(x,y,h,dx,w,col=leaves)=>at(x,y,path(`M0 0 Q${dx*.3-w} ${-h*.63} ${dx} ${-h} C${dx*.45+w} ${-h*.6} ${w*.6} ${-h*.1} 0 0`,col)+stem(`M0 0 Q${dx*.38} ${-h*.54} ${dx} ${-h}`,1.5,'#ffffff55'));
  const rays=(n,petal,angle=0)=>seq(n,i=>at(0,0,petal,i*360/n+angle));
  const strap=()=>leaf(98,300,169,-78,26,cool)+leaf(98,300,186,62,29)+leaf(100,300,139,86,22,cool)+leaf(103,300,112,-95,21)+leaf(96,300,103,25,21,cool);
  const gold=grad("sun","#fff780","#ffc409","#eb7805");
  let art="";
  if(id==="gold"||id==="tommies"){
    const hue=id==='gold'?gold:grad('croc','#e5cbff','#a775df','#643196');
    const shade=id==='gold'?grad('amber','#ffe660','#ee8500'):grad('mauve','#c395e5','#602983');
    art=seq(11,i=>leaf(97+i%5*2,300,127+(i*73)%105,(i-5)*18,6+(i%4),i%2?leaves:cool));
    const cup=stem('M0 0 Q0 84 4 218',11,'#adae69')+at(0,0,path("M0 2 C-35 -35 -24 -115 0 -115 S34 -40 0 2Z",shade))+
      seq(3,i=>at(0,-50,stem('M0 0L0 -40',4,'#ffb600')+dot(0,-40,5,'#ed7902'),i*18-18))+
      [-1,1].map(sign=>at(0,0,path('M0 0 C-28 -9 -37 -103 -11 -104 C17 -102 25 -23 0 0',hue)+'',sign*25)).join('')+
      path('M0 2 C-20 -5 -39 -81 -1 -81 C33 -81 23 -8 0 2',hue)+stem('M0 -2Q-6 -31 -1 -63',2,'#ffffff55');
    art+=at(64,186,cup,-17,.71)+at(140,177,cup,16,.73)+at(100,117,cup)+leaf(101,300,142,-25,7);
  } else if(id==='dwarf'){
    const white=grad('ivory','#fffefa','#fffde1','#ffe783');
    const daff=(a,b)=>rays(6,path('M0 4Q-24 -14 -15 -43 Q-8 -56 0 -57 Q29 -44 19 -19 Q14 -4 0 4',a,'#dfb236',.8))+
      dot(0,0,24,b)+rays(10,dot(0,-19,7,b))+dot(1,1,15,'#e8830b')+rays(6,dot(0,-7,2.7,'#ffe86d'));
    art=stem('M100 300 Q128 113 90 61M93 300 Q82 157 47 135M107 300 Q167 80 154 102',7)+strap()+
      at(90,59,daff(white,gold))+at(154,111,daff(gold,"#ffb300"),3,.74)+at(45,137,daff(gold,'#ffae03'),-8,.72);
  } else if(id==='pink'||id==='blue'){
    const pink=id==='pink';
    const petals=pink?grad('blush','#ffebee','#ff91b7','#d23f7d'):grad('delft','#dae5ff','#7f95f5','#4332b5');
    const shadow=pink?'#c43b6b':'#47319f';
    const florets=rays(6,path('M0 2C-12 -13 -3 -21 2 -19 Q11 -12 0 2',petals))+
      dot(0,0,4,shadow)+dot(-1,-1,1.6,'#fff4d1');
    art=stem('M101 300L100 26',13)+path('M101 12 C57 18 51 120 58 136 Q100 160 143 136 C154 99 130 10 101 12',shadow);
    for(let row=0;row<7;row++){
      const n=row===0?1:row<3?3:4;
      art+=seq(n,i=>at(100+(i-(n-1)/2)*(20+row),21+row*20+Math.cos(i*6+row)*2,florets,i*42+row*14,.98+row*.045));
    }
    art+=strap();
  } else if(['everton','cream','king'].includes(id)){
    const simple=id==='king',cream=id==='cream';
    const p=cream?grad("berry","#fff0df","#ff9caa","#cf2e5b"):simple?grad("scarlet","#fd553f","#e7191b","#87132d"):grad("ruby","#ff4551","#c40f31","#6d0725");
    art=stem("M100 300 Q89 160 104 60",8)+leaf(99,300,197,-77,48,cool)+leaf(102,300,159,85,52,cool)+leaf(94,300,138,-42,31)+leaf(102,300,105,68,35,cool);
    if(simple){
      art+=at(104,62,path('M0 2 C-26 1 -30 -60 0 -60 S31 2 0 2',p)+path('M0 3 Q-31 2 -31 -51Q-5 -53 6 -10Z',p)+path('M-12 1 Q-11 -41 29 -56 Q37 8 -12 1',p),4);
    }else{
      const rim=cream?'#fff1df':'#fff0e6';
      const layer=(n,dy,scale,angle)=>seq(n,i=>at(0,dy,path('M0 0 C-13 -4 -30 -33 -18 -46 Q-10 -52 0 -49 Q11 -54 19 -46 C32 -20 13 -6 0 0Z',p,rim,1.5),(i-(n-1)*.5)*angle,scale));
      art+=at(104,62,layer(5,-3,1.1,21)+layer(6,0,.95,17)+layer(3,1,.77,30)+layer(2,1,.57,49),-2);
    }
  } else if(id==='heart'){
    const pink=grad('heart','#ffabc4','#f22b69','#a61649');
    const heart=path("M0 -1 C-21 -14 -20 12 -8 16 Q-1 21 0 29 Q3 21 9 16 C21 10 19 -15 0 -1",pink)+path("M0 13 Q-8 26 0 32Q8 26 0 13","#fff3ef",'#d25b7f')+stem('M-9 1Q-14 4 -10 9',2,'#ffd7d7');
    const arc=stem('M0 245 C0 17 59 -61 161 20',4,'#77404d')+
      [ [17,65],[36,21],[63,0],[91,-7],[119,-4],[144,8],[162,20]].map(([x,y],i)=>at(x,y,stem('M0 -4V12',2,'#815246')+at(0,12,heart,0,.95-.035*i))).join('');
    const frond=stem('M0 0Q-14 -42 0 -98',3)+seq(5,i=>at(-4,-18-i*15,path("M0 0 C-16 -7 -15 -26 -12 -31 L-6 -24 Q-9 -33 1 -43 Q7 -35 6 -24 L14 -30 Q16 -6 0 0",i%2?cool:leaves),i%2?55:-55,1-i*.06))+leaf(-4,-81,42,5,15);
    art=stem("M94 300 Q86 214 29 170",4,"#77404d")+at(26,14,arc,0,.98)+
      '<g transform="translate(175 105) scale(-.78 .80)">'+arc+'</g>'+
      seq(6,i=>at(95,300,frond,-43+i*17,i===2?1.2:.87+.15*Math.sin(i)));
  } else if(id==='neon'){
    const hue=grad('pop','#ff66a8','#ed2679','#ffb4cf','#fffcda');
    const lily=rays(6,path('M0 2 C-27 -13 -20 -52 0 -53 C21 -47 26 -21 0 2',hue,'#e5367b',.8)+stem('M0 1Q6 -18 0 -46',2,'#ffe9ef99'))+rays(6,path('M0 0 L-4 -6 L0 -27 L4 -6Z','#fff7e1'))+dot(0,0,6,'#97c748')+
      seq(5,i=>at(0,0,stem('M0 0 Q-9 21 3 29',1.4,'#fffac2')+dot(3,29,2.6,'#c4902e'),i*15-40));
    art=stem('M100 300L100 73M100 108L47 63M100 108L151 58',13)+strap()+at(51,59,lily,-15,.91)+at(151,54,lily,4,.97)+at(104,89,lily,3,1.1);
  } else if(id==='sunflower'){
    const disk=rays(15,path('M0 -6C-7 -12 -3 -20 0 -23Q8 -12 0 -6',gold))+dot(0,0,10,'#774121')+dot(0,0,7,'#512818')+rays(12,dot(0,-8,1,'#f7b93a'));
    art=stem('M100 300Q113 168 98 25',5)+seq(15,i=>leaf(102,298-i*12,25+i*1.3,(i%2?-1:1)*(53+Math.cos(i*2)*18),12+(i%3)*3,i%2?cool:leaves));
    art+=seq(7,i=>{
      const dx=(i%2?1:-1)*(40+Math.cos(i*4)*12);
      return at(102,208-i*19,stem('M0 0 Q'+dx+' -28 '+dx+' -59',3)+at(dx,-59,disk,5*i,.8+i*.02));
    })+at(98,25,disk);
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" aria-hidden="true"><defs>'+defs+'</defs>'+art+'</svg>';
}
