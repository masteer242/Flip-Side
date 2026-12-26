/* ---------- Data ---------- */
const $=id=>document.getElementById(id);
const PAINTS=[['Chalk white','#f5f6f3','neutral'],['Navy','#14295e','blue'],['Cobalt','#2458c9','blue'],['Sky','#a9cdea','blue'],['Black','#17181c','dark'],['Charcoal','#454b57','dark'],['Pitch green','#1f7a43','green'],['Sage','#a9bf9f','green'],['Cream','#f2e6c8','neutral'],['Dove grey','#c4c9d1','neutral'],['Terracotta','#c7694a','warm'],['Mustard','#dfae3b','warm'],['Blush','#eabfc0','warm'],['Plum','#66305c','warm']];
const FLOORS=[['Oak planks',45],['Walnut planks',60],['White tile',50],['Navy checks',65],['Slate',70],['Grey carpet',35]];      // price per square metre
const TOOLS=[['hands','Hands'],['roller','Roller'],['washer','Washer'],['mop','Mop'],['trimmer','Trimmer'],['mower','Mower'],['hammer','Hammer'],['floor','Flooring']];
const TOOLNAME={hands:'your hands',roller:'the paint roller',washer:'the pressure washer',mop:'the mop',trimmer:'the hedge trimmer',mower:'the mower',hammer:'the sledgehammer',floor:'the flooring'};
const UPS={roller:['Wide roller','Each level paints a wider strip',[700,2200]],washer:['Turbo nozzle','Each level blasts a wider patch. At full power, aim it at your feet outdoors',[800,2600]],mop:['Industrial mop','Cleans floors and glass faster',[500,1600]],trimmer:['Long-reach trimmer','Cuts a bigger bite of hedge',[600,1800]],mower:['Wide mower','Cuts a wider stripe',[600,1800]],hammer:['Heavier hammer','Fewer swings to smash things',[500]],ride:['Ride-on mower','Hop on: drive with W and S, steer with A and D, and cut as you go',[2600]],boots:['Running boots','Walk and sprint faster',[600,1900]],arm:['Throwing arm','Launch rubbish further',[400,1200]]};
const FURN={sofa:['Sofa',520,2.1,.95,.85,['living']],arm:['Armchair',260,.95,.9,.9,['living','bed']],tv:['TV and stand',480,1.5,.45,1.25,['living','bed']],coffee:['Coffee table',140,1.1,.6,.42,['living']],dining:['Dining set',430,1.9,1.4,.95,['kitchen','living']],bed:['Double bed',560,1.6,2.1,1.05,['bed']],ward:['Wardrobe',380,1.2,.6,2.05,['bed']],desk:['Desk and chair',290,1.3,1.1,1.05,['bed','study']],books:['Bookcase',220,1,.35,1.95,['living','study','hall']],plant:['Big plant',70,.5,.5,1.5,['living','hall','bed','study','kitchen','bath']],lamp:['Floor lamp',95,.4,.4,1.65,['living','bed','study']],rug:['Rug',160,2,1.4,.02,['living','bed','hall','study']],goalp:['Table football',340,1.4,.8,.95,['living','study']],cab:['Bathroom cabinet',150,.7,.4,1.7,['bath']],bench:['Shoe bench',110,1.1,.4,.5,['hall']],bbq:['Barbecue',240,.9,.6,1.1,['out']],gset:['Garden table',310,1.7,1.7,.8,['out']]};
const STYLES=[{n:'red brick',w:'#a9543f',m:'#d8c4b4',r:'#4a4f5c',t:'brick'},{n:'cream render',w:'#eadfc4',m:'#e2d6b9',r:'#8f4a35',t:'render'},{n:'grey stone',w:'#9aa1a8',m:'#c9cdd2',r:'#39414f',t:'brick'},{n:'white weatherboard',w:'#eef2f6',m:'#c5cfdb',r:'#22345f',t:'board'},{n:'sea-blue weatherboard',w:'#7fa8cc',m:'#5f88ae',r:'#e2e6ec',t:'board'},{n:'yellow brick',w:'#cfae6c',m:'#e9dcbc',r:'#5a3d33',t:'brick'}];
const STREETS=['Crumpet Close','Drizzle Lane','Puddle Street','Marmalade Road','Biscuit Hill','Kettle Row','Nettle Avenue','Wonky Way','Pigeon Parade','Custard Crescent','Offside Lane','Gravy Gardens','Bramble End','Sawdust Street'];
const BLURB=['The estate agent called it "full of character". The character is mostly mould.','Previous owner left in a hurry and took nothing with them.','Great bones. Everything else is a problem.','Charming garden, if you can find the house behind it.','The neighbours clapped when it went up for sale.','Nobody has touched the wiring since records began.','A real fixer. Please fix it.','Cosy, damp and priced to go.'];
const BUYERS=[['The Okafor family','blue','garden','a garden the kids can play in'],['Priya and Tom','green','furn','somewhere we can move straight into'],['Mrs Pemberton','neutral','clean','a spotless home, dear'],['Dex, a drummer','dark','furn','a place with attitude'],['Nia and Lowri','warm','kitchen','a proper kitchen'],['Mr Albrecht','neutral','safe','sound wiring and dry pipes'],['The Castellanos','blue','kitchen','a big family kitchen'],['Jonah','dark','safe','zero surprises behind the walls'],['Aunt Bev','warm','garden','neat hedges and a tidy lawn'],['Sam and Ravi','green','clean','no scrubbing at weekends']];
const FAM={blue:'blue rooms',green:'green rooms',neutral:'light, neutral walls',dark:'dark, moody walls',warm:'warm colours'};

/* Floor plans. Walls run along room edges. Openings: [axis, line, position, width, bottom, top, kind]; axis x means the wall runs along x at z=line */
const D='door',Wn='win';
const PLANS=[
 {W:8,D:7,price:24000,rooms:[['Living room','living',-4,1,-4,0],['Kitchen','kitchen',-4,1,-7,-4],['Bedroom','bed',1,4,-4,0],['Bathroom','bath',1,4,-7,-4]],
  op:[['x',0,0,1.05,0,2.1,'front'],['x',-7,0,1.05,0,2.1,'back'],['x',0,-2.4,1.7,.9,2.1,Wn],['x',0,2.5,1.5,.9,2.1,Wn],['x',-7,-2.4,1.5,1.1,2.1,Wn],['x',-7,2.5,.9,1.3,2.1,Wn],['x',-4,-2,1.1,0,2.1,D],['z',1,-2.3,1,0,2.1,D],['z',1,-5,1,0,2.1,D]],
  fx:[['sink',-2.4,-6.6,0],['cooker',-3.55,-6.6,0],['fridge',-3.55,-5.1,1],['bath',3.5,-5.5,3],['loo',2.5,-6.55,0],['basin',1.5,-6.65,0]],
  sock:[[0,2,-1],[1,2,-6,1.2],[2,3,-1.2],[2,1,1.45,.4,3]],leak:[[3,1,2.2]],pipes:[[1,3,-6.15]],fuse:[0,3,-3.4],stop:[1,1,-3.4],pipe2:[[3,1,3.2]]},
 {W:10,D:8,price:46000,rooms:[['Hall','hall',-1,1,-5,0],['Living room','living',-5,-1,-5,0],['Bedroom','bed',1,5,-5,0],['Kitchen','kitchen',-5,1,-8,-5],['Bathroom','bath',1,5,-8,-5]],
  op:[['x',0,0,1.05,0,2.1,'front'],['x',-8,0,1.05,0,2.1,'back'],['x',0,-3,2,.8,2.1,Wn],['x',0,3,2,.8,2.1,Wn],['x',-8,-2.9,1.6,1.1,2.1,Wn],['x',-8,3.6,.9,1.3,2.1,Wn],['z',-5,-2.5,1.4,.9,2.1,Wn],['z',-1,-3.2,1.05,0,2.1,D],['z',1,-3.2,1.05,0,2.1,D],['x',-5,0,1.1,0,2.1,D],['z',1,-6.1,1,0,2.1,D]],
  fx:[['sink',-2.9,-7.6,0],['cooker',-1.75,-7.6,0],['unit',-4.05,-7.6,0],['fridge',-4.55,-5.55,1],['bath',4.5,-6.5,3],['loo',2.7,-7.55,0],['basin',1.6,-7.65,0]],
  sock:[[1,2,-.8],[1,1,-4.4],[2,3,-3.5],[2,0,3.8],[3,1,-3],[0,3,-.9]],leak:[[4,1,2.4],[3,1,-1.8]],pipes:[[3,3,-7.3]],fuse:[0,2,-1.2],stop:[3,2,-6.9],pipe2:[[4,1,3.7]]},
 {W:13,D:9,price:88000,rooms:[['Hall','hall',-1.2,1.2,-5,0],['Living room','living',-6.5,-1.2,-5,0],['Main bedroom','bed',1.2,6.5,-5,0],['Kitchen','kitchen',-6.5,-.6,-9,-5],['Bathroom','bath',-.6,2.6,-9,-5],['Study','study',2.6,6.5,-9,-5]],
  op:[['x',0,0,1.1,0,2.1,'front'],['x',-9,-1.5,1.1,0,2.1,'back'],['x',0,-3.8,2.4,.7,2.1,Wn],['x',0,3.8,2.4,.7,2.1,Wn],['x',-9,-4.2,1.8,1.1,2.1,Wn],['x',-9,1,.9,1.3,2.1,Wn],['x',-9,4.6,1.7,.9,2.1,Wn],['z',-6.5,-2.5,1.6,.9,2.1,Wn],['z',6.5,-2.5,1.6,.9,2.1,Wn],['z',-1.2,-2.6,1.1,0,2.1,D],['z',1.2,-2.6,1.1,0,2.1,D],['x',-5,-3.4,1.3,0,2.1,D],['x',-5,.4,1,0,2.1,D],['x',-5,5,1.1,0,2.1,D]],
  fx:[['sink',-4.2,-8.6,0],['cooker',-3.05,-8.6,0],['unit',-5.35,-8.6,0],['fridge',-6.05,-7,1],['bath',2.1,-7.8,3],['loo',.1,-8.55,0],['basin',-.2,-6.4,1]],
  sock:[[1,2,-1],[1,1,-5.6],[1,0,-5.4],[2,3,-1],[2,0,2.2],[3,1,-5.4],[5,3,-7],[5,0,3.1],[0,3,-4.2]],leak:[[4,2,-7.6],[3,2,-5.6]],pipes:[[3,3,-7],[4,1,1.8]],fuse:[0,2,-1.2],stop:[3,3,-5.6]},
 {W:15,D:10,price:165000,rooms:[['Hall','hall',-1.3,1.3,-5.5,0],['Living room','living',-7.5,-1.3,-5.5,0],['Main bedroom','bed',1.3,7.5,-5.5,0],['Kitchen','kitchen',-7.5,-1.5,-10,-5.5],['Bathroom','bath',-1.5,1.5,-10,-5.5],['Study','study',1.5,4.5,-10,-5.5],['Guest bedroom','bed',4.5,7.5,-10,-5.5]],
  op:[['x',0,0,1.1,0,2.1,'front'],['x',-10,-2.3,1.1,0,2.1,'back'],['x',0,-5.6,1.8,.7,2.1,Wn],['x',0,-3,1.8,.7,2.1,Wn],['x',0,3,1.8,.7,2.1,Wn],['x',0,5.6,1.8,.7,2.1,Wn],['x',-10,-5,1.9,1.1,2.1,Wn],['x',-10,0,.9,1.3,2.1,Wn],['x',-10,3,1.5,.9,2.1,Wn],['x',-10,6,1.5,.9,2.1,Wn],['z',-7.5,-2.7,1.8,.9,2.1,Wn],['z',7.5,-2.7,1.8,.9,2.1,Wn],['z',-1.3,-2.8,1.2,0,2.1,D],['z',1.3,-2.8,1.2,0,2.1,D],['x',-5.5,-4.6,1.5,0,2.1,D],['x',-5.5,0,1,0,2.1,D],['x',-5.5,2.8,1,0,2.1,D],['x',-5.5,6,1,0,2.1,D]],
  fx:[['sink',-5,-9.6,0],['cooker',-3.85,-9.6,0],['unit',-6.15,-9.6,0],['fridge',-7.05,-8,1],['bath',1,-8.6,3],['loo',-.9,-9.55,0],['basin',-1.1,-7.2,1]],
  sock:[[1,2,-1],[1,1,-6.8],[1,0,-6.8],[2,3,-1],[2,0,4.3],[3,1,-6.6],[5,2,-8],[5,3,-7],[6,3,-7],[0,3,-4.6],[2,1,4.3]],leak:[[4,2,-8.4],[3,2,-6.3],[4,1,1.1]],pipes:[[3,3,-7.6],[4,2,-6.2]],fuse:[0,2,-1.2],stop:[3,3,-6.2]}];

/* ---------- Helpers ---------- */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const money=v=>(v<0?'-':'')+'£'+Math.abs(Math.round(v)).toLocaleString('en-GB');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rngOf=s=>{let q=(s*7919+104729)%2147483647||1;for(let i=0;i<5;i++)q=q*16807%2147483647;return(a=0,b=1)=>{q=q*16807%2147483647;return a+(b-a)*q/2147483647;};};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Save game ---------- */
const KEY='flipside-save-1';
const newSave=()=>({cash:30000,sold:0,profit:0,up:{},house:null,market:[],next:3,hist:[],set:{sens:1,vol:.7},pal:1,fl:0,tut:0,staff:{},decor:0,tro:{},col:{},goals:0,bets:0,lot:null,auc:-1});
let S=newSave();
const okSave=s=>s&&typeof s==='object'&&typeof s.cash==='number'&&Array.isArray(s.market);
const load=x=>{try{const s=x||JSON.parse(localStorage.getItem(KEY));if(okSave(s))S={...newSave(),...s};}catch(e){}};
const snapshotSave=()=>{if(G&&S.house)S.house.st=houseState();return S;};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(snapshotSave()));}catch(e){}};
const upl=k=>S.up[k]||0;

/* ---------- Sound: everything is synthesised ---------- */
let AC,master,noiseB;const loops={};
function audio(){if(AC){AC.state==='suspended'&&AC.resume();return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  master=AC.createGain();master.gain.value=S.set.vol;master.connect(AC.destination);
  noiseB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const mk=(k,vol,noise,saw)=>{const g=AC.createGain();g.gain.value=0;g.connect(master);if(noise){const s=AC.createBufferSource();s.buffer=noiseB;s.loop=true;const f=AC.createBiquadFilter();f.type=noise[0];f.frequency.value=noise[1];f.Q.value=noise[2];s.connect(f).connect(g);s.start();}
    if(saw)for(const q of saw){const o=AC.createOscillator(),h=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=q*7;o.type='sawtooth';o.frequency.value=q;h.gain.value=.35;o.connect(f).connect(h).connect(g);o.start();}loops[k]={g,vol};};
  mk('washer',.3,['bandpass',2600,.5],[52]);mk('mop',.16,['bandpass',900,1.2]);mk('roller',.2,['bandpass',620,1.8]);mk('trimmer',.16,['highpass',3800,.5],[92,138]);mk('mower',.2,['lowpass',500,.6],[44,66,89]);mk('rain',.05,['lowpass',1600,.4]);mk('leak',.09,['bandpass',3400,.8]);}
const loop=(k,on)=>{const l=loops[k];l&&l.g.gain.setTargetAtTime(on?l.vol:0,AC.currentTime,.05);};
function tone(f,t=.12,type='sine',v=.2,to=f,at=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(master);o.start(n);o.stop(n+t+.02);}
function hiss(t=.15,f=1200,v=.3,type='bandpass'){if(!AC)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime;s.buffer=noiseB;b.type=type;b.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(b).connect(g).connect(master);s.start(n,Math.random());s.stop(n+t+.02);}
const sfx={ding(){[660,880,1320].forEach((f,i)=>tone(f,.35,'sine',.16,f,i*.07));},fanfare(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.45,'triangle',.2,f,i*.09));},click(){tone(900,.05,'square',.07,600);},clunk(){tone(150,.12,'square',.2,70);hiss(.06,1800,.2);},thud(){tone(110,.18,'sine',.4,45);hiss(.1,400,.25);},smash(){hiss(.35,900,.6);tone(120,.25,'square',.25,40);},zap(){for(let i=0;i<6;i++)tone(rnd(200,2400),.06,'sawtooth',.2,rnd(80,900),i*.045);hiss(.35,4000,.4);},no(){tone(200,.18,'square',.12,130);},snip(){hiss(.05,rnd(2500,5000),.22);},cash(){tone(1200,.09,'square',.1);tone(1800,.25,'square',.1,1800,.08);hiss(.2,6000,.14);},step(o){hiss(.05,o?700:320,.07);},throw(){hiss(.18,700,.22);},turn(p){tone(260+p*420,.035,'square',.06);},water(){hiss(.7,900,.35);},tile(){tone(rnd(300,360),.07,'triangle',.28,180);hiss(.04,2200,.15);},meow(){tone(620,.16,'triangle',.18,900);tone(900,.3,'triangle',.16,480,.15);}};
let radioOn=false,rNext=0,rStep=0; // the radio plays a soft generated tune
function radio(){if(!AC||!radioOn)return;if(rNext<AC.currentTime)rNext=AC.currentTime+.05;const CH=[[220,261.6,329.6,392],[174.6,220,261.6,329.6],[261.6,329.6,392,493.9],[196,246.9,293.7,370]];
  while(rNext<AC.currentTime+.3){const c=CH[(rStep/8|0)%4],at=rNext-AC.currentTime;if(rStep%8===0){tone(c[0]/2,.9,'triangle',.13,c[0]/2,at);c.forEach(f=>tone(f,1.1,'sine',.035,f,at));}if(Math.random()<.6)tone(c[rnd(0,4)|0]*2,.32,'triangle',.05,c[0]*2,at);if(rStep%4===2)tone(3000,.03,'square',.012,2000,at);rStep++;rNext+=.24;}}

/* ---------- 3D building blocks ---------- */
const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(74,1,.05,160),vScene=new T.Scene(),vCam=new T.PerspectiveCamera(62,1,.01,10);
let renderer;
const matV=new T.MeshLambertMaterial({vertexColors:true}),matGlow=new T.MeshBasicMaterial({vertexColors:true}),matGlass=new T.MeshLambertMaterial({color:'#cfeaf7',transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
const BASE={box:new T.BoxGeometry(1,1,1),sph:new T.SphereGeometry(1,14,10)},cylBase=n=>BASE['c'+n]||(BASE['c'+n]=new T.CylinderGeometry(1,1,1,n));
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color(),_n=new T.Matrix3(),_v=new T.Vector3(),_w=new T.Vector3();
class Geo{ // collects coloured primitives into one mesh
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[];}
  add(b,x,y,z,sx,sy,sz,col,rx=0,ry=0,rz=0,taper=1){
    _m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));_n.getNormalMatrix(_m);_c.set(col);
    const o=this.p.length/3,P=b.attributes.position,N=b.attributes.normal,I=b.index.array;
    for(let k=0;k<P.count;k++){_v.fromBufferAttribute(P,k);if(taper!==1&&_v.y>0){_v.x*=taper;_v.z*=taper;}_v.applyMatrix4(_m);this.p.push(_v.x,_v.y,_v.z);_v.fromBufferAttribute(N,k).applyMatrix3(_n).normalize();this.n.push(_v.x,_v.y,_v.z);this.c.push(_c.r,_c.g,_c.b);}
    for(const k of I)this.i.push(o+k);return this;}
  box(x,y,z,w,h,d,c,ry=0){return this.add(BASE.box,x,y+h/2,z,w,h,d,c,0,ry,0);}      // y = bottom
  cyl(x,y,z,r,h,c,t=1,n=12){return this.add(cylBase(n),x,y+h/2,z,r,h,r,c,0,0,0,t);}
  rod(x,y,z,r,h,c,rx,rz,ry=0){return this.add(cylBase(12),x,y,z,r,h,r,c,rx,ry,rz);}  // y = centre
  sph(x,y,z,r,c,sy=1,sx=1,sz=1){return this.add(BASE.sph,x,y,z,r*sx,r*sy,r*sz,c);}
  geo(){const g=new T.BufferGeometry(),f=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('color',f(this.c,3));g.setIndex(this.i);return g;}
  mesh(m=matV,shadow=1){const o=new T.Mesh(this.geo(),m);if(shadow){o.castShadow=o.receiveShadow=true;}return o;}
}
class Quads{ // textured quads, uv in metres / size
  constructor(size){this.k=size;this.p=[];this.n=[];this.u=[];this.i=[];}
  quad(a,b,c,d,w,h,u0=0,v0=0){const o=this.p.length/3;this.p.push(...a,...b,...c,...d);_v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);_w.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);_v.cross(_w).normalize();for(let k=0;k<4;k++)this.n.push(_v.x,_v.y,_v.z);const s=this.k;this.u.push(u0/s,v0/s,(u0+w)/s,v0/s,(u0+w)/s,(v0+h)/s,u0/s,(v0+h)/s);this.i.push(o,o+1,o+2,o,o+2,o+3);}
  mesh(mat){const g=new T.BufferGeometry(),f=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('uv',f(this.u,2));g.setIndex(this.i);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m;}
}
const mkCanvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.x=c.getContext('2d');draw&&draw(c.x,w,h);return c;};
const texOf=(c,rep)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t;};
const tint=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>clamp(Math.round(v*k),0,255);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`;};
const speckle=(x,w,h,r,n,cols,a,s=3)=>{x.globalAlpha=a;for(let i=0;i<n;i++){x.fillStyle=cols[r()*cols.length|0];x.fillRect(r()*w,r()*h,1+r()*s,1+r()*s);}x.globalAlpha=1;};

/* Repeating patterns, 2 m square at 128 px per metre */
const PAT={},P2=256;
function patterns(){const r=rngOf(9),mk=(k,f)=>PAT[k]=mkCanvas(P2,P2,f);
  const planks=(a)=>(x,w)=>{for(let i=0;i<8;i++){const o=(i*97)%w;for(let j=-1;j<2;j++){x.fillStyle=tint(a,.86+r()*.24);x.fillRect(o+j*w/1,i*32,w,32);}x.fillStyle=tint(a,.6);x.fillRect(0,i*32,w,1.5);x.fillRect(o,i*32,1.5,32);x.globalAlpha=.16;x.strokeStyle='#000';for(let k=0;k<4;k++){const y=i*32+5+r()*22;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(80,y+r(-5,5),170,y+r(-5,5),256,y);x.stroke();}x.globalAlpha=1;}};
  mk('f0',planks('#c99b62'));mk('f1',planks('#7a4d30'));
  mk('f2',(x,w)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=tint('#eef1f4',.96+r()*.05);x.fillRect(i*64,j*64,64,64);}x.strokeStyle='#b9c0ca';x.lineWidth=2.5;for(let i=0;i<=4;i++){x.strokeRect(i*64,-9,64,w+18);x.strokeRect(-9,i*64,w+18,64);}});
  mk('f3',(x)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#152a5e':'#eef1f4';x.fillRect(i*64,j*64,64,64);x.strokeStyle='#8793ab';x.lineWidth=1;x.strokeRect(i*64,j*64,64,64);}});
  mk('f4',(x)=>{for(let i=0;i<2;i++)for(let j=0;j<4;j++){x.fillStyle=tint('#515b68',.88+r()*.26);x.fillRect(i*128,j*64,128,64);x.strokeStyle='#363d47';x.lineWidth=2.5;x.strokeRect(i*128,j*64,128,64);}speckle(x,256,256,r,700,['#fff','#000'],.07,4);});
  mk('f5',(x,w)=>{x.fillStyle='#9aa3b0';x.fillRect(0,0,w,w);speckle(x,w,w,r,5200,['#7f8896','#b7bfca','#8d96a4'],.7,2);});
  const old=c=>(x,w)=>{x.fillStyle=c;x.fillRect(0,0,w,w);speckle(x,w,w,r,4200,[tint(c,.7),tint(c,1.2),tint(c,.85)],.6,2);x.strokeStyle=tint(c,.62);x.globalAlpha=.5;for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.beginPath();x.arc(i*64+32,j*64+32,20,0,7);x.stroke();x.beginPath();x.arc(i*64+32,j*64+32,9,0,7);x.stroke();}x.globalAlpha=1;};
  mk('old0',old('#8f7a55'));mk('old1',old('#7d5a5a'));mk('old2',(x)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#c9bf9d':'#a08b67';x.fillRect(i*64,j*64,64,64);}speckle(x,256,256,r,1500,['#5a4b33','#fff'],.16,4);});
  mk('path',(x)=>{for(let j=0;j<4;j++)for(let i=-1;i<3;i++){x.fillStyle=tint('#e3dccd',.93+r()*.1);x.fillRect(i*102+(j%2?51:0),j*64,102,64);x.strokeStyle='#a9a08c';x.lineWidth=3;x.strokeRect(i*102+(j%2?51:0),j*64,102,64);}speckle(x,256,256,r,900,['#fff','#c2b9a4'],.4,3);});
  mk('drive',(x)=>{for(let j=0;j<16;j++)for(let i=-1;i<9;i++){x.fillStyle=tint(['#c98a6c','#b9785c','#d49c80'][r()*3|0],.95+r()*.1);x.fillRect(i*32+(j%2?16:0),j*16,32,16);x.strokeStyle='#8d6450';x.lineWidth=1.3;x.strokeRect(i*32+(j%2?16:0),j*16,32,16);}});
  mk('patio',(x)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=tint('#d3dbe4',.94+r()*.09);x.fillRect(i*128,j*128,128,128);x.strokeStyle='#93a0b0';x.lineWidth=4;x.strokeRect(i*128,j*128,128,128);}speckle(x,256,256,r,1300,['#fff','#aab6c4'],.4,3);});
  mk('grass',(x,w)=>{x.fillStyle='#6db04a';x.fillRect(0,0,w,w);speckle(x,w,w,r,5000,['#5b9c3c','#7fc258','#8ccd63','#4f8f35'],.6,4);});
  mk('tarmac',(x,w)=>{x.fillStyle='#5b6270';x.fillRect(0,0,w,w);speckle(x,w,w,r,3500,['#4a505c','#717988'],.6,2);});
  mk('slab',(x)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=tint('#b6bdc8',.95+r()*.08);x.fillRect(i*128,j*128,128,128);x.strokeStyle='#8b94a3';x.lineWidth=2.5;x.strokeRect(i*128,j*128,128,128);}});
}
function wallTex(s){return texOf(mkCanvas(256,256,(x,w)=>{const r=rngOf(3);x.fillStyle=s.m;x.fillRect(0,0,w,w);
  if(s.t==='brick')for(let j=0;j<16;j++)for(let i=-1;i<5;i++){x.fillStyle=tint(s.w,.85+r()*.28);x.fillRect(i*64+(j%2?32:0)+1.5,j*16+1.5,61,13);}
  else if(s.t==='board')for(let j=0;j<8;j++){x.fillStyle=tint(s.w,.98+r()*.04);x.fillRect(0,j*32,w,29);x.fillStyle=tint(s.w,.72);x.fillRect(0,j*32+29,w,3);}
  else{x.fillStyle=s.w;x.fillRect(0,0,w,w);speckle(x,w,w,r,3500,['#fff',tint(s.w,.88)],.35,3);}}),1);}
function roofTex(c){return texOf(mkCanvas(256,256,(x)=>{const r=rngOf(5);for(let j=0;j<8;j++)for(let i=-1;i<8;i++){const o=j%2?16:0;x.fillStyle=tint(c,.84+r()*.3);x.fillRect(i*32+o,j*32,31,32);x.fillStyle='rgba(0,0,0,.32)';x.fillRect(i*32+o,j*32+28,32,4);x.fillRect(i*32+o+30.5,j*32,1.5,32);}}),1);}

/* ---------- Surfaces you paint, wash, mop or tile ---------- */
const PPM=80;
const stamps={};
function rollerStamp(col,w,h){const k=col+w;if(stamps[k])return stamps[k];const r=rngOf(w);return stamps[k]=mkCanvas(w+10,h+10,x=>{x.fillStyle=col;x.fillRect(5,5,w,h);for(let i=0;i<w*1.6;i++){const s=1+r()*4;x.globalAlpha=.85;x.fillRect(5+r()*w-s/2,(r()<.5?5:5+h)-s/2,s,s);x.fillRect((r()<.5?5:5+w)-s/2,5+r()*h-s/2,s,s);}});}
function soft(r){return stamps['s'+r]||(stamps['s'+r]=mkCanvas(r*2,r*2,x=>{const g=x.createRadialGradient(r,r,r*.45,r,r,r);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,r*2,r*2);}));}
class Surf{
  constructor(o){Object.assign(this,{holes:[],skip:[],cs:.1,cnt:{},best:0,done:false},o); // kind, tool, w, h, draw
    this.cv=mkCanvas(Math.max(8,Math.round(this.w*PPM)),Math.max(8,Math.round(this.h*PPM)));this.x=this.cv.x;this.draw(this.x,this.cv.width,this.cv.height,this);
    for(const q of this.holes)this.x.clearRect(q[0]*PPM,q[1]*PPM,q[2]*PPM,q[3]*PPM);
    this.tex=texOf(this.cv);this.nx=Math.ceil(this.w/this.cs-.01);this.ny=Math.ceil(this.h/this.cs-.01);this.cells=new Uint8Array(this.nx*this.ny);this.ok=new Uint8Array(this.nx*this.ny).fill(1);
    const inq=(a,x,y)=>a.some(q=>x>q[0]-.03&&x<q[0]+q[2]+.03&&y>q[1]-.03&&y<q[1]+q[3]+.03);this.total=0;
    for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++){const x=(i+.5)*this.cs,y=(j+.5)*this.cs;if(inq(this.holes,x,y)||inq(this.skip,x,y))this.ok[j*this.nx+i]=0;else this.total++;}
    const mat=new T.MeshLambertMaterial(this.kind==='paint'||this.kind==='floor'?{map:this.tex,alphaTest:.5}:{map:this.tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    this.mesh=new T.Mesh(new T.PlaneGeometry(this.w,this.h),mat);this.mesh.receiveShadow=true;this.mesh.userData.s=this;if(mat.transparent)this.mesh.renderOrder=2;}
  hole(x,y){return this.holes.some(q=>x>q[0]&&x<q[0]+q[2]&&y>q[1]&&y<q[1]+q[3]);}
  set(i,v){const o=this.cells[i];if(o===v||!this.ok[i])return 0;if(o)this.cnt[o]--;this.cells[i]=v;this.cnt[v]=(this.cnt[v]||0)+1;return 1;}
  frac(){if(this.done)return 1;let m=0;for(const k in this.cnt)m=Math.max(m,this.kind==='floor'?m+this.cnt[k]:this.cnt[k]);return this.total?m/this.total:1;}
  blot(x,y,r,v,r2){let n=0;const c=this.cs,ry=r2||r;for(let j=Math.max(0,(y-ry)/c|0);j<=Math.min(this.ny-1,(y+ry)/c|0);j++)for(let i=Math.max(0,(x-r)/c|0);i<=Math.min(this.nx-1,(x+r)/c|0);i++){const dx=(i+.5)*c-x,dy=(j+.5)*c-y;if(r2?Math.abs(dx)<r&&Math.abs(dy)<ry:dx*dx+dy*dy<r*r)n+=this.set(j*this.nx+i,v);}return n;}
  stroke(x0,y0,x1,y1,r,v){ // returns newly covered area in square metres
    const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/(r*.35)));let got=0;
    for(let k=1;k<=n;k++){const x=lerp(x0,x1,k/n),y=lerp(y0,y1,k/n);got+=this.dab(x,y,r,v);}this.tex.needsUpdate=true;this.dirty=1;return got*this.cs*this.cs;}
  dab(x,y,r,v){const c=this.x;if(this.kind==='paint'){const w=Math.round(r*2*PPM),h=Math.round(r*1.5*PPM);c.globalCompositeOperation='source-atop';c.drawImage(rollerStamp(PAINTS[v-1][1],w,h),x*PPM-w/2-5,y*PPM-h/2-5);c.globalCompositeOperation='source-over';return this.blot(x,y,r*.98,v,r*.74);}
    const R=Math.round(r*PPM);c.globalCompositeOperation='destination-out';c.drawImage(soft(R),x*PPM-R,y*PPM-R);c.globalCompositeOperation='source-over';return this.blot(x,y,r*.82,v);}
  tile(i,j,f){const k=j*this.nx+i;if(i<0||j<0||i>=this.nx||j>=this.ny||this.cells[k]===f+1)return 0;const s=this.cs*PPM,x0=i*s,y0=j*s,p=PAT['f'+f],m=2*PPM;this.x.drawImage(p,(x0%m)/m*P2,(y0%m)/m*P2,s/m*P2,s/m*P2,x0,y0,s+.6,s+.6);if(!this.ok[k]){this.cells[k]=f+1;}else this.set(k,f+1);this.tex.needsUpdate=true;this.dirty=1;return 1;}
  major(){let b=0,m=0;for(const k in this.cnt)if(this.cnt[k]>m){m=this.cnt[k];b=+k;}return b;}
  finish(){const v=this.major()||1;if(this.kind==='paint'){this.x.globalCompositeOperation='source-atop';this.x.fillStyle=PAINTS[v-1][1];this.x.fillRect(0,0,this.cv.width,this.cv.height);this.x.globalCompositeOperation='source-over';this.col=v;for(let i=0;i<this.cells.length;i++)this.set(i,v);}
    else if(this.kind==='floor'){for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++)if(!this.cells[j*this.nx+i])this.tile(i,j,v-1);}
    else this.mesh.visible=false;this.done=true;this.tex.needsUpdate=true;}
  pack(){let s='',p=-1,n=0;for(const c of this.cells){if(c===p)n++;else{if(p>=0)s+=p+'x'+n+',';p=c;n=1;}}return s+p+'x'+n;}
  unpack(str,done){let i=0;for(const q of String(str).split(',')){const [v,n]=q.split('x').map(Number);for(let k=0;k<n&&i<this.cells.length;k++,i++){if(!v)continue;const x=i%this.nx,y=i/this.nx|0;if(this.kind==='floor')this.tile(x,y,v-1);else{this.dab((x+.5)*this.cs,(y+.5)*this.cs,this.kind==='paint'?.07:.11,v);}}}
    if(done)this.finish();this.tex.needsUpdate=true;}
}
/* Dirt and tired old walls */
const grime=(cols,a,seed)=>(x,w,h)=>{const r=rngOf(seed);x.fillStyle=cols[0];x.globalAlpha=a;x.fillRect(0,0,w,h);for(let i=0;i<w*h/420;i++){x.globalAlpha=.05+r()*.2;x.fillStyle=cols[r()*cols.length|0];x.beginPath();x.ellipse(r()*w,r()*h,3+r()*22,3+r()*14,r()*3,0,7);x.fill();}speckle(x,w,h,r,w*h/60,cols,.5,3);};
const splats=(cols,seed,dens=1)=>(x,w,h)=>{const r=rngOf(seed);x.fillStyle=cols[0];x.globalAlpha=.42;x.fillRect(0,0,w,h);for(let i=0;i<dens*w*h/7000;i++){const cx=r()*w,cy=r()*h,R=10+r()*36;x.fillStyle=cols[r()*cols.length|0];x.globalAlpha=.3+r()*.4;for(let k=0;k<9;k++){x.beginPath();x.arc(cx+(r()-.5)*R*1.6,cy+(r()-.5)*R*1.6,R*(.2+r()*.4),0,7);x.fill();}}x.globalAlpha=1;speckle(x,w,h,r,w*h/90,cols,.6,4);};
function oldWall(col,seed,pat){return(x,w,h)=>{const r=rngOf(seed);x.fillStyle=col;x.fillRect(0,0,w,h);
  if(pat===1){x.globalAlpha=.3;for(let i=0;i<w;i+=24){x.fillStyle=tint(col,.72);x.fillRect(i,0,9,h);}x.globalAlpha=1;}
  if(pat===2){x.globalAlpha=.4;x.fillStyle=tint(col,.66);for(let j=0;j<h/34;j++)for(let i=0;i<w/34;i++){const X=i*34+(j%2)*17,Y=j*34+10;for(let k=0;k<5;k++){x.beginPath();x.arc(X+Math.cos(k*1.257)*5,Y+Math.sin(k*1.257)*5,3.6,0,7);x.fill();}}x.globalAlpha=1;}
  for(let i=0;i<w/60;i++){const X=r()*w,Y=r()*h,R=20+r()*50,g=x.createRadialGradient(X,Y,2,X,Y,R);g.addColorStop(0,'rgba(74,58,28,.42)');g.addColorStop(.8,'rgba(74,58,28,.2)');g.addColorStop(1,'rgba(74,58,28,0)');x.fillStyle=g;x.fillRect(X-R,Y-R,R*2,R*2);}
  for(let i=0;i<w/90;i++){x.fillStyle=tint('#d8cfc0',.85+r()*.2);x.beginPath();let X=r()*w,Y=r()*h;x.moveTo(X,Y);for(let k=0;k<7;k++)x.lineTo(X+(r()-.3)*44,Y+(r()-.3)*44);x.fill();}
  x.strokeStyle='rgba(35,28,20,.6)';x.lineWidth=1.3;for(let i=0;i<w/140;i++){let X=r()*w,Y=r()<.5?0:h;x.beginPath();x.moveTo(X,Y);for(let k=0;k<7;k++){X+=(r()-.5)*28;Y+=(Y>h/2?-1:1)*r()*17;x.lineTo(X,Y);}x.stroke();}
  const m=x.createLinearGradient(0,h,0,h-46);m.addColorStop(0,'rgba(48,56,30,.62)');m.addColorStop(1,'rgba(48,56,30,0)');x.fillStyle=m;x.fillRect(0,h-46,w,46);};}

/* ---------- Particles ---------- */
const PN=700,parts=[];let pMesh,pI=0;
function initParts(){pMesh=new T.InstancedMesh(BASE.box,new T.MeshLambertMaterial({}),PN);pMesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(PN*3),3);pMesh.frustumCulled=false;_m.makeScale(0,0,0);for(let i=0;i<PN;i++){pMesh.setMatrixAt(i,_m);parts.push({l:0});}scene.add(pMesh);}
function puff(x,y,z,col,v,s=.03,l=.7,g=7,b=.35){const i=pI=(pI+1)%PN,p=parts[i];Object.assign(p,{x,y,z,vx:v[0],vy:v[1],vz:v[2],l,L:l,s,g,b,r:rnd(0,6)});pMesh.setColorAt(i,_c.set(col));pMesh.instanceColor.needsUpdate=true;}
const burst=(p,n,cols,sp,s,l,g)=>{for(let i=0;i<n;i++)puff(p.x,p.y,p.z,pick(cols),[rnd(-sp,sp),rnd(.1,1.3)*sp,rnd(-sp,sp)],rnd(.6,1.4)*s,rnd(.6,1.2)*l,g);};
function stepParts(dt){for(let i=0;i<PN;i++){const p=parts[i];if(p.l<=0)continue;p.l-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=dt*5;if(p.y<.02&&p.vy<0){p.y=.02;p.vy*=-p.b;p.vx*=.6;p.vz*=.6;}const s=p.l>0?p.s*Math.min(1,p.l/p.L*2.5):0;_m.compose(_p.set(p.x,p.y,p.z),_q.setFromEuler(_e.set(p.r,p.r*.7,0)),_s.set(s,s,s));pMesh.setMatrixAt(i,_m);}pMesh.instanceMatrix.needsUpdate=true;}
function clearParts(){_m.makeScale(0,0,0);for(let i=0;i<PN;i++){parts[i].l=0;pMesh.setMatrixAt(i,_m);}pMesh.instanceMatrix.needsUpdate=true;}
const CONF=['#5fdc86','#ffffff','#2458c9','#ffd24a','#ff6f8a'];
