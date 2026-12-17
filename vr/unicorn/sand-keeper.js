// Queenie of Silk Sail Bay. One synchronous skinned draw. The same
// geometry and animation rig are used for the standalone GLB.
import * as T from 'three';
import {shadow} from '../cretaceous/field.js';
import {group} from './coast-jewels.js?v=tide55';
import {pierY} from './sand-moulds.js?v=queen60';
import {U,PI,cos,sin,s,max,min,abs,Sculpt} from './queen-form.js?v=queen60';
import {carapace} from './queen-shell.js?v=queen60';
import {tiara} from './queen-tiara.js?v=queen60';
import {limbs,deck} from './queen-limbs.js?v=queen60';
import {coralEnamel} from './queen-enamel.js?v=queen60';

export function keeper(parent,mat,low){
  const stage=group(parent);
  stage.name='Queen of Silk Sail Bay';
  const model=new Sculpt(low),{body}=model;
  const jaw=carapace(model),crown=tiara(model);
  const {arms,legs,solve}=limbs(model);
  const mesh=model.build(coralEnamel(low));
  stage.add(mesh);
  const shade=shadow(stage,0,.009,0,.837,.429,.57);
  const feet=new T.InstancedMesh(shade.geometry,shade.material,legs.length);
  feet.name='Queenie footfalls';
  feet.renderOrder=1;feet.frustumCulled=false;
  const pat=new T.Object3D();
  stage.add(feet);
  const pulse=u=>s(u,0,.316)*(1-s(u,1.467,2.089));
  // Use level ground when sampling the portable animation clips.
  function pose(t,enter,wave,splash,look,ramp=true){
    stage.visible=enter>.806;
    if(!stage.visible)return;
    const door=s(enter,.874,2.264),skip=sin(PI*door);
    const ready=s(door,.61,.976),float=pulse(splash)*ready,hello=pulse(wave)*ready;
    const arc=sin(s(splash,.073,.921)*PI)*ready;
    const bounce=.29*arc;
    const swing=skip*sin(18*t);
    const z=.129+1.017*door,rise=ramp?deck(z):0;
    stage.position.set(.015*swing,pierY+rise,z);
    const yaw=.329*look*ready+.037*swing;
    stage.rotation.y=yaw;
    shade.material.opacity=.591-.43*arc;
    const bob=.006*sin(t*2.73)+.009*skip*sin(9*t)**2+.004*hello*cos(11*t);
    body.position.y=body.base.y*U+bounce+bob;
    body.rotation.set(-.086-.051*ready-.074*arc+.024*sin(t*2.47),
      0,.044*hello+.019*sin(t*2.21)+.061*float*sin(9*t),'YXZ');
    crown.rotation.set(.024*cos(t*3.93),.023*sin(t*2.21),-.031*sin(t*3.61)+.051*hello*sin(8*t));
    jaw.scale.y=.979+.071*sin(t*2.83)+.148*hello+.243*arc;
    const blink=min(1,1-s(abs(sin(.764*t+.397)),.039,.14)+.99*(1-s(abs(splash-.112),.026,.112)));
    const morph=mesh.morphTargetInfluences;
    morph[0]=blink;morph[1]=4*blink*(1-blink);
    mesh.material.userData.gaze.set(-.053*look*ready+.009*sin(t*1.476),.033+.029*hello+.013*sin(3*t));
    for(const {side,shoulder,fore,wrist,pincer} of arms){
      const high=(side<0?hello:.114*hello)*(1-.697*float);
      const waveBeat=sin(11*wave+side*.246);
      const lift=ready*(.035*sin(3.87*t+side)+.302*high+.216*float);
      const elbow=.097*high+.069*float;
      shoulder.rotation.set(0,-side*(.338*(1-ready)+.211*high+.163*float),side*lift);
      fore.rotation.set(0,-side*.131*(1-ready),side*elbow);
      // Counter-rotate at the wrist. The claw waves out and back without
      // sweeping through a cheek, even if a splash interrupts the wave.
      wrist.rotation.set(-.079*high,.073*side*sin(t*2.16),
        side*(-lift-elbow+(.293*waveBeat-.234)*high-.248*float+.031*sin(2.41*t+side)));
      pincer.rotation.z=-side*(.033+.031*cos(t*2.83)+(.248*hello+.11*float)*(.5+.5*cos(13.7*wave+side)));
    }
    solve(body,z,rise-bounce,yaw,door,arc,skip,swing,ramp);
    shade.rotation.x=-PI*.5+.033*door;
    pat.scale.set(.084+.09*arc,.067+.07*arc,1);
    pat.rotation.set(-PI*.5+.033*door,-yaw,0,'YXZ');
    legs.forEach(({contact},i)=>{
      pat.position.copy(contact);pat.updateMatrix();
      feet.setMatrixAt(i,pat.matrix);
    });
    feet.instanceMatrix.needsUpdate=true;
  }
  stage.visible=false;
  return {mesh,stage,pose};
}
