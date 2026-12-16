import * as T from 'three';
import {V,TAU,texture} from '../cretaceous/field.js';
import {seed} from '../nursery/sward.js?v=zoo1';

const {sin,cos,sqrt,PI,max,min,hypot}=Math;
const cache=new WeakMap();

// The cherry has an open vase habit. Every spray belongs to a particular
// tip on the branching skeleton. The same tips define all three distances.
export async function cherryBark(loader=new T.TextureLoader()){
  const bark=await loader.loadAsync('../cretaceous/assets/bark_brown_02.jpg');
  bark.wrapS=bark.wrapT=T.RepeatWrapping;
  bark.anisotropy=8;bark.colorSpace=T.SRGBColorSpace;
  return bark;
}

// Four bouquets with graduated petal colour, forked twigs, spring leaves,
// double buds and yellow pollen. Paint the flecks at their eventual mip scale.
function flowering(r){
  const map=texture(1536,1536,c=>{
    c.lineCap='round';c.lineJoin='round';
    for(let slot=0;slot<4;slot++){
      c.save();c.translate(384+768*(slot%2),384+768*(slot>>1));
      const tone=['#fda9be','#ffbdcf','#ffccd0','#ffe1eb'][slot];
      for(let j=0;j<17;j++){
        const a=j*2.4+.47*r(),ray=190+r()*133;
        c.save();c.rotate(a);
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(67,29,ray,0);
        c.strokeStyle='#995446';c.lineWidth=8-4*r();c.stroke();
        for(let k=0;k<5;k++){
          c.save();c.translate(ray*(.24+k*.124),2);c.rotate((.3+r())*(k%2?1:-1));
          c.fillStyle=r()<.41?'#a2ac5f':'#b67562';
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(18,-31,73,0);
          c.quadraticCurveTo(19,28,0,0);c.fill();c.restore();
        }
        c.restore();
      }
      const n=[75,63,53,39][slot];
      for(let j=0;j<n;j++){
        const a=j*2.399+.69*r(),d=sqrt(r())*292;
        c.save();c.translate(d*cos(a),d*sin(a));c.rotate(TAU*r());
        const scale=35+54*r();
        c.scale(scale,scale*(.57+.44*r()));
        const grad=c.createRadialGradient(0,0,.02,0,0,1);
        grad.addColorStop(0,j<n/3?'#792443':'#be356c');
        grad.addColorStop(.31,j<n/3?'#c75a78':'#fc91b0');
        grad.addColorStop(.72,j<n/3?'#e6839c':tone);
        grad.addColorStop(1,j<n/3?tone:r()<.42?'#fffdf6':'#ffecf0');
        for(let i=0;i<5;i++){
          c.rotate(TAU/5);
          c.beginPath();c.moveTo(0,0);
          c.bezierCurveTo(-.38,-.18,-.66,-.98,-.113,-1);
          c.quadraticCurveTo(-.032,-1,0,-.868);c.quadraticCurveTo(.041,-.99,.112,-1);
          c.bezierCurveTo(.6,-1,.47,-.26,0,0);
          c.fillStyle=grad;c.fill();c.strokeStyle='#e1517826';c.lineWidth=.012;c.stroke();
          for(let k=-1;k<=1;k++){
            c.beginPath();c.moveTo(0,-.046);c.quadraticCurveTo(.09*k,-.35,.16*k,-.81);
            c.strokeStyle='#ee4a791c';c.stroke();
          }
          for(let k=0;k<2;k++){
            const w=r()*.36-.18,y=-.21-.24*r();
            c.beginPath();c.moveTo(0,0);c.lineTo(w,y);
            c.lineWidth=.014;c.strokeStyle='#fbe7c4';c.stroke();
            c.beginPath();c.arc(w,y,.036,0,TAU);c.fillStyle='#ffdb78';c.fill();
          }
        }
        c.restore();
      }
      c.restore();
    }
  });
  map.anisotropy=4;
  return map;
}

function surface(){
  const p=[],i=[],uv=[],c=[],n=[];
  return {p,i,uv,c,n,geometry(){
    const g=new T.BufferGeometry();
    for(const [key,data,k] of [['position',p,3],['uv',uv,2],['color',c,3],['normal',n,3]]){
      if(data.length)g.setAttribute(key,new T.Float32BufferAttribute(data,k));
    }
    g.setIndex(i);
    if(!n.length)g.computeVertexNormals();
    g.computeBoundingSphere();return g;
  }};
}
function shape(variant){
  const r=seed(65223+variant*19),arms=[],tips=[],top=V(.071,.477,-.032);
  const limb=(p,w,end,order)=>{
    const line=new T.CatmullRomCurve3(p);
    arms.push({line,w,end,order,phase:r()*TAU});
    return line;
  };
  const stem=limb([V(.002,-.037,0),V(-.021,.085,.019),V(-.019,.201,.031),
    V(.029,.321,.008),V(.076,.437,-.021),top],.068,.018,0);
  for(let j=0;j<8;j++){
    const a=j*2.4;
    limb([stem.getPoint(.276),V(.062*sin(a),.047,.069*cos(a)),
      V(.138*sin(a),.009,.152*cos(a)),V(.24*sin(a),-.018,.24*cos(a))],.031,.006,1);
  }
  for(let j=0;j<11;j++){
    const theta=2.4*j+.47*r()+1.6*variant,u=j/10;
    const base=stem.getPoint(.472+u*.481);
    const ray=V(sin(theta),0,cos(theta)),side=V(cos(theta),0,-sin(theta));
    const out=.284+.23*(1-u)+r()*.097,up=.555+.333*u+r()*.11;
    const end=base.clone().addScaledVector(ray,out);end.y=up;
    const elbow=base.clone().lerp(end,.458).addScaledVector(side,.094*r()-.047);
    elbow.y+=.042+.086*r();
    const main=limb([base,base.clone().lerp(elbow,.44).addScaledVector(ray,-.025),
      elbow,elbow.clone().lerp(end,.584).addScaledVector(side,-.061*r()),end],.028-.011*u,.0033,1);
    for(let k=0;k<6;k++){
      const start=main.getPoint(.33+.111*k);
      const tip=start.clone().addScaledVector(side,(k%2?1:-1)*(.095+.117*r())).addScaledVector(ray,.081+.07*r());
      tip.y+=.023+.119*r()-.085*(k%3===0);
      const joint=start.clone().lerp(tip,.57).addScaledVector(ray,.035);joint.y+=.021;
      const twig=limb([start,joint,tip],.0093,.0015,2);
      tips.push({at:tip,ray,w:.23+r()*.14,group:k});
      for(let n=0;n<2;n++){
        const p=twig.getPoint(.33+.28*n),at=p.clone().addScaledVector(ray,(n?-.058:.093)).addScaledVector(side,(r()-.5)*.203);
        at.y+=.032+r()*.083;
        limb([p,at],.0045,.0011,3);
        tips.push({at,ray,w:.13+r()*.082,group:k+6});
      }
    }
  }
  return {arms,tips};
}

function wood(arms,level){
  const g=surface(),white=new T.Color();
  for(const {line,w,end,order,phase} of arms){
    if(order>3-level)continue;
    const n=[[27,14,5,2],[18,9,3],[8,4],[4]][level][order];
    const sides=[[17,9,5,3],[12,6,3],[7,4],[4]][level][order];
    const f=line.computeFrenetFrames(n,false),offset=g.p.length/3;
    const length=line.getLength();
    for(let j=0;j<=n;j++){
      const u=j/n,p=line.getPointAt(u),base=end+(w-end)*(1-u)**.91;
      for(let k=0;k<=sides;k++){
        const a=k*TAU/sides;
        const r=base*(1+.13*sin(5*a+2*u+phase)+.057*cos(7*a-u*4)+(!order?.66*(1-u)**7:0));
        const norm=f.normals[j].clone().multiplyScalar(cos(a)).addScaledVector(f.binormals[j],sin(a));
        const point=p.clone().addScaledVector(norm,r);
        g.p.push(...point.toArray());g.n.push(...norm.toArray());
        g.uv.push(k/sides*(order?1:2),phase+3.2*u*length);
        white.setRGB(1.21,.883,.912).multiplyScalar(.81+.28*sin(a*4+phase+u*2.02)+.22*sin(u*7.3));
        g.c.push(...white.toArray());
        if(j&&k){
          const b=offset+j*(sides+1)+k;
          g.i.push(b-sides-2,b-sides-1,b,b-sides-2,b,b-1);
        }
      }
    }
  }
  return g.geometry();
}

function flowers(tips,level,variant){
  const g=surface(),r=seed(8520+variant);
  for(const {at,w,group} of tips){
    if(level>=2&&group>=6||level===3&&(group===1||group===4))continue;
    const count=level===3?1:level?2:4;
    for(let k=0;k<count;k++){
      const slot=Math.floor(r()*4),a=r()*TAU,b=level===3?(group%2?.43:1.31):(k===0?.84:r()-.58)*1.6;
      const width=w*(level===3?1.71:level===2?1.41:level===1?1.17:.94)*(.78+.46*r());
      const height=width*(.49+.38*r()),offset=g.p.length/3;
      const right=V(cos(a),0,-sin(a)),up=V(sin(a)*sin(b),cos(b),cos(a)*sin(b));
      const normal=V().crossVectors(right,up);
      const centre=at.clone().addScaledVector(right,(r()-.5)*.42*width);
      centre.y+=(r()-.54)*.38*height;
      // Flower sprays grow above the lowest twigs. Keep their full width
      // even on the avenues, with the single blossoms hanging underneath.
      const rise=Math.abs(cos(b))*height*.5+Math.abs(sin(b))*width*.017;
      centre.y=max(centre.y,.415+rise);
      const hue=.38+.51*(centre.y-.39)+.27*r()+.12*normal.y;
      const radial=V(centre.x,.39+centre.y*.23,centre.z).normalize();
      if(normal.y<0)normal.multiplyScalar(-1);
      const spray=[[-.5,-.5,0],[.5,-.5,0],[.5,.5,-.017],[-.5,.5,0]];
      if(level<3)spray.push([0,0,.17]);
      for(const [x,y,lift] of spray){
        const p=centre.clone().addScaledVector(right,x*width).addScaledVector(up,y*height).addScaledVector(normal,lift*width);
        const n=normal.clone().multiplyScalar(.37).addScaledVector(radial,.65).addScaledVector(right,x*.41).normalize();
        g.p.push(...p.toArray());g.n.push(...n.toArray());
        g.uv.push((x*.981+.5+slot%2)*.5,(y*.981+.5+(slot>>1))*.5);
        const light=hue*(.98+.41*y+.13*lift);
        g.c.push(1.21*light,light*(.73+.2*slot/3),light*(.85+.19*slot/3));
      }
      if(level===3)g.i.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
      else for(let k=0;k<4;k++)g.i.push(offset+k,offset+(k+1)%4,offset+4);
    }
  }
  return g.geometry();
}

// Individual curved five-petalled flowers hang along the lower branches.
function singles(tips){
  const g=surface(),r=seed(9046);
  for(const {at,w,group} of tips){
    if(group<6||at.y> .887)continue;
    const az=Math.atan2(at.x,at.z)+r()*1.8-.9;
    const east=V(cos(az),0,-sin(az)),dir=V(sin(az),0,cos(az));
    const size=.012+r()*.008;
    const c=at.clone().addScaledVector(dir,.24*w);c.y-=.032+.04*r();
    for(let j=0;j<5;j++){
      const a=j*TAU/5,side=V().copy(east).multiplyScalar(-sin(a)),out=east.clone().multiplyScalar(cos(a));
      side.y=cos(a);out.y=sin(a);
      const base=g.p.length/3;
      for(const [u,v,d] of [[0,0,0],[.52,-.38,.12],[.93,-.26,.26],[.87,0,.21],[.93,.26,.26],[.52,.38,.12],[.61,0,.046]]){
        const p=c.clone().addScaledVector(side,size*v).addScaledVector(out,size*u).addScaledVector(dir,size*d);
        g.p.push(...p.toArray());g.c.push(1,.194+.67*u,.158+.8*u);
      }
      for(let j=0;j<6;j++)g.i.push(base+j,base+(j+1)%6,base+6);
    }
  }
  return g.geometry();
}

function resources(bark){
  if(cache.has(bark))return cache.get(bark);
  const woodMat=new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.018,vertexColors:true,roughness:.87});
  const wind={value:0};
  const petal=new T.MeshLambertMaterial({map:flowering(seed(33376)),vertexColors:true,alphaTest:.32,side:T.DoubleSide});
  const open=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  for(const mat of [petal,open]){
    mat.onBeforeCompile=s=>{
      s.uniforms.windTime=wind;
      s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float wave=sin(position.x*4.+windTime*1.08+instanceMatrix[3].x)+.41*sin(position.z*11.+windTime*2.6);
        transformed.x+=wave*position.y*.008;
        transformed.y+=wave*.004;
      `);
      // Soft transmission under the canopy. Double-sided petal cards catch
      // the same warm skylight whichever face is visible to the guest.
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(1.4,1.14,1.23),.47);
        #include <opaque_fragment>
      `);
    };
  }
  const variants=[shape(0),shape(1)];
  const templates=variants.map(({arms,tips},variant)=>[0,1,2,3].map(level=>{
    const set=[[wood(arms,level),woodMat],[flowers(tips,level,variant),petal]];
    if(!level)set.push([singles(tips),open]);
    return set;
  }));
  const store={templates,wind};cache.set(bark,store);return store;
}
const tints=[0xffdee4,0xfffafa,0xffecff];
export function blossomTrees(parent,bark,poses,low=false,skyline=false){
  const {templates,wind}=resources(bark);
  const variants=templates.map((levels,j)=>levels.slice(0,skyline?4:3).map(tpl=>tpl.map(([geo,mat])=>{
    const o=new T.InstancedMesh(geo,mat,Math.ceil(poses.length/2));
    o.visible=false;o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parent.add(o);return o;
  })));
  const items=poses.map(([x,y,z,h,yaw,,tone],i)=>{
    const m=new T.Matrix4().makeRotationY(yaw).scale(V(h,h,h)).setPosition(x,y,z);
    const bounds=new T.Sphere(V(x,y+.54*h,z),h*.96);
    return {x,z,h,m,bounds,id:i%2,tint:new T.Color(tints[tone??i%3]),lod:-1};
  });
  const frustum=new T.Frustum(),pv=new T.Matrix4();
  return (time,eye,camera,rider,reach=low?88:133)=>{
    wind.value=time;
    if(camera){
      parent.updateWorldMatrix(true,false);
      pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(parent.matrixWorld);
      frustum.setFromProjectionMatrix(pv);
    }
    for(const levels of variants)for(const batch of levels)for(const m of batch)m.count=0;
    for(const tree of items){
      const {x,z,h,m,bounds,id,tint}=tree;
      if(camera&&!frustum.intersectsSphere(bounds))continue;
      const d=eye?hypot(x-eye.x,z-eye.z):0;
      if(d>reach)continue;
      if(rider&&eye){
        const dx=rider.x-eye.x,dz=rider.z-eye.z;
        const f=min(1,max(0,((x-eye.x)*dx+(z-eye.z)*dz)/max(.001,dx*dx+dz*dz)));
        if(hypot(x-eye.x-f*dx,z-eye.z-f*dz)<h*.56)continue;
      }
      const range=d/h*(low?1.39:1);
      const skylineOnly=skyline&&(eye?.y>75||d>(low?89:134));
      const lod=skylineOnly?3:range<(tree.lod===0?3.6:3.17)?0:range<(tree.lod===2?6.2:7.15)?1:2;
      tree.lod=lod;
      for(const obj of variants[id][lod]){
        obj.setMatrixAt(obj.count,m);
        if(obj.material.map!==bark)obj.setColorAt(obj.count,tint);
        obj.count++;
      }
    }
    for(const levels of variants)for(const batch of levels)for(const m of batch){
      m.visible=m.count>0;
      if(m.visible){
        m.instanceMatrix.needsUpdate=true;
        if(m.instanceColor)m.instanceColor.needsUpdate=true;
      }
    }
  };
}
