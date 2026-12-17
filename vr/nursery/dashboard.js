// Passenger-side projector. Attached to the *car*, never the headset.
// A translucent scan sits a centimetre in front of the glass with real
// stereo parallax. Repaint only when the field record changes.
import * as T from 'three';
import {pane,beam} from './holo-art.js?v=spit1';
export function dashboard(cabin){
 const mount=new T.Group();
 mount.name='Field scanner';mount.position.set(.601,1.305,-.585);mount.rotation.y=.39;
 cabin.add(mount);
 function base(w,h,d,y,color,lit=false){
   const geo=new T.BoxGeometry(w,h,d),m=lit?new T.MeshBasicMaterial({color,toneMapped:false}):
     new T.MeshStandardMaterial({color,roughness:.5,metalness:.6});
   const box=new T.Mesh(geo,m);box.position.y=y;mount.add(box);
 }
 base(.156,.024,.082,.008,0x12242a);base(.116,.005,.047,.022,0x76fff4,true);
 const sheet=beam(.525,.249,.026);mount.add(sheet);
 const screen=new T.Group();screen.position.set(0,.228,-.082);screen.rotation.x=-.39;mount.add(screen);
 sheet.rotation.x=screen.rotation.x;sheet.position.z=-.047;
 const w=1280,h=528;
 function layer(width,height,scale,z){
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const geo=new T.PlaneGeometry(scale,scale*height/width,28);
   const pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++)pos.setZ(i,.197*pos.getX(i)**2);
   const glass=new T.Mesh(geo,new T.MeshBasicMaterial({map,depthWrite:false,transparent:true,toneMapped:false,fog:false}));
   glass.position.z=z;glass.renderOrder=10+(z>0?1:0);screen.add(glass);
   return {map,c:canvas.getContext('2d'),glass};
 }
 const face=layer(w,h,.57,0),scan=layer(504,208,.23,.022);
 scan.glass.position.set(.146,.004,.022);
 const atlas=new Image(),wing=new Image();
 let record;
 function paint(){
   if(!record)return;
   const {id,title,place,age,period,length,measure}=record;
   const c=face.c;
   c.clearRect(0,0,w,h);pane(c,w,h,56);
   c.fillStyle='#87efeb';c.font='bold 40px sans-serif';c.fillText(place.toUpperCase(),55,79,1120);
   c.strokeStyle='#5cbfc2';c.lineWidth=2;c.beginPath();c.moveTo(53,111);c.lineTo(1228,111);c.stroke();
   c.fillStyle='#fafff7';c.font='bold 72px Georgia,serif';c.fillText(title,52,218,642);
   c.font='bold 45px sans-serif';c.fillStyle='#ffd98a';c.fillText(period,55,304,642);
   c.font='43px sans-serif';c.fillStyle='#defefa';c.fillText(age+' million years ago',55,372,642);
   c.font='bold 44px sans-serif';c.fillStyle='#97f6ed';
   c.fillText(length?measure+'  ≈  '+length:'Length unknown',55,464,650);
   c.save();c.strokeStyle='#8cded838';
   for(let a=734;a<1239;a+=42)c.strokeRect(a,146,1,220);
   for(let b=146;b<368;b+=37)c.strokeRect(734,b,504,1);
   c.restore();
   c.fillStyle='#85ede8';c.fillRect(736,408,491,3);
   for(let j=0;j<=20;j++)c.fillRect(736+j*24.45,408,3,j%5?9:22);
   face.map.needsUpdate=true;
   const image=id===15?wing:atlas,tile=id===18?15:id;
   scan.c.clearRect(0,0,504,208);
   if(image.naturalWidth){
     if(id===15)scan.c.drawImage(image,0,0,504,208);
     else scan.c.drawImage(image,(tile%3)*504,Math.floor(tile/3)*208,504,208,0,0,504,208);
   }
   scan.map.needsUpdate=true;
 }
 atlas.onload=wing.onload=paint;
 atlas.src='assets/profiles.webp?v=ruler1';wing.src='assets/brand/quetzal-scan.webp';
 return {
   set(next){if(record?.id!==next.id){record=next;paint()}},
   tick(t,enabled=true){
     mount.visible=enabled;
     if(!enabled)return;
     sheet.material.uniforms.clock.value=t*1.25;
     scan.glass.position.y=.004+.0021*Math.sin(1.34*t);
   }
 };
}
