// Optional compact scorecard. The same labels and hit order are used on
// the small-screen buttons and on the physical sign in the headset.
import {cuts,outline} from './goldsmith.js?v=harp59';

const art=[];
function swatch(index){
  if(!art[index]){
    const points=[];
    for(let i=0;i<60;i++){
      const {x,y}=outline(index,i/60);
      points.push((50+46*x).toFixed(1)+'% '+(50-46*y).toFixed(1)+'%');
    }
    art[index]=['#'+cuts[index][1].toString(16).padStart(6,'0'),'polygon('+points.join(',')+')'];
  }
  return art[index];
}

export function gameCard(panel,row,back,tool){
  const text=document.createElement('div'),tally=document.createElement('ol');
  const tools=document.createElement('button');
  text.id='play-stat';tally.id='play-tally';tools.id='play-tool';
  tools.setAttribute('aria-keyshortcuts','H');
  tools.onclick=tool;
  const group=document.createElement('div');
  group.id='play-options';group.append(...row.querySelectorAll('[data-choice]'));
  row.prepend(group);
  row.before(text,tally);back.before(tools);
  function update(data,buttons=[]){
    const colored=!!data?.gems;
    panel.classList.toggle('keys',colored);
    text.hidden=!data;
    tally.hidden=!data?.rows?.length;
    tools.hidden=!data?.tool;
    if(!data)return;
    text.textContent=data.line+(data.award?'  ·  '+data.award:'');
    if(!tally.hidden){
      tally.replaceChildren();
      for(const values of data.rows){
        const li=document.createElement('li');
        for(const v of values){
          const span=document.createElement('span');span.textContent=v;li.append(span);
        }
        tally.append(li);
      }
    }
    tools.textContent=data.tool||'';tools.disabled=!!data.locked;
    for(const [i,b] of buttons.entries()){
      const index=data.gems?.[i];
      b.toggleAttribute('data-cue',colored&&data.cue===i);
      b.toggleAttribute('data-stone',index!=null);
      if(index!=null){
        const [tint,cut]=swatch(index);
        b.style.setProperty('--stone',tint);b.style.setProperty('--cut',cut);
      }
    }
  }
  update();
  return update;
}

export function playSign({game,heard,press,tool,voiceButton,nav}){
  const sheet=game.readout;
  const actions=game.choices.map((label,i)=>{
    const selected=sheet.gems?sheet.cue===i:i===0;
    const mode=sheet.gems?'stone'+sheet.gems[i]+(selected?'+':''):selected?'gold':'';
    return [label,()=>press(i),mode,32];
  });
  if(sheet.tool)nav.unshift([sheet.tool,tool,sheet.locked?'':'gold',29]);
  const head=[.18,[game.title,null,'heading',37],voiceButton()];
  const score=[.103,[sheet.line,null,'',31]];
  if(sheet.rows?.length){
    const rows=sheet.rows.map(c=>[.317/sheet.rows.length,...c.map(label=>[label,null,'',26])]);
    return [head,[.117,[heard,null,'heading',29]],...rows,[.169,...actions],[.217,...nav]];
  }
  if(actions.length>4){
    const width=Math.ceil(actions.length/2);
    return [head,score,[.138,[heard,null,'',31]],
      [.176,...actions.slice(0,width)],[.176,...actions.slice(width)],[.227,...nav]];
  }
  const line=sheet.award?heard+'\n'+sheet.award:heard;
  return [head,score,[.195,[line,null,'',31]],[.244,...actions],[.278,...nav]];
}
