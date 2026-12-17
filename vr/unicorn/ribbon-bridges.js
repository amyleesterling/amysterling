import * as T from 'three';
import {Inlay,gold,champagne,pearl,teal} from './ornaments.js?v=opal5';
import {V,C,PI,TAU,sin,cos,s,bridges,deck} from './ribbon-layout.js?v=silk8';
import {Fabric} from './ribbon-earth.js?v=post51';

export const silk=[0xff578b,0xff954f,0xffdb66,0x58e29f,0x49cbef,0x768eff,0xce82f4];

function makeSilk(state){
  const material=new T.MeshStandardMaterial({
    vertexColors:true,roughness:.27,metalness:.21,side:T.DoubleSide
  });
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{clock:state.clock,night:state.night,launch:state.pulses[0]});
    shader.vertexShader='varying vec2 cloth;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncloth=uv;');
    shader.fragmentShader='varying vec2 cloth;uniform float clock,night,launch;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        float w=abs(fract(cloth.x*7.)-.5)*2.;
        float seam=smoothstep(.882,.998,w);
        vec2 thread=vec2(cloth.x*136.77,cloth.y*51.);
        vec2 broad=fwidth(thread);
        float warp=sin(6.283*thread.x);
        float weave=cos(6.283*thread.y+.311*warp);
        float textureWeight=1.-smoothstep(.16,.793,max(broad.x,broad.y));
        float angle=cloth.y*5.72;
        float trim=smoothstep(.726,.869,w)*(1.-smoothstep(.912,.961,w));
        float stitch=.5+.5*cos(51.721*cloth.y+w*16.);
        float pearl=1.-smoothstep(.0,.067,abs(w-.789-.044*cos(angle)));
        float scale=1.-smoothstep(.019,.101,fwidth(cloth.y));
        float chain=min(1.,.43*pearl+.391*stitch*trim)*scale;
        // A little gold quatrefoil repeats along the centre silk.
        vec2 pos=vec2((cloth.x-.5)*3.91,fract(.491*cloth.y+.53)-.5);
        float radius=length(pos);
        float petals=cos(4.*atan(pos.y,pos.x+.0001));
        float ring=abs(radius-(.126+.036*petals));
        float crest=(1.-smoothstep(.007,.018,min(ring,abs(radius-.047))))*scale;
        float weft=.5+.5*cos(28.*cloth.y+cos(9.*cloth.x));
        float lace=pow(.5+.5*cos(2.93*cloth.y-2.14*clock+cloth.x*5.17),4.);
        float travel=pow(.5+.5*sin(3.31*cloth.y-12.*clock+cloth.x*8.42),9.);
        float velvet=1.-abs(dot(normal,normalize(vViewPosition)));
        outgoingLight*=.721+.064*weft+.103*lace+textureWeight*(.084*warp+.077*weave);
        outgoingLight=mix(outgoingLight,vec3(.861,.519,.162)*(.72+.51*weft),chain+.53*crest);
        outgoingLight+=vec3(.311,.241,.176)*crest;
        outgoingLight+=diffuseColor.rgb*(.19+.41*night+.22*velvet+.29*seam);
        outgoingLight+=vec3(.99,.816,.613)*seam*(.131+.278*lace);
        outgoingLight+=vec3(1.,.89,.77)*.61*travel*launch;
        #include <opaque_fragment>`);
  };
  return material;
}

export function promenades(parent,{low},state){
  const structure=new Inlay(low),material=makeSilk(state);
  const hues=silk.map(C),cream=C(0xffedcd),dark=C(0x553789);
  for(const [index,q] of bridges.entries()){
    const cloth=new Fabric(),steps=low?21:44;
    for(let k=0;k<7;k++){
      const tint=hues[k];
      cloth.patch(low?2:4,steps,(v,u)=>{
        const d=(k+v)/7;
        const p=deck(q,u,(d*2-1)*q.width);
        p.y+=.011*sin(v*PI);
        const hue=tint.clone().lerp(cream,.13+.08*sin(v*PI));
        return [p,hue,d,q.span*u];
      });
    }
    // Round the hems and close the entire underside. Trails seen from
    // neighbouring isles retain a continuous arc silhouetted against the sky.
    for(const side of [-1,1]){
      cloth.patch(6,steps,(v,u)=>{
        const qx=side<0?0:1;
        const p=deck(q,u,side*(q.width+.084*sin(PI*v)));
        p.y-=.102*(1-cos(PI*v));
        return [p,cream.clone().multiplyScalar(.74+.21*cos(PI*v)),qx,u*q.span];
      },false,side>0);
      const hem=u=>deck(q,u,side*(q.width-.036)).add(V(0,.026,0));
      structure.strand('gilt',gold,.039,hem,steps,5);
      const count=Math.ceil(q.span/3.5);
      // Keep the camera side of Lark’s clearing open. The railing rises
      // from the hem after the landing and the first finial sits out on
      // the span, beyond the lens when a visitor leans in to pet her.
      const apron=q.a===0&&q.b===5;
      const height=t=>(.38+.32*cos(t*PI)**2)*(apron?.075+.925*s(t,0,1):1);
      structure.strand('gilt',champagne,.019,u=>hem(u).add(V(0,height(u*count),0)),count*9,5);
      for(let j=0;j<=count;j++){
        const u=j/count,p=hem(u),at=y=>p.clone().add(V(0,y,0));
        if(!j&&apron)continue;
        structure.rod('gilt',gold,p,at(.71),.039,.019,7);
        if(j===(apron?1:0)||j===count){
          structure.rod('gilt',gold,p,at(1.27),.066,.041,8);
          const a=at(.956);
          structure.gem(knotColor(index,side),a.x,a.y,a.z,.099,.19);
          const tip=at(1.31);
          structure.bead('nacre',pearl,tip.x,tip.y,tip.z,.119,.129,.119,null,9);
          for(const d of [-1,1]){
            const feather=t=>at(.78+.41*t)
              .add(V(q.ux*d*.18*sin(PI*t),.079*sin(PI*t),q.uz*d*.18*sin(PI*t)));
            structure.strand('gilt',champagne,.018,feather,9,4);
          }
        }
        const glint=at(.71);
        structure.bead('nacre',pearl,glint.x,glint.y,glint.z,.067,.078,.067,null,7);
      }
    }
    cloth.patch(12,steps,(v,u)=>{
      const p=deck(q,u,(2*v-1)*q.width);
      p.y-=.204+.065*sin(PI*v);
      const hue=hues[Math.min(6,Math.floor(v*7))].clone().lerp(dark,.34);
      return [p,hue,v,q.span*u];
    },false,true);
    for(const end of [0,1])cloth.patch(12,1,(v,k)=>{
      const p=deck(q,end,(v*2-1)*q.width);
      p.y-=k*(.204+.065*sin(PI*v));
      return [p,cream,v,k];
    },false,end===0);
    cloth.finish(parent,material,'Satin crossing '+index);
  }
  structure.finish(parent,false).name='Pearl-edged walkways';
}
function knotColor(index,side){return side<0?silk[index%7]:teal}
