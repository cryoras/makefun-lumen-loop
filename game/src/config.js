export const WIDTH=960, HEIGHT=540, STEP=1/60;
export const ARENA={x:24,y:68,w:912,h:448}, CENTER={x:480,y:292};
export const COLOR={ink:'#07151C',basin:'#0D2730',teal:'#163D42',cyan:'#59F0D0',gold:'#F4C95D',coral:'#FF5A5F',orange:'#FF8A3D',ivory:'#F7F4EA',fog:'#9EB7B8'};
export const MODE={TITLE:'TITLE',PLAYING:'PLAYING',PAUSED:'PAUSED',GAMEOVER:'GAMEOVER'};
export const RULE={playerRadius:12,keyboardSpeed:300,pointerSpeed:360,bladeInner:52,bladeOuter:236,bladeWidth:14,hitDistance:20,nearDistance:48,invulnerability:.9,nearCooldown:.6,nearDuration:.18,hitDuration:.12,chainTimeout:2.4,waveBanner:.6,lifeThreshold:10000,maxLives:5,targetPoints:100,nearPoints:35,wavePoints:500};
const TABLE=[[6,1,.85,5.5,.6],[6,1,1,5.2,.55],[6,2,1.15,4.9,.5],[7,2,1.3,4.6,.45],[7,2,1.45,4.3,.4],[7,3,1.6,4,.35],[8,3,1.8,3.8,.32],[8,3,2,3.6,.30],[8,4,2.2,3.4,.28],[8,4,2.4,3.2,.26]];
export function waveConfig(wave){const a=TABLE[Math.min(wave,10)-1];return {nodes:a[0],blades:a[1],speed:wave>10?Math.min(3,2.4+.08*(wave-10)):a[2],lifetime:a[3],gap:a[4],decoys:wave<11?0:Math.min(3,1+Math.floor((wave-11)/10))};}
export const ANCHORS=[[160,112],[370,100],[650,100],[800,112],[800,472],[650,484],[370,484],[160,472]];
