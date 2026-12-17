import * as T from 'three';
import {masonry,frostWindows,finishSnowman} from './frost-masonry.js?v=rooted57';
import {songbirds} from './frost-songbirds.js?v=ripple52';
import {Inlay} from './ornaments.js?v=opal5';
import {V,C,sin,cos,PI,TAU,atan2,min,lerp,seed} from './frost-plan.js?v=rooted57';

const cherry=0xc22f57,wine=0x8f2746,wood=0x7a4b40,evergreen=0x16756c,plum=0x562d76;
const snow=0xe8f6ff,powder=0xaad5ef,coal=0x241c31,gold=0xffc66b;
function walls(group,art,state){
  const {low}=art,b=new Inlay(low),rand=seed(61497),bricks=masonry(art);
  // Alternating running bond courses, curved around the centre of the
  // court. At each end the wall returns into a circular lookout.
  for(let j=0;j<5;j++){
    for(let k=-6;k<=6;k++){
      const a=(k+(j%2)*.46)*.237;
      const x=8.11*sin(a),z=-8.11*cos(a),h=j*.571+.23;
      const color=C(powder).lerp(C(snow),rand(.31,.91));
      bricks.block(color,x,h,z,1.913,.565,1.13,-a);
      if(j===4&&k%2===0){
        bricks.block(snow,x,h+.54,z,1.094,.561,1.21,-a);
        b.bead('stone',snow,x,h+.877,z,.714,.127,.716,null,8);
      }
    }
  }
  for(const side of [-1,1]){
    const a=side*7*.237,x=8.11*sin(a),z=-8.11*cos(a);
    b.turn('stone',0x7aafd3,x,0,z,[[1.771,-.47],[1.713,1.2],[1.651,5.14],[1.861,5.43],[.001,5.5]],14);
    for(let j=0;j<10;j++){
      for(let k=0;k<12;k++){
        if(j===9&&k%2)continue;
        const theta=(k+(j%2)*.5)*TAU/12,r=j<8?1.739:1.991;
        const shade=C(powder).lerp(C(snow),rand(.46,1));
        bricks.block(shade,x+r*sin(theta),.251+.571*j,z+r*cos(theta),j<8?1.069:1.211,.561,.563,theta);
      }
    }
    frostWindows(b,x,z,side,low);
    b.rod('wood',wood,V(x,5.17,z),V(x,8.216,z),.063,.047);
    b.bead('gilt',gold,x,8.271,z,.151);
    b.cloth('silk',side<0?cherry:evergreen,(u,v)=>V(x+1.763*u,7.83-1.041*v-.134*sin(PI*u)+.34*u,
      z+.217*sin(u*TAU)*v),13,3);
  }
  bricks.finish(group);
  const palace=b.finish(group,false);palace.name='Snow battlements';
}
function snowman(group,art){
  const {low}=art;
  const b=new Inlay(low);
  for(const [h,w] of [[.714,1.317],[2.124,1.081],[3.481,.96]])b.bead('stone',snow,0,h,0,w,w*.931,w,null,low?14:24);
  for(const sign of [-1,1]){
    b.bead('stone',0xffa3a4,.533*sign,3.347,.782,.177,.093,.067);
    b.bead('stone',coal,.315*sign,3.679,.881,.099,.121,.081);
    b.bead('light',snow,.315*sign-.027,3.726,.947,.027);
  }
  for(let i=-3;i<=3;i++){
    const x=i*.149,y=3.113+.117*(i/3)**2;
    const z=Math.sqrt(.971**2-x*x-(3.481-y)**2);
    b.bead('stone',coal,x,y,z,.047);
  }
  b.rod('wood',0xed7014,V(0,3.463,.814),V(.146,3.577,1.661),.171,.011,14);
  for(let j=0;j<4;j++)b.bead('stone',coal,0,.67+.447*j,j<2?1.316:1.034,.126);
  // Ribbed watch cap and scarf.
  for(let i=0;i<8;i++){
    const r=.943-i*.041-(i/8)**3*.316;
    b.ring('silk',i===3||i===4?cherry:evergreen,-.079*i,3.967+.107*i,0,r,.137,
      [PI*.5,.111,0],undefined,low?15:22);
  }
  b.bead('stone',snow,-.811,4.871,-.041,.387,.39,.389);
  for(let j=0;j<4;j++)b.ring('silk',j===1?gold:cherry,0,2.757+j*.094,0,.921,.146,[PI*.5,0,0]);
  for(let j=0;j<8;j++){
    b.block('silk',j%4?cherry:gold,.427+.063*j,2.811-j*.149,1.05,.32,.154,.117,[0,0,.361]);
  }
  const host=b.finish(group,false);host.name='Bell keeper';finishSnowman(host,art);
  return [-1,1].map(k=>{
    const stick=new Inlay(low);
    stick.rod('wood',wood,V(),V(k*1.161,.214,.071),.091,.041);
    stick.bead('silk',wine,k*1.387,.269,.116,.39,.276,.319);
    stick.bead('silk',cherry,k*1.301,.557,.166,.149,.211,.133);
    stick.rod('silk',snow,V(.917*k,.184,.069),V(1.114*k,.223,.077),.233);
    const arm=stick.finish(group,false);arm.position.set(k*.749,2.371,0);
    return arm;
  });
}
function bells(group,low){
  const frame=new Inlay(low);
  const targets=[];
  for(const side of [-1,0,1]){
    const x=side*4.672,z=side?-6.52:-8.043,y=side?5.277:7.411;
    const p=V(x,y,z);
    for(const k of [-1,1]){
      const foot=V(x+1.093*k,2.27,z);
      frame.rod('wood',wood,foot,V(foot.x,y+.311,z),.114,.091);
    }
    frame.rod('wood',wood,V(x-1.367,y,z),V(x+1.367,y,z),.139);
    frame.rod('stone',snow,V(x-1.371,y+.096,z),V(x+1.359,y+.096,z),.103);
    const b=new Inlay(low);
    b.ring('gilt',gold,0,-.141,0,.187,.053);
    b.turn('gilt',gold,0,0,0,[[.741,-1.401],[.761,-1.291],[.593,-1.189],[.451,-.961],
      [.414,-.52],[.361,-.39],[.201,-.311],[.01,-.261]],low?14:24);
    b.ring('gilt',gold,0,-1.293,0,.71,.073,[PI*.5,0,0]);
    b.bead('light',0xffdf84,0,-1.42,0,.204);
    const bell=b.finish(group,false);bell.position.copy(p);bell.name='Bell '+(side+2);
    const aim=p.clone().add(V(0,-.898,0));
    targets.push({bell,aim,at:group.localToWorld(aim.clone()),hz:[440,554.37,659.25][side+1]});
  }
  frame.finish(group,false);
  return targets;
}

export function keep(parent,art,state){
  const group=new T.Group();group.name='Snowball Keep';parent.add(group);
  group.position.set(56,2.13,26);group.rotation.y=atan2(-10,-9);
  walls(group,art,state);
  const host=snowman(group,art),chimes=bells(group,art.low);
  const powderMat=new T.MeshStandardMaterial({map:art.grass,color:snow,roughness:.814});
  const ball=new T.Mesh(new T.SphereGeometry(.273,17,11),powderMat);ball.name='Snowball';group.add(ball);
  const count=art.low?47:89;
  const flakes=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),powderMat,count);
  flakes.name='Burst of snow';flakes.frustumCulled=false;group.add(flakes);
  const matrix=new T.Matrix4(),origin=V(.711,1.13,10.41);
  let clicked=-100,selection=0;
  const choir=songbirds(group,chimes,host,(i,t)=>{selection=i;clicked=t});
  function tick(t,eye){
    group.visible=eye.distanceToSquared(group.position)<(art.low?38:59)**2;
    if(!group.visible)return;
    choir.advance(t);
    const age=state.ages[5],manual=t-clicked;
    const thrown=manual>=0&&manual<3.014;
    const sec=thrown?manual:age%2.661;
    const id=thrown?selection:[0,2,1,0,1,2,1][Math.floor(age/2.661)%7];
    const target=chimes[id],active=thrown||age<15.941;
    const u=min(1,sec/1.347);
    ball.visible=active&&u<1;
    if(ball.visible){
      ball.position.copy(origin).lerp(target.aim,u);
      ball.position.y+=11.214*u*(1-u);
      ball.rotation.x=t*7.823;
    }
    const impact=sec-1.347;
    flakes.visible=active&&impact>=0&&impact<1.13;
    if(flakes.visible){
      for(let i=0;i<count;i++){
        const a=i*2.399,r=1.371+1.11*cos(i*2.417);
        const h=impact*(2.817+1.077*cos(4*a))-4.903*impact*impact;
        const d=r*impact;
        const scale=1-.636*impact;
        matrix.makeScale(.097*scale,.114*scale,.083*scale);
        matrix.setPosition(target.aim.x+d*cos(a),target.aim.y+h,target.aim.z+d*sin(a));
        flakes.setMatrixAt(i,matrix);
      }
      flakes.instanceMatrix.needsUpdate=true;
    }
    for(const [j,q] of chimes.entries()){
      const strike=active&&q===target&&impact>0?Math.exp(-impact*2.613)*.941*sin(impact*13):0;
      q.bell.rotation.z=.047*sin(t+j)+strike;
    }
    const cheer=state.pulses[5].value+(thrown?.617:0);
    for(let j=0;j<2;j++)host[j].rotation.z=(j*2-1)*(.19+.071*sin(t*1.7)+cheer*(.44+.213*sin(4*t+j)));
    choir.tick(t,active?id:-1,impact);
  }
  function touch(ray,t){
    if(!group.visible)return;
    for(const [j,q] of chimes.entries()){
      if(ray.ray.origin.distanceTo(q.at)>27||ray.ray.distanceSqToPoint(q.at)>1.261**2)continue;
      return choir.call(j,t);
    }
    return choir.touch(ray.ray,t);
  }
  return {tick,touch,gamePlay:choir.gamePlay};
}
