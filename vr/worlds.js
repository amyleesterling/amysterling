// Only one WebGL scene runs at a time. Direct links work without scripting.
(() => {
 const player=document.querySelector('.flight-player');
 const open=document.querySelector('.studio-heading .button');
 const tabs=[...document.querySelectorAll('.worlds a')];
 function display(key){
   const link=tabs.find(a=>a.dataset.world===key)||tabs[0];
   if(player.src!==link.href)player.src=link.href;
   if(link.dataset.world==='egypt' && innerWidth<=680){
     player.scrollIntoView({block:'center',behavior:'instant'});
   }
   player.title=link.textContent+' — interactive experience';
   open.href=link.href;
   open.setAttribute('aria-label','Open '+link.textContent+' in its own tab');
   tabs.forEach(a=>a.setAttribute('aria-current',String(a===link)));
   document.querySelectorAll('[data-caption]').forEach(p=>p.hidden=p.dataset.caption!==link.dataset.world);
 }
 tabs.forEach(a=>a.addEventListener('click',e=>{
   if(e.button||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)return;
   e.preventDefault();
   const url=new URL(location.href);
   url.searchParams.set('world',a.dataset.world);
   history.replaceState(null,'',url);
   display(a.dataset.world);
 }));
 display(new URLSearchParams(location.search).get('world'));
})();
