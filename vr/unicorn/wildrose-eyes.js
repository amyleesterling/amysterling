// Compact two-lid eyes for the Wildrose friends. The cornea follows
// its socket and remains rigid while each lid rotates down to meet it.
import * as T from 'three';
import {V,C,TAU,texture} from '../cretaceous/field.js';
const {PI,sin,cos}=Math,{smoothstep:s}=T.MathUtils;
const milk=C(0xffefcd),chestnut=C(0x823728),tawny=C(0xd47438),peach=C(0xffb7b9);
const mink=C(0x4c2826),dark=C(0x2c1921);
export function fur(){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.816,vertexColors:true});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 fibre;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      fibre=vec3(position.x*294.,position.y*257.,position.z*99.+position.y*73.);
    `);
    shader.fragmentShader='varying vec3 fibre;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 grain=fract(floor(fibre)*vec3(.1211,.1287,.1173));
      grain+=dot(grain,grain.zyx+17.83);
      float streak=fract(grain.x*(grain.z+grain.y));
      diffuseColor.rgb*=1.+(streak-.5)*.27*(1.-smoothstep(.34,2.39,length(fwidth(fibre))));
    `).replace('#include <opaque_fragment>',`
      float edge=1.-abs(dot(normalize(vViewPosition),normal));
      outgoingLight+=diffuseColor.rgb*edge*edge*.37;
      #include <opaque_fragment>
    `);
  };
  return mat;
}
export function iris(mid='#ca6a24',light='#ffbf52',size=.938){
  const map=texture(384,384,c=>{
    const disc=(x,y,a,b,color,r=0)=>{
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill();
    };
    c.fillStyle='#fce3d6';c.fillRect(0,0,384,384);
    disc(192,188,163,176,'#28161a');
    const hue=c.createLinearGradient(0,31,0,353);
    if(!hue)return;
    for(const [t,v] of [[0,'#1c1125'],[.35,'#5a3134'],[.78,mid],[1,light]])hue.addColorStop(t,v);
    disc(192,188,154,167,hue);
    for(let j=0;j<148;j++){
      const a=j*2.414,r=.62+.123*cos(16.24*j);
      const x=147*sin(a),y=161*cos(a);
      c.lineWidth=.623+.962*sin(13.7*j)**2;
      c.strokeStyle=j%2?'#ffe7a753':'#29123170';c.beginPath();
      c.moveTo(192+x*r,188+y*r);c.lineTo(192+x,188+y);c.stroke();
    }
    const pupil=c.createRadialGradient(137,82,4,173,159,95);
    pupil.addColorStop(0,'#39314c');pupil.addColorStop(1,'#100d1b');
    disc(192,187,108*size,117*size,pupil);
    disc(136,109,53,47,'#cae4fca4',-.67);
    disc(137,111,39,36,'#fffffc',-.67);
    disc(257,88,21,15,'#fffcefde',.32);
    disc(273,237,13,15,'#ffffff');
    disc(135,304,33,11,'#ffefbcca',.38);
  });
  return new T.MeshBasicMaterial({map,side:T.DoubleSide});
}
export function eye(kin,head,d,material,low,
  {x=.166,y=.048,z=.229,yaw=.394,scale=1,shade=tawny,liner=chestnut,lowerShade=milk,lashes=true,gaze=.154}={}){
  const at=kin.joint('Eye '+d,head,d*x,y,z);
  at.rotation.y=d*yaw;at.scale.setScalar(scale);
  const nx=low?16:28,ny=low?10:18;
  // Lids revolve around the same horizontal radius as the globe.
  const point=(u,angle,extra=0)=>{
    const a=(2*u-1)*1.374,r=.126+extra;
    return V(r*.807*sin(a),r*cos(a)*sin(angle),r*cos(a)*cos(angle)-.054);
  };
  const orb=new T.PlaneGeometry(1,1,nx,ny);
  const {position:p,uv}=orb.attributes;
  for(let j=0;j<p.count;j++){
    const q=point(uv.getX(j),(uv.getY(j)*2-1)*.944);
    p.setXYZ(j,q.x,q.y,q.z);
    uv.setXY(j,.5+q.x/.235+d*gaze,.512+q.y/.224);
  }
  orb.computeVertexNormals();
  const lens=new T.Mesh(orb,material);lens.name='Iris '+d;at.add(lens);
  const top=kin.joint('Lid '+d,at,0,0,-.054),bottom=kin.joint('Lower lid '+d,at,0,0,-.054);
  for(const [b,sign] of [[top,1],[bottom,-1]]){
    const area=kin.shape(b);
    const surface=(u,v)=>{
      const q=point(u,sign*(.94+v*1.94),.0062);
      q.z+=.054;return q;
    };
    area.sheet(nx,low?7:11,(u,v)=>[surface(u,v),sign>0?
      liner.clone().lerp(shade,s(v,0,.326)):peach.clone().lerp(lowerShade,s(v,0,.517))]);
    if(sign>0)area.tube(t=>surface(t,.006),t=>.001+.008*sin(t*PI)**.69,mink,dark,6,nx);
    if(sign>0&&lashes){
      for(let j=0;j<3;j++){
        const origin=surface(d>0?.762+.061*j:.238-.061*j,.001);
        area.tube(t=>origin.clone().add(V(d*t*(.027+.006*j),.028*t*t,.017*sin(PI*t))),
          t=>.006*(1-.919*t),dark,mink,4,5);
      }
    }
  }
  return closed=>{
    top.rotation.x=1.061*closed;bottom.rotation.x=-.861*closed;
    at.position.z=z-.015*closed*scale;
  };
}

// The complete envelope is in mesh space. Three can cull the animal in
// each eye without walking every skinned vertex or using the bind pose.
export function envelope(mesh,y,radius){
  mesh.boundingSphere=new T.Sphere(V(0,y,0),radius);
  mesh.frustumCulled=true;
}
