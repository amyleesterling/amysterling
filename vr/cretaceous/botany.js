import * as T from 'three';
import {C,V,Garden,batch,rand,mix,smooth,TAU} from './field.js';

// One shared model per growth habit. Each leaflet has a tapered midrib, camber
// and its own insertion angle on a curved stem. Crowns sway from their bases.
export function crown(tall,compact=false){
  const g=new Garden(),h=tall?1.9:.14;
  const trunk=V(0,h,0);
  const wood=C(tall?'#503622':'#594324');
  g.stem(V(0,-.18,0),trunk,tall?.133:.173,tall?.072:.09,wood,'#4e4921',12);
  for(let i=0;i<(tall?83:27);i++){
    const a=i*2.39996,dir=V(Math.sin(a),0,Math.cos(a)),u=i/(tall?83:27);
    const p=V(0,u*h,0).addScaledVector(dir,mix(.109,.073,u));
    const q=p.clone().addScaledVector(dir,rand(.023,.065));q.y+=rand(.033,.11);
    g.stem(p,q,.039,.008,wood,i%3?'#876535':'#a27e4b',4)
  }
  for(let k=0;k<(tall?13:15);k++){
    const az=k*2.39996+rand(-.1,.1),level=k/(tall?13:15);
    const dir=V(Math.sin(az),0,Math.cos(az)),across=V(-dir.z,0,dir.x);
    const L=(tall?1.85:1.09)*rand(.88,1.06)*(1-.48*level**2);
    const end=(tall?1.42:.88)*(level-.39)+rand(-.095,.095);
    const bow=(tall?.72:.28)*rand(.74,1),twist=rand(-.14,.14);
    const axis=u=>{
      const p=trunk.clone().addScaledVector(dir,L*(u-.055*Math.sin(u*Math.PI)));
      p.y+=u*end+Math.sin(Math.PI*u)*bow;
      return p.addScaledVector(across,twist*u*u)
    };
    const color=C(tall?'#165032':'#195432').lerp(C('#71932e'),level*.44);
    const tip=C(tall?'#83ad41':'#9bbc48').lerp(C('#c6d15c'),level*.4);
    let last=axis(0);
    for(let i=1;i<=12;i++){
      const next=axis(i/12);
      g.stem(last,next,mix(.016,.004,(i-1)/12),mix(.016,.004,i/12),'#526629','#889533',4);last=next
    }
    const count=compact?15:tall?22:19;
    for(let j=0;j<count;j++)for(const side of [-1,1]){
      const u=.12+.865*(j+(side===1?.38:0))/count;
      const base=axis(u),spread=(tall?.31:.173)*Math.pow(Math.sin(Math.PI*u),.58)*rand(.8,1.12);
      const end=axis(Math.min(1,u+.052+.066*u)).addScaledVector(across,side*spread);
      const sag=rand(-.28,.2)*spread;end.y+=sag;
      const pale=rand(.7,1.12),width=(compact?1.28:1)*(tall?.036:.017)*(.55+Math.sin(Math.PI*u)*.49);
      const midColor=color.clone().lerp(tip,u*.22).multiplyScalar(pale);
      g.grid(compact?1:2,compact?2:tall?4:3,(f,t)=>{
        const q=base.clone().lerp(end,t),rib=Math.sin(Math.PI*t);
        q.addScaledVector(dir,(f*2-1)*width*Math.pow(rib,.69)-.022*rib);
        q.y+=spread*rib*.19+(f===.5?.012:-.009)*rib;
        return [q,midColor.clone().lerp(tip,.7*t).multiplyScalar(f===.5?1.06:.73)]
      })
    }
  }
  if(tall){
    for(let i=0;i<3;i++){
      const a=i*2.4,d=V(Math.sin(a),0,Math.cos(a));
      let p=trunk.clone().addScaledVector(d,.17);p.y+=.67-i*.12;
      g.stem(trunk,p,.014,.01,'#576820','#99ad39',6);
      for(let j=1;j<=26;j++){
        const u=j/26,r=.108*(1-u*.82),v=2.73*Math.PI*u;
        const next=trunk.clone().addScaledVector(d,.17+.108-r*Math.cos(v));
        next.y+=.67-i*.12+r*Math.sin(v);
        g.stem(p,next,.011,.011,'#9daa42','#cbb753',5);p=next
      }
    }
  }
  const mesh=g.build(new T.Group());
  return mesh.geometry
}

export function groves(scene,height,time){
  const foliage=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide});
  foliage.onBeforeCompile=shader=>{
    shader.uniforms.clock=time;
    shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float wave=sin(clock*1.67+instanceMatrix[3].x+position.x*.8)*.019+
                 sin(clock*2.6+instanceMatrix[3].z*.68+position.z)*.007;
      float flex=length(position.xz);
      transformed.y+=wave*flex*flex;
      transformed.x+=wave*position.y*.45;
    `)
  };
  const trees=[[-7.64,.66,1.31],[7.34,.72,1.36],[-6.35,4,1.3],[4.46,5,1.17],[4.18,11.68,1.4],[-7.78,8.4,1.3],[-12.55,-5.8,1.77],[12,-5,1.64]];
  const cycads=[[-2.88,2.38,.92],[-2.86,3.8,1.04],[-2.74,1.2,.88],[-3.33,-.67,1.2],[2.99,3.55,1.32],[2.27,1.48,.9],[3.8,.16,1.16],[3.29,4.9,1],[-3.86,5.15,1.08],[5.1,6.7,1.6],[-4.82,6,1.37],[-1.4,.58,.51],[1.38,.14,.55]];
  for(const [poses,tall] of [[trees,true],[cycads,false]]){
    const geo=crown(tall);
    // Group by side so invisible crowns can be culled in the close-up views.
    for(const sign of [-1,1]){
      batch(scene,geo,foliage,poses.filter(([x])=>Math.sign(x)===sign).map(([x,z,s])=>[
        x,height(x,z)-.018,z,[s,s*rand(.87,1.1),s],rand(0,TAU),
        C('#fffcb0').lerp(C('#abedc3'),rand())
      ]))
    }
  }
}
