// Reuse the upstream Walk and Gallop timing and accessory channels while
// replacing every leg key and the spine translation with the live IK.
import assert from 'node:assert/strict';
import {locomotion} from '../gait.js';

export function refitGround({j,raw},bones){
  const byName=Object.fromEntries(bones.map(b=>[b.name,b]));
  const solve=locomotion(byName);
  function data(id,width){
    const a=j.accessors[id],view=j.bufferViews[a.bufferView];
    assert.equal(a.componentType,5126);
    assert(!view.byteStride&&a.count*width*4===view.byteLength);
    return new Float32Array(raw.buffer,raw.byteOffset+(view.byteOffset||0)+(a.byteOffset||0),a.count*width);
  }
  for(const run of [0,1]){
    const clip=j.animations.find(c=>c.name===(run?'Gallop':'Walk'));
    const times=data(clip.samplers[0].input,1);
    const channels=[];
    for(const {target,sampler} of clip.channels){
      const bone=byName[j.nodes[target.node].name];
      if(!bone||!(bone===byName.Spine||/^(Fore|Hind)[LR]_/.test(bone.name)))continue;
      const spine=bone===byName.Spine;
      assert.equal(target.path,spine?'translation':'rotation');
      const track=clip.samplers[sampler];
      assert.deepEqual(data(track.input,1),times);
      const width=spine?3:4,values=data(track.output,width);
      assert.equal(values.length,width*times.length);
      channels.push({live:spine?bone.position:bone.quaternion,values,width});
    }
    assert.equal(channels.length,21);
    for(let i=0;i<times.length;i++){
      solve({cycle:times[i]/times.at(-1),walk:1,run});
      for(const {live,values,width} of channels)live.toArray(values,i*width);
    }
  }
  solve({});
}
