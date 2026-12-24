// Camera-space equipment. All dimensions and action curves are for animation.
function drawOtherHands(){
 const u=watch;if(!u.alive||zoom)return;
 const m=hand,id=u.inv[u.slot].id,low=!gl||settings.quality===0;
 const smg=id===1,scope=id===2,pump=id===3,pistol=id===4,knife=id===5;
 const pose=poseFor(u),gait=(u===P?u.gait:pose.gait)||0,side=(u===P?u.strafe:pose.cant)||0;
 const phase=u===P?sway*1.36:pose.stride,bob=sin(phase)*gait,heave=cos(phase*2)*gait;
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 // A reload immediately after a shot keeps its normal gameplay duration.
 // Let the bolt hand settle first and catch up before the seating cue.
 const elapsed=u.total-u.load;
 const wait=scope&&u.load>0?clamp(.94-(guns[2].delay-u.cool-elapsed),0,.94):0;
 const progress=u.load>0&&u.total?(elapsed<u.total*.68?
  .68*max(0,elapsed-wait)/(u.total*.68-wait):elapsed/u.total):0;
 const windowed=(t,a,b,c,d)=>ease((t-a)/(b-a))*ease((d-t)/(d-c));
 const load=scope?windowed(progress,0,.24,.72,1):sin(progress*Math.PI);
 const pull=scope?windowed(progress,.205,.422,.467,.68):ease((progress-.12)*4)*ease((.79-progress)*4);
 // Carry the outgoing magazine past the lower frame edge and bring its
 // replacement back along a slightly different arc.
 const carry=scope?windowed(progress,.32,.427,.465,.559):0;
 const sweep=scope?-.046*sin((progress-.445)*12)*carry:0;
 const reach=scope?windowed(progress,.02,.19,.715,.955):ease(progress*6)*ease((.98-progress)*5);
 const kick=clamp(u.flash/.065,0,1),shove=kick*kick,draw=ease(u.draw/.2);
 const land=u.land||0,advance=gait*pose.moveZ,brace=(u.duck||0)*.011;
 const cycle=u.draw>0?0:sin(Math.PI*clamp((.65-u.cool)*2.34,0,1));
 // Local action phase follows the game clock, so a frame hitch doesn't
 // speed up the recovery or leave the hand off the grip on weapon switch.
 const age=scope&&u.draw<=0?guns[2].delay-u.cool:2;
 const kickback=scope?windowed(age,-.024,.043,.059,.255):0;
 const rebound=scope?windowed(age,.147,.25,.27,.395):0;
 const handle=scope?windowed(age,.112,.26,.712,.92):0;
 const lift=scope?windowed(age,.244,.331,.604,.71):0;
 const bolt=scope?windowed(age,.313,.441,.496,.623):0;
 const bank=scope?windowed(age,.075,.295,.59,1.015):0;
 const seat=scope?windowed(progress,.625,.682,.691,.761):0;
 const slash=knife&&!(u.draw>0)?sin(Math.PI*clamp((.4-u.cool)/.32,0,1)):0;
 const x=(pistol?.164:knife?.218:scope?.22:.208)-brace+.008*bob+pose.ax-.009*side+.08*draw-.043*load-.26*slash-.085*bank+.008*kickback;
 const y=(pistol?-.158:knife?-.145:scope?-.228:-.186)+brace-.004*heave-.008*advance+(scope?.009*kickback-.02*bank+.012*seat:kick*.014)+.072*load-.32*draw-(u.progress>0?.45:0)+.002*sin(G.clock*2.3)+pose.ay-.032*land-.002*clamp(u.vy||0,-7,7)+.11*slash;
 const z=(pistol?.294:knife?.43:scope?.285:.266)-advance*.019+(scope?-.066*kickback+.011*rebound+.045*bank-.017*bolt:pump?-.08*shove:-.045*shove)+.12*load+.06*draw+.16*slash;
 const aim=(knife?-.33:pistol?-.139:scope?-.17:-.175)-.36*load+.76*pose.ax-side*.018+.22*draw-.81*slash+.052*bank+.019*kickback;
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
  if(scope){
   // The fingers curl around the animated handle, then return with the
   // wrist. Keep the forearm connected even when the model rolls sideways.
   const t=handle,arc=4*t*(1-t);
   const X=.022+.117*t+.05*arc,Y=-.103+.1*t+.044*lift,Z0=Z+.025*t-.086*bolt;
   const wrist=[X+.01+.046*t,Y-.038,Z0-.049];
   arm([.153+.067*t,-.269+.094*t,-.042],wrist,.083,.051);
   const palm=[X,Y,Z0+.016];
   rod(wrist,palm,.049,glove,10,.045);
   // Soft folds along the outside of the wrist bridge the gauntlet seam.
   rod([wrist[0],wrist[1]-.02,wrist[2]-.005],palm,.045,glove,10,.041);
   rod([wrist[0]-.013,wrist[1]+.012,wrist[2]+.006],
       [X+.014,Y+.008,Z0-.008],.042,glove,10,.04);
   for(let i=0;i<4;i++){
    const d=i*.022;
    const base=[X+.01,Y+.023-d*(1-t),Z0+.03-d*t];
    const knuckle=[X-.022,Y+.023+.008*t-d*(1-t),Z0+.041-d*t];
    rod(base,knuckle,.014,glove,6,.013);
    rod(knuckle,[X-.046+.014*t,knuckle[1]-.021*t,knuckle[2]-.018],.013,kite?skin:cuff,6,.011)
   }
   if(t>0){
    // Raised knuckle pads, webbing and the small contrast stitch line.
    for(let k=0;k<4;k++){
     const p=Z0+.033-k*.021;
     const y=Y+.036-(k===3?.006:0);
     rod([X-.018,y,p],[X+.013,y,p-.007],.010*t,cuff,7,.012*t);
     rod([X-.011,y+.008*t,p],[X+.008,y+.008*t,p-.006],.005*t,glove,6)
    }
    rod([X+.018,Y+.037,Z0+.012],[X+.051,Y+.003,Z0-.054],.007*t,cuff,7);
    rod([X+.003,Y+.031,Z0-.029],[X+.028,Y+.003,Z0-.063],.007*t,cuff,7);
    if(!low)for(let i=0;i<5;i++){
     const p=[X+.011+.005*i,Y+.028-.005*i,Z0-.031-.007*i];
     rod(p,[p[0]+.003,p[1]-.003,p[2]-.004],.0016*t,kite?0xb2a279:0xa2a9af,4)
    }
   }
   rod([X-.013,Y-.013,Z0-.036],[X-.055+.026*t,Y+.023-.05*t,Z0+.011],.019,cuff,7,.015);
   return
  }
  arm([.112,-.299,-.082],[.017,-.122,Z-.045],.083,.057);
  rod([.016,-.126,Z-.066],[.012,-.076,Z+.012],.065,glove,8,.055);
  for(let i=0;i<3;i++)rod([-.01,-.101-.027*i,Z+.04],[-.044,-.092-.027*i,Z+.018],.015,glove,6);
  rod([-.031,-.086,Z-.029],[-.045,-.056,Z+.047],.019,cuff,7,.016)
 }
 function magazine(Z,width,depth,length,curve){
  const drop=pull*length+.242*carry,base=Z-.035*pull+sweep;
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
  // Bake the rigid parts in local space once per detail tier.
  muzzle=1.06;bore=.013;
  const Y=.122,cut=m.used,origin=m.trans;
  const meshes=drawOtherHands.scopeMeshes||(drawOtherHands.scopeMeshes=[]);
  let mesh=meshes[+low];
  if(!mesh){
   m.trans=null;
   const anodized=0x24282c,edge=0x727675,brass=0xc79a56,stock=0x656944;
   // Moulded stock, raised cheek piece and asymmetric side insets.
   body([[-.1,-.04,.06,.074,.029],[.063,-.031,.062,.061,.023],[.126,-.016,.05,.041,.017],[.203,-.022,.049,.031,.012]],stock);
   body([[-.092,.026,.058,.039,.021],[.027,.019,.056,.04,.024],[.081,.016,.054,.037,.02],[.097,.013,.048,.029,.012]],0x30342e);
   body([[-.05,-.114,.046,.029,.012],[.077,-.116,.044,.021,.012],[.205,-.146,.047,.024,.009]],stock);
   body([[.145,-.061,.048,.092,.012],[.211,-.058,.054,.099,.017],[.253,-.044,.055,.048,.011],[.446,-.038,.057,.054,.012],[.763,-.029,.046,.032,.009],[.785,-.026,.041,.026,.006]],stock);
   body([[.219,-.035,.056,.028,.01],[.451,-.036,.059,.026,.007],[.748,-.028,.048,.017,.008]],0x52583b);
   body([[.132,.009,.039,.035,.013],[.176,.014,.045,.045,.022],[.446,.014,.045,.044,.018],[.569,.016,.034,.032,.014]],anodized);
   tube(.013,[[.534,.036],[.672,.031,gun],[.94,.023,black],[.949,.026,steel],[.954,.033,black],[.965,.034,gun],[1.054,.034,anodized],[1.06,.031,steel]]);
   for(let j=0;j<3;j++)block(-.031,.014,.982+j*.027,.009,.022,.014,ink);
   for(const q of [.175,.255,.426,.64,.721]){
    const x=q<.2?-.056:q<.45?-.062:q<.7?-.055:-.052;
    rod([x+.007,-.03,q],[x,-.03,q],.012,ink,10);
    stud(x-.001,-.03,q,.008)
   }
   for(let i=0;i<6;i++)block(-.056+i*.0015,-.012,.495+i*.032,.006,.011,.021,0x22271a);
   block(-.045,.018,.329,.003,.026,.151,ink);
   block(-.047,.009,.324,.002,.005,.134,edge);
   if(!low){
    for(let i=0;i<11;i++)block(-.059,-.025,.289+i*.007,.003,i%3?.007:.011,.003,0xbbb897);
    block(-.052,.002,.22,.013,.012,.041,anodized);
    block(-.059,.002,.225,.002,.006,.012,0xc95737)
   }
   // Scope rail and split mounting bands.
   body([[.187,.058,.033,.009,.005],[.462,.058,.033,.009,.005]],dark);
   if(!low)for(let j=0;j<12;j++)block(0,.068,.201+j*.022,.071,.006,.013,gun);
   for(let j of [.262,.436]){
    body([[j-.023,.078,.041,.022,.009],[j+.023,.078,.041,.022,.009]],dark);
    ring(Y,j-.02,.049,.036,.04,anodized);
    block(-.047,Y,j,.009,.012,.042,steel);
    stud(-.041,.076,j,.01);
    if(!low)for(let dz of [-.011,.011])stud(-.054,Y,j+dz,.005)
   }
   // Tapered sunshade, dark hardcoat, a thin warm witness line.
   const n=low?14:32;
   tube(Y,[[.165,.056],[.175,.056,dark],[.224,.036,anodized],[.469,.036,black],[.491,.042,gun],[.579,.076,gun],[.596,.078,anodized],[.601,.078,brass],[.605,.078,dark],[.655,.078,anodized],[.66,.079,steel],[.672,.077,black],[.672,0,ink]],17,n);
   tube(Y,[[.116,.046],[.102,.048,ink],[.1,.05,gun],[.1,.06,dark],[.102,.062,edge],[.106,.063,anodized],[.117,.063,black],[.119,.061,steel],[.123,.06,dark],[.169,.06,anodized],[.172,.057,steel]],17,n);
   if(!low){
    // Interrupted rubber ribs around the eyepiece.
    for(let j=0;j<40;j++){
     const p=(k,z,r)=>[r*sin(k*TAU/40),Y+r*cos(k*TAU/40),z];
     for(const [a,b,r,s,c] of [[0,.13,.059,.062,steel],[.13,.72,.062,.062,0x1e2225],[.72,.85,.062,.059,ink]]){
      m.quad(p(j+a,.126,r),p(j+a,.164,r),p(j+b,.164,s),p(j+b,.126,s),c,17)
     }
    }
    for(let j=0;j<32;j++){
     const p=(k,r)=>[r*sin(k*TAU/32),Y+r*cos(k*TAU/32),.0998];
     m.quad(p(j,.054),p(j+.14,.054),p(j+.14,j%4?.056:.058),p(j,j%4?.056:.058),j===0?brass:0x888985)
    }
   }
   // Twin milled adjustment caps. Use one revolved profile for both axes.
   for(const sideDial of [0,1]){
    const steps=low?14:36;
    const p=(i,t,r)=>{
     const a=i*TAU/steps;
     return sideDial?[-t,Y+r*cos(a),.349+r*sin(a)]:[r*cos(a),Y+t,.349+r*sin(a)]
    };
    const rows=[[.012,.038],[.048,.038,anodized],[.049,.04,steel],[.054,.04,dark],[.055,.036,ink],[.072,.036,gun],[.073,.042,edge],[.089,.042,dark],[.092,.039,steel],[.092,.032,anodized],[.091,.03,ink],[.091,0,black]];
    for(let j=0;j<steps;j++){
     for(let k=1;k<rows.length;k++){
      const [t,r]=rows[k-1],[u,v,c]=rows[k];
      m.quad(p(j,t,r),p(j+1,t,r),p(j+1,u,v),p(j,u,v),k===7&&j%2?gun:c,17)
     }
     const h=j%3?.064:.058;
     m.quad(p(j,h,.0366),p(j+.23,h,.0366),p(j+.23,.07,.0366),p(j,.07,.0366),j%9?0xbab9ad:brass)
    }
   }
   rod([-.092,Y,.349],[-.094,Y,.349],.017,gun,12);
   rod([-.094,Y,.349],[-.095,Y,.349],.009,ink,6);
   mesh=meshes[+low]=m.data.slice(cut,m.used);
   m.trans=origin
  }else{
   if(cut+mesh.length>m.data.length){
    const next=new Float32Array((cut+mesh.length)*2);next.set(m.data);m.data=next
   }
   m.data.set(mesh,cut);m.used=cut+mesh.length
  }
  const v=m.data;
  for(let i=cut;i<m.used;i+=8){
   const X=v[i],Z=v[i+2];
   v[i]=origin[0]+X*origin[3]+Z*origin[4];v[i+1]+=origin[1];v[i+2]=origin[2]+Z*origin[3]-X*origin[4]
  }
  // Recessed coated glass. Interpolate a sky reflection and amber horizon
  // across the lens, shifting the reflection as the player turns.
  const count=low?16:32;
  const reflect=.31+pose.ax*6+.19*load-.08*kick;
  const glass=(i,r)=>[r*sin(i*TAU/count),Y+r*cos(i*TAU/count),.106+r*.14];
  let prev=0;
  for(const radius of [.019,.034,.042,.047]){
   for(let i=0;i<count;i++){
    m.quad(glass(i,prev),glass(i,radius),glass(i+1,radius),glass(i+1,prev),0xffffff);
    const a=m.data;
    for(let j=m.used-48;j<m.used;j+=8){
     const dx=a[j]-x,dz=a[j+2]-z;
     const X=(dx*origin[3]-dz*origin[4])/.047,H=(a[j+1]-y-Y)/.047;
     const sky=max(0,H+reflect*X),glow=max(0,-H-.37*X-.44),edge=max(0,1-abs(X*X+H*H-.78)*5);
     a[j+3]=.019+.12*sky+.21*glow+.03*edge;
     a[j+4]=.038+.32*sky+.16*glow+.08*edge;
     a[j+5]=.071+.46*sky+.28*glow+.12*edge
    }
   }
   prev=radius
  }
  for(let j=0;j<7;j++){
   const a=reflect-.99+j*.21,b=a+.21;
   const glint=(t,r)=>[sin(t)*r,Y+cos(t)*r,.108];
   m.quad(glint(a,.039),glint(b,.039),glint(b,.039-.003*sin((j+1)*Math.PI/7)),glint(a,.039-.003*sin(j*Math.PI/7)),0x8ed3e7)
  }
  grip(.195);
  magazine(.363,.084,.126,.134,.009);
  const tip=[.137,.003+.044*lift,.22-bolt*.086];
  rod([.023,.017,.245-bolt*.086],[.105,tip[1],tip[2]],.013,steel);
  rod([.095,tip[1],tip[2]],tip,.031,dark,10);
  support(-.097-.016*reach-.134*pull-.242*carry,.516-.18*reach-.035*pull+sweep)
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
 const roll=.041*side-.026*bob-.54*load+.35*draw+pose.ax*1.8-.32*slash+.36*bank+.033*lift-.034*kickback;
 const tilt=(scope?.113*kickback-.026*rebound+.025*bolt-.054*bank+.022*seat:(pistol?.148:pump?.105:.068)*shove)-.28*draw-.025*land+.009*heave+.012*advance;
 if(abs(roll)+abs(tilt)>.001){
  const c=cos(roll),s=sin(roll),t=cos(tilt),f=sin(tilt),v=m.data;
  for(let j=0;j<m.used;j+=8){
   const dx=v[j]-x,dy=v[j+1]-y,dz=v[j+2]-.32,h=dy*t+dz*f;
   v[j]=x+c*dx-s*h;v[j+1]=y+s*dx+c*h;v[j+2]=.32+dz*t-dy*f
  }
 }
}
