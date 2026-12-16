// Beneath the royal estate. From the garden paths the stone drops out
// of sight almost immediately. From high over the clouds the entire
// escarpment, the foundation of the palace and the streams are visible.
import * as T from 'three';
import {estate,gardenHeight,gardenRandom} from './estate-plan.js?v=vista25';

const {sin,cos,PI,min,floor,abs}=Math,tau=2*PI;
const falls=[[.29,9],[1.34,6],[2.08,11],[2.96,4],[3.97,6],[4.88,8],[5.99,6]];
const {smoothstep}=T.MathUtils;

function ledges(parent,stone,low){
  // Interior overlapping lip, turf, two shelves of sunlit sandstone,
  // then cooler and steeper hanging spurs below the cloud bank.
  const shelves=[
    [-6,-5,0x476642],[1,-1.6,0x487541],[3,-1.8,0x79ad4a],[5.1,-2.4,0x6e9957],
    [5.9,-3.3,0x4a7942],[6.1,-4.1,0x76664c],[6.3,-5.7,0xaf8381],
    [6.5,-7.3,0x855871],[6.2,-9.8,0x905675],[6,-10.7,0xb28183],
    [8,-11.3,0xaa7974],[8.2,-12,0xb99987],[8.3,-17.3,0x91708b],
    [7.8,-21.2,0x806281],[7.9,-23.2,0x926e87],[6.6,-26.2,0x7e5c84],
    [3.2,-31.5,0x795889],[1,-34.2,0x8f7099],[-5.2,-36.3,0x7c6294],
    [-9,-41.6,0x694e86],[-19,-43.6,0x755e92],[-24,-48.1,0x90749e],
    [-45,-48.8,0x9874aa],[-58,-56,0xa982af],[-107,-64,0xae85b9]
  ];
  const steps=low?384:592;
  const g=new T.PlaneGeometry(1,1,steps,shelves.length-1);
  const {position:p,uv}=g.attributes,rgb=[];
  const rnd=gardenRandom(845723);
  for(let i=0;i<=steps;i++){
    const a=i*tau/steps,x=sin(a),z=cos(a);
    const buttress=.48*sin(a*24)+.43*cos(a*19)+.29*cos(a*56-3*sin(a*8));
    const ridges=.33*sin(a*53)+.19*sin(a*119)+.17*cos(a*136)+.15*sin(a*65);
    const prong=.52+.21*sin(17*a)+.16*cos(31*a)+.11*sin(87*a+.6);
    const sway=.29*sin(4*a)+.64*cos(11*a)+.4*cos(19*a);
    const terrain=gardenHeight(estate.rx*x,estate.z+estate.rz*z);
    for(const [j,[offset,height,color]] of shelves.entries()){
      const irow=i+j*(steps+1);
      const stoneFace=smoothstep(j,2,6);
      const ridge=buttress+1.25*ridges;
      const tooth=sin(85*a+height*.043)*.6+sin(214*a)*.4;
      const delta=sin(11*a+.42*j)*1.03+tooth*.81;
      const w=smoothstep(j,0,3);
      const deep=smoothstep(j,11,23);
      const y=height+(1-stoneFace)*terrain+w*((.61+deep*2.02)*sway+
         .29*delta+stoneFace*ridges*.8-19*deep*prong*prong);
      const width=offset+w*(3.24*ridge+delta+1.1*sway+deep*5.57*ridge)+
        stoneFace*.52*sin(73*a+j*.48);
      p.setXYZ(irow,x*(estate.rx+width),y,estate.z+z*(estate.rz+width));
      uv.setXY(irow,i*54/steps+.008*delta,y*.051);
      const gain=(1.22+.25*cos(a-.75)+.25*ridge+rnd(-.06,.085))*(1-.26*stoneFace*tooth);
      const ink=new T.Color(color).multiplyScalar(gain);
      rgb.push(...ink.toArray());
    }
  }
  // Close the seam precisely, including the per-facet colour variation.
  for(let j=0;j<shelves.length;j++){
    const a=j*(steps+1),b=a+steps;
    p.copyAt(b,p,a);
    for(let k=0;k<3;k++)rgb[3*b+k]=rgb[3*a+k];
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  const m=new T.MeshLambertMaterial({vertexColors:true,map:stone,side:T.DoubleSide});
  // Use the relief of the warm limestone in the palace as a value map.
  // The crag itself picks up lavender sky light under the mossy rim.
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying float drop;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      drop=-position.y;
    `);
    shader.fragmentShader='varying float drop;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 st=vMapUv;
        float grain=dot(texture2D(map,st).rgb,vec3(.19,.63,.18));
        float rock=dot(texture2D(map,st*vec2(2.1,.41)+.31).rgb,vec3(.22,.66,.12));
        float veins=smoothstep(.35,.52,rock-.05+.08*sin(18.*st.x+.41*st.y));
        float moss=1.-smoothstep(2.9,7.7,drop-4.2*veins-1.55*sin(st.x*8.3));
        diffuseColor.rgb*=mix(vec3(.67,.87,1.28),vec3(.68,.92,.83),moss)*(.55+grain*.92+veins*.41);
      `)
      .replace('#include <opaque_fragment>',`
        float air=smoothstep(4.,62.,drop);
        outgoingLight=mix(outgoingLight,vec3(.51,.41,.92),.073+.56*air);
        #include <opaque_fragment>
      `);
  };
  const mesh=new T.Mesh(g,m);mesh.name='Hanging cliffs';parent.add(mesh);
  cascades(parent,p,steps,low);
}

// The top of each strand shares a position with the crown of a crag.
// Follow the actual folds down to the next shelf before tapering off.
function cascades(parent,p,steps,low){
  const rnd=gardenRandom(43831),items=[];
  const at=(i,j)=>new T.Vector3().fromBufferAttribute(p,j*(steps+1)+i);
  const add=(v,w,h,tint)=>items.push([new T.Matrix4().makeScale(w,h,w).setPosition(v),new T.Color(tint)]);
  const colors=[0x458333,0x51872e,0x395d36,0x799b36,0x6a9c43,0x479176];
  const clusters=low?41:58;
  for(let j=0;j<clusters;j++){
    const centre=(j+rnd(-.47,.47))*steps/clusters;
    const leaves=floor(rnd(2,7.2));
    for(let k=0;k<leaves;k++){
      const i=(floor(centre+rnd(-.34,.34)*leaves)+steps)%steps;
      const a=i*tau/steps;
      if(falls.some(([angle,w])=>abs(angle-a)<w*.0054)||cos(a)>.985)continue;
      const w=rnd(1.26,3.24);
      const base=at(i,3),tip=at(i,4);
      const sun=colors[floor(rnd(0,colors.length))];
      base.y+=.84;
      add(base,w,w*.79,sun);
      const end=floor(rnd(6,16));
      for(let r=5;r<end;r++){
        const branch=at(i,r),u=(end-r)/(end-4);
        const size=w*(.21+.55*u)*rnd(.75,1.17);
        const v=tip.clone().lerp(branch,.54);
        v.x+=.47*sin(a)+.45*sin(4*r);
        v.z+=.47*cos(a)+.25*sin(7*r);
        add(v,size,.31+abs(branch.y-tip.y)*.54+.48*size,r%3?sun:0x356544);
        if(rnd(0,1)<.34){
          const flower=v.clone();
          flower.x+=size*.91*sin(a);flower.z+=size*.91*cos(a);
          add(flower,.4+.24*size,.42+.21*size,j%2?0xe0aaef:0xffafc1);
        }
        tip.copy(branch);
      }
    }
  }
  const g=new T.IcosahedronGeometry(1,0);
  g.setAttribute('normal',g.attributes.position.clone());
  const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),items.length);
  for(const [i,[matrix,tint]] of items.entries()){
    mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint);
  }
  mesh.name='Trailing gardens';parent.add(mesh);
}

// Water emerges from ledges below the lawns, breaking into wisps before
// it reaches the lower bank of clouds. All the falls share a single draw.
function spillways(parent){
  const pos=[],uv=[],ids=[],rnd=gardenRandom(31803);
  for(const [angle,width] of falls){
    const n=9,m=15;
    for(const scale of [1,.239,.122]){
      const base=pos.length/3,location=angle+width*(scale===1?0:scale>.2?.0053:-.005)/1.08;
      const drop=rnd(34,65);
      for(let j=0;j<=m;j++){
        const v=j/m;
        for(let i=0;i<=n;i++){
          const u=i/n;
          const a=location+width*scale*(u-.5)*(1+.33*v)/estate.rx;
          const r=-2+17*(1-Math.exp(-10*v))+7*v+.25*sin(v*33+u*3);
          const y=-3.81-2*min(1,v*9)-v*v*(drop+2.77*sin(22*u));
          pos.push((estate.rx+r)*sin(a),y,estate.z+(estate.rz+r)*cos(a));
          uv.push(u,v);
          const q=base+i+j*(n+1);
          if(i&&j)ids.push(q-n-2,q-n-1,q-1,q-1,q-n-1,q);
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);
  const m=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    vertexShader:`varying vec2 st;varying float depth;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        st=uv;depth=-p.z;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying vec2 st;varying float depth;
      void main(){
        float fall=st.y,u=st.x;
        float flow=.52+.19*sin(u*43.+fall*2.7)+.17*sin(u*119.+fall*17.)+.12*cos(29.*u+3.*fall);
        vec3 blue=mix(vec3(.1,.74,.94),vec3(1.),.08+flow*.87);
        float a=smoothstep(0.,.082,fall)*(1.-smoothstep(.51+flow*.24,1.,fall));
        a*=smoothstep(0.,.14,min(u,1.-u))*(.41+flow*.42)*(1.-smoothstep(316.,670.,depth)*.64);
        gl_FragColor=vec4(blue,a);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(g,m);
  mesh.name='Waterfalls into cloud';mesh.renderOrder=-6;
  parent.add(mesh);
}

export function skyCrag(parent,stone,low){
  const rim=new T.Group();rim.name='Below the garden';
  // No geometry or uploads until someone opens the whole-island view.
  parent.add(rim);
  return eye=>{
    rim.visible=eye.y>75;
    if(rim.visible&&rim.children.length===0){
      ledges(rim,stone,low);
      spillways(rim);
    }
  };
}
