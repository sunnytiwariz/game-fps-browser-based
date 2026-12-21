const guns=[
 {name:"K-30",type:"Rifle",cost:2500,mag:30,damage:34,delay:.103,reload:2.05,spread:.004,move:4.95},
 {name:"Viper",type:"SMG",cost:1450,mag:32,damage:22,delay:.073,reload:1.65,spread:.012,move:5.55},
 {name:"Talon",type:"Sniper",cost:3900,mag:8,damage:110,delay:1.28,reload:2.65,spread:.001,move:4.25},
 {name:"S-12",type:"Shotgun",cost:1850,mag:7,damage:19,delay:.77,reload:2.25,spread:.076,move:5.15},
 {name:"P-9",type:"Pistol",mag:15,damage:29,delay:.194,reload:1.4,spread:.008,move:5.6},
 {name:"Blade",type:"Knife",mag:1,damage:61,delay:.4,reload:0,spread:0,move:6.25}
];
const teams=['Defenders','Attackers'],colors=['#74ceff','#ff9964'],names=['Slate','Rook','Frost','Delta','Ash','Kite','Apex','Hawk','Lynx','Echo'];
const G={units:[],score:[0,0],time:0},keys={},clampAngle=v=>Math.atan2(sin(v),cos(v)),dis=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
let P,watch,lastSlot=1,down=false,zoom=false,sway=0,hit=0,hurt=0,flash=0,step=0,goalText='',goalTime=0;
const ammo=id=>({id,rounds:guns[id].mag,reserve:guns[id].mag*3});
const eyep=a=>a.y+1.58-.53*a.duck;
function note(text,time=2){goalText=text;goalTime=time}
function equip(slot){
 if(!P.alive||!P.inv[slot]||P.slot===slot)return;
 lastSlot=P.slot;P.slot=slot;P.load=0;P.cool=.22;P.draw=.2;zoom=false;P.recoil=0;sound('equip')
}
function reload(u){
 const w=u.inv[u.slot],g=guns[w.id];if(u.load||u.slot===2||!w.reserve||w.rounds>=g.mag)return;
 u.load=u.total=g.reload;if(u===P)zoom=false;if(u===P)sound('equip')
}
function resetGame(){
 G.units=[];G.score=[0,0];G.round=0;G.clock=0;G.finished=false;
 for(let t=0;t<2;t++)for(let i=0;i<settings.size;i++){
  let self=t===settings.side&&i===0;
  let u={id:G.units.length,team:t,index:i,self,name:self?'You':names[t*5+i],kills:0,deaths:0,cash:4000,alive:false};
  if(self)P=u;G.units.push(u)
 }
 round()
}
function round(){
 G.round++;G.time=95;G.end=0;G.elapsed=0;G.feed=[];G.rays=[];G.attack=G.round%2?0:1;
 G.bomb={carrier:G.units.find(u=>u.team===1&&!u.index),planted:false,timer:35,site:null};
 for(let u of G.units){
  let t=u.team,i=u.index,x=(t?[5,-4,8,-7,2.4]:[0,-2.2,2.2,-4.2,4.2])[i],z=t?34:0;
  if(!u.alive){
   u.inv=[G.round===1||!u.self?ammo(u.self?0:[0,1,0,3,0][i]):null,ammo(4),ammo(5)];u.armor=G.round===1||!u.self?75:0
  }
  for(let w of u.inv)if(w)Object.assign(w,ammo(w.id));
  Object.assign(u,{alive:true,x,y:0,z,yaw:t?Math.PI:0,pitch:0,hp:100,duck:0,vy:0,vx:0,vz:0,slot:u.inv[0]?0:1,load:0,cool:0,recoil:0,draw:0,walk:0,moving:false,progress:0,flash:0,ai:0,enemy:null,seen:0,wait:0,trail:[],route:0,target:null,burst:0,hide:0,cover:null,last:0,deadTime:0,site:i===1?0:i===2?1:i%2});
 }
 watch=P;zoom=down=false;lastSlot=P.slot?0:1;hit=hurt=flash=step=sway=0;goalTime=0;sound('start')
}
function finish(team,reason){
 if(G.end)return;G.winner=team;G.reason=reason;G.score[team]++;G.end=3.6;G.finished=G.score[team]>=settings.limit;
 for(let u of G.units)u.cash=min(16000,u.cash+(u.team===team?3100:1900));
 sound(team===P.team?'win':'lose')
}
function blocked(x,z,y=0,r=.33){
 for(let b of solids)if(y<b.h-.01&&x>b.l-r&&x<b.r+r&&z>b.f-r&&z<b.b+r)return true;
 return x<-18.68||x>18.68||z<-4.67||z>36.67
}
function ray(x,y,z,dx,dy,dz,length=85){
 let ix=1/(dx||1e-9),iy=1/(dy||1e-9),iz=1/(dz||1e-9);
 for(let b of solids){
  let a=(b.l-x)*ix,c=(b.r-x)*ix,d=(b.f-z)*iz,e=(b.b-z)*iz;
  let enter=max(0,min(a,c),min(d,e)),exit=min(length,max(a,c),max(d,e));
  if(exit<enter)continue;
  let f=-y*iy,g=(b.h-y)*iy;enter=max(enter,min(f,g));
  if(enter<=min(exit,max(f,g)))length=enter
 }
 if(dy<0)length=min(length,-y/dy);return length
}
function clearSight(u,v){
 let x=v.x-u.x,z=v.z-u.z,y=eyep(v)-eyep(u)-.14;
 return ray(u.x,eyep(u),u.z,x,y,z,1)>=.998
}
function move(u,dx,dz){
 if(!blocked(u.x+dx,u.z,u.y))u.x+=dx;
 if(!blocked(u.x,u.z+dz,u.y))u.z+=dz
}
function path(a,target){
 let grid=G.grid;
 if(!grid){
  grid=G.grid=[];
  for(let z=-4.5;z<37;z++)for(let x=-18.5;x<19;x++)grid.push(blocked(x,z,0,.47)?null:{x,z})
 }
 function nearest(p){
  let k=0,d=1e6;for(let i=0;i<grid.length;i++){
   let b=grid[i];if(!b)continue;let e=(b.x-p.x)**2+(b.z-p.z)**2;if(e<d){d=e;k=i}
  }return k
 }
 let first=nearest(a),last=nearest(target),q=[first],prev=new Int32Array(grid.length).fill(-1);prev[first]=first;
 for(let i=0;i<q.length&&prev[last]<0;i++){
  let s=q[i];for(let n of [s+1,s-1,s+38,s-38]){
   if(!grid[n]||prev[n]!==-1||abs(grid[s].x-grid[n].x)>1)continue;
   prev[n]=s;q.push(n)
  }
 }
 let p=[];if(prev[last]<0)return p;
 for(let k=last;k!==first;k=prev[k])p.unshift(grid[k]);
 if(!p.length||dis(p[p.length-1],target)>.22)p.push({x:target.x,z:target.z});
 return p
}
function damage(u,v,amt,head){
 if(!v.alive)return;
 let saved=min(v.armor,Math.floor(amt*.26));v.armor-=saved;v.hp=max(0,v.hp-amt+saved);
 if(u===P){hit=.15;sound('hit')}
 if(v===P){hurt=.27;G.dir=Math.atan2(u.x-v.x,u.z-v.z);sound('hurt')}
 else if(!v.enemy){v.ai=0;v.last=2.6;v.target={x:u.x,z:u.z}}
 if(v.hp)return;
 v.alive=false;v.deaths++;u.kills++;u.cash=min(16000,u.cash+(u.slot===2?1100:300));v.progress=0;
 if(v===P){zoom=down=false;hit=0;note('Eliminated by '+u.name,2.4)}
 if(G.bomb.carrier===v){G.bomb.carrier=null;G.bomb.x=v.x;G.bomb.z=v.z}
 G.feed.unshift({from:u,to:v,gun:guns[u.inv[u.slot].id].name,head,ttl:4});G.feed.length=min(4,G.feed.length);
 if(u===P){hit=.28;sound('kill');note((head?'Headshot   ·   ':'')+v.name+' eliminated',1.55)}
}
function fire(u){
 if(!u.alive||u.cool>0||u.load>0||u.progress>0||G.end)return;
 let w=u.inv[u.slot],g=guns[w.id],self=u===P;
 if(!w.rounds){if(w.reserve)reload(u);else if(self) {u.cool=.22;sound('dry')}else u.slot=u.slot===0?1:2;return}
 if(u.slot!==2)w.rounds--;u.cool=g.delay;u.flash=.065;
 sound(u.slot===2?'knife':w.id===2?'sniper':w.id===4?'pistol':'shot',self?1:clamp(5/(1+dis(watch,u)),.07,.58));
 let spread=g.spread+u.recoil*.004;
 if(self){spread+=(u.moving?.014:0)+(u.y>0?.035:0);if(u.duck>.7)spread*=.62;if(w.id===2&&!zoom)spread+=.053}
 else spread+=[.091,.054,.025][settings.difficulty]*(u.team===P.team?1.1:1);
 if(u.slot===2)spread=0;
 for(let k=0;k<(w.id===3?8:1);k++){
  let a=u.yaw+rand(-spread,spread),p=u.pitch+rand(-spread,spread);
  let dx=sin(a)*cos(p),dy=sin(p),dz=cos(a)*cos(p),y=eyep(u),best=ray(u.x,y,u.z,dx,dy,dz,u.slot===2?2.05:78),victim=null,head=false;
  for(let v of G.units){
   if(v.team===u.team||!v.alive)continue;
   let x=v.x-u.x,z=v.z-u.z,l=(x*dx+z*dz)/(dx*dx+dz*dz);
   if(l<0||l>best+.2)continue;
   let alt=y+l*dy,top=eyep(v),isHead=alt>top-.18,r=isHead?.233:.37;
   if(alt<v.y||alt>top+.23||(x-l*dx)**2+(z-l*dz)**2>r*r)continue;
   if(l>best&&best>2.05)continue;best=l;victim=v;head=isHead
  }
  if(victim)damage(u,victim,g.damage*(head?4:1),head);
  if(u.slot!==2&&k===0)G.rays.push({a:[u.x+dx*.6,y-.18,u.z+dz*.6],b:[u.x+dx*best,y+dy*best,u.z+dz*best],life:.065,self})
 }
 u.recoil=min(5,u.recoil+.84);
 if(self){P.pitch=min(1.44,P.pitch+(w.id===2?.036:.0055)*min(2,u.recoil));if(w.id===2)zoom=false}
}
function interact(u,drive,dt){
 let b=G.bomb;
 if(settings.mode){G.prompt="";return false}
 if(!b.carrier&&!b.planted&&u.team===1&&dis(u,b)<1.45){b.carrier=u;if(u===P)note('Device recovered')}
 let site=b.carrier===u?sites.find(s=>dis(s,u)<2.55):null;
 let defuse=b.planted&&!u.team&&dis(u,b)<1.9;
 if(u===P)G.prompt=site?'Hold E to plant':defuse?'Hold E to defuse':'';
 if(!drive||!(site||defuse)||u.y>.03){u.progress=0;return false}
 u.load=0;u.progress+=dt/(site?2.25:3.2);
 if(u.progress>=1){
  if(site){
   Object.assign(b,{x:u.x,z:u.z,carrier:null,planted:true,site});note('Device planted at '+site.name,2.4);sound('plant')
  }else finish(0,'Device defused');
  u.progress=0
 }
 return true
}
function player(dt){
 let u=P;
 if(keys.ArrowLeft||keys.ArrowRight)u.yaw+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*dt*2.2;
 u.pitch=clamp(u.pitch+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*dt*1.5,-1.46,1.46);
 u.duck=lerp(u.duck,keys.ControlLeft||keys.KeyC?1:0,min(1,dt*15));
 let a=(keys.KeyD?1:0)-(keys.KeyA?1:0)+(G.jx||0),f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-(G.jy||0),len=max(1,Math.hypot(a,f));
 let s=guns[u.inv[u.slot].id].move*(keys.ShiftLeft||zoom?.53:1)*(1-u.duck*.58)/len;
 let floor=0;
 for(let q of solids)if(u.y>=q.h-.01&&u.x>q.l-.33&&u.x<q.r+.33&&u.z>q.f-.33&&u.z<q.b+.33)floor=max(floor,q.h);
 if(keys.Space&&u.y===floor){u.vy=6.62;keys.Space=false}
 u.vy-=19*dt;u.y=max(floor,u.y+u.vy*dt);if(u.y===floor)u.vy=0;
 if(interact(u,keys.KeyE,dt)){u.vx=u.vz=0;return}
 u.vx=lerp(u.vx,(a*cos(u.yaw)+f*sin(u.yaw))*s,min(1,dt*16));u.vz=lerp(u.vz,(f*cos(u.yaw)-a*sin(u.yaw))*s,min(1,dt*16));
 move(u,u.vx*dt,u.vz*dt);
 let dist=Math.hypot(u.vx,u.vz)*dt;u.moving=dist>dt*.6;
 if(u.y===0){sway+=dist*2.32;step+=dist;if(step>2.12){step=0;sound('step',keys.ShiftLeft?.15:.48)}}
 if(down||keys.KeyF)fire(u)
}
function findCover(u,v){
 let candidate=null,score=8;
 for(let q of solids){
  if(q.h<1.58||Math.hypot(q.x-u.x,q.z-u.z)>9)continue;
  for(let [x,z] of [[q.l-.76,q.z],[q.r+.76,q.z],[q.x,q.f-.76],[q.x,q.b+.76]]){
   let d=Math.hypot(x-u.x,z-u.z);if(d>=score||d<.5||blocked(x,z,0,.47))continue;
   if(ray(v.x,1.4,v.z,x-v.x,0,z-v.z,1)>.99)continue;
   candidate={x,z};score=d
  }
 }
 return candidate
}
function bot(u,dt){
 let b=G.bomb,t=u.team,level=settings.difficulty;u.ai-=dt;u.route-=dt;u.last-=dt;u.wait-=dt;u.hide-=dt;
 if(u.ai<=0){
  u.ai=rand(.09,.16);let best=40,seen=null;
  for(let v of G.units){
   if(v.team===t||!v.alive)continue;
   let dist=dis(u,v);if(dist>best||(dist>23&&u.last<=0&&v.flash<=0))continue;
   let angle=abs(clampAngle(Math.atan2(v.x-u.x,v.z-u.z)-u.yaw));
   if(angle>1.32&&dist>6&&v.flash<=0&&u.last<=0)continue;
   if(clearSight(u,v)){best=dist;seen=v}
  }
  if(seen&&u.enemy!==seen)u.wait=[.74,.46,.27][level]+rand(.04,.23);
  u.enemy=seen;
  if(seen){u.target={x:seen.x,z:seen.z};u.last=2.55;if(t!==P.team)u.seen=1}
 }
 let v=u.enemy;if(v&&!v.alive)v=u.enemy=null;
 if(interact(u,!v||u.progress>.28,dt))return;
 let dest;
 if(v&&u.hide< -1&&((u.hp<55&&u.burst>24)||u.load>0)){
  u.cover=findCover(u,v);u.hide=u.cover?1.55:.05;u.route=0
 }
 if(u.hide>0&&u.cover){
  dest=u.cover;u.duck=dis(u,dest)<.7?.88:0
 }else if(v){
  u.duck=lerp(u.duck,u.burst>18?.8:0,dt*8);
  let d=dis(u,v);u.yaw=Math.atan2(v.x-u.x,v.z-u.z);u.pitch=Math.atan2(eyep(v)-.32-eyep(u),d);
  if(u.wait<=0&&u.cool<=0&&clearSight(u,v)){
   fire(u);u.burst+=6;if(u.burst>=36){u.burst=0;u.wait=rand(.22,.53)}
  }
  let side=sin(G.elapsed*2.4+u.id)*1.28;
  move(u,cos(u.yaw)*dt*side,-sin(u.yaw)*dt*side);u.walk+=dt*4;return
 }
 if(dest){ /* continue moving to cover */ }
 else if(settings.mode)dest=G.units.filter(w=>w.team!==t&&w.alive).sort((a,b)=>dis(u,a)-dis(u,b))[0];
 else if(!t&&b.planted)dest=b;
 else if(t&&!b.carrier&&!b.planted)dest=b;
 else if(u.last>0&&u.target)dest=u.target;
 else if(t&&b.planted)dest={x:b.x+(u.index%2?2:-2),z:b.z+1};
 else if(t&&(G.elapsed<13||b.carrier===u))dest=sites[u===b.carrier||u.index%2?G.attack:1-G.attack];
 else if(G.elapsed<9&&settings.mode===0)dest=sites[u.index?u.site:1-G.attack];
 else dest=G.units.filter(w=>w.team!==t&&w.alive).sort((a,b)=>dis(u,a)-dis(u,b))[0];
 if(u.hide<=0)u.duck=max(0,u.duck-dt*5);
 if(!dest||dis(u,dest)<.6){u.yaw=(t?Math.PI:0)+sin(G.elapsed*1.58+u.id)*1.25;return}
 if(u.route<=0||!u.trail.length){u.route=rand(.61,.94);u.trail=path(u,dest)}
 while(u.trail.length&&dis(u,u.trail[0])<.39)u.trail.shift();
 let next=u.trail[0]||dest;let a=Math.atan2(next.x-u.x,next.z-u.z);
 u.yaw+=clampAngle(a-u.yaw)*min(1,dt*11);u.pitch=0;
 let speed=dt*(t?3.17:3.08),ox=u.x,oz=u.z;move(u,sin(a)*speed,cos(a)*speed);
 if(u.x===ox&&u.z===oz){u.route=0;let center={x:Math.floor(u.x)+.5,z:Math.floor(u.z)+.5};move(u,(center.x-u.x)*dt*6,(center.z-u.z)*dt*6)}
 u.walk+=dt*8
}
function simulate(dt){
 G.clock+=dt;hit-=dt;hurt-=dt;goalTime-=dt;
 if(G.end){G.end-=dt;if(G.end<=0){if(G.finished)endMatch();else round()}return}
 G.elapsed+=dt;G.time-=dt;
 let b=G.bomb;
 if(b.planted){
  let prev=b.timer;b.timer-=dt;let rate=b.timer>10?1:b.timer>3?.5:.25;
  if(Math.floor(prev/rate)!==Math.floor(b.timer/rate))sound('beep',.52);
  if(b.timer<=0){sound('boom');finish(1,'Device detonated');return}
 }
 for(let f of G.feed)f.ttl-=dt;G.feed=G.feed.filter(f=>f.ttl>0);
 for(let r of G.rays)r.life-=dt;G.rays=G.rays.filter(r=>r.life>0);
 for(let u of G.units){
  if(!u.alive){u.deadTime+=dt;continue}
  u.cool-=dt;u.recoil=max(0,u.recoil-dt*4.6);u.flash-=dt;u.draw-=dt;u.seen-=dt;
  if(u.load>0){
   if(u.self&&u.load>=u.total*.32&&u.load-dt<u.total*.32)sound('equip',.7);
   u.load-=dt;if(u.load<=0){let w=u.inv[u.slot],n=min(w.reserve,guns[w.id].mag-w.rounds);w.reserve-=n;w.rounds+=n;if(u===P)sound('equip')}
  }
  if(u.self)player(dt);else bot(u,dt);
  if(G.end)return
 }
 for(let u of G.units)if(u.alive)for(let v of G.units){
  if(v.id<=u.id||!v.alive)continue;
  let d=dis(u,v);if(d>.68||d<.001)continue;let k=(.68-d)/d*.38;
  let dx=(u.x-v.x)*k,dz=(u.z-v.z)*k;
  if(!u.self)move(u,dx,dz);if(!v.self)move(v,-dx,-dz)
 }
 if(!watch.alive&&watch.deadTime>1)watch=G.units.find(v=>v.alive&&v.team===P.team)||P;
 let live=[0,0];for(let u of G.units)if(u.alive)live[u.team]++;
 if(!live[0])finish(1,'Defenders eliminated');
 else if(!live[1]&&!b.planted)finish(0,'Attackers eliminated');
 else if(G.time<=0&&!b.planted)finish(0,'Time expired')
}
function canBuy(){return P.alive&&!G.end&&G.elapsed<20&&Math.abs(P.z-(P.team?34:0))<6.4}
function purchase(id){
 if(!canBuy())return;
 let cost=id===6?650:guns[id].cost;
 if(P.cash<cost||(id===6?P.armor===100:P.inv[0]?.id===id))return;
 P.cash-=cost;
 if(id===6)P.armor=100;else{P.inv[0]=ammo(id);P.slot=0;P.load=0;P.draw=.25;P.cool=.2;lastSlot=1;zoom=false}
 sound('equip');shop()
}
