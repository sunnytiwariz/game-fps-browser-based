// Slate • Defender. The signature pose is selected with the shared "stretch" control.
function isSlate(u){return !!u && !isKite(u)}
const slateRings={};
function drawSlate(m,u,pose,range,mode='match'){
 const raised=mode==='stretch',relaxed=raised||mode==='idle';
 const detail=relaxed||u.preview;
 const far=!detail&&range>(!gl||settings.quality===0?5:10);
 const close=gl&&settings.quality>0&&range<4.5;
 const tiny=!detail&&!close,n=detail?14:tiny?5:9;
 const ink=0x161619,black=0x20232d,steel=0x626f7d,cloth=0x525b69,fabric=0x414c5b,
       vest=0x71808b,web=0x303b4b,skin=0xc49480,glove=0x383a40,trim=0x9cabb6;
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
  const start=m.used;
  if(!detail)count=min(count,n);
  let table=slateRings[count];
  if(!table){
   table=slateRings[count]=[];
   for(let j=0;j<=count;j++){
    let a=j*TAU/count;
    table.push([sin(a),cos(a)]);
   }
  }
  let prev;
  for(let i=0;i<rows.length;i++){
   let q=rows[i],ring=[],p=rows[i-1],x=q[3]||0,z=q[4]||0;
   for(let j=0;j<=count;j++){
    let a=table[j];
    ring.push([x+q[1]*a[0],q[0]+(q[6]||0)*a[0],z+q[2]*a[1]]);
    if(j&&prev)m.quad(prev[j-1],prev[j],ring[j],ring[j-1],p[5]||color,0,.98)
   }
   prev=ring
  }
  m.smoothRings(start,count,rows.length)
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
 // A padded pocket follows its attachment points. Beveled corners, a
 // pitched face and a stitched edge keep the carrier readable in profile.
 function pad(top,bottom,width,depth,color,back=false){
  const side=back?-1:1,W=width*.5,D=depth*.5;
  const rim=(pos,scale)=>{
   const [x,y,z]=pos,w=W*scale,d=D*scale;
   return [[-.94,.44],[-.67,.88],[0,1],[.67,.88],[.94,.44],[1,-.58],[.67,-1],[-.67,-1],[-1,-.58]].map(([a,b])=>[x+w*a,y,z+side*d*b])
  };
  const t=rim(top,.8),b=rim(bottom,.84),p=rim(mix(top,bottom,.13),1),q=rim(mix(top,bottom,.865),1);
  for(let i=0;i<9;i++){
   const j=(i+1)%9,light=[.87,.99,1,.79,.72,.77,.84,.73,.84][i];
   m.quad(t[i],t[j],p[j],p[i],color,0,light*1.19);
   m.quad(p[i],p[j],q[j],q[i],color,0,light,.81);
   m.quad(q[i],q[j],b[j],b[i],color,0,light*.64);
   if(i>0&&j){m.tri(t[0],t[i],t[j],color,1.08);m.tri(b[0],b[i],b[j],color,.68)}
  }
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
   [.155,.065,.082],[.21,.068,.084]],black,tiny?6:12);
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
    row(shin,.084,.091,cloth),row(mix(shin,knee,.59),.08,.088,fabric,-s*.011),
    row(mix(shin,knee,.79),.089,.097,cloth,s*.012),row(mix(shin,knee,.83),.086,.094,fabric,s*.016),
    row(knee,.082,.098,cloth),row(mix(knee,hip,.16),.095,.11,fabric,-s*.012),
    row(mix(knee,hip,.48),.107,.122,cloth),row(mix(knee,hip,.82),.108,.127,cloth),row(hip,.1,.124)],cloth,tiny?6:12);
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
   if(s<0)pad(plus(upper,s*.058,.076*duck-.018,.092),plus(lower,s*.061,.039,.091),.113,.068,fabric);
   const crest=plus(knee,0,.048,.081),tip=plus(knee,0,-.059,.075);
   if(duck<.6){
    pad(crest,tip,.121,.044,0x3c4757);
    for(let t of [-1,1])m.tri(plus(crest,t*.037,-.024,.019),plus(tip,0,.041,.023),plus(crest,t*.037,-.034,.019),0x768596)
   }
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
  if(tiny)m.box(s*.193,1.002,-.019,.067,.129,.156,web);
  else pad([s*.189,1.06,-.02],[s*.201,.929,-.012],.078,.155,web);
  m.box(s*.193,1.033,-.018,.077,.034,.153,black);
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
 // The breastplate and the pack lean with the spine.
 const high=[bx*.13,1.403,.143+bz*.13],low=[bx*.38,1.268,.158+bz*.38];
 const packTop=[bx*.1,1.406,-.133+bz*.1],packEnd=[bx*.8,1.083,-.141+bz*.8];
 if(tiny){
  bar(high,low,.225,.042,web);bar(packTop,packEnd,.265,.063,vest)
 }else{
  pad(high,low,.252,.063,0x3b4656);pad(packTop,packEnd,.286,.088,0x505d6b,true);
  const mark=(x,t,z=.033)=>plus(mix(high,low,t),x,0,z);
  for(let s of [-1,1]){
   m.quad(mark(s*.105,.33,.025),mark(s*.074,.21,.031),mark(s*.009,.57),mark(s*.018,.66),0x283140);
   m.tri(mark(s*.062,.32,.037),mark(0,.63,.039),mark(0,.71,.039),0xa9bdc7);
   m.tri(mark(s*.095,.71,.028),mark(s*.042,.87,.033),mark(s*.063,.74,.033),0x677b8b)
  }
  const patch=mix(packTop,packEnd,.19);
  m.box(patch[0],patch[1],patch[2]-.044,.152,.044,.012,web);
  m.box(patch[0],patch[1],patch[2]-.051,.075,.009,.006,trim);
  for(let j=0;j<4;j++){
   const a=mix(packTop,packEnd,.37+.147*j);
   bar(plus(a,-.101,0,-.037),plus(a,.101,0,-.037),.023,.021,web);
   for(let s of [-1,1])m.box(a[0]+.042*s,a[1],a[2]-.05,.016,.025,.009,0x5a6776)
  }
 }
 for(let i=-1;i<=1;i++){
  const recess=abs(i)*.016;
  const a=[i*.095+bx*.52,1.246,.169+bz*.50-recess],b=[i*.094+bx*.83,1.066,.153+bz*.86-recess];
  if(tiny)bar(a,b,.084,.069,web);
  else{
   pad(a,b,.089,.078,web);
   const flap=mix(a,b,.35);
   bar(plus(a,0,-.009,.028),plus(flap,0,.012,.041),.075,.02,0x536072);
   bar(plus(flap,0,.015,.043),plus(flap,0,-.018,.043),.024,.012,ink);
   m.box(flap[0],flap[1],flap[2]+.05,.016,.006,.004,i?trim:0xe7af56);
   for(let s of [-1,1]){
    m.tri(plus(flap,s*.028,.003,.038),plus(b,s*.027,.025,.032),plus(b,s*.033,.029,.03),0x687683)
   }
  }
 }
 for(let s of [-1,1]){
  let a=[s*.137,1.471,0],b=[s*.106,1.372,.157];
  bar(a,b,.062,.052,vest);bar(a,[s*.117,1.355,-.175],.062,.052,vest);
  if(!tiny){
   bar([s*.122,1.419,.106],[s*.116,1.393,.147],.069,.047,fabric);
   for(let t of [.19,.5,.82]){
    let v=mix(a,b,t);
    bar(plus(v,-.03,.009,.01),plus(v,.03,.009,.01),.019,.049,t===.82?0xb1bdc3:0x475567)
   }
   for(let j=0;j<2;j++){
    m.box(s*.171+bx*.58,1.112+j*.058,bz*.61,.054,.04,.198,web);
    m.box(s*.19+bx*.58,1.112+j*.058,bz*.61-.035,.032,.026,.033,trim)
   }
  }
 }
 rod([0,1.448,0],[0,1.572,0],.064,skin,.063);
 loft([[1.423,.104,.107,0,0,ink],[1.456,.108,.101,0,0,web,-.009],[1.47,.094,.095,0,0,0x232b36,.007],[1.49,.082,.086]],ink);
 if(!tiny){
  loft([[1.474,.095,.096,0,0,steel,.007],[1.481,.093,.092,0,0,web,.007],[1.486,.081,.083]],web);
  m.box(0,1.449,.105,.036,.042,.014,web);
  m.box(0,1.449,.115,.019,.012,.006,0xd5a35a)
 }
 // Segmented mask with an inset visor. The center ridge stands proud of
 // the cheek panels, which wrap all the way around to the ear straps.
 const neckX=u.x+lean*cos(u.yaw)+(forward+.019)*sin(u.yaw);
 const neckZ=u.z+(forward+.019)*cos(u.yaw)-lean*sin(u.yaw);
 const glance=relaxed?.043*sin(clock*.89):-.025*step;
 m.locate(neckX,u.y-drop,neckZ,u.yaw-(raised?.32:0)+glance);
 loft([[1.49,.05,.059],[1.544,.083,.077],[1.622,.094,.092],[1.687,.094,.088],[1.734,.063,.068]],0x252c38);
 const nose=[0,1.615,.134],point=[0,1.468,.113];
 for(let s of [-1,1]){
  const p=(x,y,z)=>[s*x,y,z];
  const jaw=p(.069,1.51,.043),temple=p(.097,1.642,.018);
  const corner=p(.081,1.621,.085),cheek=p(.056,1.59,.109);
  const brow=p(.017,1.622,.127),peak=p(0,1.653,.115);
  const fold=p(.028,1.5,.099),vent=p(.05,1.524,.079);
  // Eye cutouts have a black recess, a bright lower rim and a brow shadow.
  m.quad(temple,peak,nose,corner,0x101621);
  m.tri(peak,p(.085,1.655,.084),temple,0x1d2330);
  m.quad(brow,p(.073,1.638,.1),p(.057,1.618,.119),p(.034,1.612,.131),0xb6e6f5);
  m.tri(brow,p(.073,1.638,.102),p(.036,1.616,.133),0xfffaff,1.4);
  m.quad(temple,corner,vent,jaw,0x343d4d);
  m.tri(jaw,fold,vent,0x222d3b);m.tri(fold,point,jaw,0x263141);
  m.quad(nose,p(.032,1.604,.123),cheek,point,0x48576c);
  m.tri(nose,point,p(.008,1.597,.135),0x798799);
  m.tri(point,cheek,fold,0x354153);
  m.quad(cheek,corner,vent,fold,0x3a4759);
  m.tri(p(.032,1.604,.123),corner,cheek,0x627082);
  m.tri(p(.032,1.604,.123),corner,p(.057,1.611,.118),0x1e2938);
  m.tri(corner,p(.057,1.611,.118),p(.076,1.632,.099),0x576980);
  m.tri(temple,corner,p(.076,1.632,.099),0x808da0);
  if(!tiny){
   m.tri(p(.06,1.611,.12),p(.043,1.602,.123),p(.036,1.55,.117),0x121a26);
   m.tri(p(.062,1.603,.113),p(.056,1.597,.117),p(.045,1.562,.113),0x1b2736);
   m.tri(p(.02,1.547,.123),p(.028,1.518,.114),p(.003,1.482,.116),0x374359);
   m.tri(p(.068,1.623,.113),p(.079,1.638,.101),p(.042,1.637,.127),0x192334);
   for(let j=0;j<3;j++){
    const a=p(.084-j*.004,1.584-j*.012,.059),b=p(.072-j*.004,1.562-j*.012,.087);
    m.tri(a,b,plus(a,0,-.008,0),ink)
   }
   rod(p(.087,1.575,.003),p(.099,1.62,.01),.018,skin,.018);
   rod(p(.105,1.586,.016),p(.106,1.611,.019),.008,0x8e5a4f,.009);
   bar(p(.091,1.62,.044),p(.107,1.65,.033),.028,.027,web);
   bar(p(.086,1.587,.006),p(0,1.556,-.097),.017,.021,black);
   bar(p(0,1.556,-.092),p(.032,1.504,-.151),.024,.014,web)
  }
 }
 // Swept, tapered locks with a curved spine and a split specular edge.
 loft([[1.56,.06,.047,0,-.049],[1.631,.094,.095,0,-.014,0x4b5666],[1.679,.107,.106,0,-.011,0x6f7e91],
  [1.727,.101,.105,-.005,-.011,0x9eacbb],[1.758,.073,.079,-.018,-.022],[1.772,0,0,-.034,-.038]],0x939fae);
 function lock(a,b,c,w,col){
  const start=m.used,count=tiny?2:detail?6:3;
  let l=a,r=a,h=a,back=a;
  for(let j=1;j<=count;j++){
   const t=j/count,mid=mix(mix(a,b,t),mix(b,c,t),t),f=w*sin(Math.PI*Math.pow(t,.69));
   const L=plus(mid,-f,-f*.47,-f*.26),R=plus(mid,f,f*.47,f*.26);
   const H=plus(mid,0,f*.25,f*.63),B=plus(mid,0,-f*.37,-f*.59);
   const tone=.66+.54*t;
   m.quad(l,h,H,L,col,0,tone*.88);
   m.quad(h,r,R,H,col,0,tone*1.11);
   m.quad(r,back,B,R,col,0,tone*.91);
   m.quad(back,l,L,B,col,0,tone*.73);
   l=L;r=R;h=H;back=B
  }
  if(!tiny)m.smoothRings(start,4,count+1)
 }
 for(let i=0;i<(tiny?4:7);i++){
  const x=.102-i*.029,z=.071-.005*i,y=1.654+.014*sin(i*.76);
  lock([x,y,z],[x-.005,1.742+.034*sin(i*.81),.121-i*.013],
   [x-.098-.019*cos(i*2),1.795+.027*sin(i*2.4),-.065-i*.006],.034,i%2?0xbac6ce:0x99aabe);
 }
 for(let s of [-1,1]){
  const tuft=(j,y,z,w,c)=>lock([s*.07,1.627+j*.022,z],[s*.132,1.686+j*.019,z-.039],[s*w,y,z-.153],.033,c);
  tuft(0,1.682,.008,.104,0x6b7d90);
  tuft(2,1.746,.032,.131,0x899bae);
  if(!tiny){
   tuft(3,1.789,.046,.105,0xa5b4c9);
   tuft(1,1.71,-.018,.078,0x8495ac);
   lock([.03*s,1.65,-.064],[.045*s,1.72,-.153],[.014*s-.047,1.767,-.182],.054,0x899db1);
   lock([s*.057,1.702,-.043],[s*.04,1.764,-.109],[s*.005-.068,1.808,-.146],.042,0xa9b7ca)
  }
 }
 // Recessed convex lenses, canted outwards with concentric seals and a
 // short sky reflection. All layers follow the local head orientation.
 loft([[1.645,.112,.114,0,-.011,ink],[1.654,.115,.117,0,-.011,web],[1.686,.115,.117,0,-.011,ink],[1.692,.113,.114,0,-.011]],ink);
 m.box(0,1.672,.109,.146,.022,.034,0x253143);
 if(!tiny)m.box(0,1.666,-.132,.057,.047,.023,web);
 for(let s of [-1,1]){
  const lens=(x,y,z)=>[s*(.054+x+.32*z),1.68+y,.114+z-.32*x];
  const sides=tiny?6:detail?24:12;
  const ring=(angle,r,z)=>lens(cos(angle)*r,sin(angle)*r,z);
  const bevel=tiny?[[.042,-.034,ink],[.042,.019,steel],[.033,.022,0x2d6078],[0,.027]] :
    [[.039,-.04,black],[.044,-.02,ink],[.043,.011,0x354154],[.039,.019,0x697c89],[.035,.019,ink],[.031,.016,0x132737],[.024,.022,0x244457],[0,.026]];
  const lensStart=m.used;
  for(let j=1;j<bevel.length;j++){
   const [a,b,col]=bevel[j-1],[c,d]=bevel[j];
   for(let k=0;k<sides;k++){
    const t=k*TAU/sides,v=(k+1)*TAU/sides;
    m.quad(ring(t,a,b),ring(v,a,b),ring(v,c,d),ring(t,c,d),col,0,.94+.26*sin(t))
   }
  }
  if(!tiny){
   m.smoothRings(lensStart,sides,bevel.length);
   m.quad(lens(-.023,.008,.024),lens(-.011,.023,.024),lens(.016,.013,.027),lens(.023,-.007,.024),0x5093ab);
   m.tri(lens(-.021,.012,.026),lens(-.009,.023,.026),lens(.005,.017,.028),0xc3f2fa);
   m.box(s*.11,1.667,.032,.024,.049,.039,steel);
   m.box(s*.112,1.667,.032,.026,.035,.023,ink)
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
  if(s<0){
   let p=plus(mix(shoulder,elbow,.39),-.021,0,.084);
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
  operatorArm(m,shoulder,elbow,wrist,palm,fingers,s,false,detail,tiny,!relaxed)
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
