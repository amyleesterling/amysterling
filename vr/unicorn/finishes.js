// Extra lighting for close-up metalwork, cut stones and opalescent shells.
// Keep the PBR base and the game's environment. The two broad reflections
// represent a strip of bright sky and a darker strip of ground between trees.
import * as T from 'three';

const finishes={
  gilt:{roughness:.186,metalness:.82,emissive:0x301200,emissiveIntensity:.45},
  crystal:{roughness:.097,metalness:.22,flatShading:true},
  enamel:{roughness:.325,metalness:.177},
  nacre:{roughness:.239,metalness:.245},
  silk:{roughness:.68},
  velvet:{roughness:.81},
  stone:{roughness:.65},
  light:{roughness:.31,emissive:0xffd680,emissiveIntensity:1.7},
  slate:{roughness:.405,metalness:.26},
  panel:{roughness:.295,metalness:.32},
  pane:{roughness:.15,metalness:.37},
  wood:{roughness:.48,metalness:.04}
};

const grain=`
  varying vec3 vWork;
  varying vec2 vCraft;
  float toolMark(vec3 x){
    x=fract(x*.1031);
    x+=dot(x,x.yzx+33.33);
    return fract((x.x+x.y)*x.z);
  }
  float marbling(vec3 p){
    vec3 i=floor(p);
    vec3 f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(
      mix(mix(toolMark(i),toolMark(i+vec3(1,0,0)),f.x),mix(toolMark(i+vec3(0,1,0)),toolMark(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(toolMark(i+vec3(0,0,1)),toolMark(i+vec3(1,0,1)),f.x),mix(toolMark(i+vec3(0,1,1)),toolMark(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
`;
const facets=`
  vec3 glance=normalize(vViewPosition);
  vec3 gloss=normalize(inverseTransformDirection(reflect(-glance,normal),viewMatrix));
  float nv=saturate(dot(glance,normal));
  float rim=pow(1.-nv,3.);
  float horizon=gloss.y-.145*cos(5.*gloss.x+gloss.z);
  float strip=exp(-abs(horizon-.061)*12.)+.82*exp(-abs(horizon+.56)*28.);
  float key=pow(max(0.,dot(gloss,normalize(vec3(.5,.79,.48)))),34.);
  float windowLight=pow(max(0.,dot(gloss,normalize(vec3(-.46,.39,-.84)))),13.);
  float micro=1.-smoothstep(.002,.023,length(fwidth(vWork)));
`;
const surface={
  gilt:`
    float polish=1.-.36*exp(-abs(horizon+.12)*9.);
    float patina=.935+.12*toolMark(floor(vWork*vec3(810.,390.,833.)));
    vec3 gilt=mix(diffuseColor.rgb,vec3(1.,.773,.389),.19+.42*rim);
    outgoingLight=outgoingLight*polish*mix(1.,patina,micro)
      +gilt*(.048+.14*rim+.745*strip+.29*windowLight+1.48*key);
    outgoingLight+=vec3(.865,.651,.327)*(.039+strip*.09)*rim;`,
  crystal:`
    // Reverse facets create the small flashes from the far side of the stone.
    float caustic=.5+.5*sin(20.3*gloss.z+10.54*gloss.y+sin(gloss.x*14.1));
    float flash=pow(abs(1.-2.*caustic),7.);
    vec3 body=diffuseColor.rgb;
    vec3 tint=mix(body,body.bgr,.19*flash);
    float fire=.27+1.36*strip+flash+.35*rim+.76*key;
    outgoingLight=outgoingLight*(.29+.43*caustic)+tint*fire+
        vec3(.41,.72,.98)*(.081+.41*rim+.35*pow(flash,6.))+
        vec3(1.4,1.31,1.1)*(key*1.7+strip*strip*strip*.41+.18*windowLight);`,
  nacre:`
    float k=marbling(vWork*vec3(6.,12.,7.))+.32*marbling(vWork*31.);
    float pearlFilm=gloss.y*1.47+gloss.x+nv*1.91+k*1.33;
    vec3 sheen=.5+.5*cos(6.28*pearlFilm+vec3(.5,2.51,4.71));
    float band=.86+.14*cos(50.*k+19.*vWork.y+14.*vCraft.x);
    outgoingLight*=mix(vec3(.86),vec3(.666)+.58*sheen,.47+.21*rim);
    outgoingLight+=diffuseColor.rgb*(.094+.23*strip)+sheen*band*(.09+rim*.22)+vec3(key*.76);`,
  enamel:`
    outgoingLight+=mix(vec3(.9,.66,.51),vec3(.55,.8,1.),gloss.y*.5+.5)
      *(.111*rim+.047*strip+.097*windowLight);`,
  pane:`
    float wave=.52+.36*sin(7.*gloss.y+vCraft.x*4.+vCraft.y);
    float light=pow(wave+.081,2.)+strip*strip*.32;
    outgoingLight=outgoingLight*.61+diffuseColor.rgb*(.19+.7*light)+
      vec3(.112,.232,.348)*light+vec3(.19,.34,.5)*rim+vec3(.28,.16,.063)*key;`,
  velvet:`
    float pile=toolMark(floor(vWork*vec3(1100.,956.,966.)));
    vec3 edge=sqrt(diffuseColor.rgb)*vec3(1.,.63,.76);
    outgoingLight*=mix(.783,.62+.316*pile,micro);
    outgoingLight+=edge*(.51*pow(1.-nv,1.72)+.093*windowLight+.116*key);`,
  silk:`
    float thread=.5+.5*sin(dot(vWork,vec3(1451.,1142.,221.)));
    outgoingLight*=1.-.121*(1.-thread)*micro;
    outgoingLight+=sqrt(diffuseColor.rgb)*(.131*rim+.046*windowLight+.064*key);`,
  wood:`
    vec3 p=vWork*vec3(.76,5.,11.);
    float n=marbling(p)+.33*marbling(p*3.3);
    float ring=.5+.5*sin(n*22.+vWork.z*96.);
    outgoingLight*=.76+.15*n+.098*ring;
    outgoingLight+=vec3(.115,.069,.048)*rim;`
};
// Overlapping fish-scale roof tiles. Use the parametric radius so the last
// row near a spire can taper without stretching the inlay at its base.
surface.slate=`
  vec2 cell=vCraft*vec2(48.,19.);
  float aa=length(fwidth(cell));
  float row=floor(cell.y);
  vec2 tile=vec2(fract(cell.x+.5*mod(row,2.))-.5,fract(cell.y));
  float seam=smoothstep(.408,.5,abs(tile.x));
  float lip=tile.y-.36*pow(tile.x*2.,2.);
  float glaze=smoothstep(-.018,.068,lip)-smoothstep(.082,.165,lip);
  float shingle=toolMark(vec3(floor(cell.x+.5*mod(row,2.)),row,12.));
  float shade=.78+.24*shingle+.068*tile.y+.36*glaze-.175*seam-.286*exp(-abs(lip+.009)*12.);
  float clarity=1.-smoothstep(.23,.91,aa);
  outgoingLight*=mix(.89,shade,clarity);
  outgoingLight+=diffuseColor.rgb*(.37*strip+.47*key+.18*rim)+vec3(.026,.092,.141)*glaze*clarity;`;

surface.panel=`
  // Flower damask under dark, polished enamel.
  vec2 tile=vCraft*vec2(7.,4.);
  float aaf=1.-smoothstep(.128,.61,length(fwidth(tile)));
  tile.x+=.5*mod(floor(tile.y),2.);
  vec2 p=fract(tile)-.5;
  float theta=atan(p.x,p.y);
  float r=length(p);
  float petal=abs(r-(.19+.142*cos(theta*5.+r)));
  float motif=1.-smoothstep(.006,.044,petal);
  motif+=.44*(1.-smoothstep(.004,.036,abs(r-.423)));
  outgoingLight*=.813+.119*marbling(vWork*7.15)+.13*motif*aaf;
  outgoingLight+=vec3(.121,.066,.019)*aaf*motif+vec3(.112,.134,.176)*(strip+.483*windowLight+.29*rim);`;

export function finishMaterial(kind){
  if(!finishes[kind])throw new Error('Unknown finish '+kind);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...finishes[kind]});
  mat.userData.masonry=kind==='stone';
  mat.userData.finish=kind;
  if(!surface[kind])return mat;
  mat.customProgramCacheKey=()=>'vale-'+kind;
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vWork;varying vec2 vCraft;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vWork=position;
        vCraft=uv;
      `);
    shader.fragmentShader=grain+shader.fragmentShader
      .replace('#include <opaque_fragment>',facets+surface[kind]+'\n#include <opaque_fragment>');
  };
  return mat;
}
