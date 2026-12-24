const $=id=>document.getElementById(id),panel=document.querySelector('.panel'),menu=$('menu'),modal=$('modal');
const maps=["Port Azul","Sun Pass"];
const settings={map:1,side:0,mode:0,size:3,difficulty:1,limit:5,sens:1,volume:55,mute:false,quality:1,fps:true,cross:'#7aff8a'};
try{Object.assign(settings,JSON.parse(localStorage.breachline1||'{}'))}catch{}
const isTouch=matchMedia('(pointer:coarse)').matches;
let state='menu',dialog='',ac,noise,ready=false,prev=0,meter=0,frames=0,captured=false,look=0;
const svg=p=>'<svg viewBox="0 0 24 24"><path d="'+p+'"/></svg>';
$('full').innerHTML=svg("M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5");
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').title="Use F11 for full screen"}};
function save(){
 if(shotBus)shotBus.gain.value=settings.mute?0:settings.volume/100;
 $('audio').innerHTML=svg('M3 9v6h4l5 4V5L7 9z '+(settings.mute?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14'));
 $('mapname').textContent=maps[settings.map];
 $('summary').textContent=(settings.mode?'Elimination':'Defusal')+'  /  '+settings.size+'v'+settings.size;
 try{localStorage.breachline1=JSON.stringify(settings)}catch{}
}
// Decode once during the user gesture that starts play. The bank is embedded
// so local file:// launches never have to fetch audio across origins.
const recorded=[],voices=new Set(),pending=[];
let shotBus;
function loadShots(){
 if(shotBus||typeof shotSamples==='undefined'||!ac.decodeAudioData)return;
 shotBus=ac.createGain();
 shotBus.gain.value=settings.mute?0:settings.volume/100;
 if(ac.createDynamicsCompressor){
  const comp=ac.createDynamicsCompressor();
  comp.threshold.value=-7;comp.ratio.value=7;comp.knee.value=6;
  comp.attack.value=.002;comp.release.value=.13;
  shotBus.connect(comp);comp.connect(ac.destination)
 }else shotBus.connect(ac.destination);
 const clips=typeof sniperClose==='string'?shotSamples.concat(sniperClose):shotSamples;
 clips.forEach((encoded,id)=>{
  try{
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
   const result=ac.decodeAudioData(bytes.buffer,buffer=>{
    const wave=buffer.getChannelData(0);
    // Different decoders leave different amounts of MP3 encoder delay.
    let start=0;while(start<wave.length&&Math.abs(wave[start])<.022)start++;
    recorded[id]={buffer,skip:Math.max(0,start/buffer.sampleRate-.002)};
    const first=pending[id];pending[id]=null;
    if(first&&ac.currentTime-first.at<.12&&!settings.mute)playClip(id,first.volume,first.pan)
   },()=>{pending[id]=null});
   result?.catch(()=>{})
  }catch{}
 })
}
function playClip(id,volume,pan,delay=0,rate=1,offset=0,duration){
 const take=recorded[id];
 if(!take){
  if(shotBus&&!delay)pending[id]={at:ac.currentTime,volume,pan};
  return
 }
 // Bound graph size during a full 5v5 firefight.
 if(voices.size>=24){
  const oldest=voices.values().next().value;
  voices.delete(oldest);oldest.stop()
 }
 const src=ac.createBufferSource(),gain=ac.createGain();
 src.buffer=take.buffer;src.playbackRate.value=rate;
 gain.gain.value=volume;src.connect(gain);
 if(pan&&ac.createStereoPanner){
  const stereo=ac.createStereoPanner();stereo.pan.value=pan;
  gain.connect(stereo);stereo.connect(shotBus)
 }else gain.connect(shotBus);
 src.onended=()=>voices.delete(src);voices.add(src);
 const at=ac.currentTime+delay;
 if(duration){
  gain.gain.setValueAtTime(volume,at+duration*.76);
  gain.gain.linearRampToValueAtTime(0,at+duration);
  src.start(at,take.skip+offset,duration*rate)
 }else src.start(at,take.skip+offset)
}
save();
function audioInit(){
 try{
  if(!ac){ac=new AudioContext();noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  if(ac.state==='suspended')ac.resume();
  loadShots()
 }catch{}
}
function sound(type,vol=1,id=0,pan=0,firstPerson=false){
 if(!ac||settings.mute||settings.volume===0)return;
 if(type==='fire'){
  const rate=.983+Math.random()*.034;
  if(id===2&&firstPerson){
   // The camera hears the direct sound. Leave the positional mix for other players.
   playClip(recorded[6]?6:2,vol,0,0,rate);
   // Separate lift, forward travel and latch accents follow the view animation.
   playClip(5,vol*.31,.17,.26,.84,0,.178);
   playClip(5,vol*.30,.21,.57,.91,.167,.122);
   playClip(5,vol*.24,.16,.70,1.19,.178,.093);
   return
  }
  playClip(id,vol,pan,0,rate);
  if(id===3)playClip(5,vol*.36,pan,.138,.96);
  if(id===2)playClip(5,vol*.22,pan,.235,.77);
  return
 }
 if(recorded[5]&&type==='equip'){
  playClip(5,vol*.24,0,0,1.14,0,.15);playClip(5,vol*.25,0,.17,.97,.17);return
 }
 if(recorded[5]&&type==='dry'){playClip(5,vol*.24,0,0,1.42,.17,.052);return}
 let now=ac.currentTime;
 function play(freq,to,len,gain,delay=0,n=false){
  let t=now+delay,g=ac.createGain(),osc=n?ac.createBufferSource():ac.createOscillator();
  if(n){osc.buffer=noise;let filter=ac.createBiquadFilter();filter.type="lowpass";filter.frequency.value=freq;filter.frequency.exponentialRampToValueAtTime(to,t+len);osc.connect(filter);filter.connect(g)}
  else{osc.type='triangle';osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(to,t+len);osc.connect(g)}
  g.connect(ac.destination);g.gain.setValueAtTime(gain*settings.volume/100*vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);osc.start(t);osc.stop(t+len)
 }
 if(type==='boom'){
  const f=3.1;
  play(6500,115,.37*f,1.15,0,true);play(205/f,41,.22*f,.81);play(1700,170,.58*f,.23,.055,true);play(8400,900,.08,.14,.08,true)
 }else if(type==='step')play(600,75,.16,.56,0,true);
 else if(type==='hit'||type==='kill'){play(1260,380,.08,.19);if(type==='kill')play(690,1400,.22,.19,.06)}
 else if(type==='hurt')play(220,55,.26,.41,0,true);
 else if(type==='win'||type==='lose'||type==='start'){(type==='lose'?[370,294,196]:[392,523,784]).forEach((f,i)=>play(f,f,.27,.2,.12*i))}
 else if(type==='equip'){play(2200,430,.14,.39,0,true);play(5300,820,.15,.43,.14,true)}
 else if(type==='knife')play(1600,140,.24,.35,0,true);
 else if(type==='beep'||type==='plant')play(1060,1060,.16,.22);
 else play(880,570,.055,.12)
}
$('audio').onclick=()=>{settings.mute=!settings.mute;save();audioInit();sound('tick')};
function stopInput(){
 for(let k in keys)keys[k]=false;
 if(P)P.jumpBuffer=0;
 down=false;zoom=false;G.jx=G.jy=0;captured=false;look=0;
 if(document.pointerLockElement)document.exitPointerLock();$('touch').hidden=true
}
function show(name,title,html,back=true){
 dialog=name;modal.hidden=false;
 panel.innerHTML=(back?'<button class="close" id="back" aria-label="Back">×</button>':'')+'<h2 id="panelName">'+title+'</h2>'+html;
 if(back)$('back').onclick=closeDialog;
 panel.scrollTop=0;
}
function hide(){modal.classList.remove('buying');modal.hidden=true;dialog='';panel.innerHTML=''}
function closeDialog(){if(dialog==='buy'||dialog==='pause')resume();else if(state==='paused')pause();else if(dialog!=='end')hide()}
function closeMatch(){hide();state='menu';stopInput();menu.hidden=false}
function select(label,id,items){
 return '<label class="row">'+label+'<select data-set="'+id+'">'+items.map(([val,s])=>'<option value="'+val+'" '+(settings[id]===val?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'
}
function slider(label,id,lo,hi,step){
 return '<label class="row">'+label+'<input data-set="'+id+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+settings[id]+'"><output>'+settings[id]+'</output></label>'
}
function wire(){
 for(let e of panel.querySelectorAll('[data-set]'))e.oninput=()=>{
  let id=e.dataset.set;settings[id]=id==='fps'?e.value==='true':id==='cross'?e.value:Number(e.value);
  if(e.nextElementSibling)e.nextElementSibling.textContent=e.value;
  if(id==='volume')settings.mute=false;
  if(id==='quality'&&ready){resizeView();renderMatch()}
  save()
 }
}
$('setup').onclick=()=>{
 show('setup','Match setup',select('Map','map',[[1,'Sun Pass'],[0,'Port Azul']])+select('Mode','mode',[[0,'Defusal'],[1,'Elimination']])+select('Your side','side',[[0,'Defenders'],[1,'Attackers']])+select('Team size','size',[[1,'1 vs 1'],[3,'3 vs 3'],[5,'5 vs 5']])+select('Bots','difficulty',[[0,'Easy'],[1,'Normal'],[2,'Hard']])+select('Win target','limit',[[3,'3 rounds'],[5,'5 rounds'],[9,'9 rounds']])+'<button class="primary" id="launch">Play vs bots</button>');
 wire();$('launch').onclick=start
};
function options(){
 show('options','Settings',slider('Sensitivity','sens',.2,3,.1)+slider('Sound volume','volume',0,100,1)+select('Graphics','quality',[[0,'Low'],[1,'Balanced'],[2,'High']])+select('Crosshair','cross',[['#7aff8a','Green'],['#ffffff','White'],['#ffcc22','Gold'],['#56eaff','Cyan']])+select('Show FPS','fps',[[true,'On'],[false,'Off']])+'<button class="primary" id="done">Done</button>');
 wire();$('done').onclick=closeDialog
}
function controls(){
 let table=[['Move','W A S D'],['Look / Fire','Mouse / Left click'],['Sniper scope','Right click'],['Walk / Crouch','Shift / C or Ctrl'],['Jump / Reload','Space / R'],['Primary / Pistol / Knife','1 / 2 / 3'],['Switch back','Q'],['Buy at spawn','B'],['Plant or defuse','Hold E'],['Scoreboard / Pause','Tab / P or Esc']];
 show('controls','Controls',table.map(([a,b])=>'<div class="row key">'+a+'<span>'+b+'</span></div>').join('')+'<p>Defend both sites or plant at A or B. If the device is planted, defenders must disarm it before the timer expires.</p><p>'+(isTouch?'Use the left stick to move. Swipe the right side to look. Hold USE at the target.':'If your browser blocks mouse capture, drag to look or use the arrow keys. F also fires.')+'</p>')
}
$('controls').onclick=controls;$('options').onclick=options;
function pause(){
 if(state==='menu'||state==='end')return;
 state='paused';stopInput();
 show('pause','Paused','<div class="micro">'+maps[settings.map]+' · '+teams[P.team]+' · Round '+G.round+'</div><button id="resume" class="primary">Resume</button><button id="keys" class="alt">Controls</button><button id="tweak" class="alt">Settings</button><button id="leave" class="alt">Main menu</button>');
 $('resume').onclick=resume;$('keys').onclick=controls;$('tweak').onclick=options;$('leave').onclick=closeMatch
}
function resume(){
 hide();state='play';meter=prev=performance.now();fps=frames=0;$('touch').hidden=!isTouch;audioInit();
 if(!isTouch){try{screen3d.requestPointerLock()?.catch(()=>{})}catch{}}
}
// The WebGL map is drawn first. Never leave it onscreen alone if a later draw fails.
function reportMatchError(error){
 console.error('Match stopped',error);
 state='menu';stopInput();menu.hidden=false;
 show('error','Match interrupted','<p id="issue"></p><button class="primary" id="retry">Reload game</button><button class="alt" id="compat">Use compatibility mode</button>',false);
 $('issue').textContent='The game could not draw the match. '+error.message;
 const restart=software=>{
  const url=new URL(location.href);
  url.searchParams.set('v',Date.now());
  if(software)url.searchParams.set('renderer','cpu');
  location.replace(url.href)
 };
 $('retry').onclick=()=>restart(false);
 $('compat').onclick=()=>restart(true)
}
function start(){
 try{
  if(!ready||ready!==settings.map+1){initializeRenderer();ready=settings.map+1}
  resetGame();renderMatch();menu.hidden=true;resume()
 }catch(error){reportMatchError(error)}
}
const legacyMenu=!$('operator');
if(legacyMenu){
 // A cached pre-operator index loads models.js without either character script.
 $('play').disabled=true;
 $('play').textContent='Updating game…';
 const url=new URL(location.href);
 if(!url.searchParams.has('refresh')){
  url.searchParams.set('refresh',Date.now());
  location.replace(url.href)
 }else{
  $('play').disabled=false;$('play').textContent='Reload game';
  $('play').onclick=()=>location.reload()
 }
}else{
 $('operator').onclick=()=>location.href='operators.html?op='+(settings.side?'kite':'slate')+'#model'
}
if(!legacyMenu&&(location.hash==='#kite'||location.hash==='#slate')){
 settings.side=location.hash==='#kite'?1:0;
 $('setup').click();
 const showLead=()=>$('panelName').textContent='Play as '+(settings.side?'Kite':'Slate');
 showLead();
 panel.querySelector('[data-set="side"]').addEventListener('input',showLead);
 $('launch').textContent='Start match'
}
function shop(){
 if(!canBuy()){note('Buy at spawn during the first 20 seconds');return}
 if(dialog==='buy')armory.refresh();
 else{state='paused';stopInput();armory.open()}
}
function endMatch(){
 state='end';stopInput();show('end',G.winner===P.team?'Victory':'Defeat','<div class="micro">'+maps[settings.map]+'   /   '+G.score[P.team]+' – '+G.score[1-P.team]+'</div><p>'+P.kills+' eliminations   ·   '+P.deaths+' deaths</p><button class="primary" id="again">Play again</button><button id="leave" class="alt">Main menu</button>',false);
 $('again').onclick=start;$('leave').onclick=closeMatch
}
function scope(){if(P.alive&&P.inv[P.slot].id===2&&!P.load)zoom=!zoom}
function press(code){
 if(code==='Escape'||code==='KeyP'){
  if(dialog)closeDialog();else if(state==='play')pause();return
 }
 if(dialog==='buy'){if(code==='KeyB')resume();else if(/^Digit[1-5]$/.test(code))armory.shortcut(+code[5]-1);return}
 if(state!=='play')return;
 keys[code]=true;
 if(code==='KeyB')shop();if(!P.alive)return;
 // A quick tap may be released before the next simulation tick.
 if(code==='Space')keys.jumpPressed=true;
 if(code==='KeyR')reload(P);
 if(code==='Zoom')scope();
 if(/^Digit[123]$/.test(code))equip(Number(code[5])-1);
 if(code==='KeyQ')equip(P.inv[lastSlot]?lastSlot:P.slot===1?2:1)
}
addEventListener('keydown',e=>{
 if(state==='play'&&e.code!=='Escape'&&!e.altKey&&!e.metaKey)e.preventDefault();
 if(!e.repeat)press(e.code)
});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{if(state==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()});
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===screen3d)captured=true;
 else if(captured&&state==='play')pause()
});
function turn(dx,dy){
 if(state!=='play'||!P.alive)return;
 let speed=.00235*settings.sens*(zoom?.34:1);
 P.yaw+=dx*speed;P.pitch=clamp(P.pitch-dy*speed,-1.46,1.46)
}
screen3d.oncontextmenu=e=>e.preventDefault();
screen3d.onmousedown=e=>{
 if(state!=='play')return;
 if(!P.alive){let team=G.units.filter(u=>u.team===P.team&&u.alive);if(team.length)watch=team[(team.indexOf(watch)+1)%team.length];return}
 if(e.button===2)scope();if(e.button===0){down=true;fire(P)}
};
addEventListener('mouseup',e=>{if(e.button===0)down=false});
document.addEventListener('mousemove',e=>{if(captured||e.buttons)turn(e.movementX,e.movementY)});
screen3d.addEventListener('wheel',e=>{if(state==='play'&&P.alive){
 let next=P.slot;do next=(next+(e.deltaY>0?1:2))%3;while(!P.inv[next]);equip(next)
}});
let sx=0,sy=0;
screen3d.onpointerdown=e=>{if(e.pointerType!=='touch')return;e.preventDefault();look=e.pointerId;sx=e.clientX;sy=e.clientY};
screen3d.onpointermove=e=>{if(e.pointerId===look){turn((e.clientX-sx)*2.2,(e.clientY-sy)*2.2);sx=e.clientX;sy=e.clientY}};
screen3d.onpointerup=screen3d.onpointercancel=e=>{if(e.pointerId===look)look=0};
for(let el of document.querySelectorAll('#touch button')){
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);press(el.dataset.k)};
 el.onpointerup=el.onpointercancel=()=>keys[el.dataset.k]=false
}
const stick=$('stick');
stick.onpointerdown=e=>{e.preventDefault();stick.setPointerCapture(e.pointerId);stick.onpointermove(e)};
stick.onpointermove=e=>{
 if(!stick.hasPointerCapture(e.pointerId))return;
 const q=stick.getBoundingClientRect(),x=e.clientX-q.left-q.width/2,y=e.clientY-q.top-q.height/2;
 const length=Math.hypot(x,y),gain=length?clamp((length-4)/35,0,1)/length:0;
 G.jx=x*gain;G.jy=y*gain;
 stick.firstElementChild.style.transform='translate('+G.jx*35+'px,'+G.jy*35+'px)'
};
stick.onpointerup=stick.onpointercancel=()=>{G.jx=G.jy=0;stick.firstElementChild.style.transform=''};
addEventListener('resize',()=>{if(ready){resizeView();renderMatch()}});
function frame(now){
 if(state==='play')try{
  let dt=clamp((now-prev)/1000,0,.125);prev=now;frames++;if(now-meter>=700){fps=Math.round(frames*1000/(now-meter));frames=0;meter=now}
  while(dt>0&&state==='play'){let tick=min(dt,1/90);simulate(tick);dt-=tick}
  renderMatch()
 }catch(error){reportMatchError(error)}
 requestAnimationFrame(frame)
}
if(!legacyMenu){
 requestAnimationFrame(frame);
 $('play').onclick=start
}

