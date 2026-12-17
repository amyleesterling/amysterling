// The baby planets are their own little globes. Their moving cloud
// tops, granite crust and ocean currents share the cave's two scans.
import * as T from 'three';
import {Inlay,champagne,pearl,gold} from './ornaments.js?v=opal5';
import {layers} from './botanic-ground.js?v=pomelo49';
const V=(...a)=>new T.Vector3(...a),{PI,sin,cos,max}=Math,tau=PI*2;
const apricot=0xffb77e,opal=0x9ffaff,coral=0xfe678c,plum=0x411453;

export function globeMaterial({riverArt:maps={},gem},kind,clock){
  const body=new T.MeshStandardMaterial({roughness:.391,metalness:.079});
  const setting={value:kind};
  body.cloud=maps.current;body.continent=maps.granite;
  body.userData.world=setting;
  body.onBeforeCompile=q=>{
    Object.assign(q.uniforms,{weather:clock,kind:setting,jet:{value:maps.current||gem},continent:{value:maps.granite||gem}});
    const vars='varying vec3 latitude;\n';
    q.vertexShader=vars+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n latitude=normal;');
    q.fragmentShader=vars+'uniform sampler2D jet,continent;uniform float weather,kind;\n'+layers+
      q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p=normalize(latitude);
        vec3 w=angles(p);
        float time=weather*.027;
        vec3 q=overlap(continent,p*.696+vec3(0.,.091,.166),w);
        vec3 a=overlap(jet,p*.372+vec3(time,.014,.281),w);
        vec3 b=overlap(jet,p*.674+vec3(.064+time*.717,.041,0.),w);
        vec3 pos=vec3(p.x,p.y,p.z);
        float f=.41+.124*cos(pos.y*8.25+pos.x*2.7+a.r*3.331);
        float plate=.23*q.r+.27*a.b+.253*b.r+f;
        float coast=smoothstep(.702,.734,plate);
        float beach=1.-smoothstep(.0,.042,abs(plate-.727));
        float snow=smoothstep(.814,.972,abs(pos.y)+.083*(a.g-.43));
        vec3 sea,land,high;
        if(kind<-.5){
          sea=vec3(.239,.147,.511);land=vec3(.553,.266,.631);high=vec3(.737,.631,.996);
        }else if(kind<.5){
          sea=vec3(.018,.067,.398);land=vec3(.013,.523,.709);high=vec3(.437,1.,.831);
        }else if(kind<1.5){
          sea=vec3(.027,.201,.223);land=vec3(.072,.542,.038);high=vec3(.92,.96,.253);
        }else{
          sea=vec3(.414,.024,.105);land=vec3(.934,.123,.031);high=vec3(1.,.683,.159);
        }
        vec3 color=mix(sea,land,coast);
        color=mix(color,high,.73*beach+smoothstep(.879,.991,plate)*.417);
        color*=.819+.351*q.g;
        float storm=smoothstep(.473,.781,.451*a.r+.586*b.b+pos.y*.038);
        float pearly=.67*snow+.53*storm;
        color=mix(color,vec3(.831,.943,1.),min(.891,pearly));
        float face=smoothstep(.421,.951,pos.z+.13*(1.-abs(pos.y))-.47*abs(pos.y+.107));
        color=mix(color,mix(land,high,.373),face*.81);
        diffuseColor.rgb=color;
      `).replace('#include <opaque_fragment>',`
        float edge=pow(1.-abs(clamp(dot(normal,normalize(vViewPosition)),-1.,1.)),2.);
        outgoingLight=.781*outgoingLight+.316*diffuseColor.rgb;
        outgoingLight+=edge*mix(vec3(.134,.517,.711),vec3(.694,.26,.13),step(1.7,kind));
        #include <opaque_fragment>`);
  };
  return body;
}

// Outlines in the dies are miniature brass castings, visible from behind.
function imprint(b,shape,x,y,z,r,color,angle){
  const geo=new T.ExtrudeGeometry(shape,{bevelEnabled:true,bevelSize:.04,bevelThickness:.039,bevelSegments:2,curveSegments:8,depth:.086});
  const size=V(r,r,r);
  b.piece(geo,'nacre',color,V(x,y,z),angle?[angle,0,0]:null,size);geo.dispose();
}
export function charm(b,id,x,y,z,r,color=pearl,angle=0){
  const p=new T.Shape();
  if(id===0){
    p.moveTo(0,-.923);p.bezierCurveTo(.214,-.778,1.022,-.176,.936,.386);
    p.bezierCurveTo(.851,.899,.341,.91,0,.552);
    p.bezierCurveTo(-.341,.91,-.851,.899,-.936,.386);p.bezierCurveTo(-1.022,-.176,-.214,-.778,0,-.923);
  }else if(id===1){
    p.moveTo(.366,.949);p.bezierCurveTo(-1.347,.841,-.996,-1.657,.929,-.439);
    p.bezierCurveTo(.031,-.579,-.243,.551,.366,.949);
  }else{
    for(let j=0;j<10;j++){
      const a=tau*j/10,d=j%2?.484:1;
      if(!j)p.moveTo(0,1);else p.lineTo(sin(a)*d,cos(a)*d);
    }
  }
  p.closePath();imprint(b,p,x,y,z,r,color,angle);
}

export function accessories(parent,low){
  const sisters=new Inlay(low),halo=new Inlay(low),bouquet=new Inlay(low);
  for(const k of [-1,1]){
    const x=k*.941,y=k*.239;
    sisters.bead('nacre',k<0?0xadafff:0xffd5a7,x,y,0,.148,.148,.148,null,low?11:18);
    for(let j=0;j<3;j++){
      const u=j*2.41,r=.038+.019*j;
      sisters.bead('nacre',k<0?0xb1bded:apricot,x+r*sin(u),y+r*cos(u),.131,.031,.027,.013,null,7);
    }
  }
  const turn=[PI*.5+.524,.107,-.111];
  for(const [r,w,color] of [[.817,.043,champagne],[.887,.013,coral],[.94,.027,pearl],[1.041,.018,gold]]){
    halo.ring('nacre',color,0,-.013,0,r,w,turn,null,low?28:48);
  }
  for(let j=0;j<9;j++){
    const a=(j-4)*.328;
    const x=.671*sin(a),y=.637*cos(a),z=.19+.041*sin(j*2.7);
    for(let i=0;i<6;i++){
      const p=i*tau/6;
      bouquet.bead('nacre',j%2?0xff93d9:0xfffccc,x+.092*cos(p),y+.092*sin(p),z,.051,.113,.041,[.227,0,p-PI/2],7);
    }
    bouquet.bead('nacre',j%2?0xffdb56:coral,x,y,z+.031,.063,.059,.047,null,8);
  }
  return [sisters,halo,bouquet].map((item,i)=>{
    const m=item.finish(parent,false);m.name=['Twin moons','Pearl rings','Cosmos crown'][i];m.visible=false;return m;
  });
}

function face(parent,low){
  const b=new Inlay(low),e=new Inlay(low),sleep=new Inlay(low);
  for(const k of [-1,1]){
    const x=.246*k;
    const tilt=[0,.391*k,0];
    e.bead('enamel',0x200e39,x,.031,.619,.111,.142,.061,tilt,low?15:24);
    e.bead('enamel',0x342358,x+.011*k,.013,.641,.097,.116,.051,tilt,low?15:24);
    e.bead('enamel',0x081131,x+.017*k,.039,.653,.086,.099,.049,tilt,low?15:24);
    e.bead('nacre',0x699af1,x+.023*k,-.049,.679,.051,.029,.014,tilt,10);
    e.bead('light',pearl,x-.017,.072,.691-.01*k,.036,.041,.016,tilt,10);
    e.bead('light',opal,x+.033,.017,.692-.012*k,.013,.014,.008,tilt,7);
    for(let j=0;j<2;j++){
      e.strand('enamel',plum,.013-j*.002,[V(x+.081*k,.106-.02*j,.594),V(x+.117*k,.124-.021*j,.566),V(x+.138*k,.154-.028*j,.558)],5);
    }
    sleep.strand('enamel',plum,.017,t=>{
      const d=.129+.211*t;
      return V(k*d,.062-.061*sin(t*PI),Math.sqrt(.458-d*d));
    },11);
    for(let j=0;j<3;j++){
      const d=.288+j*.019;
      sleep.rod('enamel',plum,V(k*d,.012+.013*j,Math.sqrt(.458-d*d)),V(k*(d+.028),.051+.021*j,Math.sqrt(.458-(d+.028)**2)),.011,.005,5);
    }
    b.bead('nacre',coral,.368*k,-.121,.542,.087,.046,.026,[.2,.61*k,0]);
    for(let j=0;j<3;j++){
      const f=.341+.031*j;
      b.bead('nacre',0xffefcb,k*f,-.106-.013*(j%2),Math.sqrt(.466-f*f),.011,.011,.011,null,7);
    }
  }
  b.strand('enamel',plum,.016,t=>{
    const x=(t-.5)*.179,y=-.092-.047*sin(PI*t);
    return V(x,y,Math.sqrt(.461-x*x-y*y));
  },12);
  charm(b,2,0,.361,.581,.078,champagne,-.558);
  b.finish(parent,false);
  const open=e.finish(parent,false),closed=sleep.finish(parent,false);
  open.name='Bright eyes';closed.name='Sleepy eyes';
  return weight=>{
    open.scale.y=max(.022,1-.977*weight);open.visible=weight<.96;
    closed.visible=weight>=.96;
  };
}

export function worldling(parent,art,clock){
  const {low}=art;
  const actor=new T.Group();
  actor.name='Baby planet';parent.add(actor);
  const mat=globeMaterial(art,-1,clock);
  const sphere=new T.Mesh(new T.SphereGeometry(.673,low?36:61,low?20:33),mat);
  actor.add(sphere);
  const eyes=face(actor,low),hats=accessories(actor,low);
  const level=mat.userData.world;
  function style(kind,hat){
    level.value=kind;
    hats.forEach((m,j)=>{m.visible=hat===j});
  }
  function tick(t,lids,bob){
    eyes(lids);
    hats[0].rotation.set(-.096,.217*sin(t*.741),-.177+.304*sin(t*.793));
    hats[1].rotation.z=.134+.086*sin(1.91*t);
    hats[2].rotation.z=.039*sin(t*2.34)+.036*bob;
  }
  return {actor,style,tick};
}
