// Drive the real match clock with no bot interference, including uneven frames.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['render','port','match'].map(file=>fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8')).join('\n');
const settings={side:0,size:1,mode:1,limit:3,difficulty:1};
const document={createElement:()=>({getContext:()=>null}),getElementById:()=>({getContext:()=>null})};
function test(){
 bot=()=>{};
 let cases=0;
 for(const dt of [1/90,1/144,.0097])for(let id=0;id<5;id++){
  resetGame();
  P.yaw=Math.PI;
  P.slot=id===4?1:0;
  const w=P.inv[P.slot]=ammo(id),g=guns[id];
  function complete(){
   assert.equal(P.load,g.reload,'reload did not start for '+g.name);
   simulate(dt);const left=P.load;
   reload(P);assert.equal(P.load,left,'repeated R reset the timer');
   for(let i=0;i<Math.ceil(g.reload/dt);i++)simulate(dt);
   assert.equal(P.load,0,'timer must return to idle');
  }
  for(let i=1;i<=3;i++){
   fire(P);assert.equal(w.rounds,g.mag-1);
   reload(P);complete();
   assert.equal(w.rounds,g.mag);assert.equal(w.reserve,g.mag*3-i);
  }
  w.rounds=0;w.reserve=g.mag+2;
  fire(P);complete();assert.equal(w.rounds,g.mag);assert.equal(w.reserve,2);
  w.rounds=0;fire(P);complete();assert.equal(w.rounds,2);assert.equal(w.reserve,0);
  reload(P);assert.equal(P.load,0);
  w.reserve=4;reload(P);equip(2);simulate(dt);
  assert.equal(P.load,0);assert.equal(w.reserve,4);assert.equal(w.rounds,2);
  cases++
 }
 console.log('Passed '+cases+' repeated reload, empty magazine, partial reserve and interruption cases.');
}
new Function('document','settings','assert','sound',source+'\n('+test.toString()+')()')(document,settings,assert,()=>{});
