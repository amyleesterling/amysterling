// The display train is a separate set of elongated upper tail coverts.
// Their quills pivot from a common saddle. Each can flex halfway along
// its length, lying low over the ground when folded.
import * as T from 'three';

const {sin,cos,sqrt,hypot,pow,max,min,abs,floor}=Math;
const {smoothstep:s,lerp}=T.MathUtils;

function cloth(pixels,w,h){
  const map=new T.DataTexture(pixels,w,h);
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}

// Ocellus, bronze surround, eye notch, shaft and swept barbs, in local
// feather coordinates. A cutout border keeps the wiry fringe visible
// while the train itself can be drawn in one depth-writing pass.
function ocellus(low){
  const w=low?128:256,h=low?768:1280;
  const data=new Uint8ClampedArray(w*h*4);
  for(let j=0;j<h;j++){
    const v=j/(h-1),t=v-.859;
    for(let i=0;i<w;i++){
      const x=2*i/(w-1)-1,a=abs(x),k=4*(j*w+i);
      const swept=v-.061*a-.051*x*x;
      const drift=sin(swept*183+x*1.2)+.58*cos(swept*313+1.1*x);
      const grain=sin(947*swept+drift)*cos(37*x+v*432.88);
      const edge=(.34+.42*s(v,0,.75)+.221*s(v,.52,.761)-.13*s(v,.77,.902))*
        sqrt(max(0,1-pow(max(0,(v-.83)/.154),2)));
      const gap=.41+.4*sin(207*swept+.7*drift)+.16*sin(swept*439.7+.7*drift);
      const tip=edge*(.736+.176*gap+.043*grain)+.071*drift;
      const radius=hypot(x/(.63-1.41*t),(t+.002)/.076);
      const eye=radius+.011*sin(swept*397)+.009*sin(967*swept);
      const wire=.02*(1-.76*v);
      if(a>tip&&radius>1.05&&a>wire)continue;
      // Small gaps follow the fibres all the way out to the edge.
      if(a>wire&&radius>1.04&&gap<.085+.31*a-.13*s(v,.5,.72)+.62*s(v,.912,.978))continue;
      let r=28+47*gap,g=94+67*gap,b=62+26*sin(swept*81)+20*a;
      const highlight=1+.14*grain+.089*sin(914*swept-7*a)+.052*drift+.08*sin(278*a);
      if(eye<1.15){
        if(eye>1.015){r=50;g=140;b=76}
        else if(eye>.934){r=20;g=71;b=52}
        else if(eye>.867){r=220;g=179;b=70}
        else if(eye>.648){r=181-39*x;g=103+230*(eye-.65);b=36}
        else if(eye>.585){r=89;g=53;b=41}
        else if(eye>.514){r=122;g=238;b=201}
        else {r=8;g=167+75*x;b=209+57*x}
        const pupil=hypot(x/.226,(t+.009)/.024);
        const slit=hypot(x/.101,(t+.036)/.018);
        if(pupil<1.19&&slit>.91){r=20;g=43;b=135}
        if(pupil<.96&&slit>1.08){r=18;g=17;b=70}
      }else if(a<wire){
        r=lerp(255,143,v);g=lerp(219,188,v);b=120;
      }
      const glint=highlight*(.56+.44*s(v,.05,.76));
      data[k]=r*glint;data[k+1]=g*glint;data[k+2]=b*glint;
      data[k+3]=a<wire||radius<1.032?255:min(255,(tip-a)*2330);
    }
  }
  return cloth(new Uint8Array(data.buffer),w,h);
}

// Three scales of contour feathers and a plain tile for the face,
// keratin and legs. The rows overlap as on a folded wing.
function plumage(low){
  const n=low?168:384,side=n/2,data=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const tile=(i>=side?1:0)+(j>=side?2:0),k=(n*j+i)*4;
    const u=(i%side)/side,v=(j%side)/side;
    const y=v*(tile===1?17:8),x=u*(tile===1?22:11);
    let row=floor(y),a=x+.5*(row%2);
    let p=(a-floor(a)-.5)*2,t=y-row-.44*p*p;
    if(t<0){
      a+=.5;p=(a-floor(a)-.5)*2;
      t=y-row+1-.44*p*p;
    }
    let value=1;
    const silk=.043*sin(t*40+p*p*16)+.032*cos(t*39-p*16);
    if(tile===0)value=.91+.08*cos(t*5.2)+silk-.28*(1-s(t,.015,.105))-.12*abs(p);
    if(tile===1)value=.94-.12*abs(p)+silk-.18*(1-s(t,0,.189))+.056*cos(5*t);
    if(tile===2){
      const band=sin(12.9*y-8*p*p+1.35*sin(x*3.4+y*.78)+.29*cos(27*x));
      value=.29+.681*s(band,-.413,-.145)+silk;
    }
    const tint=min(255,255*value);
    data[k]=data[k+1]=data[k+2]=tint;data[k+3]=255;
  }
  return cloth(data,n,n);
}

function satin(map,train){
  const mat=new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,
    alphaTest:train?.342:0,shininess:train?33:52,specular:train?0x465341:0x364149});
  const light={value:0};
  mat.userData.lantern=light;
  mat.customProgramCacheKey=()=> train?'peafowl-satin-train':'peafowl-satin';
  mat.onBeforeCompile=shader=>{
    if(!train){
      shader.uniforms.lantern=light;
      shader.vertexShader='varying vec3 vDown;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vDown=position;
      `);
      shader.fragmentShader=`
        varying vec3 vDown;
        uniform float lantern;
        float tuft(vec3 p){
          p=fract(p*.1031);
          p+=dot(p,p.yzx+31.32);
          return fract((p.x+p.y)*p.z);
        }
        float fluff(vec3 p){
          vec3 a=floor(p),k=fract(p);
          k=k*k*(3.-2.*k);
          vec3 x=vec3(1,0,0),y=x.zxy,z=x.yzx;
          return mix(
            mix(mix(tuft(a),tuft(a+x),k.x),mix(tuft(a+y),tuft(a+x+y),k.x),k.y),
            mix(mix(tuft(a+z),tuft(a+x+z),k.x),mix(tuft(a+y+z),tuft(a+1.),k.x),k.y),
            k.z);
        }
      `+shader.fragmentShader;
      // The down stays fixed to the original skin during blinks and
      // nuzzles. Only shade the fibres when there are pixels to show them.
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_phong_fragment>',`
        float fluffy=smoothstep(.012,.14,diffuseColor.g)*(1.-smoothstep(.26,.58,diffuseColor.b));
        float closeEnough=1.-smoothstep(.0017,.006,length(fwidth(vDown)));
        if(fluffy*closeEnough>.001){
          vec3 hair=vec3(vDown.x,vDown.y*.31,vDown.z+vDown.y*.21);
          float stroke=fluff(hair*359.)-.5;
          float fleck=fluff(hair*125.)-.5;
          diffuseColor.rgb*=1.+fluffy*closeEnough*(.36*stroke+.2*fleck);
        }
        float outline=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),2.6);
        totalEmissiveRadiance+=lantern*fluffy*(vec3(.085,.034,.006)+outline*vec3(.41,.196,.077));
        #include <lights_phong_fragment>
      `);
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      // Thin-film shift across the blue and green structural colours.
      float iridescence=smoothstep(.027,.37,max(diffuseColor.b,diffuseColor.g)-diffuseColor.r);
      float incidence=abs(dot(normalize(vViewPosition),normal));
      float change=1.-incidence;
      float sheen=sin(12.*incidence+normal.x*2.+normal.y*1.73);
      diffuseColor.rgb*=1.+iridescence*vec3(.19*change,.30*sheen,.19-.31*sheen);
      totalEmissiveRadiance+=iridescence*(change*.10+.042)*vec3(.13,.63,1.);
    `);
  };
  return mat;
}

export function plumageMaterial(low){return satin(plumage(low),false)}

export function train(parent,low){
  const points=[],colors=[],uv=[],indices=[],skin=[],weights=[];
  const P=new T.Bone(),bones=[P],quills=[];
  P.name='Train';P.position.set(0,.505,-.241);
  const rows=low?[28,23,18,14,10]:[30,25,20,16,13,10];
  const columns=low?2:4,steps=low?10:15;
  const pointCount=columns+1;
  for(const [row,count]of rows.entries()){
    const layer=row/(rows.length-1);
    const halfAngle=lerp(1.675,1.54,layer);
    for(let i=0;i<count;i++){
      const n=quills.length;
      const a=(2*i/(count-1)-1)*halfAngle+.006*sin(n*7.2);
      const w=1.81*pow(.369,layer)*(1-.105*pow(abs(a)/halfAngle,2))+.018*cos(n*4.17);
      const breadth=lerp(.149,.091,layer)*(1-.044*sin(n*1.428));
      const base=new T.Bone(),bend=new T.Bone();
      base.name='Quill_'+n;bend.name='Tip_'+n;
      base.rotation.order='ZXY';
      base.position.set(.047*sin(a),.031*layer,-.063+layer*.121+.003*cos(n*2.04));
      bend.position.y=.46*w;P.add(base);base.add(bend);
      const bone=bones.length;
      bones.push(base,bend);quills.push({base,bend,a,layer,n});
      const start=points.length/3;
      const color=new T.Color(0xf4ffd9).lerp(new T.Color(0xccf5ff),.5+.5*sin(2.447*n));
      for(let j=0;j<=steps;j++){
        const v=j/steps,lod=s(v,.16,.78);
        for(let u=0;u<=columns;u++){
          const x=2*u/columns-1;
          const curve=.069*v*v-.023*x*x+.012*v*v*sin(4*n+v*7);
          points.push(base.position.x+breadth*x*(.53+.47*s(v,.08,.731)),.505+base.position.y+v*w,-.241+base.position.z+curve);
          colors.push(color.r,color.g,color.b);uv.push(u/columns,v);
          skin.push(bone,bone+1,0,0);weights.push(1-lod,lod,0,0);
          const p=start+j*pointCount+u;
          if(u<columns&&j<steps)indices.push(p,p+1,p+pointCount,p+1,p+pointCount+1,p+pointCount);
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.setIndex(indices);g.computeVertexNormals();
  const mesh=new T.SkinnedMesh(g,satin(ocellus(low),true));
  mesh.name='Ocellated train';
  mesh.add(P);mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.51,0),2.17);
  parent.add(mesh);
  return (time,open,pulse,breath,liftTips=0)=>{
    const lift=s(open,0,.8),display=s(open,.2,1);
    P.rotation.x=lerp(-2.008,-.131,lift)+.018*open*sin(time*2.15)+liftTips;
    P.position.y=.505+breath;
    for(const q of quills){
      const {a,base,bend,layer,n}=q;
      const wave=.007*sin(time*4.12+n*.71)+.035*pulse*sin(52*time+5*a);
      base.rotation.z=-a*(.031+display*.969)+wave*open;
      base.rotation.y=.064*sin(n*2.75)+.041*sin(a+time*2.3)*open;
      bend.rotation.x=lerp(.338,.128+layer*.173,lift)+
        open*(.032*sin(time*3.39+a*2)+pulse*.071*sin(53*time+a*4+n*.7));
    }
  };
}
