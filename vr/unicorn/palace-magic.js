import * as T from 'three';
import {V,group,texture,TAU,halo} from '../cretaceous/field.js';
import {Inlay,bloom,gold,champagne,pearl,rose,teal,lake} from './ornaments.js?v=opal5';
import {noteStep} from './chimes.js?v=lilybells32';
import {magicArch} from './wonders.js?v=opal5';

const {sin,cos,PI}=Math,{smoothstep:s}=T.MathUtils;

// The same small burst is used in the bell chamber and with the fountain.
// Reuse all vertices on each wish, even if the visitor taps repeatedly.
function motes(root,origin,radius,count){
  const g=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(count*3),3);
  g.setAttribute('position',xyz);
  const map=texture(64,64,c=>{
    c.translate(32,32);c.fillStyle='white';c.beginPath();c.moveTo(0,-31);
    for(let i=0;i<4;i++){c.quadraticCurveTo(3,-3,31,0);c.rotate(PI/2)}c.fill();
  });
  const field=new T.Points(g,new T.PointsMaterial({color:0xffe29c,size:.226,transparent:true,
    map,blending:T.AdditiveBlending,depthWrite:false}));
  root.add(field);field.position.copy(origin);field.frustumCulled=false;
  return (t,strength)=>{
    field.visible=strength>.002;if(!field.visible)return;
    field.material.opacity=strength;
    for(let i=0;i<count;i++){
      const v=(t*(.42+.13*sin(i*3.11))+i*.7177)%1;
      const a=TAU*v*.38+i*2.4,r=radius*(.11+.89*sin(v*PI*.68))*(.81+.19*cos(4.7*i));
      xyz.setXYZ(i,r*cos(a),v*(2.9+sin(8.32*i)),r*sin(a));
    }
    xyz.needsUpdate=true;
  };
}

export function bells(parent){
  const y=5.43,z=-33.74;
  const line=new Inlay(true);
  line.rod('gilt',gold,V(-4.84,y,z),V(4.84,y,z),.067);
  for(const x of [-3.9,-1.8,0,1.8,3.9])
    line.rod('gilt',gold,V(x,y,z),V(x,5.06+5.52*Math.sqrt(1-(x/5.1)**2),z),.022);
  for(let i=-2;i<2;i++){
    const x=i*1.8;
    line.strand('gilt',champagne,.032,t=>V(x+t*1.8,y-.414*sin(t*PI),z),15);
    line.gem(rose,x+.9,y-.544,z,.11,.216);
  }
  line.finish(parent,false);
  const peal=[-1,0,1].map((i,j)=>{
    const b=new Inlay(true),k=1-.17*Math.abs(i),tint=[teal,rose,0x8ba8ed][j];
    b.ring('gilt',gold,0,-.116,0,.151,.047);
    b.turn('gilt',gold,0,0,0,[
      [.54,-1.23],[.564,-1.184],[.564,-1.089],[.42,-.987],[.382,-.73],[.348,-.516],
      [.274,-.394],[.124,-.358],[.119,-.261],[0,-.207]
    ],28);

    for(const [r,h] of [[.55,-1.108],[.41,-.97],[.353,-.583]])b.ring('enamel',tint,0,h,0,r,.041,[PI/2,0,0]);
    for(let n=0;n<8;n++){
      const a=n*PI*.25;
      b.gem(n%2?pearl:tint,.397*sin(a),-.782,.397*cos(a),.074,.166,.054,[0,a,0]);
    }
    const bell=b.finish(parent,false);
    bell.scale.setScalar(k);bell.position.set(1.8*i,y,z);
    const brass=new Inlay(true);
    brass.rod('gilt',champagne,V(),V(0,-.632,0),.027);
    brass.bead('gilt',tint,0,-.66,0,.108);
    const clapper=brass.finish(bell,false);
    clapper.position.y=-.653;
    bell.name='Wish bell '+j;clapper.name='Clapper';
    // The largest bell has the tonic. The two smaller bells answer
    // with the third and fifth, then all three repeat an octave up.
    return {bell,clapper,notes:[[1,4],[0,3,6],[2,5]][j],a:0,h:0};
  });
  const sparks=motes(parent,V(0,2.13,z+.48),2.63,139);
  let epoch=-Infinity;
  return (t,light,age)=>{
    const cue=t-age,first=Math.abs(cue-epoch)>.002;
    epoch=cue;
    for(const o of peal){
      if(first){
        o.a=o.bell.rotation.z;
        o.h=o.clapper.rotation.z;
      }
      const blend=s(age,0,.18),fade=1-s(age,3.21,4.8);
      let shell=0,tongue=0;
      for(const [i,n] of o.notes.entries()){
        const q=age-noteStep*n;
        if(q<=0||q>4.8)continue;
        const hit=(i%2?-1:1)*Math.exp(-1.21*q);
        shell+=hit*sin(6.31*q);
        tongue-=hit*sin(8.45*q);
      }
      o.bell.rotation.z=(1-blend)*o.a+blend*fade*.343*Math.tanh(shell);
      o.clapper.rotation.z=(1-blend)*o.h+blend*fade*.61*Math.tanh(tongue);
    }
    sparks(t,light);
  };
}

function prize(parent,id){
  const b=new Inlay(true);
  b.rod('enamel',lake,V(0,0,-.1),V(0,0,-.022),.368,.368,36);
  for(const [r,m] of [[.38,.034],[.336,.011]])b.ring('gilt',champagne,0,0,0,r,m,null,null,36);
  for(let j=0;j<12;j++)b.bead('enamel',pearl,.379*sin(j*PI/6),.379*cos(j*PI/6),.039,.018);
  if(id===0){
    bloom(b,0,.01,.02,.337,0xff4788,PI/2);
  }else if(id===1){
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      for(const k of [-1,1]){
        const x=.109*sin(a)+.121*sin(a+.647*k),y=.109*cos(a)+.121*cos(a+.647*k);
        b.rod('enamel',0x76ebfd,V(.11*sin(a),.11*cos(a),.05),V(x,y,.05),.024,.017);
      }
      b.rod('light',pearl,V(0,0,.05),V(.295*sin(a),.295*cos(a),.05),.02,.013);
    }
    b.gem(teal,0,0,.089,.118,.122);
  }else{
    const geo=new T.BufferGeometry(),points=[];
    const tip=i=>V(sin(i*PI/5)*(i%2?.144:.32),cos(i*PI/5)*(i%2?.144:.32),.031);
    for(let n=0;n<10;n++)points.push(0,0,.169,...tip(n+1).toArray(),...tip(n).toArray());
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.computeVertexNormals();
    b.piece(geo,'gilt',champagne,V());geo.dispose();
  }
  return b.finish(parent,false);
}

export function wishes(root,prizes){
  const rainbow=magicArch(root,4.12,4.56,.57,1.03,-1.48);
  const sparks=motes(root,V(0,2.48,0),2.6,248);
  const map=halo([[0,1],[.19,.84],[.5,.27],[1,0]]);
  const glow=new T.Sprite(new T.SpriteMaterial({map,color:0xffc584,blending:T.AdditiveBlending,depthWrite:false}));
  root.add(glow);glow.scale.set(2.88,2.88,1);
  const gems=[];
  for(const [i,kept] of prizes.entries()){
    if(!kept)continue;
    const angle=(i-1)*.527+.333,radius=2.611;
    const m=prize(root,i);
    m.position.set(radius*sin(angle),1.21,radius*cos(angle));gems.push({i,m,angle});
  }
  return (t,light)=>{
    rainbow(.87*light);sparks(t,light);
    glow.material.opacity=.16+light*.61;
    glow.position.y=3.08+.18*sin(t*1.68)+light;
    for(const {i,m,angle} of gems){
      m.position.y=1.19+.06*sin(t*2.24+i)+light*(.37+.08*i);
      m.rotation.set(-.12,.32+.26*(angle-.32)+.14*sin(t*1.37+i*1.24),.057*sin(2.4*t+i));
    }
  };
}
