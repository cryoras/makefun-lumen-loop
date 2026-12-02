import {COLOR as C} from './config.js';
export const scoreText=w=>String(w.score).padStart(6,'0');
export function label(c,text,x,y,size=18,color=C.ivory,align='left',heavy=false){c.fillStyle=color;c.textAlign=align;c.font=`${heavy?'900':'600'} ${size}px ${heavy?'Arial Black,':''}Trebuchet MS,system-ui,sans-serif`;c.fillText(text,x,y);}
export function diamond(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();c.fill();}
export function drawHUD(c,w){c.fillStyle=C.ink;c.fillRect(0,0,960,58);label(c,scoreText(w),480,33,30,C.ivory,'center',true);label(c,'LIVES',28,25);for(let i=0;i<5;i++)diamond(c,36+i*22,34,8,i<w.lives?C.cyan:C.teal);label(c,`NODES ${String(w.nodesCollected).padStart(2,'0')}/${String(w.rules.nodes).padStart(2,'0')}`,28,51,14,C.gold);label(c,`WAVE ${String(w.wave).padStart(2,'0')}`,932,25,18,w.waveFlash>0?C.coral:C.ivory,'right');const multi=`MULTI x${w.multiplier.toFixed(2)}`;label(c,multi,932,51,14,C.ivory,'right');const width=c.measureText(multi).width;label(c,`CHAIN ${w.chain}  `,932-width,51,14,w.chain?C.orange:C.fog,'right');}
export function drawPanel(c,w){if(w.mode==='PLAYING')return;const over=w.mode==='GAMEOVER',title=w.mode==='TITLE',width=title?600:430,height=title?220:220,x=480-width/2,y=292-height/2;
 c.globalAlpha=over?.80:.94;c.fillStyle=C.basin;c.fillRect(x,y,width,height);c.globalAlpha=1;c.strokeStyle=over?C.coral:C.cyan;c.lineWidth=2;c.strokeRect(x,y,width,height);
 label(c,title?'LUMEN LOOP':over?'LOOP BROKEN':'PAUSED',480,y+61,42,C.ivory,'center',true);
 if(title){label(c,'TOUCH GOLD, THREAD THE GAPS',480,y+101,18,C.gold,'center');label(c,'ARROWS/WASD MOVE, HOLD MOUSE TO STEER',480,y+143,16,C.fog,'center');label(c,'SPACE OR CLICK TO START',480,y+184,18,C.cyan,'center');}
 else if(over){label(c,`FINAL SCORE ${scoreText(w)}`,480,y+105,22,C.gold,'center');label(c,w.reason,480,y+144,18,C.coral,'center');label(c,'R TO RESTART',480,y+185,18,C.ivory,'center');}
 else label(c,'P OR CLICK TO RESUME',480,y+140,18,C.cyan,'center');}
