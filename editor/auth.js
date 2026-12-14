// Only a short-lived Google identity credential lives in this tab. GitHub access stays server-side.
export const PUBLISHER = 'https://amy-writing-publisher.vercel.app';
let credential = '', user = null, googleReady;
const $ = id => document.getElementById(id);

async function call(action,body={}) {
  const response=await fetch(`${PUBLISHER}/api/${action}`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},body:JSON.stringify(body),credentials:'omit',cache:'no-store'});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) { const error=new Error(data.error || 'Publishing is temporarily unavailable. Your draft is safe.'); error.status=response.status; if(response.status===401){credential='';user=null;} throw error; }
  return data;
}
function sdk() {
  if(!googleReady) googleReady=new Promise((resolve,reject)=>{
    if(window.google?.accounts?.id) return resolve();
    const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.onload=resolve;script.onerror=()=>{googleReady=null;reject(new Error('Google sign-in could not load. Check your connection and try again.'));};document.head.append(script);
  });
  return googleReady;
}
export function publishing({notify,beforeSetup}) {
  let configured=false;
  function render() {
    $('connect').textContent=user ? 'Signed in as Amy' : 'Sign in with Google';
    $('google-button').hidden=!!user;
    $('google-account').hidden=!user;
    $('google-account-name').textContent=user?.email || '';
    $('connect-website').hidden=!user || user.ready;
    $('setup-note').hidden=!user || user.ready;
    $('auth-intro').textContent=user?.ready ? 'You’re ready to publish. Your drafts stay here until you choose Publish changes.' : 'Sign in with your Google account to publish your words and pictures.';
  }
  async function signedIn(result) {
    $('connect-error').textContent='Signing in…';
    credential=result.credential;
    try {
      user=await call('session'); render(); $('connect-error').textContent='';
      if(user.ready) { $('connect-dialog').close();notify('Signed in. Review your post, then choose Publish changes.'); }
    } catch(error) { credential='';user=null;render();$('connect-error').textContent=error.message; }
  }
  async function open() {
    $('connect-error').textContent='';render();$('connect-dialog').showModal();
    if(user) return;
    try {
      if(!configured) {
        const response=await fetch(PUBLISHER+'/api/config',{credentials:'omit',cache:'no-store'});
        const config=await response.json(); if(!response.ok || !config.configured) throw new Error('Google publishing is still being connected. Your draft is safe.');
        await sdk();
        google.accounts.id.initialize({client_id:config.googleClientId,callback:signedIn,auto_select:false,cancel_on_tap_outside:true});
        google.accounts.id.renderButton($('google-button'),{type:'standard',theme:'outline',size:'large',text:'signin_with',shape:'rectangular',width:280});
        configured=true;
      }
    } catch(error) { $('connect-error').textContent=error.message; }
  }
  $('connect').addEventListener('click',open);
  $('google-signout').addEventListener('click',()=>{credential='';user=null;window.google?.accounts.id.disableAutoSelect();render();notify('Signed out. Your draft is still saved on this device.');});
  $('connect-website').addEventListener('click',async()=>{
    const button=$('connect-website');button.disabled=true;$('connect-error').textContent='Opening the one-time website connection…';
    try {
      await beforeSetup();const result=await call('setup');
      if(result.ready){user.ready=true;render();$('connect-dialog').close();return;}
      if(result.url){location.assign(result.url);return;}
      const form=document.createElement('form');form.method='POST';form.action=result.action;
      const input=document.createElement('input');input.type='hidden';input.name='manifest';input.value=JSON.stringify(result.manifest);form.append(input);document.body.append(form);form.submit();
    } catch(error) { $('connect-error').textContent=error.message;button.disabled=false; }
  });
  return {open,ready:()=>!!(credential && user?.ready),call};
}
