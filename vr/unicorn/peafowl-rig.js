// Distances in metres before the garden's storybook scale. +Z is the
// bill. Skin the body, wing coverts, face, crest and feet in one draw.
import * as T from 'three';
const {sin,cos,PI,hypot,abs,sqrt,atan2,acos,max}=Math;
const {smoothstep:s,lerp,clamp}=T.MathUtils;
const tau=PI*2;
const V=(...p)=>new T.Vector3(...p),C=n=>new T.Color(n);
const blend=(a,b,t)=>C(a).lerp(C(b),t);
const up=V(0,1,0),side=V(1,0,0);
function plumage(){
  const pos=[],colors=[],uv=[],ids=[],weights=[],indices=[];
  const nodes=[],rest=[];
  function joint(name,parent,x,y,z){
    const bone=new T.Bone(),k=nodes.length;
    bone.name=name;bone.position.set(x,y,z);rest.push(bone.position.clone());
    if(parent!=null){
      bone.position.sub(rest[parent]);nodes[parent].add(bone);
    }
    nodes.push(bone);return k;
  }
  function grid(cols,rows,part,point,color,tile=3){
    const start=pos.length/3;
    for(let j=0;j<=rows;j++){
      const v=j/rows;
      for(let i=0;i<=cols;i++){
        const u=i/cols,p=point(u,v);
        const c=typeof color==='function'?color(u,v,p):color;
        const ink=C(c);
        const skin=typeof part==='function'?part(u,v,p):part;
        if(typeof skin==='number'){
          ids.push(skin,0,0,0);weights.push(1,0,0,0);
        }else{
          const [a,b,w]=skin;
          ids.push(a,b,0,0);weights.push(1-w,w,0,0);
        }
        pos.push(p.x,p.y,p.z);colors.push(ink.r,ink.g,ink.b);
        if(tile===3)uv.push(.75,.75);
        else uv.push((tile%2)*.5+.005+u*.49,(tile>1?.5:0)+.005+v*.49);
        if(i<cols&&j<rows){
          const a=start+j*(cols+1)+i,b=a+cols+1;
          indices.push(a,a+1,b,a+1,b+1,b);
        }
      }
    }
  }
  function oval(b,x,y,z,w,h,d,color,cols=10,rows=6,tile=3,rx=0,ry=0,rz=0){
    const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    const o=V(x,y,z);
    grid(cols,rows,b,(u,v)=>{
      const a=tau*(u-.5),b=PI*(v-.5);
      return V(w*sin(a)*cos(b),h*sin(b),d*cos(a)*cos(b)).applyQuaternion(q).add(o);
    },color,tile);
  }
  function stalk(b,a,q,r,d,tint,sections=6){
    const along=q.clone().sub(a).normalize();
    const axis=V().crossVectors(abs(along.x)>.85?up:side,along).normalize();
    const right=V().crossVectors(along,axis);
    grid(sections,1,b,(u,v)=>{
      const w=lerp(r,d,v);
      return a.clone().lerp(q,v).addScaledVector(axis,sin(tau*u)*w).addScaledVector(right,cos(tau*u)*w);
    },tint);
  }
  function mesh(name,parent,material){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));g.setIndex(indices);
    g.computeVertexNormals();
    const m=new T.SkinnedMesh(g,material);m.name=name;
    m.add(nodes[0]);m.bind(new T.Skeleton(nodes));
    m.boundingSphere=new T.Sphere(V(0,.55,0),1.12);
    parent.add(m);return m;
  }
  return {joint,oval,stalk,grid,mesh,nodes};
}

export function bird(parent,kind,material,low){
  const male=kind==='Peacock',hen=kind==='Peahen',chick=!male&&!hen;
  const b=plumage(),{oval,stalk,grid,joint,nodes}=b;
  const torso=joint('Breast',null,0,.418,0);
  const neck=joint('Throat',torso,0,.49,.208);
  const h=chick?.746:.9;
  const throat=joint('Nape',neck,0,h-.183,.229);
  const head=joint('Skull',throat,0,h-.051,.256);
  const crest=joint('Crest',head,0,h+.063,.235);
  const jaw=joint('Lower_bill',head,0,h-.03,.354);
  const back=joint('Retrices',torso,0,.476,-.178);
  const chest=male?0x12387b:hen?0xe6c7a3:(kind.endsWith(1)?0xfbc262:0xffe199);
  const neckInk=male?0x12d6d4:hen?0x248f73:0xffe9a4;
  const collar=male?0x1268bf:hen?0x176653:0xd88937;
  const cap=male?0x13b497:hen?0x986441:0xc98228;
  const shadow=male?0x11165a:hen?0x583835:0xa15c2c;
  const pinion=male?0x13997c:hen?0x8c5838:0xc88126;
  const wing=male?0xeac38c:hen?0xb48a60:(kind.endsWith(1)?0xcc8336:0xf5bd6c);
  const shape=chick?(low?8:20):(low?16:26);
  const detail=chick?(low?5:11):(low?9:15);
  const small=chick?(low?5:7):(low?7:11);
  const size=chick?1.29:1;
  const eyes=[],lids=[],wings=[],legs=[];
  const W=chick?.186:.174;
  // A full keel at the front, narrowing around the rump and train.
  grid(shape,detail,torso,(u,v)=>{
    const y=cos(PI*(v-.5)),w=y*(.75+.44*v);
    return V(W*w*sin(tau*u),.417+.198*w*cos(tau*u)-.027*v,lerp(-.36,.307,v));
  },(u,v,p)=>{
    const top=blend(chest,pinion,s(p.y,.42,.596));
    const color=blend(top,shadow,s(-p.z,.14,.33));
    return color.multiplyScalar(.74+.43*s(p.y,.202,.47));
  },1);

  // A continuous, tapered S-shaped neck weighted across two bends.
  const profile=chick?
    [[.39,.14,.111,.146],[.516,.197,.133,.136],[.581,.213,.111,.127],
      [.65,.245,.099,.101],[.712,.271,.111,.116],[.76,.275,.076,.082]]:
    [[.39,.153,.129,.14],[.437,.176,.133,.145],[.49,.19,.123,.133],
      [.54,.216,.111,.111],[.623,.243,.083,.081],[.71,.232,.064,.062],
      [.787,.235,.055,.057],[.852,.26,.061,.066],[.908,.272,.052,.047]];
  const cols=shape+2,last=profile.length-1;
  grid(cols,last,(u,v,p)=>{
    if(p.y<.56)return [torso,neck,s(p.y,.43,.56)];
    if(p.y<h-.088)return [neck,throat,s(p.y,h-.278,h-.088)];
    return [throat,head,s(p.y,h-.088,h-.019)];
  },(u,v)=>{
    const [y,z,w,d]=profile[Math.round(v*last)],a=tau*(u-.5);
    return V(w*sin(a),y,z+d*cos(a));
  },(u,v,p)=>{
    const ink=blend(chest,collar,s(p.y,.424,h-.24));
    ink.lerp(C(neckInk),s(p.y,h-.326,h-.072));
    ink.lerp(C(cap),s(p.y,h-.153,h-.036)*s(abs(u-.5),.08,.31));
    if(hen)ink.lerp(C(0xfff1da),s(p.y,.724,.842)*(1-s(abs(u-.5),.063,.139)));
    return ink;
  },1);
  // Three-dimensional skull with a pale cheek blaze and separated
  // eyebrow. Scale the eye around its own hinge for a soft blink.
  oval(head,0,h-.009,.284,.076*size,.085*size,.103*size,
    (u,v,p)=>blend(collar,cap,s(p.y,h-.038,h+.06)),
    chick&&!low?32:shape,chick&&!low?18:detail);
  const feather=male?0x1ce2ca:hen?0x52af9b:0xf4bb5c;
  const rim=hen?0x493337:0x122444;
  for(const d of [-1,1]){
    const roll=d*-.257;
    const eye=joint('Eye_'+d,head,d*.064*size,h+.002,.322);
    eyes.push(nodes[eye]);
    // Taper the white eye stripes along the curvature of the skull.
    const stripe=(rear,front,arch,width,amount,ink,raise)=>{
      grid(small+3,3,head,(u,v)=>{
        const z=lerp(rear,front,u);
        const y=arch+u*amount+sin(PI*u)*width*(2*v-1);
        const radial=sqrt(max(.001,1-((y+.009)/.085)**2-((z-.284)/.103)**2));
        return V(d*size*(.076*radial+raise),h+y*size,.284+(z-.284)*size);
      },ink);
    };
    stripe(.197,.372,-.014,.042,.011,rim,.003);
    stripe(.207,.368,.018,.014,.013,chick?0xffe8a8:0xfffaf3,.008);
    stripe(.214,.339,-.048,.01,.023,chick?0xffeac1:0xfffaf3,.007);
    oval(eye,d*.064*size,h+.001,.323,.018*size,.027*size,.032*size,rim,small+3,7,3,0,roll);
    const radius=(chick?.027:.023)*size;
    oval(eye,d*.071*size,h+.002,.324,.015*size,radius,radius,0x362022,small+3,7,3,0,roll);
    oval(eye,d*.078*size,h+.001,.327,.009*size,radius*.835,radius*.847,
      (u,v,p)=>blend(0xf2ac45,0x3b191b,s(p.y,h-.015,h+.012)),small+3,6,3,0,roll);
    oval(eye,d*.082*size,h+.003,.33,.0065*size,radius*.694,radius*.676,0x0b101c,small+3,6,3,0,roll);
    oval(eye,d*.088*size,h+.01*size,.335,.004*size,.005*size,.005*size,0xfffbef,5,3);
    if(!low)oval(eye,d*.088*size,h-.004*size,.33,.0021,.0021,.0021,0xaddfff,5,3);
    // A cupped, feather-coloured eyelid with a dark curved lash, weighted
    // separately so the closed eye is still readable in a close-up.
    const lid=joint('Lid_'+d,head,d*.064*size,h+.002,.322);
    lids.push(nodes[lid]);
    const down=chick?0xffcf72:hen?0xba8051:0x35afac;
    const seam=low?2/3:5/7;
    grid(low?4:12,low?3:7,lid,(u,v)=>{
      const a=PI*(u-.5),w=cos(a);
      const x=.061-.011*sin(a)+w*(.017+.015*sin(PI*.68*v));
      const y=.003+w*(v<seam?.029-.039*v/seam:-.01-.009*(v-seam)/(1-seam));
      return V(d*size*x,h+size*y,.322+.043*size*sin(a));
    },(u,v)=>v>=seam?C(0x23142c):blend(down,cap,.29*sin(PI*u)));

  }
  // Horn-coloured upper and lower bill taper into a downward hook.
  const bill=chick?0xffba42:0xf3d6af,base=chick?.371:.339;
  const tip=chick?.485:.468;
  for(const upper of [true,false]){
    grid(low?8:16,low?5:9,upper?head:jaw,(u,v)=>{
      const a=tau*u,w=pow01(1-v,upper?.74:.69);
      const edge=h-.029-.018*v*v;
      const height=upper?.041:-.019;
      return V(.037*w*(upper?1:.992)*sin(a),edge+w*height*max(-.172,cos(a)),lerp(base,upper?tip:tip-.006,v));
    },(u,v)=>blend(upper?bill:0xb07b54,0x704742,s(v,.6,1)));
  }
  for(const d of [-1,1])oval(head,.022*d,h-.007,base+.042,.0036,.0034,.0085,0x73534a,8,4,3,0,-d*.301);
  if(!chick){
    const stems=low?7:10;
    for(let j=0;j<stems;j++){
      const a=2*j/(stems-1)-1,q=V(.074*a,h+.13+.027*cos(a*2.04),.181-.053*a);
      stalk(crest,V(.015*a,h+.046,.25),q,.0028,.0018,0x203448,4);
      oval(crest,q.x,q.y+.009,q.z,.014,.025,.009,shadow,6,4,3,-.29,0,-a*.48);
      oval(crest,q.x+.003*a,q.y+.018,q.z-.003,.016,.012,.01,feather,6,3,3,-.29,0,-a*.48);
    }
  }
  // The shoulder mantles sit above the longer cinnamon flight feathers.
  for(const d of [-1,1]){
    const cover=joint('Wing_'+d,torso,d*.119,.497,.055);
    wings.push(nodes[cover]);
    oval(cover,d*.127,.398,-.062,.074,.124,.263,
      (u,v,p)=>blend(chick?0xda9a3b:0x77402f,wing,s(p.y,.302,.449)),
      shape,detail,chick?0:2,.119,d*-.041,-d*.138);
    oval(cover,d*.132,.483,-.033,.066,.088,.218,
      (u,v,p)=>blend(wing,pinion,s(p.y,.493,.564)),shape-2,detail-1,0,.083,0,-.23*d);
    if(!chick){
      const count=low?5:8;
      for(let j=0;j<count;j++){
        const t=j/(count-1);
        const start=V(d*(.179-.027*t),.369-.058*t,.06-.171*t);
        const end=V(d*(.096+.062*t),.357-.054*t,-.422+.141*t);
        grid(3,low?4:7,cover,(u,v)=>{
          const l=start.clone().lerp(end,v),e=cos(PI*(v-.5)),r=(u-.5)*e;
          l.x+=d*(.039*e+.011*sin(PI*u));
          l.y+=r*.047;l.z-=.04*r;return l;
        },(u,v)=>blend(male?0xcf7031:0xc28349,0x4e2921,s(v,.39,.99)*.86+.34*abs(u-.5)));
      }
    }
  }
  // Rounded saddle and overlapping rump feathers hide the quill
  // sockets both with the train upright and when trailing behind.
  if(male){
    oval(torso,0,.483,-.222,.137,.089,.173,
      (u,v,p)=>blend(0x0c473f,0x189e7c,s(p.y,.393,.565)),low?11:19,low?6:10,0,.218);
    const mantle=low?7:13;
    for(let j=0;j<mantle;j++){
      const a=(j/(mantle-1)-.5)*2;
      grid(low?3:5,low?5:8,torso,(u,v)=>{
        const e=(u-.5)*2,x=a*(.075+.032*v)+.036*e*(1-.59*v*v);
        const y=.575-.111*v*v-.03*a*a-.014*e*e+.006*cos(a*21);
        return V(x,y,-.184-.224*v+.046*a*a);
      },(u,v)=>blend(0x197b5d,0x065347,s(v,.42,1))
        .lerp(C(0xf5ca6d),.32*s(v,.8,.94)*(1-s(v,.94,1))).multiplyScalar(.7+.36*sin(PI*u)));
    }
  }
  // The short true tail remains in place below the train.
  const len=male?.402:hen?.527:.248;
  const count=chick?4:low?7:11;
  for(let i=0;i<count;i++){
    const n=2*i/(count-1)-1;
    grid(3,low?5:8,back,(u,v)=>{
      const x=(u-.5)*.129*pow01(1-v,.31);
      return V((.049+v*.086)*n+x,.489-v*len*(chick?-.12:.374)-.03*n*n+.016*sin(PI*u),-.166-v*len*(1-.18*n*n));
    },(u,v)=>blend(pinion,shadow,s(v,.16,1)).multiplyScalar(.7+.3*sin(PI*u)));
  }

  const shank=chick?0xf5a045:0x907866;
  for(const d of [-1,1]){
    const x=d*.078;
    const knee=joint('Knee_'+d,torso,x,.297,.051);
    const hock=joint('Hock_'+d,knee,x,.18,-.046);
    const ankle=joint('Foot_'+d,hock,x,.024,.004);
    legs.push({d,knee:nodes[knee],hock:nodes[hock],ankle:nodes[ankle]});
    oval(knee,x,.251,.01,.045,.089,.041,shadow,small,5,3,.59);
    stalk(knee,V(x,.29,.045),V(x,.18,-.046),.023,.014,shank,small);
    oval(hock,x,.18,-.046,.018,.018,.018,shank,small,4);
    stalk(hock,V(x,.18,-.046),V(x,.024,.004),.012,.009,shank,small);
    oval(ankle,x,.018,.011,.016,.014,.017,shank,small,4);
    for(const a of [-.65,0,.65,PI]){
      const toe=V(x+.077*sin(a),.007,.008+(a===PI?.049:a?.077:.107)*cos(a));
      const pad=V(x,.018,.01);
      stalk(ankle,pad,toe,.0076,.0041,shank,5);
      stalk(ankle,toe,toe.clone().add(V(.012*sin(a),-.005,.012*cos(a))),.0041,.0007,0x634a3c,4);
    }
  }
  const mesh=b.mesh(kind,parent,material);
  for(const lid of lids)lid.scale.setScalar(.001);
  return {mesh,torso:nodes[torso],neck:nodes[neck],throat:nodes[throat],head:nodes[head],
    crest:nodes[crest],jaw:nodes[jaw],back:nodes[back],eyes,lids,wings,legs};
}
function pow01(x,y){return Math.pow(max(0,x),y)}

// A two-link sagittal solve follows each toe's contact patch as the bird
// walks, with a rolling release and a small curl through the swing.
const c1=hypot(.117,.097),c2=hypot(.156,.05);
const rest1=atan2(-.097,.117),rest2=atan2(.05,.156);
export function plantLeg(leg,forward,lift,vertical,pitch){
  const z=forward-.047,y=.273+vertical-lift;
  const r=clamp(hypot(y,z),.05,c1+c2);
  const a=atan2(z,y)-acos(clamp((c1*c1+r*r-c2*c2)/(2*c1*r),-1,1));
  const f=atan2(z-c1*sin(a),y-c1*cos(a));
  leg.knee.rotation.x=rest1-a;
  leg.hock.rotation.x=rest2-f-leg.knee.rotation.x;
  leg.ankle.rotation.x=pitch+f-rest2;
}
