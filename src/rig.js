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

// Sweep one cross section through the upper arm, elbow and forearm. The
// bend plane is shared by all rings, so the seam never flips at the joint.
function operatorArm(m,shoulder,elbow,wrist,palm,fingers,side,kite,detail,tiny,active){
 const skin=0xc49480,glove=kite?0x505143:0x303742,strap=0x20252d,trim=kite?0xef9f58:0x9fb8c9;
 const n=tiny?5:detail?12:8;
 const unit=v=>{
  const f=1/(Math.hypot(v[0],v[1],v[2])||1);
  return [v[0]*f,v[1]*f,v[2]*f]
 };
 const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
 const off=(p,v,k)=>[p[0]+v[0]*k,p[1]+v[1]*k,p[2]+v[2]*k];
 const upper=unit(diff(elbow,shoulder)),lower=unit(diff(wrist,elbow));
 let normal=cross(upper,lower);
 if(Math.hypot(...normal)<.003)normal=cross(upper,abs(upper[0])<.9?[1,0,0]:[0,0,1]);
 const axis=unit(normal),circle=ringTable(n);
 let prev=null,levels=0,start=m.used;
 function section(p,tangent,r,w,color,brightness=1){
  const radial=cross(axis,tangent),row=[];
  for(let j=0;j<n;j++){
   const x=circle[j*3+1]*r,y=circle[j*3]*w;
   row.push([p[0]+axis[0]*x+radial[0]*y,p[1]+axis[1]*x+radial[1]*y,p[2]+axis[2]*x+radial[2]*y])
  }
  if(prev)for(let j=0;j<n;j++){
   const k=(j+1)%n;
   m.quad(prev[j],prev[k],row[k],row[j],color,0,brightness)
  }
  prev=row;levels++
 }
 const a=t=>mix(shoulder,elbow,t),b=t=>mix(elbow,wrist,t);
 if(kite){
  section(off(shoulder,upper,-.054),upper,0,0,skin);
  if(!tiny)section(off(shoulder,upper,-.048),upper,.023,.024,skin);
  if(!tiny)section(off(shoulder,upper,-.037),upper,.038,.039,skin);
  section(a(.014),upper,.053,.055,skin);
  section(a(.165),upper,.048,.05,skin);
  if(!tiny)section(a(.316),upper,.04,.043,skin);
  section(a(.51),upper,.039,.045,skin);
  section(a(.817),upper,.031,.035,skin);
 }else{
  // Shaped sleeve cap, folded hem and inner lining. The top narrows into
  // the shoulder strap, closing the seam even with the pistol held high.
  const sleeve=0x242936,band=0x181d26;
  section(off(shoulder,upper,-.073),upper,0,0,sleeve);
  section(off(shoulder,upper,-.056),upper,.052,.057,sleeve);
  section(a(.012),upper,.084,.088,sleeve);
  section(a(.201),upper,.089,.091,sleeve);
  section(a(.486),upper,.08,.082,sleeve);
  if(!tiny)section(a(.559),upper,.075,.079,sleeve);
  section(a(.629),upper,.079,.081,sleeve);
  section(a(.66),upper,.074,.076,0x394151);
  section(a(.714),upper,.074,.076,band);
  section(a(.719),upper,.057,.062,band);
  m.smoothRings(start,n,levels);
  start=m.used;levels=0;prev=null;
  section(a(.666),upper,.058,.06,skin);
  section(a(.722),upper,.054,.061,skin,.8);
  section(a(.853),upper,.046,.048,skin);
 }
 const r=kite?.031:.042;
 section(a(.942),unit(mix(upper,lower,.22)),r*1.06,r,skin);
 section(elbow,unit(mix(upper,lower,.5)),r*1.055,r*.96,skin);
 section(b(.082),unit(mix(upper,lower,.8)),r*1.03,r,skin);
 section(b(.274),lower,r*1.16,r*1.24,skin);
 if(!tiny)section(b(.45),lower,r*1.08,r*1.15,skin);
 section(b(.79),lower,r*.85,r*.78,skin);
 section(wrist,lower,r*.81,r*.69,skin);
 m.smoothRings(start,n,levels);
 const width=kite?.032:.042;
 const tube=(a,b,w,c,w2=w,sides=tiny?4:7)=>m.rod(a,b,w,c,sides,w2);
 tube(b(.851),b(.992),width*1.04,strap,width*.99);
 tube(b(.974),palm,width*.93,glove,width*1.05);
 tube(palm,fingers,width,glove,width*.72);
 if(tiny)return;
 tube(b(.866),b(.89),width*1.07,trim);
 tube(b(.931),b(.971),width*1.04,glove);
 if(!kite&&side<0){
  const center=b(.915),face=off(center,[1,0,0],-width*1.15);
  tube(center,face,.029,strap,.027,10);
  tube(face,off(face,[1,0,0],-.003),.023,0x58798a,.021,10)
 }
 // Curl the fingers in towards the grip. Keep the thumb on the opposing side.
 const span=unit(diff(fingers,palm)),across=active?(side<0?[0,0,1]:[0,1,0]):axis;
 const thumb=off(palm,across,width*.67);
 tube(off(wrist,across,width*.55),thumb,width*.39,glove,width*.34,5);
 tube(thumb,off(thumb,span,width*.82),width*.34,glove,width*.25,5);
 if(!detail)return;
 for(let j=0;j<4;j++){
  const d=(j-1.5)*width*.406;
  const base=off(mix(palm,fingers,.55),across,d);
  const knuckle=off(off(fingers,across,d),span,width*(j===0?.16:.31));
  const curl=active?[0,side<0?.85:0,side>0?.96:.23]:span;
  const tip=off(knuckle,curl,width*(j===0?.43:.64));
  tube(base,knuckle,width*.238,glove,width*.216,5);
  tube(knuckle,tip,width*.214,kite?skin:strap,width*.167,5)
 }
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
