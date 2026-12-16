// Bind-space markings stay attached to the scale, even through a roll.
// The two frames follow the actual tilted eye sockets. Their depth and
// forelock masks keep the lash from drawing on the curl in front of it.
const eyes=`
  vec3 p=vShell;
  if(p.y>174.&&p.y<338.&&p.z>638.){
    bool nearLock=p.x<32.;
    vec3 c=nearLock?vec3(-8.,248.,766.):vec3(80.,269.,720.);
    vec3 u=nearLock?vec3(.934,-.18,.311):vec3(-.168,-.158,.973);
    vec3 v=nearLock?vec3(.134,.922,.379):vec3(.101,.966,.243);
    vec3 n=nearLock?vec3(-.41,-.394,.822):vec3(.976,-.165,.134);
    vec3 d=p-c;
    vec2 uv=vec2(dot(d,u)/(nearLock?25.1:24.4),dot(d,v)/19.5);
    float depth=dot(d,n);
    float dx=uv.x,dy=uv.y;
    float fade=1.-smoothstep(10.,19.,abs(depth));
    float cover=(1.-smoothstep(1.11,1.51,length(uv*vec2(.899,.92))))*fade*(1.-smoothstep(.063,.263,vRegion.x));
    if(nearLock){
      // Restore the violet shadow behind the inner loop of the curl.
      float dark=1.-smoothstep(.082,.42,dot(diffuseColor.rgb,vec3(.23,.59,.18)));
      float fringe=smoothstep(29.,49.,-p.x)*smoothstep(709.,737.,p.z)*(1.-smoothstep(256.,291.,p.y))*smoothstep(166.,213.,p.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.643,.295,.646),clamp(fringe*dark*1.27,0.,1.));
    }
    if(!nearLock){
      // Ease the small crease where the original socket met the cheek.
      float pocket=length((uv-vec2(.75,-1.13))*vec2(1.,.91));
      float cheek=(1.-smoothstep(.34,.77,pocket))*(1.-smoothstep(8.,22.,abs(depth)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.968,.753,.755),cheek*.837);
      normal=normalize(mix(normal,normalize(vLid),.92*cheek));
      float fold=(1.-smoothstep(1.21,1.69,dy)) * smoothstep(.5,1.23,dy);
      fold*=1.-smoothstep(.64,1.34,abs(dx));
      fold*=1.-smoothstep(10.,19.,abs(depth));
      normal=normalize(mix(normal,normalize(vLid),.93*fold));
    }
    if(cover>.001){
      float x=dx,span=sqrt(max(0.,1.-x*x));
      float seam=-.282+.223*x*x-.082*x;
      float upper=mix(span*(.813-.08*x)-.096-.096*x,seam,uClose);
      float lower=mix(-span*.642-.096-.096*x,seam,uClose);
      float aa=clamp(.49*fwidth(upper-dy),.014,.099);
      float rim=(1.-smoothstep(upper-aa,upper+aa,dy))*smoothstep(lower-aa,lower+aa,dy);
      rim*=1.-smoothstep(.941,1.013,abs(x));
      rim*=1.-smoothstep(.942,1.,uClose);
      vec2 q=(uv-vec2(nearLock?.095:.117,-.047))/vec2(nearLock?.635:.707,.876);
      float r=length(q),a=atan(q.y,q.x);
      float rays=.057*cos(52.*a+11.*r)+.061*cos(79.*a-6.*r);
      float water=clamp(.366-.725*q.y+rays,0.,1.);
      vec3 iris=mix(vec3(.009,.046,.205),vec3(.037,.678,.933),water);
      iris+=vec3(.084,.197,.23)*exp(-240.*(r-.648)*(r-.648));
      iris=mix(vec3(.004,.008,.043),iris,smoothstep(.578,.631,r));
      iris=mix(iris,vec3(.008,.014,.073),smoothstep(.825,.963,r));
      vec3 white=mix(vec3(.989,.992,1.06),vec3(.586,.557,.816),.58*abs(x*x));
      vec3 eye=mix(iris,white,smoothstep(.953,1.026,r));
      eye*=.538+.462*smoothstep(.012,.27,upper-dy);
      vec2 glint=vec2(nearLock?q.x:-q.x,q.y);
      float shine=1.-smoothstep(.13,.18,length(glint-vec2(-.269,.321)));
      shine+=1.-smoothstep(.049,.09,length(glint-vec2(.373,-.365)));
      eye+=vec3(.103,.146,.225)*smoothstep(.11,.73,q.y)*(1.-smoothstep(.72,.96,r));
      eye=mix(eye,vec3(1.62,1.53,1.64),shine);
      float top=dy-upper;
      float fall=(1.-smoothstep(.75,1.01,abs(dx)));
      float width=(.123-.029*x)*fall+.021;
      float stroke=(1.-smoothstep(width-aa*.71,width+aa*.71,abs(top-.064)))*(1.-smoothstep(.919,1.014,abs(x)));
      for(int i=0;i<3;i++){
        float j=float(i);
        float origin=-.59-.128*j;
        float t=(origin-x)/(.204+.049*j);
        float a=mix(sqrt(1.-origin*origin)*(.813-.08*origin)-.096-.096*origin,-.282+.223*origin*origin-.082*origin,uClose);
        float stem=dy-a-.056-t*(.127-.037*j+.064*t-.153*uClose);
        float l=.116*(1.-clamp(t,0.,1.));
        stroke=max(stroke,smoothstep(-.062,.02,t)*(1.-smoothstep(.79,1.07,t))*(1.-smoothstep(l-.022,l+.017,abs(stem))));
      }
      float tear=(1.-smoothstep(.012,.075+aa*.51,abs(dy-lower)))*fall*(1.-uClose);
      vec3 milk=mix(vec3(.948,.747,.748),vec3(1.035,.832,.829),smoothstep(-.72,.62,dy));
      milk*=1.-.196*exp(-7.5*(top-.114)*(top-.114))*fall;
      vec3 colour=mix(milk,eye,rim);
      colour=mix(colour,vec3(.31,.113,.162),tear*.69);
      colour=mix(colour,vec3(.015,.007,.029),stroke);
      diffuseColor.rgb=mix(diffuseColor.rgb,colour,cover);
      normal=normalize(mix(normal,normalize(vLid),.971*cover));
      roughnessFactor=mix(roughnessFactor,.84-.321*rim,cover);
      metalnessFactor*=1.-cover;
      totalEmissiveRadiance+=rim*cover*(eye*.09+.22*shine);
    }
  }
`;

const shell=`
  vec3 bind=vShell*.001;
  float tail=vRegion.b;
  float organza=vRegion.g;
  float iridescent=clamp(.8*tail+.91*organza+.36*vRegion.a,0.,1.);
  float rim=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
  float beat=.5+.5*sin(13.*rim+21.*bind.z+1.04*uDrift+5.*bind.y);
  vec3 nacre=mix(vec3(.485,.853,1.),vec3(.984,.537,.942),beat);
  float band=sin(bind.y*25.3+bind.z*7.15+.39*uDrift)+cos(bind.y*7.1+bind.z*19.5-.28*uDrift);
  float streak=smoothstep(1.43,2.,band);
  vec3 total=diffuseColor.rgb;
  float tint=iridescent*(.081+.312*rim*rim+.126*streak);
  diffuseColor.rgb=mix(total,nacre*sqrt(max(total,vec3(.01)))*1.121,tint);
  float base=mix(.68,.38,smoothstep(.306,.411,bind.y));
  roughnessFactor=mix(mix(roughnessFactor,base,.764),mix(.438,.276,organza),iridescent);
  metalnessFactor=mix(.021,.229,iridescent);
  totalEmissiveRadiance+=nacre*(.022*streak+.057*rim)*iridescent;
`;

export function seaSilk(mat,clock,blink){
 const fields='varying vec3 vShell,vLid;varying vec4 vRegion;\n';
 mat.customProgramCacheKey=()=> 'ondine-tide';
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{uClose:blink,uDrift:clock});
   shader.vertexShader=fields+'attribute vec4 _zone;\n'+shader.vertexShader.replace('#include <skinnormal_vertex>',`
     #include <skinnormal_vertex>
     vShell=position*1000.-vec3(8.,553.,-295.);
     vRegion=_zone;
     vec3 n=vShell.x<32.?vec3(-.41,-.394,.822):vec3(.976,-.165,.134);
     vec3 radial=vShell-(vShell.x<32.?vec3(-8.,248.,766.):vec3(80.,269.,720.));
     vLid=normalMatrix*mat3(skinMatrix)*(n+.013*radial);
   `);
   shader.fragmentShader=fields+'uniform float uClose,uDrift;\n'+shader.fragmentShader.replace(
     '#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+shell+eyes);
 };
}
