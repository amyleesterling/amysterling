// Dimensions shared by the glass, flowers, vault, bell suspension and stonework.
// The survey line runs from the gate jamb, round the right wall to the garden
// jamb. Rotate the whole assembly through 180° for the opposite wall.
export const pier=4.906, centre=-27, ribs=[-19,-23,-27,-31,-35];
export const bays=[-21,-25,-29,-33], sill=.862, lightSpring=3.04, lightRise=.956;
export const rx=5.1,ry=5.67,spring=4.98;
export const ceiling=x=>spring+ry*Math.sqrt(Math.max(0,1-(x/rx)**2));
export const aperture=(u,r)=>lightSpring+lightRise*r*Math.sqrt(Math.max(0,1-(u/r)**2));

const {cos,sin,acos,hypot,sqrt,PI}=Math;
// Circular column faces and tangent concave returns. Offsetting the path
// along its analytic normals lets each bead, fillet and recess continue
// around all five piers and both internal corners without a butt joint.
export function plinthPlan(low=false){
  const r=.344,f=.365,c=.415,a=acos(f/(r+f)),span=sqrt(r*(r+2*f));
  const count=low?7:12,corner=pier-r-c;
  const start=3.041,leg=corner-start,turn=c*PI/2;
  const bend=(r+f)*a,flat=4-2*span,run=2*bend+flat;
  const length=2*(leg+turn)+run*4;
  function at(distance,d=0){
    const half=distance>length/2?-1:1;
    let t=half<0?length-distance:distance;
    let x,z,nx,nz;
    if(t<=leg){x=start+t;z=-8-c;nx=0;nz=1}
    else if(t<=leg+turn){
      const theta=(t-leg)/c;
      nx=-sin(theta);nz=cos(theta);x=corner-c*nx;z=-8-c*nz;
    }else{
      const s=t-leg-turn,j=Math.min(1,Math.floor(s/run));
      const side=s-j*run>run/2?-1:1,dist=side<0?(j+1)*run-s:s-j*run;
      const z0=-8+4*(j+(side<0?1:0));
      if(dist<r*a){
        const theta=dist/r;
        nx=-cos(theta);nz=side*sin(theta);x=pier+r*nx;z=z0+r*nz;
      }else if(dist<bend){
        const theta=(bend-dist)/f;
        nx=-cos(theta);nz=side*sin(theta);x=pier-f-f*nx;z=z0+side*span-f*nz;
      }else{x=pier;z=z0+side*(span+dist-bend);nx=-1;nz=0}
    }
    return {x:x+d*nx,z:(z+d*nz)*half,nx,nz:nz*half};
  }
  const stops=[0,leg];
  function advance(step,n=count){
    const from=stops.at(-1);
    for(let i=1;i<=n;i++)stops.push(from+i*step/n);
  }
  advance(turn);
  for(let i=0;i<4;i++){
    advance(r*a);advance(f*a);advance(flat,1);advance(f*a);advance(r*a);
  }
  advance(turn);advance(leg,1);
  stops[stops.length-1]=length;
  return {length,stops,at,first:leg+turn,run};
}
