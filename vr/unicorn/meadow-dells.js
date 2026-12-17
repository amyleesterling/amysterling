// One continuous height field under the meadow, the lake and every
// planted border. Keep the route elevations and cherry placements shared
// with the hand-held map, mounted trail and headset teleport probes.
import {rootZones} from './rootstock.js?v=rooted57';
import * as T from 'three';
import {cherryBark,blossomTrees} from './sakura.js?v=rooted57';
import {gardenMaps,stoneGround,gardenHeight} from './botanic-ground.js?v=pomelo49';
import {s} from './upland-plan.js?v=swan13';
import {pond} from './cloudberry-plan.js?v=tart41';
import {pears} from './meadow-pears.js?v=rooted57';
import {meadowBeds} from './meadow-beds.js?v=rooted57';
import {lake} from './meadow-lake.js?v=pomelo49';

const {sin,cos,hypot,max}=Math;

export async function orchardArt(textures){
  const load=async (file,dir='wildreal')=>{
    const t=await textures.loadAsync('assets/'+dir+'/'+file+'.webp');
    if(file!=='ridges')t.colorSpace=T.SRGBColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
    return t;
  };
  const [bark,maps,oak,ridges,pollen]=await Promise.all([
    cherryBark(textures),gardenMaps(textures),load('oak'),load('ridges'),load('pollen','comb')
  ]);
  return {bark,riverArt:{...maps,oak,ridges,pollen}};
}

function meadowFloor(root,plan,art){
  const n=art.low?173:213;
  // Spend the extra grid lines on the steep banks where the guests
  // can reach the water, keeping the rolling pasture inexpensive.
  const axis=(left,a,b,count)=>{
    const outer=(224-b+a)/(n-count);
    const start=Math.round((a-left)/outer),end=start+count;
    return i=>i<start?left+(a-left)*i/start:i<end?a+(b-a)*(i-start)/count:
      b+(left+224-b)*(i-end)/(n-end);
  };
  const east=axis(-112,-20,24,art.low?56:70);
  const south=axis(-117,41,75,art.low?52:62);
  const g=new T.PlaneGeometry(224,224,n,n);
  g.rotateX(-Math.PI/2);g.translate(0,0,-5);
  const p=g.attributes.position,garden=[],stops=plan.sites.slice(1);
  for(let j=0;j<p.count;j++){
    const x=east(j%(n+1)),z=south(Math.floor(j/(n+1))),y=plan.ground(x,z);
    p.setXYZ(j,x,y,z);
    const near=plan.distance(x,z);
    const variation=.233*sin(x*.967+.71*z)+.174*cos(z*.754-.518*x);
    const light=.143*sin(.397*x+.219*z)+.146*cos(.17*x-.313*z)+variation*.191;
    let trail=1-s(near,.911,2.097+variation);
    for(const {entry:[u,v]} of stops){
      trail=max(trail,1-s(hypot(x-u,z-v),1.916,3.037+.617*variation));
    }
    trail*=s(hypot(x,z+5),4.83,9.911);
    const shore=1-s(pond(x,z),.989,1.13);
    garden.push(.979,trail,.614+light,shore);
  }
  g.setAttribute('garden',new T.Float32BufferAttribute(garden,4));
  g.computeVertexNormals();
  art.yAt=gardenHeight(g,n);
  const soil=stoneGround(art);
  const standard=soil.onBeforeCompile;
  soil.customProgramCacheKey=()=>'cloudberry-grass';
  soil.onBeforeCompile=(shader,renderer)=>{
    standard(shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      // Keep the bright spring lawn between the more weathered paths.
      vec3 summer=texture2D(tint,glade.zx*.351+.164).rgb;
      float live=(1.-smoothstep(.076,.391,earth.y))*(1.-earth.w);
      vec3 grassTone=vec3(.59,.569,.776)+summer*vec3(6.791,3.39,16.19);
      diffuseColor.rgb*=mix(vec3(1.),grassTone,live*.911);
      #include <roughnessmap_fragment>`);
  };
  const ground=new T.Mesh(g,soil);
  ground.name='Living hillside';ground.receiveShadow=true;root.add(ground);
  for(const [x,,z,h,,pear] of plan.stands){
    const span=h*(pear?.631:.916);
    art.press(x+.321*h,z-.139*h,span*1.049,.691);
    art.press(x-.173*h,z+.197*h,span*.719,.497);
    art.press(x,z,.279*h,.881);
  }
  for(const [x,z,r,h] of plan.bases){
    art.press(x,z,r*1.67,.741);
    art.press(x+.294*h,z-.116*h,r+.379*h,.614);
  }
}

export function meadowDells(parent,plan,art){
  const root=new T.Group();root.name='Hills and orchards';parent.add(root);
  const state={clock:{value:0},night:{value:0}};
  art.state=state;
  meadowFloor(root,plan,art);
  const cherries=plan.stands.filter(p=>!p[5]);
  art.inWood=rootZones(plan.stands);
  const march=blossomTrees(root,art.bark,cherries,art.low,false,art.yAt,art.press);
  const orchard=pears(root,art,plan.stands.filter(p=>p[5]));
  const borders=meadowBeds(root,art,plan);
  // The 680 m panorama plane is camera-centred, so two coincident
  // surfaces can exchange depth order when the eye turns. Lower the
  // outer horizon only, keeping the pond and swan wakes at -.13.
  const farWater=parent.children.find(m=>m.material?.defines?.LAKE);
  if(farWater?.position.y===-.13)farWater.position.y=-.48;
  const ripples=lake(root,art);
  return (t,eye,camera,night=0)=>{
    state.clock.value=t;state.night.value=night;
    march(t,eye,camera);orchard(eye,camera);
    borders(eye,camera);ripples(eye);
  };
}
