// Exercise both rigs and first-person models without a graphics driver.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const source = ['render','match','rig','kite','slate','viewarms','models'].map(n =>
 fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n');
const doc={
 getElementById:()=>({getContext:()=>null}),
 createElement:()=>({getContext:()=>({})})
};
function check(){
 for(const size of [1,3,5])for(const side of [0,1]){
  Object.assign(settings,{size,side});resetGame();
  assert.equal(G.units.filter(isKite).length,size);
  assert.equal(G.units.filter(isSlate).length,size);
  for(const t of [0,1]){
   const team=G.units.filter(u=>u.team===t);
   assert.equal(isKite(team[0]),t===1);
   assert.equal(isSlate(team[0]),t===0);
   const mates=team.slice(1);
   assert.equal(mates.filter(isKite).length,(size-1)/2);
   assert.equal(mates.filter(isSlate).length,(size-1)/2);
   for(let i=0;i<mates.length;i+=2){
    assert.notEqual(isKite(mates[i]),isKite(mates[i+1]));
   }
  }
 }
 actor=new Batch();hand=new Batch();
 const verify=batch=>{
  assert(batch.used>0&&batch.used%24===0);
  assert(batch.data.subarray(0,batch.used).every(Number.isFinite),'invalid vertex')
 };
 let cases=0;
 for(const u of G.units){
  watch=u;
  const draw=isKite(u)?drawKite:drawSlate;
  for(const mode of ['stretch','idle','match']){
   for(const preview of [true,false])for(let id=0;id<6;id++)for(const duck of [0,.5,1]){
    u.preview=preview;u.duck=duck;u.inv[0]=ammo(id);
    u.slot=0;u.load=id>=4?0:1;u.total=2;u.flash=duck*.04;u.yaw=duck*2;
    G.clock+=.05;actor.used=hand.used=0;actor.trans=hand.trans=null;
    draw(actor,u,{gait:.85,stride:G.clock*8,cant:.5},preview?5:16,mode);
    verify(actor);assert.equal(actor.trans,null);
    drawHands();verify(hand);cases++
   }
  }
 }
 console.log('Passed '+cases+' operator and first-person rig checks.')
}
new Function('document','assert','settings','sound',source+'\n('+check.toString()+')()')(doc,assert,{side:0,quality:1,size:3},()=>{});
