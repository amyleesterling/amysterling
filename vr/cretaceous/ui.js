export const $=s=>document.querySelector(s);
const icons={
  river:'M2 18q2-2 5 0t5 0 5 0 5 0M2 21q2-2 5 0t5 0 5 0 5 0M3 14h18M6 14a6 6 0 0 1 12 0M12 3v2M3 6l2 2M21 6l-2 2',
  rex:'M3 19l3-6-1-5 4-4h8l5 5v4h-3l-1 2-1-2h-3l-1 2-1-2-3 1 2 3 8-1-3 3h-6l-1 2M10 8l2 .5-.6 1.3zM18.5 10h.5',
  egg:'M19.5 14a7.5 7.5 0 1 1-15 0C4.5 9 8.5 2 12 2s7.5 7 7.5 12ZM8.5 13l.5-1m2-3 .3-.4m1.7 8h.3m2.3-4 .2.3',
  babies:'M5 8C3 4 1 5 1.5 8S7 12 5 8Zm5-3c0-4-4-4-4-1s4 6 4 1Zm6 2c2-4-2-5-3-2s1 6 3 2Zm-3 6q-3-6-6 0c-2 5 1 6 3 5q3-1 5 0t3-2q0-2-5-3Zm8-2c2-3-1-4-3-2s1 6 3 2Z',
  wings:'M12 10Q1-2 2 7q0 5 4 6-5 6 0 8 4 1 6-6 2 7 6 6 5-2 0-8 4-1 4-6 1-9-10 3Zm0 0v7m0-8-2-5m2 5 2-5M6 13l6-1 6 1',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m-6 0 6-6',
  sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
  moon:'M20.8 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 10.8 11ZM18 2v5m-2.5-2.5h5',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14',
  vr:'M5 5h14q3 0 3 4v6q0 4-4 4h-1q-2 0-3-2l-1-2h-2l-1 2q-1 2-3 2H6q-4 0-4-4V9q0-4 3-4ZM6 11h1m10 0h1',
  reset:'M3 5v6h6M3 11q2-8 9-8a9 9 0 1 1-8 13',
  pause:'M8 5v14M16 5v14',play:'m7 4 12 8-12 8Z',
  frame:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
  hatch:'M3 13l4 2 3-4 4 4 3-4 4 2c0 6-4 9-9 9s-9-3-9-9Zm9-6V2M7 8 4 5M17 8l3-3',
  close:'M6 6l12 12M6 18 18 6'
};
export function icon(b,id,title){
  b.querySelector('svg')?.remove();
  b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(id==='pause'?'3':'1.8')+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[id]+'"/></svg>');
  if(title){b.setAttribute('aria-label',title);b.title=title}
}
document.querySelectorAll('[data-icon]').forEach(b=>icon(b,b.dataset.icon,b.title||b.textContent));
export function guide(isVR=false){
  $('#title').textContent=isVR?'Enter VR':'Field guide';
  $('#explore').hidden=isVR;$('#sources').hidden=isVR;
  $('#info').showModal();$('#info').scrollTop=0
}
$('#info').onclick=e=>{
  const r=e.currentTarget.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('#info').close()
};
$('#guide').onclick=()=>guide();
$('#close').onclick=()=>$('#info').close();
export function clean(hide){
  document.body.classList.toggle('clean',hide);
  $('.controls').inert=hide;
  $('#reveal').hidden=!hide
}
$('#reveal').onclick=()=>clean(false);
$('#hide').onclick=()=>clean(true);
