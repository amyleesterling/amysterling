import * as T from './three.module.min.js'
import {exhibit} from './models.js?v=14'
import {seedRandom} from './masonry.js?v=14'
const {cos,sin,PI}=Math

// Curved harp neck, soundbox and strings are individual solid parts.
function harp(m,x,y,z){
 const {curve,bar,oval,ring}=m
 const base=[x-.67,y+.22,z],neck=[x+.61,y+1.87,z]
 curve('teak',[base,[x-.039,y+.27,z],[x+.642,y+.74,z],[x+.721,y+1.38,z],neck],.069,36)
 curve('gold',[[x-.533,y+.302,z],[x+.008,y+.331,z],[x+.572,y+.785,z],[x+.653,y+1.38,z],neck],.017,36)
 oval('ebony',x-.125,y+.274,z,.706,.182,.291,0,0,.258,32)
 oval('gold',x-.14,y+.411,z,.612,.024,.189,0,0,.251)
 for(let j=0;j<9;j++){
  const a=j/9
  const end=[x+.683+.046*sin(a*PI),y+1.795-a*.85,z]
  bar('paleGold',[x-.65+a*1.018,y+.316+a*.25,z],end,.0046)
  bar('gold',[end[0]-.096,end[1],z],[end[0]+.157,end[1],z],.017)
  oval('lapis',end[0]+.173,end[1],z,.042,.029,.028)
 }
 oval('gold',...neck,.094,.104,.088)
 for(let j=0;j<3;j++)ring(j===1?'lapis':'gold',x+.63,y+1.766+j*.025,z,.072,.01)
}

function incense(m,x,y,z){
 const {lathe,ring,shaft}=m
 lathe('gold',x,y,z,[[0,0],[.28,0],[.28,.059],[.217,.093],[.094,.24],[.067,.42],[.065,1.039],[.152,1.13],[.251,1.2],[.298,1.316],[.296,1.343],[.261,1.332],[.219,1.228],[0,1.195]])
 for(let i=0;i<5;i++)ring(i%2?'malachite':'lapis',x,y+.263+i*.191,z,.079,.023)
 shaft('inlay',x,y+1.258,z,.259,.103,.299,28,'petals',1)
 shaft('obsidian',x,y+1.28,z,.245,.042,.249)
 for(let j=0;j<24;j++)m.oval(j%3?'dark':'ruby',x+sin(j*2.4)*.009*j,y+1.32-j*.001,z+cos(j*2.4)*.009*j,.056,.029,.054)
}

// A 3 x 10 senet board with two sets of shaped pieces. The exact rules
// of the early game are unknown, so it is shown as an object to explore.
function game(m,x,y,z){
 m.box('ebony',x,y+.058,z,1.35,.116,.482)
 m.panel('rosettes',x,y+.054,z+.243,1.313,.079)
 for(let i=0;i<30;i++){
  const a=x+(i%10-4.5)*.127,b=z+(Math.floor(i/10)-1)*.127
  m.box(i%2?'alabaster':'plaster',a,y+.123,b,.118,.015,.118)
  if(i>24)m.ring('lapis',a,y+.134,b,.036,.004)
  if([0,2,3,4,6,8,12,15,18,21,22,23].includes(i)){
   const h=i%2===0
   m.lathe(h?'malachite':'carmine',a,y+.133,b,[[0,0],[.046,0],[.046,.016],[.037,.024],[h?.014:.033,.071],[h?.026:.022,.092],[0,.102]],18)
  }
 }
 for(let i=0;i<4;i++)m.box(i===1?'ebony':'teak',x-.42+i*.039,y+.011,z+.298,.021,.014,.156,.22-i*.087)
}

export function exhibits(scene,m,tools){
 const {table,treasures,ao,block,pick,scribe,food,pot}=tools
 const {box,oval,panel,shaft}=m
 const rnd=seedRandom(342)
 function support(x,z,w){
  table(x,z,w)
  panel('rosettes',x,.783,z+.433,w,.076,Math.max(1,Math.round(w/1.23)))
  for(let s of [-1,1])for(let t of [-1,1]){
   const a=x+s*(w/2-.1),b=z+t*.32
   shaft('gold',a,.075,b,.078,.116,.06,14)
   shaft('gold',a,.676,b,.071,.064,.071,14)
  }
 }
 support(-5.01,-13.1,2.14);treasures.courtTable(-5.01,-13.1)
 scribe(4.88,-13.1)
 support(-5.02,-20.41,2.15)
 game(m,-5.02,.85,-20.41)
 pick(-5.02,1,-20.41,1.39,.31,.79,'Senet','Count ten squares across and three down. Two players raced their pieces across the board. No one knows every rule used in the Old Kingdom.')
 support(5.02,-20.41,2.15)
 for(let j=0;j<5;j++){
  const x=4.275+j*.374,h=.223+j*.061
  treasures.vessel(x,.85,-20.47+sin(j*3.93)*.119,h,['honey','glaze','bronze','honey','glaze'][j],j%2?1:0)
 }
 for(const s of [-1,1]){
  const x=s*5.052
  exhibit(scene,'coffer',x,0,-28.36,.926,-s*.24)
  block(x,-28.36,1.33,.81);ao(x,0,-28.36,2.9,1.79)
  pick(x,.51,-28.36,1.36,1.02,.81,'The inlaid coffer','Look for the lotus flowers. Woodworkers used tiny pieces of material in different colors to decorate boxes for fine clothes and jewels.')
  for(let j=0;j<3;j++)pot(s*(5.49-.53*j),0,-30-j*.369,.69+rnd()*.443,[1,2,1][j])
  for(const z of [-8.55,-23,-31.47]){
   incense(m,x,0,z);ao(x,0,z,1.29,1.29);block(x,z,.53,.53)
   pick(x,.684,z,.59,1.368,.59,'Incense bowl','Traders brought fragrant tree resins from far away. Warming the resin filled the room with a sweet smell.')
  }
  for(const [u,z,name,h] of [[s*4.78,-36.73,'lion',1.26],[s*4.68,-5.55,'falcon',1.31]]){
   const y=z<-36?.16:0
   box('black',u,y+.431,z,1.186,.862,1.289)
   box('gold',u,y+.863,z,1.211,.037,1.309)
   panel('signs',u,y+.515,z+.649,1.123,.361)
   exhibit(scene,name,u,y+.882,z,h,-s*.192)
   block(u,z,1.22,1.33);ao(u,y,z,2.98,2.68);ao(u,y+.887,z,1.08,1.25)
   if(name==='falcon')pick(u,y+1.44,z,1.17,1.69,1.39,'Falcon of Horus','Look for the curved beak and dark markings by the eyes. A falcon was one way Egyptian artists showed Horus, a god closely linked to kingship.')
   else pick(u,y+1.44,z,1.17,1.69,1.39,'A stone lion','The sculptor carved a rippling mane out of stone. How many other lions can you find near the king?')
  }
  const z=-41.68
  box('ebony',s*3.54,1.54,z,1.267,.84,.83)
  panel('reed',s*3.54,1.594,z+.425,1.229,.62)
  box('gold',s*3.54,1.989,z,1.29,.068,.844)
  block(s*3.54,z,1.26,.83);ao(s*3.54,1.12,z,2.78,1.93)
  exhibit(scene,s<0?'urn':'cat',s*3.56,2.024,z,.724,-s*.17)
  for(const t of [-1,1])treasures.vessel(s*3.56+.459*t,2.024,z+.12,.221,'bronze',3)
 }
 harp(m,-4.82,0,-33.1)
 block(-4.82,-33.1,1.57,.58);ao(-4.82,0,-33.1,2.36,1.37)
 pick(-4.82,.9,-33.1,1.65,1.98,.59,'The harp','Which string looks longest? An Egyptian musician plucked the strings with both hands. Some Old Kingdom tombs show musicians playing harps.')
 support(4.96,-32.78,2.27)
 for(let i=0;i<5;i++)box(i%2?'textile':'navy',4.53, .894+i*.081,-32.78,.774,.083,.595,.027*(i-2))
 pick(4.53,1.048,-32.78,.795,.469,.627,'Folded linen','People spun fibers from flax plants into thread, then wove the thread into cloth.')
 const x=5.53,z=-32.78
 box('teak',x,.895,z,.596,.078,.278)
 shaft('alabaster',x,1.06,z,.083,.282,.069)
 m.curve('teak',[[x-.309,1.306,z],[x,1.193,z],[x+.309,1.306,z]],.049)
 pick(x,1.105,z,.7,.521,.34,'Wooden headrest','The curved wood held a sleeping person’s head above the bed. The base helped keep the headrest upright.')
 m.finish('Royal gifts')
 return [
  [5.06,-14.11,-.233,.98,'scribe',3],[-5.32,-14.21,.37,.948,'woman',2,0,'jeweler'],
  [-5.27,-21.42,.61,1,'official',1],[5.18,-21.32,-.42,1,'woman',3],
  [-4.555,-33.49,0,1,'harpist',1],[-3.407,-33.168,-.31,1,'flutist',2],[5.401,-34.17,-.64,.988,'official',2],
  [19.72,-14.1,-1.74,1,'captain',0],[-19.96,-15.45,1.36,1,'official',3]
 ]
}
