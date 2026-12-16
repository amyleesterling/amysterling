// All fish swim along +Z in bind space. Silk fins have their own
// amplitude, trailing the body wave from the eyes towards the tail.
import * as T from 'three';
import {Surface,V,C,TAU,PI,sin,cos,pow,abs,max,min,sunlit} from './reef-surfaces.js?v=pearl7';
import {stream,sandHeight} from './reef-layout.js?v=pearl7';

function fish(kind,low){
  const g=new Surface(),clown=kind===0,tang=kind===1;
  const ink=C(0x0d1936),white=C(0xfaffef),amber=C(0xffbb09);
  const base=C([0xff630f,0x1262f7,0xff989c][kind]),fin=C([0xff8418,0xffdb19,0xffcb5d][kind]);
  const R=clown?.146:tang?.223:.258;
  const depth=clown?.115:.093;
  const color=(v,y)=>{
    const bar=clown?min(abs(v-.237+.056*y),abs(v-.532-.047*y),abs(v-.826+.026*y)):
      min(abs(v-.239-.05*y),abs(v-.538+.091*y),abs(v-.784+.079*y));
    const c=base.clone();
    if(tang){
      const band=y+.23*sin(v*TAU*1.2)-.28;
      if((v>.22&&abs(band)<.27)||(v>.53&&abs(y)<.28)||abs(y)>.91)c.copy(ink);
      if(v>.75+.13*abs(y))c.copy(fin);
    }else if(clown){
      if(bar<.092)c.copy(ink);
      if(bar<.054)c.copy(white);
    }else{
      c.lerp(amber,.74*(.5+.5*y));
      if(bar<.074)c.copy(ink);
      if(y>.76)c.lerp(white,.4);
    }
    return c.multiplyScalar(.91-.29*y);
  };
  g.grid(low?8:12,low?16:26,(u,v)=>{
    const a=u*TAU,t=sin(v*PI)**.63*(1.22-.49*v)+.13;
    const z=.44-.801*v,x=depth*t*cos(a),y=R*t*sin(a);
    return [V(x,y,z),color(v,sin(a)),v**2];
  },true);
  // Dorsal fin, ventral fin and a forked caudal fin with a dark margin.
  for(const side of [-1,1]){
    g.grid(10,3,(u,v)=>{
      const q=.16+.696*u,z=.44-.801*q;
      const h=R*(sin(q*PI)**.63*(1.22-.49*q)+.079);
      const delta=(clown?.064:tang?.091:.283)*sin(PI*u)**.67;
      const p=V(0,side*(h+delta*v),z-v*delta*(.82+u));
      const c=fin.clone().lerp(ink,v>.85?.89:.41*u);
      return [p,c,q*q+.24*v];
    });
    g.grid(6,3,(u,v)=>{
      const h=R*(.19+.156*sin(PI*u))*(1-.57*v);
      const p=V(side*(depth+.107*v),h-.045-.061*v,.17-.177*u-.14*v);
      return [p,fin.clone().lerp(base,u),.218*v];
    });
    const x=depth*.794*side;
    g.bead(V(x,.048,.284),V(.024,.052,.054),amber,7,4,.02);
    g.bead(V(x+.011*side,.048,.29),V(.024,.043,.043),ink,7,4,.02);
    g.bead(V(x+.03*side,.066,.309),V(.007,.011,.013),white,5,3,.02);
  }
  g.grid(8,4,(u,v)=>{
    const a=2*u-1,y=a*(.032+.119*v),z=-.332-.13*v-.08*a*a*v;
    const c=fin.clone().lerp(ink,v>.78?.83:.16*(1-v));
    return [V(0,y,z),c,.926+.59*v];
  });
  g.bead(V(0,-.016,.404),V(.044,.032,.052),base,7,4,0);
  return g.geometry();
}

function manta(low){
  const g=new Surface(),rand=stream(672);
  const ink=C(0x0d285e),side=C(0x23619c),ice=C(0xabebf5),eye=C(0x03142b);
  function skin(x,z,under){
    const f=abs(x/2.22),r=.97*(1-f)**.641+.001;
    const t=(z+.19*f)/r;
    const lift=(.293-.131*under)*(1-f)**2.4*(1-t*t);
    return (under?-1:1)*(lift+.052*(1-t*t))-.081*f**2+.104*t*f;
  }
  for(const under of [0,1]){
    g.grid(low?24:38,low?12:18,(u,v)=>{
      const x=2.22*(2*u-1),f=abs(x/2.22),t=2*v-1;
      const r=.97*(1-f)**.641+.001,z=t*r-.19*f;
      const p=V(x,skin(x,z,under),z);
      const c=under?ice.clone().lerp(ink,f**3):ink.clone().lerp(side,.22+.59*f);
      if(!under)c.lerp(ice,.49*pow(abs(t),13)+.14*pow(.5+.5*cos(x*17.1+z*5.32),4));
      return [p,c,f**1.32];
    });
  }
  for(const sign of [-1,1]){
    const points=[V(.414*sign,0,.582),V(.429*sign,.083,.841),V(.414*sign,.11,1.137),V(.261*sign,.196,1.239)];
    g.tube(points,[.148,.103,.065,.011],ink,ice,8);
    g.bead(V(.516*sign,.068,.656),V(.098,.094,.108),side,9,6,.149);
    g.bead(V(.569*sign,.083,.708),V(.056,.052,.063),eye,8,5,.149);
    for(let k=0;k<(low?22:54);k++){
      const x=sign*rand(.201,1.86),f=abs(x/2.22);
      const z=-f*.19+rand(-.77,.77)*.953*(1-f)**.641;
      const r=rand(.009,.031);
      g.bead(V(x,skin(x,z,0)+.003,z),V(r,.009,r),ice,5,3,f**1.32);
    }
  }
  g.tube([V(0,0,-.72),V(0,.035,-1),V(0,.129,-1.53),V(.137,.258,-2.06),V(.076,.209,-2.75)],
    [.079,.062,.041,.028,.005],ink,side,8);
  g.bead(V(0,-.016,.869),V(.335,.092,.142),ice,10,6);
  g.bead(V(0,.002,.92),V(.313,.034,.106),ink,10,5);
  return g.geometry();
}

const current=`
  vec3 origin=instanceMatrix[3].xyz;
  float phase=tide*9.6+origin.x*.833+origin.z*.38+position.z*3.1;
  transformed.x+=.096*flow*sin(phase);
  transformed.z+=.017*flow*abs(sin(phase));
`;
const wingBeat=`
  vec3 origin=instanceMatrix[3].xyz;
  float phase=tide*1.92+origin.y*.64-abs(position.x)*.727+position.z*.6;
  transformed.y+=.859*flow*sin(phase)+.079*flow*cos(phase*2.3);
  transformed.x+=.114*smoothstep(1.,2.6,-position.z)*sin(phase+position.z);
`;

export function marineLife(parent,tide,low){
  const rand=stream(73411),forms=[];
  const scale=V(),pose=new T.Matrix4(),q=new T.Quaternion(),rot=new T.Euler();
  const p=V(),next=V(),heading=V(),frustum=new T.Frustum();
  function species(key,geometry,paths,ray=false){
    const material=sunlit(new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide}),tide,key,ray?wingBeat:current);
    const mesh=new T.InstancedMesh(geometry,material,paths.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;mesh.name=key;mesh.count=0;parent.add(mesh);
    forms.push({paths,mesh,ray});
  }
  function shoal(x,y,z,width,radius,period,fishCount,size,seed=0){
    return Array.from({length:low?Math.ceil(fishCount*.65):fishCount},(_,i)=>{
      const angle=rand(-.81,.81)+seed,dr=rand(-.32,.29),offset=rand(-.92,.93);
      const f=rand(0,TAU),pace=rand(1.29,2.43);
      const r=size*rand(.72,1.26);
      return {x,z,phase:f,range:width+radius+4,size:r,sample(t,p){
        const a=angle+TAU*t/period+.068*sin(.76*t+f);
        const jitter=dr+.054*cos(t*pace+f);
        const px=x+width*cos(a)*(1+jitter),pz=z+radius*sin(a)*(1+jitter);
        const py=y+offset+.123*sin(t*pace+f)+.171*cos(a*3);
        return p.set(px,max(py,sandHeight(px,pz)+.63),pz);
      }};
    });
  }
  const varieties=[
    [[-6,1.95,-14,3.3,2.19,23,8,.45],[12,2.02,-31,2.89,6.4,32,13,.53],
      [-30,1.73,-25,3.3,4.21,27,10,.47],[28,1.9,28,6.5,2,34,14,.59],[41,2.4,-14,6,4,28,9,.49]],
    [[4.4,3.45,-14.71,5.22,2.86,22,10,.49,2.07],[-1,3.6,-57,5,3.2,28,10,.65],
      [-31,1.81,18,6.7,4.6,31,15,.51],[4,2.05,31,4,3,26,8,.52],[-53,1.57,-4,5,4,26,10,.52]],
    [[-8,3.14,-7,3.58,2.82,21,6,.54,1.01],[22.42,2.7,-22,3.11,3.42,39,9,.58],
      [-33,3.01,-19,2.96,6.4,29,12,.54],[32,2.46,27,5.1,2.2,31,11,.51],[-26,3.5,34,4.06,3.21,26,9,.51]]
  ];
  for(const [i,list] of varieties.entries())
    species(['Anemone fish','Sapphire shoal','Pennant fish'][i],fish(i,low),list.flatMap(row=>shoal(...row)));
  const rays=[
    ...shoal(-30,3.55,19,6.21,6.23,34,1,1.12,.45),
    ...shoal(-30,2.51,19,5.41,6.09,28,1,.79,3.28),
    ...shoal(-30,5.43,18,6.79,4.93,39,1,.87,4.1),
    ...shoal(-2,5.62,-18,7,4.21,37,1,.87,1.13),
    ...shoal(16,5.71,-55,7.61,5.47,42,1,1.09)
  ];
  species('Eagle rays',manta(low),rays,true);

  const bounds=new T.Sphere();
  let call=-40,speciesCall='',ballet=-1,now=0;
  function reveal(path,time,p,ray){
    path.sample(time,p);
    if(ballet>=0&&path.x===12&&!ray){
      // Let the school make a spiral in the rear arch. Fish in the
      // foreground would cut through the dancer on the second turn.
      const bar=ballet+(time-now),a=path.phase+.66*bar;
      const u=T.MathUtils.smoothstep(bar,0,2.66);
      const flower=T.MathUtils.smoothstep(bar,12,16)*(1-T.MathUtils.smoothstep(bar,26,31));
      p.x+=u*(12+(2.74+.39*cos(3*a)*flower)*sin(a)-p.x);
      p.y+=u*(3.21+1.46*cos(a)+.54*sin(2*a+bar)*flower-p.y);
      p.z+=u*(-32.67+1.45*sin(2*a)-p.z);
      return;
    }
    const elapsed=time-call;
    if(elapsed<0||elapsed>10)return;
    const u=T.MathUtils.smoothstep(elapsed,0,3.5)*(1-T.MathUtils.smoothstep(elapsed,6.7,10));
    if(speciesCall==='hall'&&path.x===12&&!ray){
      const phi=elapsed*1.29+path.phase;
      p.x+=u*(12+2.6*sin(phi)-p.x);
      p.z+=u*(-23+2.35*cos(phi)-p.z);
      p.y+=u*(2.63+1.22*cos(phi*.81+path.phase)-p.y);
    }else if(speciesCall==='mantas'&&path.x===-30&&ray){
      const phi=elapsed*.69+path.phase;
      p.x+=u*(-28+4.7*sin(phi)-p.x);
      p.z+=u*(13.28+3.56*cos(phi)-p.z);
      p.y+=u*(3.57+1.29*cos(phi)-p.y);
    }
  }
  function update(t,eye,camera){
    now=t;
    const use=camera?.isPerspectiveCamera;
    if(use)frustum.setFromProjectionMatrix(pose.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));

    for(const {paths,mesh,ray} of forms){
      let count=0;
      for(const path of paths){
        const {x,z,sample,size,range}=path;
        if((eye.x-x)**2+(eye.z-z)**2>(range+(low?19:33))**2)continue;
        reveal(path,t,p,ray);
        if(use&&!frustum.intersectsSphere(bounds.set(p,size*(ray?3:.86))))continue;
        reveal(path,t+.092,next,ray);heading.copy(next).sub(p).normalize();
        const yaw=Math.atan2(heading.x,heading.z),pitch=-Math.asin(heading.y);
        const bank=(ray?.175:.068)*sin(t*.83+path.size*9.7);
        q.setFromEuler(rot.set(pitch,yaw,bank,'YXZ'));
        pose.compose(p,q,scale.setScalar(size));
        mesh.setMatrixAt(count++,pose);
      }
      mesh.visible=count!==0;mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
    }
  }
  update.callSchool=(id,t)=>{speciesCall=id;call=t};
  update.ballet=value=>{ballet=value;call=-40};
  return update;
}
