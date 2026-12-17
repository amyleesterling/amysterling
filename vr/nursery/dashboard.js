// Passenger-side projector. Attached to the *car*, never the headset.
// A translucent scan sits a centimetre in front of the glass with real
// stereo parallax. Repaint only when the field record changes.
import * as T from 'three';
import {pane,beam,project,rule} from './holo-art.js?v=glass1';
// Both displays read the same record, including the halfway switch to
// the next stop. The scan on the browser glass opens the full record.
function instrument({id,title,age,period,measure,length}){
 const face=document.querySelector('#instrument');
 if(!face)return;
 face.querySelector('#era-strip strong').textContent=period;
 face.querySelector('#era-strip span').textContent=age+' million years ago';
 const launch=face.querySelector('#profile');
 launch.setAttribute('aria-label','Open field guide for '+title);
 launch.title='Open field guide for '+title;
 const size=face.querySelector('.measure');
 if(length){
   const scale=document.createElement('span');
   scale.textContent='≈ '+length;
   size.replaceChildren(measure+' ',scale);
 }else size.textContent='Length uncertain';
 const tile=id===18?15:id,scan=face.querySelector('.silhouette');
 scan.style.backgroundImage=id===15?'url(assets/brand/quetzal-scan.webp)':'';
 scan.style.backgroundSize=id===15?'contain':'';
 scan.style.backgroundPosition=id===15?'center':(tile%3)*50+'% '+Math.floor(tile/3)*20+'%';
}
export function dashboard(cabin){
 // Fixed hardpoints on the top of the dash. The passenger at a stop,
 // the driver and the meadow seat each have a different line of sight.
 // None of these depend on the headset pose.
 const mounts={passenger:[.69,.31],driver:[.695,-.68],meadow:[.67,-.36],reverse:[-.042,-.89]};
 const mount=new T.Group();
 mount.name='Field scanner';mount.position.set(.601,1.305,-.585);mount.rotation.y=.39;
 cabin.add(mount);
 function base(w,h,d,y,color,lit=false){
   const geo=new T.BoxGeometry(w,h,d),m=lit?new T.MeshBasicMaterial({color,toneMapped:false}):
     new T.MeshStandardMaterial({color,roughness:.5,metalness:.6});
   const box=new T.Mesh(geo,m);box.position.y=y;mount.add(box);
 }
 base(.156,.024,.082,.008,0x12242a);base(.116,.005,.047,.022,0x79f1ff,true);
 const sheet=beam(.525,.249,.026);mount.add(sheet);
 const screen=new T.Group();screen.position.set(0,.228,-.082);screen.rotation.x=-.39;mount.add(screen);
 sheet.rotation.x=screen.rotation.x;sheet.position.z=-.047;
 const w=1280,h=528;
 function layer(width,height,scale,z){
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const geo=new T.PlaneGeometry(scale,scale*height/width,28);
   const pos=geo.attributes.position;
   if(z)for(let i=0;i<pos.count;i++)pos.setZ(i,.188*(pos.getX(i)+.146)**2);
   const glass=new T.Mesh(geo,new T.MeshBasicMaterial({map,depthWrite:false,transparent:true,toneMapped:false,fog:false}));
   glass.position.z=z;glass.renderOrder=10+(z>0?1:0);screen.add(glass);
   return {map,c:canvas.getContext('2d'),glass};
 }
 const face=layer(w,h,.57,0),scan=layer(504,208,.23,.022);
 project(face.glass,56);
 scan.glass.position.set(.146,.004,.014);
 const atlas=new Image(),wing=new Image();
 let record;
 function paint(){
   if(!record)return;
   const {id,title,place,age,period,length,measure}=record;
   const c=face.c;
   c.clearRect(0,0,w,h);pane(c,w,h,56);
   c.save();c.shadowBlur=22;c.shadowColor='#80ffd2';c.fillStyle='#80ffd2';
   c.beginPath();c.arc(71,63,12,0,Math.PI*2);c.fill();c.strokeStyle='#f4fcff';c.lineWidth=3;c.stroke();c.restore();
   c.fillStyle='#79f1ff';c.font='bold 42px Zoo,sans-serif';c.fillText(place.toUpperCase(),106,79,1114);
   rule(c,53,111,1175);
   c.fillStyle='#f4fcff';c.font='bold 74px Zoo,sans-serif';c.fillText(title,52,218,642);
   c.font='bold 47px Zoo,sans-serif';c.fillStyle='#ffdc89';c.fillText(period,55,304,642);
   c.font='44px Zoo,sans-serif';c.fillStyle='#dcfaff';c.fillText(age+' million years ago',55,372,642);
   c.font='bold 46px Zoo,sans-serif';c.fillStyle='#80ffd2';
   c.fillText(length?measure+'  ≈  '+length:'Length unknown',55,464,650);
   c.save();c.strokeStyle='#8cded838';
   for(let a=734;a<1239;a+=42)c.strokeRect(a,146,1,220);
   for(let b=146;b<368;b+=37)c.strokeRect(734,b,504,1);
   c.restore();
   c.fillStyle='#79f1ff';c.fillRect(736,408,491,3);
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
   set(next){if(record?.id!==next.id){record=next;instrument(next);paint()}},
   tick(t,enabled=true,seat=null){
     mount.visible=enabled||!!seat;
     screen.visible=!seat;
     if(!mount.visible)return null;
     const pose=mounts[seat];
     mount.position.set(pose?pose[0]:.601,1.305,pose?-.56:-.585);
     mount.rotation.y=pose?pose[1]:.39;
     sheet.scale.y=pose?.46:1;
     sheet.position.y=pose?.076:.026+.249/2;
     sheet.position.z=pose?-.009:-.047;
     sheet.material.uniforms.clock.value=t*1.25;
     scan.glass.position.y=.004+.0021*Math.sin(1.34*t);
     return pose?mount:null;
   }
 };
}
