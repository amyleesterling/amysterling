import * as T from 'three';
import {sin,TAU,min,deck,islandAt,islesFloor,trees} from './ribbon-layout.js?v=silk8';
import {layers,relief,gardenMaps,stoneGround} from './botanic-ground.js';

export async function skyMaps(textures){
  const [maps,oak,ridges]=await Promise.all([gardenMaps(textures),
    textures.loadAsync('assets/wildreal/oak.webp'),textures.loadAsync('assets/wildreal/ridges.webp')]);
  for(const map of [oak,ridges]){
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  }
  oak.colorSpace=T.SRGBColorSpace;
  return {...maps,oak,ridges};
}

// Polar caps have short cells at the crown, long cells at the rim.
// Resolve roots and flowers on the exact rendered diagonal at either LOD.
export function attachCap(q,g,n,rows){
  const h=g.attributes.position;
  const R=TAU/n,s=sin(R);
  const radius=new Float32Array(n+1),last=(n+1)*rows;
  for(let i=0;i<=n;i++)radius[i]=Math.hypot(h.getX(last+i)-q.x,h.getZ(last+i)-q.z);
  return (x,z)=>{
    const dx=x-q.x,dz=z-q.z;
    const r=Math.hypot(dx,dz),a=(Math.atan2(dz,dx)+TAU)%TAU;
    const i=min(n-1,Math.floor(a/R)),v=a-i*R;
    const left=rows*r*sin(R-v)/(radius[i]*s),right=rows*r*sin(v)/(radius[i+1]*s);
    const d=left+right;
    const start=min(rows-1,Math.floor(d));
    const f=min(1,d-start),k=start*(n+1)+i;
    const b=d>0?right*(start+f)/d:0;
    if(!start||b>start*(1-f)){
      const w=(b-start*(1-f))/(start+1);
      return h.getY(k+1)*(1-f)+(f-w)*h.getY(k+n+1)+w*h.getY(k+n+2);
    }
    const w=b/start;
    return h.getY(k)*(1-f-w)+h.getY(k+1)*w+h.getY(k+n+1)*f;
  };
}

export function foothills(art){
  const {grass,riverArt:maps={}}=art,heights=[];
  const lawn=stoneGround(art);
  lawn.side=T.DoubleSide;
  art.crossing=(q,x,z,r=.14)=>{
    for(const lane of q.bridges){
      const u=((x-lane.x)*lane.ux+(z-lane.z)*lane.uz)/lane.span;
      if(u*lane.span< -r||(u-1)*lane.span>r)continue;
      const p=deck(lane,Math.max(0,min(1,u)));
      if((x-p.x)**2+(z-p.z)**2<(lane.width+r)**2)return true;
    }
    return false;
  };
  art.yAt=(x,z,q=islandAt(x,z))=>q?heights[q.i](x,z):islesFloor(x,z)??0;
  for(const [x,z,h] of trees){
    art.press(x,z,h*.253,.79);
    art.press(x+h*.151,z-h*.21,h*.471,.471);
  }
  for(const [x,z,w] of [[-42.18,-30.02,1.52],[-49,-36,4.57],[-54,-40,1.41],[-47,-46,1.41],
    [0,49,8.34],[0,42.31,2.1],[-48.2,12.37,2.43],[53,17,6.92]]){
    art.press(x,z,w,.59);
  }
  const crag=new T.MeshStandardMaterial({vertexColors:true,roughness:.897,side:T.DoubleSide});
  Object.assign(crag,{bedrock:maps.granite,lawn:maps.turf,soil:maps.soil});
  crag.onBeforeCompile=q=>{
    Object.assign(q.uniforms,{granite:{value:maps.granite||grass},sod:{value:maps.turf||grass},
      dust:{value:maps.soil||grass}});
    const head='varying vec3 pRock,nRock;varying float down;\n';
    q.vertexShader=head+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      #ifdef USE_INSTANCING
        pRock=(instanceMatrix*vec4(position,1.)).xyz;
        nRock=normalize(mat3(instanceMatrix)*normal);
        down=.462-.217*position.y;
      #else
        pRock=position;nRock=normal;down=uv.y;
      #endif`);
    q.fragmentShader=head+'uniform sampler2D granite,sod,dust;\n'+layers+
      q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 n=normalize(nRock);
        vec3 w=angles(n);
        vec3 rock=overlap(granite,pRock*.219,w);
        vec3 grain=overlap(granite,vec3(turn(pRock.xz)*.603,pRock.y*.807).xzy,w);
        vec3 iron=overlap(dust,pRock*.137,w);
        float seams=smoothstep(.091,.364,grain.r*.43+.561*rock.g+.137*iron.b);
        vec3 feldspar=rock*(.628+.863*seams)+grain*.339;
        vec3 graniteFace=mix(feldspar*vec3(.876,1.09,1.339),iron*vec3(1.33,1.198,1.315),.33*seams);
        vec3 leaf=overlap(sod,pRock*.351,w);
        float lush=smoothstep(.037,.931,n.y+.647*iron.g+.479*grain.r+.27-down*2.517);
        float cap=1.-smoothstep(.064,.212,down+.051-.37*iron.g);
        vec3 fur=leaf*vec3(.26,.511,.136)+vec3(.013,.051,.01);
        float green=max(cap,lush*(1.-smoothstep(.1,.637,down)));
        vec3 facing=mix(graniteFace,fur*1.733,green);
        diffuseColor.rgb*=facing*(.774+.326*seams);
        float tooth=dot(facing,vec3(.24,.63,.13))*.119;
      `).replace('#include <normal_fragment_maps>',relief)
      .replace('#include <opaque_fragment>',`
        outgoingLight+=diffuseColor.rgb*.269+vec3(.027,.02,.032);
        #include <opaque_fragment>`);
  };
  return {lawn,crag,heights};
}
