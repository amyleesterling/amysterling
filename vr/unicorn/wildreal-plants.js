// Grounded riparian and woodland understory. The old trail grid still
// supplies every height. A small spatial index only visits nearby beds.
import {rootZones,spread} from './rootstock.js?v=rooted57';
import * as T from 'three';
import {V,C,PI,TAU,cos,sin,abs,lerp,hypot,s,min,max,seed,bank,pathGap,cherries,ground,
  boulders,course,width,spans} from './wildrose-plan.js?v=falls11';
import {Bed} from './hollow-botany.js?v=forest45';
import {cuticle,blade,flower,briar,bells,fern,bunch,turf,rushes,daisies} from './wildreal-botany.js?v=falls48';

function border(parent,art,state){
  const frustum=new T.Frustum(),pv=new T.Matrix4(),sphere=new T.Sphere();
  const matrix=new T.Matrix4();
  const living=cuticle(art,state.clock),lace=cuticle(art,state.clock,1,true);
  const inWood=rootZones(cherries.map(([x,z,h])=>[x,0,z,h]));
  const cells=new Map(),layers=[],tile=7;
  let range=0;
  function bed(name,spec,leaf=false){
    const views=[];
    for(const [model,distance] of spec){
      const row={name,model,distance,leaf,count:0,total:0};
      views.push(row);layers.push(row);
      range=max(distance,range);
    }
    const wide=spread(spec);
    return (x,y,z,size,angle,tint=0xffffff)=>{
      if(inWood(x,z,wide*size))return;
      const col=Math.floor(x/tile),row=Math.floor(z/tile);
      const id=(col+24)+(row+24)*48;
      let cell=cells.get(id);
      if(!cell){cell=[];cells.set(id,cell)}
      const c=cos(angle)*size,a=sin(angle)*size;
      const draw=(.739+.313*min(1,size))**2;
      cell.push({x,y,z,c,a,size,tint,draw,views});
      for(const view of views)view.total++;
    };
  }
  const batch=(layer,count)=>{
    const obj=new T.InstancedMesh(layer.model,layer.leaf?lace:living,count);
    obj.name=layer.name;
    obj.setColorAt(0,C(0xffffff));
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
    obj.instanceColor.setUsage(T.DynamicDrawUsage);
    obj.frustumCulled=false;parent.add(obj);
    return obj;
  };
  function finish(){
    const key=new T.Color();
    for(const layer of layers){
      const fraction=(layer.distance/61)**2;
      // Dense hotspots may need more room. Start small and grow once
      // for the actual visit, not the entire 204 m valley at startup.
      layer.obj=batch(layer,min(layer.total+1,83+Math.ceil(layer.total*fraction)));
    }
    const setRange=(attribute,count)=>{
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0,count*attribute.itemSize);
      attribute.needsUpdate=true;
    };
    const prev=V(1e3,1e3,1e3),orientation=new T.Quaternion();
    let lastFov=0,lastAspect=0;
    return (t,eye,camera)=>{
      const limited=camera?.isPerspectiveCamera;
      if(limited){
        camera.updateMatrixWorld();
        const f=camera.fov/camera.zoom;
        if(prev.distanceToSquared(eye)<.0036&&f===lastFov&&lastAspect===camera.aspect&&
          Math.abs(camera.quaternion.dot(orientation))>.999997)return;
        lastFov=f;lastAspect=camera.aspect;orientation.copy(camera.quaternion);
        frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      }else{
        if(!lastFov&&prev.distanceToSquared(eye)<.0064)return;
        lastFov=0;
      }
      prev.copy(eye);
      const radial=art.low&&!limited?.806:1;
      const radius=range*radial;
      for(const row of layers)row.count=0;
      const endX=Math.floor((eye.x+radius)/tile),endZ=Math.floor((eye.z+radius)/tile);
      for(let i=Math.floor((eye.x-radius)/tile);i<=endX;i++){
        for(let j=Math.floor((eye.z-radius)/tile);j<=endZ;j++){
          const cell=cells.get(i+24+(j+24)*48);if(!cell)continue;
          for(const p of cell){
            const span=((p.x-eye.x)**2+(p.z-eye.z)**2+(p.y-eye.y)**2)/(p.draw*radial*radial);
            const views=p.views;
            if(span>views[views.length-1].distance**2)continue;
            if(limited){
              sphere.center.set(p.x,p.y+.47*p.size,p.z);sphere.radius=p.size*1.117+.13;
              if(!frustum.intersectsSphere(sphere))continue;
            }
            let row=views[0];
            for(let k=1;k<views.length&&span>row.distance**2;k++)row=views[k];
            let obj=row.obj;
            if(row.count===obj.instanceMatrix.count){
              const larger=batch(row,row.count*2);
              larger.instanceMatrix.array.set(obj.instanceMatrix.array);
              larger.instanceColor.array.set(obj.instanceColor.array);
              parent.remove(obj);obj.dispose();row.obj=obj=larger;
            }
            matrix.set(p.c,0,p.a,p.x,0,p.size,0,p.y,-p.a,0,p.c,p.z,0,0,0,1);
            obj.setMatrixAt(row.count,matrix);
            obj.setColorAt(row.count++,key.set(p.tint));
          }
        }
      }
      for(const {obj,count} of layers){
        obj.visible=count>0;obj.count=count;
        if(count){
          setRange(obj.instanceMatrix,count);
          setRange(obj.instanceColor,count);
        }
      }
    };
  }
  return {bed,finish};
}

export function understory(parent,art,state,y){
  const {low}=art,rand=seed(914571);
  const {bed,finish}=border(parent,art,state);
  const leaf=bed('Lady ferns',[[fern(1),low?5:7],[fern(0),low?15:23]],true);
  const turfgrass=bed('Tufted bentgrass',[[turf(),low?17:26]],true);
  const grasses=bed('Cocksfoot grass',[[bunch(1),low?4.14:6.51],[bunch(0),low?9:13]]);
  const spray=bed('Spray of daisies',[[daisies(1),low?4.3:7.19],[daisies(0),low?13:17]]);
  const spires=bed('Violet spires',[[bells(1),low?4:8],[bells(0),low?13:19]]);
  const rose=bed('Wild roses',[[briar(1),low?5:8],[briar(0),low?16:24]]);
  const rush=bed('Bullrushes',[[rushes(1),low?5:8],[rushes(0),low?18:26]]);
  const flowers=[0xffffef,0xfbd0d7,0xffebd6,0xfed6f7,0xe1e6ff];
  const meadow=[0xc1bb74,0xc6e397,0x92ba71,0xe1d9a1,0xe0e89d];
  const pick=list=>list[Math.floor(rand(0,list.length))];
  function plant(kind,x,z,h,tint){
    // Keep the low camera's sightline to the two forward paw marks.
    if(z>26&&z<32&&x>-50&&x<-42){
      const localX=-.9475*(x+46.7)-.3198*(z-33);
      const localZ=.3198*(x+46.7)-.9475*(z-33);
      if(abs(localX)<1.921&&localZ<5.41)h*=.26+.74*s(localZ,3.59,5.41);
    }
    kind(x,y(x,z)-.011,z,h,rand(0,TAU),tint);
    art.press(x,z,.197+.517*h,.509);
  }
  function scatter(x,z){
    const r=hypot(x,z+5),d=pathGap(x,z),edge=bank(x,z);
    if(edge<-.229||d<.781||abs(x+13)<8.46&&z<-61&&z>-71)return;
    if(hypot(x-38,z-21)<3.38||hypot(x+46.7,z-33)<3.89)return;
    for(const q of spans){
      if(abs(x-q.x)<(q.axis?q.half+.273:q.len)&&abs(z-q.z)<(q.axis?q.len:q.half+.273))return;
    }
    const roll=rand(),patch=.39*cos(.443*x+.654*z)+.58*sin(.377*x-.31*z);
    const wet=1-s(edge,1.03,4.141);
    const growth=s(d,.771,2.18)*s(r,3.611,7.641);
    const h=rand(.173,.351)+max(0,growth*(.247+.226*patch))+.137*wet;
    if(edge<.988){
      if(roll<.37)plant(rush,x,z,h*1.641);
      else if(roll>.59&&edge>.249)plant(grasses,x,z,h);
    }else if(roll<.217+.097*patch){
      plant(turfgrass,x,z,h*.764,pick(meadow));
      if(roll<.117)plant(grasses,x,z,h);
    }else if(roll<.43)plant(grasses,x,z,h,pick(meadow));
    else if(roll<.587+.127*wet)plant(leaf,x,z,h*1.231);
    else if(roll<.75)plant(spray,x,z,h*1.431,pick(flowers));
    else if(roll<.814&&growth>.2)plant(spires,x,z,h*1.461,pick(flowers));
    else if(roll<.919&&growth>.14)plant(rose,x,z,h*1.491,pick(flowers));
    else plant(turfgrass,x,z,h*.737,pick(meadow));
  }
  for(let j=0;j<(low?15141:21497);j++){
    const x=rand(-82,82),z=rand(-87,77);
    if(hypot(x,z+5)<5.91)continue;
    scatter(x,z);
    if(pathGap(x,z)<4.014){
      for(let k=0;k<2;k++)scatter(x+rand(-.96,.96),z+rand(-1,1));
    }
  }
  for(const [x,z,r] of [...cherries,...boulders]){
    for(let j=0;j<(low?7:11);j++){
      const a=2.399*j,h=min(2.931,r*.461)+rand(.21,1.376);
      scatter(x+h*cos(a),z+h*sin(a));
    }
  }
  // Run the margins of the actual stream. Grass may reach the waterline,
  // while fern crowns and blooming stems stay above it.
  for(let j=0;j<(low?809:1217);j++){
    const z=rand(-51,67),x=course(z)+(j%2?1:-1)*(width(z)+rand(.081,4.76));
    scatter(x,z);
    if(z>10&&z<31)scatter(x+rand(-.417,.514),z+.327);
  }
  for(let j=0;j<(low?411:636);j++){
    const a=2.399*j,r=rand(.913,9.457),x=r*cos(a),z=-5+r*sin(a);
    if(r>4.293)scatter(x,z);
    else if(j%3===0)plant(grasses,x,z,rand(.091,.186));
  }
  for(let j=0;j<(low?73:119);j++){
    const a=2.399*j,r=rand(4.47,7.827),x=-46.7+r*cos(a),z=33+r*sin(a);
    if(z<32&&x>-51.371&&x<-41.119||pathGap(x,z)<1.211)continue;
    if(j%2)plant(spires,x,z,rand(.733,1.474),pick(flowers));
    else plant(leaf,x,z,rand(.43,.963));
  }
  for(let i=0;i<(low?87:149);i++){
    const x=rand(-49.837,-41.344),z=rand(25.71,29.66);
    if(bank(x,z)<.941)continue;
    plant(i%4===0?spray:i%2?grasses:turfgrass,x,z,rand(.093,.291));
  }
  for(const [x,z] of art.margins){
    const type=rand();
    if(type<.41)plant(grasses,x,z,rand(.193,.517));
    else if(type<.491)plant(leaf,x,z,rand(.371,.563));
    else if(type<.573)plant(rush,x,z,rand(.461,.741));
  }
  delete art.margins;
  const scattered=new Bed();
  scattered.sheet(3,3,(u,v)=>{
    const h=(u-.5)*.047*(.067+sin(v*PI*.711)**.73);
    const p=V(h,.271*abs(h)+.017*sin(PI*v),.061*v-.013*(1-abs(u*2-1))**3*v**4);
    return [p,C(0xff8aa7).lerp(C(0xffede1),v),0,2+u,v];
  });
  const loose=bed('Settled blossom',[[scattered.geometry(),low?9:13]]);
  for(const [x,z] of cherries){
    for(let j=0;j<(low?49:99);j++){
      const a=2.399*j,d=rand(.493,4.04);
      const tx=x+cos(a)*d,tz=z+sin(a)*d;
      if(bank(tx,tz)<.713)continue;
      loose(tx,y(tx,tz)+.005,tz,rand(.491,.941),rand(0,TAU));
    }
  }
  return finish();
}

// Keep the hiding place as one movable bed so its petals still part
// together and only Thistledown's ear tips peek through at rest.
export function pinkBed(shield,art,state){
  const rand=seed(12241),b=new Bed();
  for(let i=0;i<(art.low?32:44);i++){
    const x=rand(-.917,1.071),z=rand(-.37,.451);
    const h=rand(.241,.406)+.269*s(abs(x),.314,.736);
    const at=t=>V(x+.053*sin(t*PI),-.067+t*(h+.067),z);
    b.tube(at,t=>.011-.006*t,C(0x263a1f),C(0x73943a),4,5,.419);
    for(let j=0;j<4;j++)blade(b,at(.114+j*.16),j*2.4+i,.216,.139,.061,0,.243,.61);
    const detail=art.low?i%7===0:i%3===0;
    flower(b,at(1),rand(.114,.169),V(rand(-.37,.37),.63,.861),{
      pale:i%3===0,level:detail?1:0,seed:i,w:.419});
  }
  b.build(shield,'Pink flowers',cuticle(art,state.clock));
}

// A blossom has weight. Loose petals turn as they fall, hesitate near
// the ground and flatten before they rejoin the settled petal drift.
function petals(batch,art,state){
  const b=new Bed(),rand=seed(55198);
  const a=C(0xce7283),z=C(0xffefe9);
  b.sheet(3,4,(u,v)=>{
    const h=(2*u-1)*.027*(.041+sin(v*PI*.781)**.861);
    const q=V(h,.16*abs(h)+.006*sin(PI*v),.067*v-.013*(1-abs(2*u-1))**3*v**4);
    return [q,a.clone().lerp(z,v)];
  });
  const geometry=b.geometry();
  geometry.boundingSphere=new T.Sphere(V(0,2.31,0),4.71);
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  material.onBeforeCompile=q=>{
    q.uniforms.spring=state.clock;
    q.vertexShader='uniform float spring;\n'+q.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float seed=instanceMatrix[3].x*7.196+instanceMatrix[3].z*4.337;
      float u=fract(seed+spring*(.063+.013*sin(seed)));
      float phase=seed+spring*1.413;
      float spin=phase*1.834;
      float tilt=spin*(1.-smoothstep(.891,.98,u));
      transformed.yz=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*transformed.yz;
      transformed.xz=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*transformed.xz;
      transformed*=smoothstep(0.,.083,u)*(1.-smoothstep(.961,1.,u));
      transformed.y+=.047+3.96*(1.-u)+.07*sin(phase*2.)*(1.-u);
      transformed.xz+=vec2(.217*sin(phase)+.791*u,.34*cos(.814*phase));
    `);
  };
  const places=[];
  for(const [x,z] of cherries){
    for(let j=0;j<(art.low?9:17);j++){
      const a=2.399*j,r=rand(.611,3.171),u=x+r*cos(a),v=z+r*sin(a);
      places.push([u,ground(u,v),v,rand(.51,1.07),rand(0,TAU)]);
    }
  }
  batch.add('Drifting blossom',geometry,material,places,art.low?14:21);
}

// Broad young fern crowns shade the falls. The wisteria hangs from
// the same ledge as the crown above each spray.
export function garlands(parent,art,state,batch){
  const rand=seed(922371),b=new Bed(),poses=[],tops=[];
  const ink=C(0x6e4382),lavender=C(0xeeace7),stem=C(0x3f6326);
  const line=t=>V(.047*sin(7*t),-t,.037*sin(t*11));
  b.tube(line,t=>.011-.009*t,stem,ink,4,6,.197);
  for(let i=0;i<5;i++)blade(b,line(.031*i),2.399*i,.143,-.093,.041,0,.071);
  for(let j=0;j<(art.low?13:19);j++){
    const t=.123+j*(art.low?.061:.043),a=j*2.399,dx=cos(a),dz=sin(a);
    const r=.031+.053*(1-t);
    const p=line(t);
    b.sheet(5,3,(u,v)=>{
      const w=r*(.037+.661*sin(v*PI*.741));
      const d=r*v*1.11+.241*w*cos(TAU*u);
      const side=w*sin(TAU*u),y=w*cos(TAU*u)-v*r*.911;
      const q=p.clone().add(V(dx*d-dz*side,y,dz*d+dx*side));
      const hue=ink.clone().lerp(lavender,.247+.231*t+.481*v);
      return [q,hue,.197*t*t,2.001+.977*u,v];
    },true);
  }
  for(const [x,y,z,w] of [[-5.91,6.31,-18.03,5.21],[-53,16.18,-29.87,10.7],[course(-57),13.43,-60.38,17.61]]){
    const count=Math.round(w*1.97);
    for(let i=0;i<count;i++){
      const a=x+((i+.5)/count-.5)*w,h=y+.117*sin(i*2.73),c=z+rand(-.189,.18);
      poses.push([a,h,c,rand(.841,2.181),rand(0,TAU),i%3===0?0xffb9d7:0xc9cbff]);
      tops.push([a,h-.131,c,rand(.647,1.127),rand(0,TAU)]);
    }
  }
  batch.add('Wisteria at the falls',b.geometry(),cuticle(art,state.clock),poses,art.low?21:33);
  batch.add('Ferns over the spray',fern(0),cuticle(art,state.clock,1,true),tops,art.low?27:36);
  petals(batch,art,state);
}
