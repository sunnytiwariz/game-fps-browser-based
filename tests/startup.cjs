// Load the actual page in script order. Stub the graphics driver, not the match loop.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const html=read('index.html');
function boot({legacy=false,missing='',search=''}={}){
 const fields={},frames=[],hits=[],errors=[];
 const location={hash:'',search,href:'https://game.example/'+search,
  replace(next){this.redirect=next},reload(){this.reloaded=true}};
 const graphics=new Proxy({},{get:(_,key)=>()=>{if(key==='drawArrays'||key==='fillText')hits.push(key);return true}});
 const element=id=>({id,hidden:false,classList:{remove(){},add(){}},dataset:{},addEventListener(){},querySelectorAll:()=>[],getContext:()=>graphics});
 const document={
  getElementById(id){return legacy&&id==='operator'?null:(fields[id]??=element(id))},
  createElement:()=>element(),querySelector:()=>element(),querySelectorAll:()=>[],addEventListener(){}
 };
 const sandbox=vm.createContext({URL,URLSearchParams,location,document,console:{error:(...args)=>errors.push(args)},
  performance,innerWidth:1592,innerHeight:842,devicePixelRatio:1,matchMedia:()=>({matches:false}),
  addEventListener(){},requestAnimationFrame(fn){frames.push(fn)}});
 const run=code=>vm.runInContext(code,sandbox);
 for(const [,src,inline] of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
  if(!src){if(!legacy)run(inline);continue}
  const file=src.split('?')[0];
  if(file===missing||legacy&&/\/(kite|slate|buy)\.js/.test(file))continue;
  run(read(file));
 }
 return {fields,frames,hits,errors,location,run}
}
const versions=Array.from(html.matchAll(/(?:src|href)="[^"]+\.(?:js|css)([^"]*)"/g),m=>m[1]);
assert(versions.length>8&&versions[0].startsWith('?v=')&&new Set(versions).size===1);
const old=boot({legacy:true});
assert(new URL(old.location.redirect).searchParams.has('refresh'));
assert.equal(old.fields.play.disabled,true);
assert.equal(boot({legacy:true,search:'?refresh=1'}).location.redirect,undefined);
for(const missing of ['src/rig.js','src/kite.js','src/slate.js','src/viewarms.js','src/models.js','src/hud.js','src/app.js']){
 const b=boot({missing});assert.equal(b.fields.play.textContent,'Retry loading');
 b.fields.play.onclick();assert(b.location.reloaded);assert.equal(b.hits.length,0)
}
const b=boot();
b.fields.play.onclick();
assert.equal(b.run('state'),'play');
assert(b.run('hand.used>0')&&b.hits.includes('fillText')&&b.hits.includes('drawArrays'));
b.frames.shift()(b.run('prev+20'));
assert(b.run('G.clock>0'));assert.equal(b.errors.length,0);
b.run('drawHands=()=>{throw Error("test failure")}');
b.frames.shift()(b.run('prev+20'));
assert.equal(b.run('state'),'menu');assert.equal(b.fields.menu.hidden,false);
assert.equal(b.frames.length,1);assert.equal(b.errors.length,1);
b.fields.compat.onclick();assert.equal(new URL(b.location.redirect).searchParams.get('renderer'),'cpu');
console.log('Passed legacy menu, missing script, first frame, HUD, simulation and recovery checks.');
