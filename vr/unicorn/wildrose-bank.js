// One regular height grid under every interaction. The vegetation samples
// these exact triangles. The narrower stream uses its own finer flow grid.
import * as T from 'three';
import {PI,cos,sin,max,min,abs,hypot,s,lerp,ground,waterline,bank,course,pathGap,solids,spans}
  from './wildrose-plan.js?v=falls11';

// A single-channel contact field catches the bottom centimetres of logs,
// trunks and stems. Stored in terrain coordinates so both eyes see the same
// shadow. Nothing is rasterised or read back during the animation.
function contacts(art){
  const n=art.low?768:1024,scale=n/204;
  const data=new Uint8Array(n*n).fill(255);
  const map=new T.DataTexture(data,n,n,T.RedFormat);
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  art.press=(x,z,r,light=.47)=>{
    const u=(x+102)*scale-.5,v=(z+107)*scale-.5;
    const radius=max(1,r*scale);
    const left=max(0,Math.ceil(u-radius)),right=min(n-1,Math.floor(u+radius));
    const bottom=min(n-1,Math.floor(v+radius));
    for(let j=max(0,Math.ceil(v-radius));j<=bottom;j++)for(let i=left;i<=right;i++){
      const d=((i-u)**2+(j-v)**2)/(radius*radius);
      if(d>=1)continue;
      const w=1-d;
      const k=j*n+i;
      data[k]=min(data[k],255*(1-(1-light)*w*w));
    }
  };
  return map;
}

function meadow(art){
  const shade=contacts(art);
  const {grass,river,riverArt:maps={}}=art;
  const mat=new T.MeshStandardMaterial({roughness:.895});
  // These four maps otherwise only live in the shader closure. Keep them
  // on the material so the world's texture-disposal pass sees them too.
  Object.assign(mat,{grassCoverage:maps.turf,leafLitter:maps.soil,soilShadow:shade,fieldTint:grass});
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      meadow:{value:maps.turf||grass},gravel:{value:river},duff:{value:maps.soil||river},
      mountain:{value:maps.granite||river},island:{value:grass},contact:{value:shade}
    });
    const vary='varying vec4 soil;varying vec3 here;varying vec3 slope;\n';
    shader.vertexShader=vary+'attribute vec4 bank;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nsoil=bank;here=position;slope=normal;');
    shader.fragmentShader=vary+`
      uniform sampler2D meadow,gravel,duff,mountain,island,contact;
      vec2 turn(vec2 v){return vec2(.866*v.x-.5*v.y,.5*v.x+.866*v.y);}
      vec3 faces(sampler2D image,vec3 p,vec3 weight){
        vec3 top=texture2D(image,p.xz).rgb;
        vec2 dx=dFdx(p.yx),dy=dFdy(p.yx);
        vec2 ex=dFdx(p.zy),ey=dFdy(p.zy);
        if(weight.y>.987)return top;
        vec3 sideX=textureGrad(image,p.zy,ex,ey).rgb;
        vec3 sideZ=textureGrad(image,p.yx,dx,dy).rgb;
        return weight.x*sideX+weight.y*top+weight.z*sideZ;
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 normalHere=normalize(slope);
      vec3 axis=normalHere*normalHere;
      axis*=axis;
      axis/=max(.0001,axis.x+axis.y+axis.z);
      vec2 p=here.xz;
      // World-space projection switches continuously on the steep western
      // slopes. Never stretch a horizontal turf tile up a rock face.
      vec3 turf=faces(meadow,here*.474,axis);
      vec3 rock=faces(mountain,here*.193,axis);
      vec3 stones=texture2D(gravel,turn(p)*.491).rgb;
      vec3 litter=texture2D(duff,p*.389).rgb;
      vec3 field=texture2D(island,turn(p)*.079).rgb;
      float soft=.5+.25*sin(.317*p.x+.221*p.y)+.25*sin(.153*p.x-.364*p.y);
      float grit=dot(stones,vec3(.23,.64,.13));
      float lee=.7+.3*smoothstep(.06,.311,field.g);
      float clearing=clamp(soft*.61+field.g*2.16-.11,0.,1.);
      float overhang=1.-smoothstep(.61,.879,normalHere.y+.11*(turf.r-.33));
      float dry=smoothstep(.053,.257,litter.r+.031*turf.r-.076*soft);
      float bank=1.-smoothstep(.081,2.16+.661*soft,soil.z+.837*grit);
      float wet=1.-smoothstep(.017,.421,soil.w+.14*litter.r);
      float tread=smoothstep(.171,.819,soil.x+grit*.341+.417*litter.r-.19*turf.g);
      vec3 blades=turf*mix(vec3(.27,.45,.19),vec3(.723,1.136,.311),clearing);
      blades=mix(blades,litter*vec3(1.11,.93,.68),dry*.24);
      vec3 dirt=mix(litter*vec3(1.61,1.43,1.26),stones*vec3(1.53,1.24,1.12),.21);
      vec3 trail=mix(blades,dirt,tread);
      vec3 mud=mix(stones*vec3(.817,.936,.913),litter*vec3(.86,.924,.776),.271);
      vec3 color=mix(trail,mud,bank);
      vec2 nook=p-vec2(-46.7,33.);
      float nest=length(vec2(dot(nook,vec2(-.9475,-.3198)),.817*dot(nook,vec2(.3198,-.9475))+.271));
      float hollow=1.-smoothstep(2.27,4.43,nest+.983*(litter.r-.14));
      vec3 roots=mix(litter*vec3(1.23,.871,.621),blades,.261);
      color=mix(color,roots,hollow);
      float pads=texture2D(contact,(p+vec2(102.,107.))/204.).r;
      color*=pads*(.514+.486*smoothstep(.731,3.47,nest));
      color=mix(color,rock*vec3(.781,.861,.711),overhang);
      color*=mix(.583,1.,soil.y)*lee*mix(1.,.39,wet);
      color*=.861+.21*soft+.441*field.g;
      diffuseColor.rgb=color;
      float tooth=dot(color,vec3(.371,.537,.092))*mix(.047,.027,tread);
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      // The relief follows the same projection and colour masks, including
      // the pebbles emerging through a wet boot track.
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 a=cross(dy,normal),b=cross(normal,dx);
      float det=dot(dx,a);
      float nearDetail=1.-smoothstep(.017,.137,max(length(dx),length(dy)));
      vec3 gradient=sign(det)*(dFdx(tooth)*a+dFdy(tooth)*b);
      normal=normalize(normal-gradient*nearDetail/max(1.e-7,abs(det)));
    `);
  };
  return mat;
}

function springWater(art,geo,state){
  const {river,sky,riverArt:maps={}}=art;
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{
      clock:state.clock,moon:state.night,panorama:{value:sky},
      pebbles:{value:river},ripples:{value:maps.current||river}
    },
    vertexShader:`attribute vec4 current;attribute vec2 water;
      varying vec4 stream;varying vec3 world;varying vec2 whitewater;
      uniform float clock;
      void main(){
        stream=current;whitewater=water;
        vec3 p=position;
        float phase=dot(p.xz,current.xy)-clock*1.137;
        float amplitude=(.007+.039*water.x)*smoothstep(.01,.381,current.w);
        p.y+=amplitude*(sin(4.7*phase+.71*cos(p.x*3.19))+.34*cos(11.*p.z+clock*6.));
        world=p;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec4 stream;varying vec3 world;varying vec2 whitewater;
      uniform sampler2D panorama,pebbles,ripples;
      uniform float clock,moon;
      void main(){
        vec2 p=world.xz,flow=stream.xy;
        float depth=stream.w,rapids=whitewater.x;
        float time=clock*.216;
        // Two offset flows cross-fade before a local eddy can stretch.
        float phase=fract(time),next=fract(time+.5);
        float weight=abs(2.*phase-1.);
        vec2 slide=flow*(.34+.117*rapids);
        vec2 uv=p*vec2(.241,.183);
        vec3 q=texture2D(ripples,uv-slide*phase).rgb;
        vec3 r=texture2D(ripples,uv-slide*next).rgb;
        vec3 signal=mix(q,r,weight);
        vec3 detail=texture2D(ripples,p*.649-time*vec2(.084,.277)).rgb;
        vec2 h=(signal.xy-.5)*(.319+.267*rapids)+(detail.xy-.5)*.119;
        vec3 ray=normalize(world-cameraPosition);
        vec3 n=normalize(vec3(h.x,1.,h.y));
        vec3 d=reflect(ray,n);
        // A continuous panorama gradient avoids a moving seam on a bend.
        vec2 skyUV=vec2(.5+.15915494*atan(d.x,-d.z),.393+.571*d.y);
        vec2 dx=dFdx(skyUV),dy=dFdy(skyUV);
        dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
        vec3 reflection=textureGrad(panorama,skyUV,dx,dy).rgb;
        float seam=smoothstep(.0,.013,min(skyUV.x,1.-skyUV.x));
        reflection=mix(vec3(.45,.67,.74),reflection,seam);
        float view=clamp(dot(-ray,n),0.,1.);
        float fresnel=.047+.817*pow(1.-view,4.);
        float sun=pow(max(0.,dot(d,normalize(vec3(-.387,.346,.851)))),124.);
        // Sediment, submerged stones and a moving caustic network.
        vec2 below=p+.27*h+depth*.316*ray.xz;
        vec3 gravel=texture2D(pebbles,.456*below).rgb;
        float caustic=pow(max(0.,1.-6.*abs(signal.b-.641)),4.);
        float foam=signal.b*.76+detail.b*.24;
        float fog=smoothstep(-.13,1.52,depth);
        vec3 pool=mix(gravel*vec3(.591,.771,.727),vec3(.012,.166,.176),fog);
        pool+=vec3(.021,.064,.067)*(caustic*.771+.841*detail.b);
        vec3 base=mix(pool,reflection*(.67+.221*signal.b),fresnel);
        base+=sun*vec3(1.,.951,.783)*1.83;
        float edge=1.-smoothstep(-.017,.127,depth+.079*signal.b);
        float broken=smoothstep(.417,.819,foam+.263*rapids);
        float filaments=smoothstep(.691,.884,signal.b+.31*detail.b);
        float bubble=clamp(.865*rapids*broken+.49*broken*filaments+
          .57*edge*filaments-.113+.087*rapids,0.,.981);
        vec3 froth=mix(vec3(.317,.637,.668),vec3(.913,.971,.976),detail.b);
        vec3 col=mix(base,froth,bubble)*whitewater.y;
        col*=mix(vec3(1.),vec3(.293,.463,.779),moon);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  return new T.Mesh(geo,mat);
}
function riverbed(parent,art,state){
  const step=art.low?.497:.359,m=Math.ceil(128/step),n=Math.ceil(157/step);
  const p=[],f=[],white=[],indices=[];
  const keys=new Int32Array((m+1)*(n+1)).fill(-1);
  for(let j=0;j<=n;j++){
    const z=-75+j*step,across=course(z);
    const turn=(course(z+.23)-course(z-.23))/.46;
    for(let i=0;i<=m;i++){
      const x=-65+i*step;
      const gap=bank(x,z);
      if(gap>1.643)continue;
      const k=j*(m+1)+i;
      keys[k]=p.length/3;
      const y=ground(x,z,gap);
      const surface=lerp(-.21,waterline(z),s(hypot(x,z+5),6.11,12.04));
      const tributary=(z>-26&&z<-12||z>22&&z<35)?s(abs(x-across),3.49,7):0;
      const dx=lerp(turn,x<across?1:-1,tributary),dz=1-tributary;
      const unit=1/max(.1,hypot(dx,dz));
      p.push(x,surface,z);f.push(dx*unit,dz*unit,gap,surface-y);
      let shade=1;
      for(const q of spans){
        const width=q.axis?abs(x-q.x):abs(z-q.z);
        const length=q.axis?abs(z-q.z):abs(x-q.x);
        if(length<q.len)shade=min(shade,.431+.569*s(width,q.half-.37,q.half+1.97));
      }
      const fall=x<-9&&x>-24?1-s(abs(z+56),1.14,3.73):0;
      white.push(max(fall,.173*(1-s(abs(z-15),4.31,9.17))),shade);
      if(i&&j){
        const a=keys[k-m-2],b=keys[k-m-1],c=keys[k-1],d=keys[k];
        if(a>=0&&b>=0&&c>=0)indices.push(a,c,b);
        if(b>=0&&c>=0)indices.push(c,d,b);
      }
    }
  }
  const water=new T.BufferGeometry();
  water.setAttribute('position',new T.Float32BufferAttribute(p,3));
  water.setAttribute('current',new T.Float32BufferAttribute(f,4));
  const spray=new T.Float32BufferAttribute(white,2);
  water.setAttribute('water',spray);water.setIndex(indices);
  // Precompute a downstream wake and an occluded island from each real
  // stone in the stream. No render target or depth texture in either eye.
  state.wakes=poses=>{
    for(const row of poses)for(const [x,y,z,size] of row){
      const h=waterline(z);
      if(y+size[1]<h||y-size[1]>h||bank(x,z)>size[0]+1.713)continue;
      const w=.481*(size[0]+size[2]);
      for(let i=0;i<spray.count;i++){
        const dz=p[3*i+2]-z;
        if(dz< -1.71*w||dz>3.47*w)continue;
        const dx=p[3*i]-x;
        if(abs(dx)>2.311*w)continue;
        const across=dx*f[4*i+1]-dz*f[4*i];
        const along=dz*f[4*i+1]+dx*f[4*i];
        const lee=hypot(across,along<0?along:.431*along);
        const radius=hypot(dx,dz);
        const amount=(1-s(lee,.77*w,1.614*w))*(1-s(abs(across),1.21*w,1.84*w));
        spray.setX(i,max(spray.getX(i),amount));
        spray.setY(i,min(spray.getY(i),.37+.63*s(radius,.67*w,1.431*w)));
      }
    }
    state.wakes=null;
  };
  const pool=springWater(art,water,state);pool.name='Wildrose river';parent.add(pool);
}

export function shores(parent,art,state){
  const {grass,river,low}=art,n=low?151:213,side=204;
  const land=new T.PlaneGeometry(side,side,n,n);
  land.rotateX(-PI/2);land.translate(0,0,-5);
  const p=land.attributes.position,attributes=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),gap=bank(x,z),d=hypot(x,z+5),y=ground(x,z,gap);
    const water=lerp(-.21,waterline(z),s(d,6.11,12.04));
    p.setY(i,y);
    const lane=pathGap(x,z),noise=.17*sin(.421*x+.611*z)+.28*cos(.735*x-.471*z);
    const path=s(d,5.62,10.11)*(1-s(lane,.371,1.87+noise));
    let shade=1;
    for(const [a,b,w] of solids){
      const dd=(x-a-.116*w)**2+(z-b+.291*w)**2;
      if(dd>w*w*13)continue;
      shade=min(shade,.24+.76*s(dd,.01,w*w*13));
    }
    const cavern=(x+13.22)**2+((z+65)*1.71)**2;
    if(cavern<163)shade*=.26+.74*s(cavern,22,153);
    attributes.push(path,shade,gap,y-water);
  }
  land.computeVertexNormals();
  land.setAttribute('bank',new T.Float32BufferAttribute(attributes,4));
  for(const t of [grass,river]){
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?2:6;t.needsUpdate=true;
  }
  const field=new T.Mesh(land,meadow(art));
  field.name='Woodland trails';field.receiveShadow=true;parent.add(field);
  riverbed(parent,art,state);
}
