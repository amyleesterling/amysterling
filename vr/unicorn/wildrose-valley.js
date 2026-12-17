import {understory} from './wildreal-plants.js?v=rooted57';
// Wild rose thickets along the rapids, alder and spruce at the skyline.
// The same ground triangles are sampled here as in the terrain renderer,
// including the steeper edges above the stream and below the falls.
import {woodland} from './living-forest.js?v=forest45';
import {TAU,cos,sin,abs,seed,bank,ground,reach,pathGap} from './wildrose-plan.js?v=falls11';
import {plots} from './hollow-botany.js?v=forest45';

function soil(root){
  const {geometry}=root.getObjectByName('Woodland trails');
  const h=geometry.attributes.position,row=Math.round(Math.sqrt(h.count)),m=row-1,scale=m/204;
  return (x,z)=>{
    const u=(x+102)*scale,v=(z+107)*scale;
    if(u<0||u>=m||v<0||v>=m)return ground(x,z);
    const i=Math.floor(u),j=Math.floor(v),a=j*row+i;
    const dx=u-i,dz=v-j;
    return dx+dz<=1?(1-dx-dz)*h.getY(a)+dx*h.getY(a+1)+dz*h.getY(a+row):
      (dx+dz-1)*h.getY(a+row+1)+(1-dx)*h.getY(a+row)+(1-dz)*h.getY(a+1);
  };
}
function hillsides(batch,y,low,rand,fir,clock){
  const shrubs=[],trees=[];
  for(let i=0;i<(low?131:192);i++){
    const a=i*2.399;
    const r=reach(cos(a),sin(a)-5)+rand(.031,4.251);
    for(let j=0;j<(low?2:3);j++){
      const h=rand(2.47,5.93)+(j===0?3.03:0);
      const x=(r+.374*j)*cos(a)+j*.827,z=(r+.771*j)*sin(a)-5;
      const front=rand()<.41;
      const group=front?shrubs:trees;
      group.push([x,y(x,z)-.411,z,[h*rand(.79,1.11),h,h],a,front?(i%7?0xffeb83:0xffb264):(i%3?0xc9debc:0xecf9b1)]);
    }
  }
  // The rounded valley shoulder is too steep for a regular orchard.
  // Scatter stands of smaller trees in gullies below the tall skyline.
  const place=seed(11218);
  for(let i=0;i<(low?263:348);i++){
    const a=TAU*place(),r=reach(cos(a),sin(a)-5)-place(2.1,12.8);
    const x0=cos(a)*r,z0=sin(a)*r-5;
    const q=place(.48,1.22);
    for(let j=0;j<3;j++){
      const x=x0+place(-2.5,2.5),z=z0+place(-3,3);
      if(pathGap(x,z)<3.38||bank(x,z)<2.33||abs(x+13)<10&&z<-59)continue;
      const h=place(2.12,7.8)*q,wide=place(.92,1.25)*h;
      const conifer=i%7!==0;
      (conifer?trees:shrubs).push([x,y(x,z)-.263,z,[wide,h,wide],place(0,TAU),
        conifer?(j===1?0xffde93:0xadcdb3):0xffbd58]);
    }
  }
  woodland(batch,fir,trees,clock,low,{leafy:shrubs,hills:true,far:low?97:124});
}
export function valley(parent,art,state){
  const {low,fir}=art;
  const batch=plots(parent),y=soil(parent),rand=seed(2723812);
  art.yAt=y;
  hillsides(batch,y,low,rand,fir,state.clock);
  const plants=understory(parent,art,state,y);
  return (t,eye,camera)=>{batch.update(eye,camera);plants(t,eye,camera)};
}
