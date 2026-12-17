// Follow tracks to their owners. Scattered rows end on the shore or
// disappear under the trees. Each paw sits on the actual snow triangles.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,seed,sin,cos,PI,abs,hypot,rink,cove,atan2} from './frost-plan.js?v=forest45';

function matter(snow){
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    uniforms:{snow:{value:snow}},side:T.DoubleSide,
    vertexShader:`varying vec2 pad;varying vec3 where;varying float kind;
      attribute float growth;
      void main(){
        where=position;pad=2.*uv-1.;kind=growth;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 pad;varying vec3 where;varying float kind;uniform sampler2D snow;
      float paw(vec2 p){
        vec2 x=vec2(abs(p.x),p.y);
        float d=length((x-vec2(.091,-.271))*vec2(.811,1.1))-.327;
        d=min(d,length((x-vec2(.197,.377))*vec2(1.,.76))-.169);
        return min(d,length((x-vec2(.537,.137))*vec2(1.,.683))-.154);
      }
      float hoof(vec2 p){
        vec2 x=vec2(abs(p.x),p.y);
        vec2 h=x-vec2(.267,.123);
        float d=length(h*vec2(1.,.449))-.213+.039*h.y;
        return min(d,length(x-vec2(.339,-.524))-.107);
      }
      float toes(vec2 p){
        vec2 x=vec2(abs(p.x),p.y+.173);
        float d=length(vec2(x.x,max(-.371-x.y,max(0.,x.y-.713))))-.082;
        return min(d,length(x-clamp(dot(x,vec2(.764,.644)),0.,.733)*vec2(.764,.644))-.079);
      }
      void main(){
        float distance=length(cameraPosition-where);
        float dust=texture2D(snow,where.xz*6.311).r;
        float f=kind<.5?paw(pad):kind<1.5?hoof(pad):toes(pad);
        f+=.146*(dust-.71);
        float width=clamp(fwidth(f),.053,.213);
        float mask=1.-smoothstep(.013,.143+width,f);
        float edge=smoothstep(-.09,.04+width,f);
        vec3 color=mix(vec3(.091,.241,.481),vec3(.76,.91,1.),edge);
        gl_FragColor=vec4(color,mask*.76*(1.-smoothstep(7.,13.,distance)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;return material;
}

const stories=[
  [0,[-6,-6],[-4,-8],[-2,-9],[1.3,-9],[3.6,-8.7],[6.4,-9.4],[7.3,-10.8]],
  [1,[-8,2],[-9,6],[-5,10],[.6,15],[6.9,14]],
  [1,[-42,-26],[-48,-23],[-57,-25],[-64,-29],[-65,-37],[-68,-41]],
  [2,[-33,-21],[-35,-23],[-38,-24.7],[-40,-24.9],[-41,-25]],
  [0,[-39,24],[-43,21],[-44,17],[-48,14],[-48.3,10.3]],
  [0,[18,51],[16,49.5],[14,49],[11,51.3],[8.9,51],[7.83,50.3]],
  [0,[-1,46],[2.5,48.5],[4,48.4],[5.3,48.1],[7,49.1]],
  [1,[11.7,54.2],[12.3,55.1],[13.7,53.1],[16.4,53.3],[18.1,56.2]],
  [1,[6.7,49.8],[7.3,51.2],[7.9,53.7],[6.7,56.3],[5.8,58.6]],
  [2,[53,19],[51,18.3],[50.1,20.2],[49.8,22.3],[51.6,23.6]],
  [2,[59,22],[55,21.8],[55.8,23.1],[54.2,23.8],[52,23.5]],
  [1,[-6,-76],[-11,-74.9],[-13,-74],[-14,-74.2],[-18,-76.4],[-22.1,-75.6]],
  [1,[41,-34],[44,-33],[45,-34],[44.2,-36.4],[39,-38.9]],
  [0,[53,-34],[50,-32.9],[49.3,-35.6],[51.4,-36],[55,-36.9]]
];

export function prints(parent,art){
  const rand=seed(9338773),mat=matter(art.grass),white=C(0xffffff);
  const traces=stories.map(([kind,...points])=>{
    const path=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)));
    const bed=new Bed(),step=[.327,.647,.257][kind]/path.getLength();
    const r=[.127,.162,.124][kind];
    let lane=1;
    for(let t=0;t<1;t+=rand(.89,1.13)*step,lane*=-1){
      const p=path.getPointAt(t),d=path.getTangentAt(t);
      if(cove(p.x,p.z)<.577||rink(p.x,p.z)<.7)continue;
      const tilt=atan2(d.x,d.z)+rand(-.19,.19),a=sin(tilt),b=cos(tilt),k=rand(.897,1.113)*r;
      const side=lane*rand(.42,.79)*r;
      bed.sheet(3,3,(u,v)=>{
        const w=(2*u-1)*k+side,f=(2*v-1)*k;
        const x=p.x+b*w+a*f,z=p.z-a*w+b*f;
        return [V(x,art.at(x,z)+.004,z),white,kind];
      });
    }
    const m=bed.build(parent,['Little paw prints','Split hoof prints','Sparrow tracks'][kind],mat);
    m.geometry.computeBoundingSphere();
    return m;
  });
  return eye=>{
    for(const m of traces){
      const b=m.geometry.boundingSphere;
      m.visible=b.center.distanceToSquared(eye)<(13+b.radius)**2;
    }
  };
}
