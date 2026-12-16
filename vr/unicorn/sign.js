import {texture} from '../cretaceous/field.js';

// Draw and hit-test the same cells. Coordinates are fractions of the sign
// so changing its size in the carriage never shifts any of the controls.
export function sign(board,rows){
  const hits=[];
  const map=texture(1024,512,(c,w,h)=>{
    const wash=c.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,'#352052');wash.addColorStop(1,'#1c1436');
    c.beginPath();c.roundRect(5,5,w-10,h-10,38);c.fillStyle=wash;c.fill();
    c.strokeStyle='#ffdfa3';c.lineWidth=5;c.stroke();
    c.textAlign='center';c.textBaseline='middle';
    let top=0;
    for(const [weight,...cells] of rows){
      const cw=w/cells.length,ch=weight*h,y=top*h;
      for(const [i,[text,press,mode='',size=38]] of cells.entries()){
        const x=i*cw,gold=mode==='gold',heading=mode==='heading';
        if(press){
          hits.push({x:i/cells.length,y:top,width:1/cells.length,height:weight,press});
          c.beginPath();c.roundRect(x+13,y+11,cw-26,ch-22,22);
          c.fillStyle=gold?'#ffdb88':'#52376e';c.fill();
          if(!gold){c.lineWidth=2;c.strokeStyle='#976fa8';c.stroke()}
        }
        c.font=(heading?'bold ':'600 ')+size+'px sans-serif';
        c.fillStyle=gold?'#412239':heading?'#ffe5a4':'#fff6fc';
        let lines=text.split('\n');
        if(!press&&lines.length===1&&c.measureText(text).width>cw-60){
          // Balance spoken captions across two baselines.
          const split=text.indexOf(' ',Math.floor(text.length*.42));
          if(split>0)lines=[text.slice(0,split),text.slice(split+1)];
        }
        for(const [j,line] of lines.entries()){
          c.fillText(line,x+cw/2,y+ch/2+(j-(lines.length-1)/2)*size*1.12,cw-55);
        }
      }
      top+=weight;
    }
  });
  board.material.map?.dispose();board.material.map=map;board.material.needsUpdate=true;
  return uv=>{
    const hit=hits.find(r=>uv.x>=r.x&&uv.x<=r.x+r.width&&1-uv.y>=r.y&&1-uv.y<=r.y+r.height);
    hit?.press();
  };
}
