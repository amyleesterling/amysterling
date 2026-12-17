import * as T from 'three';
import {V,C,sin,cos,PI,TAU,min,max,abs,sqrt,seed,waterline,course,width,ground,bank,boulders} from './wildrose-plan.js?v=falls11';
import {Bed,plots} from './hollow-botany.js?v=forest45';

const spring=course(-57),aqua=C(0x87e5eb),white=C(0xe8fdff);
const falls=[
  // Lip x,z, outwards yaw, base, height, width, horizontal throw.
  [-5.88,-17.62,0,waterline(-16),4.83,3.51,1.87],
  [-8.34,-17.39,.12,waterline(-16),3.81,1.07,1.36],
  [spring,-60.43,0,waterline(-57),13.41,12.54,3.27],
  [spring+7.74,-59.32,-.27,waterline(-56),7.63,1.41,2.03],
  [spring-7.96,-59.39,.24,waterline(-56),8.81,1.621,2.36],
  [-53,-24.39,0,waterline(-21),4.37,10.89,2.76],
  [-53,-26.83,.04,waterline(-21)+4.18,4.71,8.64,2.64],
  [-53,-29.51,.041,waterline(-21)+8.81,5.86,6.19,2.93],
  [51.93,28.97,-1.71,waterline(28),5.21,3.19,2.05],
  [53.89,26.9,-1.14,waterline(28),3.87,1.16,1.89]
];
function local(f,side,up,out){
  const [x,z,a,y]=f;
  return V(x+side*cos(a)+out*sin(a),y+up,z-side*sin(a)+out*cos(a));
}
// World-space crystalline detail is continuous through the differently
// scaled source rocks. A wet film extends just above the waterline.
function riverRock(material,maps){
  const m=material.clone();
  m.onBeforeCompile=q=>{
    q.uniforms.quartz={value:maps.granite};
    const vary='varying vec3 shorePoint,shoreFace;\n';
    q.vertexShader=vary+q.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      shorePoint=(instanceMatrix*vec4(position,1.)).xyz;
      shoreFace=normalize(mat3(instanceMatrix)*normal);
    `);
    q.fragmentShader=vary+'uniform sampler2D quartz;\n'+q.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 f=shoreFace*shoreFace;
      f*=f;f/=max(.001,f.x+f.y+f.z);
      vec3 pos=shorePoint*.471;
      vec3 detail=texture2D(quartz,pos.xz).rgb*f.y+
        texture2D(quartz,pos.zy).rgb*f.x+texture2D(quartz,pos.xy).rgb*f.z;
      float z=shorePoint.z;
      float level=.156+3.37*(1.-smoothstep(-57.,-24.,z))+.84*(1.-smoothstep(-19.,3.,z))+.536*(1.-smoothstep(9.,34.,z));
      float wet=1.-smoothstep(.019,.371,shorePoint.y-level+.044*detail.r);
      float growth=smoothstep(-.41,.691,shoreFace.y+.263*(detail.g-.11));
      float stone=dot(detail,vec3(.31,.53,.16));
      vec3 natural=diffuseColor.rgb*(1.311+.641*growth);
      vec3 mixedStone=detail*mix(vec3(.611,.581,.567),vec3(.831,.943,.77),growth);
      diffuseColor.rgb=mix(natural,mixedStone,.561)*mix(1.,.619,wet)*(.41+.59*smoothstep(-.31,.11,shorePoint.y-level));
    `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor*=1.-.691*wet;
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 dp=dFdx(-vViewPosition),dq=dFdy(-vViewPosition);
      vec3 g=cross(dq,normal),h=cross(normal,dp);
      float det=dot(dp,g);
      normal=normalize(normal-.037*sign(det)*(dFdx(stone)*g+dFdy(stone)*h)/max(1.e-7,abs(det)));
    `);
  };
  return m;
}
function shingle(parent,art){
  const rand=seed(764832),low=art.low,bed=plots(parent);
  const rock=new T.IcosahedronGeometry(1,1);
  const p=rock.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const shift=1+.129*sin(8.04*x+4.91*z)*cos(6.91*y);
    p.setXYZ(i,x*shift,y*shift,z*shift);
  }
  rock.computeVertexNormals();
  const poses=[];
  for(let i=0;i<(low?117:191);i++){
    const z=rand(-45,63),a=rand(0,TAU),x=course(z)+(i%2?1:-1)*(width(z)+rand(.13,.644));
    for(let j=0;j<(low?6:9);j++){
      const r=rand(.074,.277),tx=x+rand(-.327,.361),tz=z+rand(-.651,.671);
      const tint=j%3?0xb9a692:0x938e81;
      const level=ground(tx,tz);
      poses.push([tx,level-.061,tz,[r,.567*r,r*rand(.664,1.287)],a+j*2.399,tint]);
      art.press(tx,tz,.297+r,.51);
    }
  }
  // Trace the real shoreline even where two pool equations meet.
  // The stones mask a long straight cut between successive grid samples.
  const margins=art.margins=[];
  for(const [x,z,r] of [[-5.84,-16.18,5.11],[spring,-55.61,9.443],[-53,-21,8.776],[45,28.73,10.181]]){
    const n=Math.round((low?8:12)*r);
    for(let j=0;j<n;j++){
      const a=(j+rand(-.273,.311))*TAU/n;
      const dx=cos(a),dz=sin(a);
      if(bank(x+r*dx,z+r*dz)<.517)continue;
      let left=0,right=r;
      for(let k=0;k<9;k++){
        const step=(left+right)*.5;
        if(bank(x+step*dx,z+step*dz)<.274)left=step;
        else right=step;
      }
      const tx=x+right*dx,tz=z+right*dz;
      const count=j%5===0?1:low?2:3;
      for(let k=0;k<count;k++){
        const px=tx+rand(-.217,.217),pz=tz+rand(-.191,.191);
        const w=rand(.091,.323),h=w*rand(.407,.741);
        const tint=j%2?0xcbbca1:0xa8a58f;
        poses.push([px,ground(px,pz)-.041,pz,[w,h,w*.791],a+k*1.519,tint]);
        art.press(px,pz,w*1.597,.413);
      }
      margins.push([tx+.337*dx,tz+.337*dz]);
    }
  }
  const gravel=new T.MeshStandardMaterial({color:0x877d73,roughness:.79});
  bed.add('River shingle',rock,riverRock(gravel,art.riverArt),poses,low?14:21);
  return bed.update;
}

function cliffs(parent,art,state){
  const {rocks,low}=art;
  const rand=seed(52456),batch=plots(parent),assets=[];
  rocks.scene.traverse(o=>{if(o.isMesh)assets.push(o)});
  const poses=[[],[],[]];
  function stone(x,y,z,w,h,d,a=0,tint=0xb4ceba,key=2){
    poses[key].push([x,y,z,[w,h,d],a,tint]);
  }
  for(const [x,z,w] of boulders)stone(x,ground(x,z)-.17,z,w,w*.613,w,rand(0,TAU),0xadc9a6);
  // Curved ledges carry each lip. On the north spring leave a passage
  // between the roof and the pools so walkers can see the back of the veil.
  for(const [i,f] of falls.entries()){
    const [x,z,a,y,h,w,d]=f;
    const grotto=i===2;
    const pieces=Math.max(4,Math.floor(w*1.24));
    for(let j=0;j<pieces;j++){
      const u=(j+.5)/pieces-.5,r=rand(.74,1.17),k=w/pieces;
      const sideFall=i===3||i===4;
      const point=local(f,w*u,grotto?h-2.11:h*.38,(sideFall?-.69:-1.81)+rand(-.37,.28));
      stone(point.x,point.y,point.z,k*1.43,grotto?2.06:h*.58+r,sideFall?1.05:2.021,a+rand(-.21,.21),0x96c7b4,j%3);
    }
    for(const sign of [-1,1]){
      for(let j=0;j<(grotto?6:3);j++){
        const scale=j===0?1.23:rand(.43,1.16);
        const width=grotto?2.667:min(2.24,w*.44);
        // Keep the lumpy backs of the stone columns out of the passage.
        // The real rock extends well beyond the rounded pool footprint.
        const support=grotto||i===3||i===4;
        const c=local(f,sign*(w*.49+width*.681),h*.247+.26,j*.51-(support?.17:1.44));
        const angle=rand(-.47,.47);
        stone(c.x,c.y,c.z,width*scale,h*.71*scale,support?width*.47:width*1.18,
          a+angle*(support?.26:1),0xb8c4a9);
      }
    }
    if(i===6||i===7)continue;
    for(let j=0;j<8;j++){
      const p=local(f,(j/7-.5)*w*1.096,rand(-.26,-.121),d+rand(-.381,.574));
      const size=rand(.341,.761);
      stone(p.x,p.y,p.z,size,size*.611,size*.67,rand(0,TAU),0x91b2a1);
    }
  }
  for(const k of [-1,0,1]){
    stone(spring+6.13*k,9.254,-73.61,4.872,6.914,3.517,k*.12,0x6d8a89,0);
    stone(spring+k*6.01,17.43,-65.71,6.238,4.317,4.881,k*.097,0x83a89c,1);
    stone(spring+k*5.88,15.88,-64.11,5.417,3.607,3.371,k*.17,0x819e95);
  }
  for(let i=0;i<15;i++){
    const x=spring+rand(-7.81,7.81),z=rand(-67.56,-60.47);
    stone(x,15.71,z,rand(.41,1.21),rand(1.13,2.91),rand(.51,.91),rand(0,PI),0x6b9283,0);
  }
  stone(-53,5.54,-29.81,8.16,6.64,4.82,0,0xacc9bc);
  // Source spring supporting the millrace. The final sluice board sits
  // just inside this outcrop, above the lower pond.
  stone(40.33,3.17,33.71,2.781,3.896,2.611,-.31,0x9cb49a);
  stone(42.03,2.71,32.27,1.73,3.63,2.16,.23,0xabbca3);
  stone(37.93,1.79,34.1,1.71,2.38,1.74,.42,0xacc4a7);
  // Boulders in the rapid break the surface; scattered gravel follows
  // the river at every bend.
  for(let i=0;i<168;i++){
    const z=rand(-47,66),x=course(z)+(i%2?1:-1)*rand(2.37,4.06);
    const w=rand(.327,.963);
    stone(x,waterline(z)-.104,z,w,.78*w,w*.83,rand(0,TAU),0xa6c9bd);
  }
  for(let i=0;i<16;i++){
    const z=rand(10.51,21.71),x=course(z)+rand(-2.17,2.17),w=rand(.23,.821);
    stone(x,waterline(z)-.109,z,w,w*.621,w*.66,rand(0,TAU),0x9cbdbb);
  }
  for(let i=0;i<3;i++){
    const src=assets[i]||assets[0],geo=src.geometry.clone();
    geo.computeBoundingBox();const size=geo.boundingBox.getSize(V());
    geo.center();geo.scale(2/size.x,2/size.y,2/size.z);
    batch.add(['Spring cliffs','Grotto vault','Mossy steps'][i],geo,riverRock(src.material,art.riverArt),poses[i],low?29:44);
  }
  state.wakes?.(poses);
  return batch.update;
}

function cascade(group,f,index,art,state){
  const [x,z,a,y,h,w,d]=f,shape=new Bed(),low=art.low;
  const rand=seed(741249+index);
  const veil=index===2;
  // Flight time parameterisation. Accelerating water breaks up into
  // cords. Neighbouring streams land at slightly different depths.
  for(const sign of [-1,1]){
    const slices=Math.ceil((low?1.81:3.973)*w)+9;
    shape.sheet(slices,low?16:27,(u,v)=>{
      const q=u*sign,px=w*q*.5;
      const edge=.013*sin(4.63*px+.38)+.019*cos(px*7.03+.4);
      const side=px*(.986+.099*v*v)+w*v*v*edge;
      const drift=sin(px*3.171+.418)*v*.134+cos(px*10.31)*.064+.084*sin(px*17.21);
      const head=h*(1-v*v*1.027)-.041*abs(q);
      const lurch=.231*v*v*sin(px*11.39)+v*.084*sin(px*13.143);
      const point=local(f,side,head,-.293+(d+.371)*v+drift+lurch);
      return [point,white,sign,q,v];
    },false,sign<0);
  }
  // Slender secondary cascades break free of the lip in front of the
  // main body. Render them together with it, once per waterfall.
  const nStreams=Math.round(w*(low?1.07:2.13));
  for(let i=0;i<nStreams;i++){
    const q=(i+.61)/nStreams*1.94-.973;
    const tissue=rand(.043,.269),reach=rand(.216,.651);
    const end=rand(.86,1.14);
    shape.sheet(3,low?8:16,(u,v)=>{
      const side=q*(.484+.083*v*v)*w+tissue*(u-.5)+.077*v*cos(i*5.71+v*6.34);
      const head=h*(1.-v*v*end);
      const out=-.194+(d+.363)*v+reach*v+.093*sin(PI*v);
      return [local(f,side,head,out),white,q<0?-2-u:2+u,q+.017*u,v];
    });
  }
  const material=new T.ShaderMaterial({
    uniforms:{
      clock:state.clock,night:state.night,open:veil?state.pulses[1]:{value:0},
      span:{value:w},lengthFall:{value:h},froth:{value:art.riverArt.current}
    },side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 st;attribute float growth;varying float spray;varying float fringeUV;
      uniform float clock,span,open;
      void main(){
        vec3 p=position;
        st=uv;
        spray=step(1.5,abs(growth));fringeUV=abs(growth)-2.;
        float fray=sin(31.*uv.x+2.3*clock+3.*uv.y)+.51*sin(13.*uv.x-2.17*clock+uv.y*9.);
        p.z+=.053*fray*uv.y;
        p.x+=sign(growth)*open*(1.-abs(uv.x))*.367*span*(.74+.23*sin(uv.y*3.14159));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec2 st;varying float spray;varying float fringeUV;
      uniform float clock,span,night,open,lengthFall;
      uniform sampler2D froth;
      void main(){
        float u=st.x,v=st.y;
        float across=u*span*.5;
        float t=v*sqrt(lengthFall*.204)-clock;
        vec3 broad=texture2D(froth,vec2(.133*across,.076*t)).rgb;
        float curl=across+.041*v*broad.r+.024*v*broad.g;
        vec3 threads=texture2D(froth,vec2(1.283*curl,.392*t)).rgb;
        vec3 beads=texture2D(froth,vec2(.616*curl,1.43*t)).rgb;
        float mist=clamp(.41*broad.b+.39*threads.b+.2*beads.b,0.,1.);
        float depth=smoothstep(.096,.673,mist);
        float crest=1.-smoothstep(.01,.341,v+.11*threads.b);
        float impact=smoothstep(.691,.983,v+.17*beads.b-.063);
        float edge=1.-abs(u)-.061*threads.g+.041*broad.g;
        float fringe=smoothstep(.0,.133,edge);
        fringe*=mix(1.,smoothstep(.0,.047,abs(u)+.017*threads.b),open);
        float coverage=smoothstep(.213,.734,mist+.251*v);
        float strands=smoothstep(.197,.894,threads.b+.104*beads.b);
        float frothiness=.086*crest+.196*impact+.177*depth+.341*strands+.167*beads.b+.091*v;
        float needles=.113+.761*strands+.197*impact;
        float alpha=(.073+.417*coverage+.321*depth+.137*impact)*fringe;
        float edgeMask=1.-smoothstep(.041,.931,abs(fringeUV*2.-1.));
        alpha*=mix(1.,edgeMask,spray);
        alpha*=1.-smoothstep(.939,1.043,v+.054*beads.r);
        alpha*=mix(.674+.244*needles,needles*max(0.,1.-v*v)*.417,spray);
        vec3 color=mix(vec3(.021,.197,.257),vec3(.787,.931,.983),clamp(frothiness,0.,1.));
        color+=vec3(.089,.107,.134)*(threads.r-.41)+vec3(.113,.131,.147)*beads.b*impact;
        color*=mix(vec3(1.),vec3(.394,.571,.743),night);
        gl_FragColor=vec4(color,clamp(alpha,0.,.984));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const sheet=shape.build(group,veil?'Parting veil':'Cascade '+index,material);
  sheet.renderOrder=2;
  // Independent spray follows little ballistic arcs at the impact line.
  const n=low?Math.ceil(15*w):Math.ceil(28*w);
  const dots=[],anim=[];
  for(let j=0;j<n;j++){
    const p=local(f,w*rand(-.576,.576),0,d+rand(-.13,.61));
    dots.push(...p.toArray());anim.push(rand(),rand(.53,1.341),rand(-.391,.53),rand(.013,.082));
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(dots,3));
  g.setAttribute('flight',new T.Float32BufferAttribute(anim,4));
  const spray=new T.ShaderMaterial({
    uniforms:{clock:state.clock,night:state.night},transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 flight;uniform float clock;varying float fade;
      void main(){
        float u=fract(flight.x+clock*flight.y);
        vec3 p=position+vec3(u*flight.z,3.14*u*(1.-u)*flight.y,u*.91);
        vec4 v=modelViewMatrix*vec4(p,1.);
        fade=.59*sin(u*3.14159);
        gl_Position=projectionMatrix*v;gl_PointSize=clamp(463.*flight.w/max(.35,-v.z),1.,21.);
      }`,
    fragmentShader:`varying float fade;uniform float night;
      void main(){
        float a=(1.-smoothstep(.21,.51,length(gl_PointCoord-.5)))*fade;
        gl_FragColor=vec4(vec3(.83,.94,1.)*(1.-.44*night),a);
        #include <colorspace_fragment>
      }`
  });
  const drops=new T.Points(g,spray);drops.renderOrder=3;drops.name='Spring spray';group.add(drops);
}
function mist(parent,state,art){
  const {low}=art;
  const fields=new Bed();
  for(const [i,f] of falls.entries()){
    const [x,z,a,y,h,w,d]=f;
    fields.sheet(low?17:31,10,(u,v)=>{
      const p=local(f,w*1.43*(u-.5),-.031+.601*sin(v*PI)*(.731+.311*cos(23*u)+.141*sin(37*u+v*4)),d+.16+(v-.47)*3.24);
      return [p,white,i];
    });
  }
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{clock:state.clock,night:state.night,haze:{value:art.riverArt.current}},
    vertexShader:`attribute float growth;varying vec2 st;varying vec3 point;uniform float clock;
      void main(){
        st=uv;
        point=position;
        point.y+=.13*sin(clock*2.+3.*position.x+position.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
      }`,
    fragmentShader:`varying vec2 st;varying vec3 point;uniform float clock,night;uniform sampler2D haze;
      void main(){
        float b=sin(point.x*3.+4.64*st.y-clock*1.74)+sin(point.z*3.-st.y*15.+clock*2.1);
        float fringe=length((st-.5)*vec2(1.,.81));
        float steam=texture2D(haze,vec2(.311*point.x,.361*point.z)-vec2(.171,.113)*clock).b;
        float a=(1.-smoothstep(.071,.496,fringe+.117*steam))*(.167+.083*b+.247*steam);
        gl_FragColor=vec4(vec3(.751,.941,1.)*(1.-night*.46),a);
        #include <colorspace_fragment>
      }`
  });
  mat.forceSinglePass=true;
  const m=fields.build(parent,'Foam at the falls',mat);m.renderOrder=4;
}
function rainbow(parent){
  const b=new Bed();
  const hues=[0xf96664,0xffac49,0xfff46c,0x5efaab,0x5ccdfc,0x8a8af4,0xcd8dff].map(C);
  b.sheet(68,6,(u,v)=>{
    const a=PI*u,r=9.36-1.41*v;
    return [V(cos(a)*r,sin(a)*r,0),hues[Math.round(v*6)]];
  });
  const m=b.build(parent,'Sunbow',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
    transparent:true,depthWrite:false,opacity:.53}));
  m.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 spectrum;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nspectrum=uv;');
    shader.fragmentShader='varying vec2 spectrum;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        float edge=smoothstep(.0,.16,min(spectrum.y,1.-spectrum.y));
        diffuseColor.a*=edge*smoothstep(.0,.144,min(spectrum.x,1.-spectrum.x));
        #include <opaque_fragment>`);
  };
  m.position.set(-53,waterline(-21),-19.171);m.rotation.y=.241;m.renderOrder=5;
  return m;
}
export function cascades(parent,art,state){
  const walls=cliffs(parent,art,state),scree=shingle(parent,art),arcs=rainbow(parent);
  const groups=falls.map((f,i)=>{
    const group=new T.Group();group.name='Waterfall '+i;parent.add(group);
    cascade(group,f,i,art,state);
    return {group,point:local(f,0,0,1.31)};
  });
  mist(parent,state,art);
  return function tick(t,eye,camera){
    walls(eye,camera);scree(eye,camera);
    for(const {group,point} of groups)group.visible=point.distanceToSquared(eye)<(art.low?31:51)**2;
    const strength=state.pulses[3].value;
    arcs.material.opacity=.68*strength*(.889+.111*sin(t*1.74));
    arcs.visible=strength>.003;
    arcs.scale.y=.66+.34*strength;
  };
}
