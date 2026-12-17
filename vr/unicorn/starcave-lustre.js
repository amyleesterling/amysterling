// The small creatures share a draw per species and resolution. Every
// instance supplies its own phase, attention, pose, iris and coat colour.
import * as T from 'three';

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

const bough=`
  if(mark>.5 && mark<2.5){
    // All angular frequencies are whole turns so the grain closes around
    // the branch. Light wood curls around a knot below the left foot.
    float a=6.2831853*chart.x;
    float y=chart.y;
    float knot=length(vec2(1.8*sin(a*.5+.29),6.6*(y-.39)));
    float s=sin(3.*a+6.9*y+1.6*sin(4.3*y));
    float g=a+.093*s+.052*sin(a*6.-y*8.)+.02*cos(16.*y+a*4.);
    if(mark>1.5)g+=.097*sin(21.*knot)*exp(-2.7*knot);
    float grain=sin(g*26.+.7*sin(7.*g+16.*y));
    float v=1.-smoothstep(.04,.41,fwidth(g)*4.);
    float fissure=pow(max(.0,.42-.58*grain),4.)*v;
    float fine=sin(96.*g+1.2*sin(34.*y))*(1.-smoothstep(.04,.31,fwidth(g)*12.));
    base*=1.17+.19*sin(11.*g)+.19*grain*v-.49*fissure+.124*fine;
    base+=vec3(.085,.034,.009)*smoothstep(.55,.95,grain)*v;
    if(mark>1.5){
      float x=abs(y-.5);
      float grip=exp(-404.*(x-.11)*(x-.11))*smoothstep(.21,.97,sin(a));
      base*=1.-.67*grip;
    }
  }
  if(mark>2.5){
    float rib=abs(chart.x-.5);
    base=mix(base,coat,.15*chart.y);
    base+=.19*vec3(.51,.99,.87)*exp(-42.*rib);
    base+=.097*vec3(.36,.8,.64)*cos(46.*(chart.y-.34*rib));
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
  const bend=['',koi,fly][kind];
  const iris=['vec3(.942,.349,.054)','vec3(1.,.69,.24)','vec3(.223,.979,.994)'][kind];
  const cornea='vec3 irisGold='+iris+'; float pupilRadius='+(kind===0?'.647':'.704')+';\n';
  const details=kind===0?bough:(kind===1?scales+glass:glass)+cornea+eyes;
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
        float bark=mark>.5&&mark<2.5?.14:1.;
        outgoingLight+=rim*mix(coat,vec3(.531,.749,.986),pearl)*(.211+paint.w)*bark;
        outgoingLight+=spark*vec3(.517,.361,.414)*(.177+paint.w)*bark;
        if(mark>3.5&&mark<4.5)outgoingLight=diffuseColor.rgb*.94+outgoingLight*.206;
        if(mark>4.5)outgoingLight+=vec3(.087,.173,.271)*pearl*(.477+rim);
        #include <opaque_fragment>`);
  };
  return mat;
}
