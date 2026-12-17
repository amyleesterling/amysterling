// Disc, cephalic fins and gill slits all follow the same skin surface.
// The dark cape and ivory belly meet at the tip of each pectoral fin.
import * as T from 'three';
import {Surface,V,C,PI,TAU,cos,sin,abs,max} from './reef-surfaces.js?v=ripple52';
import {stream} from './reef-layout.js?v=pearl7';

const {smoothstep:s,lerp}=T.MathUtils;
const half=2.216;
const silver=C(0xe7f8f8),ink=C(0x0b2446),indigo=C(0x10448c),aqua=C(0x19b2df),dark=C(0x020824);
const belly=C(0x9dc7dc),sun=C(0xffce51);
function skin(x,t,lower){
  const f=abs(x/half),q=1-f;
  const head=1.054*q**.671-.361*f+.103*sin(PI*f*1.63)*q;
  const tail=-1.072*q**1.731-.361*f-.118*sin(PI*f*1.9)*q;
  const depth=(1-t*t)**.571*s(q,0,.081);
  const thick=lower?-.163*q**2.64-.045*q**.517:.301*q**2.26+.061*q**.482;
  const y=thick*depth+(.174*q*t-.192)*f**1.217;
  return V(x,y,lerp(tail,head,(t+1)*.5));
}

export function manta(low){
  const g=new Surface(),rand=stream(717);
  for(const lower of [false,true]){
    g.grid(low?38:62,low?21:32,(u,v)=>{
      const x=half*(2*u-1),f=abs(x/half),t=2*v-1;
      const point=skin(x,t,lower);
      let color;
      if(lower){
        const edge=max(s(f,.55,1),s(abs(t),.847,.986)*(.221+.643*f));
        color=silver.clone().lerp(belly,.184+.271*f).lerp(indigo,.834*edge);
        color.multiplyScalar(.931+.067*cos(19*f+2*t));
      }else{
        const blaze=1-s(abs(t-.383-.318*cos(5*f)),.031,.211);
        color=ink.clone().lerp(indigo,.276+.719*f);
        color.lerp(aqua,.433*blaze+.124*cos(t*17+f*8)**2);
        color.lerp(silver,.52*blaze*s(f,.113,.197)*(1-s(f,.347,.626))+.41*s(abs(t),.912,1));
      }
      return [point,color,f**1.318];
    });
  }
  for(const sign of [-1,1]){
    // A pair of rolled feeding lobes, a soft lower lip and bright eyes.
    const horn=(u,v)=>{
      const a=(u-.5)*4.621-.571,r=.162-.083*v+.046*sin(v*PI);
      return V(sign*(.431-.156*v*v+r*sin(a)),.061+.157*v*v+r*cos(a),
        .725+v*(.613+.074*cos(a)));
    };
    g.grid(14,low?8:13,(u,v)=>{
      const c=indigo.clone().lerp(silver,.264+.58*s(u,.29,.716));
      return [horn(u,v),c.lerp(aqua,.221*v)];
    });
    for(const u of [0,1]){
      const points=Array.from({length:12},(_,k)=>horn(u,k/11));
      g.tube(points,points.map((_,k)=>.025-.012*k/11),ink,silver,6);
    }
    const orb=V(.528*sign,.121,.746);
    g.bead(orb,V(.153,.126,.163),indigo,12,8);
    g.bead(orb.clone().add(V(sign*.08,.024,.073)),V(.084,.086,.089),sun,10,7);
    g.bead(orb.clone().add(V(sign*.099,.025,.094)),V(.083,.077,.089),dark,11,7);
    g.bead(orb.clone().add(V(sign*.131,.066,.158)),V(.022,.023,.023),silver,7,5);
    for(let j=0;j<5;j++){
      // Gill openings arch outwards across the white underside.
      g.grid(12,4,(u,v)=>{
        const x=sign*(.131+.38*u+.032*cos(j*PI/5));
        const t=.468-.132*j+.084*sin(PI*u)-.051*(1-v)*sin(PI*u);
        const p=skin(x,t,true);
        p.y-=.011+.019*sin(PI*v)*sin(PI*u);
        return [p,ink.clone().lerp(belly,.893*v),0];
      });
    }
    // The spots lie on the skin instead of hovering above it on a downbeat.
    for(const lower of [false,true]){
      for(let i=0;i<(lower?16:low?31:52);i++){
        const f=lower?rand(.08,.517):rand(.124,.832);
        const x=sign*half*f,t=lower?rand(-.746,-.287):rand(-.802,.86);
        const size=lower?rand(.012,.036):rand(.012,.029);
        const color=lower?indigo:rand()>.48?aqua:silver;
        g.grid(7,1,(u,v)=>{
          const dx=x+size*v*cos(TAU*u);
          const p=skin(dx,t+size*1.621*v*sin(TAU*u),lower);
          p.y+=lower?-.011:.011;
          return [p,color];
        },true);
      }
    }
  }
  const mouth=t=>V(t*.367,-.021+.047*t*t,1.036-.141*t*t);
  const lips=Array.from({length:13},(_,j)=>mouth(j/6-1));
  g.tube(lips,lips.map(()=>.071),belly,silver,10);
  g.tube(lips.map(p=>p.clone().add(V(0,0,.054))),lips.map((p,j)=>.044-.034*((j-6)/6)**2),dark,ink,8);
  const stalk=Array.from({length:22},(_,j)=>{
    const t=j/21;
    return V(.143*sin(PI*t)*t,.013+.194*sin(.8*PI*t),-.822-2.04*t);
  });
  g.tube(stalk,stalk.map((p,i)=>.061-.053*i/21),ink,indigo,9);
  for(const d of [-1,1]){
    g.grid(9,6,(u,v)=>{
      const h=.247*sin(PI*u)**.73*v;
      const point=V(d*.051*(1-v)*sin(PI*u),.042+h,-.569-.529*u-.218*v);
      return [point,ink.clone().lerp(aqua,.566*s(v,.673,1))];
    });
  }
  return g.geometry();
}

const phase=(a,b)=>`
  float ${a}=tide*1.991+instanceMatrix[3].y*.64-abs(position.x)*.947+position.z*.631;
  float ${b}=pow(abs(position.x)/2.216,1.318);
`;
export const wingBeat=phase('wave','force')+`
  float offset=.82*sin(wave)+.067*cos(2.0*wave);
  transformed.y+=force*offset;
  transformed.x-=position.x*.116*force*offset*offset;
  transformed.x+=.146*smoothstep(1.,2.76,-position.z)*sin(wave+position.z*1.13);
`;
export function sweep(material){
  // Tilt the reflected light along with the flapping wing.
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <defaultnormal_vertex>',phase('finWave','finForce')+`
      float velocity=.82*cos(finWave)-.134*sin(2.*finWave);
      float displacement=.82*sin(finWave)+.067*cos(2.*finWave);
      float slope=1.318*finForce*displacement/max(.001,abs(position.x))-.947*finForce*velocity;
      objectNormal.x-=objectNormal.y*slope*sign(position.x);
      objectNormal.z-=objectNormal.y*.631*finForce*velocity;
      #include <defaultnormal_vertex>
    `);
  };
  return material;
}

// Increase the current for an encounter. A phase advance preserves the
// direction of travel on both sides of a cue, including repeated taps.
// A blend between unrelated points on two orbits could turn a ray in place.
export function rayGarden(){
  let start=-100,bias=-TAU/3;
  const pace=t=>s(t-start,0,10.812)*TAU/3;
  function call(t){
    if(t-start<10.812)return;
    bias=(bias+pace(t))%TAU;
    start=t;
  }
  const rays=[1.07,.829,.942].map((size,i)=>({
    x:-30,z:19,range:18,size,phase:i,
    sample(t,p){
      const age=t-start;
      const lean=s(age,0,3.619)*(1-s(age,6.973,10.812));
      const a=t*TAU/22.742-.561+pace(t)+bias+i*TAU/3;
      const w=5.14+.423*cos(t*.373+i)+1.344*lean;
      const h=3.016+.437*i+.279*sin(2*a+i)+.249*sin(t*.821+i)+.177*lean;
      return p.set(-30+5.941*sin(a)+.346*w*cos(a),h,19+2.161*sin(a)-.938*w*cos(a));
    }
  }));
  return {rays,call};
}
