// The harp, its pendants and the jewels a guest can take to the sea.
// All the settings, stones, bezels and pearls in an ornament share one
// indexed mesh. The finish is constant across a face, including on mobile.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js';

const {sin,cos,PI,pow,abs,max,min}=Math;
export const gilt=C(0xffbd50),foil=C(0xffdf89),frost=C(0xfffbeb),amber=C(0xd97324);
export const cuts=[
 ['Drop',0xff4573],['Star',0xff9724],['Sun',0xffdb3d],['Leaf',0x1de8ae],
 ['Kite',0x2acbff],['Heart',0xb47aff],['Bloom',0xff60ce]
];

// An analytic reflection of the sky, window bars and bright rim light.
// The pavilion has a second, refracted image of the window. Both eyes
// use the actual view vector. No screen-space copies or texture fetches.
export function lustre(){
  const mat=new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.287,metalness:.23
  });
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float growth; varying float polish; varying vec3 bench;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\npolish=growth;bench=position;');
    shader.fragmentShader='varying float polish; varying vec3 bench;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec3 look=normalize(vViewPosition);
        vec3 mirrorDir=inverseTransformDirection(reflect(-look,normal),viewMatrix);
        float edge=1.-clamp(dot(look,normal),0.,1.);
        edge*=edge;
        vec3 q=mirrorDir;
        float height=q.y+.109*sin(q.x*5.7+q.z*2.4);
        float sun=pow(max(dot(q,vec3(-.54,.707,.451)),0.),36.);
        float strip=1.-smoothstep(.018,.097,abs(height-.149));
        float window=1.-smoothstep(.05,.18,abs(q.x+.403*q.y+.31*q.z+.492));
        float glint=1.-smoothstep(.013,.056,abs(q.x-.193*q.y-.49*q.z-.581));
        float light=.29+.4*smoothstep(-.06,.14,height)+.48*smoothstep(.35,.81,height)
                    +.71*(1.-smoothstep(-.66,-.17,height))+.14*sin(11.*height);
        vec3 lamps=vec3(1.,.89,.74)*(3.1*sun+.81*strip+.55*window)
                 +vec3(.71,.87,1.)*(.89*glint+.35*edge);
        vec3 hue=diffuseColor.rgb;
        vec3 col;
        if(polish<.5){
          vec3 mirror=hue*(light+.34*edge)+mix(hue,vec3(1.),.49)*lamps;
          col=.218*outgoingLight+.71*mirror+.25*pow(strip*window,2.)+vec3(.02,.006,.001);
        }else if(polish<1.5){
          float strata=17.*bench.y+sin(21.*bench.x+3.1*sin(5.7*bench.z));
          float grain=.5+.5*sin(26.*strata+8.*sin(15.*bench.z));
          vec3 nacre=.62+.38*cos(vec3(4.2,1.31,2.57)+q.y*6.5+strata*.68+.23*grain);
          col=.47*outgoingLight+hue*(.241+.24*light+.21*nacre+.035*grain)
             +lamps*mix(.097,.49,edge)+nacre*.33*edge;
        }else{
          vec3 pr=inverseTransformDirection(refract(-look,normal,.586),viewMatrix);
          float beam=abs(sin(13.9*pr.x+4.2*pr.z+q.y*2.4));
          float shard=pow(abs(sin(pr.y*16.+pr.x*7.1-q.x*1.74)),4.);
          vec3 fire=.668+.332*cos(vec3(4.7,2.4,1.0)+pr.y*18.+q.x*4.);
          col=hue*(.142+1.13*beam*beam+.98*shard+.5*edge)+.19*outgoingLight;
          col+=lamps*(.12+.62*shard)+fire*(.34*shard*beam+.12*edge);
          col+=.54*pow(beam,18.)*shard;
        }
        outgoingLight=col;
        #include <opaque_fragment>`);
  };
  return mat;
}

export class Jeweller extends Bed{
  // Stamp a different surface finish on the geometry added inside fn.
  surface(index,fn){
    const start=this.growth.length;
    fn();
    this.growth.fill(index,start);
  }
  pearl(p,r,tint=frost,w=10,k=6){
    this.surface(1,()=>this.ellipse(p,typeof r==='number'?V(r,r,r):r,tint,w,k));
  }
  wire(curve,r,tint=foil,k=36,n=7){
    this.tube(curve,r,tint,tint,n,k);
  }
  // Independent faces keep a crisp table, crown, girdle and pavilion.
  facet(a,b,c,ink){
    const n=this.growth.length;
    for(const p of [a,b,c]){
      this.positions.push(p.x,p.y,p.z);
      this.uv.push(p.x,p.y);this.colors.push(ink.r,ink.g,ink.b);this.growth.push(2);
    }
    this.indices.push(n,n+1,n+2);
  }
}

// Clockwise outlines about a point inside the table. Use a common cut
// for every instance, from the hand-sized shoulder pins to the big stones.
export function outline(kind,u){
  const a=TAU*u,x=sin(a),y=cos(a);
  switch(kind){
    case 0:return V(.78*x*(1-.487*y),y,0);
    case 1:{
      const j=Math.floor(u*10);
      const tip=i=>V(sin(i*PI/5),cos(i*PI/5),0).multiplyScalar(i%2?.505:1);
      return tip(j).lerp(tip(j+1),u*10-j);
    }
    case 2:{
      const r=.915+.085*cos(10*a);
      return V(x*r,y*r,0);
    }
    case 3:return V(x*(.438+.247*abs(x))+.305*y,y*.966,0);
    case 4:return V(x/(abs(x)+.88*abs(y))*.839,y/(abs(x)+abs(y))*1.054,0);
    case 5:return V(x**3,(13*y-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2.55)/15.39,0);
    default:{
      const r=.793+.207*cos(6*a);
      return V(x*r,y*r,0);
    }
  }
}

export function jewel(b,kind,base,r,tint=C(cuts[kind][1]),small=false){
  const around=[24,10,20,20,12,32,36][kind];
  const at=(u,s,d)=>outline(kind,u).multiplyScalar(r*s).add(base).add(V(0,0,r*d));
  const centre=base.clone().add(V(0,0,.422*r)),point=base.clone().sub(V(0,0,.453*r));
  for(let i=0;i<around;i++){
    const l=i/around,h=(i+1)/around;
    const p=at(l,1,0),q=at(h,1,0);
    const up=j=>kind===1||kind===2?0:(j%2?.025:-.014);
    const a=at(l,.887+up(i),.197+up(i)),c=at(h,.887+up(i+1),.197+up(i+1));
    const inner=j=>(kind===1?.69:kind===5?.573:.54)+.054*(j%2);
    const f=at(l,inner(i),.39-.019*(i%2)),g=at(h,inner(i+1),.39-.019*((i+1)%2));
    const color=v=>tint.clone().multiplyScalar(v);
    b.facet(p,q,point,color(.62));
    b.facet(a,p,c,color(.697));b.facet(p,q,c,color(.891));
    b.facet(f,a,g,color(i%2?1:.684));b.facet(a,c,g,color(i%2?.62:1.12));
    b.facet(centre,f,g,color(.88+.15*sin(i*TAU/around)));
  }
  const segments=small?around:around*2;
  b.wire(u=>at(u,1.011,.016),r*.078,gilt,segments,small?5:8);
  if(!small){
    b.wire(u=>at(u,1.083,-.025),r*.027,foil,segments,6);
    if(kind===3){
      b.wire(t=>base.clone().addScaledVector(V(.305,.966,0),r*(2*t-1)*.94).add(V(0,0,.43*r*(1-.62*t**8-.62*(1-t)**8))),r*.025,foil,22);
    }
    if(kind===6)b.pearl(base.clone().add(V(0,0,r*.45)),.159*r,foil);
  }
}
