// Quest Browser can present a desktop-style window before entering WebXR.
// Decide before the first GLB download, so entering VR doesn't swap rigs.
// An individual encounter can also opt touch devices into the headset
// budget. Keep the full tour's desktop and tablet defaults unchanged.
const compact=globalThis.document?.documentElement?.hasAttribute('data-compact-touch')&&matchMedia('(pointer:coarse)').matches;
export const standalone=compact||/OculusBrowser|Quest(?: Pro| [23])?|PicoBrowser|\bPICO [4N]/i.test(globalThis.navigator?.userAgent??'');
const mobileModels=new Set(['argentino','patago','dread','amber','cobalt','cinnamon','pepper','honey','dead_tree_trunk','rock_moss_set_01',
 'buttress','magnolia','cycad','field_fern','maia','maiakid','therikid','theri','micro','microkid',
 'pachy','pachykid','runner','stripe','crest','chick','sinokid','sorrel','fern','pip','psitta',
 'para','parakid','spino','spinokid','deino','deinokid','stego','stegokid','brachio','brachiokid',
 'anky','ankykid','frill','calf','sino','psittakid','dilo','dilokid']);
export function modelPath(name){
 const key=name==='../cretaceous/assets/fern'?'field_fern':name.split('/').at(-1);
 return standalone&&mobileModels.has(key)?'assets/mobile/'+key:name;
}
