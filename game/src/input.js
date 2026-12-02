import {clamp} from './geometry.js';
export function createInput(canvas,onAction,onGesture){const held=new Set();let pointer=null,down=false;
 const move=e=>{const r=canvas.getBoundingClientRect();pointer={x:clamp((e.clientX-r.left)*960/r.width,38,922),y:clamp((e.clientY-r.top)*540/r.height,82,502)};};
 window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();onGesture();held.add(e.code);if(e.repeat)return;const action=e.code==='KeyR'?'restart':['KeyP','Escape'].includes(e.code)?'pause':['Space','Enter'].includes(e.code)?'start':e.code==='KeyF'?'fullscreen':null;if(action)onAction(action);});
 window.addEventListener('keyup',e=>held.delete(e.code));canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;move(e);down=true;canvas.setPointerCapture(e.pointerId);onGesture();onAction('start');});canvas.addEventListener('pointermove',move);window.addEventListener('pointerup',()=>down=false);canvas.addEventListener('pointercancel',()=>down=false);
 const reset=()=>{held.clear();down=false;};window.addEventListener('blur',reset);
 return {sample:()=>({x:Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA')),y:Number(held.has('ArrowDown')||held.has('KeyS'))-Number(held.has('ArrowUp')||held.has('KeyW')),pointer:down?pointer:null}),reset};}
