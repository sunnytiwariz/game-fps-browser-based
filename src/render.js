// A small textured triangle renderer. World units are metres, +Z is forward.
const TAU=2*Math.PI, sin=Math.sin, cos=Math.cos, abs=Math.abs, min=Math.min, max=Math.max,
 clamp=(v,lo,hi)=>max(lo,min(hi,v)), lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>lerp(a,b,Math.random());
function randomSequence(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
const paint=randomSequence(82);
const screen3d=document.getElementById("scene"), overlay=document.getElementById("hud"), hud=overlay.getContext("2d");
const ctxOptions={alpha:false,antialias:false,powerPreference:"high-performance"};
const useCPU=typeof location!=='undefined'&&new URLSearchParams(location.search).get('renderer')==='cpu';
const gl=useCPU?null:screen3d.getContext("webgl",ctxOptions), soft=gl?null:screen3d.getContext("2d");
let cachedView,storedPixels,storedDepth;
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
function makeTiles(){
 for(let i=0;i<16;i++){
  let c=sheet(256),r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  r(0,0,256,256,i===0?'white':'#eeeae5');
  if(i===1||i===2||i===3||i===4||i===5||i===6){
   if(i===2||i===3){
    let size=i===2?128:32;for(let y=0;y<256;y+=size)for(let x=-((y/size)%2)*size/2;x<256;x+=size){
     r(x,y,size,size/2,'#ada49a');r(x+1,y+1,size-2,size-2,'rgb(250,246,240)');r(x+1,y+2,size-2,size-3,'rgba(65,52,50,'+(paint()*.12)+')');
    }
   }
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
   for(let j=0;j<21500;j++) r(paint()*256,paint()*256,paint()*2.8,paint()*2.8,paint()>.36?'#463b3129':'#ffffff7d');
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
  atlas.drawImage(c.canvas,(i%4)*256,(i>>2)*256)
 }
 atlasRGBA=atlas.getImageData(0,0,1024,1024).data;
}
function uploadTexture(c,i){
 let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c.canvas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
}
function setupGL(){
 let p=gl.createProgram();
 function add(kind,s){let sh=gl.createShader(kind);gl.shaderSource(sh,s);gl.compileShader(sh); if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh)); gl.attachShader(p,sh)}
 add(gl.VERTEX_SHADER,`
 attribute vec3 aPos,aCol; attribute vec2 aUV; uniform vec3 cam; uniform mat3 view; uniform vec2 scale;
 varying vec3 tint;varying vec2 uv;varying vec3 xyz;
 void main(){vec3 v=view*(aPos-cam);gl_Position=vec4(v.xy*scale,v.z*1.001-0.082,v.z);uv=aUV;tint=aCol;xyz=aPos;}
 `);
 add(gl.FRAGMENT_SHADER,`
 precision highp float; varying vec3 tint;varying vec2 uv;varying vec3 xyz;uniform sampler2D tex,shade; uniform vec3 cam;uniform float outdoor;
 void main(){
 vec3 rgb=tint*texture2D(tex,uv).rgb;
 if(outdoor>0.5){
  float d=distance(cam,xyz);float fog=smoothstep(15.0,64.0,d)*0.55;
  if(xyz.y<0.06){float shadow=texture2D(shade,xyz.xz/64.0+vec2(.5,.25)).r;rgb*=mix(vec3(.49,.59,.73),vec3(1.),shadow);}
  rgb=mix(rgb,vec3(.87,.87,.79),fog);
 }
 gl_FragColor=vec4(rgb,1.0);}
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
function endView(){actor.render();hand.render(true);if(!gl)soft.putImageData(pixels,0,0)}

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
   let flat=data[i+6]<.25&&data[i+7]<.25&&!ground,red=r*255,green=g*255,blue=bl*255;
   let au=a[3],av=a[4],bu=b[3],bv=b[4],cu=c[3],cv=c[4];
   let az=a[2],bz=b[2],cz=c[2];
   for(let y=y0;y<=y1;y++){
    let u=ax*(x0-c[0])+ay*(y-c[1]),v=bx*(x0-c[0])+by*(y-c[1]);
    for(let x=x0,j=sw*y+x0;x<=x1;x++,j++,u+=ax,v+=bx){
     let w=1-u-v;if(u<-.000001||v<-.000001||w<-.000001)continue;
     let iz=u*az+v*bz+w*cz;if(iz<depth[j])continue;depth[j]=iz;
     if(flat){buf[j*4]=red;buf[j*4+1]=green;buf[j*4+2]=blue;continue}
     let z=1/iz,tx=((au*u+bu*v+cu*w)*z|0),ty=((av*u+bv*v+cv*w)*z|0),s=(ty*1024+tx)*4,h=1;
     if(ground){let dx=((a[5]*u+b[5]*v+c[5]*w)*z*16+512)|0,dz=((a[6]*u+b[6]*v+c[6]*w)*z*16+256)|0;h=.55+.45*(sunRGBA[(dz*1024+dx)*4]??255)/255}
     let off=j*4;buf[off]=r*atlasRGBA[s]*h;buf[off+1]=g*atlasRGBA[s+1]*h;buf[off+2]=bl*atlasRGBA[s+2]*(h*.72+.28);buf[off+3]=255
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
 sunRGBA=sunMap.getImageData(0,0,1024,1024).data;
 if(gl){
  if(!program)setupGL();
  else {gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sunMap.canvas);gl.generateMipmap(gl.TEXTURE_2D)}
  if(settings.map)gl.clearColor(.52,.74,.82,1);else gl.clearColor(.34,.69,.81,1)
 }
 stationary.freeze();resizeView()
}
