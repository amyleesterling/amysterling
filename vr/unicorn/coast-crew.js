import * as T from 'three';
import {menagerie,distanceSets} from './fur-light.js?v=cove50';

export async function newFriends(loader){
 const names=['miso','kelpie'];
 const [fauna,batch]=await Promise.all([
   menagerie(loader,...names),
   new T.FileLoader().setResponseType('arraybuffer').loadAsync('assets/coast-distance.bin?v=ce1b9d50').catch(()=>null)
 ]);
 distanceSets(fauna,batch,names);
 return fauna;
}
