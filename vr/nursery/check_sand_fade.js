// Browser console in the zoo: await import('./check_sand_fade.js')
import * as T from 'three';
import {sandprints} from './sandprints.js';
// Look straight down at one print straddling wet and dry sand. As it
// fades, no pixel should get darker or appear outside the original track.
function checkFade(){
 const r=new T.WebGLRenderer({alpha:true});
 const s=new T.Scene(),c=new T.OrthographicCamera(-2,2,2,-2,.1,9);
 const target=new T.WebGLRenderTarget(128,128);
 const prints=sandprints(s,[]),batch=s.getObjectByName('Tracks in the sand');
 const buf=new Uint8Array(128*128*4);
 const dest=new Uint8Array(128*128);
 r.setRenderTarget(target);
 r.setClearColor(0,0);
 try{
  for(const [z,angle,size] of [[-2.25,0,2],[-3.17,1.13,.53],[-.6,.39,1.92]]){
   c.position.set(0,4,z);c.up.set(0,0,-1);c.lookAt(0,0,z);
   prints.clear();prints.tick(0);
   batch.setMatrixAt(0,new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(size,size,size)).setPosition(0,.001,z));
   batch.count=1;batch.instanceMatrix.needsUpdate=true;
   batch.geometry.attributes.life.setXY(0,0,1).needsUpdate=true;
   dest.fill(255);
   const lifetime=7+29*T.MathUtils.smoothstep(z,-3.55,-1.52);
   for(let sec=0;sec<=37;sec++){
    prints.tick(sec);r.render(s,c);
    r.readRenderTargetPixels(target,0,0,128,128,buf);
    let sum=0;
    for(let j=0;j<dest.length;j++){
     const alpha=buf[4*j+3];sum+=alpha;
     if(alpha>dest[j]+1)throw Error('Shore print expanded at '+sec+' s, z='+z+', pixel '+j+' from '+dest[j]+' to '+alpha);
     dest[j]=alpha;
    }
    if((sec>=lifetime&&sum)||(sec<.9*lifetime&&!sum))throw Error('Bad lifetime at '+sec+' s, z='+z);
   }
  }
  console.log('Shore impressions fade in place');
 }finally{
  prints.dispose();batch.geometry.dispose();batch.material.dispose();batch.dispose();
  target.dispose();r.dispose();
 }
}
checkFade();
