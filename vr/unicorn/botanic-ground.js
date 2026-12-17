// Shared garden surfaces. Every contact mark is baked into one scalar
// field at construction. All UVs are world-anchored, also in stereo.
import * as T from 'three';
const {min,max,floor,ceil}=Math;

export async function gardenMaps(textures,lotus=false){
  const maps={},linear=['veins','current'];
  const groups={
    wildreal:['turf','soil','granite','veins','current','understory'],
    botanic:['sprigs']
  };
  if(lotus)groups.lotus=['cliff','slate','marble','ashlar'];
  await Promise.all(Object.entries(groups).flatMap(([dir,keys])=>keys.map(async key=>{
    const tex=await textures.loadAsync('assets/'+dir+'/'+key+'.webp');
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
    if(!linear.includes(key))tex.colorSpace=T.SRGBColorSpace;
    maps[key]=tex;
  })));
  return maps;
}

function soilShade(art){
  const n=art.low?768:1024,scale=n/224;
  const bytes=new Uint8Array(n*n).fill(255);
  const map=new T.DataTexture(bytes,n,n,T.RedFormat);
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  art.press=(x,z,r,amount=.55)=>{
    const a=(x+112)*scale-.5,b=(z+117)*scale-.5;
    const width=max(1,r*scale),lo=max(0,ceil(a-width)),hi=min(n-1,floor(a+width));
    for(let j=max(0,ceil(b-width));j<=min(n-1,floor(b+width));j++)for(let i=lo;i<=hi;i++){
      const d=max(0,1-((i-a)**2+(j-b)**2)/(width*width));
      const k=j*n+i;
      bytes[k]=min(bytes[k],255*(1-amount*d*d));
    }
  };
  return map;
}

// The corners of the Court heightfield are stretched. Attach a tuft or
// petal to the rendered triangle, not to an analytical height above it.
export function gardenHeight(geometry,n){
  const p=geometry.attributes.position,rows=n+1;
  const axis=(coord,stride)=>{
    const values=Float32Array.from({length:rows},(_,i)=>p.array[3*i*stride+coord]);
    return x=>{
      let l=0,r=n;
      while(r-l>1){
        const m=(l+r)>>1;
        if(values[m]>x)r=m;else l=m;
      }
      return l+min(.999999,max(0,(x-values[l])/(values[r]-values[l])));
    };
  };
  const east=axis(0,1),south=axis(2,rows);
  return (x,z)=>{
    const u=east(x),v=south(z),ix=floor(u),iz=floor(v);
    const i=ix+iz*rows,du=u-ix,dv=v-iz;
    const a=p.getY(i),b=p.getY(i+1),c=p.getY(i+rows),d=p.getY(i+rows+1);
    return du+dv<1?a+(b-a)*du+(c-a)*dv:d+(c-d)*(1-du)+(b-d)*(1-dv);
  };
}

export const layers=`
  vec3 angles(vec3 n){
    vec3 w=n*n;
    w*=w;
    return w/max(.0001,w.x+w.y+w.z);
  }
  vec3 overlap(sampler2D image,vec3 p,vec3 weight){
    vec3 top=texture2D(image,p.xz).rgb;
    vec2 dx=dFdx(p.xy),dy=dFdy(p.xy);
    vec2 ex=dFdx(p.zy),ey=dFdy(p.zy);
    if(weight.y>.995)return top;
    return weight.x*textureGrad(image,p.zy,ex,ey).rgb+weight.y*top+weight.z*textureGrad(image,p.xy,dx,dy).rgb;
  }
  vec2 turn(vec2 v){return vec2(.889*v.x-.458*v.y,.458*v.x+.889*v.y);}
`;
export const relief=`#include <normal_fragment_maps>
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 a=cross(dy,normal),b=cross(normal,dx);
  float det=dot(dx,a);
  float nearDetail=1.-smoothstep(.019,.104,max(length(dx),length(dy)));
  vec3 gradient=sign(det)*(dFdx(tooth)*a+dFdy(tooth)*b);
  normal=normalize(normal-nearDetail*gradient/max(.00000012,abs(det)));
`;

// Keep every map visible to the normal scene-disposal pass.
export function stoneGround(art,lotus=false){
  const {grass,riverArt:maps={}}=art;
  const mat=new T.MeshStandardMaterial({roughness:.878});
  const contact=soilShade(art);
  Object.assign(mat,{fieldTone:grass,bedrock:maps.granite,lawn:maps.turf,grout:maps.soil,wear:maps.slate,contact});
  grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.needsUpdate=true;
  mat.customProgramCacheKey=()=>lotus?'jade-path':'clover-path';
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      meadow:{value:maps.turf||grass},dust:{value:maps.soil||grass},granite:{value:maps.granite||grass},
      tint:{value:grass},flagstone:{value:maps.slate||grass},mark:{value:contact}
    });
    const decl='varying vec4 earth;varying vec3 glade,slope;\n';
    shader.vertexShader=decl+'attribute vec4 garden;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nearth=garden;glade=position;slope=normal;');
    shader.fragmentShader=decl+'uniform sampler2D meadow,dust,granite,tint,flagstone,mark;\n'+layers+
      shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p=glade.xz;
        vec3 n=normalize(slope);
        vec3 w=angles(n);
        vec3 matgrass=overlap(meadow,glade*.478,w);
        vec3 stone=overlap(granite,glade*.201,w);
        vec3 cover=texture2D(tint,turn(p)*.094).rgb;
        vec3 soil=texture2D(dust,turn(p)*.468).rgb;
        float soft=clamp(.193+.71*earth.z+.781*(cover.g-.213),0.,1.);
        float dry=smoothstep(.051,.27,soil.r+.021*matgrass.r-.077*soft);
        float steep=1.-smoothstep(.596,.891,n.y+.19*(matgrass.r-.33));
        float bank=smoothstep(.09,.841,earth.w+.346*(soil.r-.17));
        float tread=smoothstep(.213,.847,earth.y+.36*soil.r-.23*matgrass.g);
        vec3 green=(matgrass*.81+texture2D(tint,turn(p)*.571).rgb*.19)*mix(vec3(.137,.417,.119),vec3(.49,1.417,.249),soft);
        green=mix(green,soil*vec3(1.11,.97,.57),dry*.16);
        vec3 wet=mix(stone*vec3(.776,.906,.941),soil*vec3(.87,.91,.59),.391);
        vec3 field=mix(green,wet,bank);
        ${lotus?jade:honey}
        vec3 color=mix(field,path,tread);
        color=mix(color,stone*vec3(.763,.857,.729),steep*(1.-tread));
        float shade=texture2D(mark,(p+vec2(112.,117.))/224.).r;
        color*=mix(.317,1.,earth.x)*shade*(.886+.347*cover.g);
        diffuseColor.rgb=color;
        float tooth=dot(color,vec3(.29,.59,.12))*mix(.037,.013,tread);
      `).replace('#include <normal_fragment_maps>',relief);
  };
  return mat;
}
const jade=`
  vec3 slabs=texture2D(flagstone,.323*turn(p)).rgb;
  float seam=1.-smoothstep(.081,.163,slabs.g);
  vec3 path=slabs*vec3(2.71,2.19,1.79)*(.897+soil.r);
  vec3 moss=matgrass*vec3(.229,.347,.091);
  path=mix(path,moss,seam*smoothstep(.173,.41,cover.g)*.761);
  float chip=(.5+.5*cos(dot(p,vec2(1.76,1.091))))*soil.r;
  field=mix(field,soil*vec3(1.17,1.26,1.181),smoothstep(.101,.531,earth.y+chip)*.617);
`;
const honey=`
  float chalk=clamp(soil.r*1.741+matgrass.r*.471,.07,.79);
  vec3 path=soil*vec3(1.614,1.31,1.171)+chalk*vec3(.786,.441,.19);
  field=mix(field,soil*vec3(1.41,1.067,.94),smoothstep(.067,.614,earth.y+.347*soil.r)*.417);
`;
