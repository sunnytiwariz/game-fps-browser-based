// Keep both hands on the weapon throughout the reload. Solve a two-link
// arm in the shoulder/wrist plane with a preferred direction for the elbow.
function bentArm(a,b,pole,upper,lower){
 let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
 const d=max(.0001,Math.hypot(x,y,z));
 x/=d;y/=d;z/=d;
 const along=clamp((d*d+upper*upper-lower*lower)/(2*d),.025,d);
 let i=pole[0]-a[0],j=pole[1]-a[1],k=pole[2]-a[2];
 const dot=i*x+j*y+k*z;
 i-=dot*x;j-=dot*y;k-=dot*z;
 const bend=Math.sqrt(max(.001,upper*upper-along*along))/max(.001,Math.hypot(i,j,k));
 return [a[0]+x*along+i*bend,a[1]+y*along+j*bend,a[2]+z*along+k*bend]
}
// A planted foot moves backward at the rate the body moves forward.
// On the return swing the heel comes up first, then the foot sweeps through.
function footCycle(s,phase,gait,duck,travel,slide){
 let t=(phase/TAU+(s>0?.25:.75))%1;
 const swinging=t<.5;
 if(!swinging)t-=.5;
 const stride=(swinging?-cos(t*TAU):1-4*t)*gait;
 const lift=swinging?sin(t*TAU)*gait:0;
 const stance=1-gait*.79;
 return {
  lateral:stride*slide*.105+s*(.161+.034*stance+.028*duck),
  z:stride*travel*.31-s*(.139*stance+.063*abs(slide)),
  lift:lift*(.163-.08*duck)*(.96+.21*cos(t*TAU)),
  bend:lift*.085+.065*stance,
  turn:slide*.24+s*(.115+.16*stance)+(s>0?.21*stance:0)
 }
}

// Kite | The same articulated mesh is used in the operator room and in the match.
// The chosen lead stays in slot zero. Alternate both rigs in every bot pair.
function isKite(u){return !!u && (u.index%2===0 ? u.team===1 : u.team===0)}
const kiteRings={};
function drawKite(m,u,pose,range,mode='match'){
 const stretch=mode==='stretch',relaxed=stretch||mode==='idle';
 const detail=relaxed||u.preview;
 const far=!detail&&range>(!gl||settings.quality===0?5:10);
 const close=gl&&settings.quality>0&&range<4.5;
 const tiny=!detail&&!close,n=detail?10:tiny?5:7;
 const ink=0x19191f,metal=0x96979a,web=0x37363a,strap=0x29282d,olive=0x747564,
       boots=0x414149,top=0x30384c,skin=0xc49480,warm=0xb78576,glove=0x545246,
       hair=0x252b37,tab=0xff9852;
 const clock=G.clock||0, gait=relaxed?0:pose.gait||0, phase=pose.stride||0;
 const duck=relaxed?0:u.duck||0, step=sin(phase)*gait, cant=pose.cant||0;
 const travel=pose.moveZ??1, slide=pose.moveX??0;
 const combat=relaxed?0:1,breath=sin(clock*2.55+(u.index||0)*1.36);
 const twist=step*travel*.064-combat*.044;
 const weight=combat*(1-gait)*.024+step*.026;
 const bob=.004*sin(clock*2.7)+.022*gait*cos(phase*2);
 const drop=.51*duck+bob+.038*combat*(1-duck),
       lean=.066*cant+weight,forward=.099*duck+.047*gait+combat*(.045+.004*breath);
 const kick=clamp((u.flash||0)/.065,0,1), reload=u.load>0&&u.total?sin(Math.PI*u.load/u.total):0;
 const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
 const plus=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
 function rod(a,b,r,c,r2=r,sides=detail?8:5){m.rod(a,b,r,c,tiny?4:detail?sides:min(sides,5),r2)}
 // Build a continuous garment or body part from elliptical cross sections.
 // Each section is [height, half width, half depth, x, z, material to next ring, slope, bend].
 function loft(rows,color,count=n){
  if(!detail)count=min(count,n);
  let table=kiteRings[count];
  if(!table){
   table=kiteRings[count]=[];
   for(let j=0;j<=count;j++){
    let a=j*TAU/count;
    table.push([sin(a),cos(a),.902+.123*cos(a+.46)+.105*sin(a+.6)]);
   }
  }
  let prev;
  for(let i=0;i<rows.length;i++){
   let q=rows[i],ring=[],p=rows[i-1],x=q[3]||0,z=q[4]||0;
   const bend=q[7]||0,dy=q[2]*sin(bend),dz=q[2]*cos(bend);
   for(let j=0;j<=count;j++){
    let a=table[j];
    ring.push([x+q[1]*a[0],q[0]+(q[6]||0)*a[0]+dy*a[1],z+dz*a[1]]);
    if(j&&prev){
     const light=a[2]+clamp((p[1]-q[1])*.95,-.11,.15);
     m.quad(prev[j-1],prev[j],ring[j],ring[j-1],p[5]||color,0,gl ? .94+(light-.9)*.42 : light,1.03);
     if(gl)m.curve(table[j-1],a)
    }
   }
   prev=ring
  }
 }
 // A prism along an arbitrary axis. Width stays perpendicular to the view of the detail.
 function bar(a,b,width,depth,c,side=false){
  let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
  let d=.5*width/(Math.hypot(x,y)||1),h=depth*.5,rx=-y*d,ry=x*d;
  if(side){d=.5*width/(Math.hypot(z,y)||1);rx=-y*d;ry=z*d}
  function corner(p,w,t){return side?plus(p,h*t,ry*w,rx*w):plus(p,rx*w,ry*w,h*t)}
  const A=corner(a,-1,1),B=corner(a,1,1),C=corner(b,1,1),D=corner(b,-1,1),
        E=corner(a,-1,-1),F=corner(a,1,-1),H=corner(b,1,-1),I=corner(b,-1,-1);
  m.quad(A,B,C,D,c,0,1.02);m.quad(E,F,H,I,c,0,.84);m.quad(A,D,I,E,c,0,.65);
  m.quad(B,C,H,F,c,0,.79);m.quad(A,B,F,E,c,0,1.17);m.quad(C,D,I,H,c,0,.59)
 }
 const origin=(x,y,z)=>m.locate(u.x+x*cos(u.yaw)+z*sin(u.yaw),u.y+y,u.z+z*cos(u.yaw)-x*sin(u.yaw),u.yaw);
 if(far)return drawDistant(m,u,pose,true);
 origin(0,0,0);
 if(!relaxed)groundShadow(u,pose);
 const hipX=stretch?.036:lean*.37-.021*step,hipZ=-.102*duck-.047*combat;
 for(let s of [-1,1]){
  const leg=footCycle(s,phase,gait,duck,travel,slide);
  let k=relaxed?0:leg.z,lift=leg.lift+(stretch&&s<0?.046:0);
  let foot=stretch?(s>0?.085:-.32):relaxed?s*.138:leg.lateral;
  let toe=k+(s<0&&stretch?.055:0);
  const ankle=[foot,.269+lift,toe],hip=[s*.083+hipX,.985-drop,hipZ];
  const knee=[lerp(foot,hip[0],.47)+s*.043*duck,.662-drop*.53+lift*.45,.019+k*.52+duck*.246+lift*.37+combat*leg.bend];
  let kx=knee[0],ky=knee[1],kz=knee[2];
  let cuff=mix(ankle,knee,.085);
  // High boots, guard at the toe, three closure straps and amber stitch tabs.
  let turned=stretch&&s<0, angle=turned?-1.13:relaxed?s*.13:leg.turn;
  m.locate(u.x+foot*cos(u.yaw)+toe*sin(u.yaw),u.y+lift,u.z+toe*cos(u.yaw)-foot*sin(u.yaw),u.yaw+angle);
  loft([[.006,.067,.13,0,.053,ink],[.037,.074,.134,0,.053,ink],[.046,.074,.134,0,.053],
    [.077,.067,.126,0,.052],[.105,.056,.072,0,.009],[.161,.05,.058],[.28,.061,.066],[.31,.062,.066]],boots,tiny?5:8);
  if(!tiny){
   loft([[.039,.067,.059,0,.132],[.066,.064,.058,0,.13],[.085,.045,.048,0,.121],[.094,0,0,0,.114]],metal,8);
   for(let j=0;j<3;j++){
    let y=.151+j*.041;
    m.box(0,y,.051+j*.003,.089,.027,.025,web);
    m.box(s*.037,y,.064+j*.003,.009,.021,.004,tab);
   }
  }
  origin(0,0,0);
  const row=(p,rx,rz,c,t,bend)=>[p[1],rx,rz,p[0],p[2],c,t,bend];
  const shin=mix(cuff,knee,.74),thigh=mix(knee,hip,.72);
  const ankleBend=clamp(Math.atan2(toe-kz,ky-ankle[1]),-1.22,1.22);
  const hipBend=clamp(Math.atan2(kz-hipZ,hip[1]-ky),-1.32,1.32);
  const kneeBend=(ankleBend+hipBend)*.5;
  const attached=(p,bend,z)=>plus(p,0,sin(bend)*z,cos(bend)*z);
  loft([row(ankle,.064,.072,strap),row(cuff,.081,.086,0x56554f,s*.009),
   row(mix(cuff,knee,.075),.091,.088,olive,-s*.01,.45*ankleBend),
   row(shin,.075,.077,olive,0,ankleBend),row(knee,.071,.079,olive,0,kneeBend),
   row(mix(knee,hip,.17),.076,.086,olive,0,hipBend*.91),row(thigh,.085,.103,olive,0,hipBend),
   row(hip,.087,.107,olive,0,.47*hipBend),
   row(plus(hip,0,.036,0),.061,.076)],olive,tiny?5:8);
  // Diagonal harness wraps, knife on the right boot, utility case on the left.
  let band=mix(knee,hip,s>0?.61:.57);
  const wrap=(p,w,h,tilt,bend)=>loft([row(p,w,h,strap,tilt,bend),
    row(plus(p,0,.027*cos(bend),-.027*sin(bend)),w,h,web,tilt,bend)],web,8);
  wrap(band,.091,.107,.033*s,hipBend);
  wrap(knee,.08,.087,-s*.018,kneeBend);
  if(!tiny&&duck<.4){
   m.box(band[0]+.018,band[1]+.019,band[2]+.105,.032,.032,.009,metal);
   m.box(band[0]+.018,band[1]+.019,band[2]+.112,.021,.019,.006,strap);
   const a=plus(knee,s*.065,-.025,.03),b=plus(cuff,s*.073,.058,.031);
   m.tri(a,plus(a,.009,0,.005),b,0x44433f);
   m.tri(plus(cuff,0,.035,.09),plus(cuff,s*.037,.035,.079),plus(shin,s*.029,-.029,.078),0x5d5d54);
   m.tri(plus(knee,0,-.05,-.079),plus(knee,.04,-.07,-.068),plus(cuff,-.015,.052,-.089),0x57564d);
  }
  if(s>0){
   let a=plus(knee,.079,.038,.072),b=plus(attached(shin,ankleBend,.043),.058,-.087*cos(ankleBend),.087*sin(ankleBend)),e=plus(a,.032,.081,-.006);
   bar(a,b,.047,.027,strap);rod(a,e,.009,ink);
   bar(plus(a,-.036,.019,0),plus(a,.034,-.015,0),.013,.038,ink);
   m.tri(plus(b,-.023,0,.014),plus(b,.022,0,.014),plus(b,-.018,-.056,.012),web);
  }else{
   let a=plus(attached(band,hipBend,.081),-.059,.049*cos(hipBend),-.049*sin(hipBend)),b=plus(knee,-.06,-.008,.082);
   bar(a,b,.066,.042,strap);
   bar(plus(a,0,.037,0),a,.041,.038,metal);
   bar(plus(a,-.055,.038,0),plus(a,.016,.023,0),.033,.037,web);
   bar(plus(mix(a,b,.25),-.032,0,.022),plus(mix(a,b,.25),.032,0,.022),.013,.009,0x726f66);
  }
 }
 origin(hipX,-drop,hipZ);
 loft([[.914,.075,.069],[.961,.15,.106],[1.025,.165,.117],[1.12,.129,.088]],olive);
 loft([[1.087,.146,.105,0,0,web,-.012],[1.119,.14,.1,0,0,web,-.012]],ink);
 m.box(0,1.103,.104,.048,.036,.013,metal);m.box(0,1.104,.113,.032,.021,.011,strap);
 for(let j of [-1,1]){
  if(!tiny)m.box(j*.079,1.103-j*.006,.088,.018,.047,.022,0x55544e);
  // Crossing webbing on both sides of the hips.
  let a=[.149,1.012,j*.111],b=[-.151,1.068,j*.111];
  bar(a,b,.042,.025,web);
  bar([.156,.934,j*.121],[-.134,1.023,j*.121],.077,.026,strap);
  if(!tiny){
   for(let i=0;i<4;i++){
    let p=mix(a,b,.111+i*.131);
    m.box(p[0],p[1]+.008,j*.127,.021,.006,.005,tab)
   }
   bar([.102,.936,j*.134],[.124,1.006,j*.134],.014,.01,0x6a685f);
   bar([-.025,.994,j*.137],[-.109,1.02,j*.137],.043,.013,0x858589);
   bar([-.034,.967,j*.142],[-.119,.993,j*.142],.011,.009,ink);
  }
 }
 // Holsters occupy opposite hips, keeping the silhouette asymmetric.
 for(let s of [-1,1]){
  let a=[s*.166,1.057,.002],b=[s*.206,s>0?.806:.881,-.014];
  bar(a,b,s>0?.081:.052,.103,strap);
  rod(a,plus(a,s*.032,.072,-.032),.024,web,.017);
  if(!tiny){
   bar(plus(a,0,.039,.015),plus(a,0,-.037,.021),.044,.069,metal);
   for(let t of [.39,.81]){
    let p=mix(a,b,t);
    bar(plus(p,-.039*s,.008,.054),plus(p,.039*s,-.016,.054),.014,.006,0x777366)
   }
  }
 }
 const center=stretch?-.026:lean;
 const base=hipX-center, rear=hipZ-forward;
 origin(center,-drop,forward);
 // Waist, cropped vest and its stand collar. Offsets bridge the hip and chest as she ducks.
 loft([[1.09,.132,.087,base,rear],[1.147,.112,.079,base*.71,rear*.78],
   [1.205,.095,.075,base*.57,rear*.54],[1.281,.112,.088,base*.28,rear*.25],
   [1.32,.117,.087,0,0]],skin);
 loft([[1.259,.116,.092,base*.32,rear*.29,ink],[1.266,.122,.095,base*.32,rear*.29,0x2d2d38],
   [1.297,.126,.104,base*.2,rear*.2,ink],[1.302,.129,.107,base*.2,rear*.2],
   [1.35,.142,.124,0,.016],[1.394,.141,.122,0,.019],[1.451,.137,.088,0,.004],
   [1.478,.101,.073],[1.487,.052,.055]],top);
 rod([0,1.462,0],[0,1.568,.003],.045,warm,.04);
 rod([0,1.462,0],[0,1.519,.002],.06,strap,.052);
 if(!tiny){
  m.tri([-.066,1.453,.083],[.065,1.453,.083],[0,1.411,.131],warm);
  for(let s of [-1,1]){
   rod([s*.065,1.48,.036],[0,1.406,.134],.004,0x7b797b,.003,4);
   bar([s*.087,1.473,-.045],[s*.063,1.436,-.086],.028,.013,metal);
   rod([s*.067+base*.23,1.283,.081+rear*.26],[s*.067+base*.23,1.283,.095+rear*.26],.008,metal);
   m.tri([s*.102,1.313,.079],[s*.049,1.32,.123],[s*.063,1.356,.132],0x272835);
  }
  bar([.006,1.415,.135],[-.026,1.406,.14],.018,.008,metal);
  m.tri([base*.57,1.18,.076+rear*.62],[base*.57+.007,1.188,.076+rear*.62],[base*.57,1.195,.076+rear*.62],0x916357);
  m.tri([0,1.48,-.077],[.004,1.391,-.11],[0,1.323,-.11],ink);
 }
 // The face sits slightly ahead of the skull. Ink strokes lie on the cheek planes.
 const eyelid=stretch||clock%5.2>5.08;
 origin(center+(stretch?.014:0),-drop,forward+.012);
 loft([[1.532,.007,.012,0,.062],[1.548,.04,.039,0,.04],[1.58,.079,.064,0,.025],
   [1.619,.094,.083,0,.012],[1.687,.095,.091],[1.748,.032,.044]],skin);
 if(!tiny||range<9){
  for(let s of [-1,1]){
   let a=[s*.014,1.615,.097],b=[s*.044,1.62,.09],c=[s*.071,1.621,.071];
   if(!eyelid){
    const point=(x,y)=>[s*x,y,.102-.35*x];
    let d=point(.039,1.599),e=point(.055,1.602),f=point(.062,1.617);
    m.quad(a,b,e,d,0xeee4d9);m.tri(b,f,e,0xeee4d9);
    m.tri(a,point(.028,1.599),d,0xf3e9de);
    let pupil=(x,y,h=.004)=>plus(point(x,y),0,0,h);
    m.quad(pupil(.024,1.617),pupil(.05,1.618),pupil(.048,1.605),pupil(.025,1.605),ink);
    m.quad(pupil(.025,1.605),pupil(.048,1.605),pupil(.043,1.599),pupil(.03,1.599),ink);
    m.quad(pupil(.026,1.608,.005),pupil(.047,1.608,.005),pupil(.042,1.6,.005),pupil(.032,1.6,.005),0x9c623f);
    m.tri(pupil(.03,1.609,.006),pupil(.043,1.609,.006),pupil(.037,1.602,.006),ink);
    m.tri(pupil(.026,1.614,.007),pupil(.033,1.614,.007),pupil(.029,1.609,.007),0xfffff5);
    m.tri(e,plus(e,0,-.002,0),f,ink);
   }else{
    a=[s*.014,1.61,.097];b=[s*.044,1.614,.091];c=[s*.071,1.612,.073];
   }
   m.tri(plus(a,0,0,.007),plus(b,0,.005,.007),plus(b,0,-.003,.007),ink);
   m.tri(plus(b,0,.005,.007),plus(b,0,-.003,.007),plus(c,s*.006,.003,.002),ink);
   m.tri(plus(b,0,.001,.007),plus(c,s*.004,.008,.002),plus(c,-s*.011,-.002,.005),ink);
   m.tri([s*.015,1.637,.098],[s*.065,1.644,.073],[s*.052,1.647,.086],0x3a2b28);
   if(detail||close)rod([s*.083,1.587,-.002],[s*.091,1.621,.003],.015,warm);
  }
  m.tri([0,1.598,.09],[.008,1.58,.086],[0,1.584,.104],0xa57060);
  m.tri([0,1.598,.09],[-.008,1.58,.086],[0,1.584,.104],0xd4a58f);
  m.tri([-.008,1.58,.086],[.008,1.58,.086],[0,1.584,.104],0x9f7060);
  if(stretch){
   m.quad([-.018,1.566,.087],[.017,1.565,.087],[.009,1.554,.085],[-.012,1.554,.085],0x4f3032);
   m.tri([-.015,1.565,.089],[-.006,1.565,.089],[-.009,1.557,.089],0xe4cab6);
   m.tri([.014,1.565,.089],[.006,1.565,.089],[.009,1.557,.089],0xe4cab6);
  }else m.tri([-.016,1.562,.087],[.014,1.564,.087],[.002,1.56,.087],0x744b43);
 }
 // Shaggy crown, sideburns, layered fringe and the single flyaway.
 loft([[1.542,.059,.038,0,-.054],[1.593,.108,.07,0,-.048],
   [1.656,.119,.101,0,-.03],[1.706,.119,.122,0,-.014],
   [1.755,.095,.096,0,-.014],[1.778,.053,.056,0,-.011],[1.787,0,0]],hair);
 function lock(a,b,c,width,shade){
  const left=plus(b,-width,0,0),right=plus(b,width,0,0),ridge=plus(b,.004,.001,.017);
  m.tri(a,left,ridge,shade,1.07);m.tri(a,right,ridge,shade,.93);
  m.tri(left,c,ridge,shade);m.tri(ridge,c,right,shade,.89);
  if(!tiny){m.tri(a,b,c,ink);m.tri(left,plus(left,-.003,0,-.001),c,ink)}
 }
 for(let s of [-1,1]){
  lock([s*.054,1.762,.055],[s*.091,1.659,.06],[s*.087,1.552,.054],.022,hair);
  lock([s*.038,1.765,.07],[s*.084,1.692,.07],[s*.136,1.648,.04],.025,0x30313a);
  for(let j=0;j<(tiny?2:5);j++){
   let z=.04-.031*j,tip=s*(.105+.014*sin(j*11)),y=1.577-.039*cos(j*4);
   lock([s*.07,1.738,z],[s*.104,1.64,z],[tip,y,z-.028],.014,hair);
  }
  if(!tiny){
   lock([s*.084,1.741,0],[s*.112,1.688,-.013],[s*.153,1.676,-.016],.021,hair);
   lock([s*.015,1.767,-.024],[s*.065,1.765,-.028],[s*.105,1.784,-.022],.027,hair);
   for(let j=0;j<3;j++){
    let x=s*(.009+j*.03);
    lock([x,1.727,-.117],[x,1.603,-.107+j*.011],[x+s*.013,1.519+j*.012,-.079],.023,0x27282e);
   }
  }
 }
 lock([.025,1.768,.057],[.048,1.685,.098],[.099,1.627,.07],.034,0x30313a);
 lock([.01,1.767,.058],[.022,1.69,.105],[.068,1.642,.087],.028,hair);
 lock([.011,1.768,.055],[-.002,1.678,.108],[-.021,1.622,.104],.033,0x292b32);
 lock([-.025,1.76,.061],[-.05,1.681,.098],[-.079,1.615,.076],.032,0x30313a);
 lock([.009,1.779,-.003],[.004,1.794,-.009],[-.027,1.81,-.007],.009,hair);
 if(detail){
  for(let s of [-1,1]){
   m.tri([s*.016,1.726,.108],[s*.031,1.736,.107],[s*.048,1.723,.098],0x606b7e);
   m.tri([s*.031,1.721,.109],[s*.038,1.733,.107],[s*.056,1.726,.095],0x606168)
  }
 }
 // Place the hands using the same pitch, recoil and reload transform as the weapon.
 origin(center,-drop,forward);
 const id=u.inv?.[u.slot]?.id??0,knife=id===5,pistol=id===4;
 let pitch=clamp(u.pitch||0,-.77,.77)+kick*.086-reload*.49+.024*gait*cos(phase*2)-gait*.125+.007*breath;
 function gun(x,y,z){return [.091+x-.062*reload*z+twist*z*.25,1.423+y*cos(pitch)+z*sin(pitch)-.066*reload-.043*gait+.004*breath,
    .033+z*cos(pitch)-y*sin(pitch)-kick*.039]}
 for(let s of [-1,1]){
  let shoulder=[s*.133,1.427,.004+s*twist],elbow,wrist,palm,fingers;
  if(stretch){
   elbow=s>0?[.227,1.675,.05]:[.064,1.68,-.123];
   wrist=s>0?[.264,1.892,.018]:[.237,1.883,-.017];
   palm=plus(wrist,.049,s>0?.012:.045,s>0?-.014:.026);
   fingers=plus(palm,.046,s>0?.026:-.017,s>0?0:.018);
  }else if(relaxed){
   let swing=.008*sin(clock*2+s);
   elbow=[s*.197,1.195,-.018];wrist=[s*.25,.985,swing];
   palm=plus(wrist,.013*s,-.066,.008);fingers=plus(palm,-.009*s,-.052,.006)
  }else{
   let near=s>0;
   palm=gun(near?0:knife?-.218:-.018,near?-.078:knife?-.126:-.055-.145*reload,
     near?.235:knife?.259:pistol?.256:.455-.116*reload);
   wrist=plus(palm,s*.024,-.03,-.064);
   elbow=near?[.223,1.196+pitch*.141,.077]:[-.188,1.204+pitch*.18,knife?.11:pistol?.16:.224];
   elbow=bentArm(shoulder,wrist,elbow,.268,.231);
   fingers=plus(palm,-s*.032,.012,.036);
  }
  rod(mix(shoulder,elbow,.042),mix(shoulder,elbow,1.025),.047,skin,.03);
  if(tiny)rod(plus(shoulder,-s*.021,.03,0),plus(shoulder,0,-.03,0),.037,skin,.048);
  else{
   const cap=(p,r)=>loft([[-1,0],[-.81,.66],[-.34,.94],[.18,1],[.68,.768],[.91,.44],[1,0]]
     .map(([y,w])=>[p[1]+y*r,w*r,w*r,p[0],p[2]]),skin,8);
   cap(plus(shoulder,-s*.008,0,0),.054);
   cap(elbow,.032)
  }
  const muscle=mix(elbow,wrist,.27);
  rod(elbow,muscle,.031,skin,.036);rod(mix(muscle,elbow,.013),wrist,.036,skin,.022);
  const cuff=mix(wrist,palm,.17);
  rod(mix(elbow,wrist,.906),cuff,.033,glove,.032);
  rod(cuff,palm,.03,glove,.034);
  if(detail){
   rod(mix(elbow,wrist,.914),mix(elbow,wrist,.93),.033,strap);
   for(let j=-1.5;j<2;j++){
    let p=plus(palm,stretch?0:j*.011,stretch?j*.011:0,j*.004);
    let q=plus(fingers,stretch?0:j*.011,stretch?j*.011:0,j*.003);
    rod(p,mix(p,q,.47),.008,glove,.007,4);rod(mix(p,q,.47),q,.007,skin,.005,4)
   }
   rod(plus(wrist,0,0,.021),plus(palm,-.023*s,.001,.024),.012,glove,.009,5);
   let a=mix(shoulder,elbow,.44);
   m.tri(plus(a,s*.026,.024,.037),plus(a,s*.005,-.024,.047),plus(a,s*.011,-.016,.047),0x946554);
  }else rod(palm,fingers,.025,skin,.014)
 }
 if(!relaxed){
  const beam=(x,y,a,b,w,h,c)=>bar(gun(x,y,a),gun(x,y,b),h,w,c,true);
  if(knife){
   rod(gun(0,-.078,.161),gun(0,-.078,.293),.017,strap);
   rod(gun(0,-.132,.291),gun(0,-.036,.291),.009,web);
   m.tri(gun(0,-.056,.291),gun(0,-.103,.291),gun(0,-.049,.526),metal);
  }else{
   const length=[.923,.682,1.104,.951,.397][id]||.9;
   bar(gun(0,-.02,.235),gun(0,-.151,.20),.05,.046,strap,true);
   if(pistol)beam(0,0,.155,length,.051,.067,web);
   else{
    beam(0,-.022,.008,.189,.064,.098,strap);
    beam(0,0,.158,.442,.073,.107,ink);
    beam(0,.055,.176,.432,.064,.019,0x55616f);
    if(!tiny){
     for(let s of [-1,1]){
      beam(.037*s,.003,.203,.331,.008,.033,0x485364);
      beam(.039*s,.012,.174,.193,.01,.051,0xe9a43b)
     }
    }
    rod(gun(0,.002,.412),gun(0,.002,length*.72),.044,id===3?0x885538:web,.033,6);
    if(!tiny){
     for(let j=0;j<3;j++)rod(gun(0,0,.437+j*.023),gun(0,0,.446+j*.023),.046,ink,.045,6);
     if(id<2){
      beam(0,.077,.222,.31,.052,.039,web);
      rod(gun(0,.104,.237),gun(0,.104,.301),.041,ink,.039);
      rod(gun(0,.104,.299),gun(0,.104,.306),.031,0x417988)
     }
     if(id===3)rod(gun(0,-.031,.437),gun(0,-.031,.839),.019,ink)
    }
    if(id!==3){
     const a=gun(0,-.031-reload*.136,.335),b=gun(0,-.194-reload*.136,.377);
     bar(a,b,.074,.055,web,true);
     if(!tiny)bar(mix(a,b,.89),b,.082,.063,ink,true)
    }
    if(id===2)rod(gun(0,.089,.118),gun(0,.089,.417),.042,strap);
    rod(gun(0,0,length*.697),gun(0,0,length),.018,ink);
    rod(gun(0,0,length-.078),gun(0,0,length+.015),.024,web)
   }
   if(kick>0)rod(gun(0,0,length),gun(0,0,length+.368*kick),.093*kick,0xffbf46,.002)
  }
 }
 m.trans=null
}

// Compact shared silhouette for distant players. The joint positions follow
// the near rig. No separate eyes, belts, fingers or hidden clothing layers.
function drawDistant(m,u,p,kite){
 const gait=p.gait||0,phase=p.stride||0,step=sin(phase)*gait;
 const duck=u.duck||0,lean=(p.cant||0)*.066+.026*step+(1-gait)*.024;
 const drop=.51*duck+.021*gait*cos(phase*2)+.038*(1-duck),ahead=.099*duck+.047*gait+.045;
 const ink=0x21232b,skin=0xc49480,cloth=kite?0x747564:0x4c545f;
 const top=kite?0x30384c:0x66717a,hair=kite?0x252933:0x9a999d;
 const rod=(a,b,r,c,t=r)=>m.rod(a,b,r,c,4,t);
 m.locate(u.x,u.y,u.z,u.yaw);
 groundShadow(u,p);
 for(let s of [-1,1]){
  const leg=footCycle(s,phase,gait,duck,p.moveZ??1,p.moveX||0);
  const lift=leg.lift,x=leg.lateral,z=leg.z;
  const hip=[s*.089+lean*.48,.94-drop,-.11*duck],knee=[s*.127+x*.12+s*duck*.057,.526-drop*.42+lift*.45,.041+z*.52+duck*.266+lift*.37+leg.bend];
  rod(hip,knee,.136,cloth,.094);
  rod(knee,[x,.16+lift,z],.098,cloth,.079);
  rod([x,.27+lift,z],[x,.047+lift,z+.015],.083,ink,.078);
  rod([x,.062+lift,z-.046],[x,.061+lift,z+.162],.084,ink,.068)
 }
 const waist=[lean*.5,1.058-drop,-.11*duck],chest=[lean,1.388-drop,ahead];
 m.rod([lean*.5,.904-drop,-.11*duck],waist,.167,cloth,6,.17);
 m.rod(waist,[lean,1.285-drop,ahead],.146,kite?skin:top,6,kite?.114:.205);
 m.rod([lean,1.26-drop,ahead],chest,kite?.138:.202,top,6,kite?.169:.211);
 m.rod(chest,[lean,1.483-drop,ahead],kite?.17:.21,top,6,.089);
 m.rod([waist[0],1.012-drop,waist[2]],waist,.178,ink,6);
 if(!kite)m.box(lean,1.165-drop,ahead*.5+.136,.306,.137,.109,0x373941);
 else rod([-.143+lean,.975-drop,-.1*duck],[.155+lean,1.03-drop,.127-.1*duck],.051,ink);
 m.rod([lean,1.464-drop,ahead],[lean,1.656-drop,ahead+.025],.081,kite?skin:ink,6,.112);
 m.rod([lean,1.637-drop,ahead+.015],[lean,1.748-drop,ahead],.133,hair,6,.075);
 for(let s of [-1,1]){
  const x=lean+s*.093;
  if(kite)m.tri([x,1.666-drop,ahead+.108],[lean+s*.144,1.579-drop,ahead-.068],[x,1.476-drop,ahead+.058],hair);
  else rod([x,1.68-drop,ahead+.072],[x-s*.074,1.68-drop,ahead+.124],.035,ink);
  m.tri([x,1.677-drop,ahead+.068],[lean,1.717-drop,ahead-.061],[x+.083,1.789-drop,ahead-.067],hair)
 }
 const id=u.inv[u.slot].id,load=u.load>0?sin(Math.PI*u.load/u.total):0;
 const pitch=clamp(u.pitch||0,-.77,.77)-.49*load-.125*gait+.09*clamp(u.flash/.065,0,1);
 const gun=(y,z)=>[lean+.091-load*z*.062,1.423-drop+y*cos(pitch)+z*sin(pitch)-.066*load-.043*gait,ahead+.033+z*cos(pitch)-y*sin(pitch)];
 for(let s of [-1,1]){
  let elbow=[lean+s*.222,1.19-drop+pitch*.17,ahead+(s>0?.079:.20)];
  let palm=gun(s>0?-.078:-.06-load*.14,s>0?.235:id>=4?.249:.455-.116*load);
  rod([lean+s*(kite?.131:.182),1.406-drop,ahead],elbow,kite?.061:.085,kite?skin:ink,.048);
  rod(elbow,palm,.055,skin,.036);
  rod(palm,[palm[0],palm[1]+.044,palm[2]+.04],.043,ink)
 }
 if(id===5)m.tri(gun(-.064,.235),gun(-.123,.24),gun(-.055,.53),0xabb9c9);
 else{
  let len=[.923,.682,1.104,.951,.397][id];
  rod(gun(0,id===4?.15:0),gun(0,len*.67),id===4?.041:.067,ink,.045);
  rod(gun(0,len*.65),gun(0,len),.026,ink);
  if(id<3)rod(gun(-.026-load*.13,.332),gun(-.192-load*.13,.378),.043,ink);
  if(id===2)rod(gun(.089,.118),gun(.089,.417),.043,ink);
  if(u.flash>0)rod(gun(0,len),gun(0,len+.33),.087,0xffb933,.002)
 }
 m.trans=null
}

// An inexpensive contact pass for moving feet. The static sun map controls
// whether the body casts a longer shadow or just soft shade under the boots.
function groundShadow(u,pose){
 if(u.preview||u.y>.01)return;
 if(!gl){
  for(let j=0;j<10;j++){
   const a=TAU*j/10,b=TAU*(j+1)/10;
   actor.tri([0,.011,0],[.38*cos(a),.011,.27*sin(a)],[.38*cos(b),.011,.27*sin(b)],0x776e60)
  }
  return
 }
 if(!contacts)return;
 const shadow=(x,z,w,h,alpha)=>{
  contacts.quad([x-w,.016,z-h],[x+w,.016,z-h],[x+w,.016,z+h],[x-w,.016,z+h],0xffffff,0,alpha)
 };
 contacts.locate(u.x,u.y,u.z,u.yaw);
 shadow(0,.02,.54,.39,.26);
 for(const side of [-1,1]){
  const leg=footCycle(side,pose.stride||0,pose.gait||0,u.duck||0,pose.moveZ??1,pose.moveX||0);
  shadow(leg.lateral,leg.z+.045,.146,.264,.49-leg.lift*2)
 }
 const x=Math.floor(u.x*16+512),z=Math.floor(u.z*16+256);
 if(!sunRGBA||sunRGBA[(z*1024+x)*4]>3)return;
 contacts.locate(u.x,u.y,u.z,Math.atan2(.83,.54));
 const height=1-.32*(u.duck||0);
 shadow(0,.56*height,.27,.69*height,.25);
 shadow(0,1.19*height,.36,.59*height,.42);
 shadow(0,1.61*height,.173,.208,.36)
}
