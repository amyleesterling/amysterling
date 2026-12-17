import * as T from 'three';
import {castleName} from './castle-route.js?v=falls48';
import {V,sites,floor,clear,routes,trees,obstructed} from './waterfall-plan.js?v=falls48';
import {cherryBark,blossomTrees} from './sakura.js?v=rooted57';
import {stonework,masonry} from './waterfall-stone.js?v=falls48';
import {exterior} from './waterfall-exterior.js?v=falls48';
import {hallOfWishes} from './waterfall-hall.js?v=rooted57';
import {trim} from './waterfall-gallery.js?v=falls48';
import {wishes} from './waterfall-wishes.js?v=queen60';
import {playLines} from './play-lines.js?v=queen60';
import {waterMusic} from './waterfall-song.js?v=queen60';
import {bellTower} from './waterfall-bells.js?v=queen60';
import {library} from './waterfall-library.js?v=queen60';
import {gardens} from './waterfall-gardens.js?v=rooted57';

export async function prepareWaterfall(textures){
  const [maps,bark]=await Promise.all([stonework(textures),cherryBark(textures)]);
  return (root,{grass,sky,low,sound})=>{
    const atelier=masonry(maps,low);
    const outside=exterior(root,atelier);
    const clock=trim(root,atelier);
    const glass=hallOfWishes(root,atelier);
    const tower=bellTower(root,atelier,sound);
    const score=waterMusic(root,atelier,sound);
    const shelf=library(root,atelier,sound);
    const gifts=wishes(root,atelier,glass);
    const garden=gardens(root,atelier,grass);
    const cherry=blossomTrees(root,bark,trees.map(([x,z,r],j)=>[x,floor(x,z),z,r/.46,1.26*j]),low,true,floor);
    sky.mapping=T.EquirectangularReflectionMapping;
    const environment=sky;
    function tick(t,eye,view,night){
      garden.tick(t,eye,view,night);glass.tick(t,night);clock.tick(t,night);
      const {x,z}=eye;
      // The side rooms have three open sight lines through the cross
      // galleries and the two stairs. Keep the instrument visible through
      // the arch but let the notes end as we walk away.
      const cross=z< -20&&z> -36;
      const underRoof=cross&&eye.y<11;
      outside.spires.visible=!underRoof;
      outside.crossing.visible=z> -44&&(!underRoof||Math.abs(x)<11.6);
      clock.face.visible=z< -41;
      tower.deck.visible=z< -13||Math.abs(x)>19.76;
      tower.bell.visible=tower.deck.visible;
      tower.light.visible=tower.deck.visible;
      shelf.room.visible=cross||x< -2||z> -19&&Math.abs(x)>10;
      score.room.visible=cross||x>2||z> -19&&Math.abs(x)>10;
      shelf.tick(t);tower.tick(t);
      score.tick(t,x>9.32&&z< -18.35&&z> -38.94);gifts.tick(t);
      cherry(t,eye,view,null,134);
    }
    function perform(id,t){
      if(id==='ballad')return gifts.wish(t);
      if(id==='summit')return tower.pull(t);
      if(id==='watermusic')return score.demo(t);
      if(id==='library')return shelf.turn(t);
      if(id==='fallsview'){
        garden.rainbow(t);
        return {text:playLines['balcony-light'],at:V(-13.2,1,9),hz:392,notes:[1,1.125,1.333,1.5,1.667,2,2.25,2.66]};
      }
      if(id==='castle')return {goTo:'rosewalk'};
      if(id==='rosewalk')return {goTo:'ballad'};
    }
    function where(x,z){
      if(z< -45&&Math.abs(x)<7.51)return sites[6];
      if(z< -38&&Math.abs(x)>11)return;
      if(z< -19){
        if(x< -10.01)return sites[4];
        if(x>10.01)return sites[5];
        return sites[3];
      }
      if(x< -14&&z>1)return sites[7];
      if(z>7.1)return sites[1];
      if(Math.abs(x)<8.86)return sites[2];
    }
    return {name:castleName,castle:true,where,environment,tick,perform,note:score.note,touch:(ray,t)=>tower.touch(ray,t)||shelf.touch(ray,t)||score.touch(ray,t)||gifts.touch(ray,t),
      sites,floor,clear,obstructed,routes,trees,bounds:[-35,-64,35,82],colors:['#183652','#238aaa','#ffe2a9']};
  };
}
