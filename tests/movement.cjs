// Exercise the production controller directly at several simulation step sizes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['render','port','match'].map(file=>fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8')).join('\n');
const settings={side:0,size:1,mode:1,limit:3,difficulty:1};
const document={createElement:()=>({getContext:()=>null}),getElementById:()=>({getContext:()=>null})};
function check(){
 const near=(value,expected,margin=1e-6)=>assert(Math.abs(value-expected)<margin,value+' vs '+expected);
 const speed=()=>Math.hypot(P.vx,P.vz),run=guns[0].move;
 function start(input={}){
  solids.length=0;G.jx=G.jy=0;
  for(const k in keys)delete keys[k];
  resetGame();Object.assign(keys,input)
 }
 for(const hz of [90,120,144,237]){
  function advance(t){
   while(t>1e-10){const dt=min(t,1/hz);player(dt);t-=dt}
  }
  start({KeyD:true});
  advance(.04);assert(speed()>0&&speed()<run);
  advance(.26);near(speed(),run);assert(P.strafe>.9);
  const distance=P.x;
  keys.KeyD=false;advance(.045);
  assert(P.moving);advance(.08);
  const coast=P.x-distance;
  assert(!P.moving&&coast>.1&&coast<.2);
  start({KeyD:true});advance(.3);
  keys.KeyD=false;keys.KeyA=true;advance(.045);
  assert(!P.moving&&P.x-distance<coast);
  advance(.15);near(P.vx,-run);
  start({KeyW:true,KeyD:true});advance(.3);
  near(speed(),run);near(P.x,P.z);near(Math.hypot(P.x,P.z),distance);
  near(sway,distance*2.36);
  keys.ShiftRight=true;advance(.15);near(speed(),run*.53);
  keys.ShiftRight=false;keys.ControlRight=true;
  advance(.04);assert(P.duck>0&&P.duck<1);
  advance(.5);near(speed(),run*.42);near(eyep(P),1.05);
  keys.ControlRight=false;advance(.5);near(eyep(P),1.58);
  start();G.jx=.3;G.jy=-.4;advance(.25);
  near(speed(),run*.5);
  start({KeyW:true});advance(.25);keys.Space=true;advance(.04);
  const airborne=sway;
  keys.KeyW=false;keys.Space=true;advance(.31);
  near(P.y,1.153,.01);near(P.vz,run);near(sway,airborne);
  advance(.37);assert(P.grounded&&P.land>0);near(P.y,0);
  advance(.65);near(P.land,0);near(speed(),0);
  // A tap just before landing is consumed once, early airborne taps expire.
  start({Space:true});advance(.65);keys.jumpPressed=true;advance(.1);
  assert(P.vy>0&&!P.grounded);advance(.75);assert(P.grounded);
  start({KeyW:true,KeyD:true});
  solids.push({l:1,r:2,f:-1,b:2,h:4});
  advance(.5);near(P.x,1-playerRadius);assert(P.z>1.4);near(P.vx,0);
  for(let i=0;i<50;i++){
   advance(.01);
   assert(Math.hypot(P.x-clamp(P.x,1,2),P.z-clamp(P.z,-1,2))>=playerRadius-1e-6)
  }
  assert(P.x>1.7&&P.z>2.5,'stuck on corner');
  // Sun Pass has a 65 cm gap between a crate and a fort.
  start({KeyW:true});
  solids.push({l:-2,r:-.325,f:1,b:3,h:4},{l:.325,r:2,f:1,b:3,h:4});
  advance(.5);assert(P.z<1&&Math.hypot(.325-abs(P.x),1-P.z)>=playerRadius);
  keys.KeyW=false;keys.KeyS=true;advance(.25);assert(P.z<.25);
  start({KeyW:true});
  solids.push({l:-1,r:1,f:2,b:3,h:1.07});
  advance(.12);keys.Space=true;advance(.46);
  near(P.y,1.07);assert(P.grounded);
  advance(.17);assert(!P.grounded&&P.ledgeTime>0);
  keys.Space=true;advance(.01);assert(P.vy>0,'late ledge jump');
  start({KeyW:true});solids.push({l:-1,r:1,f:1,b:2,h:3});
  advance(.4);const parked=sway;advance(.6);
  near(sway,parked);near(speed(),0);assert(!P.moving);
 }
 console.log('Passed acceleration, braking, diagonals, stance, jump timing, ledges and corner sliding at four tick rates.');
}
new Function('document','settings','assert','sound',source+'\n('+check.toString()+')()')(document,settings,assert,()=>{});
