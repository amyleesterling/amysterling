import {route} from './itinerary.js?v=tidal1';

// Permanent family names survive changes to the order or shared stop
// numbers. Numeric bookmarks from the 18-family tour remain valid.
const legacy=[5,1,2,3,4,0,6,7,8,9,10,11,12,13,14,15,16,17,18];
const names=['corythoraptor','ornithomimus','triceratops','tyrannosaurus-rex','velociraptor',
 'stegosaurus','ankylosaurus','parasaurolophus','dilophosaurus','psittacosaurus',
 'pachycephalosaurus','brachiosaurus','maiasaura','therizinosaurus','deinocheirus',
 'quetzalcoatlus','sinosauropteryx','microraptor','spinosaurus'];
export const slug=id=>names[id];
export const href=id=>'?stop='+slug(id);
export function requestedId(query){
 const key=(query.get('stop')??'').toLowerCase();
 if(['rex','trex','t-rex'].includes(key))return 3;
 const id=names.indexOf(key);
 return id>=0?id:legacy[Number(key)-1]??route[0];
}
export function address(id,title,view='',push=false,chapter=''){
 const url=new URL(location);
 const p=url.searchParams;
 p.set('stop',slug(id));
 if(view&&view!=='jeep')p.set('view',view);
 else p.delete('view');
 if(chapter)p.set('scene',chapter);else p.delete('scene');
 if(push)for(const k of ['map','show','style','compare'])p.delete(k);
 document.title=title+' · Baby Dinosaur Zoo';
 if(location.href!==url.href)history[push?'pushState':'replaceState']({family:id},'',url);
}
export function flag(key,on){
 const url=new URL(location);
 if(on)url.searchParams.set(key,'1');
 else url.searchParams.delete(key);
 history.replaceState(history.state,'',url);
}
