// Character art for three individual adult males. Fossils do not tell
// us that the sexes wore different colours. Use bind-space coordinates
// so pigment follows the skin, even across the seams in a texture atlas.
const choice=new URLSearchParams(globalThis.location?.search).get('coat');
export const lagoon=choice==='lagoon';
const markings={
 cobalt:`
   // Broken saddles narrow to bars on the tail. Leave the original
   // gold flecks, face mask, belly and lower legs in their own colours.
   if(p.z<.57&&p.y>.5){
     float back=.69+.21*smoothstep(-.83,.16,p.z)+.015*sin(8.*p.z);
     float band=smoothstep(back-.222,back-.07,p.y)*(1.-smoothstep(.38,.57,p.z));
     float light=dot(c,vec3(.25,.57,.18));
     float h=p.z-.42*abs(p.x)+.022*sin(27.*p.y+3.*p.z)+.016*sin(39.*p.z);
     float ridge=cos(44.*h-7.*min(0.,p.z));
     float edge=abs(ridge-.49+.43*sin(p.y*23.+p.z*9.));
     float halo=1.-smoothstep(.08,.36,edge);
     float saddle=smoothstep(.32,.86,ridge);
     vec3 shadow=c*vec3(.32,.33,.45);
     vec3 foil=plumeA*(.026+1.72*light);
     c=mix(c,mix(mix(c,shadow,saddle),foil,halo*.91),band);
   }
 `,
 dilo:`
   // Keep the two bony red crests distinct from the new display fan.
   if(p.y<.78||p.z<.34){
     float crown=.55+.187*smoothstep(-.42,.23,p.z);
     float mantle=smoothstep(crown-.25,crown-.035,p.y);
     float light=dot(c,vec3(.21,.64,.15));
     float stroke=sin(p.z*65.+p.y*19.+1.6*sin(26.*p.y+16.*p.z));
     vec3 colour=mix(plumeA,plumeB,smoothstep(-.8,.69,stroke));
     c=mix(c,colour*(.026+1.67*light),mantle*.81);
   }
 `,
 micro:`
   // Subtle turaco-like flashes across the primary feathers. The
   // underlying keratin stays dark between the coloured margins.
   float span=abs(p.x);
   if(span>.27&&p.y>.53){
     float light=dot(c,vec3(.21,.64,.15));
     float stripe=sin(span*22.+4.*p.z+2.*p.y);
     float margin=smoothstep(.15,.92,stripe)*smoothstep(.27,.57,span);
     vec3 shine=mix(plumeA,plumeB,smoothstep(.48,1.39,span));
     c=mix(c,shine*(.017+2.12*light),margin*.91);
   }
 `
};
export function pattern(name){
 if(choice==='classic'||!Object.hasOwn(markings,name))return '';
 const pair=lagoon?
   'vec3 plumeA=vec3(.09,.79,.79),plumeB=vec3(.08,.41,.61);':
   'vec3 plumeA=vec3(1.,.47,.074),plumeB=vec3(.91,.112,.014);';
 return `{
   vec3 p=lensPoint, c=diffuseColor.rgb;
   ${pair}
   ${markings[name]}
   diffuseColor.rgb=c;
 }`;
}
