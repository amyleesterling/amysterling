import * as T from 'three';
import {V,TAU,shadow,group} from '../cretaceous/field.js';
import {Inlay,gold,champagne,pearl,teal,lake} from './ornaments.js?v=opal5';
import {flightFeathers} from './pegasus.js?v=silhouette28';
import {carriage} from './opal-coach.js?v=blossom35';
import {stride} from './gait.js?v=silhouette28';

const {PI,cos,sin,abs}=Math;
const {smoothstep:s}=T.MathUtils;
const raspberry=0xc63869, marine=0x095275;
const sides=[-1,1];

// Breast collar fitted to each chest. The harness is rigid at the withers,
// with a pair of flexible traces running back from its two brass rings.
function harness(dusk,low,collarGroup){
  const b=new Inlay(low),accent=dusk?lake:raspberry;
  const [mid,width,z,depth]=dusk?[-.009,.133,.203,.127]:[0,.159,.285,.132];
  // Fit the rings on the outer face of the velvet. The traces leave
  // their centres, so a nod cannot drag a ribbon through the shoulder.
  const eye=width+(dusk?.010:.013);
  const collar=t=>V(mid+width*cos(PI*t),.51-.055*sin(t*PI),z+depth*sin(t*PI));
  b.strand('silk',accent,.021,collar,32,9);
  for(let j=0;j<14;j++){
    const t=(j+.5)/14,p=collar(t);
    p.x+=.019*cos(PI*t);p.z+=.018*sin(PI*t);
    b.bead('gilt',champagne,...p.toArray(),.0045,undefined,undefined,null,6);
  }
  for(const side of sides){
    b.strand('gilt',champagne,.005,t=>{const p=collar(t);p.y+=side*.018;return p},24);
    b.ring('gilt',gold,mid+side*eye,.51,z,.027,.007,[0,PI/2,0]);
    b.strand('silk',accent,.014,[V(mid+side*width,.51,z),V(mid+side*width,.572,z-.012),V(mid+side*.07,.632,z-.074),V(mid,.648,z-.08)]);
  }
  b.bead('gilt',gold,mid,.456,z+depth+.024,.041,.051,.014);
  b.gem(dusk?0xfa83b7:teal,mid,.456,z+depth+.036,.032,.042,.016);
  b.finish(collarGroup,false).name='Breast collar';
  return sides.map(sign=>group(collarGroup,mid+sign*eye,.51,z));
}

// A slim coronet sits above the eyes, clear of each forelock. The
// rosettes and streamers use the tail joint so they follow every swish.
function regalia(pony,dusk){
  const band=new Inlay(true),color=dusk?0x48dbe0:0xfc5788;
  const [xc,h,depth,w,d]=dusk?[.023,.018,.024,.074,.108]:[-.005,.026,.032,.078,.105];
  function circlet(a,rise=0){
    const p=V(w*sin(a),h+rise+.009*cos(a*2),d*cos(a));
    if(dusk)p.applyAxisAngle(V(0,1,0),.3);
    return p.add(V(xc,0,depth));
  }
  for(const [rise,tint] of [[0,gold],[.013,champagne]])
    band.strand('gilt',tint,.006,t=>circlet(t*TAU,rise),32,5);
  for(let i=0;i<9;i++){
    const a=TAU*i/9,p=circlet(a,.008);
    band.gem(i%3===0?teal:color,p.x,p.y+.008,p.z,.012,.029,.012,[0,a,0]);
    band.bead('enamel',pearl,p.x,p.y+.041,p.z,.005);
    const q=circlet(a+PI/9,.007);
    band.bead('enamel',pearl,q.x,q.y,q.z,.008);
  }
  band.finish(pony.head,false).name='Coronet';
  const bow=new Inlay(true),dye=dusk?lake:raspberry;
  const [x,z]=dusk?[.081,-.245]:[.023,-.216];
  for(const k of sides){
    // A folded loop with a visible open centre, plus a forked trailing end.
    const loop=(u,v)=>{
      const a=TAU*u,r=(1-cos(a))*.5;
      return V(x+k*(.007+.092*r),-.007+r*.016+(.027+.055*r)*(v-.5),
        z+.017*r-.027*sin(a)*(.53+.47*r)+.005*cos(v*TAU));
    };
    bow.cloth('silk',dye,loop,22,8,true);
    for(const v of [0,1])bow.strand('gilt',champagne,.0024,t=>loop(t,v),22);
    const fall=(u,v)=>V(x+.055*v+k*(.021+.038*v+.032*(u-.5)+.013*sin(7*v)),
        -.018-.182*v+.016*(1-abs(2*u-1))*v**8,z-.094*v-.025*sin(PI*v)+.0025*cos(TAU*u));
    bow.cloth('silk',dye,fall,6,16);
    for(const u of [0,1])bow.strand('gilt',gold,.0028,t=>fall(u,t),14);
  }
  bow.bead('gilt',champagne,x,-.01,z-.018,.03,.032,.018);
  bow.gem(color,x,-.008,z-.033,.022,.026,.015);
  const dock=pony.root.getObjectByName('Dock');
  bow.finish(dock,false).name='Tail bow';
  return group(dock,x,-.008,z-.033);
}

// Mount the breastplate at the withers, in the same bind space as the
// sculpture. Both traces follow the moving rings as the horse collects.
export function tack(pony,dusk,low){
  const knot=regalia(pony,dusk);
  const spine=pony.root.getObjectByName('Spine');
  const collar=group(spine);
  collar.position.copy(spine.position).negate();
  const anchors=harness(dusk,low,collar);
  return {knot,collar,anchors};
}

function trace(parent,anchor,side,edge,dusk){
  // The plumes of the two tails fall to opposite sides. Run each trace
  // beside its horse until it has cleared the last lock, then let it
  // turn back to the hitch. All dimensions here are in coach metres.
  const outer=edge!==side;
  const reach=dusk?(outer?1.56:2.05):(outer?2.53:2.08);
  const flare=dusk?(outer?.037:.27):(outer?.15:.032);
  const n=54,g=new T.PlaneGeometry(.046,1,5,n),pos=g.attributes.position;
  const dye=dusk?lake:raspberry,colors=[];
  for(let i=0;i<=n;i++)for(const c of [champagne,gold,dye,dye,gold,champagne])colors.push(...new T.Color(c).toArray());
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const ribbon=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.31,roughness:.34}));
  ribbon.name='Trace '+side+' '+edge;
  ribbon.frustumCulled=false;parent.add(ribbon);
  const start=V(side*.789-edge*.182,.733,-2.167),end=V(),p=V();
  // Use a little more of the strip on the bends as the team closes ranks.
  const rows=Array.from({length:n+1},(_,i)=>i/n+.034*sin(2*TAU*i/n));
  return (steer=0,spread=0)=>{
    anchor.getWorldPosition(end);parent.worldToLocal(end);
    const slope=-side*Math.tan(steer),span=start.z-end.z;
    // Give the inner pair a little slack beneath the folding feathers.
    const drop=outer?.154:.154+.17*sin(PI*spread)**2;
    for(let i=0;i<=n;i++){
      const u=rows[i],sag=sin(PI*u);
      p.lerpVectors(start,end,u);p.y-=drop*sag;
      p.x-=edge*.112*sag;
      // Follow the heading at the breast ring. A soft maximum leaves a
      // taut trace alone and eases it around the outside of a turn.
      const back=p.z-end.z;
      const line=end.x+slope*back-edge*flare*s(back,0,reach*.9);
      const bend=edge*(p.x-line),soft=.091*s(back,0,.68);
      const offset=.5*(bend+Math.sqrt(bend*bend+soft*soft));
      const w=Math.max(0,(back-reach)/(span-reach));
      p.x-=edge*offset*(1-w*w*(.65+.35*w));
      for(let k=0;k<6;k++){
        const a=(k-2.5)*.0097;
        pos.setXYZ(6*i+k,p.x+a*.41,p.y+a,p.z);
      }
    }
    pos.needsUpdate=true;g.computeVertexNormals();
  };
}

export function procession(scene,ponies,low,relief){
  const coach=group(scene),roll=carriage(coach,low,relief);
  const under=shadow(coach,0,.005,0,5.39,6.3,.63);
  const b=new Inlay(low);
  b.rod('gilt',gold,V(-1.065,.731,-2.15),V(1.065,.731,-2.15),.048);
  for(const side of sides){
    b.rod('enamel',marine,V(side*.56,.608,-1.51),V(side*.745,.733,-2.153),.055);
    for(const edge of sides)b.ring('gilt',champagne,side*.789-edge*.182,.733,-2.168,.065,.015,[0,PI/2,0]);
  }
  b.finish(coach);
  const team=ponies.map((pony,i)=>{
    const side=i?1:-1,dusk=i===1;
    const pivot=group(coach);pivot.add(pony.root);
    const wings=flightFeathers(pony.root,{low,phase:i*.89});
    const {knot,collar,anchors}=tack(pony,dusk,low);
    const traces=anchors.map((a,j)=>trace(coach,a,side,sides[j],dusk));
    const shade=shadow(coach,0,.006,0,1.94,3.36,.72);
    const feet=pony.meshes[0].skeleton.bones.filter(b=>b.name.endsWith('_Hoof')).map(bone=>({
      bone,patch:shadow(coach,0,.007,0,.52,.52,.74)
    }));
    return {pony,pivot,wings,knot,collar,side,shade,feet,traces,cycle:.17+i*.33};
  });
  const foot=V();
  let previous;
  function pose(time,{z,y=0,speed=0,air=0,open=0,ajar=0,distance,spread=air,formation=spread,steer=0}){
    coach.position.set(0,y,z);
    roll(time,distance,air,open,ajar);
    under.visible=air<.72;under.material.opacity=.68*(1-air);
    const delta=previous===undefined?0:Math.min(.55,Math.max(0,distance-previous));
    previous=distance;
    const run=s(speed,1.65,3.8),walk=Math.min(1,speed/.44)*(1-air);
    // Shorten the stride as the pair collects to stop or gets underway.
    const cadence=1+.315*Math.sqrt(1-run);
    for(const f of team){
      const {pony,pivot,wings,side,shade,feet,traces}=f;
      const phase=time*4.28+(side>0?.89:0);
      f.cycle+=delta*(1-air)*cadence/(pony.height*stride(run));
      const x=side*(1.04+2.1*formation);
      pivot.position.set(x,air*(.42+.135*sin(phase-.7)),-5.09+.15*side-2.56*air+.076*air*cos(phase));
      pivot.rotation.set(.093*air,PI-side*steer,0,'YXZ');
      pony.update(time+side*.25,{cycle:f.cycle,run,walk,tuck:air,air,graze:0,
        track:{position:coach.localToWorld(pivot.position.clone()),rotation:pivot.rotation},
        // Blend the idle pose without changing the speed of its clock.
        bow:open*(.21+.19*sin(time*1.85+side)),rest:time,pause:open,turn:side*(.086+.18*open)*cos(time*.86)});
      wings(time,spread);
      shade.visible=air<.92;shade.material.opacity=.67*(1-air);shade.position.set(x,.004,pivot.position.z);
      for(const {bone,patch} of feet){
        patch.visible=air<.3;
        if(patch.visible){
          bone.getWorldPosition(foot);coach.worldToLocal(foot);
          patch.position.set(foot.x,.008,foot.z);patch.material.opacity=.72*(1-s(foot.y,.08,.21));
        }
      }
      for(const update of traces)update(steer,spread);
    }
  }
  return {coach,team,pose};
}
