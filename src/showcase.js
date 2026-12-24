// This page shares the game's renderer, gear data and character rig.
const settings={quality:2};
const ui=id=>document.getElementById(id);
const model={preview:true,x:0,y:0,z:0,yaw:Math.PI,pitch:0,duck:0,flash:0,load:0,
 total:guns[0].reload,slot:0,inv:[{id:0}],team:1,index:0};
let angle=0,scaleFactor=1,targetScale=1,poseName='ready',drag=null,poseStart=0,tickId=0,lastFrame=0;
function fitBoard(){
 if(screen3d.hidden)return;
 const {width,height}=ui('board').getBoundingClientRect();
 const density=min(gl?max(1.5,devicePixelRatio):1,(gl?2200:900)/max(width,height));
 W=screen3d.width=max(1,Math.round(width*density));
 H=screen3d.height=max(1,Math.round(height*density));
 cachedView=null;
 if(gl)gl.viewport(0,0,W,H);
 else{pixels=soft.createImageData(W,H);depth=new Float32Array(W*H)}
}
function initBoard(){
 // The studio uses solid colors plus the same wood and steel as the match.
 for(const ctx of [atlas,sunMap]){
  ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,1024)
 }
 const light=sunMap.getImageData(0,0,1024,1024);
 weaponFinishes(light.data);sunMap.putImageData(light,0,0);
 if(!gl){sunRGBA=light.data;atlasRGBA=atlas.getImageData(0,0,1024,1024).data}
 actor=new Batch();hand=new Batch();stationary=new Batch();
 if(gl){setupGL();gl.clearColor(228/255,219/255,214/255,1)}
 stationary.freeze()
}
function drawFrame(time){
 if(screen3d.hidden)return;
 tickId=requestAnimationFrame(drawFrame);
 if(time-lastFrame<(gl?16:33))return;
 const dt=clamp((time-lastFrame)*.001,0,.075);
 lastFrame=time;
 const t=(time-poseStart)/1000;
 G.clock=time/1000;
 const run=poseName==='run',stretch=poseName==='stretch';
 model.yaw=Math.PI+angle;
 const crouch=poseName==='duck'?1:0;
 model.duck=lerp(model.duck,crouch,1-Math.exp(-16*dt));
 model.load=poseName==='reload'?max(0,model.total-t%(model.total+.5)):0;
 scaleFactor=lerp(scaleFactor,targetScale,1-Math.exp(-16*dt));
 const height=(stretch?2.29:2.19)*max(1,.94*H/W)/scaleFactor;
 const portrait=clamp((1-1/scaleFactor)/.75,0,1);
 const center=lerp(stretch?.95:.89,stretch?1.59:1.569,portrait)-model.duck*lerp(.24,.49,portrait);
 beginView({x:0,y:center,z:-4.9,yaw:0,pitch:0},2*Math.atan(height/9.8));
 if(!gl)new Uint32Array(pixels.data.buffer).fill(0xffd6dbe4);
 // A shallow segmented turntable gives the boots a visible ground plane.
 const rim=(a,r,h=0)=>[r*cos(a),h,r*sin(a)];
 for(let i=0;i<56;i++){
  let a=i*TAU/56,b=(i+1)*TAU/56;
  actor.tri([0,0,0],rim(a,.69),rim(b,.69),0x90969a);
  actor.quad(rim(a,.69),rim(b,.69),rim(b,.727),rim(a,.727),i%7?0x434e58:0xe9a646);
  actor.quad(rim(a,.727),rim(b,.727),rim(b,.748,-.021),rim(a,.748,-.021),0x606c73);
  actor.quad(rim(a,.748,-.021),rim(b,.748,-.021),rim(b,.748,-.055),rim(a,.748,-.055),0x27303b)
 }
 for(let s of [-1,1]){
  const leg=footCycle(s,model.phase||0,model.gait||0,model.duck,1,0);
  const x=stretch&&model.team?(s<0?-.32:.085):poseName==='idle'||stretch?s*.152:leg.lateral;
  const z=stretch||poseName==='idle'?.03:leg.z+.052;
  actor.locate(0,0,0,model.yaw);
  const point=a=>[x+.115*cos(a),.002,z+.211*sin(a)];
  for(let j=0;j<16;j++)actor.tri([x,.002,z],point(j*TAU/16),point((j+1)*TAU/16),leg.lift<.06?0x53595e:0x74797e)
 }
 actor.trans=null;
 model.gait=lerp(model.gait||0,run?1:0,1-Math.exp(-14*dt));
 model.phase=(model.phase||0)+dt*10.6*model.gait;
 const pose={gait:model.gait,stride:model.phase,cant:0,moveX:0,moveZ:1};
 const draw=model.team?drawKite:drawSlate;
 draw(actor,model,pose,4.9,stretch||poseName==='idle'?poseName:'match');
 endView()
}
function selectView(live){
 for(const id of ['art','artInfo'])ui(id).hidden=live;
 for(const id of ['scene','tools','controls','loadout'])ui(id).hidden=!live;
 ui('artTab').setAttribute('aria-pressed',String(!live));
 ui('modelTab').setAttribute('aria-pressed',String(live));
 cancelAnimationFrame(tickId);
 if(!live)return;
 if(!actor)initBoard();
 fitBoard();poseStart=performance.now();tickId=requestAnimationFrame(drawFrame)
}
function selectOperator(kite){
 const label=kite?'Kite':'Slate',id=label.toLowerCase();
 model.team=kite?1:0;
 document.title=label+' • Breachline';
 document.body.classList.toggle('slate',!kite);
 ui('slate').setAttribute('aria-pressed',String(!kite));
 ui('kite').setAttribute('aria-pressed',String(kite));
 ui('name').textContent=label;
 ui('team').textContent=teams[model.team];
 ui('action').textContent='Play as '+label;
 ui('deploy').href='index.html#'+id;
 ui('original').hidden=kite;
 ui('angles').src=kite?'assets/kite.webp':'assets/slate-color.webp';
 ui('angles').alt=kite?'Kite stretching, in profile and from behind':'Slate in his signature pose, in profile and from behind';
 ui('fullArt').href=kite?'art/kite-turnaround.png':'art/slate-color.png';
 ui('poses').firstElementChild.textContent=kite?'Stretch':'Pistol';
 angle=targetScale>2.5?.27:.47
}
function syncURL(){
 const op=model.team?'kite':'slate';
 try{history.replaceState(null,'','?op='+op+'&weapon='+model.inv[0].id+(screen3d.hidden?'':'#model'))}catch{}
}
ui('slate').onclick=()=>{selectOperator(false);syncURL()};
ui('kite').onclick=()=>{selectOperator(true);syncURL()};
ui('artTab').onclick=()=>{selectView(false);syncURL()};
ui('modelTab').onclick=()=>{selectView(true);syncURL()};
function setPose(name){
 poseName=name;poseStart=performance.now();
 for(const b of ui('poses').children||[])b.setAttribute('aria-pressed',String(b.dataset.pose===name))
}
ui('poses').onclick=e=>{
 const next=e.target.dataset.pose;
 if(next&&!e.target.disabled)setPose(next)
};
const loadout=ui('loadout');
loadout.innerHTML=guns.map((g,id)=>'<option value="'+id+'">'+g.name+'</option>').join('');
function setLoadout(id,changed){
 if(!Number.isInteger(id)||!guns[id])id=0;
 loadout.value=String(id);model.inv[0].id=id;
 model.total=guns[id].reload;model.load=0;
 ui('reloadPose').disabled=!model.total;
 if(changed){
  if(poseName==='stretch'||poseName==='idle'||(!model.total&&poseName==='reload'))setPose('ready');
  else poseStart=performance.now();
  if(targetScale>2.5)targetScale=1.45;
  syncURL()
 }
}
loadout.onchange=()=>setLoadout(Number(loadout.value),true);
function magnify(d){targetScale=clamp(targetScale+d,1,4)}
screen3d.ondblclick=()=>{targetScale=targetScale>2.5?1:4};
ui('plus').onclick=()=>magnify(.25);
ui('minus').onclick=()=>magnify(-.25);
ui('reset').onclick=()=>{angle=0;targetScale=1};
screen3d.onpointerdown=e=>{
 if(!e.isPrimary)return;
 drag={start:e.clientX,from:angle};screen3d.setPointerCapture(e.pointerId)
};
screen3d.onpointermove=e=>{
 if(drag&&e.isPrimary)angle=drag.from-(e.clientX-drag.start)*TAU/screen3d.clientWidth
};
screen3d.onlostpointercapture=()=>drag=null;
screen3d.onwheel=e=>{e.preventDefault();magnify(-Math.sign(e.deltaY)*.15)};
addEventListener('keydown',e=>{
 if(e.target===loadout)return;
 if(e.key==='Escape'){ui('back').click();return}
 if(screen3d.hidden)return;
 if(e.key==='ArrowRight')angle-=.15;
 if(e.key==='ArrowLeft')angle+=.15;
 if(e.key==='+'||e.key==='=')magnify(.25);
 if(e.key==='-')magnify(-.25);
 if(e.key==='0')ui('reset').click()
});
new ResizeObserver(fitBoard).observe(ui('board'));
const options=new URLSearchParams(location.search);
setLoadout(Number(options.get('weapon')),false);
if(options.get('view')==='portrait'){
 scaleFactor=targetScale=4;
 poseName='idle';
 for(const b of ui('poses').children||[])b.setAttribute('aria-pressed',String(b.dataset.pose==='idle'))
}
selectOperator(options.get('op')==='kite');
selectView(location.hash==='#model');
