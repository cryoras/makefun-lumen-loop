import {COLOR as C} from './config.js';
import {drawHUD,drawPanel,diamond,label} from './hud.js';
function polygon(c,x,y,r,n=8,rotation=Math.PI/8){c.beginPath();for(let i=0;i<n;i++){const a=i*Math.PI*2/n+rotation;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));}c.closePath();}
function ring(c,x,y,r,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();}
export function render(canvas,w,particles){const c=canvas.getContext('2d');c.globalAlpha=1;c.fillStyle=C.ink;c.fillRect(0,0,960,540);drawHUD(c,w);c.fillStyle=C.basin;c.fillRect(24,68,912,448);c.save();c.beginPath();c.rect(24,68,912,448);c.clip();
 for(const radius of [52,112,174,236,300,370])ring(c,480,292,radius,C.teal,1);c.strokeStyle=C.teal;c.lineWidth=1;
 for(let i=0;i<64;i++){const a=i*Math.PI/32,r=i%4?230:224;c.beginPath();c.moveTo(480+r*Math.cos(a),292+r*Math.sin(a));c.lineTo(480+236*Math.cos(a),292+236*Math.sin(a));c.stroke();}
 c.beginPath();c.moveTo(24,292);c.lineTo(936,292);c.moveTo(480,68);c.lineTo(480,516);c.stroke();
 for(const b of w.blades){c.save();c.translate(480,292);c.rotate(b.angle);c.strokeStyle=C.coral;c.lineWidth=14;c.lineCap='round';c.beginPath();c.moveTo(52,0);c.lineTo(236,0);c.stroke();c.lineCap='butt';c.fillStyle=C.orange;c.beginPath();c.moveTo(245,0);c.lineTo(229,-8);c.lineTo(229,8);c.fill();c.strokeStyle=C.ivory;c.lineWidth=1.5;c.globalAlpha=.65;for(let i=0;i<3;i++){const x=105+i*38,s=w.wave%2?1:-1;c.beginPath();c.moveTo(x-4,-4*s);c.lineTo(x,1*s);c.lineTo(x+4,-4*s);c.stroke();}c.restore();}
 polygon(c,480,292,26);c.fillStyle=C.basin;c.fill();c.strokeStyle=C.cyan;c.lineWidth=2;c.stroke();polygon(c,480,292,14);c.strokeStyle=C.teal;c.stroke();
 for(const d of w.decoys){polygon(c,d.x,d.y,14);c.strokeStyle=C.coral;c.lineWidth=2;c.globalAlpha=.7;c.stroke();c.globalAlpha=1;}
 if(w.target){const t=w.target;ring(c,t.x,t.y,22+Math.sin(w.time*5)*2,C.gold,1.5);polygon(c,t.x,t.y,14);c.fillStyle=C.gold;c.fill();polygon(c,t.x,t.y,5);c.fillStyle=C.basin;c.fill();}
 for(let i=1;i<w.trail.length;i++){c.globalAlpha=i/w.trail.length*.5;c.strokeStyle=C.cyan;c.lineWidth=2;c.beginPath();c.moveTo(w.trail[i-1].x,w.trail[i-1].y);c.lineTo(w.trail[i].x,w.trail[i].y);c.stroke();}c.globalAlpha=1;
 if(w.invulnerable<=0||Math.floor(w.time*18)%2===0||w.mode==='GAMEOVER'){diamond(c,w.player.x,w.player.y,13,C.cyan);diamond(c,w.player.x,w.player.y,3,C.ivory);}if(w.nearRing>0)ring(c,w.player.x,w.player.y,29+(1-w.nearRing/.18)*10,C.orange,3);
 for(const p of particles.pool)if(p.life>0){c.globalAlpha=p.life/p.max;c.fillStyle=p.color;c.fillRect(p.x-p.size/2,p.y-p.size/2,p.size,p.size);}c.globalAlpha=1;
 if(w.flash>0&&w.mode==='PLAYING'){c.globalAlpha=w.flash/.12*.18;c.fillStyle=C.coral;c.fillRect(24,68,912,448);c.globalAlpha=1;}
 if(w.clearTimer>0)label(c,'WAVE CLEAR',480,440,24,C.cyan,'center');if(w.extraLife>0)label(c,'EXTRA LIFE',480,120,22,C.orange,'center');c.restore();c.strokeStyle=C.teal;c.lineWidth=2;c.strokeRect(24,68,912,448);drawPanel(c,w);}
