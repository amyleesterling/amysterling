// A 16-bar phrase in Nacre Hall. Metres from the middle of the arch,
// then continuous angles in radians. Unwrapped headings let Ondine
// complete a full turn and come back the other way without a snap.
// Time     x    base  depth   yaw    pitch  bank
const steps=[
 [ 0,     1.64, 1.12, -41.7, -.09,  -.14,   .08],
 [ 2,      .48, 1.87, -32.2, -.29,   .08,   .09],
 [ 4,    -1.35,  .77, -26.1, -.31,   .16,  -.15],
 [ 5.67, -1.37,  .41, -23.9,  .77,   .04,  -.07],
 [ 7.55,   .87, 1.04, -23.1, 1.31,  -.23,   .13],
 [ 8.94,  1.53, 1.63, -24.4, 2.97,   .01,   .25],
 [10.69,   .22, 1.12, -26.7, 4.42,   .21,   .12],
 [12.22, -1.36,  .64, -25.9, 5.33,  -.04,  -.15],
 [14.09,  -.49, 1.15, -23.6, 6.84,  -.18,  -.24],
 [15.92,  1.24, 1.83, -23.9, 7.42,  -.48,   .08],
 [17.48,  1.44, 2.26, -24.8, 6.42,  -.02,   .31],
 [19.51,  -.45, 1.18, -24.5, 5.04,   .26,   .19],
 [20.83, -1.51,  .69, -25.4, 3.79,   .04,   .06],
 [22.33,  -.73,  .96, -26.7, 2.24,  -.18,  -.26],
 [24.11,  1.12, 1.89, -25.6,  .97,  -.32,  -.18],
 [25.76,  1.25, 1.05, -23.4, -.36,   .23,   .11],
 [27.42,  -.68,  .57, -23.5,-1.32,   .01,   .04],
 [28.87,  -.97,  .76, -24.5,-1.26,  -.15,  -.17],
 [30.13,  -.54,  .36, -23.7, -.71,   .15,  -.01],
 [32,     -.67,  .48, -23.3, -.99,  -.03,   .04]
];
export const duration=32;
const {max,min,cos,sin,PI}=Math;
function ease(x,a,b){
 const t=max(0,min(1,(x-a)/(b-a)));
 return t*t*(3-2*t);
}
function phrase(t,a,b,c,d){
 return ease(t,a,b)*(1-ease(t,c,d));
}
const slope=(i,j)=>(steps[i+1][j]-steps[i][j])/(steps[i+1][0]-steps[i][0]);
const rates=steps.map((row,i)=>row.map((v,j)=>{
 if(i===0||i===steps.length-1)return i===0&&j===3?slope(0,3):0;
 const a=slope(i-1,j),b=slope(i,j);
 return a*b>0?2*a*b/(a+b):0;
}));
function position(t){
 let i=0;
 while(i<steps.length-2&&steps[i+1][0]<t)i++;
 const a=steps[i],b=steps[i+1],h=b[0]-a[0],v=(t-a[0])/h;
 const u=v*v*(3-2*v),s=v*(1-v)*h;
 return a.map((x,j)=>x+(b[j]-x)*u+((1-v)*rates[i][j]-v*rates[i+1][j])*s);
}

export function pearlPose(time){
 // Hold the ending long enough to take a photo. Only the tail, eyes
 // and floating locks continue to move after the last chord.
 const t=min(duration,max(0,time));
 const [,dx,y,z,yaw,pitch,bank]=position(t);
 const dip=phrase(t,4.35,5.33,5.74,6.7)+phrase(t,28.93,30.02,30.41,31.64);
 const rise=phrase(t,6.34,7.61,8.04,9.6)+phrase(t,13.66,15.87,16.59,18.29)
           +phrase(t,21.62,23.88,24.21,25.24);
 const close=phrase(t,8.13,9.07,9.79,11.3)+phrase(t,18.83,20.37,21.71,23.08);
 const turn=phrase(t,6.8,8.88,10.46,12.3)-phrase(t,16.,17.96,22.85,25.32);
 const hold=ease(t,29.66,31.58);
 const call=phrase(t,1.5,3,4,5)+phrase(t,11.25,12.33,13,14.25)+phrase(t,18.05,19.35,19.77,20.5)
            +phrase(t,25.1,26.74,28.34,29.35);
 const perBar=t*PI,phase=PI*.66667*time+.39*sin(perBar*.5);
 let blink=0;
 for(const start of [3.37,9.97,13.41,17.8,21.22,25.52,28.36]){
   blink=max(blink,phrase(t,start,start+.086,start+.112,start+.237));
 }
 if(time>=duration)blink=phrase((time-duration)%4.66,2.51,2.588,2.632,2.75);
 const glance=.173*call-.164*rise+.065*sin(.5*PI*time);
 const motion={
   phase,tilt:.109*dip-.102*rise-.047*call+.023*sin(phase),nod:.077*dip-.046*rise-.037,
   yaw:glance-.085*turn+.15*hold,roll:.088*sin(phase-.3)-.109*turn,
   turn:.44*turn,run:.38+.23*close-.16*dip,reach:.84*rise,tuck:.56*close,
   lift:.93*rise,bow:dip,eyes:max(blink,dip)
 };
 // Keep the centre of the whole silhouette between the pillars. The
 // leg pivots are farther forward than the centre of the long flukes.
 return {x:12+.89*dx+.356*sin(yaw),y:y+.034*sin(time*1.91),z,yaw,pitch,bank,motion};
}
