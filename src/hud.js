let fps=0;
function drawHud(){
 let c=hud;c.clearRect(0,0,W,H);
 let unit=min(W/1230,H/695);if(W<H)unit=W/845;
 c.save();c.scale(unit,unit);let w=W/unit,h=H/unit,x=w/2,y=h/2,u=watch,b=G.bomb;
 const yellow='#ffca40',white='#fffcef',ink='#0a121ed1';
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function text(s,x,y,sz=19,col=white,align='center',family='Barlow',limit=Infinity){
  c.font=sz+'px '+family+',sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.shadowColor='#000c';c.shadowBlur=3;if(limit===Infinity)c.fillText(s,x,y);else c.fillText(s,x,y,limit);c.shadowBlur=0
 }
 function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 if(zoom){
  const radius=min(h,w)*.46;
  c.save();
  c.translate(x,y);
  c.fillStyle='#070b10';c.beginPath();c.rect(-x,-y,w,h);c.arc(0,0,radius,0,TAU);c.fill('evenodd');
  const lens=c.createRadialGradient(0,0,radius*.68,0,0,radius);
  lens.addColorStop(0,'#03132500');lens.addColorStop(.81,'#0b1b333d');lens.addColorStop(1,'#00040bde');
  dot(0,0,radius,lens);
  const rim=(r,col,l)=>{c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=l;c.strokeStyle=col;c.stroke()};
  rim(radius+3,'#354051',2);rim(radius+6,'#151c27',3);
  const wire='#081018e8';
  for(let i=0;i<4;i++){
   c.rotate(Math.PI*.5);
   rect(-.62,3,1.24,radius-3,wire);
   if(i!==1)rect(-2.4,radius*.57,4.8,radius*.43,wire);
   for(let j=1;j<=5;j++){
    const tick=j%2?2.5:5;
    rect(-tick,radius*.085*j,2*tick,1.3,wire)
   }
  }
  dot(0,0,2.15,'#231410');dot(0,0,1.35,'#ff643a');c.restore()
 }
 if(hurt>0){
  let v=c.createRadialGradient(x,y,h*.24,x,y,h*.82);v.addColorStop(0,'#f4201000');v.addColorStop(1,'rgba(223,32,8,'+hurt*2.4+')');rect(0,0,w,h,v);
  c.save();c.translate(x,y);c.rotate(G.dir-P.yaw);c.strokeStyle='#ff472c';c.lineWidth=5;c.beginPath();c.arc(0,0,72,-1.97,-1.17);c.stroke();c.restore()
 }
 // Overhead tactical map
 let mx=109,my=113,k=3.89;rect(19,18,180,190,ink);
 function mp(x,z){return [mx+x*k*(P.team?-1:1),my+(16-z)*k*(P.team?-1:1)]}
 for(let q of solids){let [a,d]=mp(q.x,q.z);rect(a-q.w*k/2,d-q.d*k/2,q.w*k,q.d*k,'#687784')}
 if(!settings.mode)for(let s of sites){let [a,d]=mp(s.x,s.z);rect(a-10,d-10,20,20,'#bf82212e');text(s.name,a,d,18,yellow)}
 for(let v of G.units)if(v.alive){
  let ally=v.team===P.team;
  if(!ally&&!G.units.some(t=>t.team===P.team&&t.alive&&dis(t,v)<30&&abs(clampAngle(Math.atan2(v.x-t.x,v.z-t.z)-t.yaw))<1.14&&clearSight(t,v)))continue;
  let [a,d]=mp(v.x,v.z);
  if(v===u){
   c.save();c.translate(a,d);c.rotate(u.yaw+(P.team?Math.PI:0));c.fillStyle=yellow;c.beginPath();c.moveTo(0,-8);c.lineTo(6,6);c.lineTo(0,4);c.lineTo(-6,6);c.fill();c.restore()
  }else{
   dot(a,d,3.8,ally?'#75d9ff':'#ff6046');
   if(ally){let p=project(v.x,2.12,v.z);if(p&&clearSight(u,v))text('▼ '+v.name,p[0]/unit,p[1]/unit,15,'#90e5ff')}
  }
 }
 if(!settings.mode&&!b.carrier&&(b.planted||P.team)){let [a,d]=mp(b.x,b.z);dot(a,d,6,'#fa5139');dot(a,d,2,white)}
 text('$'+P.cash,21,231,25,yellow,'left');if(canBuy())text('[B]  BUY',191,231,16,white,'right','DM');
 if(settings.fps&&fps)text(fps+' FPS',21,257,13,'#e0ecdd','left','DM');
 // Round score, clock and players alive
 let t=Math.ceil(max(0,b.planted?b.timer:G.time));
 rect(x-110,17,220,52,ink);text(Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),x,42,31,t<15||b.planted?'#ff6750':white);
 for(let i=0;i<2;i++){
  let d=i?1:-1;rect(x+d*83-26,17,52,52,colors[i]+'33');text(G.score[i],x+d*83,42,32,colors[i]);
  let alive=G.units.filter(v=>v.team===i&&v.alive).length;
  for(let n=0;n<settings.size;n++)rect(x+d*(124+n*13)-4,35,8,16,n<alive?colors[i]:'#101b29aa')
 }
 let obj=settings.mode?'ELIMINATE THE ENEMY':b.planted?(P.team?'GUARD ':'DEFUSE ')+b.site.name:b.carrier===P?'PLANT AT A OR B':P.team?(!b.carrier?'RECOVER DEVICE':'ESCORT CARRIER'):'DEFEND A AND B';
 text(obj,x,90,17,b.planted?'#ffae70':white,'center','DM');
 let yy=28;for(let f of G.feed){
  let label=f.from.name+'   '+f.gun+(f.head?'  ✦':'')+'   '+f.to.name;
  c.font='16px DM';let width=c.measureText(label).width+24;
  rect(w-19-width,yy-5,width,32,ink);text(label,w-31,yy+11,16,f.from===P?yellow:colors[f.from.team],'right','DM');yy+=38
 }
 if(!zoom&&u.alive){
  let gap=5+u.recoil*2+(u.moving?3:0);
  for(let i=0;i<4;i++){
   c.save();c.translate(x,y);c.rotate(i*Math.PI*.5);
   rect(-1.7,gap-.7,3.4,8.4,'#000a');rect(-.91,gap,1.82,7,settings.cross);
   if(hit>0){c.rotate(.7854);rect(-1,10,2,8,hit>.15?'#ff6741':white)}
   c.restore()
  }
  dot(x,y,1.2,settings.cross)
 }
 let gun=u.inv[u.slot],stats=guns[gun.id];
 if(u.alive){
  rect(19,h-82,230,62,ink);
  rect(39,h-54,22,6,yellow);rect(47,h-62,6,22,yellow);text(u.hp,74,h-53,36,u.hp<30?'#ff694d':white,'left');
  rect(140,h-69,1,37,'#ffffff40');c.fillStyle='#ace1fc';c.beginPath();c.moveTo(161,h-60);c.lineTo(179,h-60);c.lineTo(178,h-48);c.lineTo(170,h-41);c.lineTo(162,h-48);c.fill();
  text(u.armor,190,h-53,31,white,'left');rect(19,h-23,2.3*u.hp,3,yellow);
  const extra=stats.name.length>8?58:0;
  rect(w-245-extra,h-82,226+extra,62,ink);
  text(stats.name.toUpperCase(),w-225-extra,h-52,25,yellow,'left','Barlow',(gun.id===5?170:88)+extra);
  if(gun.id!==5){text(gun.rounds,w-96,h-53,37,gun.rounds<=4?'#ff6955':white,'right');text('/ '+gun.reserve,w-35,h-51,16,'#ced7dd','right','DM')}
  if(u.load>0||u.progress>0){
   text(u.load>0?'RELOADING':u.team?'PLANTING':'DEFUSING',x,y+59,17);rect(x-70,y+76,140,4,ink);rect(x-70,y+76,140*(u.progress||1-u.load/u.total),4,yellow)
  }else if(G.prompt&&u===P)text(G.prompt,x,y+70,24,yellow);
  else if(!gun.rounds)text(gun.reserve?'[R] RELOAD':'EMPTY  ·  SWITCH WEAPON',x,y+62,18,yellow)
 }
 let line=goalTime>0?goalText:!P.alive?(watch===P?'ELIMINATED':'WATCHING  '+u.name.toUpperCase()+'   ·   CLICK TO CYCLE'):G.elapsed<5?teams[P.team].toUpperCase()+'    /    ROUND '+G.round+'    /    [B] BUY    [P] PAUSE':'';
 if(line&&!G.end){let z=h-110;rect(x-231,z-16,462,34,ink);text(line,x,z,15,yellow,'center','DM')}
 if(G.end){rect(x-242,y-71,484,131,ink);text(teams[G.winner].toUpperCase()+' WIN',x,y-26,50,colors[G.winner]);text(G.reason,x,y+24,20)}
 if(keys.Tab){
  let height=178+G.units.length*33;rect(x-270,y-height/2,540,height,'#0a121af5');let yy=y-height/2+32;
  text(maps[settings.map].toUpperCase()+'    /    FIRST TO '+settings.limit,x-240,yy,21,yellow,'left');text('K     D',x+221,yy,17,white,'right','DM');
  for(let i=0;i<2;i++){yy+=42;text(teams[i].toUpperCase()+'  '+G.score[i],x-240,yy,23,colors[i],'left');
   for(let v of G.units.filter(a=>a.team===i)){yy+=33;text(v.name+(v.alive?'':'   ×'),x-230,yy,18,v===P?yellow:white,'left','DM');text(v.kills,x+155,yy,18);text(v.deaths,x+216,yy,18)}
  }
 }
 c.restore()
}
