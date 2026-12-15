// Quest Browser can present a desktop-style window before entering WebXR.
// Decide before the first GLB download, so entering VR doesn't swap rigs.
export const standalone=/OculusBrowser|Quest(?: Pro| [23])?|PicoBrowser|\bPICO [4N]/i.test(globalThis.navigator?.userAgent??'');
const mobileModels=new Set(['amber','cobalt','cinnamon','pepper','honey','dead_tree_trunk','rock_moss_set_01']);
export function modelPath(name){
 const key=name.split('/').at(-1);
 return standalone&&mobileModels.has(key)?'assets/mobile/'+key:name;
}
