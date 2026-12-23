const solids=[],sites=[{x:-12,z:10,name:'A'},{x:12,z:10,name:'B'}];
function createPort(m){
 const box=(...args)=>m.box(...args), rod=(...args)=>m.rod(...args);
 const paint=randomSequence(settings.map?945:703);
 function block(x,z,w,d,h){solids.push({x,z,w,d,h,l:x-w/2,r:x+w/2,f:z-d/2,b:z+d/2})}
 for(let i=-5;i<5;i++)for(let j=-2;j<10;j++){
  let x=i*4,z=j*4;
  m.quad([x,0,z+4],[x+4,0,z+4],[x+4,0,z],[x,0,z],settings.map?0xefd4ac:0xd5cec2,2,.98+paint()*.02)
 }
 // Local coordinates on a facade: -Z points out of the building.
 function archFace(x,y,rx,ry,z,tint,rim,steps=10){
  const pt=(a,w,depth)=>[x+(rx+w)*cos(a),y+(ry+w)*sin(a),depth];
  for(let i=0;i<steps;i++){
   const a=i*Math.PI/steps,b=(i+1)*Math.PI/steps;
   m.tri([x,y,z],pt(a,0,z),pt(b,0,z),tint);
   if(rim)m.quad(pt(a,0,z-.016),pt(b,0,z-.016),pt(b,.097,z-.016),pt(a,.097,z-.016),rim,0,.86+.12*sin(a))
  }
 }
 function balcony(x,y){
  box(x,y,-.39,1.96,.13,.85,0xe7d3b2,1);
  const iron=0x283746;
  for(let s of [-1,1]){
   rod([x+s*.72,y-.53,-.042],[x+s*.72,y-.06,-.68],.043,iron,4);
   rod([x+s*.91,y+.69,-.76],[x+s*.91,y+.69,0],.032,iron,4)
  }
  for(let j=-4;j<=4;j++)rod([x+j*.226,y,-.76],[x+j*.226,y+.69,-.76],.022,iron,4);
  for(let h of [.14,.58,.7])box(x,y+h,-.76,1.89,.031,.034,iron)
 }
 function canopy(x,y,w,accent){
  // Tensioned fabric falls from the wall to a projecting iron rail.
  const step=w/9;
  for(let j=0;j<9;j++){
   const a=x-w/2+j*step,b=a+step,c=j%2?accent:0xffedc6;
   m.quad([a,y,-.05],[b,y,-.05],[b,y-.32,-.88],[a,y-.32,-.88],c,0,1,.92);
   m.quad([a,y-.32,-.88],[b,y-.32,-.88],[b,y-.46,-.88],[a,y-.46,-.88],c,0,.9,.68);
   m.tri([a,y-.46,-.88],[b,y-.46,-.88],[(a+b)*.5,y-.54,-.88],c,.72)
  }
  for(let s of [-1,1])rod([x+s*w*.48,y-.79,-.02],[x+s*w*.48,y-.32,-.87],.021,0x43373a,4)
 }
 function lantern(x,y,z){
  const iron=0x3a3130,gold=0xd1954c;
  rod([x,y,z],[x,y-.24,z],.018,iron,4);
  rod([x,y-.24,z],[x,y-.38,z],.055,iron,6,.168);
  rod([x,y-.38,z],[x,y-.68,z],.139,0xffc472,6,.112);
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3;
   m.quad([x+.144*cos(a),y-.36,z+.144*sin(a)],[x+.144*cos(a+.17),y-.36,z+.144*sin(a+.17)],
    [x+.119*cos(a+.17),y-.69,z+.119*sin(a+.17)],[x+.119*cos(a),y-.69,z+.119*sin(a)],iron)
  }
  rod([x,y-.68,z],[x,y-.8,z],.145,iron,6,.028);
  rod([x,y-.78,z],[x,y-.86,z],.044,gold,6,.01)
 }
 function arcade(x,z,w,stone){
  const rx=w*.5-.45,ry=1.88,y=2.53,top=4.95,d=.63;
  const p=(a,s,r=0)=>[x+(rx+r)*cos(a),y+(ry+r)*sin(a),z+s*(r?.713:d)];
  for(let j=0;j<21;j++){
   const a=j*Math.PI/21,b=(j+1)*Math.PI/21;
   m.quad(p(a,-1),p(a,1),p(b,1),p(b,-1),0xa77f64,0,.69+.21*cos(a));
   for(let s of [-1,1]){
    const A=p(a,s),B=p(b,s),C=p(a,s,.32),D=p(b,s,.32);
    m.quad(A,B,[B[0],top,B[2]],[A[0],top,A[2]],stone,1,.96,.86);
    const face=j===10?0xcf9460:j%2?0xffe6ba:0xf0c28e;
    const U=[A[0],A[1],C[2]],V=[B[0],B[1],D[2]];
    m.quad(A,B,V,U,0x86604b);
    m.quad(U,V,D,C,face,0,.95+.035*sin(a));
    m.quad(C,D,[D[0],D[1],A[2]],[C[0],C[1],A[2]],0xb3906d)
   }
  }
  for(let s of [-1,1]){
   const px=x+s*(w/2-.18);
   block(px,z,.54,1.28,4.1);
   box(px,top/2,z,.54,top,d*2,stone,1);
   for(let f of [-1,1]){
    const pz=z+f*.58;
    rod([px,.32,pz],[px,y,pz],.242,0xedd1a3,10,.201);
    for(let [h,r,r2] of [[.06,.32,.32],[.225,.307,.236],[2.19,.214,.247],[2.35,.248,.32]])
     rod([px,h,pz],[px,h+.164,pz],r,0xffdfab,10,r2)
   }
   box(px,.153,z,.657,.306,1.59,0x956847,1);
   box(px,y,z,.75,.163,1.76,0xffe5ba);
   box(px,2.29,z,.556,.069,1.608,0x976345)
  }
  box(x,top+.035,z,w+.26,.15,1.5,0xa96645);
  box(x,top+.18,z,w+.42,.18,1.68,0xffe4b8);
  lantern(x,y+ry,z);
  for(let s of [-1,1])for(let t of [-1,1]){
   const X=x+s*rx*.86,Y=4.29,Z=z+t*.64;
   rod([X,Y,Z],[X,Y,Z+.045*t],.278,0xf7d499,12);
   rod([X,Y,Z+.045*t],[X,Y,Z+.061*t],.19,0x24656b,10);
   rod([X,Y,Z+.061*t],[X,Y,Z+.08*t],.096,0xffcc78,6)
  }
 }
 function line(x,z,x2,z2,y,sag,flags){
  let point=t=>[lerp(x,x2,t),y-4*t*(1-t)*sag,lerp(z,z2,t)];
  for(let i=0;i<12;i++){
   const a=point(i/12),b=point((i+1)/12);
   rod(a,b,.013,0x302d30,3);
   if(flags&&i>0&&i<11){
    const c=point((i+.49)/12);
    c[1]-=.32+paint()*.28;c[2]+=.09;
    m.tri(point((i+.11)/12),point((i+.86)/12),c,[0xdf663b,0xf6ca71,0x266775,0xffe5c1][i%4])
   }
  }
 }
 function sky(){
  // A continuous, distant sky band, well beyond both sets of rooftops.
  for(let j=0;j<8;j++){
   const a=TAU*j/8,b=TAU*(j+1)/8;
   const p=(angle,y)=>[79*sin(angle),y,16+79*cos(angle)];
   m.quad(p(a,63),p(b,63),p(b,-4),p(a,-4),0xffffff,13);
   m.tri(p(a,63),p(b,63),[0,73,16],0x317caa)
  }
 }

 sky();
 function house(x,z,w,d,h,col,accent=0x306877,solid=true){
  if(solid)block(x,z,w,d,h);
  box(x,h/2,z,w,h,d,col,1);box(x,h-.15,z,w+.3,.32,d+.3,0xffe3b5,3);box(x,h-.42,z,w+.13,.13,d+.13,0x816753);
  box(x,.31,z,w+.07,.62,d+.07,0x537782,14);
  for(let side=0;side<4;side++){
   let span=side%2?d:w,dist=(side%2?w:d)*.5,ang=side*Math.PI/2;
   m.locate(x-sin(ang)*dist,0,z-cos(ang)*dist,ang);
   let n=Math.floor(span/2.5);
   if(span>=3&&h>3.75&&paint()>.4){
    box(0,1.35,-.04,1.68,2.7,.11,0x8a745b);box(0,1.28,-.11,1.44,2.56,.1,accent,5);
    archFace(0,2.54,.72,.44,-.16,0x213739,0xf6d4a2);box(.48,1.15,-.18,.095,.22,.07,0xf7c66c)
   }
   if(h>4.3)for(let j=0;j<n;j++){
    let at=span*((j+.5)/n-.5),y=min(h-1.7,4);
    box(at,y,-.04,1.33,1.68,.1,0xf6deb3);box(at,y,-.11,1.12,1.48,.09,0x203841);
    box(at,y-.78,-.17,1.55,.14,.38,0xe8d0a2);
    if(paint()>.38){box(at,y,-.177,1.04,1.35,.06,accent,6);box(at,y,-.22,.06,1.42,.055,0x173743)}
    else{box(at,y,-.18,.065,1.48,.08,0x755f4e);box(at,y,-.18,1.12,.07,.06,0x755f4e)}
    if(abs(x)<19&&z>0&&z<36&&h>5.15){
     if((j+side)%3===0)balcony(at,y-.82);
     else canopy(at,y+.95,1.88,j%2?0x367683:0xb85335)
    }
   }
   m.trans=null
  }
  if(h>5&&w>3){
   box(x+.6,h+.42,z,1.65,.83,1.35,0xd9caae,1);
   if(paint()>.34){rod([x,h,z],[x,h+2.8,z],.033,0x283947,4);for(let k=0;k<3;k++)box(x,h+1.7+k*.38,z,1.65-k*.33,.05,.055,0x3d4852)}
  }
 }
 let sand=0xf4dfbe,stone=0xfff6e1,terracotta=0xe59b77,blue=0x90c0ca;
 if(settings.map===1){
  // Sun Pass. A low western wall, a covered east lane and an open central arcade.
  const ochre=0xf0bd82,plaster=0xffdda1,clay=0xce8258,trim=0xffefce,arch=0x9c5e41;
  function fort(x,z,w,d,h,col){
   block(x,z,w,d,h);
   box(x,h/2,z,w,h,d,col,1);
   box(x,.23,z,w+.045,.46,d+.045,0xad8162,1);
   box(x,.47,z,w+.065,.063,d+.065,0xe6be8b);
   box(x,h-.12,z,w+.18,.24,d+.18,trim,1);
   if(h<3)return;
   box(x,h-.35,z,w+.09,.14,d+.09,arch);
   const interior=abs(x)<18&&z>0&&z<36;
   if(interior){
    box(x,h-.603,z,w+.056,.32,d+.056,0x427378,14);
    if(w>=4&&d>3)for(let s of [-1,1])for(let t of [-1,1]){
     const X=x+s*(w/2-.21),Z=z+t*(d/2-.21);
     rod([X,h,Z],[X,h+.27,Z],.236,trim,8,.194);
     rod([X,h+.27,Z],[X,h+.54,Z],.19,arch,8,.012)
    }
   }
   for(let side=0;side<4;side++){
    const span=side%2?d:w,dist=(side%2?w:d)*.5,ang=side*Math.PI/2;
    if(!interior&&(x*sin(ang)+(z-16)*cos(ang)<10||span<4))continue;
    m.locate(x-sin(ang)*dist,0,z-cos(ang)*dist,ang);
    if(h>4.3&&span>2.7){
     let n=Math.max(1,Math.floor(span/2.26)),sill=h-2.87;
     for(let j=0;j<n;j++){
      const at=span*((j+.5)/n-.5),archY=sill+.99;
      const frame=0xefd1a0;
      box(at,sill+.49,-.024,.76,1,.069,0x263439);
      archFace(at,archY,.38,.54,-.063,0x263439,frame,8);
      for(let f of [-1,1])box(at+f*.423,sill+.473,-.075,.105,1.04,.123,frame);
      box(at,sill,-.135,1.1,.13,.32,trim);
      if(interior){
       box(at,sill+.4,-.082,.68,.83,.05,j%2?0x466361:0x357073,6);
       box(at,sill+.476,-.12,.042,.89,.035,0x242f32);
       if(j===0&&h>5.5&&span>=4&&side%2===1)canopy(at,archY+.67,1.9,0xb14f38)
      }
     }
    }
    if(interior&&span>=3.55&&h>=5.5&&side%2===1){
     box(0,1.025,-.05,1.62,2.05,.104,0x234347,5);
     archFace(0,2.05,.81,.72,-.107,0x224045,trim,12);
     for(let s of [-1,1]){
      box(.865*s,1,-.097,.112,2,.15,trim);
      box(.186*s,1.11,-.13,.067,.181,.06,0xc5904e)
     }
     box(0,1,-.116,.028,2,.04,0x151d22)
    }
    m.trans=null
   }
  }
  function dome(x,z,h,tint,scale=1){
   let p=[1,1,.93,.72,.42,.08];for(let j=0;j<5;j++){
    let y=h+j*scale*.44;
    rod([x,y,z],[x,y+.44*scale,z],p[j]*1.83*scale,tint,22,p[j+1]*1.83*scale)
   }
   rod([x,h+1.6*scale,z],[x,h+2.81*scale,z],.06,0xc18e3d,5)
  }
  for(let s of [-1,1]){
   for(let j=-1;j<=1;j++)fort(j*13,16+s*22.5,13,3,4+(j===0?2:0),j===1?clay:ochre);
   for(let j=0;j<6;j++)fort(s*20.5,-1.5+j*7,3,7,j%3===1?2.55:5+paint()*2,j%2?plaster:ochre);
   for(let k=0;k<11;k++){
    let h=4+paint()*8,x=s*(27+paint()*12),z=k*5-9;
    rod([x,-2,z],[x,h,z],6,0xd29469,5,3.8)
   }
   dome(0,16+s*22.5,6,0x33848a,1.5)
  }
  fort(-7,4.5,8,4.6,6,ochre);fort(6,6.5,4.9,7,6.7,plaster);
  fort(-6,13.6,4.5,5.5,5.5,clay);fort(6,17.6,5,5.2,5.9,ochre);
  fort(-11.7,20,9.2,4,5.4,plaster);fort(14.7,21.7,4.7,7.6,5.1,clay);
  fort(-6.4,28.4,6.3,5.2,6.1,ochre);fort(5,27,6,5,6.65,plaster);
  fort(-16.9,30,4.2,4.4,3.6,clay);fort(16.35,3,5.3,5,4.6,clay);
  fort(-1.72,17,2.55,4.6,2.85,plaster);fort(1.6,9.4,2,2.2,1.07,clay);
  dome(6,6.5,6.7,0x529393);dome(-11.7,20,5.4,0xbb6f43,1.23);dome(5,27,6.65,0x337876);
  for(let [x,z] of [[-7,4.6],[6.3,17.5],[-6,28]]){
   rod([x,4,z],[x,10,z],1.48,ochre,8,1.05);rod([x,9.2,z],[x,9.55,z],1.35,trim,8);
   rod([x,9.55,z],[x,11,z],.84,clay,8);dome(x,z,11,0x3a8084,.5)
  }
  for(let [x,z,w] of [[.25,4,6.5],[.1,14.3,6.8],[10.4,18.6,3.9],[-12,28,5.6]]){
   arcade(x,z,w,ochre)
  }
  line(-6,12,5,15,5.7,1.15,true);
  line(-9,19,6,17,5.3,.73,false);
  line(-6,26.8,5,28,6.05,1.38,true);
  line(5,8.2,16,3,4.5,.89,false);
  line(-16.4,30,-7,19.5,4.6,.78,true);
  for(let s of [-1,1]){
   let x=s<0?-13:12,z=s<0?10:13;
   Object.assign(sites[s<0?0:1],{x,z});
   for(let n of [-1,1]){
    box(x,.01,z+n*2.25,4.6,.015,.11,0xcc5925);box(x+n*2.25,.01,z,.11,.015,4.6,0xcc5925)
   }
   m.quad([x-1,.021,z+1],[x+1,.021,z+1],[x+1,.021,z-1],[x-1,.021,z-1],0xffffff,s<0?7:8)
  }
  sign(-5.7,1.75,2.11,1.75,1.75,7);sign(5.55,1.7,2.93,1.75,1.75,8);
  sign(-8,1.8,31.09,1.76,1.76,7,Math.PI);sign(6.5,1.8,29.58,1.76,1.76,8,Math.PI);
  sign(-8.39,2,13,1.8,1.8,7,Math.PI/2);sign(8.61,2,17,1.8,1.8,8,-Math.PI/2);
  crate(2.26,20.4,1.8,1.8,1.8);crate(2.26,20.4,1.66,1.58,1.65,1.8);
  for(let [x,z] of [[-2,8.1],[-10,13],[-16,10],[-16,16],[-4,23],[-3.5,24.85],[10,10],[15,14],[10.1,26.5],[12,26.5],[.4,31.5],[-11,-1]])crate(x,z);
  for(let [x,z,h] of [[-7.3,5.7,7.7],[7.6,8.7,8.1],[-4.8,18.6,8],[-16.9,30,6],[16,3,6.8],[-8,29,8],[20,13,7],[-20.6,10,7]])palm(x,z,h);
  return
 }
 // Rim and skyline
 for(let k=-2;k<=2;k++){
  house(k*8,-6.5,8,3,5+paint()*3,[sand,terracotta,stone,blue,sand][k+2]);
  house(k*8,38.5,8,3,4+paint()*4,[stone,sand,blue,sand,terracotta][k+2])
 }
 for(let j=0;j<6;j++){
  house(-20.5,-1.5+j*7,3,7,j===1||j===2?2.2:4+paint()*2,j%2?sand:stone);
  house(20.5,-1.5+j*7,3,7,j===3?2.4:4+paint()*4,j%2?stone:terracotta)
 }
 for(let j=0;j<36;j++){
  let a=j*TAU/36,b=(j+1)*TAU/36;
  let x=57*sin(a),z=16+57*cos(a),u=57*sin(b),v=16+57*cos(b),h=7+paint()*9;
  m.tri([x,-3,z],[u,-3,v],[(x+u)/2,h,(z+v)/2],0x819aab);m.tri([x,-3,z],[u,-3,v],[u,h*.62,v],0x9ba4a9);

 }
 // Two outer lanes connected to a staggered central avenue.
 house(-6,5,5,6,6.4,sand);house(6.3,4.2,5.8,5.6,5.5,stone,0x436f71);
 house(-6.5,16,6.5,8.5,5.7,stone);house(6.5,16,6.5,8.5,7.3,terracotta);
 house(-7.1,26.4,6.8,6.4,5.1,blue);house(6.9,26.8,6.4,6.5,5.9,sand);
 house(-17.25,21,3.5,6,5.6,terracotta);house(17,19,4,5,5,blue);
 house(-16.4,3,5.2,4,4.75,terracotta);house(16.4,3.7,5.2,4,5.45,sand);
 house(15.5,31.5,7,3,4.9,stone);house(-16.5,31,5,3.5,4.5,sand);
 function sign(x,y,z,w,height,t,ang=0){
  m.locate(x,y,z,ang);let u=w/2,v=height/2;m.quad([-u,v,0],[u,v,0],[u,-v,0],[-u,-v,0],0xffffff,t);m.trans=null
 }
 // An ochre bell tower overlooking the central route.
 function tower(x,z,h){
  box(x,h/2,z,3.3,h,3.3,0xe9b677,1);
  box(x,h-1,z,3.6,.33,3.6,0xffe5b5);
  for(let t of [-1,1])for(let r of [-1,1])box(x+t*1.27,h+1.3,z+r*1.27,.67,2.8,.67,0xe6b773,3);
  box(x,h+2.9,z,3.6,.49,3.6,0xf5d093);rod([x,h+3,z],[x,h+3.85,z],1.65,0xcc804b,12,1.3);rod([x,h+3.85,z],[x,h+4.5,z],1.3,0xe09a5d,12,.4);
  rod([x,h+4,z],[x,h+5.9,z],.045,0x403c35);rod([x,h+.78,z],[x,h+2.1,z],.67,0x443523,8,.31)
 }
 tower(5.5,17,9.65);tower(-5.9,27,8);tower(-17,40,9);
 for(let i=0;i<2;i++){
  let s=sites[i],x=s.x,z=s.z,c=i?0x1e899c:0xf46236;
  for(let j of [-1,1]){
   box(x,.007,z+j*2.35,4.8,.01,.12,c);box(x+j*2.35,.007,z,.12,.01,4.8,c)
  }
  let q=1.1;m.quad([x-q,.014,z+q],[x+q,.014,z+q],[x+q,.014,z-q],[x-q,.014,z-q],0xffffff,7+i);
  sign((i?1:-1)*9.79,2.38,13.7,2,2,7+i,(i?-1:1)*Math.PI/2);
  sign(i?7.8:-4.65,1.92,i?1.34:1.94,1.45,1.45,7+i);
  sign(i?5.1:-5.3,1.8,i?30.12:29.67,1.55,1.55,7+i,Math.PI);
 }
 sign(7.9,3.26,11.39,2.65,1.24,10);sign(-4.99,3.77,20.58,2.56,1.2,11,Math.PI);
 function crate(x,z,w=1.8,h=1.8,d=1.8,base=0){
  block(x,z,w,d,h+base);
  // The molded bumpers reach the collision bounds. Step the body inward
  // between them so the lid, tie-downs and bottom rail have a real profile.
  const W=w*.5,D=d*.5,frame=0x324454,web=0x202f3b,catchPlate=0xffb350;
  const enamel=base||h<1.2?0xd19050:x<0?0x539096:0x778d99;
  const ring=(y,inset)=>{
   const a=W-inset,b=D-inset,c=.138-inset*.55;
   return [[c-a,-b],[a-c,-b],[a,c-b],[a,b-c],[a-c,b],[c-a,b],[-a,b-c],[-a,c-b]].map(([u,v])=>[x+u,base+h*y,z+v])
  };
  let lower=ring(0,.055);
  for(const [y,inset,color,shade] of [[.05,0,web,.7],[.14,0,frame,1],[.18,.052,enamel,1.2],
      [.77,.052,enamel,1],[.81,0,web,.76],[.935,0,frame,1],[1,.083,enamel,1.34]]){
   const upper=ring(y,inset);
   for(let i=0;i<8;i++){
    const j=(i+1)%8,k=[.98,.79,.72,.69,.82,.94,1.08,1.14][i];
    m.quad(upper[i],upper[j],lower[j],lower[i],i%2&&y===.77?frame:color,y===.77?3:0,k*shade,y===.77?.77:.94)
   }
   lower=upper
  }
  for(let i=1;i<7;i++)m.tri(lower[0],lower[i],lower[i+1],enamel,1.14);
  // Continue two carry straps across the lid, including its sloping shoulders.
  for(const s of [-1,1]){
   const a=x+W*(s*.663-.067),b=a+W*.134,y=base+h+.002;
   const l=z-D+.083,r=z+D-.083;
   m.quad([a,y,r],[b,y,r],[b,y,l],[a,y,l],frame)
  }
  for(let i=0;i<4;i++){
   m.locate(x,base,z,i*Math.PI*.5);
   const a=i%2?D:W,b=i%2?W:D,k=[1,1.08,.83,.78][i];
   const p=(u,v,offset)=>[u*a,h*v,offset-b];
   function panel(l,r,t,f,depth,color,tile=0){
    m.quad(p(l,t,depth),p(r,t,depth),p(r,f,depth),p(l,f,depth),color,tile,k)
   }
   // The straps run over the shoulder of the lid into the lock plates.
   for(const s of [-1,1]){
    const l=s*.663-.067,r=l+.134;
    m.quad(p(l,.81,0),p(r,.81,0),p(r,.14,0),p(l,.14,0),web,0,k);
    for(const u of [l,r])m.quad(p(u,.81,.054),p(u,.81,0),p(u,.14,0),p(u,.14,.054),frame,0,k);
    if(i%2===0)m.quad(p(l,1.002,.083),p(r,1.002,.083),p(r,.935,-.002),p(l,.935,-.002),frame);
    panel(l-.032,r+.032,.936,.702,-.008,catchPlate);
    panel(l,r,.866,.765,-.014,web);
   }
   panel(-.41,.41,.908,.838,-.005,web);
   panel(-.36,.36,.908,.884,-.008,0x92a5a9);
   const labelRight=(i%2===1)!==(base>0);
   panel(labelRight?-.075:-.48,labelRight?.48:.075,.682,.396,.045,0xf7f4e7,15);
   for(let j=0;j<3;j++){
    const v=.615-j*.073;
    panel(labelRight?-.49:.19,labelRight?-.19:.49,v,v-.036,.048,frame)
   }
   m.quad(p(-.49,.306,.048),p(.49,.306,.048),p(.4,.24,.048),p(-.4,.24,.048),frame,0,k)
  }
  m.trans=null
 }
 function cargo(x,z,w,d,col){
  let h=2.68;block(x,z,w,d,h);box(x,h/2,z,w,h,d,col,1);
  for(let s of [-1,1]){
   for(let j=.16;j<w;j+=.34)box(x-w/2+j,h/2,z+d*s/2,.12,h,.12,col);
   for(let j=.16;j<d;j+=.34)box(x+w*s/2,h/2,z-d/2+j,.12,h,.12,col);
   box(x,h/2+s*1.25,z,w+.18,.18,d+.18,0x47525a)
  }
  if(w>3)sign(x,1.55,z-d/2-.09,2,1,10)
 }
 crate(-1.89,10.2,2.05,1.72,2.1);crate(-1.75,10.2,1.52,1.52,1.6,1.72);crate(.04,10,1.75,1.03,1.9);
 crate(2.16,20.8,1.88,1.95,1.9);crate(.37,21.05,1.52,1.18,1.6);
 crate(-9.8,3.2,1.92,1.62,2.05);crate(10.9,5,1.7,1.6,1.65);
 crate(-15.86,9.2,2.5,1.78,2.46);crate(-16,11.7,2.2,1.37,2.3);crate(15,10.65,2,1.8,2);
 crate(14.8,10.65,1.55,1.4,1.55,1.8);crate(16.88,10.65,1.6,1.32,1.81);
 cargo(-12.72,16.3,2.62,4.48,0x377482);cargo(12.18,21.65,2.63,5.52,0xac573f);
 cargo(-15.5,26,4.9,2.52,0xac573f);crate(14,27,2,1.83,2);crate(10,31.1,1.6,1.6,1.6);
 crate(-2.55,30.6,1.94,1.7,1.86);crate(3.2,-2,2,1.8,1.93);crate(-9,-2,2.1,1.6,2.1);
 function palm(x,z,h){
  rod([x,-.5,z],[x+.32,h,z+.16],.26,0x775038,7,.14);
  for(let i=0;i<13;i++){
   let a=i*2.4,l=2+paint()*1.8,v=paint()*1.3,dx=sin(a),dz=cos(a);
   let at=(r,y,side)=>[x+.32+dx*r*l+dz*side,h+y,z+.16+dz*r*l-dx*side],p=at(0,0,0),tip=at(1,v-1.48,0),p1=at(.51,v,.41),p2=at(.51,v,-.41),mid=at(.55,v+.16,0);
   let c=[0x3d6946,0x577c45,0x729144,0x698545][i%4];
   m.tri(p,p1,mid,c);m.tri(p,mid,p2,c,.77);m.tri(mid,p1,tip,c,1.14);m.tri(mid,p2,tip,c,.9)
  }
 }
 for(let [x,z,h] of [[-7,6,8.3],[17,4,7.3],[-21,10,6.2],[-7,16,7.8],[8,27,8.6],[20,25,7.2],[2,39,9],[-13,-7,10]])palm(x,z,h);
 line(-7,6.2,6,4.9,5.6,1,true);line(-8,17,6,13,5.7,1.12,true);
 for(let k=0;k<2;k++)for(let z of [6,25]){
  let v=(x)=>[x,7.45+k*.19-1.7*(1-x*x/64),z+k*.39+x*.19];for(let x=-8;x<8;x+=2)rod(v(x),v(x+2),.021,0x31353b,3)
 }
}

