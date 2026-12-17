// The same arch drives walking, the top of every tread, and the
// catenaries. The uprights at Kingfisher Rapids are also perch anchors.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,sin,cos,abs,s,lerp,seed,timber,spans,waterline} from './wildrose-plan.js?v=falls11';
import {Joinery,colour,beam,branch,line,loop} from './wildreal-surfaces.js?v=falls48';

const up=V(0,1,0),metal=C(0x796f64),dark=C(0x4b3529),verdigris=C(0x997442);
function fasten(b,p,r,n=7){
  b.ellipse(p,V(r,r*.541,r),metal,n,3);
}
function upright(b,p,end,art,feature,rand){
  const n=feature?17:art.low?8:12;
  const tint=colour(0xffdec6,rand(.87,1.174)),phase=rand(0,6.28);
  const radius=t=>.133+.012*cos(t*3.241+phase)-.017*t;
  branch(b.bark,line(p,end),radius,{n,k:feature?9:4,cap:b.end,seed:phase,
    tone:t=>tint.clone().multiplyScalar(.534+.466*s(t,0,.46)),span:1.51});
  const collar=end.clone();collar.y-=.123;
  const rim=t=>loop(collar,-.029+.058*t,.157);
  b.iron.sheet(n,1,(u,v)=>[rim(v)(u),metal],true);
  for(const y of [-.031,.031])branch(b.iron,loop(collar,y,.155),.009,{tone:verdigris,n:5,k:n});
  for(const x of [-1,1])fasten(b.iron,collar.clone().add(V(.153*x,0,0)),.021);
}
function lantern(post,frame,at,low){
  const n=6;
  const loopAt=(y,r)=>loop(at,y,r);
  frame.sheet(n,1,(u,v)=>[loopAt(.076+v*.263,.141)(u),colour(0xff9d32,1.59)],true);
  post.iron.sheet(n,4,(u,v)=>{
    const [r,h]=[[.188,.317],[.219,.331],[.183,.367],[.081,.491],[.013,.519]][Math.round(v*4)];
    return [loopAt(h,r)(u),verdigris];
  },true);
  for(const y of [.051,.331])branch(post.iron,loopAt(y,.181),.019,{tone:metal,n:6,k:12});
  for(let j=0;j<n;j++){
    const a=j/n;
    branch(post.iron,line(loopAt(.043,.148)(a),loopAt(.347,.148)(a)),.014,{tone:metal,n:5,k:2});
  }
}
// From the next bend the arch, lamps and posts must remain visible.
// A single mesh keeps their silhouette. The raycast deck stays on the
// same mathematical arch throughout both distance ranges.
function panorama(parent,q,index,stone,rapids,art){
  const b=new Bed();
  const warm=stone?C(0xebdfd1):C(0xe8bc98),cool=stone?C(0xa29a88):C(0x987550);
  const skin=stone?art.riverArt.granite:art.riverArt.timber;
  const material=new T.MeshLambertMaterial({map:skin,vertexColors:true,side:T.DoubleSide});
  const at=(u,v,h=0)=>timber(q,u,v).addScaledVector(up,h);
  const boards=stone?31:53;
  for(let j=0;j<boards;j++){
    b.sheet(3,1,(u,v)=>{
      const top=2*(j+u)/boards-1;
      const light=u===0||u===1?.531:1.014+.117*sin(j*3.77);
      const c=colour(stone?0xf8f0df:0xffe3cb,light);
      return [at(top,(2*v-1)*q.half),c,0,j*.617+.371*u,v*q.half*1.941];
    });
  }
  for(const d of [-1,1]){
    const level=(u,y=0)=>at(u,d*(q.half-.071),y);
    b.sheet(27,1,(u,v)=>[level(2*u-1,-.413*v),cool]);
    const n=stone?12:8;
    for(let j=0;j<=n;j++){
      const u=2*j/n-1;
      const h=j===0||j===n?1.43:1.031;
      b.tube(t=>level(u,t*h),.161,cool,warm,stone?4:5,1);
      if(h>1.4)b.ellipse(level(u,h+.17),V(.173,.211,.173),stone?warm:colour(0xffb55b,1.5),6,4);
    }
    for(const y of [.296,.891]){
      b.tube(t=>{
        const u=2*t-1;
        const lower=rapids&&d===1?.21*(1-s(abs(u),.171,.43)):0;
        const sag=stone?0:-.097*abs(sin(n*PI*t));
        return level(u,(y+sag)*(1-lower));
      },stone?.113:.047,cool,warm,4,3*n);
    }
    for(const u of [-.673,.673]){
      b.tube(t=>level(u,-.217-4.03*t),stone?.453:.211,warm,cool,5,1);
    }
  }
  return b.build(parent,'Far crossing '+(index+1),material);
}
function bridge(parent,q,index,art){
  const stone=index===0||index===2,rapids=index===1,low=art.low;
  const b=new Joinery(art),glass=new Bed(),rand=seed(4336+index);
  const deck=stone?b.stone:b.wood;
  const n=stone?31:53;
  const group=new T.Group();group.name='Crossing '+(index+1);parent.add(group);
  // A dark rebate under the boards prevents subpixel cracks opening to the
  // water. The slightly rounded edges sit less than a centimetre off grade.
  deck.sheet(n,1,(u,v)=>[timber(q,u*2-1,(v*2-1)*q.half).addScaledVector(up,-.022),dark]);
  for(let j=0;j<n;j++){
    const u=(2*j+1)/n-1,angle=Math.atan2(-2*u*q.arch,q.len);
    const normal=q.axis?V(0,cos(angle),-sin(angle)):V(-sin(angle),cos(angle),0);
    const depth=stone?.371:.16;
    const hue=stone?colour(0xfff5e8,rand(1.081,1.471)):colour(0xffe5cf,rand(.897,1.36));
    const point=side=>timber(q,u,side*(q.half+rand(.049,.113))).addScaledVector(normal,.006-depth*.5);
    beam(deck,point(-1),point(1),q.len*2/n/cos(angle)-.004,depth,normal,hue,
      {bevel:stone?.019:.011,steps:low?2:3,tile:stone?1.53:1.014,seed:rand(1,121)});
    if(stone)continue;
    for(const d of [-1,1]){
      const p=timber(q,u,d*(q.half-.35)).addScaledVector(normal,.007);
      fasten(b.iron,p,.016,6);
    }
  }
  for(const side of [-1,1]){
    const at=(u,y)=>{
      const lower=rapids&&side===1&&y>0?.21*(1-s(abs(u),.171,.43)):0;
      return timber(q,u,side*(q.half-.071)).addScaledVector(up,y*(1-lower));
    };
    const posts=stone?12:8;
    branch(deck,t=>at(t*2-1,-.241),.174,{n:10,k:37,span:1.817,tone:colour(0xab8b6e,1.16)});
    for(let j=0;j<=posts;j++){
      const u=2*j/posts-1,v=2*(j+1)/posts-1;
      const end=j===0||j===posts;
      const h=end?1.434:stone?1.067:1.102;
      const pin=at(u,h);
      const feature=rapids&&side===1&&(j===4||j===5);
      if(stone){
        const left=q.axis?V(1,0,0):V(0,0,1);
        const base=at(u,-.093);
        beam(b.stone,base,pin,.26,.258,left,colour(0xfff6e0,1.39),{bevel:.019,seed:j});
        for(const [y,w] of [[.061,.371],[h-.033,.346]]){
          beam(b.stone,at(u,y-.083),at(u,y+.061),w,w,left,colour(0xffecd6,1.49),{bevel:.026,steps:1});
        }
        if(end)b.stone.ellipse(at(u,h+.203),V(.157,.207,.157),colour(0xffe6b9,1.67),11,8);
      }else{
        upright(b,at(u,-.267),pin,art,feature,rand);
        for(const y of [.319,.842]){
          if(feature&&y>.65)continue;
          const point=at(u,y),turns=feature?5:low?3:4;
          const strand=t=>point.clone().add(V(.152*cos(TAU*turns*t),.12*(t-.5),.152*sin(TAU*turns*t)));
          b.cable(strand,.018,feature?8:low?4:5,turns*(feature?13:low?7:9),colour(0xf2d6af));
        }
        if(end)lantern(b,glass,pin,low);
      }
      if(j===posts)continue;
      const between=(t,y)=>at(lerp(u,v,t),y);
      const near=rapids&&side===1&&(j>=3&&j<=5);
      if(stone){
        for(const y of [.213,.917]){
          beam(b.stone,at(u,y),at(v,y),.213,.164,up,colour(0xffe6cd,1.471),{seed:rand(0,11),bevel:.031});
        }
      }else{
        for(const [y,drop,diam] of [[.324,.121,.033],[.846,.091,.046]]){
          const path=t=>between(t,y-drop*sin(PI*t));
          b.cable(path,diam,near?low?11:15:low?7:10,near?34:low?10:16,colour(0xf2ddbc,rand(.791,1.03)));
        }
        // A diagonal wind brace bolts to the inner faces below the rope.
        for(const sign of [-1,1]){
          const start=at(sign<0?u:v,.117),end=at(sign<0?v:u,.577);
          const offset=side*(sign<0?-.123:.123);
          for(const p of [start,end]){if(q.axis)p.x-=offset;else p.z+=offset}
          beam(b.wood,start,end,.063,.081,up,colour(0xd6bc9c),{steps:2,bevel:.009,seed:rand(1,9)});
          if(near)for(const q0 of [start,end]){
            const cap=q0.clone();
            if(q.axis)cap.x-=Math.sign(offset)*.031;
            else cap.z+=Math.sign(offset)*.031;
            b.iron.ellipse(cap,q.axis?V(.011,.022,.022):V(.022,.022,.011),verdigris,6,4);
          }
        }
      }
    }
    for(const u of [-.673,.673]){
      if(stone){
        const horizontal=q.axis?V(1,0,0):V(0,0,1);
        beam(b.stone,at(u,-4.363),at(u,-.21),1.041,.791,horizontal,C(0xc1beb1),{bevel:.079,tile:1.74});
      }else branch(b.bark,t=>at(u,-4.751+4.52*t),.187,{tone:C(0xd4cfb3),n:11,k:5,span:2.041});
    }
  }
  b.finish(group,'Hewn bridge '+(index+1));
  if(glass.growth.length)glass.build(group,'Beeswax lamps',new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  const landmark=panorama(parent,q,index,stone,rapids,art);
  const limit=low?19.73:24.19;
  return eye=>{
    const d=(eye.x-q.x)**2+(eye.z-q.z)**2;
    group.visible=d<limit**2;
    landmark.visible=!group.visible&&d<(low?53:78)**2;
  };
}

// Salmonid profile with a narrow peduncle, opercula, forked caudal
// fin and the small adipose fin behind the dorsal. Each fin has a
// separate ray fan but flexes with the same travelling body wave.
const silver=C(0xd8e4d5),bronze=C(0xd7ab65),black=C(0x152021),fin=C(0x784e3b),tip=C(0xce8862);
function trout(low){
  const b=new Bed();
  const dims=t=>{
    const bulge=sin(t*PI)**.71;
    const h=(.043+.112*bulge*(.519+.917*t))*(1-.814*s(t,.849,1));
    const x=(.017+.079*bulge*(.463+1.06*t))*(1-.712*s(t,.796,1));
    return [x,h];
  };
  const point=(t,q)=>{
    const [x,h]=dims(t);
    return V(x*cos(q),h*sin(q)+.014*cos(t*TAU),1.093*t-.39);
  };
  b.sheet(low?11:18,low?19:31,(u,t)=>[
    point(t,u*TAU),colour(0xffffff,1.137),1,.008+.983*t,.5+.479*sin(TAU*u)
  ],true,true);
  function fan(n,k,fn){
    b.sheet(n,k,(u,v)=>[fn(u,v),fin.clone().lerp(tip,.671*v),2,2+u,v]);
  }
  fan(low?9:18,4,(u,v)=>{
    const edge=.236+.114*(abs(2*u-1)**1.73);
    const y=.013+(2*u-1)*(.043+.149*v);
    return V(.012*sin(PI*u)*v,y,-.343-v*edge);
  });
  fan(9,4,(u,v)=>{
    const t=.557-.174*u;
    const p=point(t,PI*.5);
    return p.add(V(.017*v,-.016+.117*v*sin(PI*u)**.437,-.061*v));
  });
  fan(6,3,(u,v)=>point(.239-.087*u,PI*.5)
    .add(V(-.004*v,-.006+.038*v*sin(PI*u)**.571,-.034*v)));
  for(const side of [-1,1]){
    // Paired fins, the leading edge of the gill cover and a fine
    // cut along the lower jaw. Shift only a few mm above the skin.
    for(const t of [.776,.431])fan(8,4,(u,v)=>{
      const base=point(t-.047*u,-.471-.38*u);
      base.x*=side;
      const f=sin(PI*u)**.391;
      return base.add(V(.063*side*v*f,-(.047+.061*f)*v+.013*v*v,-(.079+.067*f)*v));
    });
    const arc=t=>{
      const a=-1.31+t*2.426,p=point(.824-.041*sin(t*PI),a);
      p.x=side*(p.x+.002);
      return p;
    };
    b.tube(arc,.0043,fin,black,4,low?7:11);
    b.tube(t=>arc(t).add(V(side*.002,.001,.007)),.0036,silver,bronze,4,low?6:11);
    b.tube(t=>{
      const p=point(.907+t*.09,-.411+.209*t);
      p.x=side*(p.x+.002);
      return p;
    },.004,fin,black,4,7);
    const eye=point(.883,.239);eye.x=side*(eye.x-.003);
    b.ellipse(eye,V(.023,.029,.034),black,9,5);
    b.ellipse(eye.clone().add(V(.006*side,0,.003)),V(.021,.027,.029),bronze,8,5);
    b.ellipse(eye.clone().add(V(.017*side,0,.009)),V(.014,.021,.019),black,7,5);
    b.ellipse(eye.clone().add(V(.031*side,.009,.013)),V(.004,.006,.006),silver,5,3);
  }
  return b.geometry();
}
// Ballistic spray at the actual breach and re-entry points of each
// leap. The phase is sampled analytically, including after a map jump.
function splash(parent,count,low){
  const rand=seed(7251),drops=[];
  for(let i=0;i<count*2;i++)for(let k=0;k<(low?12:23);k++){
    const a=k*2.399,r=rand(.061,.377);
    drops.push(i,r*cos(a),r*sin(a),rand(.427,1.157));
  }
  const points=Array.from({length:count*2},()=>new T.Vector4());
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(drops.length/4*3,3));
  geo.setAttribute('drop',new T.Float32BufferAttribute(drops,4));
  const material=new T.ShaderMaterial({
    uniforms:{impact:{value:points}},
    transparent:true,depthWrite:false,
    vertexShader:`uniform vec4 impact[${count*2}];attribute vec4 drop;varying float opacity;
      void main(){
        vec4 hit=impact[int(drop.x)];
        float u=clamp(hit.w/drop.w,0.,1.);
        vec3 p=hit.xyz+vec3(drop.y*(.19+u),1.367*u*(1.-u)*drop.w*drop.w,drop.z*(.19+u)-.219*u);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(25.*drop.w/max(.1,-v.z),1.,10.);
        opacity=.876*(1.-u);
      }`,
    fragmentShader:`varying float opacity;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.779,.934,.963,(1.-smoothstep(.183,.5,r))*opacity);
        #include <colorspace_fragment>
      }`
  });
  const mist=new T.Points(geo,material);
  mist.name='Trout spray';mist.frustumCulled=false;parent.add(mist);
  return {points,mist};
}
function migration(parent,{low,riverArt={}},state){
  const n=low?5:9;
  const {points,mist}=splash(parent,n,low);
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,
    map:riverArt.trout||null,roughness:.301,metalness:.137});
  material.onBeforeCompile=shader=>{
    shader.uniforms.current=state.clock;
    shader.vertexShader='attribute float growth;uniform float current;varying float part;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
        float a=position.z;
        float bend=smoothstep(-.471,.913,-a);
        float pulse=current*13.417+.261*instanceMatrix[3].z+.589*instanceMatrix[3].x;
        float wave=.236*bend*bend*sin(pulse+4.47*a);
        transformed.x+=wave;
        transformed.z+=.164*bend*abs(wave);
        part=growth;
      `);
    shader.fragmentShader='varying float part;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec3 scales=texture2D(map,vMapUv).rgb;
        float rays=.5+.5*cos(81.681*vMapUv.x+.796*vMapUv.y);
        float detail=1.-smoothstep(.019,.097,fwidth(vMapUv.x));
        if(part>.51&&part<1.51)diffuseColor.rgb*=scales;
        if(part>1.51)diffuseColor.rgb*=1.+detail*(.57*rays-.291);
      #endif
    `).replace('#include <opaque_fragment>',`
      float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
      outgoingLight+=rim*vec3(.137,.217,.251);
      #include <opaque_fragment>`);
  };
  const swimmers=new T.InstancedMesh(trout(low),material,n);
  swimmers.name='Rainbow trout';swimmers.frustumCulled=false;parent.add(swimmers);
  const pose=new T.Matrix4(),angles=new T.Euler(),turn=new T.Quaternion(),scale=V(),p=V(),dir=V();
  // Surveyed open lanes through the actual rapid. The second group
  // enters half a cycle behind the first, so two fish can share a run.
  const lanes=[
    [-13.225,14.053,.149,2.024,.487,.141],
    [-11.127,17.613,-.477,1.427,.438,.367],
    [-14.161,21.435,-.619,2.074,.473,.764],
    [-12.533,14.967,.027,1.025,.516,.942],
    [-12.431,19.62,-.431,1.191,.533,.593]
  ];
  function jump(i,t,show){
    const [x,z,dx,dz,rate,start]=lanes[i%5];
    const phase=t*rate+start+(i>4?.5:0);
    const u=2*(phase-Math.floor(phase))-1;
    const height=1.071+show*(1.617+.636*sin(i*3.841+.431));
    const breach=Math.sqrt(1-.917/height);
    for(let j=0;j<2;j++){
      const q=j===0?-breach:breach,center=z-q*dz;
      const elapsed=(u-q)*.5;
      points[2*i+j].set(x-q*dx,waterline(center)+.039,center,
        (elapsed-Math.floor(elapsed))/(rate*.516));
    }
    const center=z-u*dz;
    p.set(x-u*dx,waterline(center)-.917+height*(1-u*u),center);
    dir.set(-dx,-2*u*height,-dz).normalize();
    turn.setFromEuler(angles.set(-Math.asin(dir.y),Math.atan2(dir.x,dir.z),.113*cos(i+t),'YXZ'));
  }
  return function tick(t,eye){
    if((eye.x+12)**2+(eye.z-15)**2>21**2){
      swimmers.visible=mist.visible=false;
      return;
    }
    mist.visible=true;
    let count=0;
    for(let i=0;i<n;i++){
      jump(i,t,state.pulses[2].value);
      if(p.y<waterline(p.z)-.731)continue;
      pose.compose(p,turn,scale.setScalar(.751+.117*sin(2.41*i)));
      swimmers.setMatrixAt(count++,pose);
    }
    swimmers.count=count;swimmers.visible=count>0;swimmers.instanceMatrix.needsUpdate=true;
  };
}
export function crossings(parent,art,state){
  const paths=spans.map((q,i)=>bridge(parent,q,i,art));
  const shoal=migration(parent,art,state);
  return function tick(t,eye){
    for(const refresh of paths)refresh(eye);
    shoal(t,eye);
  };
}
