// Broken limestone terraces with vertical bedding, moss on the ledges
// and a normal map from a limestone cliff. Avoid stretched UVs on the
// tall columns by using metres along the perimeter and altitude.
import * as T from 'three';
import {V,tau} from './waterfall-stone.js?v=falls48';
import {dice} from './gardens.js?v=rooted57';

const {sin,cos,pow,abs,max,min}=Math;
export function cliffs(parent,{low,maps}){
  const rnd=dice(26377),stone=new T.Color(),slate=new T.Color(0xaac6de),lichen=new T.Color(0x76a342);
  const p=[],uv=[],tint=[],tri=[];
  function pillar(x,z,top,w,d,lean=1,hue=.8){
    const bottom=-42,reach=top-bottom,N=low?10:16;
    const layers=[[0,.618],[.07,.795],[.24,.965],[.37,1],[.49,.97],[.54,.85],[.74,.81],[.835,.77],[.924,.791],[.97,.703],[.996,.57],[1,.27],[1.012,.014]];
    const seed=rnd(0,5.33),stroke=rnd(-.26,.26);
    const corners=Array.from({length:N},()=>[rnd(.71,1.22),rnd(.1,1.4)]);
    const start=p.length/3;
    for(const [j,[y,r]] of layers.entries()){
      for(let i=0;i<=N;i++){
        const a=tau*i/N+seed,[jag,wet]=corners[i%N];
        const spread=r*jag*(1+.056*sin(j*18.4+a)+.137*sin(7*a+seed)-.072*cos(9*a));
        const rock=spread*(1.+stroke*(1.-y));
        const u=x+rock*w*sin(a)+lean*(.74-y)*stroke*5;
        const v=bottom+y*reach+min(1.48,w*.077)*(wet-.62)*sin(j*7.31+a*.2);
        const f=z+rock*d*cos(a)+(1-y)*lean*2.6;
        p.push(u,v,f);uv.push((w+d)*.5*a*.127+seed,v*.103+.03*cos(2*a));
        const moss=max(0,min(1,(wet*(.83+.48*cos(seed*3.+j*.83))-.81)*1.63));
        stone.copy(slate).lerp(lichen,moss).multiplyScalar(hue*(.56+.46*y)*(.74+.27*sin(j*.89+seed)+.14*wet));
        tint.push(stone.r,stone.g,stone.b);
        if(i===0||j===0)continue;
        const t=start+j*(N+1)+i;
        tri.push(t-N-2,t-N-1,t,t-N-2,t,t-1);
      }
    }
  }
  // A continuous mountain core under the building, with individual
  // outcrops breaking its silhouette on every side.
  for(const side of [-1,1]){
    for(let j=0;j<7;j++){
      pillar(side*19,1-j*8.33,-1.66,16,12,1.35,.58);
      pillar(side*29,-3-j*6.1,rnd(-3.65,-.44),rnd(5,9),6.4,1.34);
      pillar(side*35,-3-j*7.81,rnd(-23,-7.1),rnd(6,11),9.3,1.84);
      pillar(side*14,-42-j*2,rnd(-.69,1.806),6.2,7.4);
      pillar(side*7,-46-j*2.7,rnd(-4.7,1.23),7.51,8.1);
      pillar(side*(8+j*3.39),-56.5,rnd(-32,-19),6,7.3);
    }
    for(let i=0;i<10;i++){
      const dx=2.1+i*2.91;
      const falls=abs(dx-13.2)<7.09;
      pillar(side*dx,falls?1.48:4.64,rnd(-3.56,-1.28),rnd(3.1,6.18),falls?4.1:6.2,.72);
      if(!falls)pillar(side*dx,9,rnd(-24.68,-7.21),5.09,5.91,1.33);
      pillar(side*dx,5.11,rnd(-34.17,-30),6,10,1.73);
    }
    for(let j=0;j<6;j++)pillar(side*(1+j*2.66),69.5,rnd(-6.13,-4.76),7.54,10.36,1.27);
    for(let j=0;j<11;j++)pillar(side*(22+j*1.48),rnd(62,76),rnd(-34,-16),rnd(6,10.5),9.05,1.53);
    // Smaller ridges, with open valleys left clear for the view.
    for(let j=0;j<20;j++){
      const a=tau*j/20+rnd(-.077,.077);
      if(abs(cos(a))>.836)continue;
      const h=rnd(-37,1.53)+9*sin(j*3.47);
      pillar(side*(85+14*cos(a)),sin(a)*93,h,rnd(7,16),rnd(9,17),1.27,.89);
    }
  }
  const g=new T.BufferGeometry();
  for(const [name,values,count] of [['position',p,3],['uv',uv,2],['color',tint,3]])g.setAttribute(name,new T.Float32BufferAttribute(values,count));
  g.setIndex(tri);g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({map:maps.crag,normalMap:maps.relief,normalScale:new T.Vector2(.83,.83),
    vertexColors:true,roughness:.92});
  // Atmospheric perspective below the spray and across the outer valley.
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float d=length(vViewPosition);
        float mist=smoothstep(22.,157.,d);
        outgoingLight=mix(outgoingLight,vec3(.24,.42,.57),.48*mist);
        #include <opaque_fragment>`);
  };
  const ridge=new T.Mesh(g,m);ridge.name='Moss and limestone';ridge.receiveShadow=true;parent.add(ridge);
}
