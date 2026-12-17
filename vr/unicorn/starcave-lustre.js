// The small creatures share a draw per species and resolution. Every
// instance supplies its own phase, attention, pose, iris and coat colour.
import * as T from 'three';

const owl=`
  float side=sign(which),partID=abs(which);
  if(partID<.5)return;
  float breath=.011*sin(phase*.421)+.014*energy*sin(phase);
  p.y+=breath;
  if(partID<2.5){
    if(partID>1.5){
      float lid=palette.w;
      float brow=abs(abs(p.x)-.153);
      p.y=.758+breath+(p.y-.758-breath)*lid+(1.-lid)*(.97*brow*brow-.009);
      p.z-=(1.-lid)*.033;
    }
    vec3 base=vec3(.0,.718,.026);
    p-=base;
    hinge(p.xy,n.xy,.117*sin(phase*.313)+.108*energy);
    hinge(p.yz,n.yz,alive.w);
    hinge(p.zx,n.zx,alive.z);
    p+=base;
  }else if(partID<3.5){
    vec3 base=vec3(.237*side,.531,-.04);
    p-=base;
    float flutter=smoothstep(.17,.87,sin(phase*.49));
    float hold=.113+(.284+.249*sin(phase*3.18))*flutter;
    hinge(p.xy,n.xy,side*(.071+.039*sin(phase)+energy*hold));
    hinge(p.yz,n.yz,.081*energy*cos(phase*3.18));
    p+=base;
  }else if(partID>5.5){
    p.y+=.067*sin(phase*.687)*smoothstep(.194,.581,-p.z);
  }
`;
const koi=`
  // Fans hinge at their roots before the wave travels down the spine.
  if(abs(which)>.5){
    vec3 base=vec3(which*.151,-.031,.111);
    p-=base;
    hinge(p.xy,n.xy,which*(.261+.331*sin(phase*.661)));
    p+=base;
  }
  float travel=clamp((.51-p.z)*.561,0.,1.);
  float angle=travel*(.247+.071*energy)*sin(phase-4.531*travel);
  p.z-=.364;
  hinge(p.zx,n.zx,angle);
  p.z+=.364;
  p.y+=.063*travel*travel*sin(phase*.941-travel*3.64);
`;
const fly=`
  if(abs(which)>.5){
    float side=sign(which),rear=abs(which)-1.;
    p.x-=.029*side;
    p.y-=.031;
    float angle=.237+.611*sin(phase-.873*rear-1.74*abs(p.x));
    hinge(p.xy,n.xy,angle*side);
    p.x+=.029*side;
    p.y+=.031;
  }else if(p.z<.0){
    p.y+=.083*smoothstep(.02,.381,-p.z)*sin(.136*phase);
  }
`;

const chart=`
  varying vec4 paint;
  varying vec4 hue;
`;

const feather=`
  if(mark>.5&&mark<3.5){
    vec3 pigment=base;
    if(mark<2.5){
      float lightness=max(base.r,max(base.g,base.b));
      pigment=mix(base,mix(base*coat,coat*lightness,.773),.841);
      pigment=mix(pigment,base,.71*smoothstep(.62,.891,min(base.g,base.r)));
    }
    float strand=chart.x*178.+.247*cos(chart.y*27.+chart.x*38.);
    float detail=1.-smoothstep(.23,.72,fwidth(strand));
    float fine=.153*sin(6.28318*strand)+.071*cos(13.47*strand-17.42*chart.y);
    pigment*=1.+fine*detail;
    if(mark<1.5||mark>2.5){
      // Overlapping rows of tiny scallops, softer on the ivory bib.
      vec2 tiles=vec2(32.,13.)*vec2(chart.x,1.-chart.y);
      float row=floor(tiles.y);
      float x=fract(tiles.x+.5*mod(row,2.)+.193*sin(row*13.75))-.5;
      float d=fract(tiles.y)-.817+1.742*x*x;
      float edge=1.-smoothstep(.0,.213,abs(d));
      float strength=1.-smoothstep(.06,.34,length(fwidth(tiles)));
      float fluffy=sin(11.423*chart.y+2.47*cos(14.52*chart.x));
      pigment*=1.+.073*fluffy;
      float contour=smoothstep(.046,.231,chart.y)*(1.-smoothstep(.76,.951,chart.y));
      contour*=mark<1.5?.91:.51;
      pigment=mix(pigment,pigment*vec3(.54,.541,.687),.37*contour*strength*edge);
      pigment+=mix(coat,vec3(1.),.49)*.093*strength*contour*(1.-smoothstep(.0,.117,abs(d+.13)));
    }
    if(mark>1.5&&mark<2.5){
      float line=1.-smoothstep(.003,.039,abs(sin(12.56637*(chart.x+.009*sin(chart.y*6.28318)))));
      pigment+=vec3(.317,.217,.186)*line*detail;
      float lip=smoothstep(.756,.797,chart.y+.073*sin(6.28*chart.x));
      pigment=mix(pigment,mix(coat,vec3(1.),.66),lip*.253);
    }
    if(mark<1.5)pigment*=.742+.319*chart.y;
    base=pigment;
  }
`;
const scales=`
  if(mark>4.5&&mark<5.5){
    float a=chart.x*6.28318;
    float along=chart.y;
    float patchwork=.5+.19*sin(a*3.+along*17.)+.167*sin(31.*along+2.*cos(2.*a))+.17*cos(6.*a-12.*along);
    float spot=smoothstep(.469,.574,patchwork);
    vec3 pearl=mix(vec3(.347,.377,.657),vec3(.856,.926,.997),.61-.39*sin(a));
    base=mix(pearl,coat,.213+.787*spot);
    base=mix(base,vec3(1.,.626,.146),.723*smoothstep(.744,.879,patchwork));
    vec2 grid=vec2(chart.x*22.,along*18.);
    vec2 tile=vec2(fract(grid.x+.5*mod(floor(grid.y),2.))-.5,fract(grid.y));
    float lip=tile.y-.788+.913*tile.x*tile.x;
    float aa=max(.014,.677*length(fwidth(grid)));
    float detail=(1.-smoothstep(.086,.664,aa))*smoothstep(.21,.416,along);
    float edge=(1.-smoothstep(.014,.061+aa,abs(lip)))*detail;
    base*=1.+detail*.147*cos(5.14*lip)-edge*.272;
    base+=edge*mix(vec3(1.,.82,.5),vec3(.317,.891,1.),chart.y)*.481;
  }
`;
const glass=`
  if(mark>5.5){
    float web=chart.x+.019*cos(12.*chart.y+6.*chart.x);
    float rays=(mark>6.5?5.:13.)*web;
    float aa=.071+.5*fwidth(rays);
    float lines=(1.-smoothstep(.0,aa,abs(fract(rays)-.5)))*(1.-smoothstep(.08,.39,aa));
    float dusk=.5+.5*sin(11.*chart.y+13.*web);
    vec3 gilt=vec3(1.,.694,.201);
    vec3 shimmer=mix(coat,vec3(.127,.714,1.),.671*chart.y);
    base=mix(base,shimmer,.686)*(.346+.31*dusk);
    if(mark>6.5){
      float membrane=16.*chart.y+.754*sin(13.47*web+6.1*chart.y);
      float lace=abs(fract(membrane)-.5);
      float width=.046+fwidth(membrane)*.5;
      float reach=(1.-smoothstep(.011,width,lace))*(1.-smoothstep(.091,.47,width));
      float stain=.5+.5*cos(31.97*web+5.*chart.y);
      base=mix(shimmer,vec3(.047,.117,.461),.369+.353*stain);
      base=mix(base,vec3(.026,.004,.162),.743*max(lines,reach));
      base+=gilt*(.491*reach+.557*lines);
      base=mix(base,gilt,.849*smoothstep(.43,.446,abs(chart.x-.5)));
    }else{
      base+=gilt*(.426*lines+.286*smoothstep(.859,.984,chart.y));
    }
  }
`;

const eyes=`
  if(mark>3.5&&mark<4.5){
    vec2 p=chart;
    float r=length(p);
    float a=atan(p.y,p.x);
    float aa=clamp(.551*length(fwidth(p)),.006,.19);
    float rays=.148*sin(59.*a+1.437*cos(25.*r))+.094*sin(142.*a-4.87*r);
    float burst=rays*(1.-smoothstep(.012,.074,aa));
    vec3 iris=mix(coat,irisGold,.759-.191*p.y);
    iris*=.573-.416*p.y+burst;
    iris+=irisGold*.279*(1.-smoothstep(.0,.091+aa,abs(r-.814)));
    vec3 graphite=vec3(.003,.001,.018);
    vec3 pupil=graphite+vec3(.057,.046,.084)*smoothstep(.23,.591,p.y);
    vec3 glass=mix(iris,graphite,smoothstep(.837-aa,.877+aa,r));
    float span=length(p-vec2(.0,.101));
    glass=mix(pupil,glass,smoothstep(pupilRadius-aa,pupilRadius+aa,span));
    float glint=1.-smoothstep(.193-aa,.195+aa,length(p-vec2(-.249,.347)));
    float star=1.-smoothstep(.083-aa,.086+aa,length(p-vec2(.34,-.263)));
    vec3 pearl=vec3(.863,.927,1.)*(glint*1.31+star*.914);
    glass+=pearl+.117*vec3(.513,.67,.993)*exp(-16.*dot(p-.19,p-.19));
    base=mix(graphite,glass,smoothstep(.074,.491,hue.a));
  }
`;

export function lustre(kind){
  const bend=[owl,koi,fly][kind];
  const iris=['vec3(.942,.349,.054)','vec3(1.,.69,.24)','vec3(.223,.979,.994)'][kind];
  const cornea='vec3 irisGold='+iris+'; float pupilRadius='+(kind===0?'.647':'.704')+';\n';
  const details=[feather,scales+glass,glass][kind]+cornea+eyes;
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.411,metalness:.109});
  mat.customProgramCacheKey=()=> 'cave-animal-'+kind;
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=chart+`
      attribute vec3 part;
      attribute vec4 alive,palette;
      void hinge(inout vec2 p,inout vec2 n,float angle){
        float c=cos(angle),s=sin(angle);
        mat2 axis=mat2(c,s,-s,c);
        p=axis*p;n=axis*n;
      }
      void animateAnimal(inout vec3 p,inout vec3 n){
        float which=part.x;
        float phase=alive.x,energy=alive.y;
        `+bend+`
      }
`+shader.vertexShader.replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        vec3 localAnimal=position;
        animateAnimal(localAnimal,objectNormal);`).replace('#include <begin_vertex>',`
        vec3 transformed=localAnimal;
        paint=vec4(uv,part.y,part.z);
        hue=vec4(palette.rgb,part.y==4.?palette.w:alive.y);
        `);
    shader.fragmentShader=chart+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float mark=paint.z;
        vec3 coat=hue.rgb;
        vec2 chart=paint.xy;
        vec3 base=diffuseColor.rgb;
        `+details+`
        diffuseColor.rgb=base;`).replace('#include <opaque_fragment>',`
        vec3 gaze=normalize(vViewPosition);
        float rim=pow(1.-abs(clamp(dot(gaze,normal),-1.,1.)),2.);
        float pearl=.5+.5*cos(8.*normal.y+3.31*normal.x+5.*chart.y);
        vec3 facing=reflect(-gaze,normal);
        float spark=pow(max(0.,dot(facing,normalize(vec3(-.31,.772,.69)))),14.);
        outgoingLight*=.871;
        outgoingLight+=diffuseColor.rgb*(.129+paint.w*(.61+.713*hue.w));
        outgoingLight+=rim*mix(coat,vec3(.531,.749,.986),pearl)*(.211+paint.w);
        outgoingLight+=spark*vec3(.517,.361,.414)*(.177+paint.w);
        if(mark>3.5&&mark<4.5)outgoingLight=diffuseColor.rgb*.94+outgoingLight*.206;
        if(mark>4.5)outgoingLight+=vec3(.087,.173,.271)*pearl*(.477+rim);
        #include <opaque_fragment>`);
  };
  return mat;
}
