// Gatehouse measurements in metres above the marble terrace.
// The gate faces +Z. The doors are hung on the hall side of the reveals.
export const gateHalf=2.8,postX=3.368,postDepth=.61,wallHalf=.585;
export const towerYaw=.168, hingeX=2.778, hingeDepth=.85, doorSpan=2.772;
export const leafHalf=.047, swing=1.558;
export const archSteps=low=>low?52:88;
// A shared cross-section keeps the horizontal mouldings flush where
// they pass from the gatehouse wall into the circular tower.
export const courses=[[.84,2.38],[1.48,2.153],[7.62,2.08],[8.2,2.36],[8.85,2.51],[9.31,2.061]];
export const lampLift=.433,lampSide=4.19,urnSide=3.835;
export const archY=u=>4.68+2.85*Math.sqrt(Math.max(0,1-u*u))-.67*Math.abs(u);
export const archLevel=(u,margin=0)=>archY((hingeX-doorSpan*u)/gateHalf)-.084-margin;
// The edge of each urn is wider than its foot.
export const urns=[[-16.19,1.16],[-12.27,.922],[-9.33,.827]];
export const cherries=[[7.925,-13.038,4.582,.37,1.51],[10.13,-15.538,3.66,.8,1.205]];
export const borders=[[10.642,-12.66,.426,.79],[4.24,-14.09,.455,.897],[7.843,-8.705,2.29,.543]];
// The crown is shifted by less than a quarter of a window bay. Each entire
// light clears the wall, including its gold frame, or is buried inside it.
export const towers=[[-7.61,0,-19,-towerYaw,1],[7.61,0,-19,towerYaw,1],
 [-11.53,-1,-24,0,1.21],[11.53,-1,-24,0,1.21],
 [-9,0,-34,0,.91],[9,0,-34,0,.91],[0,9.98,-28,0,1.32]];
export const lanterns=[[2.13,5.02,.55,1.74],[1.88,10.36,.34,.86]];

// Radius of the gate column at any height. The climbing rose stays outside
// the flutes, even where the stone widens into the foot and the capital.
export const profile=[[.51,0],[.52,.32],[.39,.47],[.247,1.02],[.236,3.74],
 [.49,4.03],[.51,4.22],[.401,4.325],[0,4.325]];
export function radiusAt(y){
  for(let i=1;i<profile.length;i++){
    const [a,h]=profile[i-1],[b,end]=profile[i];
    if(y<=end)return a+(b-a)*(y-h)/(end-h);
  }
  return 0;
}
export function inGateBed(x,z){
  const d=Math.abs(x);
  if(z< -17||z> -7.7)return false;
  for(const [u,v,,,rad] of cherries)if((d-u)**2+(z-v)**2<(rad+.18)**2)return true;
  for(const [u,v,a,b] of borders)if(((d-u)/(a+.2))**2+((z-v)/(b+.2))**2<1)return true;
  return false;
}
