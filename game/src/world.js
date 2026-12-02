import {MODE,STEP,RULE,ANCHORS,waveConfig} from './config.js';
import {seeded} from './random.js';
import {clamp,normalize,bladeDistance,overlaps} from './geometry.js';
export class World {
 constructor(seed=7331){this.seed=seed;this.reset();this.mode=MODE.TITLE;}
 reset(){this.random=seeded(this.seed);this.mode=MODE.PLAYING;this.score=0;this.finalScore=0;this.lives=3;this.wave=1;this.chain=0;this.multiplier=1;this.sinceScore=0;this.nextLife=10000;this.time=0;this.reason='';this.invulnerable=0;this.nearRing=0;this.flash=0;this.extraLife=0;this.events=[];this.player={x:160,y:292,speed:0};this.anchor=undefined;this.trail=[];this.bladePool=Array.from({length:4},()=>({angle:0,cooldown:0}));this.targetPool={x:0,y:0,age:0};this.decoyPool=Array.from({length:3},()=>({x:0,y:0}));this.startWave(1);this.events.push({kind:'restart',x:160,y:292});}
 startWave(wave){this.wave=wave;this.rules=waveConfig(wave);this.nodesCollected=0;this.clearTimer=0;this.waveFlash=.8;this.gap=0;this.blades=this.bladePool.slice(0,this.rules.blades);this.blades.forEach((b,i)=>{b.angle=i*Math.PI/2;b.cooldown=0;});this.spawnTarget();this.decoys=this.decoyPool.slice(0,this.rules.decoys);this.decoys.forEach((d,i)=>{const a=ANCHORS[(this.anchor+i+3)%8];d.x=a[0];d.y=a[1];});}
 spawnTarget(){this.anchor=this.anchor===undefined?Math.floor(this.random()*8):(this.anchor+(this.random()<.5?1:7))%8;const a=ANCHORS[this.anchor];this.target=Object.assign(this.targetPool,{x:a[0]+Math.round((this.random()-.5)*12),y:a[1]+Math.round((this.random()-.5)*8),age:0});}
 event(kind,x=this.player.x,y=this.player.y){this.events.push({kind,x,y});}
 addScore(points){this.score+=Math.round(points);this.sinceScore=0;while(this.score>=this.nextLife){this.lives=Math.min(RULE.maxLives,this.lives+1);this.nextLife+=RULE.lifeThreshold;this.extraLife=.8;this.event('life');}}
 scoreEvent(base,increase){this.addScore(base*this.multiplier);this.chain++;this.multiplier=Math.min(4,this.multiplier+increase);}
 action(action){if(action==='restart'){this.reset();return;}if(this.mode===MODE.TITLE||this.mode===MODE.GAMEOVER){if(action==='start')this.reset();}else if(this.mode===MODE.PAUSED){if(action==='pause'||action==='start')this.mode=MODE.PLAYING;}else if(action==='pause')this.mode=MODE.PAUSED;}
 step(dt=STEP,input={}){this.events=[];if(this.mode===MODE.PAUSED||this.mode===MODE.GAMEOVER)return;
 if(this.mode===MODE.TITLE){this.time+=dt;for(const b of this.blades)b.angle+=this.rules.speed*dt;return;}
 this.time+=dt;for(const k of ['invulnerable','nearRing','flash','extraLife','waveFlash'])this[k]=Math.max(0,this[k]-dt);
 this.sinceScore+=dt;if(this.sinceScore>=RULE.chainTimeout){this.chain=0;this.multiplier=1;}
 const p=this.player;let dx=input.x||0,dy=input.y||0,speed=RULE.keyboardSpeed;
 if(!dx&&!dy&&input.pointer){dx=input.pointer.x-p.x;dy=input.pointer.y-p.y;speed=Math.min(RULE.pointerSpeed,Math.hypot(dx,dy)/dt);}
 const v=normalize(dx,dy),oldX=p.x,oldY=p.y;p.x=clamp(p.x+v.x*speed*dt,38,922);p.y=clamp(p.y+v.y*speed*dt,82,502);p.speed=Math.hypot(p.x-oldX,p.y-oldY)/dt;
 this.trail.push({x:p.x,y:p.y});if(this.trail.length>24)this.trail.shift();
 const rotation=this.rules.speed*(this.wave%2?1:-1)*dt;
 for(const b of this.blades){b.angle+=rotation;b.cooldown=Math.max(0,b.cooldown-dt);const d=bladeDistance(p.x,p.y,b.angle);
 if(d<RULE.hitDistance&&this.invulnerable<=0){this.lives--;this.reason='BLADE CONTACT';this.chain=0;this.multiplier=1;this.flash=RULE.hitDuration;this.invulnerable=RULE.invulnerability;this.event('hit');if(this.lives===0){this.mode=MODE.GAMEOVER;this.finalScore=this.score;return;}}
 else if(d>=RULE.hitDistance&&d<RULE.nearDistance&&p.speed>=100&&b.cooldown<=0){b.cooldown=RULE.nearCooldown;this.reason='NEAR MISS';this.nearRing=RULE.nearDuration;this.scoreEvent(RULE.nearPoints,.5);this.event('near');}}
 for(let i=this.decoys.length-1;i>=0;i--)if(overlaps(p,this.decoys[i],26)){this.decoys.splice(i,1);this.reason='DECOY';this.chain=0;this.multiplier=1;this.event('decoy');}
 if(this.clearTimer>0){this.clearTimer-=dt;if(this.clearTimer<=0){this.addScore(RULE.wavePoints*this.wave);this.startWave(this.wave+1);}return;}
 if(this.target){this.target.age+=dt;if(overlaps(p,this.target,26)){this.scoreEvent(RULE.targetPoints,.25);this.nodesCollected++;this.event('collect',this.target.x,this.target.y);this.target=null;this.gap=this.rules.gap;if(this.nodesCollected===this.rules.nodes){this.clearTimer=RULE.waveBanner;this.reason='WAVE CLEAR';this.event('wave');}}
 else if(this.target.age>=this.rules.lifetime){this.target=null;this.gap=this.rules.gap;this.chain=0;this.multiplier=1;this.reason='TARGET LOST';this.event('lost');}}
 else {this.gap-=dt;if(this.gap<=0)this.spawnTarget();}}
 text(){return {coordinates:'960x540; origin top left; +x right; +y down',mode:this.mode,score:this.score,displayedScore:String(this.score).padStart(6,'0'),finalScore:this.finalScore,lives:this.lives,wave:this.wave,nodesCollected:this.nodesCollected,nodesRequired:this.rules.nodes,chain:this.chain,multiplier:this.multiplier,player:{...this.player},activeBlades:this.blades.length,blades:this.blades.map(b=>({angle:b.angle})),target:this.target?{...this.target}:null,decoys:this.decoys,reason:this.reason,nearRing:this.nearRing,invulnerable:this.invulnerable};}
}
