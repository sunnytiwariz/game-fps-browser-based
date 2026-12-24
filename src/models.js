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
// The AK is one rigid, reusable view mesh. Bake the shaped walnut, steel
// pressings and iron sights once per detail level, then animate the other
// pieces independently. All coordinates are in first-person model space.
const rifleMeshes=[];
function rifleBody(low){
 if(rifleMeshes[+low])return rifleMeshes[+low];
 const m=new Batch(),wood=16,steel=17;
 const blue=0x363c42,black=0x181c20,edge=0x737b80,walnut=0x9d4923;
 const box=(x,y,z,w,h,d,col)=>m.box(x,y,z,w,h,d,col,steel);
 const tube=(a,b,r,col,n=8,r2=r)=>m.rod(a,b,r,col,low?min(n,6):n,r2);
 // Each ring follows the silhouette. A to B runs along the stock grain.
 function sweep(rings,color,tile,cap=true){
  const n=rings[0].length;
  for(let i=1;i<rings.length;i++){
   const a=rings[i-1],b=rings[i];
   for(let j=0;j<n;j++){
    const k=(j+1)%n;
    m.quad(a[j],b[j],b[k],a[k],color,tile,.94+.15*cos(TAU*(j+.5)/n),.96)
   }
  }
  if(cap){
   const a=rings[0],b=rings[rings.length-1];
   for(let j=2;j<n;j++){
    m.tri(a[0],a[j-1],a[j],color,.65);
    m.tri(b[0],b[j-1],b[j],color,.74)
   }
  }
 }
 function shaped(keys,c,tile){
  sweep(keys.map(([z,y,x,h])=>[[-.54*x,y+h,z],[.54*x,y+h,z],[.9*x,y+h*.7,z],[x,y+.12*h,z],
   [.91*x,y-h*.56,z],[.59*x,y-h,z],[-.59*x,y-h,z],[-.91*x,y-h*.56,z],[-x,y+.12*h,z],[-.9*x,y+h*.7,z]]),c,tile)
 }
 function panel(x,points,c,k=1){
  const v=points.map(([z,y])=>[x,y,z]);
  for(let j=2;j<v.length;j++)m.tri(v[0],v[j-1],v[j],c,k)
 }
 // Sloped comb and narrow wrist, accented with a dark buttstock tenon.
 shaped([[-.15,-.042,.061,.078],[-.025,-.031,.054,.063],[.065,-.025,.043,.046],[.119,-.029,.047,.048]],walnut,wood);
 box(0,.016,.072,.026,.006,.094,blue);
 tube([0,.019,.061],[0,.022,.061],.008,black);
 box(0,.023,.061,.003,.001,.01,edge);
 // Lower receiver, magazine well, safety and stamped left-side recesses.
 box(0,-.018,.272,.09,.086,.331,blue);
 box(0,-.056,.265,.094,.014,.309,black);
 box(0,.013,.269,.095,.011,.33,black);
 box(0,.02,.271,.097,.004,.327,0x64676a);
 box(0,-.024,.436,.097,.078,.026,0x2b3036);
 panel(-.0455,[[.238,.002],[.271,.009],[.332,.009],[.355,.003],[.342,-.012],[.268,-.014],[.239,-.009]],0x14181b);
 panel(-.046,[[.241,-.006],[.271,.001],[.341,.002],[.336,-.006],[.28,-.01]],0x43484b);
 panel(-.046,[[.12,-.011],[.133,-.018],[.231,-.023],[.22,-.011]],0x272e33);
 if(!low){
  for(const [z,y] of [[.129,.002],[.139,-.044],[.187,-.006],[.214,-.033],[.381,-.037],[.412,-.038],[.403,.002]]){
   tube([-.045,y,z],[-.05,y,z],.0085,0x53585c,9,.006);
   tube([-.05,y,z],[-.051,y,z],.0054,blue,7,.004)
  }
  // Small inspection stamp and broken wear along the visible rail.
  const v=(z,y)=>[-.046,y,z];
  for(const [a,b] of [[v(.361,-.004),v(.37,.009)],[v(.37,.009),v(.379,-.004)],[v(.379,-.004),v(.361,-.004)]])tube(a,b,.0009,0xa8a9a4,3);
  for(let j=0;j<8;j++)box(-.0456,-.034,.242+j*.007,.002,.004+j%3*.002,.002,0xa1a19b);
  for(let i=0;i<9;i++){
   let z=.124+.031*i;
   m.tri([-.0486,.019,z],[-.0486,.021,z+.016],[-.0486,.019,z+.022],0x969998)
  }
 }
 // A domed cover, rolled lower edge, rear catch and pressed ribs.
 const steps=low?8:16;
 function dome(z,r,h){
  const row=[];
  for(let j=0;j<=steps;j++){
   const t=Math.PI*j/steps;
   row.push([-r*cos(t),.021+h*sin(t),z])
  }
  return row
 }
 const cover=[dome(.107,.038,.036),dome(.119,.046,.043),dome(.382,.045,.041),dome(.411,.041,.037)];
 function roof(a,b,col){
  for(let j=0;j<steps;j++){
   const hi=sin((j+.5)*Math.PI/steps);
   m.quad(a[j],b[j],b[j+1],a[j+1],col,steel,.83+.32*hi)
  }
 }
 for(let j=0;j<steps;j++)m.tri([0,.021,.107],cover[0][j],cover[0][j+1],0x23292d);
 for(let j=0;j<3;j++)roof(cover[j],cover[j+1],j===0?0x51565a:0x38404a);
 for(let i=0;i<3;i++){
  const z=.143+i*.079;
  const a=dome(z,.0458,.0429),b=dome(z+.004,.0486,.0455),c=dome(z+.012,.0486,.0455),d=dome(z+.016,.0456,.0419);
  roof(a,b,0x21262b);roof(b,c,0x4a5056);roof(c,d,0x777e84)
 }
 box(0,.038,.106,.03,.023,.017,black);
 box(0,.039,.098,.024,.016,.012,0x525960);
 for(let j=0;j<3;j++)box(0,.034+j*.005,.091,.022,.002,.002,0x242a31);
 // The notch is open, so the sight line stays legible against bright sky.
 box(0,.039,.433,.076,.052,.079,0x252b30);
 box(0,.069,.428,.046,.013,.11,0x454d52);
 box(0,.077,.428,.022,.004,.088,0x171b1d);
 for(const s of [-1,1]){
  box(s*.021,.083,.379,.027,.022,.014,black);
  box(s*.021,.094,.379,.027,.002,.014,edge);
  box(s*.022,.077,.439,.021,.013,.018,0x5e666d);
  if(!low)for(let j=0;j<5;j++)box(s*.013,.078,.395+j*.008,.009,.001,.002,0xa8aa9f)
 }
 // Two distinct wood profiles and the dark vent line between them.
 shaped([[.442,-.013,.042,.044],[.478,-.017,.053,.046],[.581,-.016,.049,.041],[.648,-.011,.041,.035],[.673,-.01,.039,.034]],0xaa4d22,wood);
 shaped([[.47,.042,.03,.018],[.493,.044,.04,.023],[.604,.045,.038,.023],[.649,.045,.031,.018]],0xb95a29,wood);
 tube([0,.032,.454],[0,.032,.696],.023,black);
 for(const z of [.464,.657]){
  box(0,.041,z,.068,.049,.016,black);
  box(0,.066,z,.051,.005,.015,0x52575a)
 }
 for(const z of [.498,.544,.59]){
  panel(-.039,[[z,.019],[z+.004,.03],[z+.032,.03],[z+.036,.019]],0x181516);
 }
 panel(-.052,[[.483,.001],[.497,-.011],[.545,-.016],[.586,-.01],[.59,-.004],[.498,-.004]],0x733618);
 shaped([[.661,-.008,.043,.04],[.678,-.008,.043,.039]],0x30383e,steel);
 // Forward profile. The ears are curved ribbons with an open top.
 tube([0,0,.648],[0,0,.934],.018,0x21262b,12,.015);
 tube([0,-.028,.643],[0,-.028,.897],.0045,0x262d32);
 tube([0,.043,.64],[0,.043,.72],.018,0x353c42,10);
 for(let z of [.684,.714,.758,.862])tube([0,0,z],[0,0,z+.017],.022,black);
 tube([0,.043,.71],[0,0,.768],.017,0x292f34);
 tube([0,0,.735],[0,0,.778],.024,0x31363b);
 tube([0,0,.91],[0,0,.962],.021,blue);
 tube([0,0,.919],[0,0,.924],.022,black);
 box(0,.017,.875,.035,.078,.038,black);
 box(0,.051,.875,.044,.019,.025,blue);
 box(0,.073,.875,.007,.03,.009,black);
 for(let s of [-1,1]){
  const ear=(t,z,k)=>[s*(.011+.016*sin(t))*k,.057+.053*t/1.95,z];
  for(let i=0;i<6;i++){
   const a=.325*i,b=.325*(i+1);
   m.quad(ear(a,.86,1),ear(b,.86,1),ear(b,.86,.74),ear(a,.86,.74),0x15191c);
   m.quad(ear(a,.86,1),ear(b,.86,1),ear(b,.89,1),ear(a,.89,1),0x454f57);
   m.quad(ear(a,.86,.74),ear(b,.86,.74),ear(b,.89,.74),ear(a,.89,.74),0x262c31)
  }
 }
 // Grip and trigger silhouette visible on the reload and equip turns.
 shaped([[.137,-.129,.029,.053],[.195,-.101,.036,.056],[.216,-.079,.032,.035]],0x6a3923,wood);
 tube([0,-.058,.222],[0,-.103,.227],.007,black,5);
 tube([0,-.103,.227],[0,-.105,.283],.006,black,5);
 tube([0,-.105,.283],[0,-.057,.296],.006,black,5);
 return rifleMeshes[+low]=m.data.slice(0,m.used)
}
function drawHands(){
 const u=watch;
 if(!u.alive||zoom)return;
 if(u.inv[u.slot].id!==0)return drawOtherHands();
 const m=hand,low=!gl||settings.quality===0,kite=isKite(u);
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const p=u.load>0?1-u.load/u.total:0;
 const load=sin(Math.PI*p),reach=ease(p*6)*ease((1-p)*5),pull=ease((p-.16)*3.9)*ease((.78-p)*4);
 const pose=poseFor(u),gait=u===P?u.gait:pose.gait,side=u===P?u.strafe:pose.cant;
 const land=u.land||0,phase=u===P?sway*1.36:pose.stride;
 const moving=gait*pose.moveZ,brace=(u.duck||0)*.01;
 const kick=clamp(u.flash/.065,0,1),shove=kick*kick,action=ease(u.draw/.205);
 const bob=sin(phase)*gait,heave=cos(phase*2)*gait;
 const x=.247-brace+bob*.008+pose.ax-side*.009+action*.09-load*.041;
 const y=-.182+brace-heave*.004-moving*.007+kick*.014+sin(G.clock*2.3)*.002+pose.ay
  -land*.034-clamp(u.vy||0,-7,7)*.002-action*.32+load*.088-(u.progress>0?.45:0);
 const z=.227-.019*moving-shove*.053+load*.108+action*.055;
 const angle=-.198-load*.467+pose.ax*.78-side*.018+action*.22;
 m.locate(x,y,z,angle);
 // Transform the cached triangles directly into the same dynamic hand batch.
 const mesh=rifleBody(low),start=m.used,c=cos(angle),a=sin(angle);
 if(start+mesh.length>m.data.length){
  const larger=new Float32Array((start+mesh.length)*2);larger.set(m.data);m.data=larger
 }
 m.data.set(mesh,start);m.used+=mesh.length;
 for(let j=start;j<m.used;j+=8){
  const dx=m.data[j],dz=m.data[j+2];
  m.data[j]=x+dx*c+dz*a;m.data[j+1]+=y;m.data[j+2]=z+dz*c-dx*a
 }
 const tube=(v,w,r,col,n=8,t=r)=>m.rod(v,w,r,col,low?min(n,5):n,t);
 const black=0x1b2025,glove=kite?0x545449:0x343843,cloth=0xc49480;
 // Curved pressed magazine. All strips follow the same extraction arc.
 function mag(t,side,edge,lift=0){
  const y=-.04-.207*t,z=.345+.067*t*t+.055*edge;
  return [side*.034+lift,y-pull*(.215-.026*edge),z+pull*(.097*t-.061)]
 }
 const steps=low?4:7;
 for(let j=0;j<steps;j++){
  const a=j/steps,b=(j+1)/steps;
  for(let s of [-1,1]){
   m.quad(mag(a,s,-1),mag(a,s,1),mag(b,s,1),mag(b,s,-1),0x262b31,17);
   m.quad(mag(a,-1,s),mag(a,1,s),mag(b,1,s),mag(b,-1,s),0x1d2227,17);
  }
  for(const r of [-.77,-.34,.09,.52]){
   m.quad(mag(a,-1,r),mag(a,-1,r+.047,-.004),mag(b,-1,r+.047,-.004),mag(b,-1,r),black);
   m.quad(mag(a,-1,r+.047,-.004),mag(a,-1,r+.17,-.004),mag(b,-1,r+.17,-.004),mag(b,-1,r+.047,-.004),0x474f55,17);
   m.quad(mag(a,-1,r+.17,-.004),mag(a,-1,r+.25),mag(b,-1,r+.25),mag(b,-1,r+.17,-.004),0x353d44,17)
  }
 }
 for(let t of [0,1]){
  const rim=(s,e,dy)=>{
   const p=mag(t,s,e*1.06);
   return [p[0]*1.15,p[1]+dy,p[2]]
  };
  for(const s of [-1,1]){
   m.quad(rim(s,-1,.007),rim(s,1,.007),rim(s,1,-.007),rim(s,-1,-.007),0x323941,17);
   m.quad(rim(-1,s,.007),rim(1,s,.007),rim(1,s,-.007),rim(-1,s,-.007),0x252b31,17);
   m.quad(rim(-1,-1,.007*s),rim(1,-1,.007*s),rim(1,1,.007*s),rim(-1,1,.007*s),0x222831,17)
  }
 }
 // Wrist and glove travel with the magazine. The palm wraps beneath the wood.
 const wy=-.093-.076*reach-.193*pull,wz=.52-.159*reach-.001*pull;
 tube([.138,-.354,-.092],[.027,-.134,.148],.089,cloth,8,.063);
 tube([.028,-.149,.136],[0,-.091,.186],.067,glove,7,.051);
 tube([.038,-.162,.105],[.026,-.135,.139],.07,black);
 // The cuff overlaps the glove and forearm throughout the reload.
 const sectionStart=m.used,n=low?7:12;
 const sections=[[-.386,-.30,-.072,.087,cloth],[-.208,wy-.09,wz-.276,.076,cloth],
  [-.153,wy-.066,wz-.176,.061,black],[-.152,wy-.066,wz-.174,.068,black],
  [-.128,wy-.049,wz-.117,.068,0x414651],[-.125,wy-.047,wz-.111,.069,glove],
  [-.122,wy-.044,wz-.108,.062,glove],
  [-.095,wy-.012,wz-.054,.064,glove],[-.074,wy+.006,wz+.017,.061,glove],
  [-.039,wy+.016,wz+.08,.049,glove],[-.014,wy+.019,wz+.117,.033,glove]];
 let prev;
 for(let k=0;k<sections.length;k++){
  const [h,j,z,w]=sections[k],row=[];
  for(let i=0;i<n;i++){
   const t=TAU*i/n,dx=w*sin(t),dy=w*cos(t);
   row.push([h+dx,j+dy,z-.423*dx-.236*dy])
  }
  if(prev)for(let i=0;i<n;i++){
   const r=(i+1)%n;
   m.quad(prev[i],prev[r],row[r],row[i],sections[k-1][4])
  }
  prev=row
 }
 // The glove carries a shallow raised leather panel with inset seams.
 const seam=(j,t)=>{
  const b=sections[6+j],vx=sin(t)*b[3],vy=cos(t)*b[3];
  return [b[0]+vx*1.04,b[1]+vy*1.04,b[2]-.423*vx-.236*vy]
 };
 for(let k=0;k<3;k++){
  const a=-1.6+k*.57,b=a+.57;
  m.quad(seam(0,a),seam(0,b),seam(1,b),seam(1,a),kite?0x424336:0x222732);
  m.quad(seam(1,a),seam(1,b),seam(2,b),seam(2,a),kite?0x4b4c40:0x303541);
  if(!low)tube(seam(0,a),seam(1,a),.0012,kite?0x8c7a5a:0x636871,4)
 }
 if(!kite){
  const center=[-.175,wy+.005,wz-.14],face=[-.183,wy+.016,wz-.14];
  tube([-.149,wy-.031,wz-.14],center,.037,black,14);
  tube(center,face,.036,0x666c6e,16,.034);
  tube(face,[-.185,wy+.019,wz-.14],.028,0x101a21,16);
  tube([-.186,wy+.021,wz-.14],[-.191,wy+.018,wz-.16],.002,0xf5d8ac,4);
  tube([-.186,wy+.021,wz-.14],[-.175,wy+.028,wz-.135],.002,0xdbe0e1,4)
 }else{
  tube([-.139,wy-.057,wz-.148],[-.126,wy-.047,wz-.123],.067,0x79785f,10,.066);
  m.box(-.163,wy+.003,wz-.139,.028,.012,.03,0xd68848)
 }
 for(let j=0;j<4;j++){
  const off=j*.027;
  tube([-.047,wy+.009,wz+off],[.022,wy+.016,wz+off],.016,glove,6);
  tube([.022,wy+.016,wz+off],[.046,wy+.069,wz+off],.015,kite?cloth:glove,5,.013)
 }
 tube([-.098,wy+.021,wz-.014],[-.07,wy+.07,wz+.026],.029,glove,8,.023);
 tube([-.07,wy+.067,wz+.02],[-.053,wy+.087,wz+.08],.021,kite?cloth:glove,8,.016);
 if(!low&&kick>0){
  const e=1-kick;
  tube([.05+.17*e,.027+.109*e,.28],[.075+.17*e,.032+.152*e,.29],.008,0xc59b54,5)
 }
 if(kick>.35){
  const count=low?3:6;
  for(let i=0;i<count;i++){
   const t=TAU*i/count+u.inv[u.slot].rounds;
   tube([0,0,.962],[cos(t)*.104*kick,sin(t)*.094*kick,1.096],.032,i%2?0xffb235:0xffd989,3,.001)
  }
  tube([0,0,.962],[0,0,.968+.267*kick],.05,0xfff8ce,5,.005)
 }
 // Rotate the whole assembly around the shoulder, with a compact return snap.
 const roll=.038*side-.021*bob-.43*load+.32*action+pose.ax*1.7;
 const tilt=.048*shove-.24*action-.021*land+.008*heave+.011*moving+.031*load;
 if(abs(roll)+abs(tilt)>.002){
  const c=cos(roll),a=sin(roll),t=cos(tilt),f=sin(tilt),v=m.data;
  for(let j=start;j<m.used;j+=8){
   const dx=v[j]-x,dy=v[j+1]-y,dz=v[j+2]-.32,h=dy*t+dz*f;
   v[j]=x+c*dx-a*h;v[j+1]=y+a*dx+c*h;v[j+2]=.32+dz*t-dy*f
  }
 }
 // Smooth this strip after all wrist rotations, including the rolled reload pose.
 const total=m.used;
 m.used=sectionStart+48*n*(sections.length-1);
 m.smoothRings(sectionStart,n,sections.length);
 m.used=total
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
