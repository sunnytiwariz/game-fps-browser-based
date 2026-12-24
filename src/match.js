const guns=[
 {name:"AK-47",type:"Rifle",cost:2500,mag:30,damage:34,delay:.103,reload:2.05,spread:.004,move:4.95},
 {name:"MP5",type:"SMG",cost:1450,mag:32,damage:22,delay:.073,reload:1.65,spread:.012,move:5.55},
 {name:"AWP",type:"Sniper",cost:3900,mag:8,damage:110,delay:1.28,reload:2.65,spread:.001,move:4.25},
 {name:"Remington 870",type:"Shotgun",cost:1850,mag:7,damage:19,delay:.77,reload:2.25,spread:.076,move:5.15},
 {name:"Glock 17",type:"Pistol",mag:15,damage:29,delay:.194,reload:1.4,spread:.008,move:5.6},
 {name:"Combat Knife",type:"Knife",mag:1,damage:61,delay:.4,reload:0,spread:0,move:6.25}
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
 if(!u.alive||u.load>0||u.progress>0||u.slot===2||G.end)return;
 const w=u.inv[u.slot],g=guns[w.id];
 if(!w.reserve||w.rounds>=g.mag)return;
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
  Object.assign(u,{alive:true,x,y:0,z,yaw:t?Math.PI:0,pitch:0,hp:100,duck:0,vy:0,vx:0,vz:0,grounded:true,jumpBuffer:0,ledgeTime:0,land:0,landSpeed:0,gait:0,strafe:0,kickLeft:0,kickDelay:0,kickPitch:0,slot:u.inv[0]?0:1,load:0,cool:0,recoil:0,draw:0,walk:0,moving:false,progress:0,flash:0,ai:0,enemy:null,seen:0,wait:0,trail:[],route:0,target:null,burst:0,hide:0,cover:null,last:0,deadTime:0,site:i===1?0:i===2?1:i%2});
 }
 watch=P;zoom=down=keys.Space=keys.jumpPressed=false;lastSlot=P.slot?0:1;hit=hurt=flash=step=sway=0;goalTime=0;sound('start')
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
 const distance=dis(watch,u),loudness=u===watch?1:clamp(5/(1+distance),.07,.58);
 const pan=distance?clamp(((u.x-watch.x)*cos(watch.yaw)-(u.z-watch.z)*sin(watch.yaw))/distance,-.88,.88):0;
 sound(w.id===5?'knife':'fire',loudness,w.id,pan,u===watch);
 let spread=g.spread+u.recoil*.004;
 if(self){spread+=(u.moving?.014:0)+(!u.grounded?.035:0);if(u.duck>.7)spread*=.62;if(w.id===2&&!zoom)spread+=.053}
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
 if(self&&u.slot!==2){
  const punch=min(.082-u.kickLeft,1.46-u.pitch,(w.id===2?.036:.0055)*min(2,u.recoil));
  u.kickLeft=max(0,u.kickLeft+min(0,u.pitch-u.kickPitch))+punch;
  u.kickDelay=.115;u.pitch+=punch;u.kickPitch=u.pitch;
  if(w.id===2)zoom=false
 }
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
// The bot grid keeps its conservative clearance. Use a round footprint for
// the player so a glancing contact preserves the velocity along the wall.
const playerRadius=.33;
function slidePlayer(u,dx,dz){
 // At 90 Hz even the fastest airborne step is under a quarter of the radius.
 const startX=u.x,startZ=u.z;
 u.x+=dx;u.z+=dz;
 for(let pass=0;pass<=8;pass++){
  let hitWall=false;
  for(const b of solids){
   if(u.y>=b.h||u.x<=b.l-playerRadius||u.x>=b.r+playerRadius||
      u.z<=b.f-playerRadius||u.z>=b.b+playerRadius)continue;
   const x=u.x-clamp(u.x,b.l,b.r),z=u.z-clamp(u.z,b.f,b.b);
   const d=Math.hypot(x,z);
   if(d>=playerRadius)continue;
   // Opposing walls can pinch tighter than a player's diameter. Keep the
   // last valid position instead of oscillating between contact normals.
   if(pass===8||!d){u.x=startX;u.z=startZ;u.vx=u.vz=0;return}
   const nx=x/d,nz=z/d,push=playerRadius-d+1e-7;
   u.x+=nx*push;u.z+=nz*push;
   const inward=min(0,u.vx*nx+u.vz*nz);
   u.vx-=nx*inward;u.vz-=nz*inward;
   hitWall=true
  }
  if(!hitWall)break
 }
 const x=clamp(u.x,-18.68,18.68),z=clamp(u.z,-4.67,36.67);
 if(x!==u.x){u.x=x;u.vx=0}
 if(z!==u.z){u.z=z;u.vz=0}
}
function playerFloor(u){
 let floor=0;
 for(const b of solids){
  if(b.h<=floor||u.y<b.h)continue;
  const x=u.x-clamp(u.x,b.l,b.r),z=u.z-clamp(u.z,b.f,b.b);
  if(x*x+z*z<playerRadius*playerRadius)floor=b.h
 }
 return floor
}
function groundMove(u,tx,tz,dt){
 // Integrate each speed ramp, including the part of a tick after reaching
 // the target. Counter-strafing brakes quickly only up to the stop.
 let dx=0,dz=0;
 const speed=Math.hypot(u.vx,u.vz),goal=Math.hypot(tx,tz);
 if(u.vx*tx+u.vz*tz<-.5*speed*goal){
  const brake=min(dt,speed/116),fraction=max(0,1-brake*116/speed);
  dx=u.vx*brake*(1+fraction)*.5;dz=u.vz*brake*(1+fraction)*.5;
  u.vx*=fraction;u.vz*=fraction;dt-=brake
 }
 const vx=tx-u.vx,vz=tz-u.vz,time=Math.hypot(vx,vz)/(goal?62:71);
 const ramp=min(dt,time),mix=time? ramp/time:1;
 u.vx+=vx*mix;u.vz+=vz*mix;
 slidePlayer(u,dx+u.vx*dt-vx*mix*ramp*.5,dz+u.vz*dt-vz*mix*ramp*.5)
}
function player(dt){
 let u=P;
 if(keys.ArrowLeft||keys.ArrowRight)u.yaw+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*dt*2.2;
 u.pitch=clamp(u.pitch+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*dt*1.5,-1.46,1.46);
 const crouch=keys.ControlLeft||keys.ControlRight||keys.KeyC?1:0;
 const walking=keys.ShiftLeft||keys.ShiftRight;
 u.duck=lerp(u.duck,crouch,1-Math.exp(-17*dt));
 if(abs(crouch-u.duck)<.001)u.duck=crouch;
 let a=(keys.KeyD?1:0)-(keys.KeyA?1:0)+(G.jx||0),f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-(G.jy||0),len=max(1,Math.hypot(a,f));
 let s=guns[u.inv[u.slot].id].move*(walking||zoom?.53:1)*(1-u.duck*.58)/len;
 // Recover only the portion of kick the player did not already correct.
 u.kickLeft=max(0,u.kickLeft+min(0,u.pitch-u.kickPitch));
 u.kickDelay-=dt;
 if(u.kickDelay<=0&&u.kickLeft>0){
  let recover=u.kickLeft*(1-Math.exp(-13*dt));
  u.pitch=max(-1.46,u.pitch-recover);u.kickLeft-=recover
 }
 u.kickPitch=u.pitch;
 const grounded=u.grounded,using=interact(u,keys.KeyE,dt);
 if(keys.Space||keys.jumpPressed)u.jumpBuffer=.095;
 keys.Space=keys.jumpPressed=false;
 if(using)u.jumpBuffer=0;
 if(u.jumpBuffer>0&&(grounded||u.ledgeTime>0)){
  u.vy=6.62;u.grounded=false;u.jumpBuffer=u.ledgeTime=0
 }
 u.jumpBuffer=max(0,u.jumpBuffer-dt);
 u.ledgeTime=max(0,u.ledgeTime-dt);
 const ca=cos(u.yaw),sa=sin(u.yaw),wishX=(a*ca+f*sa)*s,wishZ=(f*ca-a*sa)*s;
 // Resolve upward travel first so a jump clearing a lip this tick doesn't
 // lose its forward speed. On descent, sample support before falling.
 const oldX=u.x,oldZ=u.z,nextY=u.y+u.vy*dt-9.5*dt*dt;
 u.y=max(u.y,nextY);
 if(using)u.vx=u.vz=0;
 else if(grounded)groundMove(u,wishX,wishZ,dt);
 else{
  // Releasing the stick in midair preserves momentum. Turning adds only
  // the missing component along the input, with a cap on total air speed.
  if(a||f){
   const length=Math.hypot(wishX,wishZ),ax=wishX/length,az=wishZ/length;
   const accel=clamp(length-u.vx*ax-u.vz*az,0,7.5*dt);
   u.vx+=ax*accel;u.vz+=az*accel;
   const speed=Math.hypot(u.vx,u.vz);
   if(speed>6.35){u.vx*=6.35/speed;u.vz*=6.35/speed}
  }
  slidePlayer(u,u.vx*dt,u.vz*dt)
 }
 const floor=playerFloor(u);
 if(u.grounded&&u.y>floor)u.ledgeTime=.065;
 u.y=nextY;u.vy-=19*dt;
 u.grounded=u.y<=floor;
 if(u.grounded){
  if(!grounded&&u.vy< -2.5){u.landSpeed=clamp(-u.vy*7,0,54);step=0;sound('step',.64)}
  u.y=floor;u.vy=u.ledgeTime=0
 }
 // Critically damped landing movement. Keep the physical aim origin stable.
 let falloff=Math.exp(-22*dt),impulse=u.landSpeed+22*u.land;
 u.land=clamp((u.land+impulse*dt)*falloff,0,1);
 u.landSpeed=(u.landSpeed-22*impulse*dt)*falloff;
 if(u.land<.0001&&u.landSpeed<=0)u.land=u.landSpeed=0;
 const speed=Math.hypot(u.vx,u.vz),dist=Math.hypot(u.x-oldX,u.z-oldZ),blend=1-Math.exp(-16*dt);
 u.gait=lerp(u.gait,u.grounded?min(1,speed/5):0,blend);
 u.strafe=lerp(u.strafe,clamp((u.vx*ca-u.vz*sa)/5,-1,1),blend);
 u.moving=speed>.6;
 if(grounded&&u.grounded){sway+=dist*2.36;step+=dist;if(step>1.9){step-=1.9;sound('step',walking||u.duck>.7?.1:.44)}}
 if(using)return;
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
// Skip corners only when the full width of the player fits.
function canRunStraight(u,node){
 const ix=1/(node.x-u.x||1e-8),iz=1/(node.z-u.z||1e-8);
 for(let q of solids){
  const a=(q.l-u.x-.38)*ix,b=(q.r-u.x+.38)*ix,c=(q.f-u.z-.38)*iz,e=(q.b-u.z+.38)*iz;
  if(max(0,min(a,b),min(c,e))<=min(1,max(a,b),max(c,e)))return false
 }
 return true
}
function face(u,yaw,dt,rate){
 const delta=clampAngle(yaw-u.yaw);
 u.yaw+=clamp(delta*(1-Math.exp(-14*dt)),-rate*dt,rate*dt);
 return abs(delta)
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
  let d=dis(u,v),offset=face(u,Math.atan2(v.x-u.x,v.z-u.z),dt,5.7+1.5*level);
  u.pitch=lerp(u.pitch,Math.atan2(eyep(v)-.32-eyep(u),d),1-Math.exp(-18*dt));
  if(offset<.11&&u.wait<=0&&u.cool<=0&&clearSight(u,v)){
   fire(u);u.burst+=6;if(u.burst>=36){u.burst=0;u.wait=rand(.22,.53)}
  }
  let side=sin(G.elapsed*2.4+u.id)*1.28*(1-u.duck*.85);
  if(d>9&&u.inv[u.slot].id===3)move(u,sin(u.yaw)*dt*2.4,cos(u.yaw)*dt*2.4);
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
 if(!dest||dis(u,dest)<.6){face(u,(t?Math.PI:0)+sin(G.elapsed*1.14+u.id)*1.18,dt,3.8);return}
 if(u.route<=0||!u.trail.length){u.route=rand(.61,.94);u.trail=path(u,dest);
  for(let j=min(u.trail.length-1,8);j>0;j--)if(canRunStraight(u,u.trail[j])){u.trail.splice(0,j);break}
 }
 while(u.trail.length&&dis(u,u.trail[0])<.39)u.trail.shift();
 let next=u.trail[0]||dest;let a=Math.atan2(next.x-u.x,next.z-u.z);
 face(u,a,dt,6.2);u.pitch*=Math.exp(-12*dt);
 let speed=dt*(t?3.17:3.08),ox=u.x,oz=u.z;move(u,sin(a)*speed,cos(a)*speed);
 if(u.x===ox&&u.z===oz){u.route=0;let center={x:Math.floor(u.x)+.5,z:Math.floor(u.z)+.5};move(u,(center.x-u.x)*dt*6,(center.z-u.z)*dt*6)}
 u.walk+=Math.hypot(u.x-ox,u.z-oz)*2.65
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
   // An overshooting tick must still leave an exact zero for reload and scope.
   u.load=max(0,u.load-dt);
   if(u.load===0){
    const w=u.inv[u.slot],n=min(w.reserve,guns[w.id].mag-w.rounds);
    w.reserve-=n;w.rounds+=n;
    if(u===P)sound('equip')
   }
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
