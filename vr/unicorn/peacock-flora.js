// Small surfaces for the mixed border. Flowers are separate cupped
// petals with raised centres, and every frond has two rows of leaflets.
import * as T from 'three';

const {sin,cos,abs,sqrt,PI,min,max,floor,ceil}=Math;
export const tau=2*PI,V=(...args)=>new T.Vector3(...args),C=k=>new T.Color(k);
const up=V(0,1,0),side=V(1,0,0);

// One small atlas shared by all the plant meshes. The lower left tile
// is a continuous mosaic of leaves inside the shrubs. The two upper
// tiles carry the fine veining on individual leaves and petals.
function botanicalAtlas(low,r){
  const n=low?128:224,w=n*2;
  const data=new Uint8ClampedArray(w*w*4).fill(255);
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
    const x=abs(2*a/n-1),t=b/n,i=4*(b*w+a);
    data[i]=74;data[i+1]=95;data[i+2]=104;
    const vein=cos(43*t-15*x-3*x*x);
    const f=224-27*x+15*vein+30*vein**8+34*(1-t);
    const p=i+4*n*w,q=p+4*n;
    data[p]=f+14;data[p+1]=f;data[p+2]=f+20;
    const mid=238-21*x+16*vein+31*vein**10+34*(x<.056);
    data[q]=mid-14;data[q+1]=mid;data[q+2]=mid-9;
  }
  for(let j=0;j<725;j++){
    const a=r(0,tau),c=cos(a),s=sin(a),u=r(0,n),v=r(0,n),h=n*r(.026,.076);
    const width=h*r(.31,.54),tone=r(132,233);
    for(let y=floor(v-h);y<=ceil(v+h);y++)for(let x=floor(u-h);x<=ceil(u+h);x++){
      const b=((x-u)*s+(y-v)*c)/h;
      const l=((x-u)*c-(y-v)*s)/width;
      if(b*b+l*l*(1+.36*abs(b))>1)continue;
      const k=((y+n)%n*w+(x+n)%n)*4;
      const f=tone*(.94-.12*b+.079*l+.05*sin(19*b-8*abs(l)))+(abs(l)<.083?32:0);
      data[k]=f*(.96-.06*b);data[k+1]=f;data[k+2]=f*(1+b*.069);
    }
  }
  // The curved branchlets use an open edge of smaller leaves. The
  // thin blades in the adjacent swatch sit below the individual grasses.
  const split=floor(.618*n);
  const pixel=(x,y,val,alpha=255)=>{
    if(x<0||y<0||x>=n||y>=n)return;
    const k=4*(y*w+x+n);
    data[k]=val*.953;data[k+1]=val;data[k+2]=val*.859;data[k+3]=alpha;
  };
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)pixel(i,j,153,0);
  const stroke=(x,y,u,v,h,tone)=>{
    const a=u-x,b=v-y,l=a*a+b*b;
    for(let j=max(0,floor(min(y,v)-h));j<=min(n-1,ceil(max(y,v)+h));j++){
      for(let i=max(0,floor(min(x,u)-h));i<=min(split-1,ceil(max(x,u)+h));i++){
        const t=((i-x)*a+(j-y)*b)/l;
        if(t<0||t>1)continue;
        const k=((i-x)*b-(j-y)*a)/(sqrt(l)*h);
        if(abs(k)>sin(PI*t)**.72)continue;
        const ripple=sin(31*t-7*abs(k));
        const color=tone*(.82+.139*t-.158*k+.046*ripple)+(abs(k)<.079?36:0);
        pixel(i,j,color);
      }
    }
  };
  for(let j=0;j<8;j++){
    const cx=r(.37,.63)*split,cy=r(.26,.46)*n;
    stroke(split/2,0,cx,cy,.019*n,151);
    const a=r(-1.2,1.2),top=r(.56,.875)*n,tip=cx+.241*split*sin(a);
    stroke(cx,cy,tip,top,.012*n,169);
    for(let i=0;i<4;i++){
      const t=i*.228,x=cx+(tip-cx)*t,y=cy+(top-cy)*t;
      for(const d of [-1,1]){
        const edge=min(split*.94,max(split*.06,x+d*r(.18,.41)*split));
        const end=min(n*.981,y+r(.12,.27)*n);
        stroke(x,y,edge,end,n*r(.029,.063),r(157,265));
      }
    }
    stroke(tip,top-.124*n,tip,top+.085*n,.058*n,239);
  }
  for(let j=0;j<54;j++){
    const cx=r(.744,.874),dx=r(-.168,.161),size=r(.38,.98),l=r(.0054,.0131);
    const shade=r(173,253);
    for(let y=0;y<size*n;y++){
      const t=y/(n*size),x=n*(cx+dx*(.32*t+.68*t*t)),half=n*l*(1-.88*t);
      for(let a=ceil(x-half);a<=floor(x+half);a++){
        if(a>split+1&&a<n-1)pixel(a,y,shade*(.42+.56*t));
      }
    }
  }
  for(let x=n-7;x<n;x++)for(let y=0;y<7;y++)pixel(x,y,255);
  const map=new T.DataTexture(new Uint8Array(data.buffer),w,w);
  map.generateMipmaps=true;map.anisotropy=2;map.colorSpace=T.SRGBColorSpace;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
}
export function leafyMaterial(low,r){
  const map=botanicalAtlas(low,r);
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map,alphaTest:.371});
  const clock={value:0};
  mat.customProgramCacheKey=()=> 'peacock-flowers-1';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.windClock=clock;
    shader.vertexShader='attribute vec2 flex;uniform float windClock;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float sway=sin(1.71*windClock+flex.y)+.36*sin(windClock*3.53+1.41*flex.y);
        transformed.xz+=flex.x*sway*vec2(.041,.017);
      `);
  };
  return {mat,clock};
}

export class Bed{
  constructor(name){
    this.name=name;
    this.positions=[];this.colors=[];this.uv=[];this.flex=[];this.triangles=[];
  }
  stem(x,z){
    this.phase=x*.613+z*.91;
  }
  vertex(p,ink,tile=1,u=.5,v=.5,wind=0){
    const i=this.positions.length/3;
    this.positions.push(p.x,p.y,p.z);
    this.colors.push(ink.r,ink.g,ink.b);
    if(tile===1)this.uv.push(.993,.007);
    else if(tile===4)this.uv.push(.505+.298*u,.003+.491*v);
    else if(tile===5)this.uv.push(.817+.178*u,.008+.49*v);
    else this.uv.push(.007+(tile%2)*.5+u*.486,.007+(tile>1?.5:0)+v*.486);
    this.flex.push(wind,this.phase);
    return i;
  }
  quad(a,b,c,d){
    this.triangles.push(a,b,c,b,d,c);
  }
  mesh(root,material){
    const g=new T.BufferGeometry();
    for(const [id,a,k]of [['position',this.positions,3],['color',this.colors,3],
      ['uv',this.uv,2],['flex',this.flex,2]])g.setAttribute(id,new T.Float32BufferAttribute(a,k));
    g.setIndex(this.triangles);g.computeVertexNormals();g.computeBoundingSphere();
    const m=new T.Mesh(g,material);m.name=this.name;root.add(m);
    return m;
  }
  // Arch the small outer leaves over the solids underneath.
  spray(base,angle,w,h,curl,ink,grass,rows){
    const x=sin(angle),z=cos(angle);
    const dark=C(0x1d5639),light=C(ink);
    for(let j=0;j<=rows;j++){
      const v=j/rows,span=w*(.625+.375*v);
      const length=curl*v*v,shade=dark.clone().lerp(light,v);
      for(let k=-1;k<=1;k++){
        const edge=abs(k)*span*.22;
        const p=V(base.x+x*(length-edge)+z*k*span,base.y+h*v-edge,base.z+z*(length-edge)-x*k*span);
        const i=this.vertex(p,shade,grass?5:4,.5+.5*k,v,v*(grass?.49:.246));
        if(j&&k!==-1)this.quad(i-4,i-3,i-1,i);
      }
    }
  }
  // A single arched leaf with a depressed central rib.
  leaf(base,tip,width,curve,shade,light,rows,wind=.24,flex=0){
    const dir=tip.clone().sub(base).normalize();
    const right=V().crossVectors(up,dir).normalize();
    const normal=V().crossVectors(dir,right).normalize();
    const ink=C(shade),edge=C(light),a=base.y;
    for(let k=0;k<=rows;k++){
      const t=k/rows,f=sin(PI*t);
      const w=(.036+.964*f**.76)*width;
      const at=base.clone().lerp(tip,t);
      at.y+=curve*f;
      const tone=ink.clone().lerp(edge,t);
      for(let j=-1;j<=1;j++){
        const p=at.clone().addScaledVector(right,j*w).addScaledVector(normal,abs(j)*w*.31);
        const c=tone.clone().multiplyScalar(j===-1?.73:j?.95:1.17);
        const i=this.vertex(p,c,3,.5+j*.5,t,flex+wind*(t+max(0,at.y-a)*.26));
        if(k&&j!==-1)this.quad(i-4,i-3,i-1,i);
      }
    }
  }
  // Bending, tapered flowering stem or fern rachis.
  stalk(start,tip,bend,width,segments,wind,ink=0x52814d,flex=0){
    const stem=C(ink);
    const direction=tip.clone().sub(start).normalize();
    const axis=V().crossVectors(abs(direction.y)>.8?side:up,direction).normalize();
    const other=V().crossVectors(direction,axis);
    const curve=t=>start.clone().lerp(tip,t).addScaledVector(bend,4*t*(1-t));
    for(let k=0;k<=segments;k++){
      const t=k/segments,point=curve(t),w=width*(1-.59*t);
      const color=stem.clone().multiplyScalar(.78+.78*t);
      for(let j=0;j<3;j++){
        const a=tau*j/3;
        const p=point.clone().addScaledVector(axis,w*cos(a)).addScaledVector(other,w*sin(a));
        const i=this.vertex(p,color,1,.5,.5,flex+(wind-flex)*t*t);
        const q=j===2?i-2:i+1;
        if(k)this.quad(i-3,q-3,i,q);
      }
    }
    // Anchor the smaller branches to the actual piecewise linear stalk.
    return t=>{
      const j=min(segments-1,floor(t*segments));
      return curve(j/segments).lerp(curve((j+1)/segments),t*segments-j);
    };
  }
  // Small round buds and the seed centres of the open flowers.
  bead(at,axis,radius,height,tone,wind,sides=5){
    const {x,y}=basis(axis);
    const tint=C(tone),light=tint.clone().multiplyScalar(1.38);
    const top=this.vertex(at.clone().addScaledVector(axis,height),light,1,.5,.5,wind);
    const bottom=this.vertex(at.clone().addScaledVector(axis,-height*.69),tint,1,.5,.5,wind);
    for(let i=0;i<sides;i++){
      const a=i*tau/sides;
      const p=at.clone().addScaledVector(x,cos(a)*radius).addScaledVector(y,sin(a)*radius);
      const index=this.vertex(p,tint,1,.5,.5,wind),q=i===sides-1?index-sides+1:index+1;
      this.triangles.push(top,index,q,bottom,q,index);
    }
  }
  flower(at,normal,radius,palette,angle,petals,depth,wind,rich){
    const {x,y}=basis(normal);
    const [throat,mid,edge,heart]=palette;
    const r=radius;
    const from=this.vertex(at,throat,2,.5,0,wind);
    for(let i=0;i<petals;i++){
      const a=i*tau/petals+angle,side=cos(a),lift=sin(a);
      const u=x.clone().multiplyScalar(side).addScaledVector(y,lift);
      const v=x.clone().multiplyScalar(-lift).addScaledVector(y,side);
      const width=sin(PI/petals)*.96;
      const h=depth+.103*sin(a*2.55+angle);
      const petal=(len,cross,bend,ink,t,s)=>{
        const p=at.clone().addScaledVector(u,len*r).addScaledVector(v,cross*width*r);
        p.addScaledVector(normal,bend*r);
        return this.vertex(p,ink,2,t,s,wind);
      };
      const left=petal(.62,-.84,h*.86,mid,.02,.594);
      const right=petal(.62,.84,h,mid,.98,.594);
      const crease=petal(.48,0,h*.37,mid,.5,.455);
      this.triangles.push(from,left,crease,from,crease,right);
      if(rich){
        const lipL=petal(.91,-.51,h*1.04,edge,.21,.934);
        const tip=petal(1,.016,h*.84,edge,.5,1);
        const lipR=petal(.93,.49,h*1.13,edge,.77,.92);
        this.triangles.push(left,lipL,crease,lipL,tip,crease,tip,lipR,crease,lipR,right,crease);
      }else{
        const tip=petal(1,.049,h*.96,edge,.52,.998);
        this.triangles.push(left,tip,crease,tip,right,crease);
      }
    }
    const center=at.clone().addScaledVector(normal,r*depth*.41);
    this.bead(center,normal,.213*r,.19*r,heart,wind,rich?6:4);
  }
}
function basis(normal){
  const x=V().crossVectors(abs(normal.y)>.85?side:up,normal).normalize();
  return {x,y:V().crossVectors(normal,x)};
}
