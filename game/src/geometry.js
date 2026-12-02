export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function normalize(x,y){const n=Math.hypot(x,y);return n?{x:x/n,y:y/n}:{x:0,y:0};}
export function capsuleDistance(x,y,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(x-ax-t*dx,y-ay-t*dy);}
export function bladeDistance(x,y,angle){const c=Math.cos(angle),s=Math.sin(angle);return capsuleDistance(x,y,480+52*c,292+52*s,480+236*c,292+236*s);}
export const overlaps=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<r;
