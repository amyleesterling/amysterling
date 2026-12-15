// Shapes are interpretive. All lengths are metres. The host batches by material.
import * as T from './three.module.min.js'
const pi=Math.PI
export function calcite(){
 const c=document.createElement('canvas')
 c.width=c.height=512
 const ctx=c.getContext('2d'),im=ctx.createImageData(512,512)
 let seed=302
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const a=2*pi*x/512,t=y+15*Math.sin(a+y*.018)+7*Math.sin(2*a-y*.04)+2*Math.cos(5*a+y*.08)
  seed=seed*16807%2147483647
  const v=.48+.16*Math.sin(t*.13)+.12*Math.cos(t*.31)+.23*Math.pow(Math.abs(Math.sin(t*.07)),14)+.03*Math.sin(t*1.31)+.06*seed/2147483647
  im.data.set([153+112*v,88+168*v,32+218*v,255],4*(512*y+x))
 }
 ctx.putImageData(im,0,0)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}
export function objects({shape,box,ring,oval,rod,ao,pick,lot=f=>f()}){
 function turn(k,x,y,z,profile){
  const path=profile.map(p=>new T.Vector2(...p))
  const g=new T.LatheGeometry(path,48)
  // Keep mineral bands continuous along the outside of the carved vessel.
  const uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setY(j,path[j%path.length].y/.49+.01)
  shape(g,k,x,y,z)
 }
 function vessel(x,y,z,h,k='honey',style=0){
  const r=h*[.45,.33,1.26,.58][style]
  const profiles=[
   [[0,0],[.52,0],[.59,.03],[.58,.08],[.48,.1],[.44,.2],[.48,.25],[.81,.39],[.94,.48],[1,.6],[.99,.7],[.9,.78],[.7,.83],[.65,.88],[.66,.93],[.8,.95],[.83,.98],[.79,1],[.6,1],[.54,.94],[.54,.83],[.8,.7],[.78,.53],[0,.2]],
   [[0,0],[.54,0],[.62,.02],[.88,.31],[.99,.59],[1,.68],[.98,.73],[.91,.78],[.56,.87],[.49,.93],[.55,.95],[.65,.96],[.64,.99],[.6,1],[.43,1],[.4,.95],[.41,.87],[.85,.72],[0,.12]],
   [[0,0],[.39,0],[.44,.07],[.45,.13],[.65,.27],[.84,.49],[.97,.8],[1,.96],[.99,1],[.95,1],[.92,.84],[.79,.55],[.62,.35],[.36,.21],[0,.18]],
   [[0,0],[.71,0],[.73,.09],[.56,.15],[.58,.45],[.7,.81],[.8,.9],[.85,.92],[.85,.99],[.57,1],[.53,.95],[.42,.45],[0,.15]]]
  turn(k,x,y,z,profiles[style].map(([u,v])=>[r*u,h*v]))
  ao(x,y,z,r*3.4,r*3.4)
  if(style===0){
   rod(k,x,y+h,z,r*.83,h*.043,r*.74)
   oval(k,x,y+h*1.055,z,h*.102,h*.06,h*.102)
  }
  if(k==='glaze'||k==='lapis'){
   for(let i of [-1,1])ring('electrum',x,y+.66*h+i*.046*h,z,r*.998,h*.009)
   for(let j=0;j<30;j++){
    const a=2*j*pi/30
    oval(j%2?'lapis':'electrum',x+Math.sin(a)*r,y+.66*h,z+Math.cos(a)*r,.021*h,.04*h,.009*h,a)
   }
  }
  const [title,desc]=k==='glaze'?['Blue vessel','Look at the light on the glaze. Ancient Egyptian faience has a glassy surface over a core made with crushed quartz. Compare its color with the tiles in Djoser’s tomb.']:style===2?['Copper basin','A servant could pour water over a guest’s hands. What would catch the water underneath?']:style===3?['Ointment pot','Small jars could hold precious oils and ointments. Look for the wide rim around the opening.']:k==='honey'?['Calcite jar','Notice the stripes in the stone. Carvers hollowed out a solid block. A thin wall lets light shine through.']:['Polished jar','Stone vessels took many hours to hollow and polish. What shape is the opening?']
  pick(x,y+h*.52,z,2*r,h*1.06,2*r,title,desc)
 }
 function ewer(x,y,z){
  turn('bronze',x,y,z,[[0,0],[.086,0],[.097,.007],[.102,.02],[.123,.105],[.125,.161],[.12,.189],[.11,.207],[.051,.256],[.049,.304],[.069,.318],[.071,.328],[.061,.329],[.039,.308],[.041,.244],[.105,.182],[0,.012]])
  const spout=new T.CatmullRomCurve3([[.09,.18],[.151,.209],[.194,.284],[.223,.293]].map(([u,v])=>new T.Vector3(u,v,0)))
  shape(new T.TubeGeometry(spout,18,.014,14,false),'bronze',x,y,z)
  ring('bronze',x,y+.323,z,.069,.004)
  for(let i=0;i<4;i++)ring(i===2?'electrum':'bronze',x,y+.263+i*.01,z,.051,.003)
  ao(x,y,z,.46,.46)
  pick(x+.04,y+.16,z,.33,.34,.25,'Copper ewer','Follow the spout from the shoulder up to the lip. The water would come out in a thin stream. Can you find the matching basin?')
 }
 function jewels(x,y,z){
  box('midnight',x,y+.009,z,.68,.018,.54)
  for(let i=0;i<74;i++)box('midnight',x-.326+i*.009,y+.006,z+.276,.006,.008,.031+Math.sin(i*12.37)*.008)
  for(const s of [-1,1]){
   for(const d of [.305,.319])box('electrum',x+s*d,y+.019,z,.003,.002,.54)
   for(let i=0;i<25;i++)box('oat',x+s*.31,y+.02,z-.25+i*.02,.009,.002,.009,pi/4)
  }
  ao(x,y+.015,z,.63,.54)
  const colors=['electrum','glaze','carnelian','electrum','lapis','glaze','electrum','carnelian','electrum']
  for(let j=0;j<colors.length;j++){
   const r=.106+j*.018,n=19+j*5
   for(let i=0;i<=n;i++){
    const a=(i/n-.5)*4.52
    const k=i%7===0?'electrum':colors[j]
    const px=x+r*Math.sin(a),pz=z-.037+r*Math.cos(a)
    if(j===8)oval(k,px,y+.031,pz,.008,.01,.019,a)
    else shape(new T.CylinderGeometry(.008,.0085,.016,10),k,px,y+.03,pz,pi/2,a)
   }
  }
  for(const s of [-1,1]){
   const u=x+s*.145,v=z-.156
   oval('electrum',u,y+.03,v,.083,.014,.025,s*.88)
   oval('lapis',u,y+.044,v,.018,.008,.017)
   ring('electrum',u,y+.047,v,.02,.002)
  }
  pick(x,y+.045,z,.56,.085,.5,'A collar of many colours','Look for the repeating bands of blue, red and gold. This imagined collar uses the colors of faience, carnelian and gold. Compare it with a surviving collar from centuries later.')
 }
 function mirror(x,y,z){
  turn('lapis',x,y,z,[[0,0],[.064,0],[.067,.01],[.063,.018],[.032,.025],[.026,.077],[.022,.145],[.029,.205],[.048,.23],[0,.23]])
  for(const h of [.026,.042,.182,.19,.204,.215,.225])ring('electrum',x,y+h,z,.029+Math.max(0,h-.19)*.44,.004)
  shape(new T.SphereGeometry(1,64,36).scale(.157,.145,.014),'bright',x,y+.368,z,-.17,.18)
  for(const [r,b] of [[.14,.0018],[.143,.0014],[.149,.004]])
   shape(new T.TorusGeometry(r,b,8,64).scale(1.053,.97,1),'electrum',x,y+.368,z,-.17,.18)

  ao(x,y,z,.21,.21)
  pick(x,y+.28,z,.32,.51,.06,'Polished mirror','A polished metal disc can reflect your face. Look for a similar shape in a later mirror from the Middle Kingdom.')
 }
 function cuffs(x,y,z){
  for(let j=0;j<2;j++){
   const u=x+.097*j,v=z-.105*j
   turn('electrum',u,y,v,[[.052,0],[.059,0],[.061,.006],[.058,.014],[.056,.036],[.062,.05],[.059,.054],[.053,.054],[.051,.045],[.05,.005],[.052,0]])
   for(let i=0;i<24;i++){
    const a=i*pi/12
    box(i%2?'lapis':'glaze',u+.057*Math.sin(a),y+.027,v+.057*Math.cos(a),.011,.022,.003,a)
   }
   ao(u,y,v,.17,.17)
  }
  pick(x+.05,y+.034,z-.05,.23,.09,.23,'Inlaid bracelets','Tiny pieces of colored stone fit side by side in these imagined bracelets. Find the rows of beads in the later museum example.')
 }
 const handle=(make,options)=>(...args)=>lot(()=>make(...args),options)
 const ware=handle(vessel),jug=handle(ewer),bangles=handle(cuffs)
 function courtTable(x,z){
  const y=.862
  box('oat',x,.855,z,1.74,.012,.832)
  handle(jewels,{beads:true})(x,y,z+.09)
  handle(mirror)(x,y,z-.289)
  jug(x-.339,y,z-.247)
  ware(x+.31,y,z-.248,.347)
  ware(x+.543,y,z-.094,.31,'glaze',1)
  ware(x-.55,y,z-.013,.394,'honey',1)
  ware(x-.428,y,z+.142,.164,'honey',3)
  bangles(x+.404,y,z+.271)
  ware(x-.699,y,z+.23,.104,'bronze',2)
  ware(x+.685,y,z+.21,.103,'electrum',2)
 }
 return {vessel:ware,ewer:jug,cuffs:bangles,courtTable}
}
