/* ---------- Listings ---------- */
function listing(id){const r=rngOf(id*31+17),tier=id===0?0:id<3?Math.min(1,id-1):clamp(Math.floor(r(0,1)*Math.min(4,1.6+S.sold*.55)),0,3),P=PLANS[tier];
  const posh=id>8?1+Math.min(3,Math.floor((id-5)/6))*r(.1,.3):1;
  return{id,plan:tier,style:(id*5)%STYLES.length,price:id===0?22000:Math.round(P.price*posh*r(.88,1.18)/500)*500,addr:(1+Math.floor(r(0,98)))+' '+STREETS[(id*5)%STREETS.length],blurb:BLURB[(id*3)%BLURB.length],dmg:id===0?0:r(.3,1),seed:id*13+7};}

/* ---------- Building a house ---------- */
let G=null; // the house you are in
const WH=2.7,WT=.08,GF=7,GB=8,RY=[0,Math.PI,Math.PI/2,-Math.PI/2],NRM=[[0,1],[0,-1],[1,0],[-1,0]],W0='#f3f5f8',NAVY='#0b1f4d',INK='#141a26',LEAF='#2f8f46';
const KL={paint:'Paint the walls',mop:'Mop the floor',glass:'Clean the windows',sock:'Rewire the sockets',bulb:'Change the bulb',leak:'Stop the leak',pipe:'Reconnect the pipes',wash:'Pressure wash',hedge:'Trim the hedges',lawn:'Mow the lawn',junk:'Rubbish in the skip',smash:'Smash the old furniture',door:'Paint the front door',floor:'Lay a new floor'};
const KW={paint:2.4,mop:2,glass:1,sock:3,bulb:1.6,leak:3.6,pipe:5,wash:4,hedge:3,lawn:3.2,junk:.7,smash:1.2,door:1.6};
const sideX=(R,s)=>{const x0=R.x0+WT,x1=R.x1-WT,z0=R.z0+WT,z1=R.z1-WT;return s===0?{o:[x0,z0],d:[1,0],len:x1-x0,at:p=>p-x0}:s===1?{o:[x1,z1],d:[-1,0],len:x1-x0,at:p=>x1-p}:s===2?{o:[x0,z1],d:[0,-1],len:z1-z0,at:p=>z1-p}:{o:[x1,z0],d:[0,1],len:z1-z0,at:p=>p-z0};};
const pieces=(a,b,ops,H)=>{const o=[...ops].sort((p,q)=>p.p-q.p),r=[];let c=a;for(const q of o){const l=q.p-q.w/2,e=q.p+q.w/2;if(l>c)r.push([c,l,0,H]);if(q.y0>0)r.push([l,e,0,q.y0]);r.push([l,e,q.y1,H]);c=e;}if(b>c)r.push([c,b,0,H]);return r;};
const act=(o,label,use,x={})=>{o.traverse(m=>{if(m.isMesh){m.userData.act={label,use,...x};}});return o;};
function kill(o){o.parent&&o.parent.remove(o);o.traverse(m=>{if(m.geometry&&!m.userData.keep)m.geometry.dispose();const t=m.material;if(t&&t!==matV&&t!==matGlow&&t!==matGlass&&!t.keep){t.map&&t.map.dispose();t.dispose();}});}
const LIGHTS=[];
let sun,hemi;
function initWorld(){ // things that stay the same for every house
  scene.background=new T.Color('#a9dcf7');scene.fog=new T.Fog('#c5e7f8',45,120);
  hemi=new T.HemisphereLight('#f4faff','#b7b49a',1.9);scene.add(hemi);sun=new T.DirectionalLight('#fff1d6',2.3);sun.position.set(-11,19,15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:60});sun.shadow.normalBias=.04;sun.target.position.set(0,0,-3);scene.add(sun,sun.target);
  for(let i=0;i<7;i++){const l=new T.PointLight('#ffdfae',0,8,1.1);scene.add(l);LIGHTS.push(l);}
  vScene.add(new T.HemisphereLight('#ffffff','#a7a7b7',2.4));const v=new T.DirectionalLight('#fff',1.6);v.position.set(-1,2,1);vScene.add(v);
  const g=new Geo(),r=rngOf(77);
  const hut=(x,z,w,d,c,rc,f)=>{g.box(x,0,z,w,2.9,d,c);for(const s of[-1,1])g.add(BASE.box,x,3.75,z+s*d*.25,w+.6,.16,d*.66,rc,s*.62,0,0);g.box(x,2.9,z,w-.05,.9,d*.55,c);g.box(x+w*.3,3.5,z,.6,1.9,.6,'#8d5a48');for(const k of[-.3,.3]){g.box(x+k*w,1,z+f*d/2,1.5,1.2,.08,W0);g.box(x+k*w,1.08,z+f*(d/2+.02),1.3,1.04,.08,'#7fb2d6');}g.box(x,0,z+f*d/2,1,2.1,.1,['#1f7a43','#14295e','#c7694a'][r()*3|0]);};
  [[-30,'#d9c39a','#7c3f35'],[-19,'#a9543f','#4a4f5c'],[19,'#dfe6ee','#22345f'],[30,'#9aa1a8','#39414f'],[41,'#cfae6c','#5a3d33'],[-41,'#7fa8cc','#4a4f5c']].forEach(([x,c,rc])=>hut(x,-4,9,7,c,rc,1));
  for(let i=0;i<8;i++)hut(-42+i*12,25,8.6,7,['#eadfc4','#a9543f','#dfe6ee','#9aa1a8'][i%4],['#4a4f5c','#8f4a35','#22345f'][i%3],-1);
  const tree=(x,z,s)=>{g.cyl(x,0,z,.16*s,2*s,'#7a5636',.7,7);g.sph(x,2.9*s,z,1.25*s,LEAF,1.1);g.sph(x+.7*s,2.4*s,z+.4*s,.8*s,'#3ba356');g.sph(x-.6*s,3.3*s,z-.2*s,.8*s,'#46b263');};
  for(let i=0;i<9;i++)tree(-46+i*11.5+r(-1,1),19.3,r(.8,1.1));for(let i=0;i<20;i++)tree(-50+i*5.2,-24-r(0,9),r(1.1,1.9));
  for(const x of[-24,-3.9,24]){g.cyl(x,0,15.6,.07,4.6,'#39424f');g.box(x,4.5,15.2,.16,.12,1,'#39424f');}
  const m=g.mesh();m.receiveShadow=false;scene.add(m);
  const cl=new Geo();for(let i=0;i<13;i++){const x=r(-90,90),y=r(26,40),z=r(-100,-30);for(let k=0;k<5;k++)cl.sph(x+k*3.4-7,y+r(-1,1),z+r(-2,2),r(2.4,4.4),'#ffffff',.6);}const cm=cl.mesh(new T.MeshBasicMaterial({vertexColors:true,fog:false}),0);scene.add(cm);cm.name='clouds';
  const flat=(k,x0,x1,z0,z1,y)=>{const t=texOf(PAT[k],1);const q=new Quads(2);q.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],x1-x0,z1-z0);const o=q.mesh(new T.MeshLambertMaterial({map:t}));o.castShadow=false;scene.add(o);return o;};
  grassMat=flat('grass',-90,90,-90,60,-.03).material;flat('tarmac',-90,90,GF+2,GF+8,-.015);flat('slab',-90,90,GF,GF+2,.0);flat('slab',-90,90,GF+8,GF+10,0);
  const ln=new Geo();for(let x=-60;x<60;x+=4)ln.box(x,-.02,GF+5,2,.012,.12,'#f1f4f8');scene.add(ln.mesh(matV,0));
}
const JUNK=['bag','box','tyre','paint','plank','tele','teddy','cone','pizza'];
function junkGeo(k){const g=new Geo();switch(k){
  case'bag':g.sph(0,.2,0,.25,'#20252f',.85);g.cyl(0,.38,0,.05,.12,'#20252f',1.7,7);break;case'box':g.box(0,0,0,.45,.34,.38,'#b98a55');g.box(0,.34,0,.07,.01,.38,'#e4cfa6');g.box(.3,.3,0,.2,.02,.36,'#a87a48');break;
  case'tyre':g.add(new T.TorusGeometry(.26,.1,8,18),0,.1,0,1,1,1,'#1d2129',1.57);break;case'paint':g.cyl(0,0,0,.13,.27,'#c9d0d9');g.cyl(0,.27,0,.135,.02,'#2458c9');g.box(.05,.1,.12,.12,.12,.03,'#2458c9');break;
  case'plank':g.box(0,0,0,1.1,.05,.16,'#a57a4b');g.box(.2,.05,0,.12,.04,.5,'#8d6539');break;case'tele':g.box(0,.03,0,.55,.42,.4,'#3a3f49');g.box(0,.09,.2,.42,.3,.02,'#7d96a6');g.rod(.1,.6,0,.01,.4,'#999',0,-.5);g.rod(-.1,.6,0,.01,.4,'#999',0,.5);break;
  case'teddy':g.sph(0,.17,0,.15,'#a9743c',1.1);g.sph(0,.4,.01,.12,'#a9743c');for(const s of[-1,1]){g.sph(s*.09,.5,0,.05,'#a9743c');g.sph(s*.15,.2,.05,.06,'#a9743c');g.sph(s*.09,.05,.1,.07,'#a9743c');g.sph(s*.045,.42,.115,.016,'#111');}g.sph(0,.38,.12,.035,'#e8cf9f');break;
  case'cone':g.box(0,0,0,.36,.04,.36,'#e2562b');g.cyl(0,.04,0,.14,.45,'#e2562b',.2);g.cyl(0,.2,0,.106,.1,'#fff',.82);break;default:g.box(0,0,0,.42,.06,.42,'#e9e2d3');g.cyl(0,.06,0,.14,.005,'#c8402c');}return g;}
const SM=[['old dresser',1.1,.55,1,'#8b6a48'],['mouldy sofa',1.7,.85,.8,'#7e8b5c'],['wonky wardrobe',.95,.6,1.9,'#74583e'],['packing crate',.9,.9,.85,'#b08a58']];
function smashGeo(i){const [,w,d,h,c]=SM[i],g=new Geo();if(i===1){g.box(0,.08,0,w,.34,d,c);g.box(0,.4,-d/2+.12,w,.42,.24,c);for(const s of[-1,1])g.box(s*(w/2-.1),.1,0,.2,.55,d,tint2(c,.85));for(let k=0;k<7;k++)g.sph(-.6+k*.2,.43,(k%3-.5)*.2,.07,'#4b5a34',.3);}
  else if(i===3){g.box(0,0,0,w-.08,h-.05,d-.08,tint2(c,.6));for(const y of[0,.3,.6])for(const s of[-1,1]){g.box(0,y,s*(d/2-.03),w,.2,.05,c);g.box(s*(w/2-.03),y,0,.05,.2,d,c);}g.box(0,h-.06,0,w,.06,d,c);}
  else{g.box(0,.08,0,w,h-.08,d,c);g.box(0,h,0,w+.06,.04,d+.05,tint2(c,.75));const n=i===0?3:1;for(let k=0;k<n;k++){const hh=(h-.2)/n;g.box(0,.14+k*hh,d/2,w-.1,hh-.05,.03,tint2(c,k%2?1.15:1.07),k===1?.05:0);g.sph(-.12,.14+k*hh+hh/2,d/2+.04,.025,'#d7b45a');g.sph(.12,.14+k*hh+hh/2,d/2+.04,.025,'#d7b45a');}for(const s of[-1,1])g.box(s*(w/2-.06),0,d/2-.06,.07,.09,.07,INK);}return g;}
const tint2=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
function fixture(g,k,bx){const S1='#dfe5ec';switch(k){
  case'sink':g.box(0,.1,0,1.2,.78,.6,bx);g.box(0,0,.02,1.2,.1,.5,INK);g.box(0,.88,0,1.24,.05,.64,'#5d6470');for(const s of[-.3,.3]){g.box(s,.16,.3,.54,.66,.03,tint2(bx,1.12));g.box(s*.35,.55,.33,.03,.16,.03,'#cfd6de');}g.box(0,.925,.03,.62,.012,.4,'#aeb8c4');g.box(0,.932,.03,.5,.008,.3,'#7f8b99');g.cyl(0,.93,-.2,.022,.26,'#e8edf2');g.box(0,1.17,-.11,.035,.03,.2,'#e8edf2');break;
  case'cooker':g.box(0,0,0,.62,.9,.6,S1);g.box(0,.14,.3,.52,.44,.03,'#20262f');g.box(0,.6,.33,.46,.03,.03,'#8a95a3');g.box(0,.9,0,.62,.02,.6,'#20262f');for(const a of[-.15,.15])for(const b of[-.14,.14])g.cyl(a,.92,b,.095,.012,'#4a5362');for(let i=0;i<4;i++)g.rod(-.2+i*.13,.75,.31,.028,.03,'#20262f',1.57,0);break;
  case'unit':g.box(0,.1,0,.9,.78,.6,bx);g.box(0,0,.02,.9,.1,.5,INK);g.box(0,.88,0,.94,.05,.64,'#5d6470');g.box(0,.16,.3,.82,.66,.03,tint2(bx,1.12));g.cyl(-.2,.93,-.05,.1,.2,'#c7694a');break;
  case'fridge':g.box(0,0,0,.68,1.85,.66,'#d5dde6');g.box(0,.04,.33,.66,1.1,.04,'#e8eef4');g.box(0,1.18,.33,.66,.64,.04,'#e8eef4');g.box(-.27,.7,.37,.03,.36,.03,'#8894a3');g.box(-.27,1.25,.37,.03,.3,.03,'#8894a3');break;
  case'bath':g.box(0,0,0,1.7,.56,.78,W0);g.box(0,.56,0,1.72,.03,.8,'#ffffff');g.box(0,.575,0,1.5,.02,.58,'#b9c6d3');g.cyl(-.7,.58,0,.025,.16,'#cdd5dd');g.box(-.62,.72,0,.18,.03,.04,'#cdd5dd');break;
  case'loo':g.cyl(0,0,.1,.13,.36,W0,1.3);g.cyl(0,.36,.13,.2,.05,'#fff');g.cyl(0,.41,.13,.18,.02,'#8fa0b4');g.box(0,.36,-.2,.42,.42,.18,W0);g.box(0,.78,-.2,.45,.04,.21,'#fff');g.cyl(0,.82,-.2,.03,.015,'#b5bfca');break;
  case'basin':g.cyl(0,0,0,.09,.72,W0);g.cyl(0,.7,.02,.16,.14,W0,1.6);g.cyl(0,.84,.02,.21,.01,'#b9c6d3');g.cyl(0,.84,-.17,.018,.12,'#cdd5dd');g.box(0,.95,-.11,.03,.02,.13,'#cdd5dd');}}
const FXS={sink:[1.24,.64,.93],cooker:[.62,.62,.92],unit:[.94,.64,.93],fridge:[.68,.7,1.85],bath:[1.72,.8,.6],loo:[.45,.62,.8],basin:[.5,.45,.88]};
const FRY=[0,Math.PI/2,Math.PI,-Math.PI/2],rot2=(w,d,r)=>r%2?[d,w]:[w,d];
const hitBox=(o,w,h,d,y=h/2)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),HITM);m.position.y=y;o.add(m);return m;};
const HITM=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});HITM.keep=1;

function buildHouse(L,st){
  if(G){kill(G.root);G=null;}
  st=st||{};const P=PLANS[L.plan],W=P.W,DD=P.D,r=rngOf(L.seed+3),sty=STYLES[L.style],PX=W/2+3.4,root=new T.Group();scene.add(root);
  const g=G={L,P,W,D:DD,PX,root,solids:[],hit:[],surfs:[],jobs:[],rooms:[],junk:[],smash:[],veg:[],furn:[],act:[],power:st.pw!==0,water:st.wt!==0,leaks:[],quiet:true,spent:st.sp||0,start:Math.round((L.val||L.price)*.97),before:st.bf||null};
  const add=(o,hit)=>{root.add(o);if(hit)o.traverse(m=>m.isMesh&&!m.userData.nohit&&g.hit.push(m));return o;};g.add=add;
  const solid=(x0,x1,z0,z1,h,on=true)=>{const s={x0,x1,z0,z1,h,on};g.solids.push(s);return s;};g.solid=solid;
  const job=(id,zone,kind,frac,x={})=>{const j={id,zone,kind,frac,done:false,w:KW[kind]||0,...x};g.jobs.push(j);return j;};g.job=job;
  const surf=(o,x,y,z,ry,flat)=>{const s=new Surf(o);s.mesh.position.set(x,y,z);if(flat)s.mesh.rotation.x=-Math.PI/2;else s.mesh.rotation.y=ry;s.flat=flat;s.ox=x-s.w/2;s.oz=z-s.h/2;add(s.mesh,1);g.surfs.push(s);return s;};
  const ops=P.op.map(o=>({ax:o[0],c:o[1],p:o[2],w:o[3],y0:o[4],y1:o[5],k:o[6]}));
  g.rooms=P.rooms.map((q,i)=>({i,n:q[0],t:q[1],x0:q[2],x1:q[3],z0:q[4],z1:q[5]}));
  const fx=P.fx.map(([k,x,z,f])=>{const [w,d]=rot2(FXS[k][0],FXS[k][1],f);return{k,x,z,f,h:FXS[k][2],x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2};});

  /* walls: join the edges of all rooms into straight runs */
  const lines={};for(const R of g.rooms){for(const z of[R.z0,R.z1])(lines['x'+z]=lines['x'+z]||[]).push([R.x0,R.x1]);for(const x of[R.x0,R.x1])(lines['z'+x]=lines['z'+x]||[]).push([R.z0,R.z1]);}
  const S0=new Geo(),gl=new Geo(),ext=new Quads(2);
  for(const k in lines){const ax=k[0],c=+k.slice(1),iv=lines[k].sort((a,b)=>a[0]-b[0]),run=[];for(const i of iv){const l=run[run.length-1];if(l&&i[0]<=l[1]+.01)l[1]=Math.max(l[1],i[1]);else run.push([...i]);}
    for(const [a,b] of run){const os=ops.filter(o=>o.ax===ax&&o.c===c&&o.p>a&&o.p<b);
      for(const [p0,p1,y0,y1] of pieces(a-WT,b+WT,os,WH)){const m=(p0+p1)/2,l=p1-p0;ax==='x'?S0.box(m,y0,c,l,y1-y0,WT*2,W0):S0.box(c,y0,m,WT*2,y1-y0,l,W0);
        const out=ax==='x'?(c===0?1:c===-DD?-1:0):(c===W/2?1:c===-W/2?-1:0),e=.012+WT;
        if(out&&ax==='x'){const z=c+out*e,A=out>0?p0:p1,B=out>0?p1:p0;ext.quad([A,y0,z],[B,y0,z],[B,y1,z],[A,y1,z],l,y1-y0,out>0?p0:-p1,y0);}
        if(out&&ax==='z'){const x=c+out*e,A=out>0?p1:p0,B=out>0?p0:p1;ext.quad([x,y0,A],[x,y0,B],[x,y1,B],[x,y1,A],l,y1-y0,out>0?-p1:p0,y0);}
        if(!(y0>0))ax==='x'?solid(p0,p1,c-WT,c+WT,y1>2?9:WH):solid(c-WT,c+WT,p0,p1,9);}
      for(const o of os){const d=WT*2+.07,ww=o.w,hh=o.y1-o.y0,B=(u,y,w,h,dd,col,G2=S0)=>ax==='x'?G2.box(o.p+u,y,c,w,h,dd,col):G2.box(c,y,o.p+u,dd,h,w,col),fc=o.k===Wn?'#ffffff':'#e8ecf1';
        for(const s of[-1,1])B(s*(ww/2-.02),o.y0,.07,hh,d,fc);B(0,o.y1-.05,ww+.03,.09,d,fc);
        if(o.k===Wn){B(0,o.y0-.05,ww+.16,.07,d+.12,fc);B(0,o.y0,.045,hh,.06,fc);B(0,o.y0+hh*.62,ww,.045,.06,fc);B(0,o.y0,ww,hh,.015,'#cfeaf7',gl);}}}}
  /* corners and trims outside, ceiling, roof */
  for(const s of[-1,1])for(const z of[0,-DD])S0.box(s*(W/2+.04),0,z+(z?-.04:.04),.16,WH,.16,sty.t==='board'?'#ffffff':sty.m);
  S0.box(0,WH,-DD/2,W+.2,.12,DD+.2,'#fbfcfd');
  const rh=Math.min(3.1,DD*.36),ov=.45,ry0=WH+.1,slope=Math.hypot(DD/2+ov,rh*(1+ov/(DD/2))),yb=ry0-rh*ov/(DD/2),RF=new Quads(2),XX=W/2+ov;
  for(const s of[1,-1]){const zE=-DD/2+s*(DD/2+ov);for(const o of[0,1]){const y=o*.12;if(o)s>0?RF.quad([-XX,yb+y,zE],[XX,yb+y,zE],[XX,ry0+rh+y,-DD/2],[-XX,ry0+rh+y,-DD/2],2*XX,slope):RF.quad([XX,yb+y,zE],[-XX,yb+y,zE],[-XX,ry0+rh+y,-DD/2],[XX,ry0+rh+y,-DD/2],2*XX,slope);}
    S0.box(0,yb-.05,zE,2*XX,.2,.07,'#ffffff');S0.rod(0,yb-.02,zE+s*.09,.07,2*XX,'#dfe5ec',0,1.57);S0.cyl(-W/2-.02,0,zE-s*(ov-.1),.045,yb,'#dfe5ec');}
  const roof=RF.mesh(new T.MeshLambertMaterial({map:roofTex(sty.r),side:T.DoubleSide}));add(roof);g.roof=roof;
  for(const s of[-1,1]){const x=s*(W/2+WT+.012),o=ext.p.length/3;ext.p.push(x,WH,0,x,WH,-DD,x,ry0+rh,-DD/2);for(let k=0;k<3;k++)ext.n.push(s,0,0);ext.u.push(0,WH/2,-DD/2,WH/2,-DD/4,(ry0+rh)/2);s>0?ext.i.push(o,o+1,o+2):ext.i.push(o,o+2,o+1);
    for(const t of[-1,1])S0.add(BASE.box,s*XX,(yb+ry0+rh)/2+.04,-DD/2+t*(DD/2+ov)/2,.08,.2,slope,'#ffffff',t*Math.atan2(rh+ry0-ry0+rh*ov/(DD/2),DD/2+ov),0,0);}
  S0.box(W*.28,ry0+rh*.4,-DD/2-.6,.75,rh*.6+1,.75,sty.t==='brick'?sty.w:'#9d6150');S0.box(W*.28,ry0+rh+1,-DD/2-.6,.87,.12,.87,'#d9dee5');for(const s of[-.18,.18])S0.cyl(W*.28+s,ry0+rh+1.12,-DD/2-.6,.1,.3,'#c7694a');
  const em=ext.mesh(new T.MeshLambertMaterial({map:wallTex(sty)}));em.castShadow=false;add(em);
  /* skirting boards */
  const cover=(R,s)=>{const F=sideX(R,s),q=[];for(const f of fx){if(f.x0<R.x0-.1||f.x1>R.x1+.1||f.z0<R.z0-.1||f.z1>R.z1+.1)continue;const gap=s===0?f.z0-R.z0:s===1?R.z1-f.z1:s===2?f.x0-R.x0:R.x1-f.x1;if(gap>.3)continue;const a=F.at(s<2?f.x0:f.z0),b=F.at(s<2?f.x1:f.z1);q.push([Math.min(a,b)-.06,WH-f.h-.02,Math.abs(a-b)+.12,f.h+.02]);}return q;};
  const wallPt=(ri,s,p)=>{const R=g.rooms[ri],F=sideX(R,s),l=F.at(p);return{x:F.o[0]+F.d[0]*l,z:F.o[1]+F.d[1]*l,ry:RY[s],l,n:NRM[s]};};g.wallPt=wallPt;
  const marks={};const mark=(ri,s,p,y,w,h)=>{const m=marks[ri+'-'+s]=marks[ri+'-'+s]||[],l=wallPt(ri,s,p).l;m.push([l-w/2,WH-y-h/2,w,h]);};
  /* wiring, water */
  const socks=P.sock.slice(0,Math.max(2,Math.round(P.sock.length*(.45+L.dmg*.55)))),leaks=[...P.leak.slice(0,1+Math.round(L.dmg*(P.leak.length-1)))],pipes=P.pipes.slice(0,1+Math.round(L.dmg*(P.pipes.length-1)));
  socks.forEach(q=>mark(q[0],q[1],q[2],q[3]||.45,.26,.18));leaks.forEach(q=>mark(q[0],q[1],q[2],.7,.5,1.4));pipes.forEach(q=>mark(q[0],q[1],q[2],1.25,.8,.64));mark(P.fuse[0],P.fuse[1],P.fuse[2],1.6,.5,.4);mark(P.stop[0],P.stop[1],P.stop[2],.4,.24,.8);
  const oldC=['#c9b36a','#b98f86','#8fa387','#b7a68c','#9aa0a8','#c08e5a','#a58aa0'];
  for(const R of g.rooms){const col=oldC[Math.floor(r(0,7))],pt=Math.floor(r(0,3));
    for(let s=0;s<4;s++){const F=sideX(R,s),ax=s<2?'x':'z',c=[R.z0,R.z1,R.x0,R.x1][s],os=ops.filter(o=>o.ax===ax&&o.c===c&&(s<2?o.p>R.x0&&o.p<R.x1:o.p>R.z0&&o.p<R.z1));
      const holes=os.map(o=>[F.at(o.p)-o.w/2,WH-o.y1,o.w,o.y1-o.y0]),skip=[...cover(R,s),...(marks[R.i+'-'+s]||[]),[0,WH-.12,F.len,.12]];
      const mx=F.o[0]+F.d[0]*F.len/2,mz=F.o[1]+F.d[1]*F.len/2,n=NRM[s],e=.006;
      const su=surf({id:'w'+R.i+s,kind:'paint',tool:'roller',w:F.len,h:WH,holes,skip,draw:oldWall(col,L.seed*9+R.i*4+s,pt)},mx+n[0]*e,WH/2,mz+n[1]*e,RY[s]);su.room=R;su.job=job('w'+R.i+s,R.n,'paint',()=>su.frac(),{s:su});
      let a=0;const gaps=os.filter(o=>o.y0<.1).map(o=>[F.at(o.p)-o.w/2-.03,F.at(o.p)+o.w/2+.03]).sort((p,q)=>p[0]-q[0]);for(const q of[...gaps,[F.len,0]]){if(q[0]>a){const m=(a+q[0])/2,l=q[0]-a;S0.box(F.o[0]+F.d[0]*m+n[0]*.02,0,F.o[1]+F.d[1]*m+n[1]*.02,s<2?l:.03,.1,s<2?.03:l,'#ffffff');}a=q[1];}
      S0.box(mx+n[0]*.03,WH-.06,mz+n[1]*.03,s<2?F.len:.06,.06,s<2?.06:F.len,'#ffffff');}
    /* floor and its dirt */
    const fw=R.x1-R.x0-WT*2,fd=R.z1-R.z0-WT*2,cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2,fs=fx.filter(f=>f.x>R.x0&&f.x<R.x1&&f.z>R.z0&&f.z<R.z1).map(f=>[f.x0-R.x0-WT,f.z0-R.z0-WT,f.x1-f.x0,f.z1-f.z0]);
    const kO=R.t==='kitchen'||R.t==='bath'?'old2':R.i%2?'old0':'old1',ff=surf({id:'f'+R.i,kind:'floor',tool:'floor',w:fw,h:fd,cs:.5,skip:fs,draw:(x,w,h)=>{const k=PPM/128;x.save();x.scale(k,k);for(let i=0;i<w/k;i+=256)for(let j=0;j<h/k;j+=256)x.drawImage(PAT[kO],i,j);x.restore();}},cx,.008,cz,0,1);
    ff.room=R;R.floor=ff;ff.job=job('f'+R.i,R.n,'floor',()=>ff.frac(),{s:ff,extra:1,w:0});
    const dm=surf({id:'d'+R.i,kind:'dirt',tool:'mop',w:fw,h:fd,skip:fs,draw:splats(['#4a3b24','#33291a','#5e5130','#3d4425'],L.seed*7+R.i,1.3)},cx,.014,cz,0,1);dm.room=R;R.dirt=dm;dm.job=job('d'+R.i,R.n,'mop',()=>dm.frac(),{s:dm});
    R.light=LIGHTS[R.i];}
  for(const o of ops)if(o.y0===0)o.ax==='x'?S0.box(o.p,0,o.c,o.w,.018,WT*2+.02,'#8b6a48'):S0.box(o.c,0,o.p,WT*2+.02,.018,o.w,'#8b6a48');
  /* windows: dirt on the inside of the glass */
  ops.filter(o=>o.k===Wn).forEach((o,i)=>{const R=g.rooms.find(q=>o.ax==='x'?(o.p>q.x0&&o.p<q.x1&&(q.z0===o.c||q.z1===o.c)):(o.p>q.z0&&o.p<q.z1&&(q.x0===o.c||q.x1===o.c))),s=o.ax==='x'?(R.z0===o.c?0:1):(R.x0===o.c?2:3),n=NRM[s],e=.022;
    const su=surf({id:'g'+i,kind:'dirt',tool:'mop',w:o.w-.08,h:o.y1-o.y0-.06,draw:grime(['#6b5f3f','#857a55','#4f5236'],.6,L.seed+i*3)},(o.ax==='x'?o.p:o.c)+n[0]*e,(o.y0+o.y1)/2,(o.ax==='x'?o.c:o.p)+n[1]*e,RY[s]);su.room=R;su.glass=1;su.job=job('g'+i,R.n,'glass',()=>su.frac(),{s:su});});
  /* outside: things to wash */
  const fr='Front garden',bk='Back garden',door=ops.find(o=>o.k==='front'),dx=PX-1.75,lay=(id,k,zone,x0,x1,z0,z1,gc,sd)=>{const q=new Quads(2);q.quad([x0,.02,z1],[x1,.02,z1],[x1,.02,z0],[x0,.02,z0],x1-x0,z1-z0);const b=q.mesh(new T.MeshLambertMaterial({map:texOf(PAT[k],1)}));b.castShadow=false;add(b,1);
    const s=surf({id,kind:'dirt',tool:'washer',w:x1-x0,h:z1-z0,cs:.12,draw:grime(gc,.8,L.seed+sd)},(x0+x1)/2,.03,(z0+z1)/2,0,1);s.job=job(id,zone,'wash',()=>s.frac(),{s,w:3+(x1-x0)*(z1-z0)*.05});return s;};
  const mossy=['#3f4330','#53563a','#2f3a26','#4c4532'];
  const pathW=1.5;lay('path','path',fr,door.p-pathW/2,door.p+pathW/2,WT+.03,GF,mossy,1);lay('drive','drive',fr,dx-1.35,dx+1.35,-2,GF,['#3b362f','#4c463b','#2b2c28'],2);const pw=Math.min(W,7);lay('patio','patio',bk,-W/2,-W/2+pw,-DD-3,-DD-WT-.03,mossy,3);
  const fh=ops.filter(o=>o.ax==='x'&&o.c===0).map(o=>[o.p+W/2-o.w/2-.05,WH-o.y1-.05,o.w+.1,o.y1-o.y0+.1]);
  const fc=surf({id:'front',kind:'dirt',tool:'washer',w:W,h:WH,cs:.12,holes:fh,draw:(x,w,h,s)=>{grime(['#4b5136','#5a5236','#39422c'],.55,L.seed+8)(x,w,h);}},0,WH/2,WT+.022,0);fc.job=job('front',fr,'wash',()=>fc.frac(),{s:fc,w:5});
  /* doors */
  const mkDoor=(o,paint)=>{const h=new T.Group(),w=o.w-.1,b=new Geo();b.box(w/2,.02,0,w,2.03,.05,paint?'#e8ecf1':'#6c7f95');if(!paint){b.box(w/2,1.1,0,w-.35,.75,.056,'#bfe0f2');}b.sph(w-.09,1,.055,.04,'#d7b45a');b.sph(w-.09,1,-.055,.04,'#d7b45a');h.position.set(o.p-o.w/2+.05,0,o.c);h.add(b.mesh());
    const dr={h,open:0,t:0,dir:o.c===0?1:-1,s:solid(o.p-o.w/2,o.p+o.w/2,o.c-WT,o.c+WT,9)};
    if(paint){const s=new Surf({id:'door',kind:'paint',tool:'roller',w:w-.02,h:2.01,draw:(x,W2,H2)=>{oldWall('#8a5d4a',L.seed,0)(x,W2,H2);}});s.mesh.position.set(w/2,1.035,.027);h.add(s.mesh);s.job=job('door',fr,'door',()=>s.frac(),{s});g.surfs.push(s);
      const pn=new Geo();for(const x of[.27,.73])for(const [y,hh] of[[.25,.6],[1.15,.62]]){pn.box(w*x,y,.03,.28,.02,.008,'#000000');pn.box(w*x,y+hh,.03,.28,.02,.008,'#000000');pn.box(w*x-.14,y,.03,.02,hh,.008,'#000000');pn.box(w*x+.14,y,.03,.02,hh,.008,'#000000');}pn.box(w/2,1,.03,.24,.05,.02,'#d7b45a');const pm=pn.mesh(new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.3}),0);pm.traverse(m=>m.userData.nohit=1);h.add(pm);}
    act(h,()=>dr.open?'Close the door':'Open the door',()=>{dr.open=dr.open?0:1;sfx.clunk();});add(h,1);g.doors.push(dr);};
  g.doors=[];ops.filter(o=>o.k==='front'||o.k==='back').forEach(o=>mkDoor(o,o.k==='front'));
  S0.box(door.p,2.35,.5,1.7,.08,1,'#ffffff');for(const s of[-1,1])S0.add(BASE.box,door.p+s*.72,2.15,.36,.05,.05,.75,'#ffffff',.6);
  const num=mkCanvas(128,64,x=>{x.fillStyle='#0b1f4d';x.beginPath();x.roundRect(0,0,128,64,12);x.fill();x.fillStyle='#fff';x.font='400 40px "Bowlby One",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(L.addr.split(' ')[0],64,35);}),nm=new T.Mesh(new T.PlaneGeometry(.36,.18),new T.MeshLambertMaterial({map:texOf(num),transparent:true}));nm.position.set(door.p+.8,1.7,WT+.04);nm.renderOrder=3;add(nm);
  /* kitchen and bathroom fittings */
  const FG=new Geo(),kc=['#e6ebf1','#9fb4c9','#dfd3ba'][Math.floor(r(0,3))];for(const f of fx){const q=new Geo();fixture(q,f.k,kc);const m=new T.Matrix4().makeRotationY(FRY[f.f]).setPosition(f.x,0,f.z),ge=q.geo().applyMatrix4(m),o=FG.p.length/3;FG.p.push(...ge.attributes.position.array);FG.n.push(...ge.attributes.normal.array);FG.c.push(...ge.attributes.color.array);for(const i of ge.index.array)FG.i.push(i+o);solid(f.x0,f.x1,f.z0,f.z1,f.h);}add(FG.mesh(),1);
  /* fences, hedges and lawns */
  const zB=-DD-GB;for(const s of[-1,1]){for(let z=GF-.2;z>zB;z-=1.6){S0.box(s*PX,0,z,.1,z>0?1:1.75,.1,'#7a5a3c');}S0.box(s*PX,.1,GF/2,.05,.8,GF-.3,'#a57f56');S0.box(s*PX,.1,zB/2,.05,1.5,-zB,'#a57f56');for(let z=GF-.6;z>zB;z-=.4)S0.box(s*PX,.12,z,.075,z>0?.82:1.52,.32,z%.8>.4?'#ad875e':'#9c764f');solid(s*PX-.08,s*PX+.08,zB,GF,1.8);}
  S0.box(0,.1,zB,2*PX,1.6,.05,'#a57f56');solid(-PX,PX,zB-.1,zB+.08,1.8);
  const hedge=(id,zone,x0,x1,z0,z1,h,faces)=>{const l=[];const st=.21;for(let x=x0+st/2;x<x1;x+=st)for(let z=z0+st/2;z<z1;z+=st)l.push([x,h,z,0,1,0]);
      for(let y=.2;y<h;y+=st){if(faces.includes('f'))for(let x=x0+st/2;x<x1;x+=st)l.push([x,y,z1,0,0,1]);if(faces.includes('b'))for(let x=x0+st/2;x<x1;x+=st)l.push([x,y,z0,0,0,-1]);if(faces.includes('l'))for(let z=z0+st/2;z<z1;z+=st)l.push([x0,y,z,-1,0,0]);if(faces.includes('r'))for(let z=z0+st/2;z<z1;z+=st)l.push([x1,y,z,1,0,0]);}
      const b=new Geo();b.box((x0+x1)/2,0,(z0+z1)/2,x1-x0,h,z1-z0,'#3f9a47');add(b.mesh(),1).userData.hedge=1;solid(x0-.05,x1+.05,z0-.05,z1+.05,h);
      const im=new T.InstancedMesh(LEAFG,LEAFM,l.length);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.userData.keep=1;const v={kind:'hedge',im,n:l.length,cut:new Uint8Array(l.length),left:l.length,x0,x1,z0,z1,h,t:l.map(q=>({p:q,len:r()<.75?r(.08,.24):r(.24,.5),s:r(.15,.23),a:r(0,6)}))};
      v.place=i=>{const {p,len,s,a}=v.t[i],k=v.cut[i],e=k?-.05:len,z=k?.135:s;_m.compose(_p.set(p[0]+p[3]*e,p[1]+p[4]*e,p[2]+p[5]*e),_q.setFromEuler(_e.set(a,a*2,0)),_s.set(z*(k?1:1),z,z));im.setMatrixAt(i,_m);im.setColorAt(i,_c.set(k?'#55b558':a>4?'#2f7d3a':a>2?'#27703a':'#3b8a3f'));};
      for(let i=0;i<v.n;i++)v.place(i);add(im);g.veg.push(v);v.id=id;v.job=job(id,zone,'hedge',()=>1-v.left/v.n,{v,w:1.6+l.length*.004});};
  hedge('h0',fr,-PX+.15,door.p-pathW/2-.25,GF-.85,GF-.2,.95,'fbr');hedge('h1',bk,-PX+.2,PX-.3,zB+.15,zB+.85,1.35,'f');if(L.plan>0)hedge('h2',fr,-PX+.15,-PX+.75,.4,GF-1,1.05,'rf');if(L.plan>1)hedge('h3',fr,door.p+pathW/2+.25,dx-1.65,GF-.85,GF-.2,.95,'fblr');
  const lawn=(id,zone,rects,den)=>{const l=[];for(const [x0,x1,z0,z1] of rects){const st=1/Math.sqrt(den);for(let x=x0+st/2;x<x1;x+=st)for(let z=z0+st/2;z<z1;z+=st)l.push([x+r(-.1,.1),z+r(-.1,.1)]);}
      const im=new T.InstancedMesh(GRASSG,GRASSM,l.length);im.receiveShadow=true;im.frustumCulled=false;im.userData.keep=1;const v={kind:'lawn',im,n:l.length,cut:new Uint8Array(l.length),left:l.length,t:l.map(q=>({x:q[0],z:q[1],h:r(.3,.62),a:r(0,6)}))};
      v.place=i=>{const q=v.t[i],k=v.cut[i];_m.compose(_p.set(q.x,0,q.z),_q.setFromEuler(_e.set(0,q.a,0)),_s.set(1,k?.075:q.h,1));im.setMatrixAt(i,_m);im.setColorAt(i,_c.set(k?'#8bd163':q.a>4.5?'#b0a84e':q.a>2?'#5f9e3e':'#74b04a'));};
      for(let i=0;i<v.n;i++)v.place(i);add(im);g.veg.push(v);v.id=id;v.job=job(id,zone,'lawn',()=>1-v.left/v.n,{v});};
  lawn('l0',fr,[[-PX+(L.plan>0?.85:.2),door.p-pathW/2-.08,.2,GF-.95],[door.p+pathW/2+.08,dx-1.45,.2,GF-(L.plan>1?.95:.15)]],16);
  lawn('l1',bk,[[-W/2+pw+.1,PX-.2,-DD-3,-DD-.2],[-PX+.2,PX-.2,zB+.95,-DD-3.1]].filter(q=>q[1]>q[0]),15);
  /* the skip, sale sign, letterbox */
  const kx=-Math.min(3.4,W*.36),kz=GF+3.1;g.skip={x:kx,z:kz,w:3.2,d:1.8,h:1.15};S0.box(kx,.1,kz,3,.08,1.6,'#c79a1c');for(const s of[-1,1]){S0.box(kx,.1,kz+s*.87,3.2,1.05,.07,'#f0b92a');S0.box(kx,1.1,kz+s*.9,3.3,.07,.14,'#c79a1c');S0.box(kx+s*1.57,.1,kz,.07,1.05,1.75,'#f0b92a');S0.box(kx+s*1.6,1.1,kz,.14,.07,1.85,'#c79a1c');for(const k of[-1,-.33,.33,1])S0.box(kx+k*1.2,.1,kz+s*.92,.08,1,.06,'#c79a1c');}
  for(const s of g.skip?[[kx-1.57,kx+1.57,kz-.92,kz-.82],[kx-1.57,kx+1.57,kz+.82,kz+.92],[kx-1.62,kx-1.52,kz-.9,kz+.9],[kx+1.52,kx+1.62,kz-.9,kz+.9]]:[])solid(...s,1.15).skip=1;
  const sg=new Geo(),sx=door.p+pathW/2+.75;sg.box(0,0,0,.1,2.1,.1,'#ffffff');sg.box(.45,1.25,0,.9,.7,.05,NAVY);const sm=new T.Group();sm.add(sg.mesh());const sf=texOf(mkCanvas(256,200,(x)=>{x.fillStyle='#0b1f4d';x.fillRect(0,0,256,200);x.fillStyle='#fff';x.textAlign='center';x.font='400 58px "Bowlby One",sans-serif';x.fillText('SELL',128,88);x.fillStyle='#5fdc86';x.fillText('ME',128,156);}));for(const s of[1,-1]){const m=new T.Mesh(new T.PlaneGeometry(.84,.64),new T.MeshLambertMaterial({map:sf}));m.position.set(.45,1.6,s*.03);if(s<0)m.rotation.y=Math.PI;sm.add(m);}sm.position.set(sx,0,GF-.7-(L.plan>1?.55:0));sm.rotation.y=.12;sm.scale.setScalar(.82);act(sm,()=>'Invite buyers round',()=>openTab('sell'));add(sm,1);
  add(S0.mesh(),1);const gm=gl.mesh(matGlass,0);add(gm);
  /* fuse box and stopcock */
  {const q=wallPt(...P.fuse),b=new Geo();b.box(0,-.17,.05,.46,.34,.1,'#e4e9ef');b.box(0,-.09,.105,.4,.16,.01,'#c1cad5');for(let i=0;i<6;i++)b.box(-.06+i*.045,-.05,.115,.03,.07,.02,INK);const f=new T.Group();f.add(b.mesh());g.sw=new T.Mesh(new T.BoxGeometry(.06,.1,.05),new T.MeshLambertMaterial({color:'#22a04a'}));g.sw.position.set(-.14,-.01,.125);f.add(g.sw);f.position.set(q.x,1.6,q.z);f.rotation.y=q.ry;hitBox(f,.55,.5,.22,0);act(f,()=>G.power?'Fuse box: switch the power off':'Fuse box: switch the power on',()=>setPower(!G.power));add(f,1);g.fuseP=[q.x,1.6,q.z];g.fuseR=g.rooms[P.fuse[0]].n;}
  {const q=wallPt(...P.stop),b=new Geo();b.cyl(0,-.4,.06,.022,.8,'#c57a45');b.rod(0,0,.1,.03,.1,'#c9a24a',1.57,0);const f=new T.Group();f.add(b.mesh());g.tap=new Geo().add(new T.TorusGeometry(.075,.018,8,16),0,0,0,1,1,1,'#d5303e').box(0,-.075,0,.02,.15,.02,'#d5303e').box(0,-.01,0,.15,.02,.02,'#d5303e').mesh();g.tap.position.z=.16;f.add(g.tap);f.position.set(q.x,.42,q.z);f.rotation.y=q.ry;hitBox(f,.34,.5,.3,0);act(f,()=>G.water?'Stopcock: shut the water off':'Stopcock: turn the water on',()=>setWater(!G.water));add(f,1);g.stopP=[q.x,.42,q.z];g.stopR=g.rooms[P.stop[0]].n;}
  socks.forEach((q,i)=>mkSocket(q,i));leaks.forEach((q,i)=>mkLeak(q,i));pipes.forEach((q,i)=>mkPipes(q,i,r));
  g.rooms.forEach((R,i)=>mkBulb(R,i===0||r()<.45+L.dmg*.4));
  /* smashable furniture and rubbish */
  const free=(R,rad,out)=>{for(let k=0;k<60;k++){const x=r(R[0]+rad,R[1]-rad),z=r(R[2]+rad,R[3]-rad);if(g.solids.some(s=>x>s.x0-rad&&x<s.x1+rad&&z>s.z0-rad&&z<s.z1+rad))continue;if(ops.some(o=>o.y0===0&&Math.hypot(x-(o.ax==='x'?o.p:o.c),z-(o.ax==='x'?o.c:o.p))<rad+.75))continue;if([...g.junk,...g.smash].some(j=>Math.hypot(j.x-x,j.z-z)<rad+.35))continue;return[x,z];}return null;};
  const nS=[1,2,3,4][L.plan],roomBox=R=>[R.x0+WT,R.x1-WT,R.z0+WT,R.z1-WT],dry=g.rooms.filter(R=>R.t==='living'||R.t==='bed'||R.t==='study');
  for(let i=0;i<nS;i++){const R=dry[i%dry.length],t=(i+L.seed)%4,[,w,d,h]=SM[t],p=free(roomBox(R),Math.max(w,d)/2+.12);if(!p)continue;const m=smashGeo(t).mesh(),j={i,t,x:p[0],z:p[1],hp:3-Math.min(1,upl('hammer')),m,s:solid(p[0]-w/2,p[0]+w/2,p[1]-d/2,p[1]+d/2,h)};m.position.set(j.x,0,j.z);m.userData.smash=j;add(m,1);g.smash.push(j);j.job=job('s'+i,R.n,'smash',()=>j.done?1:0,{o:m});}
  const jk=(x,y,z,zone,k,hid)=>{const i=g.junk.length,m=junkGeo(k).mesh(),j={i,x,y,z,k,m,vx:0,vy:0,vz:0,st:hid?'hid':'rest',zone};m.position.set(x,y,z);m.rotation.y=r(0,6);m.visible=!hid;m.userData.junk=j;add(m,1);g.junk.push(j);j.job=job('j'+i,zone,'junk',()=>j.st==='gone'?1:0,{o:m});return j;};
  g.rooms.forEach((R,i)=>{const n=R.t==='hall'||R.t==='bath'?1:1+Math.round(L.dmg*1.4+.2);for(let k=0;k<n;k++){const p=free(roomBox(R),.3);if(p)jk(p[0],0,p[1],R.n,JUNK[Math.floor(r(0,JUNK.length))]);}});
  for(let k=0;k<3+L.plan;k++){const f=k%2===0,p=free(f?[-PX+1,PX-1,1.2,GF-1.2]:[-PX+1,PX-1,zB+1.2,-DD-1],.35);if(p)jk(p[0],.02,p[1],f?fr:bk,JUNK[Math.floor(r(0,JUNK.length))]);}
  g.smash.forEach(j=>{j.bits=[0,1].map(k=>jk(j.x+(k-.5)*.4,.3,j.z,j.job.zone,'plank',1));});
  /* radio and cat */
  {const R=g.rooms.find(q=>q.t==='kitchen'),s=fx.find(f=>f.k==='cooker'),b=new Geo();b.box(0,0,0,.3,.17,.1,'#1f7a43');b.rod(-.08,.085,.052,.05,.01,INK,1.57,0);b.box(.07,.09,.052,.1,.04,.01,'#eaf6ff');b.rod(.1,.26,-.03,.005,.2,'#cdd5dd',0,-.4);const m=new T.Group();m.add(b.mesh());m.position.set(s.x+.05,.93,s.z-.15);hitBox(m,.36,.3,.2,.1);act(m,()=>radioOn?'Turn the radio off':'Turn the radio on',()=>{radioOn=!radioOn;sfx.click();});add(m,1);}
  {const b=new Geo(),c=['#d98a3d','#22252c','#e9edf2'][L.seed%3];b.sph(0,.17,0,.1,c,1,1,1.9);b.sph(0,.29,.2,.085,c);for(const s of[-1,1]){b.add(cylBase(4),s*.045,.38,.2,.03,.07,.03,c,0,0,0,.1);b.cyl(s*.05,0,.1,.022,.13,c);b.cyl(s*.05,0,-.12,.022,.13,c);b.sph(s*.032,.3,.275,.012,'#5fdc86');}b.rod(0,.27,-.24,.02,.26,c,-.5,0);const m=new T.Group();m.add(b.mesh());hitBox(m,.35,.45,.6);m.position.set(PX-1,0,-DD/2);act(m,()=>'Stroke the cat',()=>{sfx.meow();burst({x:m.position.x,y:.45,z:m.position.z},10,['#ff6f8a','#ff9db0'],.7,.045,1,-.6);g.cat.wait=3;say(pick(['The cat approves.','Purring detected.','The cat has decided it lives here.']));});add(m,1);g.cat={m,wait:2,tx:PX-1,tz:-DD/2};}
  for(const R of g.rooms){R.light.position.set((R.x0+R.x1)/2,2.05,(R.z0+R.z1)/2);R.light.distance=Math.max(R.x1-R.x0,R.z1-R.z0)*1.5+1.5;}
  for(let i=g.rooms.length;i<7;i++)LIGHTS[i].intensity=0;
  /* values */
  const tw=g.jobs.reduce((a,j)=>a+(j.extra?0:j.w),0);for(const j of g.jobs)j.v=j.extra?Math.round(j.s.w*j.s.h*105):Math.max(20,Math.round((L.val||L.price)*.78*j.w/tw/10)*10);
  /* put back anything already done */
  if(st.su)for(const s of g.surfs){const q=st.su[s.id];if(q){s.unpack(q[0],q[1]);s.dirty=1;if(q[1])s.job.done=true;}}
  if(st.vg)for(const v of g.veg){if(st.vg[v.id]){let i=0;for(const q of st.vg[v.id].split(',')){const [c,n]=q.split('x').map(Number);for(let k=0;k<n&&i<v.n;k++,i++)if(c)v.cut[i]=1,v.left--,v.place(i);}if(v.left<=0)v.job.done=true;v.im.instanceMatrix.needsUpdate=true;}}
  if(st.jd)for(const id of st.jd){const j=g.jobs.find(q=>q.id===id);if(!j||j.done)continue;if(j.kind==='junk'){binned(g.junk[+id.slice(1)]);}else if(j.kind==='smash'){const q=g.smash.find(z=>'s'+z.i===id);q.done=true;q.m.visible=false;q.s.on=false;q.bits.forEach(b=>{if(b.st==='hid'){b.st='rest';b.m.visible=true;b.y=0;b.m.position.y=0;}});}else j.fix&&j.fix();j.done=true;}
  if(st.fu)for(const [k,x,z,q] of st.fu)if(FURN[k])placeFurn(k,x,z,q);
  setPower(g.power,1);setWater(g.water,1);root.updateMatrixWorld(true);party(st.tr||[]);g.quiet=false;sun.shadow.needsUpdate=true;if(renderer)renderer.shadowMap.needsUpdate=true;
  return g;}
const LEAFG=new T.IcosahedronGeometry(1,0),LEAFM=new T.MeshLambertMaterial({flatShading:true});LEAFM.keep=1;
const GRASSM=new T.MeshLambertMaterial({side:T.DoubleSide});GRASSM.keep=1;
const GRASSG=(()=>{const p=[],n=[];for(let k=0;k<5;k++){const a=k*1.3,r=.09,x=Math.cos(a)*r,z=Math.sin(a)*r,w=.035,lx=Math.cos(a)*.1,lz=Math.sin(a)*.1;p.push(x-Math.sin(a)*w,0,z+Math.cos(a)*w,x+Math.sin(a)*w,0,z-Math.cos(a)*w,x+lx,1,z+lz);for(let q=0;q<3;q++)n.push(0,1,0);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g;})();
const rle=a=>{let s=[],p=-1,n=0;for(const c of a){if(c===p)n++;else{if(p>=0)s.push(p+'x'+n);p=c;n=1;}}s.push(p+'x'+n);return s.join(',');};
function houseState(){const su={},vg={};for(const s of G.surfs)if(s.dirty)su[s.id]=[s.pack(),s.done?1:0];for(const v of G.veg)if(v.left<v.n)vg[v.id]=rle(v.cut);
  return{su,vg,jd:G.jobs.filter(j=>j.done&&!j.s&&!j.v2).map(j=>j.id),fu:G.furn.map(f=>[f.k,+f.x.toFixed(2),+f.z.toFixed(2),f.r]),pw:G.power?1:0,wt:G.water?1:0,sp:Math.round(G.spent),bf:G.before,tr:G.got||[]};}

/* ---------- Money and progress ---------- */
function furnValue(){const seen={};let v=0;for(const f of G.furn){const R=roomAt(f.x,f.z),t=R?R.t:'out',ok=FURN[f.k][5].includes(t),k=(R?R.i:'o')+f.k;seen[k]=(seen[k]||0)+1;f.ok=ok;v+=FURN[f.k][1]*(ok?1.7:.5)*(seen[k]>1?.45:1);}return v;}
const worth=()=>G.start+G.jobs.reduce((a,j)=>a+(j.done?j.v:j.extra?0:j.v*j.frac()*.5),0)+furnValue()+(G.bonus||0);
const progress=()=>{let a=0,b=0;for(const j of G.jobs)if(!j.extra){b+=j.w;a+=j.w*(j.done?1:j.frac());}return b?a/b:1;};
function binned(j){j.st='gone';j.m.visible=true;const k=j.i,s=G.skip;j.m.position.set(s.x-1.15+(k*.77)%2.3,.2+(k%5)*.12+k*.012,s.z-.5+(k*.43)%1);j.m.rotation.set(k,k*2,k*.7);j.m.traverse(m=>m.userData.junk=null);j.m.userData.junk=null;}
const roomAt=(x,z)=>G.rooms.find(R=>x>R.x0&&x<R.x1&&z>R.z0&&z<R.z1);
const zoneAt=(x,z)=>{const R=roomAt(x,z);return R?R.n:z<-G.D?'Back garden':'Front garden';};
const zoneDone=z=>G.jobs.every(j=>j.zone!==z||j.extra||j.done);
function pay(v){S.cash-=v;G.spent+=v;}
function jobDone(j,p){if(j.done)return;j.done=true;if(G.quiet)return;sfx.ding();onJob(j);say(`${who?who+': ':''}${KL[j.kind].replace(/^(\w+) the /,'$1 the ')}: done. +${money(j.v)} value`,'good');if(p&&!calm)burst(p,26,CONF,2.2,.05,1.1,5);
  if(!j.extra&&zoneDone(j.zone)){const b=Math.round((G.L.val||G.L.price)*.012/10)*10;G.bonus=(G.bonus||0)+b;setTimeout(()=>{big(j.zone+' finished!');sfx.fanfare();if(!calm)burst({x:P.x-Math.sin(P.yaw)*2,y:1.6,z:P.z-Math.cos(P.yaw)*2},70,CONF,3.6,.06,1.8,5);},450);}
  if(G.jobs.every(q=>q.done||q.extra))setTimeout(()=>{big('House finished!');say('Every job is done. Furnish it or invite buyers from the tablet.','good');},2400);ui.dirty=1;save();}
function setPower(on,q){G.power=on;G.sw.position.y=on?.02:-.05;G.sw.material.color.set(on?'#22a04a':'#c8283a');for(const R of G.rooms)R.light.intensity=on&&R.bulbOk?5.5:0;for(const R of G.rooms)if(R.glow)R.glow.material.color.set(on&&R.bulbOk?'#fff2c9':'#8d8a80');if(!q){sfx.clunk();say(on?'Power on.':'Power off. Safe to work on the wiring.');}}
function setWater(on,q){G.water=on;G.tap.rotation.z=on?0:1.2;if(!q){sfx.water();say(on?'Water on.':'Water off. Safe to work on the pipes.');}}
