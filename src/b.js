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

/* ---------- 3D building blocks ---------- */
const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(74,1,.05,160),vScene=new T.Scene(),vCam=new T.PerspectiveCamera(62,1,.01,10);
let renderer;
let matV,matVT,matGlass;const matGlow=new T.MeshBasicMaterial({vertexColors:true});matGlow.keep=1;
const BASE={box:new T.BoxGeometry(1,1,1),sph:new T.SphereGeometry(1,14,10)},cylBase=n=>{const k=n>=12?Math.round(n*Q.cs):n;return BASE['c'+k]||(BASE['c'+k]=new T.CylinderGeometry(1,1,1,k));};
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color(),_n=new T.Matrix3(),_v=new T.Vector3(),_w=new T.Vector3();
class Geo{ // collects coloured primitives into one mesh. mk records what each part is made of and which way its grain runs
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.k=[];this.kd=0;}
  add(b,x,y,z,sx,sy,sz,col,rx=0,ry=0,rz=0,taper=1){
    _m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));_n.getNormalMatrix(_m);_c.set(col);
    const o=this.p.length/3,kd=this.glass?5:KIND.get(String(col).toLowerCase())??this.kd;let ax=sx>=sy&&sx>=sz?0:sy>=sz?1:2;if(b!==BASE.box&&sy>Math.max(sx,sz)*1.2)ax=1;const e=_m.elements,q=[0,1,2].map(i=>Math.abs(e[ax*4+i]));const wa=q[0]>=q[1]&&q[0]>=q[2]?0:q[1]>=q[2]?1:2,mk=kd*4+wa;
    if(b===BASE.box&&Q.pbr&&taper===1){const v=Math.min(.014,Math.min(Math.abs(sx),Math.abs(sy),Math.abs(sz))*.24),S3=[Math.abs(sx),Math.abs(sy),Math.abs(sz)];for(const c of CH.v){const l=[0,1,2].map(i=>c[i]*(i===c[3]?.5:.5-v/S3[i]));_v.set(...l).applyMatrix4(_m);this.p.push(_v.x,_v.y,_v.z);_v.set(0,0,0).setComponent(c[3],c[c[3]]).applyMatrix3(_n).normalize();this.n.push(_v.x,_v.y,_v.z);this.c.push(_c.r,_c.g,_c.b);this.k.push(mk);}for(const k of CH.I)this.i.push(o+k);return this;}
    const P=b.attributes.position,N=b.attributes.normal,I=b.index.array;
    for(let k=0;k<P.count;k++){_v.fromBufferAttribute(P,k);if(taper!==1&&_v.y>0){_v.x*=taper;_v.z*=taper;}_v.applyMatrix4(_m);this.p.push(_v.x,_v.y,_v.z);_v.fromBufferAttribute(N,k).applyMatrix3(_n).normalize();this.n.push(_v.x,_v.y,_v.z);this.c.push(_c.r,_c.g,_c.b);this.k.push(mk);}
    for(const k of I)this.i.push(o+k);return this;}
  join(o,m){const b=this.p.length/3,f=new T.Matrix3().getNormalMatrix(m);for(let i=0;i<o.p.length;i+=3){_v.set(o.p[i],o.p[i+1],o.p[i+2]).applyMatrix4(m);this.p.push(_v.x,_v.y,_v.z);_v.set(o.n[i],o.n[i+1],o.n[i+2]).applyMatrix3(f).normalize();this.n.push(_v.x,_v.y,_v.z);this.c.push(o.c[i],o.c[i+1],o.c[i+2]);this.k.push(o.k[i/3]);}for(const i of o.i)this.i.push(b+i);return this;}
  box(x,y,z,w,h,d,c,ry=0){return this.add(BASE.box,x,y+h/2,z,w,h,d,c,0,ry,0);}      // y = bottom
  cyl(x,y,z,r,h,c,t=1,n=12){return this.add(cylBase(n),x,y+h/2,z,r,h,r,c,0,0,0,t);}
  rod(x,y,z,r,h,c,rx,rz,ry=0){return this.add(cylBase(12),x,y,z,r,h,r,c,rx,ry,rz);}  // y = centre
  sph(x,y,z,r,c,sy=1,sx=1,sz=1){return this.add(BASE.sph,x,y,z,r*sx,r*sy,r*sz,c);}
  geo(){const g=new T.BufferGeometry(),f=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('color',f(this.c,3));g.setAttribute('mk',f(this.k,1));g.setIndex(this.i);return g;}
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
function initParts(){pMesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),lmat({roughness:.7}),PN);pMesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(PN*3),3);pMesh.frustumCulled=false;_m.makeScale(0,0,0);for(let i=0;i<PN;i++){pMesh.setMatrixAt(i,_m);parts.push({l:0});}scene.add(pMesh);}
function puff(x,y,z,col,v,s=.03,l=.7,g=7,b=.35){const i=pI=(pI+1)%PN,p=parts[i];Object.assign(p,{x,y,z,vx:v[0],vy:v[1],vz:v[2],l,L:l,s,g,b,r:rnd(0,6)});pMesh.setColorAt(i,_c.set(col));pMesh.instanceColor.needsUpdate=true;}
const burst=(p,n,cols,sp,s,l,g)=>{for(let i=0;i<n;i++)puff(p.x,p.y,p.z,pick(cols),[rnd(-sp,sp),rnd(.1,1.3)*sp,rnd(-sp,sp)],rnd(.6,1.4)*s,rnd(.6,1.2)*l,g);};
function stepParts(dt){for(let i=0;i<PN;i++){const p=parts[i];if(p.l<=0)continue;p.l-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=dt*5;if(p.y<.02&&p.vy<0){p.y=.02;p.vy*=-p.b;p.vx*=.6;p.vz*=.6;}const s=p.l>0?p.s*Math.min(1,p.l/p.L*2.5):0;_m.compose(_p.set(p.x,p.y,p.z),_q.setFromEuler(_e.set(p.r,p.r*.7,0)),_s.set(s,s,s));pMesh.setMatrixAt(i,_m);}pMesh.instanceMatrix.needsUpdate=true;}
function clearParts(){_m.makeScale(0,0,0);for(let i=0;i<PN;i++){parts[i].l=0;pMesh.setMatrixAt(i,_m);}pMesh.instanceMatrix.needsUpdate=true;fxClear();}
const CONF=['#5fdc86','#ffffff','#2458c9','#ffd24a','#ff6f8a'];
