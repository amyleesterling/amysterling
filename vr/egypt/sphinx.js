// Original interpretive reconstruction. Dimensions in metres. +Z is east.
// Surface profiles run from bottom to top, or hindquarters to chest.
import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
const {sin,cos,abs,exp,pow,sqrt,PI,max,min}=Math, tau=PI*2
const sat=x=>min(1,max(0,x)), gauss=x=>exp(-x*x), sp=(x,n)=>Math.sign(x)*pow(abs(x),n)
function spline(rows){
 return t=>{
  let i=0
  while(i<rows.length-2&&t>rows[i+1][0])i++
  const p=rows[max(0,i-1)],a=rows[i],b=rows[i+1],q=rows[min(i+2,rows.length-1)]
  const h=b[0]-a[0],x=sat((t-a[0])/h)
  return a.slice(1).map((v,j)=>{
   const k=j+1
   const slope=(l,m,r)=>{
    const d=(m[k]-l[k])/(m[0]-l[0]||1),e=(r[k]-m[k])/(r[0]-m[0]||1)
    return d*e<=0?0:2*d*e/(d+e)
   }
   return v+(b[k]-v)*x*x*(3-2*x)+x*(1-x)*h*((1-x)*slope(p,a,b)-x*slope(a,b,q))
  })
 }
}
function surface(nx,ny,fn){
 const g=new T.BufferGeometry(),pos=[],idx=[],uv=[],color=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const [x,y,z,shade=1,u=x/4,v=y/4]=fn(i/nx,j/ny)
   const t=y+.028*sin(x*1.7+z*.8)+.06*sin(z*.35+x*.61)
   const w=sat((12-y)/4)
   const layer=.055*sin(t*4.9)+.024*sin(t*16)+.025*sin(t*37)-.18*gauss(sin(t*2.34)*8)
   const c=shade*(.99+w*layer)*(.65+.35*sat(y/1.1))
   pos.push(x,y,z);uv.push(u,v);color.push(c,c*.95,c*.88)
   if(i&&j){let k=j*(nx+1)+i;idx.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return g
}
function head(parts){
 // jaw, cheeks, temples, forehead
 const jaw=spline([[12.92,.17,2.77,2.61],[13.05,.79,3.21,1.92],[13.28,1.21,3.49,.4],[13.55,1.47,3.55,-.56],[14.2,1.8,3.52,-1.4],[15.23,2.06,3.43,-1.85],[16.41,2.13,3.34,-2],[17.36,2.16,3.28,-1.95],[18.44,2.06,3.09,-1.8],[19.25,1.55,2,-1.4],[19.68,.08,.22,.02]])
 parts.push(surface(260,198,(u,v)=>{
  let a=(u-.5)*tau,y=12.92+v*6.76,[r,front,back]=jaw(y)
  let x=r*sin(a),h=abs(x),z=back+(front-back)*(.5+.5*sp(cos(a),.73)),c=1
  if(cos(a)>0){
   const G=(dx,dy,w,l)=>gauss(dx/w)*gauss(dy/l)
   let d=0
   // Broad cheek planes, orbital rim, temples and chin
   d+=.21*G(h-1.16,y-15.54,.63,.54)-.14*G(h-1.48,y-14.64,.48,.56)
   d+=.15*G(x,y-13.56,.78,.32)-.08*G(x,y-13.89,.69,.1)
   const X=(h-.89)/.66,Y=y-16.24-.082*X
   d-=.23*G(X,Y,1.19,.42)
   const lid=max(0,1-X*X),top=.25*lid,base=-.155*lid
   if(abs(X)<1.55){
    const mask=sat((1.07-abs(X))*12)
    d+=mask*(.254*lid*gauss((Y-.04)/.25)+.105*gauss((Y-top-.05)/.071)+.075*gauss((Y-base+.025)/.06))
    d-=mask*.075*gauss((Y-top-.168)/.042)
    c-=mask*(.45*gauss((Y-top+.012)/.035)+.32*gauss((Y-base-.017)/.028))
    c-=.56*G(X,Y-.036,.28,.168)
   }
   const brow=Y-.48-.13*(1-X*X)+.06*X
   d+=.22*gauss(brow/.18)*gauss((X/1.28)**2)
   c-=.48*gauss((brow-.025)/.085)*gauss((X/1.24)**2)
   // Bridge, alae and nostrils
   d+=.46*G(x,y-15.97,.29,.78)+.71*G(x,y-15.45,.34,.53)
   d+=.42*G(h-.34,y-15.25,.186,.19)-.16*G(h-.247,y-15.145,.099,.061)
   c-=.72*G(h-.25,y-15.15,.114,.065)
   d-=.066*G(h-.53,y-15.24,.054,.18)
   d+=.086*G(h-.115,y-14.89,.082,.18)
   // Closed lips with an upturned corner
   const M=y-14.417-.068*(h/.82)**2,lip=gauss((h/.795)**4)
   d+=lip*(.225*gauss((M-.104-.043*gauss((h-.21)/.14))/.115)+.26*gauss((M+.134)/.128)-.093*gauss(M/.036))
   c-=.76*gauss(M/.047)*gauss((h/.87)**4)
   d-=.072*G(h-.82,M,.106,.119)
   z+=d*sat(cos(a)*3)
   c-=.27*gauss((y-17.45)/.16)
  }
  return [x,y,z,c,(u-.5)*4,y/3.2]
 }))
 // Striated nemes, its crown and lower flaps
 const hood=spline([[8.4,3.45,1.28,-3.3],[10.4,3.96,1.67,-4.25],[12.4,3.65,1.84,-4.5],[14.4,4.76,1.58,-4.15],[15.18,4.98,1.56,-3.85],[17.05,4.12,1.83,-3.38],[17.88,3.55,2.6,-3.14],[18.72,2.92,3.02,-2.76],[19.53,2.1,2.48,-2.04],[20.06,.1,.31,.02]])
 parts.push(surface(112,188,(u,v)=>{
  const a=(u-.5)*tau,y=8.4+11.66*v,[w,f,b]=hood(y)
  let d=.04*cos((y+.18*cos(a))*19),x=(w+d)*sp(sin(a),.72)
  const z=(f+b)/2+((f-b)/2+d)*sp(cos(a),.63)
  return [x,y,z,.91+2.3*d,u*7,y/3]
 }))
 const flap=spline([[8.97,1.43,3.36,3.35],[9.21,1.33,3.45,3.57],[10.8,1.3,3.55,3.22],[12.84,1.58,3.67,2.43],[14.92,1.88,4.96,1.68],[15.8,1.96,4.56,1.37],[17.37,1.89,3.73,1.47],[18.1,1.31,3.22,1.69],[18.7,1.24,2.48,1.2]])
 for(const s of [-1,1]){
  parts.push(surface(56,200,(u,v)=>{
   const a=tau*(u-.5)*s,y=8.97+9.73*v,[lo,hi,f]=flap(y),x=(lo+hi)/2+sp(sin(a),.56)*(hi-lo)/2
   let groove=gauss(sin((y+.078*x)*PI/.325)*2.2)
   let z=f-1.1+1.16*sp(cos(a),.52)-.1*groove-.164*(x-lo)
   return [s*x,y,z,.99-.24*groove,u*2,y/4]
  }))
  // Auricle relief
  parts.push(surface(52,36,(u,v)=>{
   let a=tau*u,r=v,x=2.21+r*.412*cos(a)+.09*sin(a)*r
   let y=15.73+r*.84*sin(a),z=1.81+.47*gauss((r-.77)/.19)+.21*gauss((r-.41)/.16)+.19*gauss((y-15.06)/.27)
   return [s*x,y,z,.68+.29*r,x/3,y/3]
  }))
 }
 // brow band
 parts.push(surface(84,12,(u,v)=>{
  let a=(u-.5)*3.68,x=2.47*sin(a),y=17.43+.39*v+.045*cos(a)
  return [x,y,1.06+(2.30+.045*sin(PI*v))*cos(a),.9+.1*sin(PI*v),u*2,y/3]
 }))
}
function body(parts){
 const width=spline([[-47,.08,2],[-46,4.8,4.8],[-43,8.7,7.7],[-38,9.2,8.7],[-31,7.3,8.3],[-23,6.36,8.3],[-14,7.16,9.41],[-6,7.85,11.23],[-2,7.91,11.89],[1,7.62,11.05],[3,6.69,9.04],[4.85,4.45,5.91],[5.77,.15,1.9]])
 function stratum(y,z){return .12*sin(2.53*y+.25*sin(z))+.047*sin(9*y+sin(z*.68))+.028*sin(16*y+sin(z*1.73))+.044*sin(.91*z)}
 parts.push(surface(128,164,(u,v)=>{
  const a=(u-.5)*tau,z=-47+52.77*v,[w,h]=width(z)
  let y=h*(.38+.62*sp(cos(a),.75)),x=sp(sin(a),.71)*(w+stratum(y,z))*(1-.18*sat(y/h))
  return [x,y,z,1-.35*gauss(x/3)*gauss((z-3)/2)*sat(y/8),z/6,u*7]
 }))
 const neck=spline([[6.9,5,4,-6],[9.3,4.1,3.24,-5.8],[11.4,3.3,2.64,-4],[13.4,2.51,2.2,-3.2],[16.3,2.2,1.7,-1.8]])
 parts.push(surface(76,87,(u,v)=>{
  let a=tau*u,y=6.9+v*9.4,[w,f,b]=neck(y)
  return [(w+.37*stratum(y,0))*sin(a),y,(f+b)/2+(f-b)/2*cos(a),.75,u*4,y/4]
 }))
 const arm=spline([[-9,3.6,4.42,6.3],[-1,4.89,3.32,6.92],[3,5.49,2.87,5.83],[8,5.96,2.53,4.2],[16.3,5.93,2.35,3.32],[20,5.9,2.54,3.59],[22.61,5.82,2.86,3.22],[24.77,5.82,2.7,2.65],[25.84,5.82,1.74,1.94],[26,5.82,.1,.5]])
 for(let s of [-1,1]){
  parts.push(surface(112,112,(u,v)=>{
   let a=tau*(u-.5)*s,z=-9+35*v,[cx,w,h]=arm(z)
   const q=sp(sin(a),.56),groove=gauss(sin(PI*(2*q))*4.4)*sat((z-20)/4)*sat((.9-abs(q))*8)
   let y=h*(.33+.67*sp(cos(a),.6))-.3*groove
   return [s*(cx+q*(w+stratum(y,z)*.55)),y,z-.34*groove,1-.46*groove,z/4,u*4]
  }))
  // Four independently rounded toe tips emerge from each broad forepaw.
  for(let j=0;j<4;j++){
   const cx=5.82+(j-1.5)*1.37
   parts.push(surface(40,32,(u,v)=>{
    const a=tau*(u-.5)*s,k=(v-.5)*PI
    const f=sp(cos(k),.52),q=sp(sin(k),.52)
    const y=1.08+(1.52-.11*abs(j-1.5))*q
    const x=cx+.78*f*sp(sin(a),.7)
    const z=23.52+(3.03-.19*abs(j-1.5))*f*sp(cos(a),.74)+stratum(y,x)*.29
    return [s*x,y,z,.96-.22*abs(sin(a))**8,u*2,y/3]
   }))
  }
  const thigh=spline([[-46,4,.2,.2],[-42,6.3,2.9,5.1],[-37,6.9,2.7,6.56],[-32,6.7,2.29,5.66],[-29,6.97,1.53,3.09],[-21,7.4,1.44,2.2],[-19,7.4,.1,.5]])
  parts.push(surface(60,70,(u,v)=>{
   let z=-46+27*v,[cx,w,h]=thigh(z),a=tau*u*s,y=h*(.34+.66*sp(cos(a),.69))
   return [s*(cx+sp(sin(a),.73)*(w+stratum(y,z)*.6)),y,z,1,z/5,u*3]
  }))
 }
 const tail=new T.CatmullRomCurve3([[-3,3,-45],[-5,2.5,-46],[-1,1.3,-47],[5,1,-46],[8.91,1,-42],[9.61,1.3,-37],[9.11,1.66,-33],[8.6,2.15,-31]].map(p=>new T.Vector3(...p)))
 const tube=new T.TubeGeometry(tail,80,.53,12)
 tube.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(tube.attributes.position.count*3).fill(.91),3))
 parts.push(tube)
}
export function carve(){
 const parts=[];head(parts);body(parts)
 const geo=mergeGeometries(parts)
 geo.computeBoundingBox()
 return geo
}
