import {WIDTH,HEIGHT,STEP,MODE} from './config.js';
import {World} from './world.js';
import {createInput} from './input.js';
import {Particles} from './particles.js';
import {Audio} from './audio.js';
import {render} from './render.js';
import {stageShotInto} from './shots.js';
const canvas=document.querySelector('#game'),status=document.querySelector('#status');
const params=new URLSearchParams(location.search),seed=Number(params.get('seed'))||7331;
const world=new World(seed),particles=new Particles(),audio=new Audio();
let accumulator=0,last=performance.now(),shotMode=params.get('shot'),shotFrames=0;
function applyAction(action){if(action==='fullscreen'){if(!document.fullscreenElement)canvas.requestFullscreen?.().catch(()=>{});else document.exitFullscreen?.();return;}if(action==='restart'){world.action(action);particles.reset();audio.play('restart');return;}const before=world.mode;world.action(action);if(before!==world.mode&&world.mode===MODE.PLAYING&&before!==MODE.PAUSED){audio.play('restart');}}
const input=createInput(canvas,applyAction,()=>audio.unlock());
function tick(dt){if(world.mode===MODE.PLAYING){world.step(dt,input.sample());for(const e of world.events){particles.spawn(e);audio.play(e.kind);}}else if(world.mode===MODE.TITLE){world.step(dt,{});}particles.step(dt);}
function draw(){render(canvas,world,particles);status.textContent=`${world.mode}. Score ${world.score}. Lives ${world.lives}. Wave ${world.wave}. ${world.reason}`;}
if(shotMode){stageShotInto(shotMode,world);for(const e of world.events)particles.spawn(e);draw();}
function frame(now){const elapsed=Math.min(.25,(now-last)/1000);last=now;if(!shotMode){accumulator+=elapsed;let steps=0;while(accumulator>=STEP&&steps<5){tick(STEP);accumulator-=STEP;steps++;}if(steps===5)accumulator=0;}draw();if(shotMode&&shotFrames<2){shotFrames++;if(shotFrames===2)window.__shotReady=true;}requestAnimationFrame(frame);}
requestAnimationFrame(frame);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&world.mode===MODE.PLAYING)world.action('pause');last=performance.now();accumulator=0;});
window.render_game_to_text=()=>JSON.stringify(world.text());
window.advanceTime=ms=>{if(!shotMode){const n=Math.max(1,Math.round(ms/1000/STEP));for(let i=0;i<n;i++)tick(STEP);}draw();return window.render_game_to_text();};
