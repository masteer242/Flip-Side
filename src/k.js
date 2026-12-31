/* ---------- Graphics quality ---------- */
const GFX={low:{pbr:0,tex:256,fppm:80,sm:1024,pc:2.7,cs:1,seg:14,lights:3,rad:1,leaf:0,fx:0},
  medium:{pbr:1,tex:512,fppm:112,sm:2048,pc:1.75,fur:4,cs:1.5,seg:20,lights:4,rad:2.2,leaf:11,fx:1100,tree:34,oct:4,rat:1.25},
  high:{pbr:1,tex:768,fppm:144,sm:4096,pc:1.15,fur:8,cs:2,seg:28,lights:6,rad:3.2,leaf:18,fx:2400,tree:62,oct:5,rat:1.6,post:1,bulbShadow:1}};
let Q=GFX.low,Qn='low';
const gfxPick=()=>GFX[S.set.gfx]?S.set.gfx:(touch||matchMedia('(pointer:coarse)').matches)?'low':'medium';

/* ---------- What a colour is made of: vertex-coloured models get wood grain, brushed metal, weave and so on ---------- */
const KIND=new Map();{const s=(k,l)=>l.split(' ').forEach(c=>KIND.set('#'+c,k));
  s(1,'b98852 a37443 a57a4b 8d6539 8b6a48 74583e 7a5636 7a5a3c a57f56 ad875e 9c764f b08a58 6b4e30 c89b6a c99b62 d4a86f 5b4630');
  s(2,'cdd5dd 8b97a6 5d6470 cfd6de e8edf2 aeb7c2 39424f 8894a3 b9c1cb aeb8c4 c9d0d9 7f8b99 c57a45 cf8450 a8622f b56b39 d7b45a d9b04c c9a24a b98d2f e8b93a a87333');
  s(3,'1d3a7a 2a4d99 7e8b5c a9743c e8cf9f 20252f 3b4a6b');s(4,'2f8f46 3ba356 46b263 3f9a47 5fbf4a 4f8f35');s(6,'1d2129 111319');s(7,'e0ac83 8a5a3c f0c9a6');}
const CH=(()=>{ // a box with softened edges: 24 corners, one per face, joined by bevels
  const v=[],id={};for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])for(let a=0;a<3;a++){id[[x,y,z,a]]=v.length;v.push([x,y,z,a]);}
  const I=[],pos=q=>q.slice(0,3).map((c,i)=>i===q[3]?c:c*.8),tri=(a,b,c)=>{const p=pos(v[a]),q=pos(v[b]),r=pos(v[c]),e=q.map((n,i)=>n-p[i]),f=r.map((n,i)=>n-p[i]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],m=p.map((n,i)=>n+q[i]+r[i]);I.push(...(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]>0?[a,b,c]:[a,c,b]));};
  const at=(o,a)=>id[[o[0],o[1],o[2],a]];for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3;for(const s of[-1,1]){const k=(p,q)=>{const o=[0,0,0];o[a]=s;o[b]=p;o[c]=q;return at(o,a);};tri(k(-1,-1),k(1,-1),k(1,1));tri(k(-1,-1),k(1,1),k(-1,1));
      for(const t of[-1,1]){const e=(q,ax)=>{const o=[0,0,0];o[a]=s;o[b]=t;o[c]=q;return at(o,ax);};tri(e(-1,a),e(1,a),e(1,b));tri(e(-1,a),e(1,b),e(-1,b));}}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])tri(at([x,y,z],0),at([x,y,z],1),at([x,y,z],2));return{v,I};})();

/* ---------- Tiling surface textures: colour, plus a map holding surface angle (red, green) and roughness (blue) ---------- */
let PAT={},NRM_={},P2=256,NZ;
function noiseField(){ // 256 square, wraps round
  const n=256,o=[];const r=rngOf(4242);const layer=f=>{const g=new Float32Array(f*f).map(()=>r()),a=new Float32Array(n*n),sm=t=>t*t*(3-2*t);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*f,v=y/n*f,i=u|0,j=v|0,s=sm(u-i),t=sm(v-j),G2=(p,q)=>g[(q%f)*f+p%f];a[y*n+x]=lerp(lerp(G2(i,j),G2(i+1,j),s),lerp(G2(i,j+1),G2(i+1,j+1),s),t);}return a;};
  const L=[4,8,16,32,64,128].map(layer),mix=(w)=>{const a=new Float32Array(n*n);let s=0;w.forEach(q=>s+=q);for(let i=0;i<a.length;i++){let v=0;for(let k=0;k<6;k++)if(w[k])v+=L[k][i]*w[k];a[i]=clamp((v/s-.5)*1.7+.5,0,1);}return a;};
  return{r:mix([0,0,2,2,1,1]),g:mix([0,0,0,0,1,2]),b:mix([0,1,2,2,1,1]),a:mix([4,3,2,1,.5,.2]),n};}
function noiseTex(){const {n,r,g,b,a}=NZ,d=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){d[i*4]=r[i]*255;d[i*4+1]=g[i]*255;d[i*4+2]=b[i]*255;d[i*4+3]=a[i]*255;}const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;}
/* draw(A,H,R,r): colour, height and roughness on 256-unit canvases that cover 2 m. o: strength, fine noise, grain */
function bake(draw,seed,o={}){const n=P2,k=n/256,mk=()=>mkCanvas(n,n,x=>x.scale(k,k)),A=mk(),H=mk(),R=mk();H.x.fillStyle='#808080';H.x.fillRect(0,0,256,256);R.x.fillStyle='#d0d0d0';R.x.fillRect(0,0,256,256);draw(A.x,H.x,R.x,rngOf(seed));
  if(!Q.pbr&&!o.force){return[A,null];}
  const a=A.x.getImageData(0,0,n,n),h=H.x.getImageData(0,0,n,n).data,q=R.x.getImageData(0,0,n,n).data,F=new Float32Array(n*n),nz=NZ,fn=o.fine??.05,cn=o.cloud??.1,gr=o.grain||0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,u=x*256/n|0,v=y*256/n|0,j=v*256+u,f=nz.g[((v*2)&255)*256+((u*2)&255)],c=nz.a[j],g=gr?nz.r[((v*6)&255)*256+((u>>1)&255)]:.5;F[i]=h[i*4]/255+(f-.5)*fn+(g-.5)*gr*.35;const m=1+(c-.5)*cn*2+(f-.5)*fn*1.6+(g-.5)*gr*1.1;a.data[i*4]*=m;a.data[i*4+1]*=m;a.data[i*4+2]*=m;}
  A.x.putImageData(a,0,0);const N=mkCanvas(n,n),d=N.x.createImageData(n,n),st=(o.st??1)*n/256*1.6;
  for(let y=0;y<n;y++){const y0=(y+n-1)%n*n,y1=(y+1)%n*n,yy=y*n;for(let x=0;x<n;x++){const dx=(F[yy+(x+n-1)%n]-F[yy+(x+1)%n])*st,dy=(F[y1+x]-F[y0+x])*st,l=1/Math.hypot(dx,dy,1),i=(yy+x)*4;d.data[i]=(dx*l*.5+.5)*255;d.data[i+1]=(dy*l*.5+.5)*255;d.data[i+2]=clamp(q[i]+(F[yy+x]-.5)*-40,8,255);d.data[i+3]=255;}}
  N.x.putImageData(d,0,0);return[A,N];}
const gray=v=>{const n=clamp(v*255|0,0,255);return`rgb(${n},${n},${n})`;};
function planks(c,gl=.55){return(A,H,R,r)=>{R.fillStyle=gray(gl);R.fillRect(0,0,256,256);for(let i=0;i<8;i++){const o=(i*97)%256;for(const j of[-1,0,1]){const w=i%3?256:160,X=o+j*256;const t=[.82+r()*.3,.82+r()*.3];for(const [x0,ww,q] of w===256?[[X,256,0]]:[[X,160,0],[X+160,96,1]]){const s=rngOf(i*7+q*3+1);A.fillStyle=tint(c,.8+s()*.34);A.fillRect(x0,i*32,ww,32);A.save();A.beginPath();A.rect(x0,i*32,ww,32);A.clip();
        for(let k=0;k<13;k++){const y=i*32+s()*32,b=s(-4,4);A.strokeStyle=tint(c,s()<.6?.55:1.25);A.globalAlpha=.1+s()*.22;A.lineWidth=.5+s()*1.5;A.beginPath();A.moveTo(x0,y);A.bezierCurveTo(x0+ww*.3,y+b,x0+ww*.7,y-b,x0+ww,y+b*.4);A.stroke();}
        if(s()<.55){const kx=x0+s(.2,.8)*ww,ky=i*32+s(9,23);for(let e=5;e>0;e--){A.globalAlpha=.22;A.strokeStyle=tint(c,.4);A.lineWidth=1;A.beginPath();A.ellipse(kx,ky,e*2.2,e*1.05,0,0,7);A.stroke();}A.globalAlpha=.7;A.fillStyle=tint(c,.38);A.beginPath();A.ellipse(kx,ky,2.6,1.7,0,0,7);A.fill();}
        A.restore();A.globalAlpha=1;H.fillStyle=gray(.62+s()*.05);H.fillRect(x0+1.1,i*32+1.1,ww-2.2,29.8);A.fillStyle=tint(c,.32);A.fillRect(x0,i*32,ww,1);A.fillRect(x0,i*32,1,32);H.fillStyle=gray(.25);H.fillRect(x0,i*32,ww,1.2);H.fillRect(x0,i*32,1.2,32);for(const e of[5,ww-6])for(const y of[7,25]){A.fillStyle=tint(c,.35);A.fillRect(x0+e,i*32+y,1.3,1.3);}}}}};}
const tiles=(nx,ny,col,gap,gl,ht=.7)=>(A,H,R,r)=>{const w=256/nx,h=256/ny;A.fillStyle=gap;A.fillRect(0,0,256,256);H.fillStyle=gray(.3);H.fillRect(0,0,256,256);R.fillStyle=gray(.95);R.fillRect(0,0,256,256);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const c=col(i,j),b=1.6;A.fillStyle=tint(c,.93+r()*.13);A.beginPath();A.roundRect(i*w+b,j*h+b,w-2*b,h-2*b,2);A.fill();for(let k=0;k<4;k++){H.fillStyle=gray(.3+(ht-.3)*(k+1)/4+r()*.01);H.beginPath();H.roundRect(i*w+b+k*.7,j*h+b+k*.7,w-2*b-k*1.4,h-2*b-k*1.4,2);H.fill();}R.fillStyle=gray(gl+r()*.05);R.beginPath();R.roundRect(i*w+b,j*h+b,w-2*b,h-2*b,2);R.fill();}};
const rows=(n,w,off,h,cols,gap,o={})=>(A,H,R,r)=>{A.fillStyle=gap;A.fillRect(0,0,256,256);H.fillStyle=gray(.28);H.fillRect(0,0,256,256);R.fillStyle=gray(.96);R.fillRect(0,0,256,256);const g=o.g||1.5;for(let j=0;j<n;j++){const cnt=Math.round(256/w);for(let i=0;i<cnt;i++){const c=tint(pick2(cols,r),(o.lo||.82)+r()*(o.va||.32)),hh=.66+r()*.14,sk=r(-.5,.5);for(const d of[0,-256]){const x=i*w+(j%2?off:0)+d,y=j*h;if(x>256||x+w<0)continue;A.fillStyle=c;A.beginPath();A.roundRect(x+g,y+g+sk*.5,w-2*g,h-2*g,o.rd??1.6);A.fill();for(let k=0;k<3;k++){H.fillStyle=gray(.28+(hh-.28)*(k+1)/3);H.beginPath();H.roundRect(x+g+k*.6,y+g+k*.6+sk*.5,w-2*g-k*1.2,h-2*g-k*1.2,o.rd??1.6);H.fill();}R.fillStyle=gray((o.gl||.82)+r()*.1);R.fillRect(x+g,y+g,w-2*g,h-2*g);}}}
  for(let i=0;i<(o.chip||0);i++){const x=r()*256,y=r()*256,s=1+r()*3;H.fillStyle=gray(.36);H.globalAlpha=.8;H.beginPath();H.arc(x,y,s,0,7);H.fill();A.globalAlpha=.4;A.fillStyle=gap;A.beginPath();A.arc(x,y,s,0,7);A.fill();A.globalAlpha=1;H.globalAlpha=1;}};
const pick2=(a,r)=>a[Math.min(a.length-1,r()*a.length|0)];
const ground=(cols,o={})=>(A,H,R,r)=>{A.fillStyle=cols[0];A.fillRect(0,0,256,256);R.fillStyle=gray(o.gl||.95);R.fillRect(0,0,256,256);for(let i=0;i<(o.n||5200);i++){const x=r()*256,y=r()*256,s=.6+r()*(o.s||2.4);A.globalAlpha=.65;A.fillStyle=pick2(cols,r);A.fillRect(x,y,s,s*(o.t||1));H.globalAlpha=.6;H.fillStyle=gray(.35+r()*.5);H.fillRect(x,y,s,s*(o.t||1));}A.globalAlpha=H.globalAlpha=1;};
const oldLino=c=>(A,H,R,r)=>{A.fillStyle=c;A.fillRect(0,0,256,256);R.fillStyle=gray(.93);R.fillRect(0,0,256,256);speckle(A,256,256,r,5200,[tint(c,.7),tint(c,1.2),tint(c,.85)],.6,2);for(let i=0;i<9000;i++){H.fillStyle=gray(.4+r()*.3);H.globalAlpha=.5;H.fillRect(r()*256,r()*256,1.2,1.2);}H.globalAlpha=1;A.strokeStyle=tint(c,.6);A.globalAlpha=.55;for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(const q of[20,9]){A.beginPath();A.arc(i*64+32,j*64+32,q,0,7);A.stroke();}A.globalAlpha=1;};
const RECIPE={f0:[planks('#c99b62'),1,{grain:.3,st:.8}],f1:[planks('#7a4d30',.45),2,{grain:.3,st:.8}],f2:[tiles(4,4,()=>'#eef1f4','#aeb6c1',.13),3,{fine:.012,cloud:.04,st:1.3}],f3:[tiles(4,4,(i,j)=>(i+j)%2?'#152a5e':'#eef1f4','#8793ab',.13),4,{fine:.012,cloud:.07,st:1.3}],f4:[tiles(2,4,()=>'#515b68','#363d47',.62,.66),5,{fine:.14,cloud:.35,st:1.6}],f5:[ground(['#9aa3b0','#7f8896','#b7bfca','#8d96a4'],{n:16000,s:1.6}),6,{fine:.4,st:1.5}],
  old0:[oldLino('#8f7a55'),7,{st:.7}],old1:[oldLino('#7d5a5a'),8,{st:.7}],old2:[tiles(4,4,(i,j)=>(i+j)%2?'#c9bf9d':'#a08b67','#5a4b33',.6),9,{fine:.05,cloud:.4,st:1}],
  path:[rows(4,102.4,51.2,64,['#e3dccd','#dad2c0','#e8e2d6'],'#a39a86',{g:2,chip:60,rd:4,va:.14,lo:.92}),10,{fine:.12,cloud:.16,st:1.7}],drive:[rows(16,32,16,16,['#c98a6c','#b9785c','#d49c80','#a96a50'],'#80604f',{g:1,chip:90,rd:2,va:.2,lo:.88}),11,{fine:.13,cloud:.1,st:1.5}],patio:[tiles(2,2,()=>'#d3dbe4','#93a0b0',.7,.62),12,{fine:.14,cloud:.2,st:1.6}],slab:[tiles(2,2,()=>'#b6bdc8','#868f9e',.85,.6),13,{fine:.13,cloud:.2,st:1.4}],
  grass:[ground(['#5f9f41','#4f8a35','#73b350','#6b7d3a','#417a2c'],{n:9000,s:3,t:2}),14,{fine:.3,cloud:.4,st:2.2}],tarmac:[ground(['#565c68','#474c57','#6d7480','#3f444e'],{n:12000,s:2}),15,{fine:.3,cloud:.18,st:1.6}],
  plaster:[(A,H,R,r)=>{A.fillStyle='#fff';A.fillRect(0,0,256,256);R.fillStyle=gray(1);R.fillRect(0,0,256,256);for(let i=0;i<7000;i++){H.globalAlpha=.3;H.fillStyle=gray(r()<.5?.34:.66);H.beginPath();H.ellipse(r()*256,r()*256,.6+r()*1.7,.6+r()*1.2,r()*3,0,7);H.fill();}H.globalAlpha=1;},16,{fine:.08,cloud:.0,st:.75}]};
function need(k){if(PAT[k])return;const q=RECIPE[k],[a,n]=bake(q[0],q[1],q[2]);PAT[k]=a;NRM_[k]=n;}
const pat=k=>{need(k);return PAT[k];},nrm=k=>{need(k);return NRM_[k];};
const ntex=(c,rep)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t;};
const TEXC={};const cached=(k,f)=>TEXC[k]||(TEXC[k]=f());
const wallPats=s=>cached('w'+s.w+s.t,()=>bake(s.t==='brick'?rows(16,64,32,16,[s.w,s.w,tint2(s.w,1.12),tint2(s.w,.82)],s.m,{g:1.3,chip:130,rd:1.4}):s.t==='board'?(A,H,R,r)=>{R.fillStyle=gray(.5);R.fillRect(0,0,256,256);for(let j=0;j<8;j++){A.fillStyle=tint(s.w,.97+r()*.05);A.fillRect(0,j*32,256,32);const g=A.createLinearGradient(0,j*32,0,j*32+32);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.12,'rgba(0,0,0,0)');A.fillStyle=g;A.fillRect(0,j*32,256,32);const h=H.createLinearGradient(0,j*32,0,j*32+32);h.addColorStop(0,gray(.3));h.addColorStop(.94,gray(.85));h.addColorStop(1,gray(.3));H.fillStyle=h;H.fillRect(0,j*32,256,32);}}:(A,H,R,r)=>{A.fillStyle=s.w;A.fillRect(0,0,256,256);R.fillStyle=gray(.95);R.fillRect(0,0,256,256);for(let i=0;i<9000;i++){H.globalAlpha=.5;H.fillStyle=gray(.3+r()*.5);H.beginPath();H.arc(r()*256,r()*256,.7+r()*1.6,0,7);H.fill();}H.globalAlpha=1;},21,{fine:s.t==='board'?.02:.13,cloud:.14,grain:s.t==='board'?.1:0,st:s.t==='brick'?1.9:1.2}));
const roofPats=c=>cached('r'+c,()=>bake((A,H,R,r)=>{A.fillStyle=tint(c,.4);A.fillRect(0,0,256,256);R.fillStyle=gray(.72);R.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=-1;i<9;i++){const x=i*32+(j%2?16:0),y=j*32,s=rngOf(((i+8)%8)*17+j*5+3),k=.8+s()*.4;A.fillStyle=tint(c,k);A.beginPath();A.roundRect(x+.8,y-3,30.4,33.5,[0,0,5,5]);A.fill();const g=A.createLinearGradient(0,y,0,y+31);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(.3,'rgba(0,0,0,0)');A.fillStyle=g;A.fillRect(x+.8,y,30.4,31);const h=H.createLinearGradient(0,y,0,y+31);h.addColorStop(0,gray(.25));h.addColorStop(1,gray(.85+s()*.1));H.fillStyle=gray(.12);H.fillRect(x,y,32,32);H.fillStyle=h;H.beginPath();H.roundRect(x+.8,y,30.4,30.6,[0,0,5,5]);H.fill();}for(let i=0;i<45;i++){A.globalAlpha=.25;A.fillStyle=pick2(['#7d8a4e','#9aa58a'],r);A.beginPath();A.arc(r()*256,r()*256,1+r()*5,0,7);A.fill();}A.globalAlpha=1;},22,{fine:.12,cloud:.16,st:1.9}));

/* ---------- Physically based materials, lit by the sky, the sun, the bulbs and each room's windows ---------- */
const NR=7,NW=12,V4=n=>Array.from({length:n},()=>new T.Vector4(0,0,0,0));
const U={uT:{value:0},uH:{value:new T.Vector4(9e3,9e3,9e3,9e3)},uN:{value:null},uRm:{value:V4(NR).map(v=>v.set(9e3,9e3,9e3,9e3))},uRl:{value:new Float32Array(NR)},uWi:{value:V4(NW)},uWn:{value:V4(NW)},uWc:{value:new T.Color('#cfe4ff')},uPR:{value:V4(8)},uIn:{value:.2},uSnow:{value:0},uRain:{value:0},uVk:{value:1},uVa:{value:new T.Color(0,0,0)}};
const PARS=`varying vec3 vWP;varying vec3 vWN;uniform float uT,uIn,uSnow,uRain,uVk;uniform vec3 uVa,uWc;uniform vec4 uH;uniform sampler2D uN;uniform vec4 uRm[${NR}];uniform float uRl[${NR}];uniform vec4 uWi[${NW}];uniform vec4 uWn[${NW}];uniform vec4 uPR[8];
float bxD(vec4 r){vec2 d=max(vec2(r.x,r.z)-vWP.xz,vWP.xz-vec2(r.y,r.w));return max(d.x,d.y);}
float insideH(){return step(bxD(uH),0.)*step(vWP.y,2.72);}
float roomLit(vec4 r){float d=bxD(r);return insideH()*(d<.1?1.:.55*exp(-d*1.5));}
vec3 bumpy(vec3 n,float h,float s){vec3 px=dFdx(vViewPosition)*-1.,py=dFdy(vViewPosition)*-1.;vec3 a=cross(py,n),b=cross(n,px);float d=dot(px,a);vec3 q=abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b)*s;float l=dot(q,q);return l>1e-20?q*inversesqrt(l):n;}
void indoor(vec3 N,out float k,out vec3 add){k=1.;add=vec3(0.);
#ifdef TOOLV
k=uVk;add=uVa;
#else
if(insideH()<.5)return;k=uIn;float ao=1.;vec3 A=1.-abs(N);
for(int i=0;i<${NR};i++){vec4 r=uRm[i];if(bxD(r)<.1){vec4 e=vec4(vWP.x-r.x,r.y-vWP.x,vWP.z-r.z,r.w-vWP.z)-.08;vec4 o=1.-.42*exp(-max(e,0.)*5.);ao=mix(1.,o.x*o.y,A.x)*mix(1.,o.z*o.w,A.z)*mix(1.,(1.-.4*exp(-max(vWP.y,0.)*5.))*(1.-.35*exp(-max(2.7-vWP.y,0.)*4.)),A.y);add+=uRl[i]*vec3(1.,.8,.56)*.62;break;}}
for(int i=0;i<${NW};i++){if(uWi[i].w<=0.)continue;if(bxD(uRm[int(uWn[i].z+.5)])>.1)continue;vec3 L=uWi[i].xyz-vWP;float d2=dot(L,L);L/=sqrt(d2);add+=uWc*uWi[i].w*uWn[i].w*max(dot(N,L)*.7+.3,0.)*(.12+max(dot(L,vec3(uWn[i].x,0.,uWn[i].y)),0.))/(d2+.9);}
k*=ao;add*=ao;
#endif
}
`;
const KINDS=`{float k=floor(vMk*.25+.01),ax=vMk-k*4.;vec3 q=vOP,aN=abs(vON);vec2 g=ax<.5?vec2(q.x,q.y+q.z):ax<1.5?vec2(q.y,q.x+q.z):vec2(q.z,q.x+q.y);vec2 p=aN.y>.6?q.xz:aN.x>aN.z?q.zy:q.xy;vec4 n1=texture2D(uN,p*1.3);float h=0.,hs=0.;
if(k<.5){float f=texture2D(uN,p*7.).g;roughnessFactor=.5+.16*n1.b;diffuseColor.rgb*=.95+.1*n1.a;h=f;hs=.0006;}
else if(k<1.5){float gr=texture2D(uN,vec2(g.x*.55,g.y*8.)).r,r2=texture2D(uN,vec2(g.x*1.6,g.y*27.)).g;diffuseColor.rgb*=(.66+.62*gr)*(.88+.24*r2);roughnessFactor=.58+.25*r2;h=gr*.6+r2*.5;hs=.0022;}
else if(k<2.5){float s=texture2D(uN,vec2(g.x*2.,g.y*42.)).g;metalnessFactor=.92;roughnessFactor=.2+.22*s+.2*n1.a;h=s;hs=.0004;}
else if(k<3.5){vec2 w=p*230.;float wv=sin(w.x)*sin(w.y)*(1.-smoothstep(.2,1.2,fwidth(w.x)));float f=texture2D(uN,p*5.).b;diffuseColor.rgb*=.86+.14*wv+.18*(f-.5);roughnessFactor=.95;h=wv*.4+f;hs=.0016;}
else if(k<4.5){float f=texture2D(uN,p*3.6).r;diffuseColor.rgb*=.55+.9*f;roughnessFactor=.8;h=f;hs=.03;}
else if(k<5.5){roughnessFactor=.1+.05*n1.a;}
else if(k<6.5){float f=texture2D(uN,p*11.).g;roughnessFactor=.88;h=f;hs=.002;}
else{float f=texture2D(uN,p*9.).g;roughnessFactor=.58;diffuseColor.rgb*=.94+.12*n1.b;h=f;hs=.0008;}

#ifdef TOOLV
hs*=.22;
#endif
if(hs>0.)normal=bumpy(normal,h,hs);}
`;
const DIRT=`{vec2 mu=vec2(vMapUv.x,1.-vMapUv.y);vec4 M=texture2D(uM,mu);vec2 p=mu*uSz.xy;float n=texture2D(uN,p*.43).a*.55+texture2D(uN,p*1.9).b*.45,f=texture2D(uN,p*5.3).g;float m=M.r;
float mud=smoothstep(0.,.17,m-.26-.52*n),film=smoothstep(0.,.3,m-.03-.24*n),a0=min(1.,diffuseColor.a*uSz.z);vec3 c=diffuseColor.rgb*(.62+.75*mix(n,f,.35));
float da=max(a0*mud,a0*.42*film);float w=smoothstep(.02,.55,M.g+(n-.5)*.2*step(.02,M.g)),sd=M.b;vec3 wc=mix(vec3(.012,.018,.022),vec3(.13,.085,.045),clamp(sd*1.4,0.,1.));float wa=w*(.32+.42*sd)*uSz.w;
float al=da+wa*(1.-da);diffuseColor=vec4(mix(wc,c,al>0.?clamp(da/al,0.,1.):1.),al);roughnessFactor=mix(.92,.05,w*.94);
float rp=texture2D(uN,p*3.+vec2(.02,-.35)*uT*uFl).r;normal=bumpy(normal,(mud*.8+film*.25+(n*.7+f*.5)*mud)*(1.-w*.5)+rp*w*.35,.011);if(al<.004)discard;}
`;
const CATV='uniform vec4 uHd,uEy;uniform vec3 uA,uB,uC,uNs,uIris;uniform float uCo;\n';
function patch(m,o={}){if(!Q.pbr)return m;m.customProgramCacheKey=()=>'fs'+Object.keys(o).filter(k=>o[k]).join()+(o.nr?'n':'');
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,m.userData.u||{});let v=s.vertexShader,f=s.fragmentShader;
    v=v.replace('#include <common>',`#include <common>\nvarying vec3 vWP;varying vec3 vWN;${o.kinds||o.person||o.cat?'attribute float mk;varying float vMk;varying vec3 vOP;varying vec3 vON;':''}uniform float uT;`).replace('#include <project_vertex>',`#include <project_vertex>\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWP=(modelMatrix*wpp).xyz;vWN=inverseTransformDirection(transformedNormal,viewMatrix);${o.kinds||o.person||o.cat?'vMk=mk;vOP=position;vON=normal;':''}`);
    if(o.shell)v=v.replace('#include <common>','#include <common>\nattribute float fs;attribute float fl;varying float vFs;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFs=fs;transformed+=(normal*fs+(position.y<.12?vec3(0.,-.9,0.):vec3(0.,-.32,-.85))*fs*fs*.75)*fl;');
    if(o.wind)v=v.replace('#include <begin_vertex>',`#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec3 ip=instanceMatrix[3].xyz;float hh=length(instanceMatrix[1].xyz),b=${o.wind===2?'.25':'position.y*position.y'};float g=sin(uT*1.6+ip.x*.9+ip.z*.6)+.5*sin(uT*3.7+ip.x*2.3);transformed.x+=g*${o.wind===2?'.05':'.11'}*b*min(hh,.6);transformed.z+=g*.05*b*min(hh,.6);}\n#endif`);
    f=f.replace('#include <common>',`#include <common>\n${o.tool?'#define TOOLV\n':''}${o.kinds||o.person||o.cat?'varying float vMk;varying vec3 vOP;varying vec3 vON;\n':''}${o.person?'uniform vec4 uHd,uEy;uniform vec3 uHair,uLip,uIris,uBrow,uDc;uniform vec4 uFc;uniform float uSt,uDt;\n':''}${o.cat?CATV:''}${o.shell?'#define SHELL\nvarying float vFs;\n':''}${o.dirt||o.paint?'uniform sampler2D uM;uniform vec4 uSz;uniform float uFl;\n':''}`).replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>\n${PARS}`);
    f=f.replace('#include <roughnessmap_fragment>',o.nr?`vec4 nrT=texture2D(normalMap,vNormalMapUv);float nS=1.;float roughnessFactor=roughness*nrT.b;${o.paint?'{vec4 M=texture2D(uM,vec2(vMapUv.x,1.-vMapUv.y));nS=mix(1.15,.7,M.r);roughnessFactor=mix(mix(.96,.52,M.r),.09,M.g*.92);diffuseColor.rgb*=1.-.13*M.g;}':''}`:'#include <roughnessmap_fragment>');
    let body='';if(o.nr)body+='{vec3 mN=vec3((nrT.rg*2.-1.)*normalScale*nS,0.);mN.z=sqrt(max(.05,1.-dot(mN.xy,mN.xy)));normal=normalize(tbn*mN);}\n';if(o.kinds)body+=KINDS;if(o.person)body+=PEOPLE;if(o.cat)body+=CATB;if(o.dirt)body+=DIRT;if(o.leaf)body+='{float d=.62+.38*smoothstep(-.2,1.,normalize(vWN).y);diffuseColor.rgb*=d;roughnessFactor=.62;}\n';if(o.blade)body+='diffuseColor.rgb*=mix(.42,1.18,smoothstep(0.,.42,vWP.y));roughnessFactor=.66;\n';
    if(!o.tool&&!o.dirt)body+=`{float oW=1.-insideH();float wn=texture2D(uN,vWP.xz*.31).a;if(uSnow>0.${o.clear?'&&false':''}){float s=uSnow*oW*smoothstep(.3,.72,normalize(vWN).y+(wn-.5)*.7)${o.blade?'*.75*smoothstep(.2,.5,vWP.y)':''};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.93),s);roughnessFactor=mix(roughnessFactor,.72,s);}if(uRain>0.){float s=uRain*oW*smoothstep(-.4,.7,normalize(vWN).y);diffuseColor.rgb*=1.-.38*s;roughnessFactor=mix(roughnessFactor,mix(.5,.07,smoothstep(.45,.62,wn)),s*.9);}}\n`;
    f=f.replace('#include <normal_fragment_maps>',body);
    f=f.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );','getPointLightInfo( pointLight, geometryPosition, directLight );\n'+(o.tool?'':'directLight.color*=roomLit(uPR[ i ]);')));
    f=f.replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n{float kI;vec3 aI;indoor(inverseTransformDirection(normal,viewMatrix),kI,aI);iblIrradiance*=kI;irradiance=irradiance*kI+aI;radiance=radiance*kI+aI*.14;}');
    s.vertexShader=v;s.fragmentShader=f;};return m;}
const smooth=o=>{const c={...o};delete c.flatShading;return c;};
function lmat(o={},p={}){if(!Q.pbr)return new T.MeshLambertMaterial(o);return patch(new T.MeshStandardMaterial({roughness:.62,metalness:0,...o}),p);}
function tmat(a,n,o={},p={}){ // a colour canvas and its surface map
  const map=a.isTexture?a:texOf(a,1);if(!Q.pbr||!n)return new T.MeshLambertMaterial({map,...o});const {ns=1,...q}=o;return patch(new T.MeshStandardMaterial({map,normalMap:n.isTexture?n:ntex(n,1),normalScale:new T.Vector2(ns,ns),roughness:1,...q}),{nr:1,...p});}
const pmat=(k,p)=>tmat(pat(k),nrm(k),{},p),wallMat=s=>{const [a,n]=wallPats(s);return tmat(a,n);},roofMat=c=>{const [a,n]=roofPats(c);return tmat(a,n,{side:T.DoubleSide});};

/* ---------- Surfaces you paint, wash, mop or tile ---------- */
const PPM=80,MC=.05,wetSurfs=new Set();
const stamps={};
function rollerStamp(col,w,h){const k=col+w;if(stamps[k])return stamps[k];const r=rngOf(w);return stamps[k]=mkCanvas(w+10,h+10,x=>{x.fillStyle=col;x.fillRect(5,5,w,h);for(let i=0;i<w*1.6;i++){const s=1+r()*4;x.globalAlpha=.85;x.fillRect(5+r()*w-s/2,(r()<.5?5:5+h)-s/2,s,s);x.fillRect((r()<.5?5:5+w)-s/2,5+r()*h-s/2,s,s);}});}
function soft(r){return stamps['s'+r]||(stamps['s'+r]=mkCanvas(r*2,r*2,x=>{const g=x.createRadialGradient(r,r,r*.45,r,r,r);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,r*2,r*2);}));}
class Surf{
  constructor(o){Object.assign(this,{holes:[],skip:[],cs:.1,cnt:{},best:0,done:false},o); // kind, tool, w, h, draw
    const p=this.ppm=this.kind==='floor'?Q.fppm:PPM;this.pbr=Q.pbr;this.cv=mkCanvas(Math.max(8,Math.round(this.w*p)),Math.max(8,Math.round(this.h*p)));this.x=this.cv.x;this.draw(this.x,this.cv.width,this.cv.height,this);
    for(const q of this.holes)this.x.clearRect(q[0]*p,q[1]*p,q[2]*p,q[3]*p);
    this.tex=texOf(this.cv);this.nx=Math.ceil(this.w/this.cs-.01);this.ny=Math.ceil(this.h/this.cs-.01);this.cells=new Uint8Array(this.nx*this.ny);this.ok=new Uint8Array(this.nx*this.ny).fill(1);
    const inq=(a,x,y)=>a.some(q=>x>q[0]-.03&&x<q[0]+q[2]+.03&&y>q[1]-.03&&y<q[1]+q[3]+.03);this.total=0;
    for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++){const x=(i+.5)*this.cs,y=(j+.5)*this.cs;if(inq(this.holes,x,y)||inq(this.skip,x,y))this.ok[j*this.nx+i]=0;else this.total++;}
    this.mesh=new T.Mesh(new T.PlaneGeometry(this.w,this.h),this.material());this.mesh.receiveShadow=true;this.mesh.userData.s=this;if(this.kind==='dirt')this.mesh.renderOrder=2;}
  material(){const {kind,tex}=this;if(!Q.pbr)return new T.MeshLambertMaterial(kind==='dirt'?{map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}:{map:tex,alphaTest:.5});
    if(kind==='floor'){const c=this.ncv=mkCanvas(this.cv.width,this.cv.height),k=this.ppm*2;if(this.base)for(let i=0;i<c.width;i+=k)for(let j=0;j<c.height;j+=k)c.x.drawImage(nrm(this.base),i,j,k,k);this.ntex=ntex(c);return tmat(tex,this.ntex);}
    const w=this.mw=Math.ceil(this.w/MC),h=this.mh=Math.ceil(this.h/MC),n=w*h;this.md=new Float32Array(n).fill(kind==='dirt'?1:0);this.mt=new Uint8Array(n).fill(1);this.mwet=new Float32Array(n);this.msed=new Float32Array(n);this.px=new Uint8Array(n*4);this.live=0;
    const t=this.mtex=new T.DataTexture(this.px,w,h);t.magFilter=t.minFilter=T.LinearFilter;this.pushMask();const u={uM:{value:t},uSz:{value:new T.Vector4(this.w,this.h,this.glass?.8:this.tool==='mop'?1.25:1.12,this.glass?.25:1)},uFl:{value:this.tool==='washer'?1:.12}};
    let m;if(kind==='paint'){const N=cached('plT',()=>ntex(nrm('plaster'),1)).clone();N.repeat.set(this.w/1.1,this.h/1.1);N.needsUpdate=true;m=tmat(tex,N,{alphaTest:.5},{paint:1});}
    else m=lmat({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},{dirt:1});m.userData.u=u;return m;}
  pushMask(){const {px,md,mwet,msed}=this;for(let i=0,k=0;i<md.length;i++,k+=4){px[k]=md[i]*255;px[k+1]=mwet[i]*255;px[k+2]=msed[i]*255;px[k+3]=255;}if(this.mtex)this.mtex.needsUpdate=true;}
  rub(x,y,r,ry){const {mw,mh}=this,wash=this.tool==='washer',pa=this.kind==='paint',R=r*1.12,Ry=(ry||r)*1.12;for(let j=Math.max(0,(y-Ry)/MC|0);j<=Math.min(mh-1,(y+Ry)/MC|0);j++)for(let i=Math.max(0,(x-R)/MC|0);i<=Math.min(mw-1,(x+R)/MC|0);i++){const k=j*mw+i,dx=((i+.5)*MC-x)/r,dy=((j+.5)*MC-y)/(ry||r),d=ry?Math.max(Math.abs(dx),Math.abs(dy)):Math.hypot(dx,dy);if(d>1.12)continue;
      if(pa){if(d<=1.03){this.md[k]=1;this.mwet[k]=1;}continue;}if(d<=1)this.mt[k]=0;else this.md[k]=Math.min(this.md[k],.62);if(!G||!G.quiet){this.msed[k]=Math.min(1,this.msed[k]+this.md[k]*.3);this.mwet[k]=Math.min(1,this.mwet[k]+(wash?.34:this.glass?.2:.5));}}this.wake();}
  wake(){this.live=1;wetSurfs.add(this);}
  wipe(x,y,w,h){if(!this.pbr){this.x.clearRect(x*PPM,y*PPM,w*PPM+1,h*PPM+1);this.tex.needsUpdate=true;return;}for(let j=Math.max(0,Math.round(y/MC));j<Math.min(this.mh,Math.round((y+h)/MC));j++)for(let i=Math.max(0,Math.round(x/MC));i<Math.min(this.mw,Math.round((x+w)/MC));i++){const k=j*this.mw+i;this.mt[k]=0;this.md[k]=0;}this.wake();}
  flow(dt){ // dirt lifts off in layers, dirty water runs downhill, then everything dries
    const {mw,mh,md,mt,mwet:w,msed:s}=this,pa=this.kind==='paint',wash=this.tool==='washer';let busy=0;const dry=dt/(pa?22:wash?16:this.glass?3:9);
    if(wash){const wall=!this.flat,dir=this.id==='patio'?-1:1,rate=Math.min(.85,dt*(wall?17:7));for(let q=mh-1;q>=0;q--){const j=dir>0?q:mh-1-q,t=j+dir;for(let i=0;i<mw;i++){const k=j*mw+i;if(w[k]<.03)continue;const hz=NZ.b[((j*3)&255)*256+((i*5)&255)],m=w[k]*rate*(.35+hz),ni=clamp(i+(hz>.62?1:hz<.36?-1:0),0,mw-1);w[k]-=m;const sm=s[k]*rate*.8;s[k]-=sm;if(t>=0&&t<mh){const z=t*mw+ni;w[z]=Math.min(1,w[z]+m*.94);s[z]=Math.min(1,s[z]+sm*.93);}}}}
    for(let i=0;i<md.length;i++){if(!pa&&!mt[i]&&md[i]>0){md[i]=Math.max(0,md[i]-dt*2.7);busy=1;}if(w[i]>0){w[i]=Math.max(0,w[i]-dry);busy=1;}if(s[i]>0)s[i]=w[i]>.02?s[i]*(1-dt*.25):0;}
    this.pushMask();if(!busy){this.live=0;wetSurfs.delete(this);if(this.done&&this.kind==='dirt')this.mesh.visible=false;}}
  hole(x,y){return this.holes.some(q=>x>q[0]&&x<q[0]+q[2]&&y>q[1]&&y<q[1]+q[3]);}
  set(i,v){const o=this.cells[i];if(o===v||!this.ok[i])return 0;if(o)this.cnt[o]--;this.cells[i]=v;this.cnt[v]=(this.cnt[v]||0)+1;return 1;}
  frac(){if(this.done)return 1;let m=0;for(const k in this.cnt)m=Math.max(m,this.kind==='floor'?m+this.cnt[k]:this.cnt[k]);return this.total?m/this.total:1;}
  blot(x,y,r,v,r2){let n=0;const c=this.cs,ry=r2||r;for(let j=Math.max(0,(y-ry)/c|0);j<=Math.min(this.ny-1,(y+ry)/c|0);j++)for(let i=Math.max(0,(x-r)/c|0);i<=Math.min(this.nx-1,(x+r)/c|0);i++){const dx=(i+.5)*c-x,dy=(j+.5)*c-y;if(r2?Math.abs(dx)<r&&Math.abs(dy)<ry:dx*dx+dy*dy<r*r)n+=this.set(j*this.nx+i,v);}return n;}
  stroke(x0,y0,x1,y1,r,v){ // returns newly covered area in square metres
    const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/(r*.35)));let got=0;
    for(let k=1;k<=n;k++){const x=lerp(x0,x1,k/n),y=lerp(y0,y1,k/n);got+=this.dab(x,y,r,v);}if(!this.pbr||this.kind!=='dirt')this.tex.needsUpdate=true;this.dirty=1;return got*this.cs*this.cs;}
  dab(x,y,r,v){const c=this.x;if(this.kind==='paint'){const w=Math.round(r*2*PPM),h=Math.round(r*1.5*PPM);c.globalCompositeOperation='source-atop';c.drawImage(rollerStamp(PAINTS[v-1][1],w,h),x*PPM-w/2-5,y*PPM-h/2-5);c.globalCompositeOperation='source-over';if(this.pbr)this.rub(x,y,r,r*.75);return this.blot(x,y,r*.98,v,r*.74);}
    if(this.pbr){this.rub(x,y,r);return this.blot(x,y,r*.82,v);}
    const R=Math.round(r*PPM);c.globalCompositeOperation='destination-out';c.drawImage(soft(R),x*PPM-R,y*PPM-R);c.globalCompositeOperation='source-over';return this.blot(x,y,r*.82,v);}
  tile(i,j,f){const k=j*this.nx+i;if(i<0||j<0||i>=this.nx||j>=this.ny||this.cells[k]===f+1)return 0;const s=this.cs*this.ppm,x0=i*s,y0=j*s,m=2*this.ppm;const put=(x,p)=>x.drawImage(p,(x0%m)/m*P2,(y0%m)/m*P2,s/m*P2,s/m*P2,x0,y0,s+.6,s+.6);put(this.x,pat('f'+f));if(this.ncv){put(this.ncv.x,nrm('f'+f));this.ntex.needsUpdate=true;}if(!this.ok[k]){this.cells[k]=f+1;}else this.set(k,f+1);this.tex.needsUpdate=true;this.dirty=1;return 1;}
  major(){let b=0,m=0;for(const k in this.cnt)if(this.cnt[k]>m){m=this.cnt[k];b=+k;}return b;}
  finish(){const v=this.major()||1;if(this.kind==='paint'){this.x.globalCompositeOperation='source-atop';this.x.fillStyle=PAINTS[v-1][1];this.x.fillRect(0,0,this.cv.width,this.cv.height);this.x.globalCompositeOperation='source-over';this.col=v;for(let i=0;i<this.cells.length;i++)this.set(i,v);if(this.pbr){this.md.fill(1);if(!G||G.quiet)this.mwet.fill(0);this.pushMask();if(G&&!G.quiet)this.wake();}}
    else if(this.kind==='floor'){for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++)if(!this.cells[j*this.nx+i])this.tile(i,j,v-1);}
    else if(this.pbr&&G&&!G.quiet){this.mt.fill(0);this.wake();}else{this.mesh.visible=false;if(this.pbr){this.md.fill(0);this.pushMask();}}
    this.done=true;this.tex.needsUpdate=true;}
  pack(){let s='',p=-1,n=0;for(const c of this.cells){if(c===p)n++;else{if(p>=0)s+=p+'x'+n+',';p=c;n=1;}}return s+p+'x'+n;}
  unpack(str,done){let i=0;for(const q of String(str).split(',')){const [v,n]=q.split('x').map(Number);for(let k=0;k<n&&i<this.cells.length;k++,i++){if(!v)continue;const x=i%this.nx,y=i/this.nx|0;if(this.kind==='floor')this.tile(x,y,v-1);else{this.dab((x+.5)*this.cs,(y+.5)*this.cs,this.kind==='paint'?.07:.11,v);}}}
    if(this.pbr&&this.md){for(let k=0;k<this.md.length;k++){if(!this.mt[k])this.md[k]=0;this.mwet[k]=this.msed[k]=0;}this.pushMask();}
    if(done)this.finish();this.tex.needsUpdate=true;}
}

/* ---------- Fast particles: worked out on the graphics card ---------- */
const FXK={mist:0,drop:1,spark:2,leaf:3,smoke:4};let fxM,fxI=0,fxN=0;
function initFx(){fxM=null;fxN=Q.fx;if(!fxN)return;const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const A=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(fxN*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a;};A('aP',4);A('aV',3);A('aC',3);A('aT',4).array.fill(-99);g.instanceCount=fxN;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.uT,uL:{value:new T.Color(1,1,1)}},vertexShader:`attribute vec4 aP;attribute vec3 aV,aC;attribute vec4 aT;uniform float uT;varying vec2 vQ;varying vec3 vC;varying float vK,vA;
void main(){float t=uT-aT.x,l=aT.y,k=aT.w;vQ=position.xy;vK=k;vC=aC;if(t<0.||t>l){gl_Position=vec4(2.,2.,2.,1.);return;}float g=k<.5?1.6:k<1.5?9.8:k<2.5?7.5:k<3.5?6.:-.35,dr=k<.5?3.2:k<1.5?.7:k<2.5?1.3:k<3.5?2.6:1.6;float td=(1.-exp(-dr*t))/dr;vec3 p=aP.xyz+aV*td;p.y-=k>2.5&&k<3.5?1.5*max(0.,t-td):.5*g*t*t;float land=step(p.y,aP.w);p.y=max(p.y,aP.w+.008+.004*fract(aT.x*91.));
vec3 v=aV*exp(-dr*t);v.y-=g*t;v*=1.-land;float f=t/l;vA=1.-smoothstep(.55,1.,f);vec4 mv=viewMatrix*vec4(p,1.);float s=aT.z;
if(k<.5||k>3.5){s*=1.+t*(k<.5?5.:2.2);vA*=(k<.5?.5:.32)*smoothstep(0.,.05,t);mv.xy+=vQ*s;}
else if(k<2.5){vec3 vv=(viewMatrix*vec4(v,0.)).xyz;float ln=length(vv.xy);vec2 d=ln>.05?vv.xy/ln:vec2(0.,1.);mv.xy+=d*vQ.y*(s+ln*(k<1.5?.011:.02))+vec2(-d.y,d.x)*vQ.x*s;if(k>1.5)vA*=.6+.4*sin(t*90.+aT.x*50.);}
else{float a=aT.x*37.+(land>.5?0.:t*9.),b=land>.5?0.:t*7.+aT.x*11.;vec3 q=vec3(vQ.x*s*.55,0.,vQ.y*s);q=vec3(q.x*cos(a)-q.z*sin(a),0.,q.x*sin(a)+q.z*cos(a));q=vec3(q.x,-q.z*sin(b),q.z*cos(b));mv=viewMatrix*vec4(p+q,1.);vC*=.75+.35*cos(b);}
gl_Position=projectionMatrix*mv;}`,fragmentShader:`uniform vec3 uL;varying vec2 vQ;varying vec3 vC;varying float vK,vA;void main(){float r=length(vQ),a=vA;vec3 c=vC;if(vK<.5||vK>3.5){a*=pow(max(0.,1.-r),1.6);c*=uL;}else if(vK<1.5){a*=(1.-smoothstep(.5,1.,r))*.75;c*=uL*(.8+.6*step(.2,vQ.x+vQ.y));}else if(vK<2.5){a*=1.-smoothstep(.3,1.,r);c*=7.;}else{if(abs(vQ.x)>1.-vQ.y*vQ.y)discard;c*=uL*(abs(vQ.x)<.08?1.25:.85+.2*vQ.y);}if(a<.01)discard;gl_FragColor=vec4(c,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});fxM=new T.Mesh(g,m);fxM.frustumCulled=false;fxM.renderOrder=6;scene.add(fxM);}
function fx(k,x,y,z,v,col,size,life,floor=0){if(!fxM)return;const i=fxI=(fxI+1)%fxN,a=fxM.geometry.attributes;_c.set(col);a.aP.setXYZW(i,x,y,z,floor);a.aV.setXYZ(i,v[0],v[1],v[2]);a.aC.setXYZ(i,_c.r,_c.g,_c.b);a.aT.setXYZW(i,U.uT.value,life,size,FXK[k]);a.aP.needsUpdate=a.aV.needsUpdate=a.aC.needsUpdate=a.aT.needsUpdate=true;}
const fxClear=()=>{if(fxM){fxM.geometry.attributes.aT.array.fill(-99);fxM.geometry.attributes.aT.needsUpdate=true;}};
const fuzz=(n,s)=>[n[0]*s[0]+rnd(-s[1],s[1]),n[1]*s[0]+rnd(-s[1],s[1]),n[2]*s[0]+rnd(-s[1],s[1])];
/* water hitting a surface: a fan of droplets, mist, and grit carried off with it */
function fxSpray(p,n,muddy,k=1){if(!fxM){for(let i=0;i<3;i++)puff(p.x,p.y+.02,p.z,pick(['#ffffff','#d5efff','#a9dcf7']),[rnd(-1.8,1.8),rnd(.5,2.6),rnd(-1.8,1.8)],rnd(.012,.03),.45,8);if(muddy)puff(p.x,p.y+.03,p.z,pick(['#4c4532','#3f4330','#6b6350']),[rnd(-2,2),rnd(1,3.2),rnd(-2,2)],.03,.7);return;}
  const N=n?[n.x,n.y,n.z]:[0,1,0],m=Q.post?1.5:1;for(let i=0;i<7*k*m;i++){const v=fuzz(N,[rnd(.8,2.6),1.7]);fx('drop',p.x,p.y+.01,p.z,v,muddy&&Math.random()<.45?pick(['#5d4c30','#4b4a2e','#6e5d3f']):pick(['#e9f6ff','#cfe9f8','#ffffff']),rnd(.009,.02),rnd(.35,.8));}
  for(let i=0;i<3.4*k*m;i++)fx('mist',p.x+rnd(-.06,.06),p.y+.03,p.z+rnd(-.06,.06),fuzz(N,[rnd(.4,1.5),.8]),muddy?'#cfcabb':'#eef7fd',rnd(.09,.2),rnd(.5,1.1));}
function fxLeaf(x,y,z,cols,n=1,dir=[0,0]){if(!fxM){puff(x,y,z,pick(cols),[rnd(-1.4,1.4)+dir[0],rnd(.3,2.4),rnd(-1.4,1.4)+dir[1]],.045,.9,6);return;}for(let i=0;i<n*2.2;i++)fx('leaf',x+rnd(-.08,.08),y+rnd(-.05,.08),z+rnd(-.08,.08),[rnd(-1.7,1.7)+dir[0]*1.6,rnd(.4,2.9),rnd(-1.7,1.7)+dir[1]*1.6],pick(cols),rnd(.014,.034),rnd(2.4,6));}
function fxSpark(p,n=26,sp=2.6){if(!fxM){burst(p,n,['#fff7a8','#ffffff','#8fd0ff'],sp,.024,.45,6);return;}for(let i=0;i<n;i++){const a=rnd(0,6.28),u=rnd(-.3,1),q=Math.sqrt(1-Math.min(1,u*u)),s=rnd(.3,1)*sp;fx('spark',p.x,p.y,p.z,[Math.cos(a)*q*s,u*s+.7,Math.sin(a)*q*s],pick(['#ffd27a','#fff1c4','#ffb04a','#a9d4ff']),rnd(.002,.0045),rnd(.25,.95));}for(let i=0;i<4;i++)fx('smoke',p.x,p.y,p.z,[rnd(-.1,.1),rnd(.15,.5),rnd(-.1,.1)],'#8b8f96',rnd(.03,.06),rnd(.8,1.6));fxFlash=1;fxAt=p;}
let fxFlash=0,fxAt=null,flashL;
function fxDust(p,n=10,c='#b8a88e'){if(fxM)for(let i=0;i<n;i++)fx('smoke',p.x+rnd(-.2,.2),p.y+rnd(-.1,.3),p.z+rnd(-.2,.2),[rnd(-.8,.8),rnd(.1,.9),rnd(-.8,.8)],c,rnd(.07,.16),rnd(.7,1.7));}

/* ---------- Sky, and the light it gives ---------- */
let skyM,envT,envS,pmrem,envCache={};
const skyMat=()=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uT:U.uT,top:{value:new T.Color()},hor:{value:new T.Color()},gnd:{value:new T.Color()},sunC:{value:new T.Color()},sunD:{value:new T.Vector3(0,1,0)},cl:{value:.5},clC:{value:new T.Color()},gain:{value:1},env:{value:0}},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 vD;uniform vec3 top,hor,gnd,sunC,sunD,clC;uniform float cl,uT,gain,env;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<${Q.oct||4};i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=mix(hor,top,pow(clamp(y,0.,1.),.55));float s=max(dot(d,sunD),0.);c+=sunC*(pow(s,8.)*.16+pow(s,180.)*.5);if(env<.5)c+=sunC*smoothstep(.9994,.9997,s)*14.;
if(y>.015){vec2 p=d.xz/(y+.12)*1.15+uT*.006;float f=fb(p*1.3),e=smoothstep(1.-cl,1.-cl+.32,f+.12);float l=clamp(.5+(f-fb(p*1.3+sunD.xz*.18))*2.6,0.,1.);vec3 cc=mix(clC*.62,clC*1.18+sunC*.1,l);c=mix(c,cc,e*smoothstep(.015,.16,y)*.94);}
if(y<0.)c=mix(hor,gnd,smoothstep(0.,-.06,y));gl_FragColor=vec4(c*gain,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
function initSky(){envCache={};if(!Q.pbr)return;skyM=new T.Mesh(new T.SphereGeometry(100,32,20),skyMat());skyM.frustumCulled=false;skyM.renderOrder=-5;scene.add(skyM);envS=new T.Scene();const e=new T.Mesh(skyM.geometry,skyMat());envS.add(e);pmrem=pmrem||new T.PMREMGenerator(renderer);}
const LOOK={sun:{top:'#2f73c8',hor:'#b9dcf5',gnd:'#7f8a5c',sc:'#ffe2b0',cl:.42,cc:'#ffffff',gain:1,env:.86,sun:3.6,win:'#dbe8ff',wk:5,ex:1.02},dusk:{top:'#3d4f8f',hor:'#ffae72',gnd:'#7a5f45',sc:'#ff8a3c',cl:.5,cc:'#ffc7a0',gain:.95,env:1.25,sun:3.9,win:'#ffc793',wk:3.8,ex:1.08},rain:{top:'#66788c',hor:'#a3b1be',gnd:'#5c6557',sc:'#000000',cl:.93,cc:'#a7b3bf',gain:.85,env:.95,sun:.35,win:'#c3d3e2',wk:3.8,ex:1.08},snow:{top:'#8fa9c6',hor:'#dfe9f3',gnd:'#c9d3df',sc:'#ffeccb',cl:.66,cc:'#eef4fa',gain:.95,env:.92,sun:1.7,win:'#dbe8f7',wk:4.8,ex:.96}};
function skyLook(k){const w=SKY[k],l=LOOK[k];if(!Q.pbr){scene.environment=vScene.environment=null;return;}
  for(const m of[skyM.material,envS.children[0].material]){const u=m.uniforms;u.top.value.set(l.top);u.hor.value.set(l.hor);u.gnd.value.set(l.gnd);u.sunC.value.set(l.sc);u.sunD.value.set(...w.p).normalize();u.cl.value=l.cl;u.clC.value.set(l.cc);u.gain.value=l.gain;}
  const e=envS.children[0].material.uniforms;e.env.value=1;e.gain.value=l.gain*l.env*1.25;if(!envCache[k])envCache[k]=pmrem.fromScene(envS,.02,.1,200);envT=envCache[k].texture;scene.environment=vScene.environment=envT;scene.background=null;scene.fog.color.set(l.hor).multiplyScalar(l.gain*.95);scene.fog.near=60;scene.fog.far=190;
  sun.intensity=l.sun;hemi.intensity=.12;U.uWc.value.set(l.win).multiplyScalar(l.wk);U.uSnow.value=k==='snow'?1:0;U.uRain.value=k==='rain'?1:0;U.uIn.value=.36;renderer.toneMappingExposure=l.ex;}

/* ---------- Light through the windows ---------- */
function houseLight(g,ops){const h=U.uH.value.set(-g.W/2,g.W/2,-g.D,0);U.uRm.value.forEach((v,i)=>{const R=g.rooms[i];R?v.set(R.x0,R.x1,R.z0,R.z1):v.set(9e3,9e3,9e3,9e3);});U.uWi.value.forEach(v=>v.set(0,0,0,0));g.wins=[];
  const w=ops.filter(o=>o.k!=='door').slice(0,NW);w.forEach((o,i)=>{const X=o.ax==='x',R=g.rooms.findIndex(q=>X?(o.p>q.x0&&o.p<q.x1&&(q.z0===o.c||q.z1===o.c)):(o.p>q.z0&&o.p<q.z1&&(q.x0===o.c||q.x1===o.c))),out=X?[0,o.c===0?1:-1]:[Math.sign(o.c),0],win=o.k==='win';U.uWi.value[i].set(X?o.p:o.c,(o.y0+o.y1)/2,X?o.c:o.p,o.w*(o.y1-o.y0)*(win?1:.8));U.uWn.value[i].set(out[0],out[1],Math.max(0,R),1);g.wins.push({o,i,R:g.rooms[R],out,win});});g.beams=null;}
function beams(g){if(g.beams){kill(g.beams);g.beams=null;}if(!Q.pbr||sun.intensity<1)return;const d=sun.position.clone().normalize(),B=new T.Group();
  for(const w of g.wins){if(!w.win||!w.R)continue;const c=w.out[0]*d.x+w.out[1]*d.z;if(c<.12)continue;const {o,R}=w,X=o.ax==='x',P0=[],pt=(u,y)=>X?[o.p+u*o.w/2,y,o.c]:[o.c,y,o.p+u*o.w/2],end=p=>{let t=p[1]/d.y;for(const [a,lo,hi] of[[0,R.x0+.1,R.x1-.1],[2,R.z0+.1,R.z1-.1]]){const v=a?d.z:d.x,q=p[a];if(v>0.001&&q-v*t<lo&&q>lo)t=Math.min(t,(q-lo)/v);if(v<-.001&&q-v*t>hi&&q<hi)t=Math.min(t,(hi-q)/-v);}return[p[0]-d.x*t,p[1]-d.y*t,p[2]-d.z*t];};
    const pos=[],uv=[],ix=[],n=Q.post?9:6;for(let i=0;i<n;i++){const u=-.92+1.84*i/(n-1),a=pt(u,o.y0+.05),b=pt(u,o.y1-.05),k=pos.length/3;pos.push(...a,...b,...end(b),...end(a));uv.push(0,0,1,0,1,1,0,1);ix.push(k,k+1,k+2,k,k+2,k+3);}for(let i=0;i<4;i++){const y=lerp(o.y0+.1,o.y1-.1,i/3),a=pt(-.95,y),b=pt(.95,y),k=pos.length/3;pos.push(...a,...b,...end(b),...end(a));uv.push(0,0,1,0,1,1,0,1);ix.push(k,k+1,k+2,k,k+2,k+3);}
    const G2=new T.BufferGeometry();G2.setAttribute('position',new T.Float32BufferAttribute(pos,3));G2.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G2.setIndex(ix);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uT:U.uT,uN:U.uN,c:{value:sun.color.clone()},k:{value:.02}},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying vec3 w;uniform vec3 c;uniform float k,uT;uniform sampler2D uN;void main(){float e=smoothstep(0.,.22,u.x)*smoothstep(0.,.22,1.-u.x)*pow(clamp(1.-u.y,0.,1.),.7);float n=texture2D(uN,w.xy*.22+vec2(uT*.008,uT*.005)+w.z*.13).a;gl_FragColor=vec4(c*k*e*(.45+1.1*n),1.);\n#include <colorspace_fragment>\n}'});
    const q=new T.Mesh(G2,m);q.renderOrder=5;q.userData.w=w;B.add(q);
    const N=Q.post?90:45,dp=new Float32Array(N*3);for(let i=0;i<N;i++){const a=pt(rnd(-.9,.9),rnd(o.y0+.1,o.y1-.1)),b=end(a),t=rnd(.03,.95);for(let j=0;j<3;j++)dp[i*3+j]=lerp(a[j],b[j],t);}const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));const dm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:U.uT,c:{value:sun.color.clone()}},vertexShader:'uniform float uT;varying float a;void main(){vec3 p=position;float s=dot(position,vec3(17.,29.,43.));p+=vec3(sin(uT*.21+s),sin(uT*.17+s*1.7),cos(uT*.19+s*2.3))*.07;vec4 m=modelViewMatrix*vec4(p,1.);a=.35+.65*pow(max(0.,sin(uT*.9+s*5.)),3.);gl_PointSize=clamp(9./-m.z,1.,5.);gl_Position=projectionMatrix*m;}',fragmentShader:'varying float a;uniform vec3 c;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c*a*.42*(1.-smoothstep(.15,.5,r)),1.);}'});B.add(new T.Points(dg,dm));}
  g.beams=B;g.root.add(B);}

/* ---------- Bulbs: a few real lights follow you to the nearest lit rooms ---------- */
function lightsStep(dt){if(!G)return;const cx=cam.position.x,cz=cam.position.z,l=G.rooms.map((R,i)=>({R,i,d:R.light.intensity?Math.hypot((R.x0+R.x1)/2-cx,(R.z0+R.z1)/2-cz):99})).sort((a,b)=>a.d-b.d);const take=l.slice(0,LIGHTS.length).filter(q=>q.d<90),used=new Set();
  for(const L of LIGHTS){const k=take.find(q=>q.R===L.userData.R);if(k)used.add(k);else L.userData.R=null;}for(const L of LIGHTS)if(!L.userData.R){const k=take.find(q=>!used.has(q));if(k){used.add(k);L.userData.R=k.R;L.position.copy(k.R.light.position);L.distance=k.R.light.distance;U.uPR.value[LIGHTS.indexOf(L)].set(k.R.x0,k.R.x1,k.R.z0,k.R.z1);if(L.castShadow)renderer.shadowMap.needsUpdate=true;}L.intensity=0;}
  for(const L of LIGHTS){const t=L.userData.R?L.userData.R.light.intensity*(Q.pbr?1.05:1):0;L.intensity=lerp(L.intensity,t,1-Math.exp(-dt*9));if(!t&&L.intensity<.02)L.intensity=0;}
  G.rooms.forEach((R,i)=>{U.uRl.value[i]=lerp(U.uRl.value[i],R.light.intensity?1:0,1-Math.exp(-dt*9));});for(let i=G.rooms.length;i<NR;i++)U.uRl.value[i]=0;
  for(const w of G.wins)if(w.win&&w.s===undefined)w.s=G.surfs.find(s=>s.glass&&Math.hypot(s.mesh.position.x-U.uWi.value[w.i].x,s.mesh.position.z-U.uWi.value[w.i].z)<.2)||null;
  for(const w of G.wins){const c=w.win?(w.s?(w.s.done?1:w.s.frac()):1):(G.doors.find(d=>(w.o.k==='front')===(d.dir===1))||{t:0}).t;U.uWn.value[w.i].w=w.win?.55+.6*c:c*1.3;w.c=c;}
  if(G.beams)for(const b of G.beams.children)if(b.userData.w)b.material.uniforms.k.value=(.013+.03*b.userData.w.c)*(Q.post?1:.2);
  const R=roomAt(cx,cz);if(R){const i=R.i,k=U.uRl.value[i];let s=0;for(const w of G.wins)if(w.R===R)s+=U.uWi.value[w.i].w*U.uWn.value[w.i].w;U.uVk.value=lerp(U.uVk.value,.3,.1);U.uVa.value.lerp(_c.copy(U.uWc.value).multiplyScalar(s*.06).add(new T.Color(.62*k,.5*k,.35*k)),.1);}else{U.uVk.value=lerp(U.uVk.value,1,.1);U.uVa.value.lerp(_c.setRGB(0,0,0),.1);}
  if(vSun)vSun.intensity=lerp(vSun.intensity,(Q.pbr?sun.intensity:1.6)*(R&&Q.pbr?.08:1),.1);
  if(fxM){const k=R?.42+.3*U.uRl.value[R.i]:1;fxM.material.uniforms.uL.value.lerp(_c.setRGB(k,k,k).multiplyScalar(G.wk==='dusk'?.7:G.wk==='rain'?.62:.9),.15);}
  if(flashL){fxFlash=Math.max(0,fxFlash-dt*5);if(fxAt)flashL.position.set(fxAt.x,fxAt.y,fxAt.z);flashL.intensity=fxFlash*7*(.5+Math.random()*.5);}}
let vSun;

/* ---------- High only: draw in high dynamic range, add glow, then map to the screen ---------- */
let RT=null,BL=[],fsQ,fsS,fsC,mDown,mUp,mOut;
function initPost(){for(const r of[RT,...BL])r&&r.dispose();RT=null;BL=[];if(!Q.post)return;fsS=new T.Scene();fsC=new T.OrthographicCamera(-1,1,1,-1,0,1);fsQ=new T.Mesh(new T.PlaneGeometry(2,2));fsQ.frustumCulled=false;fsS.add(fsQ);const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(f,un)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 u;uniform sampler2D a,b;uniform vec2 px;uniform float k;'+f,uniforms:{a:{value:null},b:{value:null},px:{value:new T.Vector2()},k:{value:0},...un},depthTest:false,depthWrite:false});
  mDown=M('void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i+=2)for(int j=-1;j<2;j+=2){vec3 t=texture2D(a,u+px*vec2(i,j)).rgb;if(t.r>=0.&&t.r<1e5&&t.g>=0.&&t.b>=0.)c+=min(t,vec3(20.));}c*=.25;if(k>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(k,k*2.2,l);}gl_FragColor=vec4(c,1.);}');
  mUp=M('void main(){vec3 c=texture2D(a,u).rgb*4.;c+=(texture2D(a,u+px*vec2(1,0)).rgb+texture2D(a,u-px*vec2(1,0)).rgb+texture2D(a,u+px*vec2(0,1)).rgb+texture2D(a,u-px*vec2(0,1)).rgb)*2.;c+=texture2D(a,u+px).rgb+texture2D(a,u-px).rgb+texture2D(a,u+px*vec2(1,-1)).rgb+texture2D(a,u-px*vec2(1,-1)).rgb;gl_FragColor=vec4(c/16.,1.);}');mUp.blending=T.AdditiveBlending;mUp.transparent=true;
  mOut=M('void main(){vec3 c=texture2D(a,u).rgb+texture2D(b,u).rgb*.11;vec2 q=u-.5;c*=1.-dot(q,q)*.34;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');}
function pass(m,to){fsQ.material=m;renderer.setRenderTarget(to);renderer.render(fsS,fsC);}
function present(s,c,over){ // one path for the game, the photos and the shop pictures
  if(!Q.post){renderer.autoClear=true;renderer.render(s,c);if(over){renderer.autoClear=false;renderer.clearDepth();renderer.render(vScene,vCam);renderer.autoClear=true;}return;}
  const z=renderer.getDrawingBufferSize(new T.Vector2());if(!RT||RT.width!==z.x||RT.height!==z.y){for(const r of[RT,...BL])r&&r.dispose();const o={type:T.HalfFloatType};RT=new T.WebGLRenderTarget(z.x,z.y,{...o,samples:4});BL=[2,4,8,16,32].map(k=>new T.WebGLRenderTarget(Math.max(2,z.x/k|0),Math.max(2,z.y/k|0),{...o,depthBuffer:false}));}
  renderer.setRenderTarget(RT);renderer.autoClear=true;renderer.render(s,c);if(over){renderer.autoClear=false;renderer.clearDepth();renderer.render(vScene,vCam);renderer.autoClear=true;}
  let src=RT;BL.forEach((r,i)=>{mDown.uniforms.a.value=src.texture;mDown.uniforms.px.value.set(.5/src.width,.5/src.height);mDown.uniforms.k.value=i?0:1.05;pass(mDown,r);src=r;});
  renderer.autoClear=false;for(let i=BL.length-1;i>0;i--){mUp.uniforms.a.value=BL[i].texture;mUp.uniforms.px.value.set(1/BL[i].width,1/BL[i].height);pass(mUp,BL[i-1]);}renderer.autoClear=true;
  mOut.uniforms.a.value=RT.texture;mOut.uniforms.b.value=BL[0].texture;pass(mOut,null);renderer.setRenderTarget(null);}

/* ---------- Leaves and grass ---------- */
let LEAFG,LEAFM,GRASSG,GRASSM;
function makeVeg(){const tri=(p,n)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g;};
  if(!Q.leaf){LEAFG=new T.IcosahedronGeometry(1,0);LEAFM=new T.MeshLambertMaterial({flatShading:true});}
  else{const p=[],n=[],r=rngOf(61);for(let i=0;i<Q.leaf;i++){const y=1-2*(i+.5)/Q.leaf,q=Math.sqrt(1-y*y),a=i*2.4,D2=new T.Vector3(Math.cos(a)*q,y,Math.sin(a)*q),c=D2.clone().multiplyScalar(.62+r()*.3),t=new T.Vector3(r(-1,1),r(-1,1),r(-1,1)).cross(D2).normalize(),b=D2.clone().cross(t).normalize().addScaledVector(D2,r(-.2,.75)).normalize(),L=.62,W=.34;const v=(s,k)=>c.clone().addScaledVector(b,s*L).addScaledVector(t,k*W);const e=[v(-1,0),v(0,1),v(1,0),v(0,-1)],m=D2.clone().multiplyScalar(.75).add(new T.Vector3(0,.35,0)).normalize();for(const k of[0,1,2,0,2,3]){p.push(e[k].x,e[k].y,e[k].z);n.push(m.x,m.y,m.z);}}LEAFG=tri(p,n);LEAFM=lmat({side:T.DoubleSide},{leaf:1,wind:2});}
  LEAFM.keep=1;const p=[],n=[],nb=Q.pbr?(Q.post?9:7):5;for(let k=0;k<nb;k++){const a=k*(Q.pbr?2.4:1.3),r=.09*(Q.pbr?.4+(k%3)*.45:1),x=Math.cos(a)*r,z=Math.sin(a)*r,w=Q.pbr?.016:.035,b=.1+(k%3)*.03,lx=Math.cos(a)*b,lz=Math.sin(a)*b,sx=Math.sin(a)*w,sz=Math.cos(a)*w,h=Q.pbr?.78+(k%4)*.09:1;if(!Q.pbr){p.push(x-sx,0,z+sz,x+sx,0,z-sz,x+lx,1,z+lz);for(let q=0;q<3;q++)n.push(0,1,0);continue;}
    const A=[x-sx,0,z+sz],B=[x+sx,0,z-sz],C=[x+lx*.35-sx*.8,h*.55,z+lz*.35+sz*.8],D2=[x+lx*.35+sx*.8,h*.55,z+lz*.35-sz*.8],E=[x+lx*1.25,h,z+lz*1.25];p.push(...A,...B,...D2,...A,...D2,...C,...C,...D2,...E);for(let q=0;q<9;q++)n.push(Math.cos(a)*.35,.9,Math.sin(a)*.35);}
  GRASSG=tri(p,n);GRASSM=lmat({side:T.DoubleSide},{blade:1,wind:1});GRASSM.keep=1;}

/* ---------- Switch quality: rebuild the look, keep the game ---------- */
function applyGfx(n){Qn=n;Q=GFX[n];PAT={};NRM_={};P2=Q.tex;for(const k in TEXC){const t=TEXC[k];t&&t.dispose&&t.dispose();delete TEXC[k];}for(const k in BASE)if(k!=='box')delete BASE[k];BASE.sph=new T.SphereGeometry(1,Q.seg,Math.round(Q.seg*.7));wetSurfs.clear();NZ=NZ||noiseField();U.uN.value=U.uN.value||noiseTex();
  matV=Q.pbr?patch(new T.MeshStandardMaterial({vertexColors:true}),{kinds:1}):new T.MeshLambertMaterial({vertexColors:true});matVT=Q.pbr?patch(new T.MeshStandardMaterial({vertexColors:true}),{kinds:1,tool:1}):matV;matV.keep=matVT.keep=1;makePeopleMat();
  matGlass=Q.pbr?patch(new T.MeshStandardMaterial({color:'#bcd9e8',roughness:.03,metalness:0,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.8}),{}):new T.MeshLambertMaterial({color:'#cfeaf7',transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});matGlass.keep=1;
  renderer.toneMapping=Q.pbr?T.ACESFilmicToneMapping:T.NoToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.type=Q.pbr?T.PCFShadowMap:T.PCFSoftShadowMap;initPost();}
function buildWorld(){scene.children.slice().forEach(o=>{if(o.isLight){o.shadow&&o.shadow.map&&(o.shadow.map.dispose(),o.shadow.map=null);o.dispose&&o.dispose();scene.remove(o);}else kill(o);});vScene.children.slice().forEach(o=>{vScene.remove(o);});for(const k in VM)delete VM[k];LIGHTS.length=0;parts.length=0;fall=null;G=null;scene.background=null;
  initSky();makeVeg();initWorld();initParts();initFx();initTools();initJet();}
function setGfx(n){if(n===Qn){S.set.gfx=n;return;}S.set.gfx=n;leave();endPlace();held=null;hold=false;clearMarks();const o=G,live=o&&S.house&&playing,st=live?houseState():null,p={...P},staff=live?o.staff.map(w=>[w.k,w.x,w.z]):[];const L=o?o.L:listing(0);applyGfx(n);buildWorld();size();
  if(live){S.house.st=st;buildHouse(S.house.L,st);spawnStaff();Object.assign(P,p);for(const k of['sale','streak','lastJob','evT','bonus'])if(o[k]!==undefined)G[k]=o[k];for(const [k,x,z] of staff){const w=G.staff.find(w=>w.k===k);if(w)w.x=x,w.z=z;}drawTools();}else buildHouse(L,S.house?S.house.st:null);ui.dirty=1;renderer.shadowMap.needsUpdate=true;save();say(`Graphics set to ${n}.`);}
