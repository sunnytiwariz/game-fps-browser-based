// A small textured triangle renderer. World units are metres, +Z is forward.
const TAU=2*Math.PI, sin=Math.sin, cos=Math.cos, abs=Math.abs, min=Math.min, max=Math.max,
 clamp=(v,lo,hi)=>max(lo,min(hi,v)), lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>lerp(a,b,Math.random());
function randomSequence(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
const paint=randomSequence(82);
const screen3d=document.getElementById("scene"), overlay=document.getElementById("hud"), hud=overlay.getContext("2d");
const ctxOptions={alpha:false,antialias:!!screen3d.hasAttribute?.("data-studio"),powerPreference:"high-performance"};
const useCPU=typeof location!=='undefined'&&new URLSearchParams(location.search).get('renderer')==='cpu';
const gl=useCPU?null:screen3d.getContext("webgl",ctxOptions), soft=gl?null:screen3d.getContext("2d");
let cachedView,storedPixels,storedDepth,contacts;
let W,H,focal,eye,axisX,axisY,axisZ,world,stationary,hand,actor,program,depth,pixels;
function resizeView(){
 let d=min(devicePixelRatio,1.5,(settings.quality===0?1280:1920)/innerWidth); W=overlay.width=Math.round(innerWidth*d); H=overlay.height=Math.round(innerHeight*d);
 d=min(d,(gl?[800,1280,1920][settings.quality]:[384,512,692][settings.quality])/innerWidth);
 screen3d.width=Math.round(innerWidth*d);screen3d.height=Math.round(innerHeight*d);
 cachedView=null;
 if(gl)gl.viewport(0,0,screen3d.width,screen3d.height);
 else{pixels=soft.createImageData(screen3d.width,screen3d.height);depth=new Float32Array(pixels.width*pixels.height)}
}
function sheet(n=1024){let e=document.createElement('canvas'); e.width=e.height=n;return e.getContext("2d")}
let atlas=sheet(),sunMap=sheet(),atlasRGBA,sunRGBA;
// Build seamless plaster and cloud textures from periodic layers of noise.
// These are baked once, not sampled procedurally by the fragment shader.
function surface(c,tile){
 const image=c.createImageData(256,256),out=image.data;
 if(!out)return;
 const random=randomSequence(560+tile);
 const grids=[2,4,8,16,32,64,128].map(n=>Float32Array.from({length:n*n},()=>random()-.5));
 function sample(i,x,y){
  let n=2<<i,g=grids[i],f=x*n/256,h=y*n/256,l=Math.floor(f),a=Math.floor(h);
  f-=l;h-=a;f*=f*(3-2*f);h*=h*(3-2*h);
  let r=(l+1)&(n-1),b=((a+1)&(n-1))*n;l&=n-1;a=(a&(n-1))*n;
  return lerp(lerp(g[a+l],g[a+r],f),lerp(g[b+l],g[b+r],f),h)
 }
 for(let y=0,k=0;y<256;y++)for(let x=0;x<256;x++,k+=4){
  const n=sample(0,x,y)+.58*sample(1,x,y)+.34*sample(2,x,y)+.23*sample(3,x,y)+.16*sample(4,x,y)+.1*sample(5,x,y);
  if(tile===13){
   let t=y/255,haze=t*t;
   let cloud=clamp((n+.29*sample(2,x,y*3)-.16)*4,0,1)*sin(Math.PI*t)*.74;
   out[k]=lerp(49+169*haze,255,cloud);out[k+1]=lerp(124+103*haze,244,cloud);out[k+2]=lerp(170+49*t,235,cloud)
  }else{
   const wear=max(0,n-.29)*63;
   const v=241+n*18-wear+sample(6,x,y)*10+(random()-.5)*7;
   out[k]=v;out[k+1]=v-wear*.26;out[k+2]=v-wear*.51
  }
  out[k+3]=255
 }
 c.putImageData(image,0,0);
 if(tile===2){
  // Irregular chamfered limestone flags with narrow seams.
  const seams=(x,y,w,h)=>{
   const b=2+random()*4;
   c.beginPath();c.moveTo(x+b,y);c.lineTo(x+w-b,y+random());
   c.lineTo(x+w,y+b);c.lineTo(x+w,y+h-b);c.lineTo(x+w-b,y+h);
   c.lineTo(x+b,y+h);c.lineTo(x,y+h-b);c.lineTo(x,y+b);c.closePath();
   c.strokeStyle='#533c2a38';c.lineWidth=1.5;c.stroke();
   c.fillStyle='rgba(125,95,82,'+(random()*.10)+')';c.fill();
   c.fillStyle='#ffffff88';c.fillRect(x+b,y+1,w-2*b,1)
  };
  for(let j=0;j<5;j++){
   const y=[0,49,107,154,206,256],offset=[-54,-10,-81,-34,-16][j];
   for(let x=offset;x<256;x+=128)seams(x,y[j],128,y[j+1]-y[j])
  }
 }
}

// Orthographic depth map seen from the sun. Rasterize static triangles once at
// map load so walls, awnings, foliage and arches cast shadows at every height.
function isSky(data,i){
 return data[i+1]>61||data[i+7]>.75&&data[i+7]<1&&data[i+6]>.25&&data[i+6]<.5
}
// Wood and blued steel share the unused G/B channels of the light map.
// The shadow pass only reads R. Keep both finishes stable across rounds.
function weaponFinishes(out){
 let seed=1861;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=0;y<256;y++){
  const fiber=random()*7,line=random()*5;
  for(let x=0,i=4096*y;x<512;x++,i+=4){
   const wave=y+5*sin(x*.016+y*.028)+2*sin(x*.033+y*.011)+
      9*Math.exp(-(((x-178)/64)**2+((y-104)/27)**2));
   const pore=sin(wave*.92+sin(wave*.26)*1.5+x*.009);
   out[i+1]=218+fiber+16*sin(wave*.18)+8*sin(wave*2.8)-32*pore**8+random()*12;
   out[i+2]=225+line+random()*18+4*sin(y*1.5+x*.035)
  }
 }
 for(let j=0;j<94;j++){
  const x=random()*470|0,y=random()*248|0,n=4+(random()*32|0),k=random()*.36-.12;
  for(let a=0;a<n;a++){
   let i=4*(1024*(y+4+Math.round(k*a))+x+a)+2;
   out[i]=j%3?255:195
  }
 }
}
function bakeSun(mesh){
 const image=sunMap.createImageData(1024,1024),out=image.data;
 if(!out)return;
 const data=mesh.data;
 for(let i=3;i<out.length;i+=4)out[i]=255;
 for(let i=0;i<mesh.used;i+=24){
  const a=data[i+1],b=data[i+9],c=data[i+17];
  if(max(a,b,c)<.03||min(a,b,c)>17||isSky(data,i))continue;
  const x=(data[i]+a*.83)*16+511.5,y=(data[i+2]+a*.54)*16+255.5;
  const dx=(data[i+8]+b*.83)*16+511.5-x,dy=(data[i+10]+b*.54)*16+255.5-y;
  const ex=(data[i+16]+c*.83)*16+511.5-x,ey=(data[i+18]+c*.54)*16+255.5-y;
  const det=dx*ey-dy*ex;if(abs(det)<.001)continue;
  const left=max(0,Math.ceil(x+min(0,dx,ex))),right=min(1023,Math.floor(x+max(0,dx,ex)));
  const top=max(0,Math.ceil(y+min(0,dy,ey))),bottom=min(1023,Math.floor(y+max(0,dy,ey)));
  for(let j=top;j<=bottom;j++){
   let u=((left-x)*ey-(j-y)*ex)/det,v=((j-y)*dx-(left-x)*dy)/det;
   for(let k=left,o=4*(j*1024+left);k<=right;k++,o+=4,u+=ey/det,v-=dy/det){
    if(u<0||v<0||u+v>1)continue;
    const h=(a+(b-a)*u+(c-a)*v)*15;
    if(h>out[o])out[o]=h
   }
  }
 }
 weaponFinishes(out);
 sunMap.putImageData(image,0,0);sunRGBA=out
}

function makeTiles(){
 for(let i=0;i<16;i++){
  let c=sheet(256),r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  r(0,0,256,256,i===0?'white':'#eeeae5');
  if(i===1||i===2||i===13)surface(c,i);
  if(i>=3&&i<=6){
   if(i===4||i===5||i===6){
    let sw=i===6?15:42;
    for(let j=0;j<256;j+=sw){
     r(0,j,256,sw,'rgba(35,30,25,'+(paint()*.11)+')');r(0,j,256,sw*.2,'#ffffffe0');r(0,j,256,2,'#32302e');r(0,j+sw-3,256,3,'#726e67');
     if(i===4) for(let n=0;n<160;n++)r(paint()*256,j+paint()*sw,2+paint()*68,paint()*2,'rgba(24,10,3,'+paint()*.18+')');
    }
   }
   for(let j=0;j<1250;j++){
    let x=paint()*256,y=paint()*256;
    r(x,y,paint()*12,paint()*9,paint()>.4?'#5747380d':'#ffffff3b');
   }
   for(let j=0;j<4100;j++) r(paint()*256,paint()*256,paint()*1.7,paint()*1.7,paint()>.36?'#463b3129':'#ffffff7d');
  }
  if(i===7||i===8){
   c.fillStyle='#fcf2cb';c.fillRect(0,0,256,256);c.lineWidth=11;c.strokeStyle=c.fillStyle=i===7?'#c64626':'#14667a';c.strokeRect(10,10,236,236);c.font='900 212px Arial';c.textAlign='center';c.fillText(i===7?'A':'B',128,203);
   for(let j=0;j<900;j++)r(paint()*256,paint()*256,paint()*3,paint()*4,'#f2e8bd42')
  }
  if(i===9) {r(0,0,256,256,'#46454a');c.fillStyle='#f8bc47'; for(let x=-320;x<260;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x+32,0);c.lineTo(x+288,256);c.lineTo(x+256,256);c.fill()}}
  if(i===10||i===11){
   r(0,0,256,256,'#154858');c.fillStyle='#fee7b1';c.font='bold 52px Arial';c.textAlign='center';c.fillText(i===10?'AZUL':'PORTO',128,144);r(30,178,196,7,'#d49f57');r(30,66,196,7,'#d49f57')
  }
  if(i===12){r(0,0,256,256,'#20303d');r(0,98,256,7,'#ffbc26');c.textAlign='center';c.fillStyle='#e4e7dc';c.font='bold 75px Arial';c.fillText('BL //',128,189)}
  if(i===14){
   r(0,0,256,256,'#c1c7cb');
   for(let j=0;j<16;j++){
    const x=j*16;
    r(x+1,9,15,238,'#fcfcf9');r(x+1,20,15,8,'#abb3b7');r(x+1,223,15,7,'#838c95');
    c.beginPath();c.moveTo(x+1,128);c.lineTo(x+8,40);c.lineTo(x+15,128);c.lineTo(x+8,216);c.closePath();c.fillStyle='#aab7bb';c.fill();
    r(x+6,104,4,48,'#ecedee')
   }
  }
  if(i===15){
   r(0,0,256,256,'#efe3be');r(7,7,242,242,'#1e303c');r(12,12,232,232,'#e8dcba');
   r(12,12,232,42,'#e3a439');r(12,184,232,60,'#23323b');
   c.textAlign='left';c.fillStyle='#20303b';c.font='900 115px Arial';c.fillText('07',22,158);
   for(let j of [177,212]){
    r(j-5,102,10,49,'#23323b');c.beginPath();c.moveTo(j,74);c.lineTo(j+15,105);c.lineTo(j-15,105);c.fillStyle='#23323b';c.fill()
   }
   for(let j=0;j<48;j++)r(21+j*4.48,198,j%3+1,30,'#fff7dc')
  }
  atlas.drawImage(c.canvas,(i%4)*256,(i>>2)*256)
 }
 atlasRGBA=atlas.getImageData(0,0,1024,1024).data;
}
function uploadTexture(c,i){
 let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c.canvas);
 if(i===1){
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  return
 }
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
}
function setupGL(){
 let p=gl.createProgram();
 function add(kind,s){let sh=gl.createShader(kind);gl.shaderSource(sh,s);gl.compileShader(sh); if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh)); gl.attachShader(p,sh)}
 add(gl.VERTEX_SHADER,`
 attribute vec3 aPos,aCol; attribute vec2 aUV; uniform vec3 cam; uniform mat3 view; uniform vec2 scale;
 varying vec3 tint;varying vec2 uv;varying vec3 xyz;varying vec3 rigNormal;
 void main(){vec3 v=view*(aPos-cam);gl_Position=vec4(v.xy*scale,v.z*1.00045-0.082,v.z);uv=aUV;tint=aCol;xyz=aPos;
  rigNormal=vec3(0.);
  if(aUV.x>4.5){
   vec2 q=aUV-vec2(6.,0.);
   vec3 n=vec3(q,1.-abs(q.x)-abs(q.y));
   n.xy-=clamp(-n.z,0.,1.)*mix(vec2(-1.),vec2(1.),step(vec2(0.),n.xy));
   rigNormal=normalize(n);
  }
 }
 `);
 const derivatives=gl.getExtension('OES_standard_derivatives');
 add(gl.FRAGMENT_SHADER,(derivatives?'#extension GL_OES_standard_derivatives : enable\n#define SURFACE_LIGHT\n':'')+`
 precision highp float;
 varying vec3 tint;varying vec2 uv;varying vec3 xyz;varying vec3 rigNormal;
 uniform sampler2D tex,shade;uniform vec3 cam;uniform float outdoor;
 float shadeAt(vec2 st,float y){
  return smoothstep(.085,.25,texture2D(shade,st).r*17.-y);
 }
 void main(){
  if(outdoor>3.5){
   vec2 p=(uv-vec2(.125))/.123;
   float feather=1.-smoothstep(.1,1.,dot(p,p));
   gl_FragColor=vec4(.07,.105,.15,tint.r*feather);
   return;
  }
  bool smoothMesh=uv.x>4.5;
  vec3 rgb=tint*texture2D(tex,smoothMesh?vec2(.125):uv).rgb;
  bool finish=uv.y>1. && uv.x<.5;
  if(finish){
   vec2 detail=texture2D(shade,vec2(fract(uv.x*4.)*.5,uv.y-1.)).gb;
   float grain=uv.x<.25 ? detail.x : detail.y;
   rgb=tint*(grain*1.12);
   if(uv.x>.25)rgb+=.065*smoothstep(.95,.999,grain);
  }
  if(xyz.y>62.99 || (uv.y>.75 && uv.y<1. && uv.x>.25 && uv.x<.5)){gl_FragColor=vec4(rgb,1.);return;}
  bool hand=outdoor<.5;
  bool actor=outdoor>1.5;
  vec3 toEye=hand?-xyz:cam-xyz;
  #ifdef SURFACE_LIGHT
   // Use face normals for chamfer highlights, without a second vertex stream.
   vec3 n=cross(dFdx(xyz),dFdy(xyz));
   n*=inversesqrt(max(dot(n,n),1.e-21));
   vec3 viewDir=normalize(toEye);
   n*=sign(dot(n,viewDir));
   // Smooth character surfaces carry world-space normals, while rigid
   // armor, the stage and the map retain their geometric face normals.
   if(smoothMesh){
    vec3 normal=rigNormal*inversesqrt(max(dot(rigNormal,rigNormal),1.e-12));
    n=dot(normal,viewDir)<0. ? -normal : normal;
   }
   vec3 light=normalize(vec3(-.83,1.,-.54));
   float diffuse=max(0.,dot(n,light));
   float edge=1.-max(0.,dot(n,viewDir));
   if(actor||hand){
    float gloss=max(0.,dot(n,normalize(light+viewDir)));
    bool skin=!finish && rgb.r>rgb.g*1.17 && rgb.g>.29 && rgb.b>rgb.g*.68;
    bool fabric=uv.x>4.5 && !skin;
    vec3 shadowTint=skin?vec3(.84,.71,.73):vec3(.70,.79,.93);
    vec3 sunTint=vec3(1.25,1.21,1.16);
    float wrap=dot(n,light);
    float key=skin?smoothstep(-.51,.92,wrap):smoothstep(-.24,.88,wrap);
    rgb*=mix(shadowTint,sunTint,key)+.07*n.y;
    if(skin)rgb+=vec3(.046,.011,.008)*max(0.,1.-abs(wrap*2.6));
    rgb+=vec3(.46,.72,1.)*edge*edge*(hand ? .081 : .106);
    rgb+=vec3(1.,.9,.74)*pow(gloss,skin?19.:30.)*(skin ? .051 : (hand ? .24 : (fabric ? .048 : .115)));
    if(finish){
     // Sky sheen rolls over rounded surfaces as the view model turns.
     float sky=reflect(-viewDir,n).y;
     rgb+=uv.x<.25 ? vec3(1.,.71,.39)*pow(gloss,12.)*.12
      : vec3(.73,.86,1.)*(.052*smoothstep(-.05,.29,sky)+.085*edge*edge+.2*pow(gloss,60.));
    }
    if(actor){
     float rim=max(0.,dot(n,normalize(vec3(.84,.64,.34))));
     rgb+=vec3(.98,.77,.50)*rim*rim*edge*.43;
     float bounce=max(0.,dot(n,vec3(-.63,-.32,.69)));
     rgb+=vec3(.19,.35,.51)*bounce*bounce*edge*.39;
    }
   }else{
    rgb*=.89+.19*diffuse+.055*n.y;
   }
  #endif
  if(outdoor>.5 && outdoor<2.5){
   vec2 st=(xyz.xz+xyz.y*vec2(.83,.54))/64.+vec2(.5,.25);
   vec2 k=vec2(.00047,.00047);
   float blocked=.25*(shadeAt(st+k,xyz.y)+shadeAt(st-k,xyz.y)+shadeAt(st+vec2(k.x,-k.y),xyz.y)+shadeAt(st+vec2(-k.x,k.y),xyz.y));
   float inBounds=step(0.,min(st.x,st.y))*step(max(st.x,st.y),1.);
   vec3 ambient=actor?vec3(.82,.88,.99):vec3(.57,.67,.83);
   rgb*=mix(vec3(1.06,1.02,.97),ambient,blocked*inBounds);
   rgb*=mix(.83,1.,smoothstep(.025,.82,xyz.y)+1.-step(.025,xyz.y));
   float d=length(toEye);
   float fog=smoothstep(3.,56.,d)*.58;
   rgb=mix(rgb,vec3(.87,.865,.815),fog);
  }
  gl_FragColor=vec4(rgb,1.);
 }
 `);
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
 program={p}; for(let name of ['cam','view','scale','tex','shade','outdoor'])program[name]=gl.getUniformLocation(p,name);
 program.attrs=['aPos','aCol','aUV'].map(n=>gl.getAttribLocation(p,n));
 uploadTexture(atlas,0);uploadTexture(sunMap,1);
 gl.uniform1i(program.tex,0);gl.uniform1i(program.shade,1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.34,.69,.81,1)
}
// Reuse interleaved vertex storage across frames. Grow only when a scene exceeds capacity.
const rings = [];
function ringTable(n){
 if(rings[n])return rings[n];
 let table=new Float64Array(n*3);
 for(let j=0;j<n;j++){let t=TAU*(j+1)/n;table[j*3]=cos(t);table[j*3+1]=sin(t);table[j*3+2]=.84+.24*cos(t-1)}
 return rings[n]=table
}
class Batch{
 constructor(){this.buf=gl&&gl.createBuffer();this.data=new Float32Array(32768);this.used=0;this.capacity=0;this.trans=null;this.coords=Array.from({length:8},()=>[0.,0.,0.])}
 locate(x=0,y=0,z=0,ang=0){this.trans=[x,y,z,cos(ang),sin(ang)]}
 point(p){let a=this.trans;if(!a)return p;return [a[0]+p[0]*a[3]+p[2]*a[4],a[1]+p[1],a[2]+p[2]*a[3]-p[0]*a[4]]}
 tri(a,b,c,col,brightness=1){this.quad(a,b,c,null,col,0,brightness)}
 quad(a,b,c,d,col,t=0,k=1,bottom=1){
  let r=((col>>16)&255)*k/255,g=((col>>8)&255)*k/255,bl=(col&255)*k/255,u=(t%4+.008)/4,v=((t>>2)+.008)/4;
  if(this.used+48>this.data.length){
   let grown=new Float32Array(this.data.length*2);grown.set(this.data);this.data=grown
  }
  this.vertex(a,r,g,bl,u,v);
  this.vertex(b,r,g,bl,u+.246,v);
  this.vertex(c,r*bottom,g*bottom,bl*bottom,u+.246,v+.246);
  if(d){
   let n=this.used,arr=this.data;
   // Reuse already transformed corners of the first triangle.
   for(let j=0;j<8;j++){arr[n+j]=arr[n-24+j];arr[n+8+j]=arr[n-8+j]}
   this.used=n+16;
   this.vertex(d,r*bottom,g*bottom,bl*bottom,u,v+.246)
  }
 }
 vertex(p,r,g,b,u,v){
  let tr=this.trans,arr=this.data,i=this.used;
  if(tr){
   arr[i]=tr[0]+p[0]*tr[3]+p[2]*tr[4];arr[i+1]=p[1]+tr[1];arr[i+2]=tr[2]+p[2]*tr[3]-p[0]*tr[4]
  }else{arr[i]=p[0];arr[i+1]=p[1];arr[i+2]=p[2]}
  arr[i+3]=r;arr[i+4]=g;arr[i+5]=b;arr[i+6]=u;arr[i+7]=v;this.used=i+8
 }
 // Loft strips use six interleaved vertices per quad. Average the tangent
 // directions across ring seams and adjacent bands to keep skin continuous.
 smoothRings(start,segments,levels){
  const v=this.data,pitch=48*segments,top=start+(levels-2)*pitch;
  if(levels<2||this.used-start!==(levels-1)*pitch)return;
  for(let row=0;row<levels;row++){
   const line=row===levels-1?top+40:start+row*pitch;
   const last=row===0?line:start+(row-1)*pitch;
   const next=row===levels-1?line:start+row*pitch+40;
   for(let j=0;j<segments;j++){
    const left=j===0?segments-1:j-1,right=j===segments-1?0:j+1;
    let l=line+48*left,r=line+48*right;
    const low=last+48*j,high=next+48*j;
    let tx=v[r]-v[l],ty=v[r+1]-v[l+1],tz=v[r+2]-v[l+2];
    // A ring may collapse into a point at the crown of a head or a shoulder.
    if(tx*tx+ty*ty+tz*tz<1e-12){
     const neighbor=row===0?next:last;
     l=neighbor+48*left;r=neighbor+48*right;
     tx=v[r]-v[l];ty=v[r+1]-v[l+1];tz=v[r+2]-v[l+2]
    }
    const hx=v[high]-v[low],hy=v[high+1]-v[low+1],hz=v[high+2]-v[low+2];
    let x=ty*hz-tz*hy,y=tz*hx-tx*hz,z=tx*hy-ty*hx;
    const length=abs(x)+abs(y)+abs(z);
    if(length<1e-10){x=0;y=1;z=0}
    else{x/=length;y/=length;z/=length}
    let u,w;
    if(gl){
     // Octahedral mapping leaves the underlying vertex stride unchanged.
     u=6+(z<0?(1-abs(y))*(x<0?-1:1):x);
     w=z<0?(1-abs(x))*(y<0?-1:1):y
    }else{
     const norm=1/(Math.sqrt(x*x+y*y+z*z)||1);
     const incidence=(-.59*x+.69*y-.414*z)*norm;
     u=6;w=.91+.26*incidence+.085*(1-abs(z)*norm)
    }
    if(row<levels-1){
     const a=start+row*pitch+48*j,b=start+row*pitch+48*left;
     v[a+6]=v[a+30]=v[b+14]=u;v[a+7]=v[a+31]=v[b+15]=w
    }
    if(row>0){
     const a=start+(row-1)*pitch+48*j,b=start+(row-1)*pitch+48*left;
     v[a+46]=v[b+22]=v[b+38]=u;v[a+47]=v[b+23]=v[b+39]=w
    }
   }
  }
 }
 // Boxes are centered on all three axes.
 box(x,y,z,w,h,d,col,t=0,shade=1){
  const offset=this.used;
  let l=x-w/2,r=x+w/2,b=y-h/2,a=y+h/2,f=z-d/2,e=z+d/2,ao=h>1.5?.78:.94;
  let [A,B,C,D,E,F,G,I]=this.coords;
  A[0]=D[0]=E[0]=I[0]=l;B[0]=C[0]=F[0]=G[0]=r;
  A[1]=B[1]=C[1]=D[1]=a;E[1]=F[1]=G[1]=I[1]=b;
  A[2]=B[2]=E[2]=F[2]=f;C[2]=D[2]=G[2]=I[2]=e;
  this.quad(A,B,F,E,col,t,.96*shade,ao);this.quad(C,D,I,G,col,t,.73*shade,ao);
  this.quad(D,A,E,I,col,t,1.09*shade,ao);this.quad(B,C,G,F,col,t,.65*shade,ao);
  this.quad(D,C,B,A,col,t,1.16*shade);if(b>.003)this.quad(E,F,G,I,col,t,.54*shade);
  if(!gl&&this===stationary){if(!this.closed)this.closed=[];for(let k=offset;k<this.used;k+=24)this.closed[k/24]=true}
 }
 rod(a,b,r,col,n=6,endR=r){
  let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],inv=1/(Math.sqrt(x*x+y*y+z*z)||1);
  x*=inv;y*=inv;z*=inv;
  let ux=0,uy=0,uz=0;
  if(abs(x)<.8){uy=z;uz=-y}else{ux=-z;uz=x}
  inv=1/(Math.sqrt(ux*ux+uy*uy+uz*uz)||1);ux*=inv;uy*=inv;uz*=inv;
  let vx=y*uz-z*uy,vy=z*ux-x*uz,vz=x*uy-y*ux;
  let table=ringTable(n),[l,m,h,k]=this.coords;
  l[0]=a[0]+ux*r;l[1]=a[1]+uy*r;l[2]=a[2]+uz*r;
  m[0]=b[0]+ux*endR;m[1]=b[1]+uy*endR;m[2]=b[2]+uz*endR;
  for(let j=0;j<n*3;j+=3){
   let c=table[j],s=table[j+1],dx=ux*c+vx*s,dy=uy*c+vy*s,dz=uz*c+vz*s;
   h[0]=a[0]+dx*r;h[1]=a[1]+dy*r;h[2]=a[2]+dz*r;
   k[0]=b[0]+dx*endR;k[1]=b[1]+dy*endR;k[2]=b[2]+dz*endR;
   this.quad(l,h,k,m,col,0,table[j+2]);this.tri(l,h,a,col,.72);this.tri(k,m,b,col,1.08);
   let swap=l;l=h;h=swap;swap=m;m=k;k=swap
  }
 }
 freeze(){this.data=this.data.slice(0,this.used);
 if(!gl){
  this.chunks=[];const d=this.data;
  for(let a=0;a<d.length;){
   let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,f=Infinity,e=-Infinity,j=a;
   for(;j<d.length&&j-a<24*32;j+=24){
    let x=d[j],y=d[j+1],z=d[j+2];
    if(j>a&&(x<l-2||x>r+2||z<f-2||z>e+2||r-l>10||t-b>10||e-f>10))break;
    for(let k=j;k<j+24;k+=8){l=min(l,d[k]);r=max(r,d[k]);f=min(f,d[k+2]);e=max(e,d[k+2]);b=min(b,d[k+1]);t=max(t,d[k+1])}
   }
   this.chunks[a/24]={x:(l+r)/2,y:(b+t)/2,z:(f+e)/2,r:Math.hypot(r-l,t-b,e-f)/2,next:j};a=j
  }
 }
 if(gl){gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,this.data,gl.STATIC_DRAW)}this.fixed=true}
 render(local=false){
  if(!this.used)return;
  if(!gl){software(this.data,local,this.used);return}
  gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);if(!this.fixed){
   if(this.capacity<this.data.byteLength){
    this.capacity=this.data.byteLength;gl.bufferData(gl.ARRAY_BUFFER,this.capacity,gl.DYNAMIC_DRAW)
   }
   gl.bufferSubData(gl.ARRAY_BUFFER,0,this.data.subarray(0,this.used))
  }
  for(let i=0;i<3;i++){let j=program.attrs[i];gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,i===2?2:3,gl.FLOAT,false,32,i*12)}
  if(local){
   gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix3fv(program.view,false,[1,0,0,0,1,0,0,0,1]);gl.uniform3f(program.cam,0,0,0);gl.uniform2f(program.scale,1.5*H/W,1.5);gl.uniform1f(program.outdoor,0)
  }
  gl.drawArrays(gl.TRIANGLES,0,this.used/8)
 }
}
function beginView(cam,fov){
 let a=cam.yaw,p=cam.pitch,ca=cos(a),sa=sin(a),cp=cos(p),sp=sin(p);
 eye=[cam.x,cam.y,cam.z];axisX=[ca,0,-sa];axisY=[-sa*sp,cp,-ca*sp];axisZ=[sa*cp,sp,ca*cp];focal=H*.5/Math.tan(fov*.5);
 if(gl){
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix3fv(program.view,false,[ca,-sa*sp,sa*cp,0,cp,sp,-sa,-ca*sp,ca*cp]);
  gl.uniform3fv(program.cam,eye);gl.uniform2f(program.scale,2*focal/W,2*focal/H);gl.uniform1f(program.outdoor,1)
 }
 actor.used=hand.used=0;actor.trans=hand.trans=null;
 if(gl){
  if(!contacts)contacts=new Batch();
  contacts.used=0
 }
 if(gl){stationary.render();return}
 let view=[...eye,...axisZ,focal];
 if(cachedView&&view.every((v,i)=>v===cachedView[i])){
  pixels.data.set(storedPixels);depth.set(storedDepth);return
 }
 depth.fill(0);new Uint32Array(pixels.data.buffer).fill(0xffd0ab62);
 stationary.render();cachedView=view;
 if(!storedPixels||storedPixels.length!==pixels.data.length){storedPixels=pixels.data.slice();storedDepth=depth.slice()}
 else{storedPixels.set(pixels.data);storedDepth.set(depth)}
}
function project(x,y,z){
 let a=x-eye[0],b=y-eye[1],c=z-eye[2],d=a*axisZ[0]+b*axisZ[1]+c*axisZ[2];
 return d>.08?[W*.5+(a*axisX[0]+c*axisX[2])*focal/d,H*.5-(a*axisY[0]+b*axisY[1]+c*axisY[2])*focal/d,d]:null
}
function endView(){
 if(gl){
  if(contacts.used){
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.depthMask(false);gl.uniform1f(program.outdoor,4);contacts.render();
   gl.depthMask(true);gl.disable(gl.BLEND)
  }
  gl.uniform1f(program.outdoor,stationary.used?2:3)
 }
 actor.render();hand.render(true);if(!gl)soft.putImageData(pixels,0,0)
}

// Depth-buffered fallback for browsers that disable WebGL.
const clipScratch=Array.from({length:5},()=>new Float64Array(7)),clipOutput=[];
function software(data,local,count){
 const sw=pixels.width,sh=pixels.height,buf=pixels.data,f=local?sh*.75:focal*sh/H;
 if(local) depth.fill(0);
 let tmp=clipScratch,near=.044;
 let hAngle=sw*.5/f,vAngle=sh*.5/f;
 let chunkEnd=0;
 
 for(let i=0;i<count;i+=24){
  if(data===stationary.data&&i>=chunkEnd){
   let box=stationary.chunks[i/24];chunkEnd=box.next;
   let x=box.x-eye[0],y=box.y-eye[1],z=box.z-eye[2],d=x*axisZ[0]+y*axisZ[1]+z*axisZ[2];
   if(d< -box.r||abs(axisX[0]*x+axisX[2]*z)>d*hAngle+box.r*(1+hAngle)||abs(axisY[0]*x+axisY[1]*y+axisY[2]*z)>d*vAngle+box.r*(1+vAngle)){i=chunkEnd-24;continue}
  }
  let behind=0,mask=15;
  for(let k=0;k<3;k++){
   let j=i+k*8,p=tmp[k],x=data[j],y=data[j+1],z=data[j+2];
   if(local){p[0]=x;p[1]=y;p[2]=z}else{
    x-=eye[0];y-=eye[1];z-=eye[2];p[0]=axisX[0]*x+axisX[2]*z;p[1]=axisY[0]*x+axisY[1]*y+axisY[2]*z;p[2]=axisZ[0]*x+axisZ[1]*y+axisZ[2]*z
   }
   if(p[2]<near)behind++;
   let sx=hAngle*p[2],sy=vAngle*p[2];
   mask&=(p[0]<-sx?1:0)|(p[0]>sx?2:0)|(p[1]<-sy?4:0)|(p[1]>sy?8:0)
   p[3]=data[j+6]*1024;p[4]=data[j+7]*1024;p[5]=data[j];p[6]=data[j+2]
  }
  if(behind===3||mask)continue;
  let pts=tmp,num=3;
  if(behind){
   pts=clipOutput;let a=tmp[2],cl=3;num=0;for(let t=0;t<3;t++){let b=tmp[t];
    if((a[2]<near)!=(b[2]<near)){let t=(near-a[2])/(b[2]-a[2]);let q=tmp[cl++];for(let j=0;j<7;j++)q[j]=lerp(a[j],b[j],t);pts[num++]=q}
    if(b[2]>=near)pts[num++]=b;a=b
   }
  }
  for(let q=0;q<num;q++){let p=pts[q],iz=1/p[2];p[0]=p[0]*f*iz+sw/2;p[1]=sh/2-p[1]*f*iz;p[2]=iz;for(let j=3;j<7;j++)p[j]*=iz}
  for(let k=2;k<num;k++){
   let a=pts[0],b=pts[k-1],c=pts[k],x0=max(0,Math.ceil(min(a[0],b[0],c[0]))),x1=min(sw-1,Math.floor(max(a[0],b[0],c[0]))),y0=max(0,Math.ceil(min(a[1],b[1],c[1]))),y1=min(sh-1,Math.floor(max(a[1],b[1],c[1])));
   if(x0>x1||y0>y1)continue;
   let ar=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(abs(ar)<.001||(ar<0&&data===stationary.data&&stationary.closed[i/24]))continue;
   let ax=(b[1]-c[1])/ar,ay=(c[0]-b[0])/ar,bx=(c[1]-a[1])/ar,by=(a[0]-c[0])/ar;
   let ground=!local&&data[i+1]<.06&&data[i+9]<.06&&data[i+17]<.06;
   let r=data[i+3],g=data[i+4],bl=data[i+5];
   const scenery=data===stationary.data&&!isSky(data,i);
   const shaded=data[i+6]>4.5;
   let flat=data[i+6]<.25&&data[i+7]<.25&&!ground&&!scenery,red=r*255,green=g*255,blue=bl*255;
   let au=a[3],av=a[4],bu=b[3],bv=b[4],cu=c[3],cv=c[4];
   let az=a[2],bz=b[2],cz=c[2];
   for(let y=y0;y<=y1;y++){
    let u=ax*(x0-c[0])+ay*(y-c[1]),v=bx*(x0-c[0])+by*(y-c[1]);
    for(let x=x0,j=sw*y+x0;x<=x1;x++,j++,u+=ax,v+=bx){
     let w=1-u-v;if(u<-.000001||v<-.000001||w<-.000001)continue;
     let iz=u*az+v*bz+w*cz;if(iz<depth[j])continue;depth[j]=iz;
     if(shaded){
      const light=(av*u+bv*v+cv*w)/(iz*1024);
      buf[j*4]=red*light;buf[j*4+1]=green*light;buf[j*4+2]=blue*light;continue
     }
     if(flat){buf[j*4]=red;buf[j*4+1]=green;buf[j*4+2]=blue;continue}
     let z=1/iz,tx=((au*u+bu*v+cu*w)*z|0),ty=((av*u+bv*v+cv*w)*z|0),s=(ty*1024+tx)*4,h=1;
     if(ty>=1024){
      const f=sunRGBA[((ty-1024)*1024+(tx&255)*2)*4+(tx<256?1:2)]*1.12;
      buf[j*4]=r*f;buf[j*4+1]=g*f;buf[j*4+2]=bl*f;continue
     }
     if(scenery){
      const yWorld=eye[1]+z*(axisZ[1]+axisY[1]*(sh*.5-y)/f);
      const dx=(((a[5]*u+b[5]*v+c[5]*w)*z+yWorld*.83)*16+512)|0;
      const dz=(((a[6]*u+b[6]*v+c[6]*w)*z+yWorld*.54)*16+256)|0;
      if((dx|dz)>>>10===0&&sunRGBA[(dz*1024+dx)*4]>yWorld*15+2)h=.59
     }
     let off=j*4;buf[off]=r*atlasRGBA[s]*h;buf[off+1]=g*atlasRGBA[s+1]*(h*.78+.22);buf[off+2]=bl*atlasRGBA[s+2]*(h*.47+.53);buf[off+3]=255
    }
   }
  }
 }
}
function initializeRenderer(){
 if(!actor){makeTiles();actor=new Batch();hand=new Batch()}
 else if(gl){gl.deleteBuffer(stationary.buf)}
 sunMap=sheet();solids.length=0;G.grid=null;Object.assign(sites[0],{x:-12,z:10});Object.assign(sites[1],{x:12,z:10});
 stationary=new Batch();createPort(stationary);
 bakeSun(stationary);
 if(gl){
  if(!program)setupGL();
  else {gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sunMap.canvas)}
  if(settings.map)gl.clearColor(.52,.74,.82,1);else gl.clearColor(.34,.69,.81,1)
 }
 stationary.freeze();resizeView()
}
