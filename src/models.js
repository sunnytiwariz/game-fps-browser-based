// Motion is measured in seconds and metres to stay consistent across frame rates.
function poseFor(u) {
 let pose=u.pose;
 if(!pose||pose.round!==G.round||G.clock-pose.t>.35||pose.t>G.clock){
  pose=u.pose={round:G.round,t:G.clock,x:u.x,z:u.z,angle:u.yaw,pitch:u.pitch,gait:0,stride:0,ax:0,ay:0,cant:0};
 }
 const dt=G.clock-pose.t;
 if(dt>0){
  let dx=u.x-pose.x,dz=u.z-pose.z,ds=Math.hypot(dx,dz);
  let lateral=dx*cos(u.yaw)-dz*sin(u.yaw);
  const damping=Math.exp(-dt*13);
  pose.ax=clamp(pose.ax*damping-clampAngle(u.yaw-pose.angle)*.066,-.022,.022);
  pose.ay=clamp(pose.ay*damping-(u.pitch-pose.pitch)*.077,-.017,.017);
  pose.gait=lerp(pose.gait,min(1,ds/dt*.35),1-damping);
  pose.stride+=min(.72,ds)*3.4;
  pose.cant=lerp(pose.cant,clamp(lateral/dt*.32,-1,1),1-damping);
  pose.t=G.clock;pose.x=u.x;pose.z=u.z;pose.angle=u.yaw;pose.pitch=u.pitch
 }
 return pose
}
function drawUnit(u){
 if(u===watch||!u.alive)return;
 if(dis(watch,u)>3&&!clearSight(watch,u)&&ray(watch.x,eyep(watch),watch.z,u.x-watch.x,.18,u.z-watch.z,1)<.96)return;
 let p=project(u.x,1,u.z);
 if(!p||(p[2]>2&&(p[0]<-W*.22||p[0]>W*1.22)))return;
 if(isKite(u)){drawKite(actor,u,poseFor(u),p[2]);return}
 if(isSlate(u)){drawSlate(actor,u,poseFor(u),p[2]);return}
 let m=actor,b=(...a)=>m.box(...a),r=(a,z,w,col,n,t)=>m.rod(a,z,w,col,!gl||settings.quality===0?4:n,t);
 m.locate(u.x,u.y,u.z,u.yaw);
 let dark=0x1b2229,vest=0x313c42,cloth=u.team?0xb5462c:0x22649b,trim=u.team?0xffad46:0x7be3ff;
 let pose=poseFor(u),phase=pose.stride,run=pose.gait;
 let d=u.duck*.51+.037*run*cos(2*phase);
 let lean=pose.cant*.052, fireKick=clamp(u.flash/.065,0,1);
 b(0,.02,0,.76,.018,.58,0x766857);
 for(let s of [-1,1]){
  let k=s*sin(phase)*run*.265;
  let lift=max(0,s*cos(phase))*.144*run;
  let knee=.46-d*.30+.39*lift,reach=.056+k*.48+.17*u.duck+.3*lift;
  let foot=s*.166+k*pose.cant*.42;
  r([s*.142,.88-d,0],[s*.163,knee,reach],.143,vest,5,.126);
  r([s*.163,knee+.02,reach],[foot,.16+lift,k],.12,dark,5,.094);
  b(foot,.11+lift,k+.05,.225,.215,.35,dark);
  b(s*.17,knee,reach+.09,.19,.16,.07,0x5b574a)
 }
 m.locate(u.x+cos(u.yaw)*lean,u.y-d,u.z-sin(u.yaw)*lean,u.yaw);
 b(0,.88,0,.51,.23,.35,dark);b(0,1.16,0,.55,.56,.39,cloth);
 b(0,1.16,-.19,.48,.49,.17,vest);b(0,1.14,.18,.49,.44,.14,vest);b(0,1.29,-.28,.38,.08,.025,trim);
 for(let j=-1;j<=1;j++)b(j*.15,1.06,.28,.126,.21,.095,0x494942);
 r([0,1.43,0],[0,1.73,.025],.182,dark,8,.16);
 r([0,1.64,0],[0,1.8,0],.221,cloth,8,.182);b(0,1.62,.17,.297,.094,.075,trim);
 for(let s of [-1,1]){
  let z=s<0?.36:.58;
  r([s*.29,1.34,0],[s*.37,1.09,.25],.139,cloth,6,.119);
  r([s*.37,1.09,.25],[-.12,1.27,z],.099,vest,6,.083);
  b(s*.358,1.27,.066,.145,.12,.16,trim)
 }
 let drop=u.load>0?sin(Math.PI*u.load/u.total):0;
 m.locate(u.x+cos(u.yaw)*lean-fireKick*.065*sin(u.yaw),u.y-d+.021*fireKick-.13*drop,u.z-sin(u.yaw)*lean-fireKick*.065*cos(u.yaw),u.yaw-.22*drop);
 b(-.137,1.34,.51,.126,.15,.74,dark);b(-.137,1.23,.43,.114,.23,.154,dark);
 r([-.137,1.368,.85],[-.137,1.368,1.09],.044,dark);
 if(u.flash>0)r([-.14,1.37,1.09],[-.14,1.37,1.47],.165,0xffcf56,6,.012);
 m.trans=null
}
function drawHands(){
 let u=watch;if(!u.alive||zoom)return;
 let id=u.inv[u.slot].id,m=hand;let load=u.load>0?sin(Math.PI*u.load/u.total):0;
 let progress=u.load>0?1-u.load/u.total:0;
 let pull=clamp((progress-.12)*3.8,0,1)*clamp((.8-progress)*3.9,0,1);
 let reach=clamp(progress*6,0,1)*clamp((.98-progress)*5,0,1);
 const pose=poseFor(u),gait=u.gait??pose.gait,side=u.strafe??pose.cant;
 const land=u.land||0,phase=u===P?sway*1.36:pose.stride;
 let kick=clamp(u.flash/.065,0,1),draw=clamp(u.draw/.2,0,1);
 let action=draw*draw*(3-2*draw),shove=kick*kick;
 let drop=action*.32-load*.078+(u.progress>0?.45:0);
 let s=id===4?.88:1,l=id===2?1.16:id===1?.78:1;
 let bob=sin(phase)*gait,heave=cos(phase*2)*gait;
 let x=.225+bob*.009+pose.ax-side*.009+action*.09;
 let y=-.205-heave*.006+kick*.014-drop+sin(G.clock*2.3)*.002+pose.ay;
 y-=land*.034+clamp(u.vy||0,-7,7)*.002;
 let aim=-.157-load*.36+pose.ax*.78-side*.019+action*.22;
 m.locate(x-load*.035,y,.235-shove*.053+load*.135+action*.055,aim);
 let b=(x,y,z,w,h,d,col,t=0)=>m.box(x*s,y*s,z*l,w*s,h*s,d*l,col,t),r=(a,c,w,col,n=8,v=w)=>m.rod(a.map((x,i)=>x*(i===2?l:s)),c.map((x,i)=>x*(i===2?l:s)),w*s,col,(!gl||settings.quality===0)?min(n,5):n,v*s);
 const kite=isKite(u),slate=isSlate(u);
 const black=0x171c22,metal=0x36404a,rail=0x242a30,lit=0x56606a,glove=kite?0x525147:slate?0x383a40:0x292e33,amber=0xffb325,cloth=(kite||slate)?0xc49480:0x364657,body=id===3?0x946540:id===2?0x808065:id===1?0x526577:metal;
 r([.09,-.27,-.09],[.02,-.123,.176],.089,cloth,8,.063);
 r([.016,-.118,.14],[0,-.055,.205],.075,glove,7,.061);
 if(kite||slate)r([.028,-.143,.133],[.015,-.115,.166],.077,kite?0x393930:black,8,.076);
 if(id===5){
  let slash=sin(Math.PI*clamp((.4-u.cool)/.29,0,1));
  m.locate(x-.013-slash*.175,y+.01+slash*.065,.33+slash*.18,.32-slash*.91);
  r([.1,-.12,-.17],[0,.003,.02],.071,glove);
  b(0,.02,.019,.18,.026,.044,lit);
  m.quad([-.038,.023,.04],[.041,.023,.04],[.017,.168,.35],[-.037,.095,.29],0xc6d1d5);
  m.tri([-.038,.023,.04],[-.037,.095,.29],[.017,.168,.35],0x5f707e);return
 }
 if(id===4){
  r([-.195,-.266,-.03],[-.055,-.137-.18*pull,.219],.076,cloth,7,.047);
  r([-.065,-.142-.18*pull,.20],[-.035,-.077-.18*pull,.263],.047,glove,6);
  b(0,-.168-.18*pull,.21,.079,.103,.101,rail);
  b(0,-.103,.21,.084,.194,.122,black);b(0,0,.292-kick*.062,.093,.088,.338,metal);
  b(0,.036,.292-kick*.062,.083,.03,.336,lit);b(0,-.055,.347,.079,.036,.217,rail);
  for(let i=0;i<5;i++)b(0,.002,.145+.013*i,.098,.062,.006,black);
  for(let i of [-1,1]){b(i*.029,.056,.157,.023,.032,.033,black);b(i*.029,.058,.138,.008,.009,.004,amber)}
  b(0,.059,.434,.012,.027,.026,black);b(0,.064,.418,.009,.009,.006,amber)
 }else{
  let wristY=-.09-.07*reach-.29*pull,wristZ=.495-.21*reach;
  r([-.245,-.24,-.01],[-.065,wristY,wristZ],.081,cloth,8,.054);
  r([-.102,wristY-.025,wristZ-.08],[-.043,wristY+.015,wristZ+.055],.063,glove,7,.05);
  if(slate){
   // The watch follows the support wrist through magazine changes.
   r([-.128,wristY-.048,wristZ-.152],[-.109,wristY-.029,wristZ-.094],.07,black,8,.067);
   r([-.148,wristY+.014,wristZ-.122],[-.156,wristY+.03,wristZ-.122],.039,rail,10);
   r([-.156,wristY+.03,wristZ-.122],[-.158,wristY+.034,wristZ-.122],.032,0x101518,10);
   r([-.158,wristY+.035,wristZ-.122],[-.169,wristY+.03,wristZ-.136],.003,0xd3d4cf,4)
  }else if(kite){
   r([-.116,wristY-.038,wristZ-.115],[-.1,wristY-.023,wristZ-.072],.066,0x34342e,8,.068);
   r([-.112,wristY-.034,wristZ-.105],[-.103,wristY-.027,wristZ-.082],.069,0x6d6a59);
   b(-.136,wristY+.02,wristZ-.092,.031,.014,.028,0xdb8b4e)
  }
  b(0,-.015,.083,.117,.107,.245,black);
  b(0,.018,.086,.122,.048,.242,rail);
  b(0,-.001,.275,.118,.117,.351,body);
  b(0,.047,.29,.112,.059,.331,rail);
  b(0,-.12-.29*pull,.295,.085,.19,.125,black);
  for(let i=0;i<3;i++)b(-.044,-.127-.29*pull,.256+.036*i,.007,.137,.019,metal);
  b(0,-.215-.29*pull,.295,.093,.02,.131,rail);
  b(0,-.005,.559,.092,.105,.25,body);
  b(0,.052,.54,.077,.024,.24,black);
  let stride=(!gl||settings.quality===0)?2:1;
  for(let i=0;i<18;i+=stride)b(0,.073,.118+.031*i,.094,.014,.018*stride,lit);
  for(let i=0;i<6;i++){
   b(-.049,.015,.467+.035*i,.009,.022,.02,black);
   b(-.045,-.03,.462+.035*i,.019,.016,.018,metal)
  }
  r([0,.008,.641],[0,.008,.85],.029,black);
  r([0,.008,.802],[0,.008,.876],.038,metal);
  for(let i=0;i<3;i++)r([0,.008,.81+i*.022],[0,.008,.818+i*.022],.039,black);
  b(-.061,.004,.274,.009,.054,.148,black);b(-.067,.006,.28,.008,.032,.116,lit);b(-.073,.005,.229-.057*shove,.027,.027,.058,rail);
  for(let i=0;i<2;i++)b(-.062,.008,.134+i*.023,.006,.065,.011,amber);
  for(let j=0;j<4;j++){
   const z=wristZ+.009+j*.032;
   r([-.072,wristY+.026,z],[-.046,wristY+.092,z],.018,glove,6);
   if(kite||slate)r([-.056,wristY+.067,z],[-.035,wristY+.098-abs(j-1)*.004,z],.017,cloth,6,.014)
  }
  b(0,.059,.67,.043,.111,.036,black);b(0,.12,.67,.011,.032,.018,amber);
  if(id===2){
   b(0,.103,.321,.088,.074,.213,black);r([0,.154,.108],[0,.154,.545],.067,rail,12);
   r([0,.154,.098],[0,.154,.171],.082,black,12);
   r([0,.154,.091],[0,.154,.097],.065,0x2e5964,12);
   r([0,.154,.09],[0,.154,.091],.043,0x162733,12);
   b(0,.228,.285,.074,.046,.085,black)
  }else{
   b(0,.088,.249,.108,.025,.139,black);
   for(let i of [-1,1])b(i*.048,.124,.248,.016,.079,.05,metal);
   b(0,.163,.248,.108,.016,.05,rail);b(0,.12,.249,.008,.008,.006,0xff542d);
   b(0,.085,.183,.076,.024,.012,lit);
   for(let i of [-1,1])b(i*.022,.085,.174,.01,.008,.005,amber)
  }
 }
 if(gl&&settings.quality>0&&kick>0){
  let e=(1-kick);
  r([.058+.137*e,.028+.115*e,.27],[.085+.137*e,.037+.152*e,.28],.009,0xdab36b,5)
 }
 if(kick>.38){
  let z=id===4?.465:.88;
  let count=gl?6:3;
  for(let i=0;i<count;i++){
   let a=i*TAU/count+u.inv[u.slot].rounds;
   r([0,.01,z],[cos(a)*.105*kick,sin(a)*.116*kick,z+.16],.041,i%2?0xffae22:0xffdb73,3,.001)
  }
  r([0,.01,z],[0,.01,z+.27*kick],.06,0xfff9c1,5,.005)
 }
 // Pitch around the wrist and tip the receiver inward to expose the magazine.
 const roll=.041*side-.023*bob-.51*load+.35*action+pose.ax*1.8;
 const tilt=.041*shove-.28*action-.025*land+.013*heave;
 if(abs(roll)+abs(tilt)>.002){
  const c=cos(roll),a=sin(roll),t=cos(tilt),f=sin(tilt),v=m.data;
  for(let j=0;j<v.length;j+=8){
   let dx=v[j]-x,dy=v[j+1]-y,dz=v[j+2]-.32;
   let h=dy*t+dz*f;
   v[j]=x+c*dx-a*h;v[j+1]=y+a*dx+c*h;v[j+2]=.32+dz*t-dy*f
  }
 }
}
function renderMatch(){
 let u=watch;beginView({x:u.x,y:u.alive?eyep(u):.56,z:u.z,yaw:u.yaw,pitch:u.pitch},(zoom?.42:1.26)*min(1.39,max(1,1.35*H/W)));
 for(let v of G.units)drawUnit(v);
 let b=G.bomb;actor.trans=null;
 if(b.planted||!b.carrier&&settings.mode===0){
  actor.box(b.x,.16,b.z,.6,.3,.42,0x1f282e);actor.box(b.x,.315,b.z,.49,.03,.29,0xf3aa12,9);
  actor.box(b.x,.365,b.z,.09,.09,.09,G.clock%1<.5?0xff302a:0x8a1923)
 }
 for(let r of G.rays)if(!r.self)actor.rod(r.a,r.b,.009,0xffce72,3);
 drawHands();endView();drawHud()
}
