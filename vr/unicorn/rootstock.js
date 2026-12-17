// The buttresses are folds of the trunk's own skin. Each longitudinal
// line of bark runs from the fork between branches down into the soil.
import * as T from 'three';
const {sin,cos,hypot,min,max,floor,PI}=Math, TAU=2*PI;
const ease=T.MathUtils.smoothstep;

export function trunkSkin(spine,phase,low,pear=false){
  const sides=low?72:116,foot=low?14:20,top=low?9:14,rows=foot+top;
  const p=[],c=[],uv=[],indices=[],weight=[],distance=new Float32Array(sides+1);
  const fork=pear?.278:.412;
  const v=new T.Vector3();
  const extent=pear?.222:.232;
  for(let j=0;j<=rows;j++){
    const t=max(0,1-j/foot),u=fork+(1-fork)*max(0,j-foot)/top;
    const origin=spine(u);
    const swell=ease(t,0,1);
    const cx=origin.x*(1-.79*swell),cz=origin.z*(1-.79*swell);
    const r=pear?.015+.071*(1-u)**1.44:.018+.05*(1-u)**.91;
    const radius=r+(extent-r)*(.079*t+.921*t**1.96);
    for(let i=0;i<=sides;i++){
      const a=TAU*(i%sides)/sides;
      // Ridges fork just above ground level. Vary length, height and
      // width independently so the roots do not radiate like spokes.
      const root=a+.088*sin(3*a+phase)+.05*sin(2*a-1.71*phase);
      const bend=.151*sin(2*a+phase)*t+.051*sin(4*a+4*t+phase)*t*t;
      const az=a+bend;
      const lobe=.5+.5*cos(7*root+phase+.33*sin(6*t+3*a+phase)*t);
      const ridge=lobe**(1.23+.32*sin(3*a+phase)+5.1*t*t);
      const rib=.5+.5*sin(12*a+phase+sin(6*a+4*t));
      const vigour=.79+.25*sin(3*root-phase)+.103*cos(2*a+phase);
      const rough=.094*sin(5*a+phase+u*2)+.042*cos(9*a-u*4)+.026*sin(14*a+u*9+t);
      const width=radius*(1+rough*(1-.95*swell));
      const x=cx+sin(az)*width,z=cz+cos(az)*width;
      // Give the valleys and ridges the same radial topology instead
      // of stretching a few triangles across the side of each root.
      const shoulder=.092*vigour*(ridge+.174*rib**4)*(1-Math.exp(-7*t))*(1-t)**1.33;
      const vein=(.5+.5*cos(12*root+phase+2.8*t))**5;
      const spur=.034*vein*ease(t,.29,.58)*(1-t)**.646*(.7+.27*sin(5*a+1.7*phase));
      const y=origin.y*(1-t)**4.8+shoulder+spur-.0089*ease(t,.224,.554)-.024*ease(t,.793,1);
      v.set(x,y,z);
      const k=p.length/3;
      if(j){
        const b=k-sides-1;
        distance[i]+=hypot(v.x-p[3*b],v.y-p[3*b+1],v.z-p[3*b+2]);
        if(i)indices.push(b-1,b,k,b-1,k,k-1);
      }
      p.push(v.x,v.y,v.z);
      weight.push(ease(t,0,.445));
      const tone=(1.093-.069*t-.087*t*(1-ridge)+.139*rough+.044*sin(4*a+u*5+phase))
        *(.364+.605*ease(y,-.003,.019));
      c.push(tone*(pear?.94:1.02),tone*(pear?.931:.94),tone*(pear?.581:.987));
      uv.push(i/sides*(pear?2:1),distance[i]*(pear?3:3.27));
    }
  }
  // Anchor longitudinal bark coordinates at the fork. Arc length at
  // the root tips must not drag the grain sideways across the trunk.
  for(let j=0;j<=rows;j++)for(let i=0;i<=sides;i++){
    uv[2*(j*(sides+1)+i)+1]-=distance[i]*(pear?3:3.27);
  }
  const detail=indices.length;
  // Sample the very same tree and ground heights beyond the near pair.
  // Switch the index range without uploading another trunk on every turn.
  const step=low?3:4;
  for(let j=0;j<rows;j+=2)for(let i=0;i<sides;i+=step){
    // The mobile skin has 23 rows. Its final band is a single row tall.
    // An out-of-range element can invalidate the entire indexed draw on XR.
    const a=j*(sides+1)+i,b=a+step,c=Math.min(j+2,rows)*(sides+1)+i;
    indices.push(a,b,c+step,a,c+step,c);
  }
  const attr=a=>new Float32Array(a);
  return {sides,rows,foot,detail,p:attr(p),uv:attr(uv),c:attr(c),indices:new Uint16Array(indices),weight:attr(weight)};
}

export function plantTrunk(parent,form,mat,matrix,soil){
  const {sides,foot,rows,p,uv,indices,c,weight}=form;
  const g=new T.BufferGeometry(),xyz=p.slice(),m=matrix.elements;
  const k=m[5],x=m[12],y=m[13],z=m[14];
  for(let i=0;i<(sides+1)*foot;i++){
    const j=3*i,dx=p[j],dz=p[j+2];
    const h=soil?.(x+m[0]*dx+m[8]*dz,z+m[2]*dx+m[10]*dz);
    const base=Number.isFinite(h)?(h-y)/k:0;
    xyz[j+1]+=base*weight[i];
  }
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setAttribute('color',new T.BufferAttribute(c,3));
  g.setIndex(new T.BufferAttribute(indices.subarray(0,form.detail),1));
  g.computeVertexNormals();
  g.setIndex(new T.BufferAttribute(indices,1));
  const normal=g.attributes.normal,l=new T.Vector3(),r=new T.Vector3();
  for(let j=0;j<=rows;j++){
    const i=j*(sides+1);
    l.fromBufferAttribute(normal,i).add(r.fromBufferAttribute(normal,i+sides)).normalize();
    for(const t of [i,i+sides])normal.setXYZ(t,l.x,l.y,l.z);
  }
  const tree=new T.Mesh(g,mat);
  tree.name='Living root flare';
  tree.userData.detail=form.detail;
  tree.userData.sides=sides;
  tree.matrixAutoUpdate=false;tree.matrix.copy(matrix);tree.matrixWorldNeedsUpdate=true;
  parent.add(tree);
  return tree;
}

export function treeDetail(tree,close){
  const n=tree.userData.detail,g=tree.geometry;
  g.setDrawRange(close?0:n,close?n:g.index.count-n);
}

// Plant clearance uses the widest model at *any* viewing distance,
// including the outer transparent leaves and full shader wind excursion.
export function spread(levels){
  let out=0;
  for(const [geo] of levels){
    const {position:p,growth}=geo.attributes;
    for(let i=0;i<p.count;i++){
      out=max(out,hypot(p.getX(i),p.getZ(i))+.073*Math.abs(growth?.getX(i)||0));
    }
  }
  return out+.025;
}

export function rootZones(stands){
  const bins=new Map(),tile=6;
  for(const [x,,z,h,,kind] of stands){
    const radius=h*(kind===1?.284:.238)+.038, reach=radius+tile;
    for(let i=floor((x-reach)/tile);i<=floor((x+reach)/tile);i++){
      for(let j=floor((z-reach)/tile);j<=floor((z+reach)/tile);j++){
        const key=i+1024*j;
        if(!bins.has(key))bins.set(key,[]);
        bins.get(key).push({x,z,radius});
      }
    }
  }
  return (x,z,r)=>{
    const trees=bins.get(floor(x/tile)+1024*floor(z/tile));
    if(trees)for(const tree of trees){
      if((tree.x-x)**2+(tree.z-z)**2<(tree.radius+r)**2)return true;
    }
    return false;
  };
}
