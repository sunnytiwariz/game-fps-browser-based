// Camera-space equipment. All dimensions and action curves are for animation.
function drawOtherHands(){
 const u=watch;if(!u.alive||zoom)return;
 const m=hand,id=u.inv[u.slot].id,low=!gl||settings.quality===0;
 const smg=id===1,scope=id===2,pump=id===3,pistol=id===4,knife=id===5;
 const pose=poseFor(u),gait=(u===P?u.gait:pose.gait)||0,side=(u===P?u.strafe:pose.cant)||0;
 const phase=u===P?sway*1.36:pose.stride,bob=sin(phase)*gait,heave=cos(phase*2)*gait;
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const progress=u.load>0&&u.total?1-u.load/u.total:0,load=sin(progress*Math.PI);
 const pull=ease((progress-.12)*4)*ease((.79-progress)*4);
 const reach=ease(progress*6)*ease((.98-progress)*5);
 const kick=clamp(u.flash/.065,0,1),shove=kick*kick,draw=ease(u.draw/.2);
 const land=u.land||0,advance=gait*pose.moveZ,brace=(u.duck||0)*.011;
 const cycle=u.draw>0?0:sin(Math.PI*clamp((.65-u.cool)*2.34,0,1));
 const bolt=u.draw>0?0:sin(Math.PI*clamp((1.13-u.cool)*1.38,0,1));
 const slash=knife&&!(u.draw>0)?sin(Math.PI*clamp((.4-u.cool)/.32,0,1)):0;
 const x=(pistol?.164:knife?.218:scope?.225:.208)-brace+.008*bob+pose.ax-.009*side+.08*draw-.043*load-.26*slash;
 const y=(pistol?-.158:knife?-.145:scope?-.229:-.186)+brace-.004*heave-.008*advance+kick*.014+.072*load-.32*draw-(u.progress>0?.45:0)+.002*sin(G.clock*2.3)+pose.ay-.032*land-.002*clamp(u.vy||0,-7,7)+.11*slash;
 const z=(pistol?.294:knife?.43:scope?.285:.266)-advance*.019-(pump||scope?.08:.045)*shove+.12*load+.06*draw+.16*slash;
 const aim=(knife?-.33:pistol?-.139:scope?-.149:-.175)-.36*load+.76*pose.ax-side*.018+.22*draw-.81*slash;
 m.locate(x,y,z,aim);
 const dark=0x161c22,ink=0x0d1218,gun=0x303842,steel=0x4d5762,silver=0x89929a;
 const wood=0x7c4227,olive=0x6a704e,black=0x222831;
 const kite=isKite(u),glove=kite?0x555648:0x343945,cuff=kite?0x363933:0x212632,skin=0xc49480;
 const rod=(a,b,r,c,n=8,end=r)=>m.rod(a,b,r,c,low?min(n,6):n,end);
 const block=(a,b,c,d,e,f,col)=>m.box(a,b,c,d,e,f,col);
 // Sweep a rounded, chamfered section between arbitrary profile stations.
 // Each station is [distance,height,half width,half height,corner radius].
 function body(rows,col,mat=17,offset=0){
  let last;
  for(let i=0;i<rows.length;i++){
   const [Z,Y,W,H,B]=rows[i],a=min(B,W*.95,H*.95);
   const p=(dx,dy)=>[offset+dx,Y+dy,Z];
   const cur=[p(a-W,H),p(W-a,H),p(W,H-a),p(W,a-H),p(W-a,-H),p(a-W,-H),p(-W,a-H),p(-W,H-a)];
   if(last)for(let j=0;j<8;j++){
    const k=(j+1)%8;
    m.quad(last[j],cur[j],cur[k],last[k],col,mat,[1.1,1,.79,.65,.58,.72,.89,1.21][j],.93)
   }
   if(!i||i===rows.length-1)for(let j=1;j<7;j++)m.tri(cur[0],cur[j],cur[j+1],col,i?.94:.78);
   last=cur
  }
 }
 function tube(Y,stations,mat=17,sides=low?10:16,X=0){
  const t=ringTable(sides);
  for(let i=0;i<sides;i++){
   const j=(i+1)%sides,pt=([Z,r],k)=>[X+r*t[k*3+1],Y+r*t[k*3],Z];
   const light=.89+.19*t[i*3]-.14*t[i*3+1];
   let a=pt(stations[0],i),b=pt(stations[0],j);
   for(let q=1;q<stations.length;q++){
    const row=stations[q],c=pt(row,i),d=pt(row,j);
    m.quad(a,c,d,b,row[2],mat,light,.99);
    a=c;b=d
   }
  }
 }
 function ring(Y,Z,R,r,depth,col){
  tube(Y,[[Z,r],[Z,R,col],[Z+depth,R,col],[Z+depth,r,black],[Z,r,ink]],17,low?12:22)
 }
 function stud(X,Y,Z,R){
  rod([X+.004,Y,Z],[X,Y,Z],R,steel,8);
  rod([X,Y,Z],[X-.002,Y,Z],R*.6,ink,6)
 }
 function arm(a,b,r,finish){
  const point=t=>a.map((v,i)=>lerp(v,b[i],t));
  rod(point(-.84),point(.56),r*1.08,skin,10,r*.91);
  rod(point(.55),b,r*.91,skin,10,finish);
  rod(point(.71),point(.94),finish*1.23,cuff,10,finish*1.19);
  rod(point(.76),point(.79),finish*1.26,kite?0xac7348:0x626871,10);
  rod(point(.9),b,finish*1.22,glove,9,finish*1.26)
 }
 function support(Y,Z){
  const X=-.069+.021*reach;
  arm([-.276,-.252,-.005],[X,Y,Z],.083,.051);
  rod([X-.016,Y-.013,Z-.036],[X+.031,Y+.016,Z+.099],.062,glove,8,.054);
  for(let i=0;i<4;i++){
   const a=Z+i*.032+.013,h=Y+.075-.006*abs(i-1);
   rod([X,Y+.016,a],[X+.006,h,a],.018,glove,6,.017);
   rod([X+.006,h,a],[X+.042,h+.026,a],.017,kite?skin:glove,6,.014)
  }
  rod([X-.022,Y+.032,Z-.018],[X-.006,Y+.069,Z+.077],.022,cuff,7,.018);
  rod([X-.007,Y+.069,Z+.077],[X+.015,Y+.072,Z+.114],.018,glove,6,.016);
  if(!kite){
   const base=[X-.079,Y+(.252+Y)*-.18+.051,Z*.816];
   const face=[base[0]-.011,base[1]+.018,base[2]];
   rod(base,face,.038,gun,10);
   rod(face,[face[0]-.003,face[1]+.005,face[2]],.032,ink,12);
   rod([face[0]-.015,face[1]+.002,face[2]-.011],[face[0]-.001,face[1]+.009,face[2]+.001],.0024,0xbee8ee,4)
  }
 }
 function grip(Z){
  arm([.112,-.299,-.082],[.017,-.122,Z-.045],.083,.057);
  rod([.016,-.126,Z-.066],[.012,-.076,Z+.012],.065,glove,8,.055);
  for(let i=0;i<3;i++)rod([-.01,-.101-.027*i,Z+.04],[-.044,-.092-.027*i,Z+.018],.015,glove,6);
  rod([-.031,-.086,Z-.029],[-.045,-.056,Z+.047],.019,cuff,7,.016)
 }
 function magazine(Z,width,depth,length,curve){
  const drop=pull*length,base=Z-.035*pull;
  for(let i=0;i<4;i++){
   const y=-.038-drop-length*(i+.5)/4;
   const z=base+curve*((i+.5)/4)**2;
   block(0,y,z,width,length*.27,depth,black);
   for(let k of [-1,1])block(-width*.5,y,z+k*depth*.29,.005,length*.26,.01,gun)
  }
  block(0,-.038-drop-length,base+curve,width+.008,.016,depth+.013,dark)
 }
 let muzzle=.7,bore=0;
 if(smg){
  // Satin upper, hooded front post, rotating rear drum and ribbed handguard.
  muzzle=.766;
  grip(.161);
  body([[-.059,-.046,.051,.073,.027],[.04,-.024,.049,.057,.025],[.097,-.012,.046,.049,.018]],black,0);
  body([[.075,-.023,.05,.061,.017],[.123,-.023,.051,.059,.017],[.41,-.018,.044,.051,.015]],dark);
  tube(.016,[[.069,0],[.071,.039,gun],[.09,.044,steel],[.106,.044,dark],[.118,.041,gun],[.442,.04,gun],[.453,.036,steel],[.485,.032,black]]);
  tube(.03,[[.41,.023],[.47,.023,steel],[.633,.021,gun],[.654,.026,dark],[.678,.026,steel]]);
  body([[.392,-.019,.052,.053,.021],[.433,-.023,.056,.056,.022],[.617,-.012,.044,.041,.019],[.643,-.008,.046,.043,.014]],black,0);
  body([[.293,-.053,.044,.033,.008],[.406,-.053,.044,.036,.008]],gun);
  magazine(.346,.064,.083,.238,.063);
  block(-.048,.004,.275,.009,.019,.273,ink);
  block(-.053,.009,.268,.003,.004,.267,steel);
  block(-.047,-.018,.256,.006,.007,.254,gun);
  for(const z of [.102,.148,.382])stud(-.053,-.038,z,.011);
  body([[.11,.053,.029,.009,.005],[.129,.058,.038,.013,.006],[.2,.058,.035,.013,.008],[.225,.054,.021,.007,.004]],dark);
  rod([0,.064,.165],[0,.083,.165],.034,steel,14,.029);
  ring(.092,.143,.028,.012,.038,gun);
  stud(-.041,.065,.161,.009);
  rod([0,.003,.639],[0,.003,muzzle],.022,dark,12);
  tube(.003,[[.686,.027],[.712,.027,gun],[.722,.022,black],[.742,.024,steel],[muzzle,.024,dark]]);
  body([[.63,.044,.02,.034,.009],[.66,.044,.021,.035,.008]],gun);
  ring(.091,.628,.034,.026,.035,dark);
  block(0,.076,.649,.006,.03,.014,black);
  rod([-.018,.038,.527-.091*load],[-.086,.042,.527-.091*load],.009,steel);
  rod([-.059,.043,.527-.091*load],[-.091,.046,.527-.091*load],.016,black);
  if(!low)for(let j=0;j<6;j++)block(-.043,.028,.173+j*.013,.003,.004,.005,0xb6b5af);
  support(-.087-.028*reach-.221*pull,.464-.14*reach)
 }else if(scope){
  // Olive synthetic stock with a recessed thumb opening and a flared optic.
  muzzle=1.06;bore=.013;
  grip(.195);
  body([[-.092,-.035,.06,.074,.028],[.022,-.019,.063,.065,.022],[.119,-.016,.055,.04,.012],[.204,-.026,.05,.032,.014]],olive,0);
  body([[-.054,.021,.057,.034,.018],[.057,.016,.059,.035,.018],[.119,.004,.045,.02,.01]],0x424835,0);
  body([[-.05,-.114,.046,.029,.012],[.077,-.116,.044,.021,.012],[.205,-.146,.047,.024,.009]],olive,0);
  body([[.146,-.048,.048,.105,.018],[.213,-.05,.054,.105,.025],[.255,-.039,.051,.039,.012],[.447,-.033,.056,.053,.018],[.781,-.02,.045,.032,.009]],olive,0);
  body([[.149,.011,.048,.042,.019],[.437,.011,.048,.042,.016],[.574,.012,.036,.031,.013]],gun);
  tube(.013,[[.534,.036],[.669,.032,gun],[.949,.024,black],[.97,.034,steel],[muzzle,.034,gun]]);
  for(let j=0;j<3;j++)block(-.031,.014,.982+j*.027,.009,.022,.014,ink);
  for(const q of [.245,.408,.671])stud(-.056,-.033,q,.009);
  for(let i=0;i<6;i++)block(-.05,-.007,.496+i*.042,.005,.016,.025,0x282d22);
  magazine(.363,.084,.126,.134,.009);
  for(let j of [.241,.418]){
   block(0,.068,j,.079,.041,.06,dark);
   ring(.122,j-.026,.052,.039,.049,black);
   stud(-.046,.069,j,.009)
  }
  const Y=.122;
  tube(Y,[[.127,.055],[.179,.055,dark],[.216,.04,gun],[.461,.04,black],[.569,.078,gun],[.65,.078,dark],[.665,.08,steel],[.672,.077,black],[.672,0,ink]],17,low?12:24);
  tube(Y,[[.107,.047],[.107,.06,black],[.114,.062,steel],[.167,.062,gun],[.177,.058,black],[.179,.055,steel]],17,low?14:26);
  for(let j of [.124,.14,.156])tube(Y,[[j,.063],[j+.007,.063,dark]],17,low?12:22);
  // Curved glass with a dark central pupil and skylight reflections.
  tube(Y,[[.12,0],[.118,.022,0x0c1820],[.116,.041,0x162e3e],[.112,.046,0x284f60],[.107,.049,ink]],0,low?14:24);
  m.quad([-.036,.14,.11],[-.021,.153,.11],[.006,.162,.11],[.026,.152,.11],0x4a7a87);
  m.tri([-.032,.147,.108],[-.014,.154,.108],[-.029,.146,.108],0xa0c6cf);
  rod([0,Y,.34],[0,.198,.34],.036,black,16);
  rod([0,.185,.34],[0,.213,.34],.042,gun,16);
  rod([0,Y,.339],[-.089,Y,.339],.033,black,12);
  rod([-.064,Y,.339],[-.09,Y,.339],.038,gun,16);
  rod([-.09,Y,.339],[-.091,Y,.339],.026,dark,12);
  if(!low)for(let j=0;j<13;j++){
   const a=j*TAU/13;block(.04*sin(a),.194,.34+.04*cos(a),.003,j%3?.007:.013,.003,0xdacdb3)
  }
  rod([.023,.017,.245-bolt*.086],[.105,.003+.044*bolt,.22-bolt*.086],.013,steel);
  rod([.095,.003+.044*bolt,.22-bolt*.086],[.137,.003+.044*bolt,.22-bolt*.086],.031,dark,10);
  support(-.097-.016*reach-.134*pull,.516-.18*reach)
 }else if(pump){
  muzzle=.975;bore=.022;
  const shift=.117*cycle;
  grip(.164);
  body([[-.106,-.052,.072,.091,.042],[-.022,-.028,.059,.074,.036],[.056,-.029,.044,.059,.029],[.137,-.052,.042,.089,.027],[.178,-.014,.054,.062,.022]],wood,16);
  body([[.156,-.014,.055,.061,.023],[.168,-.012,.057,.062,.023],[.187,-.009,.057,.063,.023],[.383,-.005,.051,.059,.019],[.441,.003,.046,.049,.016]],gun);
  body([[.155,-.014,.056,.063,.021],[.166,-.013,.059,.064,.021]],dark);
  body([[.172,.041,.03,.014,.008],[.215,.044,.033,.014,.008],[.431,.045,.027,.011,.007]],0x414c56);
  for(let j of [.213,.333])stud(-.056,-.031,j,.009);
  block(-.052,.007,.315,.006,.003,.106,steel);
  tube(.022,[[.397,.038],[.477,.038,black],[.494,.034,steel],[.949,.027,gun],[muzzle,.028,black]]);
  rod([0,-.039,.368],[0,-.039,.827],.026,dark,12);
  tube(-.039,[[.782,.03],[.811,.032,gun],[.836,.028,black],[.836,0,steel]]);
  const start=.491-shift;
  tube(-.036,[[start,0],[start,.05,0x67321c],[start+.024,.057,wood],[start+.196,.055,0x90512d],[start+.24,.044,0x763a21],[start+.24,0,wood]],16,low?10:14);
  for(let j=0;j<(low?6:11);j++){
   const q=start+.035+j*(low?.027:.015);
   tube(-.036,[[q,.058],[q+.005,.058,0x562c20],[q+.008,.058,0xaf6e39]],16,low?8:12)
  }
  block(0,.057,.677,.014,.011,.566,dark);
  for(let j=0;j<8;j++)block(0,.052,.468+j*.063,.013,.014,.016,steel);
  rod([0,.062,.943],[0,.069,.943],.005,0xf3a841);
  const feed=sin(progress*3*Math.PI)**2*reach;
  support(-.111-.048*reach-.05*feed,.545-shift-.285*reach);
  if(feed>.05){
   rod([-.026,-.128-.059*feed,.254],[-.026,-.103-.059*feed,.343],.021,0x9d3020);
   rod([-.026,-.133-.059*feed,.241],[-.026,-.128-.059*feed,.257],.022,0xce9957)
  }
 }else if(pistol){
  muzzle=.449;
  grip(.179);
  const slide=kick*.058;
  body([[.109,-.103,.042,.104,.01],[.203,-.109,.041,.091,.01],[.24,-.067,.039,.038,.007]],dark,0);
  body([[.105,-.045,.042,.014,.007],[.215,-.047,.047,.021,.009],[.442,-.047,.039,.017,.005]],black,0);
  body([[.113-slide,0,.045,.039,.008],[.122-slide,.003,.048,.042,.009],[.395-slide,.003,.048,.042,.009],[.442-slide,.002,.041,.038,.009]],gun);
  // Notched rear sight and contrasting luminous inserts.
  block(0,.046,.156-slide,.072,.012,.035,dark);
  for(let s of [-1,1]){
   block(.027*s,.054,.156-slide,.019,.021,.035,ink);
   block(.021*s,.055,.137-slide,.005,.013,.003,0xede9d3)
  }
  block(0,.049,.137-slide,.046,.005,.003,0xede9d3);
  block(0,.053,.391-slide,.014,.018,.021,ink);
  block(0,.053,.379-slide,.007,.007,.003,0xf6d898);
  block(0,.003,.111-slide,.069,.057,.008,black);
  for(let i=0;i<5;i++)block(0,.024-i*.01,.106-slide,.06,.002,.002,steel);
  for(let i=0;i<8;i++){
   const Z=.131+i*.01-slide;
   block(-.048,.003,Z,.004,.058,.005,ink);
   if(!low)block(-.05,.005,Z+.002,.002,.055,.001,steel)
  }
  block(.015,.045,.277-slide,.049,.004,.096,dark);
  block(.015,.047,.277-slide,.043,.003,.084,steel);
  block(-.048,-.04,.213,.014,.012,.03,steel);
  block(-.046,-.041,.251,.011,.011,.013,ink);
  if(kick>0)rod([0,0,.371],[0,0,muzzle],.024,dark,12);
  block(0,-.179-.188*pull,.158,.071,.089,.087,black);
  block(0,-.222-.188*pull,.158,.083,.016,.096,gun);
  support(-.138-.144*pull,.099-.044*pull)
 }else{
  // Polished drop-point blade. Its spine, fuller, bevel and edge each
  // catch the light independently while the wrist sweeps across the view.
  const p=(t,v,d=0)=>[-.29*t+d,.021+.73*t+v,.065+t*.83-v*.81];
  arm([.108,-.261,-.186],[.038,-.101,-.061],.088,.064);
  rod(p(-.225,0),p(.01,0),.032,ink,10,.029);
  rod([.033,-.105,-.067],[.019,-.021,.034],.066,glove,9,.064);
  rod([.042,-.112,-.073],[.036,-.097,-.057],.075,cuff,10,.071);
  rod([.004,-.098,-.101],[-.01,-.038,-.029],.019,cuff,7,.023);
  rod([.022,-.081,-.096],[.01,-.025,-.025],.018,cuff,7,.021);
  for(let i=0;i<4;i++){
   const t=-.043-i*.035;
   rod(p(t,-.052,-.021),p(t,.011,-.036),.019,glove,7,.018);
   rod(p(t,.011,-.036),p(t,.025,-.006),.018,kite?skin:cuff,7,.016)
  }
  rod(p(-.102,.034,-.016),p(-.025,.043,.004),.023,glove,8,.019);
  rod(p(-.018,-.081),p(-.018,.059),.012,steel,8,.014);
  rod(p(-.036,0),p(.008,0),.036,dark,10);
  const profile=[[.002,.035,-.031],[.036,.035,-.039],[.184,.032,-.038],[.236,.024,-.031],[.281,.015,-.019],[.325,.008,.008]];
  let old;
  for(let [t,a,b] of profile){
   const row=[p(t,a,.001),p(t,a-.004,-.004),p(t,lerp(a,b,.51),-.009),p(t,lerp(a,b,.81),-.004),p(t,b,.001)];
   if(old)for(let j=0;j<4;j++)m.quad(old[j],row[j],row[j+1],old[j+1],[silver,gun,steel,0xd5dde1][j],17,1,.92);
   old=row
  }
  m.quad(p(.047,.017,-.01),p(.213,.017,-.01),p(.207,.009,-.01),p(.038,.007,-.01),dark);
  for(let i=0;i<5;i++)rod(p(.033+i*.014,.033),p(.041+i*.014,.033),.004,ink,4)
 }
 if(!knife&&kick>.26){
  for(let j=0;j<(low?3:6);j++){
   const a=TAU*j/(low?3:6)+u.inv[u.slot].rounds;
   rod([0,bore,muzzle],[sin(a)*.08*kick,bore+cos(a)*.106*kick,muzzle+.15*kick],.031,0xffad42,3,.001)
  }
  rod([0,bore,muzzle],[0,bore,muzzle+.26*kick],.047,0xfff5bd,5,.001)
 }
 const roll=.041*side-.026*bob-.54*load+.35*draw+pose.ax*1.8-.32*slash;
 const tilt=(pistol?.148:pump?.105:.068)*shove-.28*draw-.025*land+.009*heave+.012*advance;
 if(abs(roll)+abs(tilt)>.001){
  const c=cos(roll),s=sin(roll),t=cos(tilt),f=sin(tilt),v=m.data;
  for(let j=0;j<m.used;j+=8){
   const dx=v[j]-x,dy=v[j+1]-y,dz=v[j+2]-.32,h=dy*t+dz*f;
   v[j]=x+c*dx-s*h;v[j+1]=y+s*dx+c*h;v[j+2]=.32+dz*t-dy*f
  }
 }
}
