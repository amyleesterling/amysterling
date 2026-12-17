// Glow-in-the-dark cave flora, with pale translucent sepals, dark moss
// and gently breathing pollinia. Grow directly on the rendered facets.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {flowerBeds,sprig} from './botanic-shoots.js?v=pomelo49';
import {seedGrass} from './botanic-groundcover.js?v=pomelo49';
import {fern,blade} from './wildreal-botany.js';
import {sequence,clusters,rocks,pools,trail,mushroomBeds,causewayX,waterY} from './starcave-layout.js?v=pearl7';
const {PI,abs,min,max,sin,cos,hypot}=Math,tau=PI*2;
const V=(...p)=>new T.Vector3(...p),C=q=>new T.Color(q),up=V(0,1,0);
const base=C(0x112550),leaf=C(0x2096a4),tips=C(0x69e0c7);
const throat=C(0x813789),glass=C(0x94d4fe),snow=C(0xfffbf2),pollen=C(0xffdba2);

function moonflower(b,at,r,axis,level,crown=false){
  const ex=axis.clone().cross(abs(axis.y)>.86?V(1,0,0):up).normalize(),ey=ex.clone().cross(axis).normalize();
  const petals=level?crown?12:7:6;
  const position=(a,d,f,h)=>at.clone().addScaledVector(ex,r*(cos(a)*d-sin(a)*f))
    .addScaledVector(ey,r*(sin(a)*d+cos(a)*f)).addScaledVector(axis,r*h);
  for(let i=0;i<petals;i++){
    const a=i*2.39997;
    const w=i/petals,q=.926-.367*w;
    const whiteness=.23+.56*w;
    b.sheet(level?4:2,level?6:2,(u,v)=>{
      const s=u*2-1,vein=1-abs(s);
      const width=s*(.003+.286*sin(PI*v)**.741);
      const d=.056+v*q+.066*sin(PI*v);
      const h=.071+(.191+.513*w)*v+.127*sin(PI*v)+.109*s*s+.043*sin(7*v+2.713*i)*v;
      const color=throat.clone().lerp(glass,v*.91+.089*vein).lerp(snow,whiteness*(.21+.763*v));
      return [position(a,d,width,h),color,.213+.091*v,2.011+.978*u,.013+.974*v];
    });
  }
  b.ellipse(position(0,0,0,.332),V(.131,.193,.131).multiplyScalar(r),pollen,level?7:4,level?4:2,.244);
  if(level)for(let i=0;i<5;i++){
    const a=i*2.412;
    const filament=t=>position(a,.173*t,0,.087+.479*t);
    b.tube(filament,.014*r,pollen,snow,3,2,.211);
    b.ellipse(filament(1),V(.044,.068,.041).multiplyScalar(r),snow,5,3,.227);
  }
}

function starReed(level){
  const b=new Bed(),tip=V(.117,.967,.066);
  const stem=t=>V(.117*t*t,.967*t-.077*(1-t),.066*t+.077*sin(t*PI));
  b.tube(stem,t=>.021-.014*t,base,leaf,level?6:3,level?9:4,.217);
  for(let j=0;j<(level?6:3);j++){
    const a=j*2.399;
    blade(b,stem(.141+.076*j),a,.241+.133*sin(3.19*j),.167+.063*cos(a*4.19),.041,0,.223,.09,tips);
  }
  moonflower(b,tip,.278,V(.641,.773,.17).normalize(),level);
  if(level){
    const at=t=>stem(.534).add(V(-.181*t,.289*t,.161*t*t));
    b.tube(at,.009,leaf,tips,3,3,.237);
    b.ellipse(at(1),V(.049,.097,.047),throat,6,4,.241);
  }
  return b.geometry();
}

function lily(level){
  const b=new Bed();
  for(let j=0;j<(level?4:2);j++){
    const angle=j*2.399,dx=cos(angle),dz=sin(angle);
    const r=.34-.04*j;
    b.sheet(level?13:7,level?3:1,(u,v)=>{
      const a=angle+.191+u*(tau-.382),d=v*r;
      const y=-.013+.014*j+.047*v*v+.019*sin(a*7.1)*v;
      const p=V(.257*dx+d*cos(a),y+.018,.23*dz+d*sin(a));
      const c=base.clone().lerp(leaf,.127+.682*v).lerp(tips,.229*v*v);
      return [p,c,.083*v,.071+.83*u,.032+.931*v];
    });
  }
  moonflower(b,V(0,.029,0),.312,up,level,true);
  return b.geometry();
}

function velvet(){
  const b=new Bed();
  for(let i=0;i<7;i++){
    const a=i*2.399;
    const f=.861+.131*cos(i*3.178);
    sprig(b,V(.127*cos(a),-.174,.127*sin(a)),a,.612*f,.771-.24*f,.916,1+i%2,
      {level:0,curl:.114,wind:.137,roll:.679*sin(4.3*i),
       tint:i%3?0x70d6df:0x8aaff3,light:1.371});
  }
  return b.geometry();
}

function glow(mat,clock){
  const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-starlight';
  mat.onBeforeCompile=shader=>{
    compile(shader);
    shader.uniforms.sparkClock=clock;
    shader.vertexShader='varying vec3 sproutPos;\n'+shader.vertexShader.replace('#include <project_vertex>',
      'sproutPos=(instanceMatrix*vec4(position,1.)).xyz;\n#include <project_vertex>');
    shader.fragmentShader='varying vec3 sproutPos;uniform float sparkClock;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        float pulse=.5+.5*sin(dot(sproutPos,vec3(.617,.338,.292))+sparkClock*.83);
        float frost=smoothstep(.119,.513,vColor.b);
        vec3 leaf=diffuseColor.rgb;
        outgoingLight*=mix(vec3(.38,.68,1.77),vec3(.83,.79,1.),frost);
        outgoingLight+=vec3(.019,.061,.148)*(leaf.g*.645+leaf.b*.338);
        outgoingLight+=vec3(.014,.136,.341)*leaf.g*pulse;
        outgoingLight+=leaf*(.123+.437*pulse)*frost;
        outgoingLight+=vec3(.027,.061,.148)*(.697+.247*pulse);
        #include <opaque_fragment>`);
  };
}

export function dewGarden(parent,art,clock){
  const root=new T.Group();root.name='Moonlit gardens';parent.add(root);
  const {low,yAt}=art;
  const species=flowerBeds(root,art,{clock}),r=sequence(71136);
  const turf=species.bed('Silver grass',[[seedGrass(),low?14:19]],1);
  const fernLeaf=species.bed('Blue fern',[[fern(1),low?4.3:8],[fern(0),low?17:24]],1);
  const fernBed=species.bed('Cavern velvet',[[velvet(),low?24:34]],2);
  const reeds=species.bed('Star reeds',[[starReed(1),low?5.5:8.4],[starReed(0),low?18:31]]);
  const lilyPad=species.bed('Water pearls',[[lily(1),low?7.1:11],[lily(0),low?23:36]]);
  const pastel=[0xffa4cc,0x7fdfff,0xbbabff,0xfeebc5,0xfad6ff];
  function plant(x,z,h,key=1,compact=false){
    const y=yAt(x,z),f=hypot(x,z+5);
    if(y<waterY+.014||f<6.39||f>88)return;
    if(z>15.9&&z<50.4&&abs(x-causewayX(z))<2.373)return;
    if(hypot(x+34,z+31)<3.41||hypot(x-42,z-21)<3.24||hypot(x-37.78,z-14.5)<1.697)return;
    if(hypot(x-33,z+33.67)<2.11)return;
    const d=trail(x,z);
    if(d<1.24&&!compact)return;
    const w=h*(d<1.61?.364:1);
    const a=r(0,tau);
    const shade=key%3?0x98d4df:0xeb97c4;
    if(key%6===1){
      fernBed(x,y,z,w*1.473,a);
      art.shade(x,z,w*.837,.476);
    }else if(key%3===2){
      fernLeaf(x,y,z,w*1.318,a,shade);
    }else if(key%6===0)reeds(x,y,z,w*1.29,a,pastel[key%5]);
    else turf(x,y,z,w*.84,a,shade);
  }
  for(const {x,z,r:h} of [...clusters,...rocks]){
    art.shade(x,z,h*1.36,.577);
    const count=(low?7:11)+Math.ceil(h*3.1);
    for(let i=0;i<count;i++){
      const a=i*2.399,d=h*r(.789,1.463)+.143;
      plant(x+d*cos(a),z+d*sin(a),r(.217,.677),i+Math.round(x*x+z*z));
    }
  }
  for(const {x,z,h} of mushroomBeds){
    art.shade(x,z,.39*h,.743);
    for(let i=0;i<(low?9:13);i++){
      const a=i*2.399,d=r(.283,1.457);
      plant(x+d*cos(a),z+d*sin(a),r(.241,.644),i);
    }
  }
  for(const [x,z,w,d] of pools)for(let i=0;i<(low?106:182);i++){
    const a=i*2.4,scale=r(.889,1.238);
    const u=x+scale*w*cos(a),v=z+scale*d*sin(a);
    if(v>15.3&&v<50.7&&abs(u-causewayX(v))<2.62)continue;
    const y=yAt(u,v);
    if(y<waterY-.039){
      if(i%4||y<waterY-.541)continue;
      if(hypot(u+32,v-25)<3.78||hypot(u+32,v-31.67)<4.64)continue;
      lilyPad(u,waterY+.081,v,r(.537,1.111),a,pastel[i%5]);
    }else plant(u,v,r(.37,.75),i);
  }
  for(let j=0;j<(low?5528:8949);j++){
    const x=r(-69,69),z=r(-64,63),d=trail(x,z);
    if(d<1.42||d>4.49||hypot(x,z+5)<6.77)continue;
    const h=.164+.863*r()**2;
    for(let k=0;k<(low?2:4);k++){
      plant(x+r(-.293,.327),z+r(-.357,.274),r(.21,.46)*h,j*4+k);
    }
  }
  // Leave the twins, Lumina and the entrance to each activity open.
  const beds=[[3.97,-11.38],[-3.98,-11.32],[5.04,-9.69],[-5.74,-8.76],[6.89,-2.54],[-6.85,-3.34],
    [-35.5,-25.47],[-29.2,-28.41],[-37.42,-31.87],[-28.55,-32.07],
    [-36.18,22.11],[-27.72,22.47],[-35.61,20.76],[-28.44,20.67],
    [-2.57,17.89],[3.27,17.84],[-2.72,22.19],[4.41,22.83],
    [36.13,12.43],[39.54,13.68],[35.13,18.46],[34.71,10.71],[40.86,15.32],[36.29,22.17]];
  for(const [x,z] of beds)for(let i=0;i<(low?22:33);i++){
    const a=i*2.399,d=r(.191,1.334);
    plant(x+d*cos(a),z+d*sin(a),r(.317,.667),i,true);
  }
  // Low glimmer along the edges of the twins' clearing. Keep the
  // greeting positions and free camera open down the centre.
  for(const side of [-1,1])for(let i=0;i<(low?42:71);i++){
    const h=r(.113,.429),a=i*2.399;
    const x=side*r(4.03,6.71),z=r(-10.31,-2.04),y=yAt(x,z);
    if(i%4===0)reeds(x,y,z,h,a,pastel[i%5]);
    else if(i%4===1)turf(x,y,z,h*.747,a,0xa882e7);
    else fernBed(x,y,z,h,a);
  }
  // Root the ferns in the actual niches on the waterfall ledges.
  for(const [i,{x,y,z}] of (art.shelves||[]).entries()){
    const h=r(.57,1.051),a=r(0,tau);
    fernBed(x,y-.153,z,h,a);
    if(i%4===0)reeds(x,y-.231,z,h,a,pastel[i%5]);
    else fernLeaf(x,y-.167,z,h,a,0x74c4ee);
  }
  const field=species.finish();
  for(const mat of new Set(root.children.map(m=>m.material)))glow(mat,clock);
  return field;
}
