const solids=[],sites=[{x:-12,z:10,name:'A'},{x:12,z:10,name:'B'}];
function createPort(m){
 const box=(...args)=>m.box(...args), rod=(...args)=>m.rod(...args);
 let sh=sunMap;sh.fillStyle="white";sh.fillRect(0,0,1024,1024);sh.setTransform(16,0,0,16,512,256);sh.fillStyle="#101010";sh.shadowColor="#111";sh.shadowBlur=3;
 function shadow(x,z,w,d,h){
  let l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,u=h*.72,v=h*.48;
  sh.beginPath();sh.moveTo(l,a);sh.lineTo(r,a);sh.lineTo(r+u,a+v);sh.lineTo(r+u,b+v);sh.lineTo(l+u,b+v);sh.lineTo(l,b);sh.fill();sh.fillRect(l-.065,a-.065,w+.13,d+.13)
 }
 function block(x,z,w,d,h){solids.push({x,z,w,d,h,l:x-w/2,r:x+w/2,f:z-d/2,b:z+d/2});shadow(x,z,w,d,h)}
 for(let i=-5;i<5;i++)for(let j=-2;j<10;j++){
  let x=i*4,z=j*4;
  m.quad([x,0,z+4],[x+4,0,z+4],[x+4,0,z],[x,0,z],0xecd4ae,2,.92+paint()*.06)
 }
 function house(x,z,w,d,h,col,accent=0x306877,solid=true){
  if(solid)block(x,z,w,d,h);
  box(x,h/2,z,w,h,d,col,1);box(x,h-.15,z,w+.3,.32,d+.3,0xffe3b5,3);box(x,h-.42,z,w+.13,.13,d+.13,0x816753);
  box(x,.31,z,w+.07,.62,d+.07,0xab917e,3);
  for(let side=0;side<4;side++){
   let span=side%2?d:w,dist=(side%2?w:d)*.5,ang=side*Math.PI/2;
   m.locate(x-sin(ang)*dist,0,z-cos(ang)*dist,ang);
   let n=Math.floor(span/2.5);
   if(span>=3&&h>3.75&&paint()>.4){
    box(0,1.35,-.04,1.68,2.7,.11,0x8a745b);box(0,1.28,-.11,1.44,2.56,.1,accent,5);
    box(0,2.72,-.26,1.98,.12,.66,0xf6d4a2);box(.48,1.15,-.18,.095,.22,.07,0xf7c66c)
   }
   if(h>4.3)for(let j=0;j<n;j++){
    let at=span*((j+.5)/n-.5),y=min(h-1.7,4);
    box(at,y,-.04,1.33,1.68,.1,0xf6deb3);box(at,y,-.11,1.12,1.48,.09,0x203841);
    box(at,y-.78,-.17,1.55,.14,.38,0xe8d0a2);
    if(paint()>.38){box(at,y,-.177,1.04,1.35,.06,accent,6);box(at,y,-.22,.06,1.42,.055,0x173743)}
    else{box(at,y,-.18,.065,1.48,.08,0x755f4e);box(at,y,-.18,1.12,.07,.06,0x755f4e)}
    if(paint()>.73&&h>5.2){
     for(let v=-3;v<=3;v++)box(at+v*.24,y+.85,-.47,.24,.12,.97,v%2?0xc86039:0xf5e7bb)
    }
   }
   m.trans=null
  }
  if(h>5&&w>3){
   box(x+.6,h+.42,z,1.65,.83,1.35,0xd9caae,1);
   if(paint()>.34){rod([x,h,z],[x,h+2.8,z],.033,0x283947,4);for(let k=0;k<3;k++)box(x,h+1.7+k*.38,z,1.65-k*.33,.05,.055,0x3d4852)}
  }
 }
 let sand=0xf4c58e,stone=0xfbe2b8,terracotta=0xe69b71,blue=0x93bdc4;
 if(settings.map===1){
  // Sun Pass. A low western wall, a covered east lane and an open central arcade.
  const ochre=0xf0bd82,plaster=0xffdda1,clay=0xce8258,trim=0xffefce,arch=0x9c5e41;
  function fort(x,z,w,d,h,col,ledge=true){
   block(x,z,w,d,h);box(x,h/2,z,w,h,d,col,1);
   box(x,.26,z,w+.045,.52,d+.045,0xb28c68,3);
   box(x,h-.18,z,w+.15,.3,d+.15,trim);
   if(ledge&&h>3){
    box(x,h-.51,z,w+.12,.12,d+.12,arch);
    for(let k=-w/2+.42;k<w/2;k+=1.45)for(let n of [-1,1])box(x+k,h+.24,z+n*(d/2-.18),.68,.5,.4,col,1);
    for(let k=-w/2+1.16;k<w/2-.6;k+=2.2)for(let n of [-1,1]){
     box(x+k,h-1.52,z+n*d/2,.45,1.16,.14,0x553a2c);
     box(x+k,h-2.09,z+n*d/2,.72,.12,.28,trim)
    }
   }
  }
  function dome(x,z,h,tint,scale=1){
   let p=[1,1,.93,.72,.42,.08];for(let j=0;j<5;j++){
    let y=h+j*scale*.44;
    rod([x,y,z],[x,y+.44*scale,z],p[j]*1.83*scale,tint,12,p[j+1]*1.83*scale)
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
   dome(0,16+s*22.5,6,0x478785,1.5)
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
   box(x,4.46,z,w,.97,1.24,ochre,3);box(x,4.98,z,w+.28,.22,1.39,trim);
   for(let s of [-1,1]){
    let px=x+s*(w/2-.18);
    fort(px,z,.54,1.28,4.1,ochre,false);
    for(let j=0;j<5;j++)box(px-s*(.2+j*.19),3.36+j*.16,z,.24,1.23-.22*j,1.21,ochre,3)
   }
  }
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
  for(let [x,z,h] of [[-16.9,30,6],[16,3,6.8],[-8,29,8],[20,13,7],[-20.6,10,7]])palm(x,z,h);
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
  if(j%3===0)for(let k=0;k<6;k++){
   let cx=48*sin(a)+paint()*10,cz=16+48*cos(a)+paint()*9;
   m.rod([cx,15,cz],[cx,17+paint()*3,cz],4+paint()*3,0xfff8d9,7,2)
  }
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
  block(x,z,w,d,h+base);let y=base+h/2;
  box(x,y,z,w,h,d,0xc29563,4);
  for(let side of [-1,1]){
   box(x,y+side*(h/2-.1),z,w+.085,.19,d+.08,0x946741,4);
   for(let k of [-1,1])box(x+side*(w/2-.09),y,z+k*(d/2-.05),.23,h,.19,0xa57547,4);
   box(x+.24,y+.2,z+side*(d/2+.012),.5,.3,.03,0xeee7c1,9);
   rod([x-w/2+.1,base+.13,z+side*(d/2+.036)],[x+w/2-.1,base+h-.13,z+side*(d/2+.036)],.095,0xab7e52,4);
   rod([x+side*(w/2+.034),base+.13,z-d/2+.1],[x+side*(w/2+.034),base+h-.13,z+d/2-.1],.085,0xb3895c,4)
  }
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
 for(let k=0;k<3;k++)for(let z of [6,25]){
  let v=(x)=>[x,7.45+k*.19-1.7*(1-x*x/64),z+k*.39+x*.19];for(let x=-8;x<8;x+=2)rod(v(x),v(x+2),.021,0x31353b,3)
 }
}

