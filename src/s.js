/* ---------- Sound: everything is synthesised, by modelling how each material rings, grinds or sprays ---------- */
let AC,master,noiseB,buses={},bank={},verb,outside=1,openness=0;const loops={};
const SR=()=>AC.sampleRate;
function mkBuf(d,fn,peak=.9){const n=SR()*d|0,b=AC.createBuffer(1,n,SR()),a=b.getChannelData(0);fn(a,n,SR());let m=1e-6;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(a[i]));const k=peak/m;for(let i=0;i<n;i++)a[i]*=k;const f=Math.min(200,n/8|0);for(let i=0;i<f;i++)a[n-1-i]*=i/f;return b;}
/* ringing modes: [frequency, seconds to fade, loudness] */
const modes=(a,l,t0=0,sr=SR())=>{const s=t0*sr|0;for(const [f,d,v] of l){const w=6.2832*f/sr,k=Math.exp(-1/(d*sr*.22)),ph=Math.random()*.6;let e=v;for(let i=s;i<a.length&&e>1e-4;i++){a[i]+=Math.sin(w*(i-s)+ph)*e;e*=k;}}};
/* filtered noise burst: kind lp, bp or hp */
const nz=(a,{t=0,f=1200,q=.8,d=.08,v=1,at=.001,to=f,k='bp'},sr=SR())=>{const s=t*sr|0,n=Math.min(a.length-s,d*5*sr|0),dk=Math.exp(-1/(d*sr*.3));let lo=0,ba=0,e=v;for(let i=0;i<n;i++){const fr=f+(to-f)*Math.min(1,i/(d*sr)),g=2*Math.sin(3.1416*Math.min(.23,fr/sr/1)),hi=(Math.random()*2-1)-lo-ba/q;ba+=g*hi;lo+=g*ba;const o=k==='lp'?lo:k==='hp'?hi:ba;a[s+i]+=o*e*Math.min(1,i/(at*sr));e*=dk;}};
const thud=(a,{t=0,f=95,to=45,d=.12,v=1},sr=SR())=>{const s=t*sr|0;let p=0,e=v;const dk=Math.exp(-1/(d*sr*.28));for(let i=s;i<a.length&&e>1e-4;i++){const x=Math.min(1,(i-s)/(d*sr));p+=6.2832*lerp(f,to,x)/sr;a[i]+=Math.sin(p)*e;e*=dk;}};
const J=(v,p=.12)=>v*rnd(1-p,1+p),seam=(a,n,x)=>{for(let i=0;i<x;i++){const t=i/x;a[i]=a[i]*Math.sqrt(t)+a[n-x+i]*Math.sqrt(1-t);}};
const loopBuf=(d,fn,peak=.8)=>{const x=SR()*.12|0,n=SR()*d|0,t=new Float32Array(n+x);fn(t,n+x,SR());const h=t.slice(n);const b=AC.createBuffer(1,n,SR()),o=b.getChannelData(0);let m=1e-6;for(let i=0;i<n;i++){o[i]=i<x?t[i]*Math.sqrt(i/x)+h[i]*Math.sqrt(1-i/x):t[i];m=Math.max(m,Math.abs(o[i]));}for(let i=0;i<n;i++)o[i]*=peak/m;return b;};
const colour=(a,n,v,p)=>{let l=0;for(let i=0;i<n;i++){l=l*p+(Math.random()*2-1)*(1-p);a[i]+=l*v*(1+p*6);}};
const wood=(f,v=1)=>[[J(f),.09,v],[J(f*2.32),.05,v*.55],[J(f*3.9),.032,v*.35],[J(f*5.6),.02,v*.2]],glassy=(f,v=1)=>[[J(f,.03),.16,v],[J(f*2.41,.02),.11,v*.6],[J(f*4.2,.02),.07,v*.4],[J(f*6.1,.02),.04,v*.25]],metal=(f,d,v=1)=>[[f,d,v],[f*1.51,d*.8,v*.7],[f*2.31,d*.6,v*.55],[f*2.94,d*.5,v*.4],[f*4.17,d*.35,v*.3],[f*5.8,d*.2,v*.2]];
/* one-shots, each made in a few slightly different versions */
const FOLEY={
  step_wood:[4,.3,a=>{thud(a,{f:J(120),to:60,d:.07,v:.9});modes(a,wood(J(190),.35));nz(a,{f:1500,d:.02,v:.25});nz(a,{t:.07,f:900,d:.03,v:.14});}],
  step_tile:[4,.25,a=>{thud(a,{f:J(150),to:80,d:.04,v:.6});nz(a,{f:J(3200),q:2,d:.018,v:.6});modes(a,glassy(J(1150),.12));nz(a,{t:.075,f:3800,d:.02,v:.2});}],
  step_stone:[4,.28,a=>{thud(a,{f:J(110),to:60,d:.05,v:.7});nz(a,{f:J(2100),d:.04,v:.45});for(let i=0;i<9;i++)nz(a,{t:rnd(.01,.12),f:rnd(2500,6000),q:3,d:.006,v:rnd(.1,.3)});}],
  step_carpet:[4,.25,a=>{thud(a,{f:J(85),to:48,d:.07,v:.8});nz(a,{f:J(480),q:.6,d:.06,v:.4,k:'lp'});}],
  step_grass:[5,.36,a=>{thud(a,{f:J(75),to:45,d:.05,v:.35});for(let i=0;i<34;i++)nz(a,{t:rnd(0,.2),f:rnd(2200,7500),q:2.5,d:rnd(.004,.018),v:rnd(.08,.3)});nz(a,{f:1800,d:.09,v:.3,at:.02});}],
  step_snow:[4,.4,a=>{for(let i=0;i<60;i++)nz(a,{t:rnd(0,.22),f:rnd(900,3200),q:4,d:rnd(.004,.012),v:rnd(.15,.45)});thud(a,{f:80,to:50,d:.06,v:.4});}],
  hit_wood:[4,.8,a=>{thud(a,{f:140,to:55,d:.12,v:1});modes(a,wood(J(230),.9));for(let i=0;i<26;i++)nz(a,{t:rnd(0,.16),f:rnd(1200,5200),q:3,d:rnd(.006,.03),v:rnd(.15,.6)});modes(a,wood(J(420),.3),.05);}],
  hit_sofa:[3,.6,a=>{thud(a,{f:90,to:38,d:.2,v:1});nz(a,{f:420,k:'lp',d:.16,v:.6});for(let i=0;i<4;i++)modes(a,[[rnd(500,900),.25,.08],[rnd(1200,1900),.2,.05]],rnd(.03,.1));}],
  hit_wall:[3,.4,a=>{thud(a,{f:120,to:60,d:.1,v:1});nz(a,{f:900,d:.05,v:.4});for(let i=0;i<8;i++)nz(a,{t:rnd(.05,.3),f:rnd(1500,4000),q:3,d:.006,v:.14});}],
  hit_stone:[3,.5,a=>{thud(a,{f:180,to:90,d:.05,v:.8});nz(a,{f:3200,d:.03,v:.8});modes(a,[[1830,.12,.3],[2710,.09,.22],[4390,.05,.15]]);}],
  hit_grass:[3,.4,a=>{thud(a,{f:85,to:40,d:.14,v:1});nz(a,{f:700,k:'lp',d:.08,v:.5});}],
  crash:[3,1.5,a=>{thud(a,{f:120,to:40,d:.25,v:1});for(let i=0;i<60;i++){const t=Math.pow(Math.random(),1.6)*.9;nz(a,{t,f:rnd(700,5200),q:2.4,d:rnd(.008,.05),v:rnd(.2,.7)*(1-t)});if(i%4===0)modes(a,wood(rnd(180,620),.4*(1-t)),t);}}],
  whoosh:[3,.4,a=>{nz(a,{f:300,to:1500,q:1.4,d:.28,at:.12,v:1});}],
  skip:[4,1.5,a=>{thud(a,{f:95,to:52,d:.28,v:.9});modes(a,metal(J(143,.04),1.3,.45));nz(a,{f:1900,d:.05,v:.4});modes(a,metal(J(377,.04),.7,.18),.03);}],
  bag:[3,.4,a=>{for(let i=0;i<44;i++)nz(a,{t:rnd(0,.24),f:rnd(2600,8000),q:2,d:rnd(.003,.02),v:rnd(.1,.45)});thud(a,{f:80,to:50,d:.08,v:.35});}],
  box:[3,.35,a=>{thud(a,{f:J(130),to:85,d:.08,v:.8});modes(a,[[J(210),.07,.5],[J(340),.05,.3]]);nz(a,{f:1300,d:.03,v:.25});}],
  tyre:[3,.4,a=>{thud(a,{f:J(105),to:75,d:.16,v:1});modes(a,[[J(180),.12,.4],[J(262),.08,.2]]);}],
  tin:[3,.6,a=>{modes(a,metal(J(540,.05),.4,.6));nz(a,{f:2600,d:.02,v:.5});modes(a,metal(J(890,.05),.2,.2),.06);}],
  plank:[4,.5,a=>{modes(a,wood(J(310),1));nz(a,{f:2000,d:.012,v:.4});modes(a,wood(J(350),.55),rnd(.06,.11));}],
  tele:[3,.7,a=>{thud(a,{f:130,to:70,d:.1,v:.8});for(let i=0;i<14;i++)modes(a,glassy(rnd(1500,4200),.12),rnd(0,.25));nz(a,{f:1500,d:.05,v:.4});}],
  soft:[3,.3,a=>{thud(a,{f:80,to:50,d:.08,v:.7});nz(a,{f:500,k:'lp',d:.06,v:.5});}],
  tile_wood:[4,.3,a=>{modes(a,wood(J(520),.9));thud(a,{f:150,to:80,d:.04,v:.6});nz(a,{f:3000,d:.008,v:.6});nz(a,{t:.045,f:4200,q:3,d:.006,v:.5});}],
  tile_tile:[4,.4,a=>{modes(a,glassy(J(1700),.7));nz(a,{f:4200,d:.012,v:.6});thud(a,{f:170,to:90,d:.03,v:.4});}],
  tile_slate:[4,.4,a=>{modes(a,[[J(960),.08,.7],[J(1730),.06,.5],[J(2900),.04,.3]]);nz(a,{f:2700,d:.03,v:.6});thud(a,{f:140,to:70,d:.05,v:.6});}],
  tile_carpet:[3,.35,a=>{thud(a,{f:90,to:50,d:.07,v:.8});nz(a,{f:900,d:.1,v:.4,at:.02});}],
  door:[3,1,a=>{const sr=SR();let p=0;for(let i=0;i<sr*.5;i++){const t=i/sr,f=lerp(230,390,t*2)+Math.sin(t*37)*26;p+=f/sr;const s=(p%1)<.12?1:-.13;a[i]+=s*.16*Math.sin(t*6.28)*(.5+.5*Math.sin(t*73));}thud(a,{t:.5,f:130,to:60,d:.1,v:.9});modes(a,wood(180,.4),.5);nz(a,{t:.5,f:2600,d:.02,v:.4});nz(a,{t:.56,f:3400,q:4,d:.012,v:.4});}],
  breaker:[3,.25,a=>{nz(a,{f:2600,q:2,d:.008,v:1});modes(a,wood(700,.5));nz(a,{t:.03,f:1700,q:3,d:.014,v:.8});thud(a,{t:.03,f:220,to:130,d:.03,v:.6});}],
  valve:[2,1.1,a=>{const sr=SR();for(const t0 of[0,.36]){let p=0;for(let i=0;i<sr*.26;i++){const t=i/sr;p+=(880+Math.sin(t*50)*60+t*500)/sr;a[(t0*sr|0)+i]+=Math.sin(p*6.28+2*Math.sin(p*6.28*2.01))*.16*Math.sin(t/.26*3.14);}}nz(a,{t:.3,f:700,to:300,d:.7,at:.05,v:.35});thud(a,{t:.86,f:140,to:80,d:.08,v:.7});modes(a,metal(410,.16,.3),.86);}],
  ratchet:[4,.09,a=>{nz(a,{f:J(3400),q:4,d:.006,v:1});modes(a,metal(J(1650),.03,.4));}],
  spanner:[4,.35,a=>{modes(a,metal(J(980,.05),.2,.6));nz(a,{f:3500,q:2,d:.01,v:.8});}],
  pipe:[4,.45,a=>{modes(a,metal(J(620,.06),.3,.7));nz(a,{f:1500,d:.05,v:.4,at:.02});nz(a,{t:.07,f:3800,q:4,d:.01,v:.5});}],
  screwout:[3,.2,a=>{modes(a,metal(J(2700),.1,.6));nz(a,{f:5000,d:.01,v:.6});}],
  bulbturn:[4,.14,a=>{const sr=SR();for(let i=0;i<sr*.1;i++){const t=i/sr;a[i]+=((i%(sr/J(300,.02)|0))<9?1:0)*.5*Math.sin(t/.1*3.14);}nz(a,{f:4200,q:5,d:.05,v:.35});}],
  glass:[3,1,a=>{for(let i=0;i<26;i++){const t=Math.pow(Math.random(),2)*.5;modes(a,glassy(rnd(2200,6800),.3*(1-t)),t);}nz(a,{f:6000,d:.06,v:.8,k:'hp'});}],
  splice:[3,.16,a=>{nz(a,{f:2400,q:3,d:.01,v:.8});nz(a,{t:.04,f:3700,q:4,d:.008,v:.7});thud(a,{f:250,to:140,d:.02,v:.4});}],
  zap:[3,.8,a=>{const sr=SR();for(let k=0;k<9;k++){const t0=Math.pow(Math.random(),1.4)*.5,l=rnd(.015,.07);for(let i=0;i<l*sr;i++){const j=(t0*sr|0)+i;if(j<a.length)a[j]+=(Math.sin(i/sr*628)>0?1:-1)*(Math.random()*2-1)*(1-i/(l*sr));}}for(let i=0;i<sr*.6;i++){const t=i/sr;a[i]+=(Math.sign(Math.sin(t*314.2))*.18+Math.sin(t*1257)*.1)*Math.exp(-t*5);}nz(a,{f:7000,k:'hp',d:.1,v:.7});}],
  dip:[3,.6,a=>{for(let i=0;i<6;i++){const t=rnd(0,.3),f=rnd(260,600);const sr=SR();let p=0;for(let k=0;k<sr*.07;k++){p+=(f+k/sr*3500)/sr;const j=(t*sr|0)+k;if(j<a.length)a[j]+=Math.sin(p*6.28)*.3*Math.exp(-k/sr*45);}}nz(a,{f:900,d:.25,at:.05,v:.5});}],
  splash:[3,1.1,a=>{nz(a,{f:1600,to:500,d:.7,v:.8,at:.01});for(let i=0;i<22;i++){const t=rnd(0,.6),f=rnd(400,1500),sr=SR();let p=0;for(let k=0;k<sr*.04;k++){p+=(f+k/sr*9000)/sr;const j=(t*sr|0)+k;if(j<a.length)a[j]+=Math.sin(p*6.28)*.25*Math.exp(-k/sr*70);}}}],
  snip:[6,.16,a=>{nz(a,{f:J(4600),q:2,d:.008,v:.9});nz(a,{t:.018,f:J(3000),q:2,d:.02,v:.7});for(let i=0;i<7;i++)nz(a,{t:rnd(.02,.1),f:rnd(3000,8000),q:3,d:.006,v:.3});}],
  trigger:[2,.3,a=>{nz(a,{f:2300,q:3,d:.008,v:1});thud(a,{f:180,to:90,d:.05,v:.6});nz(a,{t:.03,f:4500,k:'hp',d:.14,v:.4});}],
  ball:[3,.3,a=>{thud(a,{f:190,to:85,d:.09,v:1});nz(a,{f:1500,d:.014,v:.6});modes(a,[[J(330),.05,.3]]);}],
  post:[2,1.3,a=>{modes(a,metal(J(480,.02),1.1,.8));nz(a,{f:3000,d:.01,v:.5});}],
  rub:[4,.5,a=>{nz(a,{f:J(850),q:.8,at:.1,d:.3,v:1});for(let i=0;i<14;i++)nz(a,{t:rnd(0,.35),f:rnd(500,2200),q:3,d:.008,v:.25});}],
  spray:[4,.55,a=>{nz(a,{f:J(3200),q:.6,at:.06,d:.45,v:1});nz(a,{f:900,at:.05,d:.3,v:.4});}],
  knock:[2,.3,a=>{thud(a,{f:160,to:80,d:.08,v:1});modes(a,wood(260,.5));}],
  drip:[5,.3,a=>{const sr=SR(),f=rnd(650,1500);let p=0;for(let i=0;i<sr*.09;i++){p+=(f+i/sr*rnd(5000,5200))/sr;a[i]+=Math.sin(p*6.28)*Math.exp(-i/sr*42);}}],
  put:[3,.45,a=>{thud(a,{f:110,to:52,d:.14,v:1});modes(a,wood(J(170),.4));nz(a,{f:700,d:.05,v:.3});}],
  purr:[2,2.2,a=>{const sr=SR();let l=0,ph=0;for(let i=0;i<a.length;i++){const t=i/sr,ex=(t%1.1)>.6;ph+=(ex?23.5:26.5)/sr;const q=ph%1,p=Math.exp(-q*7)*(ex?.75:1);l+=((Math.random()*2-1)*.55+Math.sin(ph*6.2832*4)*.6+Math.sin(ph*6.2832*7)*.3-l)*.11;a[i]+=l*p*2.2*Math.min(1,t*6,(a.length/sr-t)*3);}}],
  meow:[2,.75,a=>{const sr=SR();let p=0,l=0,b=0,l2=0,b2=0;for(let i=0;i<sr*.65;i++){const t=i/sr/.65,f=lerp(430,760,Math.sin(t*3.14))*(1+.015*Math.sin(t*60));p+=f/sr;const s=((p%1)*2-1)*Math.sin(Math.min(1,t*1.05)*3.14),f1=lerp(500,1150,Math.sin(t*3)),f2=lerp(2300,1500,t);const g=2*Math.sin(3.14*f1/sr),h=s-l-b/6;b+=g*h;l+=g*b;const g2=2*Math.sin(3.14*f2/sr),h2=s-l2-b2/7;b2+=g2*h2;l2+=g2*b2;a[i]=b+b2*.6;}}],
  bird0:[4,.9,a=>birdy(a,[[0,3400,4600,.07],[.12,4700,3600,.08],[.24,3500,4900,.07],[.36,4900,3700,.1]])],bird1:[3,1.1,a=>birdy(a,[[0,2600,2500,.2],[.27,2050,1980,.32]])],bird2:[4,.8,a=>{const l=[];for(let i=0;i<9;i++)l.push([i*.055,rnd(4200,5200),rnd(3800,4600),.035]);birdy(a,l);}],
  owl:[2,1.9,a=>birdy(a,[[0,400,385,.3],[.65,395,400,.12],[.85,410,370,.7]])],dog:[3,.7,a=>{for(const t of[0,.32]){const sr=SR();let p=0;for(let i=0;i<sr*.13;i++){const x=i/sr/.13;p+=lerp(480,260,x)/sr;a[(t*sr|0)+i]+=(((p%1)*2-1)*.6+(Math.random()-.5)*.5)*Math.sin(x*3.14);}}}]};
function birdy(a,l){const sr=SR();for(const [t,f,to,d] of l){let p=0;for(let i=0;i<d*sr;i++){const x=i/(d*sr);p+=lerp(f,to,x)*(1+.012*Math.sin(x*70))/sr;const j=(t*sr|0)+i;if(j<a.length)a[j]+=Math.sin(p*6.2832)*Math.sin(x*3.1416);}}}
function clip(k){const b=bank[k]=bank[k]||[],[n,d,f]=FOLEY[k];if(b.length<n&&(b.length===0||Math.random()<.6)){const q=mkBuf(d,f);b.push(q);return q;}return b[Math.random()*b.length|0];}
/* where a sound comes from: near or far, left or right, and whether a wall is in the way */
function hear(x,z){if(x===undefined||!G||!playing)return{v:1,pan:0,same:1};const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz),s=(dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw))/(d||1),a=!!roomAt(x,z),b=!!roomAt(P.x,P.z);return{v:1/(1+Math.max(0,d-1.2)*.42)**1.25,pan:clamp(s*Math.min(1,d/2.5),-1,1)*.7,same:a===b?1:0,wall:a&&b&&roomAt(x,z)!==roomAt(P.x,P.z)};}
function foley(k,o={}){if(!AC||AC.state==='closed')return;const r=hear(o.x,o.z),v=(o.v??.5)*r.v;if(v<.006)return;const s=AC.createBufferSource(),g=AC.createGain(),p=AC.createStereoPanner();s.buffer=clip(k);s.playbackRate.value=(o.r||1)*rnd(.95,1.05);g.gain.value=v;p.pan.value=r.pan;s.connect(g);let q=g;if(r.wall){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1300;g.connect(f);q=f;}q.connect(p);p.connect(r.same?buses.near:buses.far);s.start(AC.currentTime+(o.at||0));}
function audio(){if(AC){AC.state==='suspended'&&AC.resume();return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  master=AC.createGain();master.gain.value=S.set.vol;const cp=AC.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.release.value=.2;master.connect(cp).connect(AC.destination);buses.meter=cp;
  const G2=(v,to)=>{const g=AC.createGain();g.gain.value=v;to&&g.connect(to);return g;},LP=(f,to)=>{const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.Q.value=.4;b.connect(to);return b;};
  verb=AC.createConvolver();const n=SR()*.55|0,ir=AC.createBuffer(2,n,SR());for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l=l*.55+(Math.random()*2-1)*.45;d[i]=l*Math.pow(1-t,4.5);}for(const t of[.007,.013,.021,.031])d[(t*(c?1.13:1))*SR()|0]+=.5;}verb.buffer=ir;buses.wet=G2(0,verb);verb.connect(master);
  buses.near=G2(1,master);buses.near.connect(buses.wet);buses.farF=LP(480,G2(.62,master));buses.far=G2(1,buses.farF);   // through a wall
  buses.airG=G2(1,master);buses.airF=LP(18000,buses.airG);buses.air=G2(1,buses.airF);buses.roof=G2(0,master);
  noiseB=AC.createBuffer(1,SR()*2,SR());{const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  /* layered loops */
  const layer=(b,v,to,f)=>{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;g.gain.value=0;let q=s;if(f){const k=AC.createBiquadFilter();k.type=f[0];k.frequency.value=f[1];k.Q.value=f[2]||.7;s.connect(k);q=k;g.f=k;}q.connect(g).connect(to);s.start(0,Math.random()*b.duration);g.src=s;g.v=v;return g;};
  const nb=noiseB,L=(k,o,to)=>{loops[k]={on:0,l:o,bus:to};};
  const droplets=loopBuf(1.7,(a,n,sr)=>{for(let i=0;i<900;i++)nz(a,{t:rnd(0,1.75),f:rnd(1800,8500),q:3,d:rnd(.002,.009),v:rnd(.1,.8)});}),crackle=loopBuf(1.5,a=>{for(let i=0;i<520;i++)nz(a,{t:rnd(0,1.55),f:rnd(700,3600),q:3.5,d:rnd(.002,.007),v:rnd(.1,.9)});}),
    pump=loopBuf(1,(a,n,sr)=>{for(let i=0;i<n;i++){const t=i/sr,k=(t*46)%1;a[i]=Math.sin(t*628.3)*.35+Math.sin(t*1256.6)*.22+Math.sin(t*1885)*.12+Math.exp(-k*9)*(Math.random()-.5)*1.1+Math.sin(t*289)*.3;}}),
    hedge=loopBuf(1,(a,n,sr)=>{let p=0,l=0;for(let i=0;i<n;i++){const t=i/sr;p+=118/sr;const saw=((p%1)*2-1),b=(t*58)%1;l=l*.72+saw*.28;a[i]=l*.7+Math.sin(t*2*3.1416*472)*.12+(b<.18?(Math.random()-.5)*1.5*(1-b/.18):0)+(((b+.5)%1)<.12?(Math.random()-.5)*.8:0);}}),
    four=loopBuf(1,(a,n,sr)=>{let b1=0,l1=0,b2=0,l2=0;for(let i=0;i<n;i++){const t=i/sr,c=t*25,k=c%1,s=k<.06?(1-k/.06)*(.9+.2*((c|0)%3)/2)+(Math.random()-.5)*.5*(1-k/.06):(Math.random()-.5)*.03,g1=2*Math.sin(3.14*112/sr),h1=s-l1-b1/5;b1+=g1*h1;l1+=g1*b1;const g2=2*Math.sin(3.14*390/sr),h2=s-l2-b2/3;b2+=g2*h2;l2+=g2*b2;a[i]=l1*2.4+b2*1.3+s*.12;}}),
    blade=loopBuf(1,(a,n,sr)=>{for(let i=0;i<n;i++){const t=i/sr;a[i]=(Math.random()-.5)*(.35+.65*Math.pow(.5+.5*Math.sin(t*6.2832*50),3));}}),
    tacky=loopBuf(1.6,a=>{for(let i=0;i<760;i++)nz(a,{t:rnd(0,1.65),f:rnd(500,2600),q:2.2,d:rnd(.002,.012),v:rnd(.1,.7)});}),
    swish=loopBuf(1.4,(a,n,sr)=>{let l=0;for(let i=0;i<n;i++){l=l*.8+(Math.random()-.5)*.4;a[i]=l+(Math.random()-.5)*.1;}for(let i=0;i<110;i++)nz(a,{t:rnd(0,1.4),f:rnd(400,1500),q:3,d:.01,v:.25});}),
    squeak=loopBuf(1.3,(a,n,sr)=>{let p=0;for(let i=0;i<n;i++){const t=i/sr,f=1050+260*Math.sin(t*9.7)+140*Math.sin(t*23.3);p+=f/sr;a[i]=(Math.sin(p*6.28)+.4*Math.sin(p*12.57)+.2*Math.sin(p*18.8))*Math.pow(.5+.5*Math.sin(t*6.28*2.3),2);}}),
    wind=loopBuf(6,(a,n,sr)=>{let b=0,l=0;for(let i=0;i<n;i++){const t=i/sr,f=330+190*Math.sin(t*1.05)+90*Math.sin(t*2.6),g=2*Math.sin(3.14*f/sr),h=(Math.random()*2-1)-l-b/1.3;b+=g*h;l+=g*b;a[i]=b*(.55+.45*Math.sin(t*1.05+.6));}}),
    road=loopBuf(5,(a,n)=>{let l=0,m=0;for(let i=0;i<n;i++){l=l*.985+(Math.random()-.5)*.015;m=m*.985+l*.015;a[i]=m;}}),
    rain=loopBuf(3,(a,n)=>{for(let i=0;i<n;i++)a[i]=(Math.random()-.5)*.35;for(let i=0;i<1900;i++)nz(a,{t:rnd(0,3),f:rnd(2000,9000),q:2,d:rnd(.001,.006),v:rnd(.1,.8)});}),
    roof=loopBuf(3,a=>{for(let i=0;i<1300;i++)nz(a,{t:rnd(0,3),f:rnd(240,1500),q:2.4,d:rnd(.003,.016),v:rnd(.1,.9)});}),
    crick=loopBuf(2.4,(a,n,sr)=>{for(let c=0;c<4;c++)for(let k=0;k<3;k++){const t=c*.6+k*.055;for(let i=0;i<sr*.035;i++){const j=(t*sr|0)+i;if(j<n)a[j]+=Math.sin(i/sr*6.28*4350)*Math.sin(i/(sr*.035)*3.14);}}}),
    gush=loopBuf(2,(a,n,sr)=>{let b=0,l=0;for(let i=0;i<n;i++){const g=2*Math.sin(3.14*900/sr),h=(Math.random()*2-1)-l-b;b+=g*h;l+=g*b;a[i]=b;}for(let i=0;i<120;i++){const t=rnd(0,2),f=rnd(300,900);let p=0;for(let k=0;k<sr*.05;k++){p+=(f+k/sr*4000)/sr;const j=(t*sr|0)+k;if(j<n)a[j]+=Math.sin(p*6.28)*.6*Math.exp(-k/sr*60);}}});
  const N=buses.near;
  L('washer',{pump:layer(pump,.12,N,['lowpass',900]),jet:layer(nb,.2,N,['highpass',3200,.6]),hit:layer(nb,.3,N,['bandpass',2400,.7]),drop:layer(droplets,.26,N,['lowpass',9000])});
  L('mop',{swish:layer(swish,.34,N,['bandpass',900,.6]),drop:layer(droplets,.05,N),squeak:layer(squeak,.0,N)});L('roller',{tack:layer(tacky,.4,N,['lowpass',3400]),nap:layer(nb,.05,N,['bandpass',520,1.2]),axle:layer(squeak,.006,N,['highpass',1800])});
  L('trimmer',{motor:layer(hedge,.3,N,['lowpass',5200]),leaf:layer(crackle,0,N,['highpass',1500])});L('mower',{engine:layer(four,.42,N,['lowpass',2600]),blade:layer(blade,.13,N,['bandpass',1500,.6]),grass:layer(crackle,0,N,['bandpass',2600,.6])});
  L('leak',{hiss:layer(nb,.05,N,['bandpass',4200,.9]),drop:layer(droplets,.12,N)});L('burst',{gush:layer(gush,.5,buses.air)});
  L('rain',{open:layer(rain,.3,buses.air),roof:layer(roof,.34,buses.roof)});L('air',{wind:layer(wind,.12,buses.air),road:layer(road,.16,buses.air),crick:layer(crick,0,buses.air)});buses.radio=G2(.0,master);buses.radioF=LP(9000,buses.radio);
  L('sw',{hit:layer(nb,.2,buses.far,['bandpass',2400,.7])});}
const glide=(p,v,t=.06)=>p.setTargetAtTime(v,AC.currentTime,t);
function loop(k,on,o={}){const l=loops[k];if(!l||!AC)return;const m=o.v??1;for(const q in l.l){const g=l.l[q];let v=on?g.v*m:0;if(on&&o[q]!==undefined)v=o[q]*m;glide(g.gain,v,o.t||.05);if(o.rate)glide(g.src.playbackRate,o.rate,.12);}l.on=on;}
const HITS={stone:[3000,.7,.32,1],brick:[2200,.7,.34,.95],wood:[1100,.9,.4,.7],leaf:[4200,.5,.2,.8],glass:[5200,1.4,.26,1.1],grass:[1500,.5,.14,.35],wall:[1500,.8,.3,.7],metal:[3600,2.5,.4,1.2],air:[3000,.5,0,0]};
/* which surface is this? */
function matAt(x,z){const R=roomAt(x,z);if(R){const f=R.floor,i=clamp((x-f.ox)/f.cs|0,0,f.nx-1),j=clamp((z-f.oz)/f.cs|0,0,f.ny-1),c=f.cells[j*f.nx+i];return c?['wood','wood','tile','tile','stone','carpet'][c-1]:R.t==='kitchen'||R.t==='bath'?'tile':'carpet';}
  if(z>GF)return'stone';for(const s of G.surfs)if(s.flat&&!s.room&&x>s.ox&&x<s.ox+s.w&&z>s.oz&&z<s.oz+s.h)return'stone';return G.wk==='snow'?'snow':'grass';}
const hitMat=h=>{if(!h)return'air';if(h.u.hedge)return'leaf';if(h.s){if(h.s.glass)return'glass';if(h.s.id==='drive')return'brick';if(h.s.id==='front')return STYLES[G.L.style].t==='board'?'wood':'brick';if(h.s.flat&&!h.s.room)return'stone';if(h.s.id==='door')return'wood';}if(h.u.smash)return'wood';if(h.pt.y<.06&&!roomAt(h.pt.x,h.pt.z))return matAt(h.pt.x,h.pt.z)==='stone'?'stone':'grass';if(G.skip&&Math.abs(h.pt.x-G.skip.x)<1.8&&Math.abs(h.pt.z-G.skip.z)<1.1)return'metal';return roomAt(P.x,P.z)?'wall':'wood';};
let speedS=0,cutS=0,wasOn=null;
function toolSound(on,h,dt){ // called every frame with the tool in use
  if(!AC)return;const k=on;if(k!==wasOn){if(k==='washer')foley('trigger',{v:.4});if(wasOn==='washer')foley('trigger',{v:.22,r:.8});wasOn=k;}
  cutS=Math.max(0,cutS-dt*3);const mv=k==='roller'||k==='mop'?strokeV:0;strokeV*=Math.exp(-dt*7);speedS=lerp(speedS,clamp(mv/2.2,0,1),1-Math.exp(-dt*12));
  if(k==='washer'){const m=HITS[hitMat(h)]||HITS.air,near2=h?clamp(1.25-h.d/9,.35,1):.0,l=loops.washer.l;glide(l.hit.f.frequency,m[0]*rnd(.94,1.06));glide(l.hit.f.Q,m[1]);loop('washer',1,{hit:m[2]*near2,drop:.26*m[3]*near2});}else loop('washer',0);
  if(k==='roller')loop('roller',1,{v:.25+speedS*.95,rate:.75+speedS*.6});else loop('roller',0);
  if(k==='mop'){const gl=h&&h.s&&h.s.glass,m=h?matAt(h.pt.x,h.pt.z):'tile';glide(loops.mop.l.swish.f.frequency,gl?1800:m==='carpet'?520:m==='wood'?850:1150);loop('mop',1,{v:.3+speedS*.9,squeak:gl?.085*speedS:m==='tile'?.02*speedS:0,rate:.8+speedS*.45});}else loop('mop',0);
  if(k==='trimmer')loop('trimmer',1,{leaf:.5*cutS,rate:1.04-.13*cutS});else loop('trimmer',0);
  const rd=riding();if(k==='mower'||rd){const s=rd?clamp(Math.abs(P.sp)/8,0,1):.45;loop('mower',1,{grass:.42*cutS,blade:.09+.09*s,engine:rd?.5:.4,rate:(rd?.62+.75*s:1.02)-.1*cutS});}else loop('mower',0);}
let strokeV=0,amb=3,gust=0;
function airStep(dt){ // the world outside, heard directly or through walls and open doors
  if(!AC||!G)return;const R=playing&&roomAt(P.x,P.z);let o=0;for(const d of G.doors)if(d.t>.2){const q=Math.hypot(P.x-(d.s.x0+d.s.x1)/2,P.z-(d.s.z0+d.s.z1)/2);o=Math.max(o,d.t*clamp(1-q/6,0,1));}openness=lerp(openness,o,1-Math.exp(-dt*5));outside=lerp(outside,R?0:1,1-Math.exp(-dt*7));const m=modal||!playing?.35:1,x=outside,op=openness*(1-x);
  glide(buses.airF.frequency,x>.5?18000:360+2600*op*op,.08);glide(buses.airG.gain,(x>.5?1:.42+.45*op)*m,.1);glide(buses.farF.frequency,460+2800*op*op);glide(buses.wet.gain,.34*(1-x),.1);glide(buses.roof.gain,(1-x)*m,.1);
  const k=G.wk;loop('rain',k==='rain',{t:.3});gust=lerp(gust,.5+.5*Math.sin(clock*.23)*Math.sin(clock*.071+2),.02);loop('air',1,{wind:(k==='snow'?.2:k==='rain'?.17:.1)*(.4+.9*gust),road:k==='snow'?.08:.16,crick:k==='dusk'?.035:0,t:.4});
  if(bet&&bet.burst&&G.burst){const r=hear(G.burst.x,G.burst.z);loop('burst',1,{v:Math.max(.15,r.v)});}else loop('burst',0);
  const r=G.radioAt?hear(...G.radioAt):{v:0,same:1};glide(buses.radio.gain,radioOn?Math.min(1,r.v*1.5)*(r.same?1:.55):0);glide(buses.radioF.frequency,r.same?(r.wall?1500:6500):420);
  if(playing&&!modal&&(amb-=dt)<=0){amb=rnd(1.4,6);const a=rnd(0,6.28),d=rnd(4,16),q=k==='dusk'?(Math.random()<.25?'owl':Math.random()<.4?'bird1':null):k==='rain'?null:Math.random()<.07?'dog':pick(['bird0','bird0','bird1','bird2','bird2']);if(q){const s=AC.createBufferSource(),g=AC.createGain(),p=AC.createStereoPanner();s.buffer=clip(q);s.playbackRate.value=rnd(.9,1.12);g.gain.value=(q==='dog'?.12:k==='snow'?.05:.1)*rnd(.4,1);p.pan.value=Math.sin(a)*.8;s.connect(g).connect(p).connect(buses.air);s.start();}}}
/* small interface notes stay musical */
function tone(f,t=.12,type='sine',v=.2,to=f,at=0,out){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(out||master);o.start(n);o.stop(n+t+.02);}
const JS={bag:'bag',box:'box',tyre:'tyre',paint:'tin',plank:'plank',tele:'tele',teddy:'soft',cone:'soft',pizza:'box'};
const sfx={ding(){[660,880,1320].forEach((f,i)=>tone(f,.4,'sine',.12,f,i*.07));},fanfare(){[523,659,784,1047,1319].forEach((f,i)=>{tone(f,.5,'triangle',.13,f,i*.09);tone(f*2,.4,'sine',.04,f*2,i*.09);});},click(){tone(900,.04,'triangle',.07,700);},
  clunk(){foley('breaker',{v:.5});},thud(o){foley('knock',{v:.4,...o});},smash(o){foley('hit_wood',{v:.8,...o});},crash(o){foley('crash',{v:.9,...o});},zap(o){foley('zap',{v:.8,...o});},no(){tone(200,.18,'triangle',.14,130);},snip(o){foley('snip',{v:.3,...o});},cash(){[2100,2650,3300].forEach((f,i)=>tone(f,.28,'sine',.06,f,.05+i*.035));foley('trigger',{v:.18});},throw(){foley('whoosh',{v:.3});},turn(p,k='ratchet',o){foley(k,{v:.35,r:.85+p*.4,...o});},water(o){foley('splash',{v:.5,...o});},tile(f=0){foley(['tile_wood','tile_wood','tile_tile','tile_tile','tile_slate','tile_carpet'][f],{v:.55});},meow(){foley('meow',{v:.35});},
  step(m,run,o){foley('step_'+m,{v:(run?.42:.27)*(m==='carpet'?.8:1),...o});},junk(j,v=.5){foley(JS[j.k]||'box',{v,x:j.x,z:j.z});}};
let radioOn=false,rNext=0,rStep=0; // the radio plays a soft generated tune
function radio(){if(!AC||!radioOn)return;if(rNext<AC.currentTime)rNext=AC.currentTime+.05;const CH=[[220,261.6,329.6,392],[174.6,220,261.6,329.6],[261.6,329.6,392,493.9],[196,246.9,293.7,370]],B=buses.radioF;
  while(rNext<AC.currentTime+.3){const c=CH[(rStep/8|0)%4],at=rNext-AC.currentTime;if(rStep%8===0){tone(c[0]/2,.9,'triangle',.2,c[0]/2,at,B);c.forEach(f=>tone(f,1.4,'sine',.05,f,at,B));}if(rStep%8===5)tone(c[1]/2,.35,'triangle',.13,c[1]/2,at,B);if(Math.random()<.6)tone(c[rnd(0,4)|0]*2,.32,'triangle',.07,c[0]*2,at,B);if(rStep%4===2){const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=noiseB;f.type='highpass';f.frequency.value=6000;g.gain.setValueAtTime(.05,rNext);g.gain.exponentialRampToValueAtTime(.001,rNext+.05);s.connect(f).connect(g).connect(B);s.start(rNext,Math.random());s.stop(rNext+.06);}rStep++;rNext+=.24;}}
