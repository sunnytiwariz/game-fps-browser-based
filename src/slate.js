// Slate • Defender. The signature pose is selected with the shared "stretch" control.
function isSlate(u){return !!u && !isKite(u)}
const slateRings={};
function drawSlate(m,u,pose,range,mode='match'){
 const raised=mode==='stretch',relaxed=raised||mode==='idle';
 const detail=relaxed||u.preview;
 const far=!detail&&range>(!gl||settings.quality===0?5:10);
 const close=gl&&settings.quality>0&&range<4.5;
 const tiny=!detail&&!close,n=detail?10:tiny?5:7;
 const ink=0x161619,black=0x242429,steel=0x58585a,cloth=0x4c545f,fabric=0x424954,
       vest=0x66717a,web=0x30333c,skin=0xc49480,glove=0x383a40,trim=0x8c8c8c;
 const clock=G.clock||0, gait=relaxed?0:pose.gait||0, phase=pose.stride||0;
 const duck=relaxed?0:u.duck||0, step=sin(phase)*gait, cant=pose.cant||0;
 const travel=pose.moveZ??1, slide=pose.moveX??0;
 const combat=relaxed?0:1,breath=sin(clock*2.55+(u.index||0)*1.36);
 const twist=step*travel*.064-combat*.044;
 const weight=combat*(1-gait)*.024+step*.026;
 const bob=.003*sin(clock*2.6)+.021*gait*cos(phase*2);
 const drop=.51*duck+bob+.038*combat*(1-duck),
       lean=.066*cant+weight,forward=.099*duck+.047*gait+combat*(.045+.004*breath);
 const kick=clamp((u.flash||0)/.065,0,1),reload=u.load>0&&u.total?sin(Math.PI*u.load/u.total):0;
 const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
 const plus=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
 function rod(a,b,r,c,r2=r,sides=detail?8:5){m.rod(a,b,r,c,tiny?4:detail?sides:min(sides,5),r2)}
 // Build a continuous garment or body part from elliptical cross sections.
 // Each section is [height, half width, half depth, x, z, material to next ring, slope].
 function loft(rows,color,count=n){
  if(!detail)count=min(count,n);
  let table=slateRings[count];
  if(!table){
   table=slateRings[count]=[];
   for(let j=0;j<=count;j++){
    let a=j*TAU/count;
    table.push([sin(a),cos(a),.902+.123*cos(a+.46)+.105*sin(a+.6)]);
   }
  }
  let prev;
  for(let i=0;i<rows.length;i++){
   let q=rows[i],ring=[],p=rows[i-1],x=q[3]||0,z=q[4]||0;
   for(let j=0;j<=count;j++){
    let a=table[j];
    ring.push([x+q[1]*a[0],q[0]+(q[6]||0)*a[0],z+q[2]*a[1]]);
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
 if(far)return drawDistant(m,u,pose,false);
 origin(0,0,0);
 if(!relaxed)groundShadow(u,pose);
 const hipX=lean*.37-.021*step,hipZ=-duck*.12-.047*combat;
 for(let s of [-1,1]){
  const leg=footCycle(s,phase,gait,duck,travel,slide);
  const k=relaxed?0:leg.z,lift=leg.lift;
  const foot=relaxed?s*(raised?.173:.157):leg.lateral,toe=relaxed?-s*(raised?.087:.038):k;
  const hip=[s*.098+hipX,.931-drop,hipZ],ankle=[foot,.14+lift,toe];
  const knee=[lerp(foot,hip[0],.47)+s*.066*duck,.523-drop*.41+lift*.47,.035+k*.51+duck*.272+lift*.38+combat*leg.bend];
  const row=(p,rx,rz,col,t)=>[p[1],rx,rz,p[0],p[2],col,t];
  // Reinforced combat boots and crossed laces.
  m.locate(u.x+foot*cos(u.yaw)+toe*sin(u.yaw),u.y+lift,u.z+toe*cos(u.yaw)-foot*sin(u.yaw),u.yaw+(raised&&s>0?.78:relaxed?s*.16:leg.turn));
  loft([[.006,.078,.155,0,.056,ink],[.028,.083,.157,0,.056,web],
   [.039,.081,.155,0,.056],[.076,.077,.141,0,.051],[.099,.073,.106,0,.026],
   [.155,.065,.082],[.21,.068,.084]],black,tiny?6:8);
  if(!tiny){
   loft([[.037,.077,.061,0,.158],[.061,.072,.059,0,.157],[.078,.06,.049,0,.143],[.084,0,0,0,.133]],web,8);
   for(let j=0;j<3;j++){
    let y=.094+.017*j,z=.136-j*.013;
    for(let t of [-1,1])bar([t*.036,y-.006,z],[-t*.036,y+.009,z-.013],.006,.008,steel)
   }
   for(let j=0;j<5;j++)m.box(0,.01,j*.054-.056,.147,.014,.023,ink)
  }
  origin(0,0,0);
  // Stacked ankle pleats, articulated knees, thigh pockets and offset holster.
  const shin=mix(ankle,knee,.67),low=mix(ankle,knee,.156);
  loft([row(ankle,.068,.087,web),row(mix(ankle,knee,.061),.08,.091,fabric,s*.007),
    row(low,.084,.097,cloth,-s*.009),row(mix(low,shin,.14),.075,.086,fabric,s*.003),
    row(shin,.076,.087,cloth),row(mix(shin,knee,.83),.086,.094,fabric,s*.016),
    row(knee,.082,.098,cloth),row(mix(knee,hip,.16),.095,.11,fabric,-s*.012),
    row(mix(knee,hip,.75),.104,.132,cloth),row(hip,.1,.124)],cloth,tiny?6:8);
  const upper=mix(knee,hip,.59),lower=mix(knee,hip,.22);
  if(duck>.15){
   // Horizontal thighs need thickness along Y at the bottom of a crouch.
   rod(hip,knee,.095,cloth,.082);
   rod(knee,low,.078,fabric,.071);
  }
  if(!tiny){
   for(const [p,sign] of [[low,-s],[knee,s],[upper,-s]]){
    const z=p===low?.098:p===knee?.098:.134;
    m.tri(plus(p,-sign*.066,.004,z-.027),plus(p,sign*.035,.023,z),plus(p,-sign*.037,.002,z),0x3c4045);
    m.tri(plus(p,sign*.065,-.013,-z+.016),plus(p,-sign*.031,.023,-z),plus(p,sign*.027,.002,-z),0x414549)
   }
   bar(plus(upper,s*.058,.076*duck-.018,.092),plus(lower,s*.061,.039,.091),.11,.071,fabric);
   bar(plus(upper,s*.001,-.005,.131),plus(upper,s*.113,-.037,.131),.043,.016,steel);
   m.box(upper[0]+s*.063,upper[1]-.036,upper[2]+.14,.016,.013,.006,ink)
  }
  if(s>0){
   for(let p of [upper,lower])loft([row(p,.111,.146,black),row(plus(p,0,.034,0),.111,.146)],black,8);
   let a=plus(upper,.092,.049,.042),b=plus(lower,.099,-.015,.052);
   bar(a,b,.081,.118,black);
   bar(plus(a,.021,.022,-.015),plus(a,.014,.113,-.051),.036,.045,ink);
   if(detail)for(let t of [upper,lower])m.box(t[0]+.065,t[1]+.018,t[2]+.137,.022,.043,.015,web)
  }
 }
 origin(hipX,-drop,hipZ);
 loft([[.83,.082,.11],[.877,.187,.129],[.945,.197,.135],[1.045,.157,.109]],cloth);
 loft([[.973,.191,.139,0,0,black],[1.036,.184,.133]],black);
 m.box(0,1.003,.136,.081,.06,.019,steel);
 m.box(0,1.003,.15,.066,.042,.013,ink);
 for(let s of [-1,1]){
  m.box(s*.193,1.002,-.019,.067,.129,.156,web);
  m.box(s*.193,1.033,-.018,.075,.046,.166,black);
  if(detail)for(let j=1;j<4;j++){
   let a=s*j*.35;
   m.box(.184*sin(a),1.003,-.14*cos(a),.024,.072,.019,steel)
  }
  if(!tiny)for(let j=1;j<5;j++){
   let a=s*j*.317;
   m.box(.184*sin(a),1.003,.14*cos(a),.021,.075,.017,steel)
  }
 }
 origin(lean,-drop,forward);
 const bx=hipX-lean,bz=hipZ-forward;
 loft([[1.011,.163,.123,bx,bz],[1.14,.171,.131,bx*.71,bz*.72],
   [1.29,.197,.141,bx*.42,bz*.41],[1.402,.204,.139],
   [1.46,.143,.105],[1.471,.067,.071]],black);
 loft([[1.054,.182,.145,bx*.88,bz*.9,web],[1.086,.189,.152,bx*.8,bz*.84],
   [1.285,.186,.157,bx*.36,bz*.36],[1.386,.176,.153],[1.419,.14,.126],[1.447,.115,.104]],vest);
 // Carrier panels, three flapped magazine pouches, webbing and twin shoulder straps.
 m.box(0,1.348,.142,.245,.114,.043,fabric);
 m.box(0,1.36,.168,.125,.038,.014,black);
 m.box(0,1.361,.178,.083,.009,.009,trim);
 m.box(0,1.253,-.144+bz*.43,.273,.31,.077,vest);
 m.box(0,1.334,-.185+bz*.43,.177,.071,.01,0x616163);
 for(let i=-1;i<=1;i++){
  let a=[i*.092+bx*.56,1.21,.174+bz*.52],b=[i*.092+bx*.83,1.069,.165+bz*.87];
  bar(a,b,.083,.067,web);
  if(!tiny){
   bar(plus(a,0,.013,.022),plus(a,0,-.041,.036),.089,.028,steel);
   m.box(a[0],a[1]-.043,a[2]+.05,.013,.026,.008,black);
   m.tri([-.11,1.157+.047*i,-.185+bz*.43],[.058,1.171+.047*i,-.185+bz*.43],[-.053,1.159+.047*i,-.185+bz*.43],steel)
  }
 }
 for(let s of [-1,1]){
  let a=[s*.137,1.471,0],b=[s*.106,1.372,.157];
  bar(a,b,.062,.052,vest);bar(a,[s*.117,1.355,-.175],.062,.052,vest);
  if(!tiny){
   bar([s*.122,1.419,.106],[s*.116,1.393,.147],.069,.047,fabric);
   for(let j=0;j<2;j++){
    m.box(s*.171+bx*.58,1.112+j*.058,bz*.61,.054,.04,.198,web);
    m.box(s*.19+bx*.58,1.112+j*.058,bz*.61-.035,.032,.026,.033,trim)
   }
  }
 }
 rod([0,1.448,0],[0,1.572,0],.064,skin,.063);
 rod([0,1.423,0],[0,1.476,0],.098,ink,.081);
 // Sharply pleated mask. Each half extends from brow to a single chin ridge.
 const neckX=u.x+lean*cos(u.yaw)+(forward+.019)*sin(u.yaw);
 const neckZ=u.z+(forward+.019)*cos(u.yaw)-lean*sin(u.yaw);
 m.locate(neckX,u.y-drop,neckZ,u.yaw-(raised?.32:0));
 loft([[1.49,.054,.069],[1.54,.088,.086],[1.629,.096,.098],[1.691,.089,.094],[1.731,.061,.072]],web);
 for(let s of [-1,1]){
  let temple=[s*.094,1.635,.036],edge=[s*.067,1.504,.05],
    nose=[0,1.619,.138],chin=[0,1.471,.115],cheek=[s*.065,1.596,.096];
  m.quad(temple,edge,chin,cheek,web,0,.87);
  m.quad(cheek,chin,nose,[s*.051,1.624,.106],s<0?0x475264:0x39404d);
  m.tri(temple,cheek,[s*.051,1.624,.106],steel);
  m.tri([0,1.644,.121],nose,[s*.051,1.624,.106],ink);
  m.tri(cheek,plus(cheek,-s*.014,.008,.011),plus(chin,s*.007,.037,.008),black);
  m.tri(temple,[0,1.649,.126],nose,ink);
  m.tri([s*.068,1.644,.099],[s*.016,1.635,.128],[s*.045,1.618,.121],ink);
  m.tri([s*.063,1.642,.112],[s*.015,1.635,.132],[s*.042,1.622,.126],0xf9faf5);
  if(!tiny){
   rod([s*.086,1.583,0],[s*.1,1.622,.013],.019,skin,.016);
   bar([s*.097,1.635,0],[s*.117,1.662,.055],.017,.017,web);
   m.tri([s*.049,1.619,.113],[s*.027,1.612,.128],[s*.055,1.534,.108],ink);
   rod([s*.093,1.612,.021],[s*.099,1.633,-.072],.012,black)
  }
 }
 // Asymmetrical swept crest with broad, separated planes of silver hair.
 loft([[1.57,.063,.038,0,-.054],[1.642,.106,.094,0,-.016],[1.702,.104,.111,0,-.009],
  [1.753,.081,.087,-.018,-.008],[1.779,0,0,-.027,-.008]],0x737884);
 function tuft(a,b,c,w,c1){
  const l=plus(b,0,-w,-w),r=plus(b,.008,w,w*.58),ridge=plus(b,-.003,.002,w);
  m.tri(a,l,ridge,c1,.74);m.tri(a,ridge,r,c1,1.09);
  m.tri(l,c,ridge,c1,.83);m.tri(ridge,c,r,c1,1.16);
  m.tri(l,r,c,c1,.7);m.tri(a,r,l,c1,.82);
  if(!tiny)m.tri(a,plus(a,0,.006,.005),c,web)
 }
 for(let j=0;j<(tiny?3:6);j++){
  let z=.088-j*.034,y=1.701+.018*(j%3);
  tuft([.095,y-.03,z*.7],[0,y+.023,z],[-.153+.026*(j%3),y+.082+.009*sin(j*7),z-.072],.03,j%2?0xb3b4b5:0x999ca5)
 }
 for(let s of [-1,1]){
  if(!tiny){
   tuft([s*.035,1.67,.074],[s*.061,1.748,.083],[s*.047-.077,1.792,.05],.024,0x949496);
   tuft([s*.087,1.67,-.042],[s*.066,1.714,-.09],[s*.029-.066,1.753,-.136],.023,0x828287);
   bar([s*.086,1.612,.012],[0,1.552,-.095],.016,.021,black);
   bar([0,1.556,-.092],[s*.032,1.504,-.151],.024,.014,web)
  }
  tuft([s*.097,1.626,-.032],[s*.1,1.65,-.071],[s*.094,1.657,-.133],.017,0x636366);
  if(!tiny)tuft([s*.077,1.635,-.034],[s*.092,1.6,-.06],[s*.079,1.55,-.094],.014,0x666569)
 }
 // Goggles sit above the luminous eyes, with reflective dual lenses and a rear clasp.
 loft([[1.644,.114,.112,0,-.012],[1.688,.113,.117,0,-.012]],ink);
 m.box(0,1.668,.111,.162,.028,.026,black);
 if(!tiny)m.box(0,1.666,-.122,.057,.052,.023,web);
 for(let s of [-1,1]){
  let p=[s*.049,1.68,.088];
  rod(p,plus(p,0,0,.05),.043,ink,.038,10);
  if(!tiny){
   rod(plus(p,0,0,.05),plus(p,0,0,.053),.036,steel,.036,10);
   rod(plus(p,0,0,.054),plus(p,0,0,.057),.031,black,.031,10);
   m.tri(plus(p,.023,.012,.058),plus(p,.001,.026,.058),plus(p,-.02,-.008,.058),0x5f93a8);
   m.box(s*.11,1.666,.007,.015,.057,.042,web)
  }
 }
 origin(lean,-drop,forward);
 const id=u.inv?.[u.slot]?.id??0,knife=id===5,pistol=id===4;
 let pitch=clamp(u.pitch||0,-.77,.77)+kick*.086-reload*.49+.024*gait*cos(phase*2)-gait*.125+.007*breath;
 function gun(x,y,z){return [.091+x-.062*reload*z+twist*z*.25,1.423+y*cos(pitch)+z*sin(pitch)-.066*reload-.043*gait+.004*breath,
    .033+z*cos(pitch)-y*sin(pitch)-kick*.039]}
 for(let s of [-1,1]){
  let shoulder=[s*.189,1.392,.006+s*twist],elbow,wrist,palm,fingers;
  if(raised&&s>0){
   elbow=[.305,1.226,.078];wrist=[.422,1.421,.151];
   palm=[.451,1.482,.177];fingers=plus(palm,.022,.055,.009)
  }else if(relaxed){
   elbow=[s*.283,1.185,-.018];wrist=[s*.31,.968,.044+.009*sin(clock*2+s)];
   palm=plus(wrist,-.013*s,-.073,.022);fingers=plus(palm,-.025*s,-.028,.005)
  }else{
   let near=s>0;
   palm=gun(near?0:knife?-.218:-.018,near?-.078:knife?-.126:-.055-.145*reload,
     near?.235:knife?.259:pistol?.256:.455-.116*reload);
   wrist=plus(palm,s*.024,-.03,-.064);
   elbow=near?[.261,1.164+pitch*.141,.077]:[-.235,1.176+pitch*.18,knife?.11:pistol?.16:.224];
   elbow=bentArm(shoulder,wrist,elbow,.294,.249);
   fingers=plus(palm,-s*.032,.012,.036)
  }
  // Rolled sleeves and the white angular insignia on the left arm.
  let hem=mix(shoulder,elbow,.72);
  rod(plus(shoulder,0,.021,0),hem,.079,black,.067);
  rod(mix(shoulder,elbow,.66),hem,.071,ink,.072);
  rod(plus(shoulder,0,.054,0),plus(shoulder,0,.004,0),.048,black,.078);
  rod(plus(shoulder,-s*.052,.041,0),plus(shoulder,s*.01,.02,0),.047,black,.061);
  if(s<0){
   let p=plus(mix(shoulder,elbow,.39),-.021,0,.073);
   rod(plus(p,0,0,-.021),p,.058,ink,.057,10);
   const mark=(x,y)=>plus(p,x,y,.003);
   if(detail)for(let j=0;j<16;j++){
    let a=j*TAU/16,b=(j+1)*TAU/16;
    m.quad(mark(.042*cos(a),.042*sin(a)),mark(.042*cos(b),.042*sin(b)),mark(.038*cos(b),.038*sin(b)),mark(.038*cos(a),.038*sin(a)),0xebebeb)
   }
   for(let t of [-1,1]){
    m.tri(mark(t*.051,.025),mark(t*.007,-.03),mark(t*.026,-.016),0xe7e7e7);
    m.tri(mark(0,.055),mark(t*.004,-.027),mark(t*.019,-.011),0xf4f4f4)
   }
  }
  rod(mix(shoulder,elbow,.65),plus(elbow,0,-.012,0),.058,skin,.041);
  const muscle=mix(elbow,wrist,.31);
  rod(plus(elbow,0,.009,0),muscle,.044,skin,.053);rod(muscle,wrist,.053,skin,.032);
  rod(mix(elbow,wrist,.88),wrist,.041,black,.044);
  rod(wrist,palm,.043,glove,.047);
  rod(palm,fingers,.046,glove,.037);
  if(detail){
   rod(plus(wrist,0,0,.024),plus(wrist,0,0,.047),.029,ink,.028);
   rod(plus(wrist,0,0,.047),plus(wrist,0,0,.048),.021,steel);
   for(let j=-1.5;j<2;j++){
    let p=plus(palm,j*.018,0,.028),q=plus(fingers,j*.018,0,.025);
    rod(p,mix(p,q,.58),.01,steel,.009,5);rod(mix(p,q,.58),q,.01,skin,.009,5)
   }
   rod(plus(wrist,0,0,.025),plus(palm,-s*.043,0,.031),.018,glove,.014,6);
   m.tri(plus(elbow,-s*.029,.028,.038),plus(muscle,s*.011,.016,.053),plus(muscle,-s*.015,-.023,.052),0x946554)
  }
 }
 if(raised){
  const p=[.454,1.5,.17];
  const point=(x,y)=>plus(p,x*.92+y*.39,y*.92-x*.39,0);
  bar(point(.077,-.09),point(-.055,.065),.048,.041,ink);
  bar(point(.049,.096),point(.049,.029),.009,.024,ink);
  bar(point(.049,.096),point(-.025,.096),.009,.024,ink);
  rod(point(-.086,.03),point(-.086,.088),.018,black);
  bar(point(.068,-.104),point(.095,-.076),.029,.057,web);
  bar(point(-.05,-.031),point(-.05,.193),.062,.058,black);
  bar(point(-.071,-.026),point(-.071,.177),.018,.065,steel);
  bar(point(-.016,.082),point(-.016,.167),.024,.052,web);
  rod(point(-.051,.187),point(-.051,.337),.026,ink);
  rod(point(-.051,.208),point(-.051,.329),.028,web);
  for(let j=0;j<5;j++)bar(point(-.086,.033+j*.008),point(-.062,.037+j*.008),.004,.069,ink)
 }
 if(!relaxed){
  const beam=(x,y,a,b,w,h,c)=>bar(gun(x,y,a),gun(x,y,b),h,w,c,true);
  if(knife){
   rod(gun(0,-.078,.161),gun(0,-.078,.293),.017,black);
   rod(gun(0,-.132,.291),gun(0,-.036,.291),.009,web);
   m.tri(gun(0,-.056,.291),gun(0,-.103,.291),gun(0,-.049,.526),steel);
  }else{
   const length=[.923,.682,1.104,.951,.397][id]||.9;
   bar(gun(0,-.02,.235),gun(0,-.151,.20),.05,.046,black,true);
   if(pistol)beam(0,0,.155,length,.051,.067,web);
   else{
    beam(0,-.022,.008,.189,.064,.098,black);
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
    if(id===2)rod(gun(0,.089,.118),gun(0,.089,.417),.042,black);
    rod(gun(0,0,length*.697),gun(0,0,length),.018,ink);
    rod(gun(0,0,length-.078),gun(0,0,length+.015),.024,web)
   }
   if(kick>0)rod(gun(0,0,length),gun(0,0,length+.368*kick),.093*kick,0xffbf46,.002)
  }
 }
 m.trans=null
}
