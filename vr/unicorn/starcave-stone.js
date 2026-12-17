// Moonstone polished by footfall, slate girders and exposed basalt.
// All terrain detail follows local XYZ so neither eye sees it sliding.
import * as T from 'three';
import {layers,relief} from './botanic-ground.js?v=pomelo49';
const {min,max,floor,ceil}=Math;

function occlusion(art){
  const n=art.low?640:896,k=n/205,values=new Uint8Array(n*n).fill(255);
  const m=new T.DataTexture(values,n,n,T.RedFormat);
  m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true;
  art.shade=(x,z,r,w)=>{
    const a=(x+102.5)*k-.5,b=(z+107.5)*k-.5,reach=max(1,r*k);
    const lo=max(0,floor(a-reach)),hi=min(n-1,ceil(a+reach));
    for(let j=max(0,floor(b-reach));j<=min(n-1,ceil(b+reach));j++){
      for(let i=lo;i<=hi;i++){
        const d=max(0,1-((a-i)**2+(b-j)**2)/(reach*reach));
        const p=j*n+i;
        values[p]=min(values[p],255*(1-w*d*d));
      }
    }
  };
  return m;
}

const filigree=`
  float lineIn(float d,float width,float aa){return 1.-smoothstep(width-aa,width+aa,d);}
  float brass(vec2 p){
    float side=abs(p.x);
    float aa=min(.11,max(fwidth(p.x),fwidth(p.y))*.73);
    float rib=abs(side-1.734);
    float band=abs(side-1.448);
    float lobes=abs(band-.117*sin(p.y*4.712));
    float narrow=lineIn(rib,.023,aa);
    float thread=lineIn(abs(side-1.649),.011,aa);
    float interlace=lineIn(lobes,.017,aa);
    vec2 d=vec2(p.x,mod(p.y+2.,4.)-2.);
    float ring=length(d);
    float a=atan(d.x,d.y+.0001);
    float shadow=max(max(narrow,thread),interlace);
    shadow=max(shadow,lineIn(abs(ring-.751),.021,aa));
    shadow=max(shadow,lineIn(abs(ring-.917),.018,aa));
    float ray=abs(ring-.291-.282*cos(a*8.));
    shadow=max(shadow,lineIn(ray,.019,aa));
    shadow=max(shadow,lineIn(abs(ring-.13),.027,aa));
    return shadow;
  }
`;

export function moonstone(art){
  const {gem,riverArt:maps={}}=art;
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.685,transparent:true});
  const contact=occlusion(art);
  Object.assign(m,{ash:maps.soil,tiles:maps.slate,opal:maps.marble,contact,rock:maps.granite,mat:maps.turf,chip:gem});
  m.onBeforeCompile=q=>{
    for(const [name,map] of Object.entries({soil:maps.soil,tiles:maps.slate,opal:maps.marble,touch:contact,granite:maps.granite,matgrass:maps.turf,stars:gem}))
      q.uniforms[name]={value:map||gem};
    const header='varying vec3 aurora,stone,clearance,incline;\n';
    q.vertexShader=header+'attribute vec3 glow,route;\n'+q.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      aurora=glow;stone=position;clearance=route;incline=normal;
    `);
    q.fragmentShader=header+'uniform sampler2D soil,tiles,opal,touch,granite,matgrass,stars;\n'+layers+filigree+
      q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p=stone.xz;
        vec3 w=angles(normalize(incline));
        vec3 boulder=overlap(granite,stone*.261,w);
        vec3 soilFace=texture2D(soil,turn(p)*.531).rgb;
        vec3 moss=texture2D(matgrass,p*.371).rgb;
        vec3 marble=texture2D(opal,p*.297).rgb;
        vec3 slab=texture2D(tiles,turn(p)*.274).rgb;
        float stepOver=1.-smoothstep(.9,2.72,clearance.x+.263*soilFace.r-.238*boulder.g);
        float bed=1.-smoothstep(.3,3.1,clearance.y);
        float shadow=texture2D(touch,(p+vec2(102.5,107.5))/205.).r;
        float hollow=1.-smoothstep(.47,.951,clearance.z+.17*soilFace.b);
        float glade=smoothstep(.71,2.436,clearance.x)*smoothstep(.16,.83,moss.g+.33*soilFace.r-.12*bed);
        vec3 wet=boulder*vec3(.211,.263,.57)+soilFace*vec3(.036,.153,.241);
        vec3 grotto=vColor.rgb*(.361+1.37*boulder.r+.861*soilFace.g);
        grotto=mix(grotto,wet,.43*bed);
        vec3 streak=marble*.337+slab*.681+soilFace*.193;
        vec3 road=vColor.rgb*(.489+1.6*streak.g)+streak*vec3(.051,.061,.121);
        vec3 color=mix(grotto,road,stepOver);
        color=mix(color,moss*vec3(.133,.271,.213),.523*glade);
        color=mix(color,wet,.5*hollow);
        color*=shadow;
        vec2 pavers=vec2(p.x-1.66*sin((p.y-17.)*.145),p.y-17.);
        float edge=1.-smoothstep(1.92,2.177,abs(pavers.x));
        float walk=smoothstep(-.21,.161,pavers.y)*(1.-smoothstep(31.92,32.27,pavers.y))*edge;
        float band=brass(pavers);
        float plank=1.-smoothstep(.039,.053,abs(mod(pavers.y+2.,4.)-2.));
        vec3 dark=marble*vec3(.14,.134,.295)+vec3(.023,.014,.061);
        vec3 gem=marble*vec3(.279,.257,.531)+vec3(.061,.076,.217);
        vec3 deck=mix(gem,dark,smoothstep(1.147,1.271,abs(pavers.x)));
        deck=mix(deck,vec3(.18,.177,.334),plank*.4);
        color=mix(color,deck,walk);
        float gold=band*walk*(1.-smoothstep(.023,.118,fwidth(stone.z)));
        diffuseColor.rgb=mix(color,vec3(.81,.474,.167),gold);
        // Derive the grain directly from the relief map. Screen-space
        // derivatives of the full mix produced two-pixel squares in VR.
        vec2 grainUV=turn(p)*.531;
        vec2 delta=vec2(.0033,0.);
        vec2 relief=vec2(texture2D(soil,grainUV+delta.xy).g,texture2D(soil,grainUV+delta.yx).g)-soilFace.g;
        relief=vec2(relief.x*.889+relief.y*.458,relief.y*.889-relief.x*.458);
        relief*=mix(1.131,.241,walk)*(1.-smoothstep(.013,.067,fwidth(stone.z)));
        vec3 normalGrain=vec3(relief.x,.0,relief.y);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(normal-mat3(viewMatrix)*normalGrain);
      `)
        .replace('#include <opaque_fragment>',`
        if(stone.y<-.483)discard;
        vec3 seams=texture2D(stars,stone.xz*.22).rgb;
        vec3 chip=seams;
        outgoingLight=outgoingLight*(.791+.131*seams.g+.147*chip.g)+aurora*(.37+.413*boulder.b);
        outgoingLight+=vec3(.086,.241,.691)*.061*smoothstep(.21,.81,seams.g);
        outgoingLight+=vec3(.28,.61,.93)*pow(chip.g,14.)*.227;
        outgoingLight+=vec3(.08,.412,.819)*pow(1.-smoothstep(-.49,-.26,stone.y),2.);
        outgoingLight+=vec3(.683,.316,.107)*gold*.81;
        diffuseColor.a=1.-smoothstep(32.,73.,length(cameraPosition.xz-stone.xz));
        #include <opaque_fragment>`);
  };
  return m;
}

export function basalt({gem,riverArt:maps={}}){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide,transparent:true});
  m.forceSinglePass=true;
  Object.assign(m,{bedrock:maps.cliff,grain:maps.granite});
  m.onBeforeCompile=q=>{
    q.uniforms.wall={value:maps.cliff||gem};
    q.uniforms.quartz={value:maps.granite||gem};
    q.uniforms.veins={value:gem};
    const vars='varying vec3 lava,face;\n';
    q.vertexShader=vars+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lava=position;face=normal;');
    q.fragmentShader=vars+'uniform sampler2D wall,quartz,veins;\n'+layers+
    q.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 w=angles(normalize(face));
      vec3 surface=overlap(wall,lava*.183,w);
      vec3 joint=overlap(quartz,lava*.341,w);
      vec3 feldspar=overlap(veins,lava*.096,w);
      float frost=pow(feldspar.g,6.);
      float seam=smoothstep(.331,.711,joint.g+surface.b*.181);
      float grain=.571*surface.g+.327*joint.r+.151*surface.r;
      float toe=1.-smoothstep(-1.,3.07,lava.y);
      vec3 deep=vColor.rgb*vec3(.47,.56,.773)*(.396+.94*grain);
      vec3 worn=vColor.rgb*(.61+2.34*surface.b+.693*joint.r)+joint*vec3(.019,.028,.067);
      diffuseColor.rgb=mix(deep,worn,.223+.618*seam+.109*grain);
      diffuseColor.rgb*=1.-.353*toe;
      float tooth=grain*.048;
    `).replace('#include <normal_fragment_maps>',relief)
      .replace('#include <opaque_fragment>',`
        outgoingLight+=diffuseColor.rgb*(.171+.26*seam)+vec3(.003,.008,.044);
        outgoingLight+=vec3(.124,.441,.871)*(.107*frost+.067*pow(seam,5.)+.066*toe);
        diffuseColor.a*=1.-smoothstep(33.,55.,length(lava-cameraPosition));
        #include <opaque_fragment>`);
  };
  return m;
}
