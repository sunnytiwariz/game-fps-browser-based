// Test the armory with a small DOM stand-in. No browser dependencies required.
const fs=require("node:fs"), path=require("node:path");
const assert=require('assert/strict');
const source=['match','buy','app'].map(n=>fs.readFileSync(path.join(__dirname,"../src",n+".js"),'utf8')).join('\n');
const elements={},classes=new Map();
function get(id){
 if(!elements[id])elements[id]={id,hidden:false,classList:{toggle(key,t){classes.set(id+key,t)},add(key){classes.set(id+key,true)},remove(key){classes.set(id+key,false)}},dataset:{item:id},setAttribute(key,t){this[key]=t},addEventListener(){},querySelector(sel){return get(this.id+sel)}};
 return elements[id]
}
const doc={querySelector(){return {...get('panel'),querySelectorAll(){return [0,1,2,3,6].map(get)}}},getElementById:get,addEventListener(){},querySelectorAll(){return []}};
function test(){
 resetGame();state='play';
 const summary=()=>[P.cash,P.inv[0]?.id,P.armor,state,dialog];
 press('KeyB');
 assert.deepEqual(summary(),[4000,0,75,'paused','buy']);
 assert.equal($('buyTitle').textContent,'AK-47');
 assert.equal($('buyNow').disabled,true);
 // An SVG gradient ID belongs to a single profile, even when the same
 // weapon appears in three places and the inspection pane gets replaced.
 function verifyArt(id){
  const detail=$('buyArt').innerHTML,inventory=$('loadout').innerHTML;
  assert(detail.includes('data-profile="'+id+'"'));
  const scene=panel.innerHTML+inventory+detail;
  assert(!/undefined|NaN/.test(scene));
  const defs=Array.from(scene.matchAll(/<linearGradient id="([^"]+)"/g),m=>m[1]);
  const paints=new Set(defs);
  assert.equal(paints.size,defs.length);
  for(const [,ref] of scene.matchAll(/url\(#(arm-[^)]+)\)/g))assert(paints.has(ref),'missing paint '+ref);
  assert(paints.has('arm-detailed-'+id+'-steel'));
 }
 verifyArt(0);
 assert(panel.innerHTML.includes('arm-wheel-0-wood'));
 assert($('loadout').innerHTML.includes('arm-sil-0-wood'));
 assert($('loadout').innerHTML.includes('Glock 17'));
 assert($('loadout').innerHTML.includes('Combat Knife'));
 assert.equal($('0')['aria-disabled'],'true');
 assert.equal($('1')['aria-disabled'],'false');
 $('1').onpointerenter({pointerType:'mouse'});
 assert.equal($('buyTitle').textContent,'MP5');verifyArt(1);
 $('1').onclick({pointerType:'mouse'});
 assert.deepEqual(summary(),[2550,1,75,'paused','buy']);
 $('6').onclick({pointerType:'touch'});
 assert.deepEqual(summary(),[2550,1,75,'paused','buy']);
 assert.equal($('buyTitle').textContent,'Full armor');
 $('buyNow').onclick();
 assert.deepEqual(summary(),[1900,1,100,'paused','buy']);
 press('Digit5');
 assert.deepEqual(summary(),[1900,1,100,'paused','buy']);
 press('Digit3');
 assert.deepEqual(summary(),[1900,1,100,'paused','buy']);
 assert.equal($('buyTitle').textContent,'AWP');verifyArt(2);
 assert.equal($('buyNow').disabled,true);
 press('Digit4');
 assert.equal($('buyTitle').textContent,'Remington 870');verifyArt(3);
 assert($('loadout').innerHTML.includes('Remington 870'));
 assert.deepEqual(summary(),[50,3,100,'paused','buy']);
 press('Escape');
 assert.deepEqual(summary(),[50,3,100,'play','']);
 press('KeyB');$('backIn').onclick();
 assert.deepEqual(summary(),[50,3,100,'play','']);
 G.elapsed=21;press('KeyB');assert.deepEqual(summary(),[50,3,100,'play','']);
 G.elapsed=4;P.z=9;press('KeyB');assert.deepEqual(summary(),[50,3,100,'play','']);
 G.elapsed=2;P.z=0;P.inv[0]=null;press('KeyB');assert.equal($('buyTitle').textContent,'AK-47');assert.equal($('buyNow').disabled,true);
 console.log('PASS click, tap, buy, hotkeys, inventory, time limit, spawn restriction, null slot');
}
new Function('document','matchMedia','screen3d','requestAnimationFrame','addEventListener','assert','location',source+'\n('+test.toString()+')()')(doc,()=>({matches:false}),get('screen'),()=>{},()=>{},assert,{hash:""});
