// View Deck instruments. The readings stay crisp on a curved near surface.
// A second, non-interactive surface carries the transmitted light behind it.
import * as T from 'three';
const ice='#79f1ff',mint='#80ffd2',white='#f4fcff',amber='#ffdc89';
function outline(c,x,y,w,h,cut){
 c.beginPath();c.moveTo(x+cut,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h-cut);
 c.lineTo(x+w-cut,y+h);c.lineTo(x,y+h);c.lineTo(x,y+cut);c.closePath();
}
function stroke(c,tint,size,...points){
 c.strokeStyle=tint;c.lineWidth=size;c.beginPath();
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
 c.stroke();
}
export function pane(c,w,h,cut=48,tint=ice){
 c.save();
 const g=c.createLinearGradient(0,0,w*.19,h);
 g.addColorStop(0,'#0e425ee6');g.addColorStop(.42,'#011128da');
 g.addColorStop(.85,'#04182bd6');g.addColorStop(1,'#0d4259c8');
 outline(c,5,5,w-10,h-10,cut);
 c.fillStyle=g;c.fill();c.strokeStyle=tint+'ce';c.lineWidth=5;c.stroke();c.clip();
 c.fillStyle='#74edff0e';
 for(let y=10;y<h;y+=14)c.fillRect(0,y,w,3);
 c.fillStyle='#84e8ff0e';
 for(let x=50;x<w;x+=64)c.fillRect(x,0,3,h);
 c.shadowBlur=27;c.shadowColor=tint;
 stroke(c,tint,15,6,h*.36,6,cut+6,cut+6,6,w*.20,6);
 stroke(c,tint,15,w*.8,h-6,w-cut-6,h-6,w-6,h-cut-6,w-6,h*.64);
 c.restore();
}
export function rule(c,x,y,w,tint=ice){
 c.save();stroke(c,tint+'67',3,x,y,x+w,y);
 c.shadowBlur=13;c.shadowColor=tint;
 stroke(c,tint,6,x,y,x+w*.19,y);
 c.restore();
}
// The raycaster reads the UVs of the real arc, never a flat stand-in.
// The light is a child so a panel grabbed in XR carries its glow with it.
export function project(face,cut=48,tint=0x6aefff){
 const geo=face.geometry,{width:w,height:h}=geo.parameters;
 const pixels=face.material.map.image.width;
 function curve(surface){
   const p=surface.attributes.position;
   for(let i=0;i<p.count;i++){
     const x=p.getX(i);
     p.setZ(i,.107*x*x/w);
   }
   surface.computeBoundingSphere();
 }
 curve(geo);
 const light=new T.ShaderMaterial({
  transparent:true,depthWrite:false,toneMapped:false,depthTest:face.material.depthTest,
  uniforms:{hue:{value:new T.Color(tint)},aspect:{value:h/w},cut:{value:cut/pixels},focus:{value:0}},
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 st;
   uniform vec3 hue;
   uniform float focus,aspect,cut;
   void main(){
    vec2 q=(st-.5)*vec2(1.09,1.32)+vec2(.5,.42);
    vec2 edge=min(q,1.-q)*vec2(1.,aspect);
    float corner=.7071*(min(q.x+(1.-q.y)*aspect,1.-q.x+q.y*aspect)-cut);
    float sd=min(min(edge.x,edge.y),corner);
    float rim=exp(-abs(sd)*187.),glow=exp(-abs(sd)*52.);
    float h=clamp(1.+q.y*4.25,0.,1.),w=abs(q.x-.5);
    float fan=(1.-smoothstep(.34,.46,w/max(.001,h)))*.14*h*h;
    fan+=.19*exp(-abs(w-.402*h)*174.)*h;
    fan+=.5*exp(-abs(q.y+.056)*316.)*(1.-smoothstep(.21,.38,w));
    float a=(.21*glow+.53*rim)*(1.+focus*.52)+fan*(1.-smoothstep(-.025,0.,q.y));
    gl_FragColor=vec4(mix(hue,vec3(1.),rim*.28),clamp(a,0.,1.));
    #include <colorspace_fragment>
   }`
 });
 const sheet=new T.Mesh(new T.PlaneGeometry(w*1.09,h*1.32,28,1),light);
 curve(sheet.geometry);sheet.position.set(0,-.08*h,-.028*w);
 sheet.renderOrder=face.renderOrder-.2;sheet.raycast=()=>{};
 sheet.name='Projected light';face.add(sheet);
 return light.uniforms;
}
export const paths={
 openNext:'M4 12h15m-7-7 7 7-7 7',next:'M4 12h15m-7-7 7 7-7 7',
 route:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3Z M9 3v15M15 6v15',
 guide:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15',
 openMore:'M4 12a1 1 0 1 0 .01 0M12 12a1 1 0 1 0 .01 0M20 12a1 1 0 1 0 .01 0',
 drive:'M12 2a10 10 0 1 0 .01 0M2 11h20M12 22V11M6 11l6 6 6-6',
 jump:'M3 14Q10-4 20 13m-6-1 6 1 1-6M13 19q5-2 9 0-3 3-9 0Z',
 back:'M20 12H5m7-7-7 7 7 7',returnMenu:'M20 12H5m7-7-7 7 7 7',
 baby:'M12 21C0 21 5 3 12 2s12 19 0 19ZM6 12l4 1 3-3 5 3',
 hatch:'M12 21C0 21 5 3 12 2s12 19 0 19ZM6 12l4 1 3-3 5 3',
 river:'M2 13q2 2 5 0t5 0t5 0t5 0M2 19q2 2 5 0t5 0t5 0t5 0M6 9a6 6 0 0 1 12 0',
 side:'M1 12 Q12-3 23 12Q12 27 1 12ZM12 8a4 4 0 1 0 .01 0',
 chirp:'M3 10h4l5-5v14l-5-5H3ZM16 8q4 4 0 8M19 5q6 7 0 14',
 mixPanel:'M3 7h7m6 0h5M3 17h2m6 0h10M13 4a3 3 0 1 0 .1 0M8 14a3 3 0 1 0 .1 0',
 jeep:'M3 16V9l4-5h10l4 5v8H3ZM3 10h18M7 14h1m8 0h1M5 18v2m14-2v2',
 outings:'M12 2a10 10 0 1 0 .01 0M7 17l3-7 7-3-3 7Z',
 groundNear:'M6 5q6-3 4 5l-1 4H5Q2 9 6 5ZM5 17h3v3H5ZM17 2q6 2 2 9h-4Q12 2 17 2ZM16 14h3v3h-3Z',
 exit:'M13 8V3H3v18h10v-5M9 12h13M17 7l5 5-5 5',
 closeMenu:'M5 5l14 14M5 19 19 5',
 finale:'M1 19 9 4l4 8 3-5 7 12ZM6 10l3 2 2-2',
 airlift:'M2 5h18M11 5v4M2 13h7c3-9 20 3 11 4H9ZM3 10v6m7 5h11m-8-4v4',
};
Object.assign(paths,{views:paths.side,audioPage:paths.chirp,closeMenu:paths.closeMenu,skip:paths.jump,beach:paths.river,swim:paths.river,rock:paths.finale,walk:paths.groundNear,call:paths.chirp,
 sayName:paths.chirp,visit:paths.baby,backMore:paths.back,sound:paths.chirp,meadowDrive:paths.drive,beachMore:paths.outings,parkJump:paths.jump});
Object.assign(paths,{
 rocks:'M2 19h7l-1-4-4-1zM15 16h7l-2-4-4 1zM6 10a6 6 0 0 1 11-3m-4 1 5 1V4',
 rest:'M16 3a9 9 0 1 0 5 13A10 10 0 0 1 16 3Z',
 visit:'M2 17l6-6 2-6 6-1 6 4v4l-10 1-4 6m6-12h.1M3 21l4-3 4 1 2 2',
 swim:'M2 15q3 3 6 0t6 0t7 0M2 20q3 3 6 0t6 0t7 0M5 11l7-7 5 1M9 7l4 5m5-4a2 2 0 1 0 .01 0',
 submarine:'M2 14q0-6 10-6t10 6q0 5-10 5T2 14ZM10 8V3h4M8 13h.1M12 13h.1M16 13h.1',
 garden:'M4 20q0-15 16-16Q21 22 4 20Zm-2 2 13-13m-4 4 5 1m-8 2-1-4',
});
paths.rockHop=paths.rocks;
paths.beachNow=paths.river;
paths.follow=paths.river;
const icons=new Map();
export function tab(c,b,lit,primary,selected){
 const {x,y,w,h,key,label}=b;
 c.save();
 const invite=key==='follow'||key==='rockHop';
 const tint=lit||selected?mint:primary||invite?amber:ice;
 const g=c.createLinearGradient(x,y,x,y+h);
 g.addColorStop(0,invite?(lit?'#ccfff3':'#fff2ac'):lit?'#0c5769d9':'#04152b5c');
 g.addColorStop(1,invite?(lit?mint:'#ffc346'):lit?'#168276ee':selected?'#178180aa':primary?'#a364246e':'#175a794d');
 outline(c,x+13,y+12,w-26,h-30,20);c.fillStyle=g;c.fill();
 c.strokeStyle=lit||selected?tint:primary?'#ffd28dbd':'#7ac1e269';c.lineWidth=lit?6:3;c.stroke();
 c.shadowColor=tint;c.shadowBlur=lit?23:primary||selected?16:8;
 if(lit||selected||primary)stroke(c,tint,8,x+14,y+h-19,x+w-34,y+h-19,x+w-14,y+h-39);
 c.fillStyle=lit?white:selected||primary?tint:white;c.strokeStyle=tint;
 if(invite)c.fillStyle=c.strokeStyle='#0b2737';
 const icon=paths[key];
 if(icon&&w>=214){
   if(!icons.has(icon))icons.set(icon,new Path2D(icon));
   c.save();c.translate(x+w/2-28,y+h*.338-28);c.scale(2.32,2.32);
   c.lineCap=c.lineJoin='round';c.lineWidth=1.9;c.stroke(icons.get(icon));c.restore();
 }
 c.shadowBlur=lit?10:0;
 c.textAlign='center';c.textBaseline='middle';c.font='bold 44px Zoo, sans-serif';
 c.fillText(label,x+w/2,y+h*(icon&&w>=214?.727:.51),w-42);
 c.restore();
}
export function beam(width,height,offset=0){
 const geo=new T.PlaneGeometry(width,height);
 const pos=geo.attributes.position;
 for(let i=0;i<4;i++)if(pos.getY(i)<0)pos.setX(i,pos.getX(i)*.07);
 const material=new T.ShaderMaterial({transparent:true,toneMapped:false,depthWrite:false,side:T.DoubleSide,
  blending:T.AdditiveBlending,uniforms:{clock:{value:0}},
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float clock;varying vec2 st;
   void main(){
    float beam=pow(.5+.5*cos(st.x*39.+.8*sin(st.x*16.+clock)),5.);
    float strength=(.055+.105*beam+.5*pow(1.-st.y,5.))*(1.-smoothstep(.5,1.,st.y));
    gl_FragColor=vec4(.15,.97,1.,strength);
   }`});
 const mesh=new T.Mesh(geo,material);
 mesh.position.y=height/2+offset;mesh.renderOrder=5;
 return mesh;
}
