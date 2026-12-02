import {STEP,MODE,RULE,CENTER} from './config.js';
import {World} from './world.js';
import {bladeDistance} from './geometry.js';

function steer(world){
 const p=world.player,target=world.target,remaining=target?Math.hypot(target.x-p.x,target.y-p.y):Infinity;if(remaining<26)return {x:0,y:0};if(remaining<90)return {x:target.x-p.x,y:target.y-p.y};const desired=target?Math.atan2(target.y-p.y,target.x-p.x):Math.atan2(292-p.y,480-p.x);
 let best={x:0,y:0,cost:Infinity};
 for(let i=0;i<=32;i++){
  const a=i*Math.PI/16,dx=i===32?0:Math.cos(a),dy=i===32?0:Math.sin(a),horizon=.72;
  let risk=0,minimum=Infinity;
  for(let j=1;j<=18;j++){
   const t=horizon*j/18,px=Math.max(38,Math.min(922,p.x+dx*300*t)),py=Math.max(82,Math.min(502,p.y+dy*300*t));
   for(const blade of world.blades){const angle=blade.angle+world.rules.speed*(world.wave%2?1:-1)*t,d=bladeDistance(px,py,angle);minimum=Math.min(minimum,d);if(d<20)risk+=10000+(20-d)*100;else if(d<55)risk+=(55-d)**2*.18;}
  }
  const px=Math.max(38,Math.min(922,p.x+dx*300*horizon)),py=Math.max(82,Math.min(502,p.y+dy*300*horizon));
  const distance=target?Math.hypot(px-target.x,py-target.y):0;
  const turn=Math.abs(Math.atan2(Math.sin(a-desired),Math.cos(a-desired)));
  const clearance=minimum<75?Math.max(0,75-minimum)*1.5:0;
  const cost=(target?distance*.12:0)+turn*2.5+risk+clearance;
  if(cost<best.cost)best={x:dx,y:dy,cost};
 }
 return best;
}
export function shotAutopilot(world){return steer(world);}
function autopilot(world){return shotAutopilot(world);}
function bladeHunt(world){
 const p=world.player,omega=world.rules.speed*(world.wave%2?1:-1);let best=null,intercept=null;
 for(const blade of world.blades)for(let i=1;i<=30;i++){
  const time=i*.05,angle=blade.angle+omega*time,x=CENTER.x+110*Math.cos(angle),y=CENTER.y+110*Math.sin(angle),distance=Math.hypot(x-p.x,y-p.y),candidate={x,y,time,slack:distance-RULE.keyboardSpeed*time};
  if(!best||candidate.slack<best.slack)best=candidate;
  if(distance<=RULE.keyboardSpeed*time&&(!intercept||time<intercept.time))intercept=candidate;
 }
 const destination=intercept||best;
 return {x:destination.x-p.x,y:destination.y-p.y};
}
function skimSteer(world){
 const p=world.player,target=world.target,remaining=target?Math.hypot(target.x-p.x,target.y-p.y):Infinity;
 if(remaining<26)return {x:0,y:0};
 if(remaining<90)return {x:target.x-p.x,y:target.y-p.y};
 const desired=target?Math.atan2(target.y-p.y,target.x-p.x):Math.atan2(CENTER.y-p.y,CENTER.x-p.x);
 let best={x:0,y:0,cost:Infinity};
 for(let i=0;i<=32;i++){
  const angle=i*Math.PI/16,dx=i===32?0:Math.cos(angle),dy=i===32?0:Math.sin(angle);let risk=0,minimum=Infinity,nearSamples=0;
  for(let j=1;j<=12;j++){
   const time=.6*j/12,px=Math.max(38,Math.min(922,p.x+dx*RULE.keyboardSpeed*time)),py=Math.max(82,Math.min(502,p.y+dy*RULE.keyboardSpeed*time));
   for(const blade of world.blades){
    const bladeAngle=blade.angle+world.rules.speed*(world.wave%2?1:-1)*time,distance=bladeDistance(px,py,bladeAngle);minimum=Math.min(minimum,distance);
    if(distance<RULE.hitDistance)risk+=10000+(RULE.hitDistance-distance)*100;
    else if(distance<55)risk+=(55-distance)**2*.08;
    if(distance>=RULE.hitDistance+2&&distance<RULE.nearDistance)nearSamples++;
   }
  }
  const px=Math.max(38,Math.min(922,p.x+dx*RULE.keyboardSpeed*.6)),py=Math.max(82,Math.min(502,p.y+dy*RULE.keyboardSpeed*.6));
  const distance=target?Math.hypot(px-target.x,py-target.y):0,turn=Math.abs(Math.atan2(Math.sin(angle-desired),Math.cos(angle-desired)));
  const clearance=minimum<75?Math.max(0,75-minimum)*.5:0,cost=(target?distance*.5:0)+turn*2.5+risk+clearance-nearSamples*5;
  if(cost<best.cost)best={x:dx,y:dy,cost};
 }
 return best;
}
function step(world,move){world.step(STEP,move);}
function maxSteps(seconds){return Math.ceil(seconds/STEP);}
export function stageShot(name,seed=7331){
 const world=new World(seed);
 if(name==='start'){
  world.mode=MODE.TITLE;
  for(let i=0;i<maxSteps(4);i++)world.step(STEP,{});
  return world;
 }
 world.reset();
 const limit=name==='wave1'?maxSteps(80):maxSteps(850);
 let wave9HuntStarted=false,wave9HuntDone=false;
 for(let i=0;i<limit;i++){
  if(world.mode==='GAMEOVER')break;
  if(name==='wave1'&&world.mode===MODE.PLAYING&&world.wave===1&&world.nodesCollected===3&&world.lives===3&&world.chain>=2&&world.multiplier>=1.5&&world.target)break;
  if(name==='wave9'&&world.mode===MODE.PLAYING&&world.wave===9&&world.nodesCollected>=3&&world.nodesCollected<=5&&world.blades.length===4&&(world.lives===2||world.lives===3)&&world.multiplier>=2.5&&world.target&&world.nearRing>0)break;
  let move=autopilot(world);
  if(name==='wave9'&&world.wave===9){
   if(!wave9HuntDone){
    if(wave9HuntStarted&&world.lives<=3){wave9HuntDone=true;move=skimSteer(world);}
    else if(wave9HuntStarted)move=bladeHunt(world);
    else if(world.lives===4){wave9HuntStarted=true;move=bladeHunt(world);}
    else if(world.lives<=3){wave9HuntDone=true;move=skimSteer(world);}
   }else move=skimSteer(world);
  }
  step(world,move);
 }
 if(name==='gameover'){
  for(let i=0;i<maxSteps(300)&&world.mode!=='GAMEOVER';i++)step(world,autopilot(world));
  for(let i=0;i<maxSteps(90)&&world.mode!=='GAMEOVER';i++)step(world,{x:0,y:0});
 }
 return world;
}
export function stageShotInto(name,world){const staged=stageShot(name,world.seed);Object.assign(world,staged);}
