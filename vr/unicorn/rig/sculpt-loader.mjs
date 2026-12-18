import {readFileSync} from 'node:fs';
import {GLTFLoader} from '../../cretaceous/assets/GLTFLoader.js';

// Parse the shipped vertex, skin, bind and joint data with the same
// decoder that runs in the headset. No DOM image decoding is needed.
export function sculptLoader(){
  const loader=new GLTFLoader();
  loader.loadAsync=async function(url){
    const file=url instanceof URL?url:new URL('../'+url,import.meta.url);
    const data=readFileSync(file),end=20+data.readUInt32LE(12);
    const json=JSON.parse(data.subarray(20,end));
    delete json.materials;delete json.images;delete json.textures;
    for(const mesh of json.meshes)for(const primitive of mesh.primitives)delete primitive.material;
    data.fill(32,20,end);data.write(JSON.stringify(json),20);
    return loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  };
  return loader;
}
