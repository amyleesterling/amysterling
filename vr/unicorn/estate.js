import * as T from 'three';
import {V,add,group,texture,TAU} from '../cretaceous/field.js';
import {subdivisions,walkingSurface} from './garden-steps.js?v=silhouette28';
import {skyCrag} from './sky-crag.js?v=vista25';
import {skyline} from './estate-skyline.js?v=silhouette28';
import {directions} from './wayfinding.js?v=vista25';
import {wayposts,estate,sites,paths,plantings,hedgerows,gardenRandom,pillars,
  gardenSurface,waterline,inEstate} from './estate-plan.js?v=vista25';
import {blossomTrees} from './sakura.js?v=rooted57';
import {groves,meadowBeds} from './estate-plants.js?v=rooted57';
import {waterGardens} from './estate-water.js?v=silhouette28';
import {parterres,coverMap} from './parterres.js?v=rooted57';
import {fireflies} from './fireflies.js?v=vista25';
import {peacockBorder} from './peacock-border.js?v=vista25';
import {peafowl} from './garden-peafowl.js?v=lullaby22';
import {landmarks} from './estate-features.js?v=rooted57';

const {hypot,sin,cos,abs,PI,max}=Math;
const {smoothstep:s}=T.MathUtils;

// One plan in local metres. R is paving, G is the shadow cast by a canopy,
// B is a narrow inlaid border. Grass, sand and stone retain their own UVs.
function landscapeMap(low){
  const n=low?2048:3072,span=348;
  const map=texture(n,n,c=>{
    c.fillStyle='black';c.fillRect(0,0,n,n);
    c.translate(n/2,n/2);c.scale(n/span,n/span);c.translate(0,200);
    c.lineJoin='round';c.lineCap='round';
    const roads=new Path2D();
    for(const path of paths){
      roads.moveTo(...path[0]);
      for(const pt of path)roads.lineTo(...pt);
    }
    for(const [width,tint] of [[4.83,'#200000'],[4.47,'#870000'],[4.16,'#f90000'],
      [3.95,'#ff00fa'],[3.7,'#ff0000']]){
      c.strokeStyle=tint;c.lineWidth=width;c.stroke(roads);
    }
    for(const [i,{x,z}] of sites.entries()){
      const radius=[0,4.7,5.4,0,10.75,5.68,2.32,6.34,0,8.83][i];
      if(!radius)continue;
      c.fillStyle='#ff0000';c.beginPath();c.arc(x,z,radius,0,TAU);c.fill();
      c.strokeStyle='#ff00ff';c.lineWidth=.23;c.stroke();
    }
    c.globalCompositeOperation='lighter';
    for(const [x,z,yaw] of wayposts)shade(x-.36,z-.55,1.46,.55,-yaw,.69);
    function shade(x,z,w,h,a,intensity){
      c.save();c.translate(x,z);c.rotate(a);c.scale(w,h);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba(0,255,0,'+intensity+')');
      g.addColorStop(.46,'rgba(0,255,0,'+(intensity*.73)+')');
      g.addColorStop(1,'rgba(0,255,0,0)');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    for(const [x,,z,h,yaw,type] of plantings){
      const wide=type==='cherry';
      shade(x,z,.27*h,.27*h,yaw,.94);
      shade(x-.33*h,z-.38*h,(wide?.99:.62)*h,(wide?.78:.27)*h,.75,.98);
      shade(x-.24*h,z-.21*h,(wide?.61:.44)*h,(wide?.49:.19)*h,.81,.72);
    }
    for(const [x,z,w,d] of hedgerows){
      for(let j=0;j<Math.max(w,d);j+=1.1){
        shade(x-(w>2?w/2-j:0)-.46,z-(d>2?d/2-j:0)-.4,1.82,1.73,0,.59);
      }
    }
    for(const [x,z,r] of pillars){
      shade(x,z,2.4*r,1.86*r,0,.79);
      shade(x-1.2,z-1.2,3.17,1.02,.785,.72);
    }
    for(let j=0;j<22;j++){
      const z=-82-j*1.14;shade(-59,z,5.81,2.01,.05,.33+.2*Math.sin(j*2.46));
    }
  });
  map.colorSpace=T.NoColorSpace;map.anisotropy=4;return map;
}
function ground(root,assets,low,plants){
  const layout=landscapeMap(low),grass=assets.grass;
  const m=new T.MeshStandardMaterial({map:grass,roughness:.94,vertexColors:true,side:T.DoubleSide});
  // This texture is owned and released with the terrain.
  m.plan=layout;m.cover=coverMap(plants,low);
  m.customProgramCacheKey=()=>'garden-soil-1';
  m.onBeforeCompile=shader=>{
    shader.uniforms.bedMap={value:m.cover};
    shader.uniforms.layoutMap={value:layout};
    shader.uniforms.pavingMap={value:assets.stone};
    shader.vertexShader='varying vec3 vSite;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vSite=position;
    `);
    shader.fragmentShader='varying vec3 vSite; uniform sampler2D layoutMap,pavingMap,bedMap;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
      // In the overhead camera the much wider hanging cliff takes
      // over from the lip, directly below the top of the lawn.
      if(vSite.y< -7.&&cameraPosition.y>100.)discard;
      vec2 p=vSite.xz;
      vec2 mapCoord=vec2(p.x,-p.y-200.)/348.+.5;
      vec3 plan=texture2D(layoutMap,mapCoord).rgb;
      vec3 soil=texture2D(map,p*.246).rgb;
      vec3 soft=texture2D(map,p.yx*.042-.21).rgb;
      vec3 ground=soil*(.78+soft*.86)*vec3(.89,1.19,1.14);
      float nearGrass=1.-smoothstep(.35,2.6,length(vViewPosition));
      if(nearGrass>.0){
        vec3 blades=texture2D(map,p.yx*1.24).rgb;
        ground=mix(ground,blades*(.78+soil.g)*vec3(.81,.94,1.41),.77*nearGrass);
      }
      vec2 tile=p*mat2(.632,.775,-.775,.632);
      vec2 edge=abs(fract(tile/.84)-.5);
      float seam=max(edge.x,edge.y);
      float join=1.-smoothstep(.469,.496,seam);
      float stars=smoothstep(.894,.927,edge.x+edge.y);
      float bevel=smoothstep(.452,.472,seam)*join;
      vec3 shell=texture2D(pavingMap,tile*.44+.15).rgb;
      float salt=dot(vec3(.28,.56,.16),shell);
      vec3 cream=vec3(1.,.737,.548)*(.47+.56*salt)*(.9+.1*join);
      float wear=.5+.5*sin(4.7*tile.y+sin(tile.x*4.2)+sin(8.1*tile.x));
      cream*=.83+.08*wear+.14*bevel+.1*join;
      cream=mix(cream,vec3(.58,.242,.074),max(stars*.88,plan.b*.91));
      float cloud=.96+.11*sin(.319*p.x+sin(.337*p.y))+.09*cos(p.y*.263);
      vec3 turf=mix(ground,cream,plan.r);
      float dapple=clamp(.94-8.*soft.g-3.*soil.g+.26*sin(p.x*4.3+6.*soft.r),-1.,1.);
      vec4 bed=texture2D(bedMap,mapCoord);
      float fade=smoothstep(19.,53.,length(vViewPosition));
      turf=mix(turf,bed.rgb*(.42+.78*fade),bed.a*(1.-plan.r)*(.41+.51*fade));
      float shade=1.-(.69+.123*dapple)*plan.g;
      // A few broad breaks in the light across the canopy, visible
      // from the swallowtail and when looking down from above.
      float aerial=smoothstep(39.,126.,length(vViewPosition));
      float fields=sin(.049*p.x+.7*cos(p.y*.064))+.69*sin(.097*p.y-.72*sin(p.x*.083));
      turf*=mix(vec3(1.),vec3(.985+.095*fields,.938+.074*fields,1.05-.124*fields),aerial*(1.-plan.r));
      diffuseColor.rgb*=turf*cloud*shade;
    `);
  };
  // Each section has independent bounds. The island falls away below the
  // tree line. It joins the original fountain court without a visible step.
  const edge=subdivisions(low),sections=[];
  for(let row=0;row<7;row++)for(let col=0;col<7;col++){
    const x0=(col-3)*48,z0=(row-3)*48-200;
    if(!inEstate(x0,z0,-36))continue;
    const g=new T.PlaneGeometry(48,48,edge,edge);g.rotateX(-PI/2);
    const pos=g.attributes.position,colors=[];
    for(let i=0;i<pos.count;i++){
      const x=x0+pos.getX(i),z=z0+pos.getZ(i);
      const coast=hypot(x/estate.rx,(z+200)/estate.rz);
      let y=gardenSurface(x,z);
      y-=s(coast,.997,1.047)*(28+3.7*sin(x+z*.36));
      y-=s(coast,1.018,1.08)*18;
      pos.setXYZ(i,x,y,z);
      const c=new T.Color(0xffffff).lerp(new T.Color(0x755380),s(coast,.992,1.055));
      c.lerp(new T.Color(0xa8c4fa),1-s(waterline(x,z),.86,1.04));
      colors.push(...c.toArray());
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    // The map has a single island. Discard faces below the cloud deck.
    const ids=g.index.array,live=[];
    for(let k=0;k<ids.length;k+=3){
      const [a,b,c]=[ids[k],ids[k+1],ids[k+2]];
      if(max(pos.getY(a),pos.getY(b),pos.getY(c))> -30)live.push(a,b,c);
    }
    if(!live.length){g.dispose();continue}
    g.setIndex(live);
    g.computeBoundingSphere();sections.push(add(root,g,m,false,true));
  }
  return (eye,reach)=>{
    const limit=max(low?127:171,reach+43);
    for(const mesh of sections)mesh.visible=mesh.geometry.boundingSphere.center.distanceTo(eye)<limit;
  };
}
function valley(root,assets){
  const r=gardenRandom(79037),rocks=[];
  for(let j=0;j<89;j++){
    const a=TAU*j/89,x=estate.rx*sin(a),z=-200+estate.rz*cos(a);
    if(z> -60&&abs(x)<51||z< -347&&abs(x)<47)continue;
    const h=r(8,22);
    rocks.push([x,-h-.37,z,[r(9,16),h,r(8,14)],a,0xdebecd]);
  }
  if(!assets.cliff)return ()=>{};
  // A guest in the middle of the estate cannot see through the soil.
  // Upload only cliff faces close enough to see from a nearby overlook.
  const mesh=new T.InstancedMesh(assets.cliff.geometry,assets.cliff.material,rocks.length);
  mesh.frustumCulled=false;
  root.add(mesh);
  const poses=rocks.map(([x,y,z,size,yaw])=>[x,z,new T.Matrix4().makeRotationY(yaw).scale(V(...size)).setPosition(x,y,z)]);
  const tint=new T.Color(0xdebecd);
  for(let i=0;i<rocks.length;i++)mesh.setColorAt(i,tint);
  return eye=>{
    mesh.count=0;
    for(const [x,z,m] of poses)if((x-eye.x)**2+(z-eye.z)**2<33**2)mesh.setMatrixAt(mesh.count++,m);
    mesh.visible=mesh.count>0;
    if(mesh.count)mesh.instanceMatrix.needsUpdate=true;
  };
}

// The castle handles the original court. New sites are ordinary paths
// within that scene, so entering them never reloads the carriage and rigs.
export function estateGardens(parent,assets,low){
  const root=group(parent);
  root.name='Royal estate';
  const beds=meadowBeds(root,low,parterres);
  const underside=skyCrag(root,assets.stone,low);
  const terrain=ground(root,assets,low,beds.plants),cliffs=valley(root,assets);
  const cherries=blossomTrees(root,assets.tree,plantings.filter(p=>p[5]==='cherry'),low,true,walkingSurface(low));
  const cypresses=groves(root,plantings.filter(p=>p[5]==='cypress'),low);
  const water=waterGardens(root,assets,low);
  const stops=landmarks(root,assets,low);
  const birds=peafowl(root,low,10),border=peacockBorder(root,low);
  const glow=fireflies(root,low);
  const local=V();
  const signs=directions(root,low),distance=skyline(root,assets.clouds,low);
  return {root,activities:stops.activities,postHit:signs.hit,targets:[...stops.targets,...water.targets,...birds.targets],update(t,eye,camera,moment){
    root.visible=eye.z < -24||eye.y>75;
    if(!root.visible)return;
    local.copy(eye);
    const reach=distance(t,local);
    terrain(eye,reach);underside(eye);cliffs(eye);signs.update(local);
    cherries(t,local,camera,null,reach||undefined);
    cypresses(t,local,camera,reach);
    beds.draw(t,local,camera);
    water.update(t,local,moment);
    stops.update(t,local,moment,camera);
    birds.update(t,local,moment);
    glow(t,local,moment);
    border(t,local,camera);
  }};
}
