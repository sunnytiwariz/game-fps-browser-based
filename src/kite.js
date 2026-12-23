// Kite | The same articulated mesh is used in the operator room and in the match.
// The chosen lead stays in slot zero. Alternate both rigs in every bot pair.
function isKite(u){return !!u && (u.index%2===0 ? u.team===1 : u.team===0)}
const kiteRings={};
function drawKite(m,u,pose,range,mode='match'){
 const stretch=mode==='stretch',relaxed=stretch||mode==='idle';
 const detail=relaxed||u.preview;
 const far=!detail&&range>(!gl||settings.quality===0?5:10);
 const close=gl&&settings.quality>0&&range<4.5;
 const tiny=!detail&&!close,n=detail?14:tiny?5:9;
 const ink=0x19191f,metal=0x96979a,web=0x39404b,strap=0x242932,olive=0x717665,
       boots=0x343a4b,top=0x2e3c54,skin=0xc49480,warm=0xb78576,glove=0x545246,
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
  const start=m.used;
  if(!detail)count=min(count,close?12:n);
  let table=kiteRings[count];
  if(!table){
   table=kiteRings[count]=[];
   for(let j=0;j<=count;j++){
    let a=j*TAU/count;
    table.push([sin(a),cos(a)]);
   }
  }
  let prev;
  for(let i=0;i<rows.length;i++){
   let q=rows[i],ring=[],p=rows[i-1],x=q[3]||0,z=q[4]||0;
   const bend=q[7]||0,dy=q[2]*sin(bend),dz=q[2]*cos(bend);
   for(let j=0;j<=count;j++){
    let a=table[j];
    ring.push([x+q[1]*a[0],q[0]+(q[6]||0)*a[0]+dy*a[1],z+dz*a[1]]);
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
   loft([[.107,.059,.071,0,.009],[.128,.057,.065,0,.004]],strap,8);
   loft([[.251,.061,.069],[.26,.066,.071],[.273,.065,.071]],ink,8);
   for(let j of [-1,1]){
    m.tri([j*.058,.088,.037],[j*.065,.029,.062],[j*.059,.047,-.039],0x656d75);
    m.tri([j*.056,.23,.01],[j*.061,.252,.016],[j*.057,.225,-.02],0x767f8b)
   }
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
  if(!tiny){
   const low=mix(cuff,knee,.127),mid=mix(cuff,knee,.38);
   loft([row(cuff,.085,.09,0x52574c,.011*s,ankleBend),
     row(mix(cuff,knee,.045),.094,.093,0x81836d,.014*s,ankleBend),
     row(low,.089,.09,olive,-.012*s,ankleBend)],olive,8);
   const seam=(p,w,o=0)=>plus(p,s*w,0,o);
   m.quad(seam(low,.091,.009),seam(low,.091,-.003),seam(knee,.076,-.003),seam(knee,.076,.009),0x464c47);
   m.tri(seam(low,.038,.085),seam(low,.06,.074),seam(mid,.038,.072),0x93927b);
   const pad=attached(knee,kneeBend,.092);
   bar(plus(pad,-.04,.018,0),plus(pad,.04,.018,0),.019,.008,0x515866);
   bar(plus(pad,-.025,.018,.005),plus(pad,-.004,.018,.005),.01,.004,tab)
  }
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
  // Continuous slung webbing hugs the hips. Trim follows the same arc.
  const band=(t,y,h=0)=>[.171*t,y-.049*t,j*(.054+.082*Math.sqrt(max(0,1-t*t))+h)];
  const strip=(start,end,bottom,height,depth,col,parts)=>{
   let l=start;
   for(let i=1;i<=parts;i++){
    const r=lerp(start,end,i/parts);
    m.quad(band(l,bottom,depth),band(r,bottom,depth),band(r,bottom+height,depth),band(l,bottom+height,depth),col,0,1-.33*abs(l),1.07);
    l=r
   }
  };
  const slices=tiny?4:10;
  strip(-1,1,.938,.08,.004,strap,slices);
  strip(-1,1,1.018,.045,0,web,slices);
  if(!tiny){
   strip(-1,1,1.014,.011,.008,ink,slices);
   strip(-1,1,.938,.009,.007,ink,slices);
   strip(-.74,-.14,.968,.04,.013,0x80858d,6);
   strip(-.69,-.23,.974,.009,.016,0x3a4352,5);
   strip(.54,.63,.941,.075,.015,0x637079,2);
   for(let i=0;i<4;i++)strip(-.08+i*.164,.008+i*.164,1.043,.006,.008,tab,2);
   for(let i=0;i<3;i++)strip(-.115+i*.085,-.07+i*.085,.965,.023,.016,0x484d57,1)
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
 loft([[1.461,.071,.066,0,0,ink],[1.479,.064,.063,0,0,strap],
  [1.507,.058,.058,0,.001,0x4a5264],[1.514,.059,.059,0,.001,ink],[1.517,.046,.043]],strap);
 if(!tiny){
  m.tri([-.066,1.453,.083],[.065,1.453,.083],[0,1.411,.131],0x151d2b);
  loft([[1.264,.123,.096,base*.32,rear*.29],[1.27,.125,.098,base*.32,rear*.29]],0x596078);
  m.quad([-.025,1.452,-.091],[.025,1.452,-.091],[.024,1.4,-.107],[-.024,1.4,-.107],0x1c2637);
  for(let s of [-1,1]){
   const a=[s*.071,1.487,-.01],b=[s*.084,1.451,.078],c=[s*.034,1.419,.124];
   bar(a,b,.029,.012,0x4d5b6e);
   bar(b,c,.022,.009,0x515b70);
   bar(mix(b,c,.13),mix(b,c,.69),.009,.013,0xb1bbc1);
   bar(c,[0,1.405,.137],.021,.01,ink);
   m.tri([s*.017,1.44,-.098],[0,1.413,-.11],[0,1.437,-.102],tab);
   m.tri([s*.137,1.412,.035],[s*.108,1.45,.063],[s*.082,1.337,.121],0x3e4d67);
   m.tri([s*.136,1.37,.042],[s*.119,1.332,.063],[s*.084,1.313,.097],0x212d42);
   m.tri([s*.132,1.427,-.044],[s*.098,1.395,-.079],[s*.109,1.334,-.063],0x475069);
   bar([s*.087,1.473,-.045],[s*.063,1.436,-.086],.028,.013,metal);
   rod([s*.067+base*.23,1.283,.081+rear*.26],[s*.067+base*.23,1.283,.095+rear*.26],.008,metal);
   m.tri([s*.102,1.313,.079],[s*.049,1.32,.123],[s*.063,1.356,.132],0x272835);
  }
  bar([.021,1.412,.138],[-.021,1.412,.138],.019,.008,0x657383);
  m.tri([-.014,1.417,.144],[.014,1.417,.144],[0,1.401,.145],tab);
  m.tri([base*.57,1.18,.076+rear*.62],[base*.57+.007,1.188,.076+rear*.62],[base*.57,1.195,.076+rear*.62],0x916357);
  m.tri([0,1.48,-.077],[.004,1.391,-.11],[0,1.323,-.11],ink);
 }
 // The nose, lids and lips follow the curvature of the same cheek surface.
 // Width, depth and forward offset are independent along the jaw.
 const head=[
  [1.516,.006,.013,0,.048],[1.521,.024,.03,0,.039],
  [1.534,.044,.053,0,.023],[1.551,.061,.067,0,.015],
  [1.576,.078,.081,0,.007],[1.593,.087,.088,0,.004],
  [1.609,.09,.09,0,.001],[1.624,.092,.091,0,0],
  [1.646,.097,.096,0,-.001],[1.687,.098,.093,0,-.005],
  [1.737,.071,.073,0,-.009],[1.754,.016,.039,0,-.009]
 ];
 const tilt=stretch?.034:combat*(.021*step-.117*reload)+.011*breath;
 const headX=center+(stretch?.014:0);
 m.locate(u.x+headX*cos(u.yaw)+(forward+.012)*sin(u.yaw),u.y-drop,
  u.z+(forward+.012)*cos(u.yaw)-headX*sin(u.yaw),u.yaw+tilt);
 if(tiny)loft([head[0],head[2],head[4],head[7],head[9],head[11]],skin);
 else loft(head,skin,detail?24:12);
 function face(x,y,depth=.0018){
  let j=1;while(j<head.length-1&&head[j][0]<y)j++;
  const a=head[j-1],b=head[j],t=clamp((y-a[0])/(b[0]-a[0]),0,1);
  const r=lerp(a[1],b[1],t),z=lerp(a[4],b[4],t)+lerp(a[2],b[2],t)*Math.sqrt(max(0,1-(x/r)**2));
  return [x,y,z+depth]
 }
 const blink=stretch?1:clamp(1-abs((clock+(u.index||0)*.39)%4.9-4.73)/.082,0,1);
 if(!tiny||range<8){
  for(let s of [-1,1]){
   const at=(x,y,z)=>face(s*x,y,z);
   const line=(t,v,z)=>at(.014+.052*t,1.598+.011*t+v,z);
   const eye=t=>sin(t*Math.PI)**.73;
   const upper=t=>eye(t)*(.0125-.015*blink);
   const lower=t=>eye(t)*(-.009+.0065*blink);
   const cols=detail?10:tiny?3:6;
   for(let j=0;j<cols;j++){
    const a=j/cols,b=(j+1)/cols;
    const edge=(t,offset=0)=>line(t,upper(t)+offset,.004);
    const rim=t=>edge(t,.0015+.003*eye(t)+.002*t);
    if(blink<.98){
     m.quad(edge(a),edge(b),line(b,lower(b),.003),line(a,lower(a),.003),0xfff0dd);
     if(j>cols*.4&&!tiny)m.quad(line(a,lower(a),.0035),line(b,lower(b),.0035),line(b,lower(b)-.0014,.003),line(a,lower(a)-.0014,.003),0x824d43);
    }
    m.quad(edge(a),edge(b),rim(b),rim(a),ink);
    if(!tiny&&j&&j<cols-1){
     const fold=(t,v)=>line(t,upper(t)+.009+v,.002);
     m.quad(fold(a,0),fold(b,0),fold(b,.001),fold(a,.001),0x905944)
    }
   }
   if(blink<.91){
    // Crop the iris against the upper and lower lids during a blink.
    function lens(x,y,rx,ry,z,c){
     let last;
     for(let i=0;i<=cols;i++){
      const a=Math.PI*i/cols,t=x+cos(a)*rx,v=sin(a)*ry;
      const hi=line(t,clamp(y+v,lower(t),upper(t)),z);
      const lo=line(t,clamp(y-v,lower(t),upper(t)),z);
      if(last)m.quad(last[0],hi,lo,last[1],c);
      last=[hi,lo]
     }
    }
    lens(.421,.003,.233,.0128,.005,0x2b1e23);
    if(!tiny){
     lens(.421,-.0006,.187,.0088,.0057,0xb96935);
     lens(.421,.003,.118,.0078,.0063,0x341e1e);
     lens(.421+.085*s,.006,.049,.0024,.0069,0xfff8ed);
     m.tri(line(.33,-.005,.0065),line(.44,-.007,.0065),line(.51,-.004,.0065),0xffb856)
    }
   }
   m.tri(line(.75,upper(.75),.0045),line(.92,upper(.92)+.005,.0045),at(.075,1.615,.003),ink);
   m.quad(at(.014,1.625,.003),at(.049,1.642,.003),at(.05,1.635,.003),at(.017,1.622,.003),0x382634);
   m.tri(at(.049,1.642,.003),at(.05,1.635,.003),at(.072,1.637,.003),0x382634);
   if(!tiny){
    const tip=at(0,1.574,.014);
    m.tri(at(0,1.607,.001),at(.008,1.577,.002),tip,s>0?0xc58e76:0xd6a48a);
    m.tri(at(.008,1.577,.002),at(.011,1.57,.002),tip,0xb4765e);
    m.tri(at(.011,1.57,.002),at(0,1.566,.002),tip,0xa76b58);
    rod([s*.083,1.572,-.002],[s*.091,1.619,.005],.014,warm,.017,7);
    rod([s*.088,1.579,.009],[s*.096,1.582,.016],.005,tab,.004,6);
    m.tri(at(.052,1.58,.002),at(.058,1.584,.002),at(.054,1.578,.002),0x875243)
   }
  }
  const smile=stretch?-.004:.003;
  for(let s of [-1,1]){
   const corner=face(.021*s,1.549+smile+.001*s,.0025);
   m.tri(face(0,1.551,.003),face(s*.007,1.554,.003),corner,0x924e46);
   m.tri(face(0,1.551,.003),face(0,stretch?1.538:1.548,.003),corner,0x542d34);
   m.tri(face(0,stretch?1.538:1.548,.003),face(0,stretch?1.536:1.544,.003),corner,0xb96b5e);
   if(stretch)m.tri(face(.014*s,1.549,.004),face(.006*s,1.55,.004),face(.01*s,1.543,.004),0xffeeda)
  }
 }
 // Swept locks follow a curved spine. The ridge and bevel on each lock
 // are oriented toward the scalp surface, including at the nape.
 loft([[1.548,.055,.037,0,-.056],[1.594,.106,.076,0,-.046],
   [1.649,.116,.099,0,-.033],[1.688,.12,.113,0,-.017],
   [1.729,.11,.11,0,-.014],[1.759,.084,.087,0,-.013],
   [1.778,.048,.06,0,-.01],[1.785,0,0]],hair,detail?16:10);
 const flutter=.007*gait*sin(phase-.45)+.0018*breath;
 function lock(a,b,c,w,shade,angle=0){
  const start=m.used,ca=cos(angle),sa=sin(angle),parts=tiny?2:detail?6:4;
  let last;
  for(let j=0;j<=parts;j++){
   const t=j/parts,h=1-t;
   const point=mix(mix(a,b,t),mix(b,c,t),t);
   const width=w*(.44*h+.85*sin(Math.PI*t)**.76);
   const pt=(q,r)=>plus(point,width*(ca*q+sa*r),flutter*t*t,width*(ca*r-sa*q));
   const row=[pt(-1,-.25),pt(-.28,.28),pt(1,-.18),pt(.06,-.65)];
   if(last){
    m.quad(last[0],last[1],row[1],row[0],shade,0,1.08);
    m.quad(last[1],last[2],row[2],row[1],shade,0,.89);
    if(!tiny){
     m.quad(last[2],last[3],row[3],row[2],hair,0,.64);
     m.quad(last[3],last[0],row[0],row[3],hair,0,.72);
    }
   }
   last=row
  }
  if(!tiny)m.smoothRings(start,4,parts+1)
 }
 for(let s of [-1,1]){
  lock([s*.051,1.762,.043],[s*.124,1.682,.07],[s*.078,1.543,.068],.029,hair,s*.92);
  lock([s*.034,1.768,.062],[s*.102,1.69,.077],[s*.156,1.676,.026],.025,0x303747,s*.8);
  lock([s*.048,1.769,-.041],[s*.14,1.678,-.014],[s*.103,1.528,.021],.028,hair,s*1.4);
  lock([s*.059,1.765,-.017],[s*.132,1.673,-.052],[s*.157,1.628,-.098],.024,0x303746,s*1.85);
  if(!tiny){
   lock([s*.026,1.766,-.067],[s*.141,1.664,-.09],[s*.089,1.536,-.055],.031,hair,s*2.04);
   lock([s*.055,1.761,.014],[s*.109,1.723,.054],[s*.141,1.697,.036],.015,hair,s*.71);
   lock([s*.026,1.771,-.018],[s*.082,1.763,.002],[s*.111,1.788,-.017],.019,0x333d4d,s*.53);
   for(let j=0;j<3;j++){
    const x=s*(.008+j*.032);
    lock([x,1.732,-.106],[x+s*.031,1.63,-.144+j*.014],[x-s*.018,1.506+j*.024,-.081],.028,j%2?hair:0x2b3242,s*(3.13-j*.29))
   }
  }
 }
 lock([.028,1.763,.049],[.077,1.691,.127],[.118,1.642,.063],.033,0x303748,.65);
 lock([.018,1.766,.056],[.025,1.685,.134],[.088,1.623,.077],.034,0x283142,.32);
 lock([.012,1.762,.051],[-.009,1.68,.143],[.028,1.619,.106],.035,0x303747,.09);
 lock([-.014,1.767,.046],[-.03,1.684,.131],[-.084,1.602,.075],.031,0x303747,-.44);
 lock([-.021,1.764,.041],[-.091,1.695,.115],[-.111,1.626,.044],.03,0x252e3c,-.9);
 lock([.007,1.752,-.008],[.003,1.798,-.014],[-.037,1.81,-.01],.011,hair);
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
  operatorArm(m,shoulder,elbow,wrist,palm,fingers,s,true,detail,tiny,!relaxed)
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
