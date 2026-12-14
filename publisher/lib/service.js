import {get,put} from '@vercel/blob';
import {OAuth2Client} from 'google-auth-library';
import {randomBytes,createSign} from 'node:crypto';
import {Problem,owner,REPO,API,photo,imagePath,publish,origins} from './core.js';

const google = new OAuth2Client();
const key = name => 'writing-desk/v1/'+name+'.json';
export async function read(name) {
  const result=await get(key(name),{access:'private',useCache:false});
  return result?.statusCode===200 ? JSON.parse(await new Response(result.stream).text()) : null;
}
export async function write(name,value,overwrite=false) {
  await put(key(name),JSON.stringify(value),{access:'private',addRandomSuffix:false,allowOverwrite:overwrite,contentType:'application/json',cacheControlMaxAge:60});
}
export function origin() {
  const host=process.env.PUBLISHER_ORIGIN || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL : '');
  if(!/^https:\/\/[a-zA-Z0-9.-]+$/.test(host)) throw new Problem(503,'Publishing is still being configured.');
  return host;
}
export async function authenticate(req) {
  if(!origins.has(req.headers.origin)) throw new Problem(403,'Open the writing desk on amysterling.org to publish.');
  const credential=req.headers.authorization?.match(/^Bearer ([-_.a-zA-Z0-9]+)$/)?.[1];
  if(!credential || credential.length>10000) throw new Problem(401,'Sign in with Google to publish.');
  let payload;
  try { payload=(await google.verifyIdToken({idToken:credential,audience:process.env.GOOGLE_CLIENT_ID})).getPayload(); }
  catch { throw new Problem(401,'Your Google sign-in expired. Sign in again; your draft is saved.'); }
  return owner(payload,process.env.GOOGLE_CLIENT_ID,process.env.OWNER_EMAIL);
}
async function github(url,token,options={}) {
  const response=await fetch(url,{method:options.method || 'GET',headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(token?{Authorization:'Bearer '+token}:{}),...(options.body?{'Content-Type':'application/json'}:{})},body:options.body?JSON.stringify(options.body):undefined,signal:AbortSignal.timeout(20000)});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Problem(response.status, response.status===404?'The publishing app is not installed on amysterling yet.':response.status===401 || response.status===403?'The publishing service needs its website access reconnected.':data.message || 'GitHub could not complete publishing.');
  return data;
}
function appJWT(app) {
  const now=Math.floor(Date.now()/1000);
  const message=Buffer.from(JSON.stringify({alg:'RS256',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({iat:now-60,exp:now+540,iss:String(app.id)})).toString('base64url');
  return message+'.'+createSign('RSA-SHA256').update(message).sign(app.pem,'base64url');
}
export async function connection() {
  const app=await read('app');
  if(!app) return {ready:false};
  const jwt=appJWT(app);
  let installation;
  try { installation=await github(`https://api.github.com/repos/${REPO}/installation`,jwt); }
  catch(error) { if(error.status===404) return {ready:false,installURL:`https://github.com/apps/${app.slug}/installations/new`}; throw error; }
  if(installation.account?.login?.toLowerCase()!=='amyleesterling' || installation.permissions?.contents!=='write') throw new Problem(403,'Install the publishing app on Amy’s amysterling repository with Contents access.');
  const access=await github(`https://api.github.com/app/installations/${installation.id}/access_tokens`,jwt,{method:'POST',body:{repositories:['amysterling'],permissions:{contents:'write'}}});
  if(!access.repositories?.some(r=>r.full_name===REPO)) throw new Problem(403,'The publishing app does not have access to this website.');
  return {ready:true,request:(path,options)=>github(API+path,access.token,options)};
}
export async function setup(user) {
  const connected=await connection();
  if(connected.ready) return {ready:true};
  if(connected.installURL) return {url:connected.installURL};
  const state=randomBytes(32).toString('hex');
  await write('setup/'+state,{sub:user.sub,expires:Date.now()+1800000});
  const root=origin();
  return {action:'https://github.com/settings/apps/new?state='+state,manifest:{name:'Amy Sterling Writing Desk',url:'https://amysterling.org/editor/',description:'Publishes Amy’s blog edits from her Google-authenticated writing desk. Private, website-only publishing.',hook_attributes:{url:root+'/api/webhook',active:false},redirect_url:root+'/api/github-callback',setup_url:root+'/api/github-installed',public:false,default_permissions:{contents:'write'},default_events:[],request_oauth_on_install:false}};
}
export async function callback(query) {
  if(!/^[a-f0-9]{64}$/.test(query.state || '') || !/^[a-zA-Z0-9_-]{10,200}$/.test(query.code || '')) throw new Problem(400,'This setup link is invalid. Start again from the writing desk.');
  const state=await read('setup/'+query.state);
  if(!state || state.expires<Date.now()) throw new Problem(400,'This setup link expired. Start again from the writing desk.');
  if(await read('app')) throw new Problem(409,'The writing desk already has a publishing app. Return to the editor to connect it.');
  await write('redeemed/'+query.state,{at:Date.now()});
  const app=await github('https://api.github.com/app-manifests/'+query.code+'/conversions',null,{method:'POST'});
  if(app.owner?.login?.toLowerCase()!=='amyleesterling' || !app.pem || !app.id || !/^[a-z0-9-]+$/.test(app.slug)) throw new Problem(403,'Create this private app in Amy’s GitHub account.');
  // The conversion response contains extra credentials we do not need. Persist only the app key.
  await write('app',{id:app.id,slug:app.slug,pem:app.pem,owner:'amyleesterling'});
  return 'https://github.com/apps/'+app.slug+'/installations/new';
}
export async function upload(data,user) {
  photo(data);
  const connected=await connection();
  if(!connected.ready) throw new Problem(428,'Finish the one-time website connection before publishing.');
  const existing=await read('photos/'+data.path.split('/').pop());
  if(existing) { if(existing.sub!==user.sub) throw new Problem(403,'This photo belongs to a different account.'); return {path:existing.path,sha:existing.sha}; }
  const blob=await connected.request('/git/blobs',{method:'POST',body:{encoding:'base64',content:data.base64}});
  await write('photos/'+data.path.split('/').pop(),{path:data.path,sha:blob.sha,sub:user.sub});
  return {path:data.path,sha:blob.sha};
}
export async function publishRequest(data,user) {
  const connected=await connection();
  if(!connected.ready) throw new Problem(428,'Finish the one-time website connection before publishing.');
  if(!Array.isArray(data.uploads) || data.uploads.length>100) throw new Problem(400,'Invalid photos.');
  const uploads=[];
  for(const path of data.uploads) {
    if(!imagePath(path)) throw new Problem(400,'Invalid photo path.');
    const image=await read('photos/'+path.split('/').pop());
    if(!image || image.path!==path || image.sub!==user.sub) throw new Problem(403,'Upload this photo through the writing desk before publishing.');
    uploads.push({path,mode:'100644',type:'blob',sha:image.sha});
  }
  return publish({request:connected.request,data,uploads});
}
