import * as T from 'three';
import {cherryBark} from './sakura.js?v=rooted57';
import {V,TAU,group,add,texture,halo} from '../cretaceous/field.js';

export const routeLength=222, altitude=34;
const {sin,cos,PI,abs}=Math,{smoothstep:s}=T.MathUtils;
export const elevation=d=>s(d,7,81)*43-9*s(d,159,207);

export async function sculpt(loader,name,folder='assets/'){
  const {scene}=await loader.loadAsync(folder+name+'.glb');
  const mesh=scene.getObjectByProperty('isMesh',true);
  mesh.geometry.computeBoundingBox();
  const bounds=mesh.geometry.boundingBox,mid=bounds.getCenter(V()),height=bounds.max.y-bounds.min.y;
  mesh.geometry.translate(-mid.x,-bounds.min.y,-mid.z);mesh.geometry.scale(1/height,1/height,1/height);
  mesh.removeFromParent();
  return mesh;
}
export async function colors(textures,name){
  const tex=await textures.loadAsync('assets/'+name+'.webp');
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}
export async function loadScenery(loader,textures){
  const [sky,back,day,reverse,grass,tree,clouds,nimbus]=await Promise.all([
    ...['sky','sky-back','highvale','kingdom','turf'].map(k=>colors(textures,k)),
    cherryBark(textures),colors(textures,'billows'),colors(textures,'nimbus').catch(()=>null)
  ]);
  return {sky,back,day,reverse,grass,tree,clouds,nimbus};
}

function vault(root,assets){
  const uniforms={
    daylight:{value:assets.day},west:{value:assets.reverse},cloudsea:{value:assets.back},east:{value:assets.sky},
    nadir:{value:assets.nimbus||assets.back},dusk:{value:0},lift:{value:0},time:{value:0}
  };
  const material=water=>new T.ShaderMaterial({
    side:water?T.FrontSide:T.BackSide,uniforms,depthWrite:water,
    defines:water?{RIVER:1}:{},
    vertexShader:`varying vec3 point;
    void main(){vec4 p=modelMatrix*vec4(position,1.);point=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 point;
    uniform sampler2D daylight,west,cloudsea,east,nadir;
    uniform float lift,time,dusk;
    float wrapAngle(float x){return atan(sin(x),cos(x));}
    vec2 bend=vec2(0.);
    vec3 reflection(sampler2D image,vec2 uv){
      #ifdef RIVER
        // Pick the mip from the unbroken panorama. Movement of a crest
        // mustn't switch texture levels across the reflection every frame.
        return textureGrad(image,uv+bend,dFdx(uv),dFdy(uv)).rgb;
      #else
        return texture2D(image,uv).rgb;
      #endif
    }
    vec3 horizon(sampler2D front,sampler2D back,float a,float v,float r){
      float opposite=wrapAngle(a+3.14159265),u=.5+.269*a+.038*sin(a*2.);
      vec3 c=reflection(front,vec2(u,clamp(v,.008,.99)));
      vec3 d=reflection(back,vec2(.5+.269*opposite,clamp(v+r,.008,.99)));
      return mix(c,d,smoothstep(1.38,1.75,abs(a)));
    }
    void main(){
      vec3 d=normalize(point-cameraPosition);
      float phi=asin(clamp(d.y,-1.,1.)),angle=atan(d.x,-d.z);
      #ifdef RIVER
        // These waves stay anchored to the world even when the sheet
        // follows the carriage. Integrate their unwrapped phases over a
        // pixel before shading, including for the two oblique window views.
        vec2 p=point.xz;
        vec3 phase=vec3(dot(p,vec2(.42,2.36))+.36*sin(.84*p.x),
                        dot(p,vec2(-1.54,3.72))+.5*sin(.67*p.y),
                        dot(p,vec2(.65,.97)))+vec3(.91,-1.12,.48)*time;
        vec3 dx=dFdx(phase),dy=dFdy(phase);
        vec3 waves=sin(phase)*exp2(-.33*(dx*dx+dy*dy));
        float lake=(1.-smoothstep(.17,.8,lift))*(1.-smoothstep(84.,188.,length(p-cameraPosition.xz)));
        float ripple=dot(waves,vec3(.67,.49,.57));
        float shore=smoothstep(.029,.16,-d.y);
        bend=vec2(.0014*(waves.x-waves.y),.0053*ripple)*lake*shore;
      #endif
      float v=.347+phi*1.14+.08*lift;
      vec3 day=horizon(daylight,west,wrapAngle(angle+1.02),v,.012);
      day=mix(day,vec3(.15,.51,.99),smoothstep(.82,1.,v));
      float h=.45+phi*1.04;
      vec3 sky=horizon(cloudsea,east,wrapAngle(angle+.37),h,-.018);
      sky=mix(sky,vec3(.079,.33,.87),smoothstep(.79,1.,h));
      // Continue the two horizontal panoramas through the lower pole
      // with a top-down view. At the nadir there's no longitude seam.
      if(d.y<-.146){
        // Stereographic projection keeps the clouds round near the
        // horizon and evenly detailed as the eye passes the pole.
        vec3 below=texture2D(nadir,vec2(.5)+d.xz*vec2(.498,-.498)/(1.-d.y)).rgb;
        sky=mix(sky,below,smoothstep(.146,.39,-d.y));
      }
      // Below the painting, continue the water in both passes. A single
      // clamped row of texels here used to trail down the whole lake.
      float deep=1.-smoothstep(.017,.15,v);
      day=mix(day,vec3(.039,.385,.494),deep);
      vec3 col=mix(day,sky,lift);
      if(dusk>.001){
        float glow=exp(-4.68*abs(phi-.046));
        vec3 lavender=mix(vec3(.015,.014,.082),vec3(.601,.223,.313),glow);
        lavender+=sky*vec3(.37,.24,.36)*(.24+.86*glow);
        vec2 planet=vec2(300.*angle,347.*phi);
        vec2 id=floor(planet),loc=fract(planet)-.5;
        vec3 seed=fract(id.xyx*vec3(.1377,.1137,.1573));
        seed+=dot(seed,seed.yzx+31.17);
        float luma=fract((seed.x+seed.y)*seed.z);
        float star=max(0.,1.-length(loc)*2.32)*smoothstep(.972,.992,luma);
        lavender+=star*vec3(1.,.79,.93)*smoothstep(0.,.38,phi)*(.67+.33*sin(time+64.*luma));
        col=mix(col,lavender,dusk);
      }
      #ifdef RIVER
        // Meet the distant shore without a hard edge at the far clip.
        col=mix(col,vec3(.026,.38,.515),lake*smoothstep(.014,.36,-d.y)*.63);
        col+=deep*lake*vec3(.005,.037,.028)*(waves.z+.42*ripple);
        float gleam=smoothstep(.73,1.,waves.y)*smoothstep(.51,1.23,waves.x+.39*waves.z);
        col+=vec3(1.,.93,.77)*gleam*.088*lake*shore;
      #endif
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  });
  const sky=add(root,new T.SphereGeometry(314,48,26),material(false),false,false);
  sky.renderOrder=-9;
  const water=add(root,new T.PlaneGeometry(514,514),material(true),false,false);
  water.rotation.x=-PI/2;water.position.y=-.29;
  return (time,eye,distance,twilight)=>{
    uniforms.dusk.value=twilight;
    sky.position.copy(eye);water.position.x=eye.x;water.position.z=eye.z;
    uniforms.lift.value=s(distance,19,56);uniforms.time.value=time;
    water.visible=distance<46;
  };
}

// All these clouds share a single atlas and draw. Sort just the cloud
// centres, not individual fragments, and keep real distances in both eyes.
function banks(root,map,low){
  const clouds=[];
  let seed=20475;
  const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
  function bank(x,y,z,width){
    // The final cloud bank parts around the island and stays below the pier.
    const shore=s(-z,164,204);
    if(abs(x)<width*.59+14)y-=shore*(.35*width+11);
    // Let the banks gather around the castle footings without drifting
    // through their rooms. The diagonal spans cover a forward approach
    // and the views through each side window, including the last pier.
    const edge=abs(x);
    if(edge>4){
      const shelf=(cx,cy,cz)=>{
        const f=Math.min(1,edge/cx);
        const depth=abs(z-cz-21*(1-f));
        const inside=(1-s(edge,cx,cx+.42*width))*(1-s(depth,13+10*(1-f),28+11*(1-f)));
        const floor=cy+(1-f)*2.1-.228*width;
        y-=inside*Math.max(0,y-floor);
      };
      if(x<0){shelf(26,37,-87);shelf(29,35,-165);shelf(49.5,29.7,-225.7)}
      else{shelf(36,40,-125);shelf(50.2,29.6,-225.35)}
    }
    clouds.push({x,y,z,width,tile:clouds.length%4,drift:rnd()*.25+.16,phase:rnd()*TAU});
  }
  for(let d=28;d<=319;d+=low?9:6){
    const y=elevation(d);
    for(const side of [-1,1]){
      bank(side*(11+rnd()*18),y-9+rnd()*15,-d,13+17*rnd());
      if(!low)bank(side*(31+rnd()*38),y-10+rnd()*20,-d,26+22*rnd());
    }
    bank((rnd()-.5)*26,y-13-rnd()*8,-d,23+rnd()*18);
  }
  // Two thin banks across the course, a bright gap framing the first arch.
  for(const d of [54,126]){
    bank(-8,elevation(d)-2,-d,17);
    bank(9.7,elevation(d)+1,-d-3,18);
    bank(.5,elevation(d)-4,-d-1,15);
  }
  const mesh=new T.PlaneGeometry(),data=new T.InstancedBufferGeometry();
  data.setIndex(mesh.index);data.setAttribute('position',mesh.attributes.position);data.setAttribute('uv',mesh.attributes.uv);
  const loc=new T.InstancedBufferAttribute(new Float32Array(clouds.length*4),4);
  const slot=new T.InstancedBufferAttribute(new Float32Array(clouds.length),1);
  data.setAttribute('centre',loc);data.setAttribute('slot',slot);
  const material=new T.ShaderMaterial({
    uniforms:{atlas:{value:map},cloudFade:{value:0},clearance:{value:0},lake:{value:0}},transparent:true,depthWrite:false,
    vertexShader:`uniform float cloudFade,clearance;varying float level;attribute vec4 centre;attribute float slot;varying vec2 st;varying float alpha;
      void main(){
        vec4 p=modelViewMatrix*vec4(centre.xyz,1.);
        st=(uv*.995+.0025+vec2(mod(slot,2.),floor(slot*.5)))*.5;
        alpha=cloudFade*smoothstep(.8,5.,-p.z-clearance)*(1.-smoothstep(81.,128.,-p.z));
        p.xy+=position.xy*centre.w*vec2(1.,.65625);
        level=dot(p.xyz,viewMatrix[1].xyz)+cameraPosition.y;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`uniform sampler2D atlas;varying vec2 st;varying float alpha,level;uniform float lake;
      void main(){vec4 c=texture2D(atlas,st);c.a*=mix(1.,smoothstep(-.29,3.8,level),lake);
      if(c.a*alpha<.006)discard;
      gl_FragColor=vec4(c.rgb,c.a*alpha);
      #include <colorspace_fragment>
      }`
  });
  const field=add(root,data,material,false,false);field.frustumCulled=false;field.renderOrder=-4;
  return (t,eye,distance,outside)=>{
    // In the optional tracking shot keep the cloud deck just beyond the team.
    material.uniforms.clearance.value=outside?Math.hypot(eye.x,eye.z+distance+4)+1:0;
    const clear=1-s(-eye.z-routeLength,10,32);
    field.visible=distance>13&&clear>0;
    material.uniforms.cloudFade.value=s(distance,13,29)*clear;
    material.uniforms.lake.value=1-s(distance,46,64);
    if(!field.visible)return;
    for(const c of clouds)c.depth=(c.x-eye.x)**2+(c.y-eye.y)**2+(c.z-eye.z)**2;
    clouds.sort((a,b)=>b.depth-a.depth);
    let i=0;
    for(const c of clouds){
      if(c.depth>16384)continue;
      loc.setXYZW(i,c.x+1.43*sin(t*c.drift+c.phase),c.y+.44*sin(t*.27+c.phase),c.z,c.width);
      slot.setX(i,c.tile);i++;
    }
    data.instanceCount=i;loc.needsUpdate=slot.needsUpdate=true;
  };
}

function rainbows(root){
  const palette=['#bc69ff','#767aff','#55d6ff','#56fbaa','#fff680','#ffb65b','#ff708e'].map(x=>new T.Color(x));
  const arcs=[];
  function arch(x,y,z,r,width,yaw){
    const shape=group(root,x,y,z);shape.rotation.y=yaw;
    const g=new T.PlaneGeometry(1,1,112,42),p=g.attributes.position,uv=g.attributes.uv,colors=[];
    for(let j=0;j<p.count;j++){
      const t=uv.getX(j),v=uv.getY(j),a=t*PI;
      const u=v*6,b=Math.floor(u),rad=r+width*(v-.5);
      p.setXYZ(j,rad*cos(a),rad*sin(a),0);
      const col=palette[b].clone().lerp(palette[Math.min(6,b+1)],u-b);
      colors.push(col.r*1.36,col.g*1.36,col.b*1.36,Math.min(1,s(v,0,.11),1-s(v,.87,1))*sin(PI*t)**.36);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.computeBoundingSphere();
    const band=add(shape,g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,
      depthWrite:false,toneMapped:false}),false,false);
    // Dissolve into the colour just before crossing it. A luminous
    // sheet cut by the near plane gave a full-screen, one-frame flash.
    band.material.customProgramCacheKey=()=>'vale-mist-spectrum';
    band.material.onBeforeCompile=shader=>{
      const fade='varying float glassDepth;\n';
      shader.vertexShader=fade+shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\nglassDepth=-mvPosition.z;');
      shader.fragmentShader=fade+shader.fragmentShader.replace('#include <opaque_fragment>',
        'diffuseColor.a*=smoothstep(.18,6.9,glassDepth);\n#include <opaque_fragment>');
    };
    band.material.forceSinglePass=true;band.renderOrder=-2;
    const shimmer=[];
    for(let i=0;i<180;i++){
      const a=i*2.4%PI,d=r+width*.59*sin(i*4.3);shimmer.push(d*cos(a),d*sin(a),.26*sin(i*6.1));
    }
    const dots=new T.BufferGeometry();dots.setAttribute('position',new T.Float32BufferAttribute(shimmer,3));
    const stars=new T.Points(dots,new T.PointsMaterial({color:0xfffaac,map:halo([[0,1],[.19,.88],[.35,.38],[1,0]]),size:.4,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    shape.add(stars);arcs.push({shape,band,stars});
  }
  arch(-21,18,-79,34,4,.32);
  arch(1,31,-106,20,3.1,-.06);
  arch(18,22,-151,27,3.5,-.43);
  arch(-2,23,-256,52,4.5,.12);
  return (t,distance,outside)=>{
    for(const {shape,band,stars} of arcs){
      const d=abs(distance+shape.position.z);
      const plane=abs(shape.position.x*sin(shape.rotation.y)+(distance+4+shape.position.z)*cos(shape.rotation.y));
      const alpha=s(distance,15,46)*(1-s(d,78,145))*(outside?.12+.88*s(plane,5,14):1);
      shape.visible=alpha>.001;
      band.material.opacity=alpha*.72;stars.material.opacity=alpha*(.62+.3*sin(t*2.7));
    }
  };
}

export function horizon(root,assets,low){
  const dome=vault(root,assets),clouds=banks(root,assets.clouds,low),ribbons=rainbows(root);
  const sun=new T.DirectionalLight(0xffebce,2.04),rim=new T.DirectionalLight(0xffdafa,1.55);
  const ambient=new T.HemisphereLight(0xfffaff,0xffcfb9,1.33);
  sun.shadow.mapSize.set(1536,1536);sun.castShadow=true;
  sun.shadow.normalBias=.008;sun.shadow.bias=-.00023;
  Object.assign(sun.shadow.camera,{left:-9,right:9,bottom:-9,top:9,near:.1,far:52});
  root.add(sun,sun.target,rim,rim.target,ambient);
  // Tiny four-point glints across the slipstream.
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(216*3),3);
  g.setAttribute('position',pos);
  const glint=texture(64,64,c=>{
    c.translate(32,32);c.fillStyle='white';c.beginPath();c.moveTo(0,-31);
    for(let i=0;i<4;i++){c.quadraticCurveTo(2,-2,31,0);c.rotate(PI/2)}c.fill();
  });
  const silk=new T.Points(g,new T.PointsMaterial({size:.117,transparent:true,map:glint,color:0xffe591,depthWrite:false,blending:T.AdditiveBlending}));
  silk.frustumCulled=false;root.add(silk);
  return (t,eye,distance,outside=false,twilight=0,bedtime=false,aerial=false)=>{
    dome(t,eye,distance,twilight);clouds(t,eye,aerial?0:distance,outside);
    ribbons(t,aerial?301:eye.z< -routeLength-18?0:distance,outside);
    const y=elevation(distance),above=s(distance,9,32)*(1-s(distance,185,212));
    const z=distance>=routeLength?Math.min(eye.z-3,-routeLength):Math.min(-2,-distance);
    const hall=s(-z-routeLength,17,22)*(1-s(-z-routeLength,34,40));
    const x=distance>=routeLength?eye.x:0;
    sun.target.position.set(x,y,z);rim.target.position.copy(sun.target.position);
    // At the glade the last warm light comes from just above the grass.
    if(bedtime){
      sun.target.position.set(103,y+.33,-routeLength-172.76);
      sun.position.set(97.1,y+5.68,-routeLength-163.1);
      rim.position.set(109,y+5,-routeLength-177);
      rim.target.position.copy(sun.target.position);
    }else{
      sun.position.set(x+9,y+16,z+9);rim.position.set(x-6,y+6,z-9);
    }
    sun.color.setHex(bedtime?0xffd49d:0xffebce);
    rim.color.setHex(bedtime?0xaebfff:0xffdafa);
    ambient.color.setHex(bedtime?0xbdc5ff:0xfffaff);
    ambient.groundColor.setHex(bedtime?0xf9ab9d:0xffcfb9);
    sun.intensity=bedtime?2.47:2.17-.59*above-1.72*twilight;
    rim.intensity=bedtime?2.94:1.55-.84*twilight;
    ambient.intensity=bedtime?1.15:1.37+.24*above+.19*hall-.98*twilight;
    silk.visible=above>0;
    if(silk.visible){
      silk.material.opacity=above;
      for(let i=0;i<pos.count;i++){
        const d=distance+(i*.62+7)%24-10,a=i*2.4,r=3.35+.67*sin(i*18.345);
        pos.setXYZ(i,cos(a)*r,elevation(d)+1.3+sin(a)*r,-d+(distance-t*.67+i)%5);
      }
      pos.needsUpdate=true;
    }
  };
}
