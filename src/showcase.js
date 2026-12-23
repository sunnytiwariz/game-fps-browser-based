// This page shares the game's renderer, gear data and character rig.
const settings={quality:2};
const ui=id=>document.getElementById(id);
const model={preview:true,x:0,y:0,z:0,yaw:Math.PI,pitch:0,duck:0,flash:0,load:0,
 total:guns[0].reload,slot:0,inv:[{id:0}],team:1,index:0};
let angle=0,scaleFactor=1,poseName='stretch',drag=null,poseStart=0,tickId=0,lastFrame=0;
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
 // Preview materials are solid, so we don't need to bake the map textures.
 for(const ctx of [atlas,sunMap]){
  ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,1024)
 }
 if(!gl){sunRGBA=atlasRGBA=atlas.getImageData(0,0,1024,1024).data}
 actor=new Batch();hand=new Batch();stationary=new Batch();
 if(gl){setupGL();gl.clearColor(228/255,219/255,214/255,1)}
 stationary.freeze()
}
function drawFrame(time){
 if(screen3d.hidden)return;
 tickId=requestAnimationFrame(drawFrame);
 if(time-lastFrame<(gl?16:33))return;
 lastFrame=time;
 const t=(time-poseStart)/1000;
 G.clock=t;
 const run=poseName==='run',stretch=poseName==='stretch';
 model.yaw=Math.PI+angle;
 model.duck=poseName==='duck'?1:0;
 model.load=poseName==='reload'?max(0,model.total-t%(model.total+.5)):0;
 const height=(stretch?2.16:2.05)*max(1,.94*H/W)/scaleFactor;
 const center=(stretch?.98:.91)-model.duck*.24+min(1,scaleFactor-1)*.49;
 beginView({x:0,y:center,z:-4.9,yaw:0,pitch:0},2*Math.atan(height/9.8));
 if(!gl)new Uint32Array(pixels.data.buffer).fill(0xffd6dbe4);
 const rim=a=>[.54*cos(a),0,.32*sin(a)];
 for(let i=0;i<36;i++)actor.tri([0,0,0],rim(i*TAU/36),rim((i+1)*TAU/36),0xcbbfb8);
 const pose={gait:run?1:0,stride:t*11,cant:0};
 const draw=model.team?drawKite:drawSlate;
 draw(actor,model,pose,4.9,stretch||poseName==='idle'?poseName:'match');
 endView()
}
function selectView(live){
 for(const id of ['art','artInfo'])ui(id).hidden=live;
 for(const id of ['scene','tools','controls'])ui(id).hidden=!live;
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
 angle=0;scaleFactor=1
}
function syncURL(){
 const op=model.team?'kite':'slate';
 try{history.replaceState(null,'','?op='+op+(screen3d.hidden?'':'#model'))}catch{}
}
ui('slate').onclick=()=>{selectOperator(false);syncURL()};
ui('kite').onclick=()=>{selectOperator(true);syncURL()};
ui('artTab').onclick=()=>{selectView(false);syncURL()};
ui('modelTab').onclick=()=>{selectView(true);syncURL()};
ui('poses').onclick=e=>{
 const next=e.target.dataset.pose;if(!next)return;
 poseName=next;poseStart=performance.now();
 for(const b of ui('poses').children)b.setAttribute('aria-pressed',String(b===e.target))
};
function magnify(d){scaleFactor=clamp(scaleFactor+d,1,2.4)}
ui('plus').onclick=()=>magnify(.25);
ui('minus').onclick=()=>magnify(-.25);
ui('reset').onclick=()=>{angle=0;scaleFactor=1};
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
 if(e.key==='Escape'){ui('back').click();return}
 if(screen3d.hidden)return;
 if(e.key==='ArrowRight')angle-=.15;
 if(e.key==='ArrowLeft')angle+=.15;
 if(e.key==='+'||e.key==='=')magnify(.25);
 if(e.key==='-')magnify(-.25);
 if(e.key==='0')ui('reset').click()
});
new ResizeObserver(fitBoard).observe(ui('board'));
selectOperator(new URLSearchParams(location.search).get('op')==='kite');
selectView(location.hash==='#model');
