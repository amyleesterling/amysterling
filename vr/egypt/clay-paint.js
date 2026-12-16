// The same tools draw on the clay, the web tray and the two VR palettes.
// These signs are individual Gardiner sign-list entries in the bundled
// Noto Sans Egyptian Hieroglyphs font. They don't form a translated text.
import {clamp,radius} from './clay-profile.js?v=20'
export const inks=[
 ['Limestone','#fff0c2'],['Egyptian blue','#2077cf'],['Turquoise','#17bcb1'],
 ['Sun gold','#ffc34c'],['Red ochre','#97251b'],['Carbon black','#241a23']
]
export const signs={
 ankh:['Ankh','𓋹','Life','S34'],eye:['Wedjat eye','𓂀','Protection','D10'],
 scarab:['Scarab','𓆣','A beetle','L1'],lotus:['Lotus','𓆸','A water lily','M9'],
 owl:['Owl','𓅓','The sound m','G17'],sun:['Sun disk','𓇳','The sun','N5']
}
export const bands={rim:'Double line',water:'Water zigzag',petals:'Lotus border',chain:'Linked diamonds'}
export const tools={brush:'Brush',erase:'Eraser',...Object.fromEntries(Object.entries(signs).map(([k,v])=>[k,v[0]])),...bands}
export const isPen=tool=>tool==='brush'||tool==='erase'
const own=(table,k)=>typeof k==='string'&&Object.hasOwn(table,k)
export const loadSigns=()=>document.fonts.load('160px Glyph',Object.values(signs).map(s=>s[1]).join('')).then(set=>set.length>0,()=>false)
export const sizes=['Fine','Medium','Bold']
const round=x=>Math.round(x*10000)/10000

// u runs around the jar, v runs up its side. Store the stamp size at
// contact, so pulling a painted neck stretches the pattern with the clay.
export function markAt({tool,ink,size},shape,{u,v}){
 const circumference=2*Math.PI*radius(shape,v)
 const scale=[.65,1,1.44][size]
 const span=(tool==='brush'?.009:tool==='erase'?.032:own(bands,tool)?.05:.092)*scale
 return {tool,ink,w:round(Math.min(.32,span/circumference)),h:round(Math.min(.63,span/shape.h)),path:[round(u),round(v)]}
}
export function validMarks(marks){
 let count=0
 return Array.isArray(marks)&&marks.length<=1024&&marks.every(m=>m&&own(tools,m.tool)&&
  Number.isInteger(m.ink)&&!!inks[m.ink]&&[m.w,m.h].every(f=>Number.isFinite(f)&&f>.001&&f<.7)&&
  Array.isArray(m.path)&&(count+=m.path.length)<=120000&&m.path.length>=2&&m.path.length%2===0&&
  m.path.every(f=>Number.isFinite(f)&&f>=0&&f<=1))
}
function glyph(g,char){
 g.font='160px Glyph'
 g.textAlign='left';g.textBaseline='alphabetic'
 const m=g.measureText(char)
 const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
 const height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
 const f=.94/Math.max(1,width,height)
 g.scale(f,f)
 const x=m.actualBoundingBoxLeft-width/2,y=m.actualBoundingBoxAscent-height/2
 g.fillText(char,x,y)
 g.lineWidth=2.1;g.strokeText(char,x,y)
}
// Each border is continuous at the seam. Draw an integral number of motifs.
function border(g,tool,n){
 g.lineWidth=.072
 g.beginPath()
 const edge=tool==='rim'?.126:.45
 for(const y of [-edge,edge]){g.moveTo(0,y);g.lineTo(n,y)}
 for(let i=0;i<n;i++){
  if(tool==='water'){
   g.moveTo(i,.255);g.lineTo(i+.5,-.255);g.lineTo(i+1,.255)
  }else if(tool==='chain'){
   g.moveTo(i,0);g.lineTo(i+.5,-.292);g.lineTo(i+1,0);g.lineTo(i+.5,.292);g.closePath()
   g.moveTo(i+.563,0);g.arc(i+.5,0,.063,0,Math.PI*2)
  }else if(tool==='petals'){
   g.moveTo(i+.5,.33);g.quadraticCurveTo(i+.22,.082,i+.5,-.33);g.quadraticCurveTo(i+.78,.082,i+.5,.33)
   g.moveTo(i+.5,.33);g.quadraticCurveTo(i+.19,.27,i+.07,-.23);g.quadraticCurveTo(i+.46,-.056,i+.5,.33)
   g.quadraticCurveTo(i+.81,.27,i+.93,-.23);g.quadraticCurveTo(i+.54,-.056,i+.5,.33)
  }
 }
 g.stroke()
}
export function toolSample(g,tool,x,y,w,h,color){
 g.save()
 g.translate(x,y)
 g.fillStyle=g.strokeStyle=color;g.lineJoin='round';g.lineCap='round'
 if(own(signs,tool)){
  g.scale(w,h);glyph(g,signs[tool][1])
 }else if(own(bands,tool)){
  g.translate(-w/2,0);g.scale(w/2,h*.67);border(g,tool,2)
 }else{
  g.scale(w/24,h/24);g.translate(-12,-12);g.lineWidth=1.8
  g.stroke(new Path2D(tool==='erase'?'M9 20L3 14Q2 13 3 12L13 2L22 11L13 20H9M7 8L16 17M12 20H22':'M9 13L18 3C21 0 24 3 21 6L12 16ZM9 14Q5 14 5 17Q5 20 2 21C9 22 13 19 11 16'))
 }
 g.restore()
}
function line(g,mark,i){
 const a=mark.path
 const v1=a[i+1],u1=a[i]
 const v0=i?a[i-1]:v1
 let u0=i?a[i-2]:u1
 if(Math.abs(u1-u0)>.5)u0+=u1>u0?1:-1
 if(i===0||u0===u1&&v0===v1){
  g.beginPath();g.arc(u1/mark.w,-v1/mark.h,.5,0,Math.PI*2);g.fill()
 }else{
  g.beginPath();g.moveTo(u0/mark.w,-v0/mark.h);g.lineTo(u1/mark.w,-v1/mark.h);g.stroke()
 }
}
// Copy across the seam with a margin for the part of a brush or sign that
// spills over it. The inside and rolled lip stay clear of spilled pigment.
export function paint(g,mark,tailOnly=false){
 const {tool,ink,w,h,path}=mark,W=g.canvas.width,H=g.canvas.height
 g.save()
 g.translate(0,H)
 g.fillStyle=g.strokeStyle=inks[ink][1];g.lineCap=g.lineJoin='round'
 if(tool==='erase')g.globalCompositeOperation='destination-out'
 if(own(bands,tool)){
  const n=clamp(Math.round(1/w),5,36)
  g.translate(0,-path[1]*H);g.scale(W/n,H*h);border(g,tool,n)
 }else{
  g.scale(W*w,H*h)
  for(const offset of [-1,0,1]){
   g.save();g.translate(offset/w,0)
   if(isPen(tool)){
    g.lineWidth=1
    for(let i=tailOnly?path.length-2:0;i<path.length;i+=2)line(g,mark,i)
   }else{
    g.translate(path[0]/w,-path[1]/h)
    glyph(g,signs[tool][1])
   }
   g.restore()
  }
 }
 g.restore()
}
export function extend(mark,{u,v}){
 const a=mark.path,du=Math.abs(u-a.at(-2))
 if(Math.hypot(Math.min(du,1-du)/mark.w,(v-a.at(-1))/mark.h)<.049)return false
 a.push(round(u),round(v))
 return true
}
