import * as T from 'three';
import {PI,cos,sin,max,min,hypot,s,lerp,ground,waterline,bank,course,pathGap,solids} from './wildrose-plan.js?v=falls11';

function springWater(geo,sky,river,state){
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{
      clock:state.clock,moon:state.night,panorama:{value:sky},pebbles:{value:river}
    },
    vertexShader:`attribute vec4 current;varying vec4 stream;varying vec3 world;
      void main(){
        stream=current;
        vec4 w=modelMatrix*vec4(position,1.);
        world=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`varying vec4 stream;varying vec3 world;
      uniform sampler2D panorama,pebbles;
      uniform float clock,moon;
      vec3 stones(vec2 p){return texture2D(pebbles,p).rgb;}
      void main(){
        vec2 p=world.xz,flow=stream.xy;
        float bank=stream.z,depth=stream.w;

        float t=clock*(1.48+2.7*smoothstep(-32.,11.,p.y)*(1.-smoothstep(14.,33.,p.y)));
        vec2 ripple=vec2(.031*sin(3.57*p.y+4.6*p.x+sin(1.4*p.x+clock)+clock),
                         .041*sin(3.22*p.x-6.7*p.y+2.61*clock+.53*cos(7.4*p.x-.711*t)));
        vec2 swell=vec2(.011*sin(12.*p.y+11.*p.x+2.*clock),.012*cos(21.*p.y-1.41*t));
        vec2 normal=ripple+swell;
        vec3 ray=normalize(world-cameraPosition);
        vec3 n=normalize(vec3(normal.x,1.,normal.y));
        vec3 d=reflect(ray,n);
        // Use a wrapped longitude and gradients so ripples crossing the
        // panorama join don't suddenly sample the smallest mip.
        vec2 skyUV=vec2(.5+.15915494*atan(d.x,-d.z),.35+.518*d.y);
        vec2 dx=dFdx(skyUV),dy=dFdy(skyUV);
        dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
        vec3 reflection=textureGrad(panorama,skyUV,dx,dy).rgb;
        float seam=smoothstep(.0,.012,min(skyUV.x,1.-skyUV.x));
        reflection=mix(vec3(.45,.67,.74),reflection,seam);
        float fresnel=pow(clamp(1.-d.y,0.,1.),3.);
        float sun=pow(max(0.,dot(d,normalize(vec3(.49,.41,.841)))),160.);
        vec3 gravel=stones(p*.287+.471*normal);
        vec3 light=vec3(.092,.482,.382)*(.63+gravel.r*.83);
        vec3 pool=mix(light,vec3(.008,.202,.261),smoothstep(.48,1.96,depth));
        float thin=smoothstep(-.04,.31,bank)*.6;
        pool=mix(pool,gravel*vec3(.54,.86,.84),thin);
        vec3 col=mix(pool,reflection,.072+.45*fresnel);
        col+=sun*vec3(1.,.91,.62)*.79;
        // The flow field turns through every bend. Cross-fading two
        // short advections limits stretching on long visits.
        float cycle=.137*t,phase=fract(cycle),next=fract(cycle+.5);
        float weight=abs(phase*2.-1.);
        vec2 foamUV=p*vec2(.319,.127)+normal*.57;
        float noiseA=mix(stones(foamUV-flow*.657*phase).r,stones(foamUV-flow*.657*next).r,weight);
        foamUV=p*vec2(.453,.219)-normal*.26;
        float noiseB=mix(stones(foamUV-flow*1.015*phase).g,stones(foamUV-flow*1.015*next).g,weight);
        float slide=smoothstep(.21,.51,noiseA*.61+noiseB*.41);
        float fringe=smoothstep(-.493,.31,bank+.241*sin(p.x*3.+p.y*5.-clock*2.));
        float rapids=(1.-smoothstep(1.,9.,abs(p.y-14.)))*(1.-smoothstep(-7.,1.,p.x));
        col=mix(col,vec3(.74,.954,1.),slide*(.16+.627*fringe+.45*rapids));
        float foam=pow(max(0.,.49+.46*cos(2.71*p.x+3.01*p.y+.71*sin(t*.63+p.x*6.31))),6.);
        col+=vec3(.027,.087,.091)*foam*noiseB;
        col*=mix(vec3(1.),vec3(.293,.463,.779),moon);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  return new T.Mesh(geo,mat);
}

export function shores(parent,{grass,river,sky,low},state){
  const n=low?151:213,side=204;
  const land=new T.PlaneGeometry(side,side,n,n);
  land.rotateX(-PI/2);land.translate(0,0,-5);
  const p=land.attributes.position,attributes=[],flow=[],stream=[],indices=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    const gap=bank(x,z),d=hypot(x,z+5),y=ground(x,z,gap);
    const water=lerp(-.21,waterline(z),s(d,6.11,12.04));
    p.setY(i,y);
    const lane=pathGap(x,z),noise=.17*sin(.421*x+.611*z)+.28*cos(.735*x-.471*z);
    const path=s(d,5.62,10.11)*(1-s(lane,.371,1.87+noise));
    let shade=1;
    for(const [a,b,w] of solids){
      const dd=(x-a-.116*w)**2+(z-b+.291*w)**2;
      if(dd>w*w*13)continue;
      shade=min(shade,.39+.61*s(dd,.01,w*w*11));
    }
    const cavern=(x+13.22)**2+((z+65)*1.71)**2;
    if(cavern<163)shade*=.26+.74*s(cavern,22,153);
    attributes.push(path,shade,gap,y-water);
    const across=course(z);
    const sideRill=(z>-26&&z<-12||z>22&&z<35)?s(Math.abs(x-across),3.49,7):0;
    const dx=lerp((course(z+.23)-course(z-.23))/.46,x<across?1:-1,sideRill);
    const dz=1-sideRill,m=1/max(.1,hypot(dx,dz));
    flow.push(dx*m,dz*m,gap,water-y);
    stream.push(x,water,z);
  }
  for(let i=0;i<land.index.count;i+=3){
    const a=land.index.getX(i),b=land.index.getX(i+1),c=land.index.getX(i+2);
    if(min(flow[a*4+2],flow[b*4+2],flow[c*4+2])<.91)indices.push(a,b,c);
  }
  land.computeVertexNormals();
  land.setAttribute('bank',new T.Float32BufferAttribute(attributes,4));
  const waterGeo=new T.BufferGeometry();
  waterGeo.setAttribute('position',new T.Float32BufferAttribute(stream,3));
  waterGeo.setAttribute('current',new T.Float32BufferAttribute(flow,4));waterGeo.setIndex(indices);
  const pool=springWater(waterGeo,sky,river,state);
  pool.name='Wildrose river';parent.add(pool);
  for(const t of [grass,river]){
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?2:6;t.needsUpdate=true;
  }
  grass.repeat.set(54,54);
  const mat=new T.MeshStandardMaterial({map:grass,bumpMap:grass,bumpScale:.059,roughness:.89});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.pebbles={value:river};
    const prefix='varying vec4 soil;varying vec3 positionHere;\n';
    shader.vertexShader=prefix+'attribute vec4 bank;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nsoil=bank;positionHere=position;');
    shader.fragmentShader=prefix+'uniform sampler2D pebbles;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        vec2 p=positionHere.xz;
        float field=.49+.26*sin(.673*p.x+.514*p.y)+.23*cos(.23*p.x-.31*p.y);
        float wet=1.-smoothstep(.31,2.51+.414*field,soil.z);
        vec3 stones=texture2D(pebbles,p*.287).rgb;
        vec3 moss=diffuseColor.rgb*mix(vec3(.43,.947,.73),vec3(.81,1.31,.66),field);
        vec3 path=texture2D(pebbles,p*.749).rgb;
        float speckle=dot(path,vec3(.35,.51,.14));
        vec3 trail=vec3(.481,.302,.163)*(.307+.936*stones.r+.43*speckle+.53*diffuseColor.r);
        moss*=.836+.061*cos(3.7*p.y+4.*p.x)+.515*speckle;
        float worn=smoothstep(.101,.92,soil.x+.386*(speckle-.192));
        vec3 hue=mix(moss,trail,worn*.773);
        hue=mix(hue,stones*vec3(.817,.973,.837),wet);
        diffuseColor.rgb=hue*soil.y;`);
  };
  const field=new T.Mesh(land,mat);field.name='Woodland trails';field.receiveShadow=true;parent.add(field);
}
