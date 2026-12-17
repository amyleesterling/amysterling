// A transient 5xx during the multi-file load should not abandon a scene.
// Retry the individual resource once. Decoding errors and permanent HTTP
// errors go directly to the caller's compact-model or material fallback.
export async function asset(loader,path){
 try{return await loader.loadAsync(path)}
 catch(error){
   const status=error?.response?.status;
   const transient=status>=500||error?.type==='error'||
      error?.name==='TypeError'&&/network|fetch|load failed/i.test(error.message);
   if(!transient||navigator.onLine===false)throw error;
   await new Promise(resolve=>setTimeout(resolve,390));
   return loader.loadAsync(path);
 }
}
