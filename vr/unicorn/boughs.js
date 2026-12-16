import * as T from 'three';
import {V,TAU,batch,texture} from '../cretaceous/field.js';
import {sward,seed} from '../nursery/sward.js?v=zoo1';

const {sin,cos,PI}=Math;
const crowns=new WeakMap();

// Draw the fine flower sprays once, including the darker buds underneath,
// notched petals and the golden stamens. Each flower is about 5 cm across.
function petals(r){
  const sheet=texture(1024,512,c=>{
    for(let k=0;k<2;k++){
      c.save();c.translate(k*512+256,256);
      for(let n=0;n<12;n++){
        c.save();c.rotate(n*2.4);
        const l=140+r()*98;
        c.fillStyle=n%2?'#ac6252':'#929952';
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(94,-56,l,0);c.quadraticCurveTo(117,48,0,0);c.fill();c.restore();
      }
      for(let j=0;j<46;j++){
        const a=j*2.4,d=Math.sqrt(r())*192;
        c.save();c.translate(d*cos(a),d*sin(a));c.rotate(TAU*r());
        const size=28+r()*34;
        c.scale(size,size*(.47+r()*.57));
        const tone=j<14?'#da6395':r()>.5?'#ffc8d6':'#ffffef';
        const dye=c.createRadialGradient(0,0,.11,0,0,1);
        dye.addColorStop(0,'#bf356a');dye.addColorStop(.45,k?'#fc81ac':'#ffb5b1');dye.addColorStop(.92,tone);
        for(let i=0;i<5;i++){
          c.rotate(TAU/5);
          c.beginPath();c.moveTo(0,0);
          c.bezierCurveTo(-.56,-.47,-.42,-1.22,0,-.91);
          c.bezierCurveTo(.41,-1.23,.6,-.48,0,0);
          c.fillStyle=dye;c.fill();
          c.beginPath();c.moveTo(0,0);c.lineTo(.093,-.42);
          c.lineWidth=.017;c.strokeStyle='#ffde85';c.stroke();
          c.beginPath();c.arc(.093,-.42,.048,0,TAU);c.fillStyle='#fffbd0';c.fill();
        }
        c.restore();
      }
      c.restore();
    }
  });
  sheet.anisotropy=2;return sheet;
}

// Pick pink parts of the actual canopy by UV. This follows both high- and
// low-detail trees, including their low boughs. Keep bare wood visible.
function sprays(tree){
  const r=seed(90221),{position:p,uv}=tree.geometry.attributes;
  const prop=document.createElement('canvas');prop.width=prop.height=192;
  const ctx=prop.getContext('2d');
  ctx.drawImage(tree.material.map.image,0,0,192,192);
  const data=ctx.getImageData(0,0,192,192).data;
  const candidates=[];
  for(let i=0;i<p.count;i++){
    const x=uv.getX(i)*191,y=uv.getY(i)*191,k=(Math.round(x)+Math.round(y)*192)*4;
    if(p.getY(i)>.216&&data[k]>149&&data[k]-data[k+1]>13&&data[k+2]>data[k+1]-4)candidates.push(i);
  }
  const pos=[],indices=[],uvs=[],color=[],normals=[];
  const center=V(),east=V(),north=V(),up=V(),corner=V(),tint=new T.Color();
  const cells=new Set();
  for(let j=0;j<candidates.length&&cells.size<738;j++){
    const swap=j+Math.floor(r()*(candidates.length-j)),i=candidates[swap];candidates[swap]=candidates[j];
    center.fromBufferAttribute(p,i);
    const id=(Math.round(center.x*19)*100+Math.round(center.y*19))*100+Math.round(center.z*19);
    if(cells.has(id))continue;
    cells.add(id);
    const w=.071+.11*r(),h=w*(.67+.32*r()),a=TAU*r(),b=r()*PI-.77;
    east.set(cos(a),0,-sin(a));north.set(sin(a)*sin(b),cos(b),cos(a)*sin(b));
    up.crossVectors(east,north);
    center.addScaledVector(up,.011);
    const n=pos.length/3,slot=r()<.54?0:1;
    const shade=.48+.46*center.y+.23*r();
    tint.setRGB(shade,shade*.92,shade*.96);
    for(const [x,y,lift] of [[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],[0,0,.19]]){
      corner.copy(center).addScaledVector(east,w*x).addScaledVector(north,h*y).addScaledVector(up,lift*w);
      pos.push(corner.x,corner.y,corner.z);color.push(tint.r,tint.g,tint.b);
      normals.push(.51*up.x,.62+.35*up.y,.51*up.z);
      uvs.push((.5+.988*x+slot)*.5,.5+.988*y);
    }
    for(let i=0;i<4;i++)indices.push(n+i,n+(i+1)%4,n+4);
  }
  const geo=new T.BufferGeometry();
  for(const [key,data,width] of [['position',pos,3],['normal',normals,3],['uv',uvs,2],['color',color,3]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,width));
  geo.setIndex(indices);
  const mat=new T.MeshLambertMaterial({map:petals(r),vertexColors:true,alphaTest:.39,side:T.DoubleSide});
  const wind={value:0};
  mat.onBeforeCompile=s=>{
    s.uniforms.windTime=wind;
    s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float wave=sin(position.x*3.+windTime*1.31+instanceMatrix[3].x)
                +.32*sin(position.z*11.+windTime*3.);
      transformed.x+=wave*position.y*.011;
      transformed.y+=wave*.006;
    `);
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=mix(outgoingLight,diffuseColor.rgb,.33);
      #include <opaque_fragment>
    `);
  };
  return {geo,mat,wind};
}

export function blossomTrees(root,tree,poses,stand){
  if(!crowns.has(tree.geometry))crowns.set(tree.geometry,sprays(tree));
  const {geo,mat,wind}=crowns.get(tree.geometry);
  tree.material.color.set(0xd7b6b7);
  const branches=geo.index.count?batch(root,geo,mat,poses):null;
  // Cherryblossom Court compacts visible trunks into the front of the
  // instance buffer on a ride. Stay on exactly those branches.
  if(stand&&branches){
    branches.instanceMatrix=stand.instanceMatrix;
    branches.frustumCulled=false;
  }
  return t=>{wind.value=t;if(stand&&branches)branches.count=stand.count};
}

// Share the moving grass from Little Giants. Leave the landing strips
// clear so the silhouettes of the hooves read against the paths.
export function softGrass(root,patches,low){
  const clock={value:0},r=seed(2311),places=[];
  for(const [x,y,z,h] of patches){
    if(h<.112||low&&r()<.26)continue;
    const width=h*(.91+r()*.93);
    places.push([x,y-.021,z,[width,h*(.56+.29*r()),width],r()*TAU,r()>.41?0x8eb841:0x709939]);
  }
  sward(clock)(root,places);
  return t=>{clock.value=t};
}
