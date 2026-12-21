const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const source = ['render', 'port', 'match'].map(n => fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n');
const document = {
  getElementById: () => ({getContext: () => null}),
  createElement: () => ({getContext: () => ({setTransform(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},fill(){}})})
};
const settings = {size:3, side:0, mode:0, limit:5, difficulty:1};
const sound = () => {}, shop = () => {};
function check() {
 const mesh={rod(){},quad(){},box(){},locate(){},tri(){}};
 for (const map of [0,1]) {
  settings.map=map; solids.length=0; G.grid=null; createPort(mesh);
  for (let size of [1,3,5]) for(let side of [0,1]) for(let mode of [0,1]){
   Object.assign(settings,{side,mode,size}); resetGame();
   assert.equal(G.units.length,2*size);
   for(let a of G.units){
    assert(!blocked(a.x,a.z),'spawn inside wall');
    for(let site of sites) assert(path(a,site).length>0,'unreachable site');
   }
   fire(P);assert.equal(P.inv[0].rounds,29); reload(P);
   for(let i=0;i<220;i++)simulate(.01);
   assert.equal(P.inv[0].rounds,30);assert.equal(P.inv[0].reserve,89);
   assert(G.units.some(a=>!a.self&&a.walk>0));
   purchase(1);assert.equal(P.inv[0].id,1);assert.equal(P.cash,2550);
   const a=G.bomb.carrier,d=G.units.find(u=>!u.team);
   Object.assign(a,{x:sites[0].x,z:sites[0].z});
   for(let i=0;i<230;i++)interact(a,true,.01);
   assert.equal(G.bomb.planted,!mode);
   if(!mode){
    Object.assign(d,{x:a.x,z:a.z});
    for(let i=0;i<321;i++)interact(d,true,.01);
    assert.equal(G.reason,'Device defused');assert.equal(G.score[0],1);
   }
  }
 }
 console.log('Passed 24 combinations across both maps.');
}
new Function('document','settings','assert','sound','shop',source+'\n('+check.toString()+')()')(document,settings,assert,sound,shop);
