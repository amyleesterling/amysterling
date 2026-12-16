// Retry an individual interrupted download once before showing the
// existing recovery controls. Model parsing and GPU errors are permanent
// for this request, and cancelled voice lines should never start again.
const transient=status=>status===408||status===429||(status>=500&&status<600);
function interrupted(error){
  if(error?.response)return transient(error.response.status);
  if(error?.type==='error'&&error.target?.tagName==='IMG')return true;
  return error?.name==='TypeError'&&/fetch|network|connection|load failed/i.test(error.message);
}
async function once(request,signal){
  try{
    const value=await request();
    if(!transient(value?.status))return value;
    value.body?.cancel().catch(()=>{});
  }catch(error){
    if(!interrupted(error)||signal?.aborted)throw error;
  }
  await new Promise(resolve=>setTimeout(resolve,440));
  if(signal?.aborted)throw new DOMException('Visit changed','AbortError');
  return request();
}
export function withRetry(loader){
  const load=loader.loadAsync.bind(loader);
  loader.loadAsync=(url,progress)=>once(()=>load(url,progress));
  return loader;
}
export function audioFile(url,{signal}){
  return once(()=>fetch(url,{signal}),signal);
}
