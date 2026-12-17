// Foxglove Hollow. One continuous split oak, fibrous roots, moss, fruiting
// fungi and leaf litter. The floor around all twelve paws stays free.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,s,abs,sin,cos,lerp,seed} from './wildrose-plan.js?v=falls11';
import {spline,branch,Joinery,colour} from './wildreal-surfaces.js?v=falls48';
import {cuticle,blade,frond,flower,tuft} from './wildreal-botany.js?v=falls48';

const sepia=C(0x6d472f),cream=C(0xffefd3),silk=C(0xf8d7b0);
const caramel=C(0xae5925),bark=C(0x7e4523),moss=C(0x3b572c),jade=C(0x8d9e38);
function log(b,art,rand){
  const n=art.low?71:117,k=art.low?21:34;
  const profile=(u,v,inner)=>{
    const a=(u*1.059-.0295)*PI;
    const pleats=.023*sin(17*a+.43*v)+.013*cos(31*a-2.47*v)+.009*sin(53*a+.63*v);
    const growth=.067*cos(7*a+1.94*v)+.047*sin(4*a-3.14*v)+.041*cos(9*a+4.26*v);
    const flute=1+.087*sin(4.73*v);
    const radius=inner?.781+.013*sin(10*a)+.02*pleats-.174*v:flute+pleats+growth;
    const front=.187*sin(a*5)+.061*cos(a*13)+.047*sin(a*31)+.041*cos(a*43);
    const knot=.071*sin(a*4.13+4*v);
    const z=1.176-4.8*v+front*(1-.481*v)+(inner?-.081:0);
    return V(2.774*radius*cos(a)+knot,.13+2.923*radius*sin(a),z);
  };
  const surface=(u,v)=>profile(u,v,false);
  // Separate inside and outside curvature from the end grain so the
  // lighting doesn't smooth over the jagged lip of the hollow.
  b.bark.sheet(n,k,(u,v)=>{
    const p=surface(u,v);
    const shade=.33+.671*s(p.y,-.13,1.394);
    const colour=0xfff4e0;
    const hue=C(colour).lerp(C(0x8d9b43),.41*s(p.y,1.72,3.21)*s(cos(v*14-u*21),-.593,.81));
    return [p,hue.multiplyScalar(shade),0,u*7,v*2.29];
  });
  b.bark.sheet(n,15,(u,v)=>{
    const p=profile(u,v,true);
    const bounce=.131+.483*s(1-v,.197,1);
    const c=colour(0xffca9f,bounce*(.57+.41*s(p.y,-.161,1.16)));
    return [p,c,0,u*6.13,2.181*v];
  },false,true);
  {
    const end=0;
    b.end.sheet(n,8,(u,v)=>{
      const outer=surface(u,end),inner=profile(u,end,true);
      const p=inner.lerp(outer,v);
      p.z+=.037*sin(v*PI)+.013*cos(u*TAU*53)*sin(v*PI);
      const split=.764+.081*sin(u*371)+.137*cos(v*41.31+u*17);
      const hue=colour(0xffe3b7,(.614+.321*s(v,0,.427))*split);
      hue.multiplyScalar(.373+.627*s(p.y,.019,.571));
      hue.lerp(C(0x563820),s(v,.776,.946)*.431);
      return [p,hue,0,.51+p.x*.139,.492+p.y*.132];
    });
  }
  // Recessed stump and inner grain behind the family.
  b.bark.sheet(n,11,(u,v)=>{
    const p=surface(u,1);
    const t=1-v**1.71;
    p.x*=t;p.y=(p.y+.26)*t-.26;
    p.z=lerp(p.z,-4.571,s(v,0,1))-.149*sin(PI*v);
    const c=colour(0xb5aa77,.531+.739*s(p.y,0,1.694));
    return [p,c,0,u*5,v*1.41];
  });
  b.bark.ellipse(V(0,.613,-2.914),V(2.15,1.96,.329),
    (u,v)=>colour(0x8d4a2b,.076+.063*sin(v*PI)),27,16);
  for(const d of [-1,1]){
    const p=[V(2.03*d,1.431,.71),V(2.66*d,1.73,.164),V(3.06*d,1.113,.34),V(3.131*d,.437,.614)];
    for(let j=0;j<5;j++){
      const theta=.929+j*.441;
      const root=spline([p[j%2],V(d*(2.57+.234*j),1.039-.137*j,-.313*j+.446),
        V(d*(2.864+.283*j),.314,1.121-.471*j),V(d*(2.531+.391*j),.074,1.417-.411*j),
        V(d*(2.617+.391*j),-.163,2.613-.316*j)]);
      const tint=(v,u,p)=>colour(0xc6b18d,.539+.789*s(p.y,.04,.511));
      branch(b.bark,root,t=>.381*(1-.921*t),{tone:tint,n:art.low?8:13,k:16,rough:.106,seed:theta,span:1.61});
      for(let j2=0;j2<3;j2++){
        const start=root(.511+.117*j2),side=j2===1?-d:d;
        const small=spline([start,start.clone().add(V(.373*side,-.097,.298)),
          start.clone().add(V(.507*side,-.134,.683)),V(start.x+.472*side,-.141,start.z+.951)]);
        branch(b.bark,small,t=>.097*(1-.903*t),{tone:tint,n:6,k:9,rough:.141,seed:rand(0,17)});
      }
    }
    const stump=spline([V(1.731*d,1.641,-1.72),V(2.19*d,2.14,-1.74),
      V(2.377*d,2.513,-1.667),V(2.43*d,2.993,-1.861)]);
    branch(b.bark,stump,t=>.441-.237*t,{n:17,k:14,span:1.617,rough:.083,seed:d,cap:b.end});
  }
  return surface;
}

// A fluted cap and volva, the skirt hanging below the gills and small
// separated flecks following the dome of the cap.
export function amanita(b,p,h,theta,level){
  const dx=cos(theta),dz=sin(theta),r=h*(.493+.171*cos(theta*5));
  const base=(v,x=0,z=0)=>p.clone().add(V(x+.151*h*dx*v*v,h*v,z+.153*h*dz*v));
  const tint=caramel.clone().lerp(C(0xac1609),.631+.31*sin(8.461*theta));
  const stem=t=>base(1.03*t-.093);
  b.tube(stem,t=>h*(.086+.061*t**4+.126*(1-t)**6),sepia,silk,level?11:7,8);
  const point=(u,v)=>{
    const a=u*TAU,c=cos(a),s=sin(a);
    const ripple=.041*cos(a*7)+.039*sin(a*3+theta)+.019*sin(13*a-theta);
    const d=r*(1+ripple)*cos(v*PI*.5);
    const y=.907+(.437+.166*sin(6*theta))*sin(v*PI*.5)+.053*d/h*(c+sin(5*a));
    return base(y,d*c,d*s);
  };
  b.sheet(level?27:17,level?12:7,(u,v)=>{
    const c=tint.clone().lerp(C(0xc85419),1-s(v,.141,.551));
    c.lerp(silk,1-s(v,0,.107)).multiplyScalar(.819+.271*s(v,.13,.463)+.111*cos(u*TAU*7));
    return [point(u,v),c,0,6+u,v];
  },true);
  b.sheet(level?40:16,3,(u,v)=>{
    const q=base(.974).lerp(point(u,0),v);
    q.y-=.051*h*sin(v*PI)*(1+.411*cos(20*u*TAU));
    return [q,sepia.clone().lerp(cream,.584*v+.113*cos(TAU*20*u)),0,2+u,v];
  },true);
  b.sheet(level?12:8,4,(u,v)=>{
    const r=(.091+.134*v)*h*(1+.141*sin(TAU*5*u));
    return [base(.763-.143*v+.017*sin(u*TAU*4),cos(u*TAU)*r,sin(u*TAU)*r),silk,0,2.61,u];
  },true);
  for(let i=0;i<(level?34:13);i++){
    const v=.147+.761*(1-Math.sqrt((i+.47)/(level?34:13)));
    const q=point((i*.618)%1,v);
    const w=h*(.034+.017*sin(3.81*i+theta));
    b.ellipse(q,V(w,w*.53,w*1.37),cream,level?5:4,3);
  }
}

function shelves(b,p,size,theta){
  const cap=(u,v)=>{
    const a=theta+(u-.5)*PI*1.14,w=size*(.983+.113*cos(u*TAU*6)+.043*sin(u*TAU*9));
    const d=w*v;
    return p.clone().add(V(d*cos(a),-.117*d+.081*w*sin(v*PI)+.051*d*sin(11*u),d*sin(a)));
  };
  b.sheet(17,11,(u,v)=>{
    const tint=sepia.clone().lerp(caramel,.53+.44*cos(12*PI*v+1.063));
    tint.lerp(cream,s(v,.846,.987));
    return [cap(u,v),tint,0,2+u,v];
  });
  b.sheet(17,3,(u,v)=>{
    const q=cap(u,v);
    q.y-=.159*size*(1-v**4);
    return [q,bark.clone().lerp(cream,v)];
  },false,true);
}

function foxfire(group,b,low,rand){
  const glow=new Bed();
  for(let i=0;i<(low?29:51);i++){
    const theta=2.399*i;
    const scale=rand(.121,.296);
    const x=(i%2?-1:1)*rand(.693,1.61),z=rand(-2.26,-1.416);
    const base=V(x,.01,z);
    const vein=t=>base.clone().add(V(.27*scale*cos(3.781*t+theta),t*scale+.071*sin(PI*t),.083*sin(theta+t)));
    b.tube(vein,.012,sepia,caramel,4,5);
    const p=vein(1);
    glow.sheet(9,4,(u,v)=>{
      const w=scale*(.021+.316*cos(PI*v*.5))*(1+.117*sin(4*u*TAU));
      const o=p.clone().add(V(w*cos(TAU*u),.081*v,w*sin(TAU*u)));
      return [o,colour(0xffc453,.374+.493*v)];
    },true);
  }
  const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,emissive:0xaf520f,roughness:.417});
  glow.build(group,'Foxfire',m);
}

function weather(art,meshes){
  const end=meshes.find(o=>o.name.endsWith('cut ends'));
  if(!end||!art.riverArt)return;
  const m=end.material;
  m.onBeforeCompile=q=>{
    q.uniforms.split={value:art.riverArt.oak};
    q.uniforms.windfall={value:art.riverArt.timber};
    q.fragmentShader='uniform sampler2D split,windfall;\n'+q.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=vMapUv-vec2(.51,.492);
      float r=length(p);
      vec2 radial=vec2(atan(p.y,p.x)*2.63,r*6.51);
      vec3 fissures=texture2D(split,radial).rgb;
      vec3 fine=texture2D(windfall,radial*1.743).rgb;
      float outside=smoothstep(.282,.396,r+fissures.r*.113);
      diffuseColor.rgb*=.631+fine*1.364;
      vec3 moss=vec3(.451,.571,.181);
      vec3 bark=mix(fissures*.76,fissures*moss,smoothstep(.117,.41,fine.r));
      diffuseColor.rgb=mix(diffuseColor.rgb,bark,outside*.817);
    `);
  };
}
function scales(art){
  const maps=art.riverArt||{};
  const m=new T.MeshStandardMaterial({map:maps.oak,roughness:.564,vertexColors:true,side:T.DoubleSide});
  m.onBeforeCompile=q=>{
    q.uniforms.pollen={value:maps.veins};
    q.fragmentShader='uniform sampler2D pollen;\n'+q.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec2 p=vMapUv;
        vec3 grain=texture2D(map,p*vec2(.871,.661)).rgb;
        vec3 dots=texture2D(pollen,p*vec2(2.,.631)).rgb;
        float cap=step(5.71,p.x);
        float fluting=.4+.3*sin(497.*p.x)+.3*sin(982.*p.x+17.*p.y);
        float stripe=mix(.341,.067,cap);
        diffuseColor.rgb*=vec3(.79+.231*dots.g)+grain*vec3(.73,.67,.51);
        diffuseColor.rgb*=1.+stripe*(fluting-.417);
        float spores=smoothstep(.231,.463,grain.r)*dots.b;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.51,.31),cap*spores*.61);
      #endif
    `);
  };
  return m;
}

export function oak(group,art,state){
  const {low}=art,rand=seed(31481);
  const b=new Joinery(art),rose=new Bed(),forest=new Bed(),fungi=new Bed();
  const surface=log(b,art,rand);
  const shade=(p,r,light)=>{
    const at=p.clone().applyQuaternion(group.quaternion).add(group.position);
    art.press(at.x,at.z,r,light);
  };
  shade(V(0,0,-.911),4.64,.16);
  for(const d of [-1,1])shade(V(2.79*d,0,.29),2.64,.224);
  // Crackling moss hugs the broken edge and dwindles across the back.
  for(let i=0;i<(low?139:241);i++){
    const u=rand(.041,.955),v=i%3===0?rand(.164,.896):rand(.013,.093);
    const q=surface(u,v);
    q.y-=.034;
    const h=rand(.131,.341);
    tuft(forest,q,rand(0,PI),h,i);
    if(i%2===1)frond(forest,q,1.551,h*1.51,h*.614,i,0,.037);
    if(i%5===0)tuft(forest,q,rand(0,PI),h*1.211,i+1);
  }
  for(let i=0;i<(low?11:24);i++){
    const x=rand(-2.37,2.37),p=V(x,-.037,-4.121+rand(-.317,.291));
    for(let j=0;j<6;j++)frond(forest,p,2.399*j,.611,.549,j,0,.211);
    shade(p,.861,.361);
  }
  for(let j=0;j<(low?16:23);j++){
    const a=(j+.5)/(low?16:23),p=surface(a,rand(.031,.197));
    const dir=j%2?1:-1;
    if(j%4===1){
      const p0=surface(a,.013),theta=1.638+.244*sin(j);
      for(let i=0;i<4;i++)shelves(fungi,p0.clone().add(V(.071*sin(i*1.73),-.071*i,.041*i)),.229+.063*sin(j+i),theta);
    }
    for(let i=0;i<(low?6:11);i++){
      const q=surface(a,rand(.011,.481));
      q.y-=.027;
      tuft(forest,q,2.39*i,rand(.117,.219),j+i);
    }
    const vine=spline([p,surface(a,.014),surface(a,.006).add(V(.071*dir,-.121,.171)),
      surface(a,.003).add(V(-.107*dir,-.411,.261)),surface(a,.001).add(V(.133*dir,-.693,.331))]);
    rose.tube(vine,t=>.023-.017*t,moss,jade,5,9,.117);
    for(let k=0;k<11;k++)blade(rose,vine(k*.091),k*2.399,.119,-.119,.057,low?0:1,.047,.33);
    if(j%2===1){
      flower(rose,vine(.641).add(V(.021,.019,.021)),.109,V(.237,.391,.81),
        {pale:j%3===1,level:low?0:1,seed:j,w:.071});
    }
    if(j%4===2){
      for(let i=0;i<6;i++)frond(forest,p,2.39*i,.476,.216+.139*cos(4.71*i),i,1,.11);
    }
  }
  // Broad sprays frame the entrance. The straight trot and return are
  // through an open channel, including the full turning circle of a kit.
  for(const d of [-1,1]){
    for(let i=0;i<(low?11:17);i++){
      const p=V(d*rand(2.681,3.896),-.063,rand(.41,3.256));
      for(let k=0;k<(low?6:10);k++){
        frond(forest,p,k*2.399+i,rand(.381,.741),rand(.113,.733),k,low?0:1);
      }
      if(i%2){
        const stem=t=>p.clone().add(V(.059*sin(t*3.18),.544*t,.091*t));
        rose.tube(stem,.011,moss,jade,5,7,.137);
        for(let j=0;j<4;j++)blade(rose,stem(.234+j*.16),j*2.399,.173,.123,.061,low?0:1,.111);
        flower(rose,stem(1),.141,V(.177,.386,.811),{pale:i%3!==1,level:low?0:1,seed:i});
      }
    }
    for(let i=0;i<(low?6:9);i++){
      const p=V(d*(1.984+rand(.141,.683)),.011,rand(1.451,2.731));
      const h=i<3?rand(.339,.571):rand(.147,.263);
      amanita(fungi,p,h,i*3.81+d,i<3&&!low);
      shade(p,.427+h*.379,.227);
      for(let k=0;k<7;k++){
        const theta=k*2.399;
        const q=p.clone().add(V(.173*cos(theta),-.041,.161*sin(theta)));
        tuft(forest,q,theta,rand(.114,.189),k);
        if(k%2===0)frond(forest,q,theta,.227,rand(.071,.146),k,0,.031);
      }
    }
  }
  for(let i=0;i<(low?116:217);i++){
    const p=V(rand(-1.936,1.913),.009,rand(-2.391,.971));
    if(p.z>-.187&&abs(p.x)<1.717)continue;
    const tip=sepia.clone().lerp(C(0xab6623),rand(.39,.98));
    blade(rose,p,i*2.399,rand(.119,.297),rand(-.013,.023),rand(.041,.071),0,0,0,tip);
  }
  foxfire(group,fungi,low,rand);
  weather(art,b.finish(group,'Old oak den'));
  fungi.build(group,'Amanita and bracket fungi',scales(art));
  rose.build(group,'Briar roses on the den',cuticle(art,state.clock,.491));
  forest.build(group,'Fern canopy',cuticle(art,state.clock,.631,true));
  delete art.press;
}
