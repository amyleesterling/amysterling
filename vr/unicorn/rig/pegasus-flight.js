// Shared between the GLB authoring script and the live rig. Lengths are
// fractions of a standing horse, +Y up, +Z towards the nose. Work on the
// positive-X wing, then reflect rotations for the opposite side.
import {Vector3,Matrix4,Quaternion} from '../../cretaceous/assets/three.module.js';

const {sin,cos,PI,max,min,sqrt}=Math;
const v=(...xyz)=>new Vector3(...xyz),q=()=>new Quaternion();
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1);
const up=Y,out=X;
export const wingFit={
  dawn: {center:0,root:[.123,.611,.101],scale:.943},
  dusk: {center:-.01,root:[.108,.604,.085],scale:.923}
};
const tilt=(x,y,z,normal)=>{
  const along=v(x,y,z).normalize();
  const across=along.clone().cross(normal).normalize();
  const dorsal=across.clone().cross(along);
  return q().setFromRotationMatrix(new Matrix4().makeBasis(along,dorsal,across));
};
function smooth(t,a=0,b=1){
  const s=min(1,max(0,(t-a)/(b-a)));
  return s*s*(3-2*s);
}

// The humerus sweeps down the back. The radius folds forward against it
// and the hand returns over the flank, with the primaries overlapping
// their inner neighbours. Each quill has its own relaxed and fanned angle.
export function wingPlan(){
  const parts=[];
  function joint(key,parent,p,fold,fan,lag,kind,extra={}){
    const row={key,parent,p,fold,fan,lag,kind,...extra};
    parts.push(row);
    return row;
  }
  const arm=(key,parent,len,fold,fan,lag)=>joint(key,parent,[parent?.len||0,0,0],
    tilt(...fold,out),tilt(...fan,up),lag,'arm',{len});
  // The scapula lets the chest lift without pulling the horse skin
  // through the full angle of a folding elbow.
  const plate=joint('Scapula',null,[0,0,0],q(),q(),0,'plate');
  const humerus=arm('Shoulder',plate,.212,[.046,.035,-.193],[.196,.041,-.073],.01);
  const radius=arm('Elbow',humerus,.226,[.018,.007,.229],[.217,.094,.061],.24);
  const hand=arm('Carpus',radius,.155,[.016,.017,-.154],[.15,.004,-.013],.46);
  const digit=arm('Finger',hand,.08,[.002,-.004,-.078],[.072,-.011,-.041],.65);
  // An additional row of short scapulars covers the shoulder seam.
  function plume(key,parent,t,fold,fan,lag,kind,i,count,length,width,y,z){
    const f=i/(count-1);
    const quill=joint(key,parent,[t*parent.len,y,z],tilt(...fold,out),tilt(...fan,up),lag,kind,
      {i,f,count,len:length,width});
    if(kind==='Primary'||kind==='Secondary'){
      quill.tip=joint(key+'_Tip',quill,[length*.48,0,0],q(),q(),lag,'tip');
    }
    return quill;
  }
  for(let i=0;i<6;i++){
    const f=i/5;
    plume('Scapular'+i,humerus,.08+.89*f,
      [.16*(1-f),-.34+.142*f,-1],
      [-.043+.117*f,-.09,-1],.11+.14*f,'Scapular',i,6,
      .197+.069*f+.01*sin(f*PI),.052+.005*f,.012,-.008);
  }
  for(let i=0;i<10;i++){
    const f=i/9;
    plume('Secondary'+i,radius,.016+.947*f,
      [.041-.019*f,-.089-.297*f,-1],
      [.01+.49*f,-.233+.044*f,-1],.27+.19*f,'Secondary',i,10,
      .304+.078*sin(f*PI*.62),.048+.011*f,.002+.0025*f,-.01);
  }
  for(let i=0;i<11;i++){
    const f=i/10,a=-1.141+1.341*f**1.375;
    const along=.006+.226*f;
    plume('Primary'+i,along<hand.len?hand:digit,
      along<hand.len?along/hand.len:(along-hand.len)/digit.len,
      [.024-.037*f,-.43+.385*f,-1],
      [cos(a),-.18+.246*f,sin(a)],.45+.31*f,'Primary',i,11,
      .381+.164*sin(PI*(f*.742+.013)),.06-.015*f,-.003-.017*f,-.013);
  }
  // The leading fan rounds over the hand and folds back over the
  // wrist. Each feather in it has an aim independent of the radius.
  for(let i=0;i<7;i++){
    const f=i/6;
    plume('Mantle'+i,radius,.143+.821*f,
      [.014+.033*f,.057-.51*f,-1],
      [1,-.07-.12*f,-.72-.41*f],.34+.16*f,'Mantle',i,7,
      .136+.055*sin(f*PI),.036+.003*f,.035,-.018);
  }
  return parts;
}

// Poses are calculated in the spine frame before resolving the local
// rotations. That allows a quill to tuck against its neighbours as the
// radius reverses direction without shortening or flattening the feather.
export function rigWing(parts,getJoint){
  const data=parts.map(p=>({...p,absolute:q(),local:q(),bones:[getJoint('L',p.key),getJoint('R',p.key)]}));
  for(const [i,p] of data.entries())p.base=data[parts.indexOf(parts[i].parent)];
  const turn=q(),pitch=q(),torsion=q();
  return (phase,spread,glide=0,breath=0)=>{
    const k=smooth(spread,.106,1);
    const amplitude=(1-.86*glide)*k;
    for(const part of data){
      const {kind,lag,fold,fan,absolute,local,base,bones}=part;
      const beat=phase-lag;
      const wrist=smooth(lag,.21,.68);
      if(kind==='plate'){
        absolute.setFromAxisAngle(Z,.055*k+.081*amplitude*sin(phase-.3));
        pitch.setFromAxisAngle(Y,.047*k);
        absolute.multiply(pitch);
        local.copy(absolute);
      }else if(kind==='tip'){
        // Secondary flex lags behind the shaft. The quill and the outer
        // portion of the vane share weights across this transition.
        local.setFromAxisAngle(Z,amplitude*(.134*sin(beat-1.48)-.048*cos(beat)));
      }else{
        const lead=kind==='arm'?0:.078;
        const open=smooth(k,lead,1);
        absolute.slerpQuaternions(fold,fan,open);
        // A high recovery stroke, followed by a flatter and quicker
        // downstroke. Outboard bones follow the shoulder a little later.
        const lift=(.525+.122*wrist)*sin(beat)+.046*sin(beat*2+.28);
        const bank=k*(.142-.034*wrist)+amplitude*lift+.204*sin(PI*k);
        const sweep=amplitude*(-.043+.088*sin(beat-1.37))*wrist;
        // On recovery the lower coverts face forward. As the wrist
        // rises the outer primaries trail behind, showing the broad
        // dorsal fan to a passenger instead of the edge of the wing.
        const roll=-k*(.228+.094*wrist)+amplitude*((.041+.083*wrist)*cos(beat-.44)-.211*sin(beat));
        turn.setFromAxisAngle(Z,bank+(1-k)*.014*breath);
        pitch.setFromAxisAngle(Y,sweep);
        torsion.setFromAxisAngle(X,roll);
        absolute.premultiply(torsion).premultiply(pitch).premultiply(turn);
        if(base)local.copy(base.absolute).invert().multiply(absolute);
        else local.copy(absolute);
      }
      const {x,y,z,w}=local;
      bones[0].quaternion.set(x,y,z,w);
      bones[1].quaternion.set(x,-y,-z,w);
    }
  };
}
