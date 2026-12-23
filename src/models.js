// Motion is measured in seconds and metres to stay consistent across frame rates.
function poseFor(u) {
 let pose=u.pose;
 if(!pose||pose.round!==G.round||G.clock-pose.t>.35||pose.t>G.clock){
  pose=u.pose={round:G.round,t:G.clock,x:u.x,z:u.z,angle:u.yaw,pitch:u.pitch,gait:0,stride:0,ax:0,ay:0,cant:0,moveX:0,moveZ:1};
 }
 const dt=G.clock-pose.t;
 if(dt>0){
  let dx=u.x-pose.x,dz=u.z-pose.z,ds=Math.hypot(dx,dz);
  let lateral=dx*cos(u.yaw)-dz*sin(u.yaw);
  const damping=Math.exp(-dt*13);
  pose.ax=clamp(pose.ax*damping-clampAngle(u.yaw-pose.angle)*.066,-.022,.022);
  pose.ay=clamp(pose.ay*damping-(u.pitch-pose.pitch)*.077,-.017,.017);
  if(ds>.00001){
   const blend=pose.gait<.04?1:1-damping;
   pose.moveX=lerp(pose.moveX,lateral/ds,blend);
   pose.moveZ=lerp(pose.moveZ,(dx*sin(u.yaw)+dz*cos(u.yaw))/ds,blend)
  }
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
 const draw=isKite(u)?drawKite:drawSlate;
 draw(actor,u,poseFor(u),p[2])
}
function drawHands(){
 let u=watch;if(!u.alive||zoom)return;
 let id=u.inv[u.slot].id,m=hand;let load=u.load>0?sin(Math.PI*u.load/u.total):0;
 let progress=u.load>0?1-u.load/u.total:0;
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 let pull=ease((progress-.12)*3.8)*ease((.8-progress)*3.9);
 let reach=ease(progress*6)*ease((.98-progress)*5);
 const pose=poseFor(u),gait=u===P?u.gait:pose.gait,side=u===P?u.strafe:pose.cant;
 const land=u.land||0,phase=u===P?sway*1.36:pose.stride;
 const moving=gait*pose.moveZ,brace=(u.duck||0)*.011;
 let kick=clamp(u.flash/.065,0,1),draw=clamp(u.draw/.2,0,1);
 let action=draw*draw*(3-2*draw),shove=kick*kick;
 let drop=action*.32-load*.078+(u.progress>0?.45:0);
 let s=id===4?.88:1,l=id===2?1.16:id===1?.78:1;
 let bob=sin(phase)*gait,heave=cos(phase*2)*gait;
 let x=(id===4?.185:.217)-brace+bob*.007+pose.ax-side*.009+action*.09;
 let y=(id===4?-.17:-.201)+brace-heave*.004-moving*.009+kick*.014-drop+sin(G.clock*2.3)*.002+pose.ay;
 y-=land*.034+clamp(u.vy||0,-7,7)*.002;
 let aim=-.157-load*.36+pose.ax*.78-side*.019+action*.22;
 m.locate(x-load*.035,y,.235-.019*moving-shove*.053+load*.135+action*.055,aim);
 let b=(x,y,z,w,h,d,col,t=0)=>m.box(x*s,y*s,z*l,w*s,h*s,d*l,col,t),r=(a,c,w,col,n=8,v=w)=>m.rod(a.map((x,i)=>x*(i===2?l:s)),c.map((x,i)=>x*(i===2?l:s)),w*s,col,(!gl||settings.quality===0)?(n>=16?12:min(n,6)):n,v*s);
 const kite=isKite(u);
 const black=0x171c22,metal=0x36404a,rail=0x242a30,lit=0x56606a,glove=kite?0x525147:0x383a40,amber=0xffb325,cloth=0xc49480,body=id===3?0x946540:id===2?0x808065:id===1?0x526577:metal;
 r([.09,-.27,-.09],[.02,-.123,.176],.089,cloth,8,.063);
 r([.016,-.118,.14],[0,-.055,.205],.075,glove,7,.061);
 r([.028,-.143,.133],[.015,-.115,.166],.077,kite?0x393930:black,8,.076);
 // Link two chamfered cross sections, with highlights baked into each facet
 // for the software renderer. The GPU also lights each facet from its normal.
 function shell(x,y,z,w,h,d,col,bevel=.012,taper=1,raise=0){
  const half=w*.5,high=h*.5,q=min(bevel,half*.8,high*.8);
  function row(k,a){
   const X=half*k,Y=high*k,Z=(z+a*d*.5)*l,b=q*k;
   return [[b-X,Y],[X-b,Y],[X,Y-b],[X,b-Y],[X-b,-Y],[b-X,-Y],[-X,b-Y],[-X,Y-b]].map(([v,t])=>[(x+v)*s,(y+t+(a>0?raise:0))*s,Z])
  }
  const a=row(1,-1),c=row(taper,1),light=[1.17,1,.76,.62,.57,.75,.98,1.3];
  for(let j=0;j<8;j++){
   const k=(j+1)%8;m.quad(a[j],a[k],c[k],c[j],col,0,light[j]);
   if(j>0&&j<7){m.tri(a[0],a[j],a[k],col,.78);m.tri(c[0],c[j],c[k],col,.92)}
  }
 }
 function reflex(z,y,size){
  // Hollow optic. Both rims and the inside wall remain visible at an angle.
  const sides=gl&&settings.quality>0?20:12;
  const edge=(j,k,t)=>[sin(TAU*j/sides)*size*k,y+cos(TAU*j/sides)*size*k,(z+t)*l];
  for(let j=0;j<sides;j++){
   const a=edge(j,1,0),c=edge(j+1,1,0),d=edge(j,.77,0),e=edge(j+1,.77,0);
   const f=edge(j,.96,.058),g=edge(j+1,.96,.058),h=edge(j,.77,.058),i=edge(j+1,.77,.058);
   m.quad(a,c,e,d,0x374351,0,.87+.24*cos(j*TAU/sides));
   m.quad(a,c,g,f,rail,0,1+.34*cos(j*TAU/sides));
   m.quad(d,e,i,h,0x182531);m.quad(f,g,i,h,lit)
  }
  r([0,y,z+.025],[0,y,z+.032],.0036,0xff5329,6);
  r([-size-.014,y,z+.032],[-size+.012,y,z+.032],.018,black,10);
  r([-size-.017,y,z+.032],[-size-.013,y,z+.032],.013,lit,8);
  b(-size-.018,y,z+.032,.003,.003,.016,black)
 }
 if(id===5){
  let slash=sin(Math.PI*clamp((.4-u.cool)/.29,0,1));
  m.locate(x-.013-slash*.175,y+.01+slash*.065,.33+slash*.18,.32-slash*.91);
  r([.1,-.12,-.17],[0,.003,.02],.071,glove);
  shell(0,.02,.019,.18,.026,.044,lit);
  m.tri([-.038,.023,.04],[.041,.023,.04],[.006,.047,.04],0x435160);
  m.tri([-.038,.023,.04],[-.037,.095,.29],[.006,.047,.04],0x8196a1);
  m.tri([-.037,.095,.29],[.017,.168,.35],[.006,.047,.04],0x627583);
  m.tri([.041,.023,.04],[.006,.047,.04],[.017,.168,.35],0xdee5e1);
  r([-.008,.049,.067],[.005,.131,.282],.005,rail,4,.002);
  r([0,-.01,.017],[.018,-.085,-.06],.03,black,8);
  r([-.042,.021,-.002],[-.042,.021,-.006],.009,amber,6);return
 }
 if(id===4){
  r([-.195,-.266,-.03],[-.055,-.137-.18*pull,.219],.076,cloth,7,.047);
  r([-.065,-.142-.18*pull,.20],[-.035,-.077-.18*pull,.263],.047,glove,6);
  b(0,-.168-.18*pull,.21,.079,.103,.101,rail);
  shell(0,-.103,.21,.084,.194,.122,black);shell(0,0,.292-kick*.062,.097,.092,.338,metal,.021);
  shell(0,.036,.292-kick*.062,.077,.028,.336,0x495566);shell(0,-.055,.347,.079,.036,.217,rail);
  for(let i=0;i<5;i++)b(0,.002,.145+.013*i-kick*.062,.1,.049,.006,black);
  for(let i of [-1,1]){b(i*.029,.056,.157-kick*.062,.023,.032,.033,black);b(i*.029,.058,.138-kick*.062,.008,.009,.004,amber)}
  b(0,.059,.434,.012,.027,.026,black);b(0,.064,.418,.009,.009,.006,amber)
 }else{
  const cycle=id===3?.068*sin(Math.PI*clamp((.68-u.cool)*2.7,0,1)):0;
  let wristY=-.09-.07*reach-.244*pull,wristZ=.495-.21*reach-cycle;
  r([-.245,-.24,-.01],[-.065,wristY,wristZ],.081,cloth,8,.054);
  r([-.102,wristY-.025,wristZ-.08],[-.043,wristY+.015,wristZ+.055],.063,glove,7,.05);
  if(!kite){
   // The watch follows the support wrist through magazine changes.
   r([-.128,wristY-.048,wristZ-.152],[-.109,wristY-.029,wristZ-.094],.07,black,8,.067);
   r([-.148,wristY+.014,wristZ-.122],[-.156,wristY+.03,wristZ-.122],.039,rail,10);
   r([-.156,wristY+.03,wristZ-.122],[-.158,wristY+.034,wristZ-.122],.032,0x101518,10);
   r([-.158,wristY+.035,wristZ-.122],[-.169,wristY+.03,wristZ-.136],.003,0xd3d4cf,4)
  }else{
   r([-.116,wristY-.038,wristZ-.115],[-.1,wristY-.023,wristZ-.072],.066,0x34342e,8,.068);
   r([-.112,wristY-.034,wristZ-.105],[-.103,wristY-.027,wristZ-.082],.069,0x6d6a59);
   b(-.136,wristY+.02,wristZ-.092,.031,.014,.028,0xdb8b4e)
  }
  // A tapered cheek rest, collar and recessed receiver.
  shell(0,-.034,.04,.115,.127,.212,rail,.03,.74,.035);
  shell(0,.009,.098,.105,.079,.134,black,.022,.9,.018);
  shell(0,.013,.131,.114,.102,.027,lit,.026);
  shell(0,-.005,.297,.106,.121,.326,body,.022,.94);
  shell(0,.028,.302,.116,.075,.326,id===1?0x536879:rail,.018,.94);
  shell(0,.05,.315,.084,.037,.369,0x414e57,.013);
  shell(0,-.061,.303,.108,.054,.138,metal,.012,.93);
  const magY=-.136-.244*pull,magZ=.302-.028*pull;
  shell(0,magY,magZ,id===1?.065:.084,.193,.111,black,.011);
  for(let i=0;i<3;i++)b(id===1?-.033:-.043,magY,magZ-.035+.035*i,.006,.137,.014,metal);
  shell(0,magY-.093,magZ,.095,.024,.122,rail,.006);
  const pump=cycle;
  if(id===3){
   r([0,.025,.394],[0,.025,.877],.031,rail,10);
   r([0,-.029,.407],[0,-.029,.814],.025,black);
   r([0,-.028,.442-pump],[0,-.028,.69-pump],.056,0xa06540,10,.049);
   for(let i=0;i<7;i++)r([0,-.028,.47+i*.029-pump],[0,-.028,.482+i*.029-pump],.057-i*.001,0x593929)
  }else{
   shell(0,.001,.56,.103,.093,.258,id===0?0x485665:body,.026,.83);
   shell(0,.051,.54,.074,.026,.249,black,.009);
   for(let i=0;i<5;i++){
    b(-.05+i*.0016,.01,.47+.043*i,.005,.021,.032,black);
    b(-.051+i*.0016,-.007,.47+.043*i,.005,.005,.033,lit)
   }
   r([0,.008,.64],[0,.008,.85],.024,black);
   r([0,.008,.71],[0,.008,.738],.034,metal);
   r([0,.008,id===1?.722:.802],[0,.008,.876],id===1?.042:.034,metal,10);
   for(let i=0;i<3;i++)r([0,.008,.81+i*.022],[0,.008,.818+i*.022],id===1?.043:.036,black)
  }
  const stride=(!gl||settings.quality===0)?2:1;
  for(let i=0;i<(id===3?9:19);i+=stride){
   const z=.15+.027*i;
   b(0,.071,z,.079,.011,.016*stride,0x414b57);
   b(0,.077,z,.065,.003,.015*stride,0x68727a)
  }
  // Inset bolt, latch, selector, fasteners and enamel witness marks.
  shell(-.057,.02,.282,.006,.042,.164,black,.002);
  b(-.061,.022,.28,.005,.018,.123,lit);
  r([-.065,.02,.227-.057*shove],[-.091,.02,.227-.057*shove],.013,rail,8,.016);
  for(let i=0;i<2;i++){
   const z=.158+i*.019;
   b(-.058,.026,z,.005,.039,.008,amber);
   b(-.049,.055,z,.006,.006,.008,amber);
   const f=.194+i*.189;
   r([-.054,-.024,f],[-.058,-.024,f],.01,lit,8);
   r([-.058,-.024,f],[-.059,-.024,f],.005,black,6)
  }
  if(settings.quality&&gl)for(let j=0;j<5;j++)b(-.055,-.018,.232+j*.009,.003,j%2?.009:.014,.004,0xc1c5b9);
  for(let j=0;j<4;j++){
   const z=wristZ+.009+j*.032;
   r([-.072,wristY+.026,z],[-.058,wristY+.091,z],.018,glove,6);
   r([-.058,wristY+.088,z],[-.029,wristY+.115-abs(j-1)*.005,z],.016,kite?cloth:glove,6,.013)
  }
  r([-.077,wristY+.044,wristZ-.041],[-.063,wristY+.102,wristZ+.062],.02,glove,6,.016);
  if(id===2){
   shell(0,.103,.321,.088,.074,.213,black);
   r([0,.154,.108],[0,.154,.533],.055,rail,16);
   r([0,.154,.435],[0,.154,.54],.057,metal,16,.086);
   r([0,.154,.098],[0,.154,.184],.079,black,20);
   for(let j=0;j<3;j++)r([0,.154,.112+.022*j],[0,.154,.12+.022*j],.081,metal,16);
   r([0,.154,.091],[0,.154,.099],.066,0x426b76,20);
   r([0,.154,.089],[0,.154,.092],.059,0x142538,20);
   r([-.028,.18,.088],[-.028,.18,.09],.013,0x527e89,12);
   r([0,.187,.285],[0,.24,.285],.041,black,12);
   r([-.04,.154,.285],[-.091,.154,.285],.038,rail,12)
  }else if(id===3){
   for(let i of [-1,1])shell(i*.03,.086,.191,.018,.036,.046,black,.006);
   b(0,.066,.84,.009,.027,.034,amber)
  }else{
   const z=id===1?.308:.246;
   shell(0,.089,z+.025,.103,.027,.122,black,.008);
   shell(0,.102,z+.024,.087,.031,.081,metal,.008);
   reflex(z,id===1?.131:.141,id===1?.043:.054);
   b(0,.092,z-.037,.036,.006,.006,id===1?0x75dfe2:amber)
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
 const tilt=.041*shove-.28*action-.023*land+.009*heave+.011*moving;
 if(abs(roll)+abs(tilt)>.002){
  const c=cos(roll),a=sin(roll),t=cos(tilt),f=sin(tilt),v=m.data;
  for(let j=0;j<m.used;j+=8){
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
