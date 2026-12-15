// A modern souvenir for Sophie's time machine, drawn at print resolution.
export const finds=[
 {name:'Crocodile',titles:['Nile crocodile','Eyes above the water']},
 {name:'Boat',titles:['A boatload of grain','A square sail','The lookout']},
 {name:'Plants',titles:['Papyrus','Blue water lilies']}
]
export const found=new Set()
export function collect(title){
 const i=finds.findIndex(f=>f.titles.includes(title))
 if(i<0||found.has(i))return false
 found.add(i)
 return true
}
export function medallion(only=-1){
 const cv=document.createElement('canvas');cv.width=cv.height=1024
 const c=cv.getContext('2d')
 c.scale(4,4);c.translate(128,128)
 const ink='#092931',mint='#64d7c4',brick='#b9542e',linen='#fff0c1',sand='#ebb258'
 const metal=c.createLinearGradient(-81,-111,93,118)
 ;['#c68436','#ffe49e','#b8732b','#fff1bf','#ce832d'].forEach((col,i)=>metal.addColorStop(i/4,col))
 const disk=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
 const path=(d,fill,edge=ink,width=1.5)=>{
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
 }
 c.lineJoin=c.lineCap='round'
 disk(0,0,128,metal);disk(0,0,123,ink);disk(0,0,120,metal);disk(0,0,116,ink)
 c.save()
 for(let i=0;i<60;i++){
  c.rotate(Math.PI/30)
  path('M-4 -116H4L3 -109H-3Z',[mint,sand,brick,linen][i%4],null)
 }
 c.restore()
 disk(0,0,107,metal);disk(0,0,104,ink)
 function flower(){
  for(let i=-3;i<4;i++){
   c.save();c.rotate(i*.37)
   path('M0 0Q-20 -32 0 -66Q20 -32 0 0',i%2?mint:'#2478a2',sand,2)
   path('M0 -6V-51',null,linen,1);c.restore()
  }
  path('M-32 -11Q0 -4 32 -11Q9 16 0 16Q-9 16 -32 -11',metal)
  path('M0 13V39',null,mint,6)
 }
 function boat(){
  path('M-65 3Q-26 17 59 3L71 -5Q62 15 45 20L-38 21Q-56 20 -65 3',metal,linen,2)
  path('M-11 10V-73M-55 4L-11 -73L50 7M-43 -64H31',null,sand,2.5)
  path('M-37 -64H29Q53 -32 25 -6H-43Q-19 -30 -37 -64Z',linen,metal,2)
  path('M-28 -59Q-12 -38 -32 -10M-3 -59Q11 -37 -6 -10M21 -59Q39 -34 17 -10',null,brick,2)
  for(let j=0;j<2;j++)path('M-59 '+(28+7*j)+'q11 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0',null,mint,2)
 }
 function croc(){
  path('M-88 3Q-84 -4 -79 -2L-52 -5Q-46 -21 -36 -12L-27 -12L-20 -19L-13 -13L-4 -21L5 -15L15 -20L21 -14L31 -17L38 -10Q63 3 85 -21Q77 -1 54 7Q37 10 22 7L30 21L14 20L8 8H-24L-30 21H-44L-34 7L-77 13Q-87 12 -88 3Z',mint,linen,2)
  path('M-87 4L-51 3L-57 7L-62 4L-67 8L-72 5L-76 8L-80 5',ink)
  disk(-44,-7,4,metal);disk(-44,-7,2,ink)
  for(let j=0;j<6;j++)disk(j*9-20,-6,2.5,ink)
 }
 function draw(i,x,y,s){c.save();c.translate(x,y);c.scale(s,s);[croc,boat,flower][i]();c.restore()}
 if(only>=0)draw(only,0,only===0?0:23,only===2?1.32:1.01)
 else{
  c.save();c.beginPath();c.arc(0,0,100,0,Math.PI*2);c.clip()
  disk(23,-42,31,metal);disk(23,-42,26,brick)
  draw(1,-15,-11,.78)
  for(let i of [-1,1])draw(2,78*i,25,.56)
  draw(0,0,45,.87)
  c.restore()
  c.fillStyle=linen;c.textAlign='center';c.font='bold 11px Georgia,serif'
  c.fillText('G I Z A',0,76)
  disk(-30,72,2,sand);disk(30,72,2,sand)
 }
 return cv
}
