import {plots} from './hollow-botany.js?v=forest45';
import {powder} from './frost-snow.js?v=rooted57';
import {pines,winterBark} from './frost-pines.js?v=rooted57';
import {heath} from './frost-heath.js?v=rooted57';
import {prints} from './frost-prints.js?v=rooted57';

export function forest(parent,options,state){
  const art={...options},batch=plots(parent);
  powder(parent,art,state);
  state.snowAt=art.at;
  pines(parent,batch,art,state);
  const grow=heath(parent,art,state);
  const tracks=prints(parent,art);
  let first=true;
  return (eye,camera)=>{
    if(first){first=false;winterBark(parent,art)}
    batch.update(eye,camera);grow(eye,camera);tracks(eye);
  };
}
