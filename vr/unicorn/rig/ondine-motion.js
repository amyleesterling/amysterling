// Pose the same fixed-length skeleton for live swimming and the two
// editable GLB cycles. The head and face follow the visitor separately.
const {sin,cos,PI}=Math;
const array=(n,fn)=>Array.from({length:n},(_,k)=>fn(k));
export function swimmer(b){
  const spine=array(12,i=>b['Swim'+String(i).padStart(2,'0')]);
  const flukes=['High','Low'].map(key=>array(4,i=>b['Fluke'+key+i]));
  const arms=['L','R'].map(key=>({
    bones:['Shoulder','Elbow','Carpus','Fetlock','Hoof'].map(label=>b['Fore'+key+'_'+label]),
    pectoral:b['Pectoral'+key],fringe:b['Pectoral'+key+'Tip']
  }));
  return (phase,{run=0,tuck=0,pet=0,turn=0,graze=0}={})=>{
    const strength=(.89+.31*run+.17*tuck)*(1-.34*graze-.18*pet);
    b.Spine.rotation.set(-.031+.028*run+.032*sin(phase-.75),.036*cos(phase),.044*sin(phase+.3),'YXZ');
    // The two waves have different wavelengths. The first travels from
    // chest to flukes. The smaller one drives vertical lift.
    let pitch=0,yaw=0;
    for(let i=0;i<spine.length;i++){
      const f=(i+1)/spine.length;
      const up=strength*(.135+.324*f)*sin(phase-6.78*f)*Math.min(1,f*3.9);
      const sweep=strength*(.1+.49*f)*cos(phase-5.49*f)*Math.min(1,f*3.4)-.43*f*turn;
      spine[i].rotation.set(up-pitch,sweep-yaw,.024*sin(phase-5*f),'YXZ');
      pitch=up;yaw=sweep;
    }
    for(let j=0;j<2;j++){
      const side=j?1:-1;
      for(let k=0;k<4;k++){
        const x=phase-6.31-.65*k;
        flukes[j][k].rotation.set(
          -.037*side*cos(x)*strength-.046*sin(x+.54),
          .105*strength*sin(x-.78)+.042*side*cos(x),
          .061*side*cos(x-.34)
        );
      }
      const {bones,pectoral,fringe}=arms[j];
      const stroke=phase+j*PI;
      pectoral.rotation.set(.138*sin(stroke-.22),side*(-.065+.22*cos(stroke)),side*.237*sin(stroke-.45));
      fringe.rotation.set(.144*sin(stroke-1.1),.162*side*cos(stroke-1.1),side*.163*sin(stroke-1.24));
      // Reach with the elbow. The carpus flexes on the return stroke
      // while the relaxed pastern and hoof trail a fraction of a beat.
      const shoulder=-.222-.103*sin(stroke)-.042*tuck;
      const elbow=-.895-.144*side-.178*sin(stroke-.34)-.119*tuck+.071*graze;
      const carpus=.156-.322*side+.174*cos(stroke-.53)+.211*tuck;
      const ankle=.507-.127*side+.182*cos(stroke-1.11);
      const hoof=.65+.129*cos(stroke-1.34);
      bones[0].rotation.set(shoulder,.022*side,.044*side*cos(stroke));
      bones[1].rotation.x=elbow-shoulder;
      bones[2].rotation.x=carpus-elbow;
      bones[3].rotation.x=ankle-carpus;
      bones[4].rotation.x=hoof-ankle;
    }
    b.Crest.rotation.set(.028*cos(phase),.047*sin(phase),.03*cos(phase-.17));
    b.Mane.rotation.set(.061*sin(phase-.6),.087*cos(phase-.91),.04*sin(phase-.91));
    b.ManeTip.rotation.set(.085*sin(phase-1.12),.124*cos(phase-1.43),.068*sin(phase-1.1));
    b.Ribcage.scale.set(1+.014*sin(phase),1+.011*sin(phase),1);
  };
}
