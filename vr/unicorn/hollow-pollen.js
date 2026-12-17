// Six scanned and engraved surfaces in one atlas. Integer UV bands
// choose the tissue without adding a material group per leaf or stem.
import * as T from 'three';
import {gardenMaps,relief} from './botanic-ground.js?v=pomelo49';
import {V,C,sin,cos,PI,TAU,s,abs,min,max} from './hollow-plan.js?v=honey43';
const dark=C(0x1b3928),green=C(0x578633),sun=C(0x74aa43);

export async function pollenMaps(textures){
  const files=['wildreal/oak','wildreal/ridges','wildreal/hemp','wildreal/lay','comb/pollen','comb/silk'];
  const [maps,extra]=await Promise.all([gardenMaps(textures),Promise.all(files.map(async path=>{
    const name=path.split('/')[1];
    const map=await textures.loadAsync('assets/'+path+'.webp');
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    if(name!=='ridges'&&name!=='lay')map.colorSpace=T.SRGBColorSpace;
    return [name,map];
  }))]);
  return Object.assign(maps,Object.fromEntries(extra));
}

export function pollen(art,state,wind=.67){
  const maps=art.riverArt||{};
  const m=new T.MeshStandardMaterial({map:maps.pollen||null,side:T.DoubleSide,vertexColors:true,roughness:.766});
  m.veins=maps.veins;
  if(!m.map)return m;
  m.customProgramCacheKey=()=> 'bee-pollen';
  m.onBeforeCompile=q=>{
    q.uniforms.etch={value:m.veins};q.uniforms.clock=state.clock;q.uniforms.wind={value:wind};
    q.vertexShader='attribute float growth;uniform float clock,wind;\n'+q.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
        vec3 point=position;
        #ifdef USE_INSTANCING
          point=(instanceMatrix*vec4(point,1.)).xyz;
        #endif
        float air=.047*sin(.417*point.x+.297*point.z+1.43*clock)+.013*sin(3.17*point.z+3.11*clock);
        transformed.x+=wind*growth*air;
        transformed.z+=wind*growth*.023*cos(clock*.91+point.x*.33);
      `).replace('#include <color_vertex>',`#include <color_vertex>
        // Tint only the corolla of a daisy, never its stem or leaves.
        #ifdef USE_INSTANCING_COLOR
          if(uv.x<5.5||uv.x>11.5)vColor.xyz=color;
        #endif
      `);
    q.fragmentShader='uniform sampler2D etch;\n'+q.fragmentShader.replace('#include <map_fragment>',`
      float band=floor((vMapUv.x+.37)*.5);
      vec2 localUV=vec2(vMapUv.x-2.*band,vMapUv.y);
      vec2 slot=vec2(1.,1.);
      if(band<1.5)slot=vec2(2.,1.);
      else if(band<2.5)slot=vec2(1.,0.);
      else if(band<3.5)slot=vec2(0.,1.);
      else if(band>5.5)slot=vec2(0.,0.);
      else if(band>4.5)slot=vec2(2.,0.);
      vec3 scan=texture2D(map,(slot+.012+localUV*.976)/vec2(3.,2.)).rgb;
      vec3 vein=texture2D(etch,localUV).rgb;
      float light=dot(scan,vec3(.29,.619,.091));
      float cover=.75+.621*light;
      float tooth=.0;
      if(band==1.){
        cover=.271+1.267*scan.g;
        tooth=.019*light;
      }else if(band==2.){
        cover=(.23+2.891*light)*(.437+.671*vein.r);
        tooth=.009*light+.0017*vein.r;
      }else if(band==3.||band==4.){
        cover=(.427+1.411*light)*(.613+.457*vein.g);
        tooth=.013*light+.0039*vein.g;
      }else if(band==5.){
        cover=.293+1.114*light;
        tooth=.0043*light;
      }else if(band==6.){
        cover=.367+3.71*light;
        tooth=.027*light;
      }
      diffuseColor.rgb*=cover;
    `).replace('#include <normal_fragment_maps>',relief)
      .replace('#include <opaque_fragment>',`
        float rim=1.-abs(dot(normal,normalize(vViewPosition)));
        outgoingLight+=diffuseColor.rgb*(.074+.241*rim*rim);
        #include <opaque_fragment>`);
  };
  return m;
}

export function stalk(b,path,width,n,k,from=dark,to=green){
  const start=b.uv.length;
  b.tube(path,width,from,to,n,k,0);
  for(let j=start;j<b.uv.length;j+=2)b.uv[j]+=2;
}

export function leaf(b,p,a,span,rise,width,level=1,opt={}){
  const {serrated=0,tilt=.41*sin(3.14*a),wind=.391,tip=sun,stem=dark,wrinkle=.081}=opt;
  const dx=cos(a),dz=sin(a);
  const h=sin(a*5.41),roll=.117*cos(a*7.421);
  const rows=level===2?(serrated?19:13):level?7:4;
  b.sheet(level===2?6:level?4:2,rows,(u,v)=>{
    const side=2*u-1,lip=abs(side);
    const tooth=1+serrated*.067*cos(PI*rows*v);
    const w=width*side*(.007+sin(PI*v)**.817)*(1+.109*side*h)*tooth;
    const f=span*v+.217*w*sin(3.41*v+a)-.041*lip*span*sin(PI*v);
    const curl=roll+.047*sin(13*v+h);
    const y=rise*v+span*(.233+curl)*sin(PI*v)+w*(tilt+.231*side+curl)
      +wrinkle*w*lip*sin(v*21.741+a);
    const hue=stem.clone().lerp(tip,.247+.661*v);
    hue.multiplyScalar((.883+.17*h+.113*lip)*(1+.217*(1-lip)));
    return [p.clone().add(V(dx*f-dz*w,y,dz*f+dx*w)),hue,wind*v*v,4+u,v];
  });
}

// The waxy underside of a flower head joins the green bracts to
// hundreds of individual seeds without a separate call per floret.
export function disc(b,p,normal,r,depth,level=1){
  const axis=normal.clone().normalize();
  const right=V(1,0,0),vertical=axis.clone().cross(right).normalize();
  const stem=C(0x31451d),cap=C(0x72642f),seed=C(0x814313),pollen=C(0xef9229);
  const at=(angle,d,y)=>p.clone().addScaledVector(right,d*cos(angle)*r)
    .addScaledVector(vertical,d*sin(angle)*r).addScaledVector(axis,y*depth);
  b.sheet(level?23:9,level?6:3,(u,v)=>{
    const d=sin(.5*PI*v);
    return [at(TAU*u,d,-.667*cos(.5*PI*v)),stem.clone().lerp(cap,v),0,2+u,v];
  },true);
  b.sheet(level===2?41:level?25:11,level?9:3,(u,v)=>{
    const a=TAU*u,d=sin(.5*PI*v);
    const tone=seed.clone().lerp(pollen,s(d,.564,1));
    return [at(a,d,cos(.5*PI*v)),tone,0,12.5+.487*d*cos(a),.5+.487*d*sin(a)];
  },true);
  const n=level===2?227:level?34:0;
  for(let i=0;i<n;i++){
    const a=2.39996323*i,q=Math.sqrt((i+.37)/n);
    const f=.081+.033*sin(5.21*i);
    const bud=at(a,q*.981,Math.sqrt(max(.0,1-q*q))+.041);
    const shade=seed.clone().lerp(pollen,.081+.911*s(q,.43,.941));
    shade.multiplyScalar(.937+.341*sin(2.811*i));
    const w=r*(level===2?.048:.087);
    b.ellipse(bud,V(w,w,w*(.719+f*4)),shade,level===2?5:4,level===2?3:2);
  }
}
