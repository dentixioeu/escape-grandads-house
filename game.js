{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp;
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.xr.enabled=true;document.body.prepend(R.domElement);const cv=R.domElement;
const S=new T.Scene();S.background=new T.Color(0x141c40);S.fog=new T.Fog(0x141c40,30,110);S.add(W);
const rig=new T.Group(),cam=new T.PerspectiveCamera(70,1,.04,160);cam.rotation.order='YXZ';rig.add(cam);S.add(rig);
const hemi=new T.HemisphereLight(0xb4c0ff,0x59463c,.62);S.add(hemi);const moon=new T.DirectionalLight(0x9fb2ff,.22);moon.position.set(-3,8,5);S.add(moon);
const PL=(c,x,y,z,d)=>{const l=new T.PointLight(c,0,d,1.3);l.position.set(x,y,z);l.want=0;S.add(l);return l};
const Lt={kitchen:PL(0xffdca8,3.8,2.2,1.7,6.5),lounge:PL(0xffcf94,4.2,2.2,7,7.5),bath:PL(0xe8f6ff,1.1,2.2,4.8,3),garden:PL(0xffd98a,3.2,1.9,-1.9,7),tv:PL(0x8fc0ff,6.3,1.1,7.35,5),front:PL(0xffe2b8,2.6,2.5,14.2,9)};

const LU={kitchen:{want:0,c:0xff9a6a,p:[2.3,F+1.6,1.4],d:5.5},lounge:{want:0,c:0xffd9a0,p:[3.7,F+2.1,7.2],d:8},bath:{want:0,c:0xffe6bf,p:[6.6,F+2.1,3.4],d:5.5},garden:{want:0,c:0xfff0cc,p:[4.9,F+1.8,1.1],d:5}};
for(const k in LU){const l=Lt[k],u=LU[k];l.dn={c:l.color.getHex(),p:l.position.toArray(),d:l.distance}}let lampsUp=false;
const roomLight=(up)=>{lampsUp=up;for(const k in LU){const l=Lt[k],q=up?LU[k]:l.dn;l.color.setHex(q.c);l.position.fromArray(q.p);l.distance=q.d;l.intensity=0}};

/* ---------- people ---------- */
const gran=person(true),gd=person();S.add(gran,gd);
const shT=tex(64,64,(g,w)=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
for(const p of[gran,gd]){const s=add(p,new T.PlaneGeometry(1,.9),new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false}),0,.03,0);s.rotation.x=-1.57}
const face=(p,a,k=1)=>{let d=((a-p.rotation.y+9.4248)%6.2832)-3.1416;p.rotation.y+=d*k;return Math.abs(d)};

/* text drawn on a card: used for speech bubbles, and for messages inside the headset */
function card(w,h,sprite){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d'),t=new T.CanvasTexture(c),mt={map:t,transparent:true,depthTest:false,fog:false},o=sprite?new T.Sprite(new T.SpriteMaterial(mt)):new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial(mt));if(sprite)o.scale.set(w,h,1);o.renderOrder=20;o.visible=false;
 o.write=(lines,bg='#fff3d9',ink='#1d1230',px=46,left)=>{if(typeof lines==='string')lines=[lines];g.clearRect(0,0,512,c.height);g.font=`900 ${px}px Nunito,Arial,sans-serif`;const out=[];for(const L of lines){let cur='';for(const word of L.split(' ')){if(g.measureText(cur+word).width>440&&cur){out.push(cur);cur=''}cur+=word+' '}out.push(cur)}const bh=Math.min(c.height,out.length*px*1.2+40),y=(c.height-bh)/2;g.fillStyle=bg;g.beginPath();const r=34;g.moveTo(r,y);g.arcTo(512,y,512,y+bh,r);g.arcTo(512,y+bh,0,y+bh,r);g.arcTo(0,y+bh,0,y,r);g.arcTo(0,y,512,y,r);g.fill();g.fillStyle=ink;g.textAlign=left?'left':'center';out.forEach((s,i)=>g.fillText(s.trim(),left?30:256,y+20+px*(.92+i*1.2)));t.needsUpdate=true};return o}
const bub=[gran,gd].map(p=>{const b=card(1.05,.55,true);S.add(b);b.p=p;b.t=0;return b});
let ac;const pan=(p)=>{const v=cam.worldToLocal(V(p.x,1,p.z));return clamp(v.x/3,-1,1)};
function snd(f,d=.12,type='square',v=.05,to,px=0){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);let q=g;if(ac.createStereoPanner){q=ac.createStereoPanner();q.pan.value=px;g.connect(q)}o.connect(g);q.connect(ac.destination);o.start();o.stop(n+d)}catch(e){}}
let mum=[];const tune=(a,ty='triangle',v=.09,g=.11)=>a.forEach((f,i)=>mum.push([i*g,()=>snd(f,.2,ty,v)]));
/* ---------- voices and TV sound, placed in the room so you can hear where they come from ---------- */
let vraw=null,vbuf=null;fetch('voices.mp3?v=4').then(r=>r.ok?r.arrayBuffer():null).then(b=>{vraw=b;if(ac)dec()}).catch(()=>{});
const dec=()=>{if(vraw&&ac){const b=vraw;vraw=null;ac.decodeAudioData(b,q=>vbuf=q,()=>{})}};
function spot(ref,roll){const f=ac.createBiquadFilter(),n=ac.createPanner();f.type='lowpass';f.frequency.value=18000;n.panningModel='HRTF';n.distanceModel='inverse';n.refDistance=ref;n.rolloffFactor=roll;f.connect(n);n.connect(ac.destination);return{f,n}}
const setP=(o,a,x,y,z)=>{if(o[a+'X']){o[a+'X'].value=x;o[a+'Y'].value=y;o[a+'Z'].value=z}else if(a==='position')o.setPosition(x,y,z)};
let earT=0;const snds={};
/* sound can only start from a tap, so this runs on Play and on Enter VR */
function unlock(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();dec();if(!snds.gd){snds.gd=spot(2.2,.8);snds.gran=spot(1.6,1);snds.tv=spot(1.5,1.15);snds.tvg=ac.createGain();snds.tvg.gain.value=.8;snds.tvg.connect(snds.tv.f)}hookClip();if(clip){clip.muted=false;clip.play().catch(()=>{})}}catch(e){}}
function ears(dt){if(!ac||!snds.gd)return;const l=ac.listener,f=cam.getWorldDirection(V());setP(l,'position',head.x,head.y,head.z);if(l.forwardX){l.forwardX.value=f.x;l.forwardY.value=f.y;l.forwardZ.value=f.z;l.upX.value=0;l.upY.value=1;l.upZ.value=0}else if(l.setOrientation){l.setPosition(head.x,head.y,head.z);l.setOrientation(f.x,f.y,f.z,0,1,0)}
 setP(snds.gd.n,'position',gd.position.x,gd.position.y+1.65,gd.position.z);setP(snds.gran.n,'position',gran.position.x,1.6,gran.position.z);setP(snds.tv.n,'position',6.9,.95,7.35);
 earT-=dt;if(earT<0){earT=.2;for(const[k,x,y,z]of[['gd',gd.position.x,gd.position.y+1.65,gd.position.z],['gran',gran.position.x,1.6,gran.position.z],['tv',6.7,1,7.35]])snds[k].f.frequency.setTargetAtTime(G.st==='ride'||sees(head,Math.max(G.fy+1,head.y),{x,z},y)?18000:1100,ac.currentTime,.12)}}
function say(p,txt,s=2.6){const b=bub[p===gran?0:1],k=p===gran?'gran':'gd',v=VOICES[txt];b.write(txt);b.t=s;
 if(vbuf&&v&&snds[k]){if(p.src)try{p.src.stop()}catch(e){}const q=ac.createBufferSource(),g=ac.createGain();q.buffer=vbuf;g.gain.value=k==='gd'?1.7:1.4;q.connect(g);g.connect(snds[k].f);q.start(0,v[0],v[1]);p.src=q;p.talk=v[1];b.t=Math.max(s,v[1]+.7);return}
 p.talk=Math.min(1.6,txt.length/16);const n=Math.min(12,txt.length/3|0),dist=Math.max(1,p.position.distanceTo(head));for(let i=0;i<n;i++)mum.push([i*.1,()=>snd((p===gran?300:125)*(1+Math.sin(i*2.7+txt.length)*.28),.09,'sawtooth',.05/dist**.7,(p===gran?270:100),pan(p.position))])}
const pick=a=>a[Math.random()*a.length|0];

/* ---------- things that switch on ---------- */
const ringT=tex(128,128,(g,w)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(.5,'rgba(255,214,90,.08)');r.addColorStop(.72,'rgba(255,214,90,1)');r.addColorStop(.84,'rgba(255,190,50,.35)');r.addColorStop(1,'rgba(255,190,50,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
const hots=[];function hot(name,verb,x,y,z,fn){const s=new T.Sprite(new T.SpriteMaterial({map:ringT,transparent:true,depthTest:false,fog:false}));s.position.set(x,y,z);s.renderOrder=8;S.add(s);Object.assign(s,{name,verb,fn,on:false});hots.push(s);return s}
const plate=(x,y,z,ry)=>{const g=grp(S,x,y,z,ry);box(g,.1,.1,.016,0xffffff);const k=box(g,.032,.055,.022,0xe2dccb,0,0,.01);return k};
const items=[];function item(name,x,y,z,ap){const it={name,on:false,ap};it.h=hot(name,'Switch on',x,y,z,()=>flip(it));items.push(it);return it}
/* gadgets */
const kett=grp(S,2.4,.915,.36);cyl(kett,.07,.09,.2,0x9c2430,0,.1,0);ball(kett,.03,0x222222,0,.215,0);box(kett,.03,.15,.03,0x222222,-.11,.12,0);bake(kett);const kl=glow(S,new T.BoxGeometry(.02,.03,.01),0x442222,0xff7a30,2.4,.96,.455);
const steam=[0,1,2,3].map(i=>{const s=new T.Sprite(new T.SpriteMaterial({map:shT,color:0xffffff,transparent:true,opacity:0,depthWrite:false}));s.material.map=tex(64,64,(g)=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});S.add(s);return s});
const toa=grp(S,.36,.915,1.3);box(toa,.2,.18,.3,0xc3cace,0,.1,0);bake(toa);const tl=glow(S,new T.BoxGeometry(.03,.02,.24),0x3a2018,0xff6a20,.36,1.112,1.3),bread=box(S,.025,.14,.13,0xd9a45c,.36,1.02,1.3);
const mon=glow(S,new T.BoxGeometry(.5,.31,.03),0x101218,0x3f86d8,.75,1.0,7.6);mon.material.emissiveMap=tex(128,80,(g,w,h)=>{g.fillStyle='#cfe6ff';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(8,8,70,8);g.fillStyle='#d3202f';for(const x of[36,88]){g.beginPath();g.arc(x,58,13,0,7);g.fill()}g.fillRect(36,38,52,12)});
const lp=grp(S,2.45,0,9.6);cyl(lp,.14,.16,.04,0x7a4a22,0,.02,0);cyl(lp,.016,.016,1.45,0x7a4a22,0,.75,0);bake(lp);const lsh=glow(S,new T.CylinderGeometry(.14,.23,.28,20,1,true),0xcdb58a,0xd99a40,2.45,1.55,9.6);lsh.material.side=T.DoubleSide;solids.push([2.3,9.4,2.6,9.8,1]);
const tree=grp(S,6.95,0,5.95);cyl(tree,.05,.05,.25,0x7a4a22,0,.12,0);for(let i=0;i<4;i++)add(tree,new T.ConeGeometry(.42-i*.09,.55,14),i%2?0x2f6f3a:0x28613a,0,.45+i*.34,0);for(let i=0;i<18;i++){const y=.3+i*.075,r=.43-(y-.2)*.24;ball(tree,.03,[0xd3202f,0xffc53d,0xdfe5e8][i%3],Math.cos(i*2.4)*r,y,Math.sin(i*2.4)*r,1,1,1,8)}ball(tree,.06,0xffc53d,0,1.78,0);box(tree,.24,.2,.24,0xd3202f,-.42,.1,.2);box(tree,.18,.14,.2,0x3b6fa8,-.3,.07,-.28);bake(tree);solids.push([6.6,5.68,7.4,6.3,1.7]);
const fairy=[0xff4a4a,0xffd24a,0x4ad0ff,0x7aff6a].map((c,k)=>{const g=new T.Group();for(let i=k;i<28;i+=4){const y=.32+i*.048,r=.45-(y-.2)*.24;add(g,new T.SphereGeometry(.022,8,6),k,Math.cos(i*1.9)*r,y,Math.sin(i*1.9)*r)}const m=new T.MeshPhongMaterial({color:0x444444});g.children.forEach(o=>o.material=m);bake(g);g.position.copy(tree.position);S.add(g);g.set=v=>m.emissive.setHex(v?c:0);return g});
const bulbs=(()=>{const g=new T.Group(),m=new T.MeshPhongMaterial({color:0x777066});for(let i=0;i<16;i++){const t=i/15,s=Math.abs((t*3)%1-.5);add(g,new T.SphereGeometry(.045,10,8),m,.6+t*6.6,2.25+s*.35-.1,-2.3+Math.sin(t*9)*.1)}bake(g);S.add(g);g.set=v=>m.emissive.setHex(v?0xffc65a:0);return g})();
const shw=glow(S,new T.BoxGeometry(.75,.6,.05),0x2a3550,0xffb74a,6.75,1.35,-2.93);
const shades=[0,1,2].map(i=>glow(S,new T.SphereGeometry(.06,12,10),0xd8d0c0,0xffd98a,4+i*.6,1.74,2.07));
const ceil=glow(S,new T.CylinderGeometry(.2,.16,.09,20),0xe9e2d0,0xffd98a,4.2,2.42,7),ceil2=glow(S,new T.CylinderGeometry(.14,.12,.07,20),0xe9e2d0,0xeaf6ff,1.1,2.43,4.8);
const kn=[plate(3.35,1.2,3.54,3.14),plate(2.125,1.2,4.55,1.57),plate(.06,1.2,7.2,1.57),plate(2.55,1.2,-.16,3.14),plate(6.25,1.2,-2.94,0)];
/* upstairs things to switch on */
kn.push(plate(5.75,F+1.2,3.535,3.14),plate(5.85,F+1.2,4.765,0));
const cu=[[6.6,3.3],[3.7,7.2]].map(p=>glow(S,new T.CylinderGeometry(.19,.15,.09,20),0xe9e2d0,0xffd98a,p[0],F+2.33,p[1]));
const vg=grp(S,7.12,F,4.36);cyl(vg,.13,.15,.16,0xd3202f,0,.1,0);cyl(vg,.09,.1,.5,0x3b6fa8,0,.42,0);const vh=cyl(vg,.018,.018,.7,0x222222,0,.8,.03);vh.rotation.x=.12;box(vg,.3,.08,.18,0x222222,0,.05,-.16);bake(vg);const vac=glow(S,new T.SphereGeometry(.03,10,8),0x553333,0x40ff60,7.03,F+.6,4.3);
cyl(S,.07,.09,.03,0x9c2430,.27,F+.52,8.5);cyl(S,.015,.015,.22,0xecc163,.27,F+.63,8.5);const bl=glow(S,new T.CylinderGeometry(.08,.15,.18,18,1,true),0xe8c9a0,0xffa850,.27,F+.8,8.5);bl.material.side=T.DoubleSide;
const hg=grp(S,7.02,F+.82,6.62,.5);const hb2=cyl(hg,.05,.045,.2,0xc45a7a,0,.02,0);hb2.rotation.x=1.57;cyl(hg,.02,.025,.13,0x222222,0,-.03,.07).rotation.x=1.2;bake(hg);const hd=glow(S,new T.CylinderGeometry(.035,.035,.012,14),0x331a1a,0xff5a20,7.07,F+.84,6.52);hd.rotation.set(1.57,0,.5);
const sw=glow(S,new T.SphereGeometry(.03,10,8),0xd8d0c0,0xfff0b0,4.5,F+.97,.36);
cyl(S,.07,.05,.1,0xc3cace,2.75,F+.91,.3);cyl(S,.035,.05,.05,0xc3cace,2.75,F+1.27,.3);const lava=glow(S,new T.CylinderGeometry(.04,.07,.3,18),0x4a2a5a,0xe0409a,2.75,F+1.1,.3);lava.material.transparent=true;lava.material.opacity=.6;const blobs=[0,1,2].map(i=>{const b=glow(S,new T.SphereGeometry(.03,12,10),0x8a3a20,0xffa030,2.75,F+1.05,.3);return b});
const rg=grp(S,.3,F+.86,3.3,1.57);box(rg,.3,.18,.1,0x7a4a22,0,.09,0);cyl(rg,.055,.055,.01,0xe7d3a8,-.07,.09,.052).rotation.x=1.57;cyl(rg,.004,.004,.3,0xc3cace,.12,.32,0,6).rotation.z=-.3;bake(rg);const rad=glow(S,new T.BoxGeometry(.01,.04,.09),0x3a3018,0xffc04a,.355,F+.98,3.24);
/* wardrobe doors: they close behind you */
const wd=[[5.9,1],[7.3,-1]].map(([x,s])=>{const d=grp(S,x,F,9.1);box(d,.68,2.05,.035,0x7a4e2a,s*.35,1.06,0);box(d,.5,.8,.045,0x8a5b33,s*.35,1.5,0);box(d,.5,.7,.045,0x8a5b33,s*.35,.55,0);ball(d,.022,0xecc163,s*.62,1.05,-.035);bake(d);d.s=s;return d});
const HIDE=[[5.92,9.02,7.28,9.95],[.08,.2,1.12,2.4]]; /* wardrobe, and the den under the cabin bed */
const hidden=()=>G.fy>2&&HIDE.some(h=>head.x>h[0]&&head.x<h[2]&&head.z>h[1]&&head.z<h[3]);
const bed=(k,v)=>k.rotation.x=v?-.35:.35;
item('Kitchen light',3.35,1.2,3.5,v=>{bed(kn[0],v);Lt.kitchen.want=v?.55:0;shades.forEach(s=>s.set(v))});
item('Kettle',2.4,1.05,.42,v=>{kl.set(v);kett.on=v});
item('Toaster',.42,1.06,1.3,v=>{tl.set(v);bread.want=v?1.0:1.06});
item('Bathroom light',2.17,1.2,4.55,v=>{bed(kn[1],v);Lt.bath.want=v?.9:0;ceil2.set(v)});
item('Lounge light',.11,1.2,7.2,v=>{bed(kn[2],v);Lt.lounge.want=v?.85:0;ceil.set(v)});
item('Computer',.75,.98,7.68,v=>mon.set(v));
item('Lamp',2.45,1.15,9.55,v=>lsh.set(v));
item('Christmas tree',6.62,.7,6.05,v=>{tree.on=v;if(!v)fairy.forEach(f=>f.set(0))});
item('Garden lights',2.55,1.2,-.22,v=>{bed(kn[3],v);bulbs.set(v);Lt.garden.want=v?.95:0});
item('Landing light',5.75,F+1.2,3.5,v=>{bed(kn[5],v);LU.bath.want=v?.8:0;cu[0].set(v)});
item('Vacuum cleaner',7.08,F+.82,4.33,v=>vac.set(v));
item('Main bedroom light',5.85,F+1.2,4.82,v=>{bed(kn[6],v);G.mainL=v;cu[1].set(v)});
item('Bedside lamp',.45,F+.78,8.5,v=>{G.sideL=v;bl.set(v)});
item('Hairdryer',6.98,F+.86,6.62,v=>hd.set(v));
item('Sewing machine',4.5,F+1.02,.52,v=>{LU.garden.want=v?.75:0;sw.set(v)});
item('Lava lamp',2.75,F+1.05,.42,v=>{LU.kitchen.want=v?.8:0;lava.set(v)});
item('Radio',.42,F+1.02,3.3,v=>rad.set(v));
item('Shed light',6.25,1.2,-2.86,v=>{bed(kn[4],v);shw.set(v)});
/* TV with a stand-in cartoon until a real clip is added */
const tc=document.createElement('canvas');tc.width=192;tc.height=112;const tg=tc.getContext('2d'),tt=new T.CanvasTexture(tc);const tv=box(S,.02,.7,1.22,new T.MeshBasicMaterial({map:tt}),7.075,.93,7.35);
/* the real clip: either tv.mp4 beside the game, or a video chosen on this device */
let clip=null,clipT=null,hooked=null;
function useClip(url){const v=document.createElement('video');v.src=url;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.onloadeddata=()=>{if(clip)clip.pause();clip=v;clipT=new T.VideoTexture(v);const a=v.videoWidth/v.videoHeight/(1.22/.7);v.fit=a;hookClip();$('clip').textContent='Change TV clip';tvPlay()};v.onerror=()=>{if(url.startsWith('blob:'))$('how').textContent='That video would not play. Try an MP4 file.'};v.load()}
function hookClip(){if(clip&&snds.tvg&&hooked!==clip){try{ac.createMediaElementSource(clip).connect(snds.tvg);hooked=clip}catch(e){}}}
function tvPlay(){const on=clip&&G.tv;tv.material.map=on?clipT:tt;tv.scale.set(1,on?Math.min(1,1/clip.fit):1,on?Math.min(1,clip.fit):1);tv.material.needsUpdate=true;if(clip){if(on&&G.st!=='menu'&&hooked)clip.play().catch(()=>{});else clip.pause()}}
const idb=f=>new Promise((ok,no)=>{const q=indexedDB.open('grandad-tv',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=no;q.onsuccess=()=>{const x=q.result.transaction('f','readwrite').objectStore('f'),y=f(x);y.onsuccess=()=>ok(y.result);y.onerror=no}});
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;useClip(URL.createObjectURL(f));idb(x=>x.put(f,'clip')).catch(()=>{})};$('clip').onclick=()=>$('file').click();
(async()=>{let f=null;try{f=await idb(x=>x.get('clip'))}catch(e){}if(f)useClip(URL.createObjectURL(f));else if(typeof TV_CLIP==='string'&&TV_CLIP)useClip(TV_CLIP)})();
/* until then the cartoon has its own little tune */
const TUNE=[392,0,523,523,0,659,523,0,440,0,587,587,0,698,587,0,392,392,494,0,587,0,494,392,523,0,392,0,523,0,0,0];let tuN=0,tuT=0;
function jingle(dt){if(clip||!G.tv||!snds.tvg||G.st!=='play')return;tuT-=dt;if(tuT>0)return;tuT+=.15;if(tuT<0)tuT=0;const f=TUNE[tuN%32],b=[131,196][tuN%4>>1];tuN++;for(const[h,ty,v,l]of[[f,'square',.09,.14],[tuN%2?b:0,'triangle',.2,.12]]){if(!h)continue;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=ty;o.frequency.value=h;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+l);o.connect(g);g.connect(snds.tvg);o.start();o.stop(n+l)}}
const rem=grp(S,5.3,.44,7.15,.4);box(rem,.055,.025,.18,0x1b1c21);box(rem,.02,.012,.02,0xd3202f,0,.016,-.06);
const hTV=hot('TV remote','Turn off the TV',5.3,.5,7.15,()=>tvOff());
const bike=motorbike();S.add(bike);const hBike=hot('Motorbike','Ride away',-1.36,1.12,-1.68,()=>ride());
const bis=[];for(let i=0;i<8;i++){const b=grp(S,3.71+(i%4)*.16,.945,1.92+(i>>2)*.16);cyl(b,.055,.06,.025,0xc98a45,0,0,0);for(let k=0;k<4;k++)ball(b,.01,0x3a1d10,Math.cos(k*1.7)*.03,.013,Math.sin(k*1.7)*.03,1,1,1,6);bake(b);bis.push(b)}
const hBis=hot('Biscuit','Take a biscuit',3.95,1.0,2.0,()=>{const b=bis.find(b=>b.visible);if(!b)return;b.visible=false;G.bis++;snd(600,.1,'triangle',.08,900);say(gran,pick(['Take one for your grandad, love!','They\'re still warm, mind!','Ooh, cheeky!']));msg('Biscuit saved! It gets you out of trouble once')});

/* ---------- gloves ---------- */
function glove(s){const g=new T.Group(),m=0xffc53d;ball(g,.045,m,0,0,0,.95,.55,1.15);for(let i=0;i<4;i++){const f=cyl(g,.0115,.013,.06,m,-.031+i*.0205,.005,-.07,8);f.rotation.x=-1.45;ball(g,.0122,m,-.031+i*.0205,.01,-.1,1,1,1,8)}const t=cyl(g,.013,.0145,.055,m,-s*.05,.004,-.016,8);t.rotation.set(-1.2,0,s*.9);ball(g,.0132,m,-s*.071,.01,-.031,1,1,1,8);const c=cyl(g,.036,.044,.12,0x3b6fa8,0,-.004,.105);c.rotation.x=1.57;return bake(g)}
const hands=[-1,1].map(s=>{const h=glove(s);h.s=s;h.home=V(s*.17,-.25,-.45);h.pos=h.home.clone();cam.add(h);return h});
const ctl=[0,1].map(i=>{const c=R.xr.getController(i);rig.add(c);c.addEventListener('connected',e=>{c.src=e.data;const h=hands[e.data.handedness==='left'?0:1];c.hand=h;c.add(h);h.position.set(0,0,.03);h.rotation.set(0,0,0);h.scale.setScalar(1);if(h.s<0)h.add(wrist)});c.addEventListener('disconnected',()=>{c.src=null;if(c.hand)cam.add(c.hand);c.hand=null});c.addEventListener('selectstart',()=>{if(G.st==='won'||G.st==='menu'){begin();return}const n=nearHot(c.hand,.45);if(n)n.fn()});return c});
const wrist=card(.2,.2);wrist.material.depthTest=true;wrist.position.set(0,.075,.09);wrist.rotation.x=-.75;
const vmsg=card(.75,.3);vmsg.position.set(0,-.16,-1.15);cam.add(vmsg);const veil=add(cam,new T.PlaneGeometry(6,6),new T.MeshBasicMaterial({color:0x1d1230,transparent:true,opacity:0,depthTest:false,fog:false}),0,0,-.3);veil.renderOrder=30;

/* ---------- walls you bump into, sight lines and route finding ---------- */
for(const q of solids)if(q[5]===undefined)q[5]=-1;
const SX0=3,SX1=6.15,SZ0=3.62,SZ1=4.62,inStair=(x,z)=>x>SX0&&x<SX1&&z>SZ0&&z<SZ1;
/* floor height under a point, given the height you are at now */
function floorY(x,z,y){const n=inStair(x,z)?(x-SX0)/(SX1-SX0)*F:y>F/2?F:0;return Math.abs(n-y)<.45?n:y}
const lvl=y=>y>F-.06?1:0;
/* y = height of your feet, eye = how tall you are standing (so you can crawl under things) */
function hit(x,z,r=.2,y=0,eye=1.5){for(const s of solids)if(x>s[0]-r&&x<s[2]+r&&z>s[1]-r&&z<s[3]+r&&s[4]>y+.25&&s[5]<y+eye+.05)return true;return x<-2.1||x>7.3||z<-4.5||z>10.6}
/* clear line between two points; walk=true also stops at banisters */
function sees(a,ay,b,by,walk){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(Math.max(d,Math.abs(by-ay))/.14);let py=ay;for(let i=1;i<=n;i++){const t=i/n,x=lerp(a.x,b.x,t),z=lerp(a.z,b.z,t),y=lerp(ay,by,t);if((y-2.6)*(py-2.6)<0&&!(x>SX0&&x<SX1+.1&&z>SZ0&&z<4.68))return false;py=y;if(i<n)for(const s of solids)if(y<s[4]&&y>s[5]&&x>s[0]&&x<s[2]&&z>s[1]&&z<s[3]&&(walk||!s[6]))return false}return true}
const C=.2,GX=-2.2,GZ=-4.8,NX=49,NZ=78,N1=NX*NZ,free=new Uint8Array(N1*2),dist=new Int16Array(N1*2),Q=new Int32Array(N1*2);
const cx=n=>GX+n%N1%NX*C,cz=n=>GZ+((n%N1)/NX|0)*C,cy=n=>n>=N1?F:inStair(cx(n),cz(n))?(cx(n)-SX0)/(SX1-SX0)*F:0;
for(let n=0;n<N1*2;n++){const x=cx(n),z=cz(n);free[n]=hit(x,z,.21,cy(n),1.7)||(n>=N1&&(inStair(x,z)||x<0||z<0||z>10||HIDE.some(h=>x>h[0]&&x<h[2]&&z>h[1]&&z<h[3])))?0:1}
/* the top stair joins the landing */
const link=new Map();for(let n=0;n<N1;n++)if(free[n]&&inStair(cx(n),cz(n))&&!inStair(cx(n)+C,cz(n))&&cx(n)>5.5&&free[n+N1+1]){link.set(n,n+N1+1);link.set(n+N1+1,n)}
function cell(x,z,l=0){const o=l*N1;let i=clamp(Math.round((x-GX)/C),0,NX-1),j=clamp(Math.round((z-GZ)/C),0,NZ-1);if(free[o+j*NX+i])return o+j*NX+i;const y=l*F+1.5;for(let r=1;r<12;r++){let b=-1,bd=1e9;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){const a=i+u,c=j+v;if(a<0||c<0||a>=NX||c>=NZ||!free[o+c*NX+a])continue;const wx=GX+a*C,wz=GZ+c*C,d=Math.hypot(wx-x,wz-z);if(d<bd&&sees({x,z},y,{x:wx,z:wz},y)){bd=d;b=o+c*NX+a}}if(b>=0)return b}return o+j*NX+i}
const nb=(c,f)=>{const m=c%N1,i=m%NX;if(i<NX-1)f(c+1);if(i>0)f(c-1);if(m+NX<N1)f(c+NX);if(m>=NX)f(c-NX);if(link.has(c))f(link.get(c))};
function flood(x,z,l=0){dist.fill(-1);let h=0,t=0;const s=cell(x,z,l);dist[s]=0;Q[t++]=s;while(h<t){const c=Q[h++];nb(c,o=>{if(free[o]&&dist[o]<0){dist[o]=dist[c]+1;Q[t++]=o}})}}
function step(p,look=5){const c=cell(p.x,p.z,lvl(p.y));if(dist[c]<0)return null;let a=c;for(let k=0;k<look&&dist[a]>0;k++){let n=a;nb(a,o=>{if(dist[o]>=0&&dist[o]<dist[n])n=o});if(k>1&&!sees(p,p.y+.12,{x:cx(n),z:cz(n)},cy(n)+.12,true))break;a=n}return{x:cx(a),z:cz(a),d:dist[c]}}
/* forget any pocket of floor nobody can walk to */
flood(-1,6.5);for(let i=0;i<free.length;i++)if(dist[i]<0)free[i]=0;

/* ---------- game state ---------- */
const G={st:'menu',fy:0,eye:1.5,t:0,n:0,bis:0,caught:0,tv:true},head=V(),PT=[[2.6,6.4],[4.6,6.2],[2.5,8.9],[2.6,4.5],[2.2,2],[4.6,1],[6.6,3.1],[1.9,-1],[4.2,-1.7],[-1.1,4],[1.6,5.3],[-1,8.5],[6.7,3.2,1],[4.2,3.1,1],[2.4,2.9,1],[5.4,1.6,1],[5.4,6.2,1],[3.2,8.8,1],[3,6,1]];
let yaw=0,pit=0,duck=false,stick=[0,0],keys={},msgT=0,near=null,reachT=0,reachP=null,turnV=0;const TURN=2.1; /* top turning speed, radians a second */
const msg=(t,bad,s=3.4)=>{$('msg').textContent=t;$('msg').className='on'+(bad?' bad':'');msgT=s;vmsg.write(t,bad?'#d3202f':'#ffc53d',bad?'#ffffff':'#1d1230',42)};
function hud(){const left=items.length-G.n,j=G.st==='ride'?'Go go go!':left?`Switched on ${G.n} of ${items.length}`:G.tv?'Now turn off the TV':'Run to the motorbike!';$('job').textContent=j+(G.bis?`  ·  Biscuits ${G.bis}`:'');$('list').innerHTML=[0,1].map(l=>`<li><b>${l?'Upstairs':'Downstairs'}</b></li>`+items.filter(i=>(i.h.position.y>F)==l).map(i=>`<li class="${i.on?'d':''}">${i.name}</li>`).join('')).join('');const here=G.fy>1.35,rest=items.filter(i=>!i.on).sort((a,b)=>((b.h.position.y>F)==here)-((a.h.position.y>F)==here)).map(i=>i.name);wrist.write([j,...rest.slice(0,5),...(rest.length>5?[`and ${rest.length-5} more`]:[])],'#1d1230ee','#fff3d9',40,true)}
function set(it,v){it.on=v;it.ap(v);it.h.on=!v&&G.st==='play';G.n=items.filter(i=>i.on).length}
function flip(it){set(it,true);snd(1000,.05,'square',.06);snd(500,.15,'triangle',.06,900);G.noise={x:it.h.position.x,z:it.h.position.z,l:it.h.position.y>F?1:0};if(ai.mode!=='chase'&&ai.mode!=='munch'){ai.mode='check';ai.goal=G.noise;ai.wait=.9;say(gd,pick(['Who touched that?','Lights cost money, you know!','I heard a click!','It\'s like Blackpool lights in here!','I\'m not made of money!',...(it.h.position.y>F?['Who is in my bedroom?','What is going on up there?']:[])]))}
 if(G.n===items.length){hTV.on=true;msg('Everything is on! Now find the TV remote');tune([523,659,784])}else{const l=it.h.position.y>F,left=items.filter(i=>!i.on&&(i.h.position.y>F)===l).length;left?msg(`${it.name} on! ${items.length-G.n} to go`,0,2):msg(l?'Upstairs is finished! Now do downstairs':'Downstairs is finished! Now go upstairs',0,4)};hud()}
function tvOff(){G.tv=false;tvPlay();hTV.on=false;hBike.on=true;snd(1200,.3,'sine',.09,80);say(gd,'WHO TURNED OFF MY TELLY?!',3.4);ai.mode='tv';ai.goal={x:6.35,z:7.35};ai.wait=.6;msg('Run! The motorbike is in the garage',0,5);hud()}
function begin(){G.st='play';G.t=0;G.bis=0;G.caught=0;G.tv=true;for(const i of items)set(i,false);hTV.on=hBike.on=false;hBis.on=true;bis.forEach(b=>b.visible=true);place();gd.position.set(6.6,0,3.1);Object.assign(ai,{mode:'walk',goal:{x:4.6,z:1},wait:2,seen:0,puff:5});roomLight(false);gran.position.set(2.75,0,2.05);bike.position.set(-1,0,-2);bike.rotation.set(0,0,0);Lt.front.want=.5;Lt.front.position.set(-1,2.2,2.5);if(clip)clip.currentTime=0;tvPlay();$('menu').hidden=true;$('hud').hidden=false;S.fog.near=30;msg('Go in the red front door. Do not let Grandad see you!',0,5);hud()}
/* put the player outside the front door */
function place(){const xr=R.xr.isPresenting;yaw=-Math.PI/2;pit=0;rig.rotation.y=xr?yaw-headYaw():0;rig.position.set(0,0,0);rig.updateMatrixWorld(true);if(xr){const h=cam.position.clone().applyAxisAngle(V(0,1,0),rig.rotation.y);rig.position.set(-1-h.x,0,6.5-h.z)}else rig.position.set(-1,0,6.5);G.fy=0;G.eye=1.5;head.set(-1,1.5,6.5)}
const headYaw=()=>new T.Euler().setFromQuaternion(cam.quaternion,'YXZ').y;

/* ---------- Grandad ---------- */
const ai={mode:'walk',goal:null,wait:0,seen:0,puff:5,foot:0};
function go(sp,dt,t){const gl=ai.goal.l||0,sy=gd.position.y;if(sy>.05&&sy<F-.05)sp*=.72;flood(ai.goal.x,ai.goal.z,gl);const s=step(gd.position);if(!s)return true;const dx=s.x-gd.position.x,dz=s.z-gd.position.z,d=Math.hypot(dx,dz);const fin=lvl(sy)===gl?Math.hypot(ai.goal.x-gd.position.x,ai.goal.z-gd.position.z):9;if(s.d===0||fin<.3)return true;if(d>.02){face(gd,Math.atan2(dx,dz),Math.min(1,dt*7));const m=Math.min(d,sp*dt);gd.position.x+=dx/d*m;gd.position.z+=dz/d*m;gd.position.y=floorY(gd.position.x,gd.position.z,sy);if(sy<.3&&gd.position.y>=.3&&ai.mode!=='chase'&&bub[1].t<=0&&Math.random()<.6)say(gd,pick(['These stairs will be the end of me!','Ooh, my knees!']))}ai.ph=(ai.ph||0)+sp*dt*4.6;gd.walk(ai.ph,Math.min(1.2,.6+sp*.35));ai.foot+=sp*dt;if(ai.foot>.62){ai.foot=0;const q=Math.max(1,gd.position.distanceTo(head));if(q<8)snd(85,.09,'triangle',.16/q,50,pan(gd.position))}return false}
function grandad(t,dt){
 const p=gd.position,dx=head.x-p.x,dz=head.z-p.z,d=Math.hypot(dx,dz);let see=false;
 if(ai.mode!=='munch'&&ai.mode!=='tv'&&d<7){let a=Math.abs(((Math.atan2(dx,dz)-gd.rotation.y+9.4248)%6.2832)-3.1416);see=(a<(ai.mode==='chase'?1.7:.95)||d<.8)&&sees(p,p.y+1.65,head,Math.max(G.fy+.35,head.y-.05));if(see&&hidden()&&!(ai.mode==='chase'&&d<1.1))see=false}
 ai.seen=clamp(ai.seen+(see?dt*(d<2.5?3.2:1.7):-dt*.55),0,1.6);
 if(ai.mode!=='chase'&&see&&ai.seen>.75){ai.mode='chase';ai.seen=1.6;ai.puff=4;say(gd,pick(['OI! Come here, you!','I can see you, you little monkey!','Got you now!','Right! You\'re for it now!']));snd(300,.3,'sawtooth',.07,600);msg('He has seen you. Run and hide!',1,2)}
 $('eye').style.opacity=ai.mode==='chase'?.75:ai.seen*.35;
 if(ai.wait>0&&ai.mode!=='chase'){ai.wait-=dt;gd.walk(0,0);gd.head.rotation.y=Math.sin(t*2)*.5;return}
 gd.head.rotation.y*=.9;
 if(ai.mode==='chase'){
  if(see)ai.goal={x:head.x,z:head.z,l:lvl(G.fy)};
  ai.puff-=dt;if(ai.puff<0){if(ai.puff>-dt*1.5)say(gd,pick(['Ooh, my knees!','Hang on, my back!','I\'m too old for this!','I need a cup of tea!']),1.8);gd.walk(0,0);gd.arms.forEach(a=>a.rotation.x=.5);gd.body.rotation.x=.3+Math.sin(t*9)*.05;if(ai.puff<-1.9){ai.puff=5;gd.body.rotation.x=0}return}
  gd.arms.forEach((a,i)=>a.rotation.x=0);const done=go(1.55,dt,t);gd.arms.forEach((a,i)=>a.rotation.x=-1.9+Math.sin(t*13+i*2.5)*.55);
  if(d<.72&&see&&Math.abs(p.y-G.fy)<.6){catchYou();return}
  if(ai.seen<=0||(done&&!see)){ai.mode='check';ai.wait=2.4;ai.goal={x:p.x,z:p.z,l:lvl(p.y)};say(gd,pick(['Where has he gone?','Must be the cat.','Now what did I come in here for?']))}
 }else if(ai.mode==='munch'){ai.m-=dt;gd.walk(0,0);gd.arms[1].rotation.x=-2.2+Math.sin(t*10)*.15;if(ai.m<0)ai.mode='walk'}
 else if(ai.mode==='tv'){if(go(1.5,dt,t)){face(gd,Math.PI/2,.15);gd.walk(0,0);gd.arms.forEach((a,i)=>a.rotation.x=-1.3+Math.sin(t*14+i*2)*.4);ai.fid=(ai.fid||0)+dt;if(ai.fid>4){ai.fid=0;say(gd,pick(['Have you tried turning it off and on?','Which button is it?!','It was just getting good!']))}}}
 else if(go(ai.mode==='check'?1.05:.75,dt,t)){if(ai.mode==='check'&&Math.random()<.6&&bub[1].t<=0)say(gd,pick(['There\'s nobody here!','Must be that ghost again.','I must be hearing things.']));ai.mode='walk';ai.wait=1.2+Math.random()*1.5;const me=lvl(G.fy),q=pick(Math.random()<.45?PT.filter(q=>(q[2]||0)===me):PT);ai.goal={x:q[0],z:q[1],l:q[2]||0}}
}
function catchYou(){
 if(G.bis>0){G.bis--;ai.mode='munch';ai.m=6;ai.seen=0;say(gd,pick(['Ooh, a biscuit! You\'re forgiven.','Did Grandma make this? Lovely!']),4);msg('Saved by the biscuit! Get away while he eats');tune([700,880]);hud();return}
 G.st='caught';G.ct=0;G.caught++;const f=cam.getWorldDirection(V());f.y=0;f.normalize();gd.position.set(head.x+f.x*.95,G.fy,head.z+f.z*.95);gd.rotation.y=Math.atan2(-f.x,-f.z);say(gd,pick(['GOTCHA! Tickle time!','GOTCHA! Now do the washing up!','GOTCHA! Off to bed!','GOTCHA! Pull my finger!']),2.6);tune([392,330,262,196],'sawtooth',.06,.16)}
function ride(){G.st='ride';G.fy=0;G.rt=0;hBike.on=false;for(const h of hots)h.on=false;yaw=Math.PI;pit=-.05;const xr=R.xr.isPresenting;rig.rotation.y=xr?yaw-headYaw():0;gd.position.set(.6,0,.4);say(gd,'NOT MY MOTORBIKE!',3);msg('Hold on tight!');hud();$('stick').hidden=$('duck').hidden=true}
function win(){G.st='won';tvPlay();const m=G.t/60|0,s=Math.round(G.t%60);const line=`You did it in ${m?m+' min ':''}${s} sec and got caught ${G.caught===0?'zero times':G.caught===1?'once':G.caught+' times'}.`;$('h').textContent='You escaped!';$('intro').textContent=line;$('how').textContent='Grandad would like his bike back.';$('play').textContent='Play again';if(!R.xr.isPresenting){$('menu').hidden=false;$('hud').hidden=true}$('stick').hidden=$('duck').hidden=false;msg('You escaped! Pull the trigger to play again',0,999);tune([523,659,784,1046,784,1046])}

/* ---------- looking and moving ---------- */
let L=null,J=null;
cv.addEventListener('pointerdown',e=>{if(G.st==='menu'||G.st==='won')return;if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.45&&e.clientY>innerHeight*.4&&!J)J={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),m:0};else L={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(J&&e.pointerId===J.id){const dx=e.clientX-J.x,dy=e.clientY-J.y,d=Math.hypot(dx,dy),k=Math.min(1,d/46);J.m=Math.max(J.m,d);stick=d?[dx/d*k,dy/d*k]:[0,0];$('nub').style.transform=`translate(${stick[0]*34}px,${stick[1]*34}px)`}else if(L&&e.pointerId===L.id){const dx=e.clientX-L.x,dy=e.clientY-L.y;L.x=e.clientX;L.y=e.clientY;L.m+=Math.hypot(dx,dy);yaw-=dx*.0056;pit=clamp(pit-dy*.0045,-1.3,1.2)}});
const up=e=>{const q=J&&e.pointerId===J.id?J:L&&e.pointerId===L.id?L:null;if(!q)return;if(q===J){J=null;stick=[0,0];$('nub').style.transform=''}else L=null;if(q.m<9&&e.type==='pointerup'){let b=null,bd=60;for(const h of hots)if(h.on&&reach(h)){const p=h.position.clone().project(cam),d=Math.hypot((p.x+1)/2*innerWidth-e.clientX,(1-p.y)/2*innerHeight-e.clientY);if(p.z<1&&d<bd){bd=d;b=h}}if(b)use(b)}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&(e.key==='Enter'||e.key===' '))return;keys[e.code]=1;if((e.code==='KeyE'||e.code==='Space'||e.code==='Enter')&&near&&G.st==='play'){use(near);e.preventDefault()}if(e.code==='KeyC')$('duck').click();if(/^Arrow/.test(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>keys={});
$('duck').onclick=()=>{duck=!duck;$('duck').setAttribute('aria-pressed',duck);$('duck').textContent=duck?'Stand':'Duck'};
$('lb').onclick=()=>{const l=$('list');l.hidden=!l.hidden;$('lb').setAttribute('aria-expanded',!l.hidden)};
$('use').onclick=()=>near&&use(near);$('play').onclick=()=>{unlock();snd(500,.1);begin()};
const reach=h=>Math.hypot(h.position.x-head.x,h.position.z-head.z)<1.55&&Math.abs(h.position.y-G.fy-1)<1.2&&sees(head,G.fy+1.5,h.position,(h.position.y>F?F:0)+1.45);
function use(h){reachP=h;reachT=.4;h.fn()}
function nearHot(hand,r){if(!hand)return null;const p=hand.localToWorld(V(0,0,-.07));let b=null;for(const h of hots)if(h.on){const d=h.position.distanceTo(p);if(d<r){r=d;b=h}}return b}
function move(dx,dz,dt){const n=Math.ceil(Math.hypot(dx,dz)/.08)||1,eye=head.y-G.fy,ok=(x,z)=>!hit(x,z,.2,G.fy,eye)||(hit(head.x,head.z,.2,G.fy,eye)&&!hit(x,z,.05,G.fy,.5));for(let i=0;i<n;i++){if(ok(head.x+dx/n,head.z)){head.x+=dx/n;rig.position.x+=dx/n}if(ok(head.x,head.z+dz/n)){head.z+=dz/n;rig.position.z+=dz/n}G.fy=floorY(head.x,head.z,G.fy)}
 /* creaky boards give you away unless you tread slowly */
 G.creak=(G.creak||0)-dt;if(G.fy>F-.1&&G.creak<0&&Math.hypot(dx,dz)/dt>1.25&&CREAK.some(c=>head.x>c[0]&&head.x<c[2]&&head.z>c[1]&&head.z<c[3])){G.creak=5;snd(210,.5,'sawtooth',.05,95);setTimeout(()=>snd(150,.35,'sawtooth',.04,260),260);if(ai.mode==='walk'||ai.mode==='check'){ai.mode='check';ai.goal={x:head.x,z:head.z,l:1};ai.wait=.8;say(gd,pick(['I heard a creak!','What is going on up there?']))}msg('Creak! Walk slowly over the dark boards',1,2.5)}}
function player(dt){
 if(R.xr.isPresenting){rig.updateMatrixWorld(true);const h=cam.position.clone().applyMatrix4(rig.matrixWorld);head.copy(h);if(G.st==='play'){G.fy=floorY(head.x,head.z,G.fy);rig.position.y+=(G.fy-rig.position.y)*Math.min(1,dt*14)}else if(G.st==='caught')rig.position.y=G.fy;
  if(G.st!=='play')return;const hy=rig.rotation.y+headYaw();
  for(const c of ctl){const gp=c.src&&c.src.gamepad;if(!gp)continue;const ax=gp.axes.length>3?gp.axes[2]:gp.axes[0]||0,ay=gp.axes.length>3?gp.axes[3]:gp.axes[1]||0;
   if(c.src.handedness==='left'){if(Math.hypot(ax,ay)>.15){const s=Math.sin(hy),k=Math.cos(hy),v=1.75*dt;move((ax*k+ay*s)*v,(-ax*s+ay*k)*v,dt)}}
   else{ /* smooth turning: a light push turns slowly, a full push turns faster, easing in and out */
    const p=Math.abs(ax)<.15?0:Math.sign(ax)*(Math.abs(ax)-.15)/.85;turnV+=(-p*Math.abs(p)**.4*TURN-turnV)*Math.min(1,dt*12);if(Math.abs(turnV)>.004){const a=turnV*dt,o=V(rig.position.x-head.x,0,rig.position.z-head.z).applyAxisAngle(V(0,1,0),a);rig.rotation.y+=a;rig.position.x=head.x+o.x;rig.position.z=head.z+o.z}}
   const n=nearHot(c.hand,.13);if(n&&n!==hBike&&c.last!==n){n.fn();if(gp.hapticActuators&&gp.hapticActuators[0])gp.hapticActuators[0].pulse(.7,60)}c.last=n}
  return}
 const k=c=>keys[c]?1:0;if(G.st==='play'){let x=stick[0]+k('KeyD')-k('KeyA'),z=stick[1]+k('KeyS')+k('ArrowDown')-k('KeyW')-k('ArrowUp');yaw+=(k('ArrowLeft')-k('ArrowRight'))*dt*2;const m=Math.hypot(x,z);if(m>1){x/=m;z/=m}const v=(duck?1.1:2.05)*dt,s=Math.sin(yaw),c=Math.cos(yaw);if(m>.05)move((x*c+z*s)*v,(-x*s+z*c)*v,dt);if(m>.05&&!calm)G.bob=(G.bob||0)+dt*m*8}
 const y=(duck||(G.fy>2&&head.x<1.3&&head.z<2.55&&head.z>.05))&&G.st==='play'?.78:1.5;G.eye+=(y-G.eye)*Math.min(1,dt*10);if(G.st!=='ride'&&G.st!=='won')rig.position.y+=(G.fy-rig.position.y)*Math.min(1,dt*(G.st==='play'?14:99));head.y=rig.position.y+G.eye;cam.position.set(0,G.eye+(calm?0:Math.sin(G.bob||0)*.012),0);cam.rotation.set(pit,yaw,0)}

/* ---------- each frame ---------- */
const HUM=[['Vacuum cleaner',118,'sawtooth',.05],['Hairdryer',240,'sawtooth',.03],['Sewing machine',75,'square',.04],['Radio',0,'triangle',.07]];
let steamT=0,granT=4,granLook=0;
function tick(t,dt){
 const xr=R.xr.isPresenting;for(const m of mum.slice()){m[0]-=dt;if(m[0]<=0){mum.splice(mum.indexOf(m),1);m[1]()}}
 if(G.st==='menu'){gran.position.set(-.35+3,0,12.1);gd.position.set(.4+3,0,12);gran.rotation.y=.12;gd.rotation.y=-.12;Lt.front.position.set(3.2,2.4,14);Lt.front.want=.85;rig.position.set(0,0,0);const nar=innerWidth<innerHeight;if(!xr){cam.position.set(3+Math.sin(t*.25)*(calm?0:.12),1.42,nar?14.1:14.2);cam.rotation.set(nar?-.1:-.02,0,0)}gran.walk(t*1.6,.12);gd.walk(t*1.6+1,.12);gran.head.rotation.set(0,.1+Math.sin(t*.7)*.12,.09);gd.head.rotation.set(0,-.12+Math.sin(t*.6)*.15,-.06);gd.arms[1].rotation.x=-.1;gd.arms[0].rotation.x=-2.7;gd.arms[0].rotation.z=-.5+Math.sin(t*5)*.25}
 else{
  if(G.st==='play'){G.t+=dt;player(dt);grandad(t,dt);
   /* Grandma potters between the oven and the island */
   granT-=dt;const gx=granT>3?2.8:1.25,gz=granT>3?2.05:2.5,dx=gx-gran.position.x,dz=gz-gran.position.z,d=Math.hypot(dx,dz);if(granT<0)granT=9;const pd=gran.position.distanceTo(V(head.x,G.fy,head.z));if(d>.05){gran.position.x+=dx/d*Math.min(d,dt*.8);gran.position.z+=dz/d*Math.min(d,dt*.8);face(gran,Math.atan2(dx,dz),dt*6);gran.walk(t*7,.8)}else{const lk=pd<1.9&&sees(gran.position,1.5,head,head.y);face(gran,lk?Math.atan2(head.x-gran.position.x,head.z-gran.position.z):granT>3?1.57:-1.57,dt*5);gran.walk(0,0);gran.arms.forEach((a,i)=>a.rotation.x=lk?-.2:-1.05+Math.sin(t*6+i*3)*.22);granLook-=dt;if(lk&&granLook<0){granLook=14;say(gran,pick(['Hello love! Biscuit?','I haven\'t seen you. Wink wink!','Your grandad is on the warpath!','Mind my clean floor!']))}}
  }else if(G.st==='caught'){player(0);G.ct+=dt;gd.arms.forEach((a,i)=>{a.rotation.x=-1.6+Math.sin(t*20+i*2)*.35});gd.body.position.y=Math.abs(Math.sin(t*12))*.05;veil.material.opacity=clamp((G.ct-2)*2.5,0,1);if(G.ct>2.5){const on=items.filter(i=>i.on);G.st='play';let ex='';if(on.length&&G.tv){const o=pick(on);set(o,false);ex=` and switched off the ${o.name.toLowerCase()}`;hTV.on=false}for(const i of items)i.h.on=!i.on;place();gd.position.set(4.6,0,1);Object.assign(ai,{mode:G.tv?'walk':'tv',wait:2,seen:0,puff:5,goal:G.tv?{x:2.2,z:2}:{x:6.35,z:7.35}});msg('Grandad put you outside'+ex,1,4);hud()}}
  else if(G.st==='ride'||G.st==='won'){if(G.st==='ride')G.rt+=dt;const q=G.rt,v=q<1?0:Math.min(8.5,(q-1)*2.2);if(G.st==='ride')bike.position.z+=v*dt;bike.rotation.z=calm||xr?0:Math.sin(q*2)*.03*Math.min(1,v/6);if(!xr){player(0);G.eye=1.42;cam.position.y=1.42;head.y=1.42;rig.position.set(bike.position.x,0,bike.position.z-.38)}else{const h=V(cam.position.x,0,cam.position.z).applyAxisAngle(V(0,1,0),rig.rotation.y);rig.position.set(bike.position.x-h.x,.12,bike.position.z-.42-h.z)}head.x=bike.position.x;head.z=bike.position.z;
   const run=q<1?2:q<5?Math.min(v+.35,7):3.2;if(G.st==='ride')gd.position.z+=run*dt;gd.position.x+=(.35-gd.position.x)*dt;if(q>5&&q<5.1&&bub[1].t<=0)say(gd,'BRING IT BACK WITH A FULL TANK!',4);gd.rotation.y=Math.atan2(bike.position.x-gd.position.x,Math.max(.6,bike.position.z-gd.position.z));gd.walk(q*13,1.3);gd.arms.forEach((a,i)=>a.rotation.x=-2.5+Math.sin(q*14+i*2)*.4);
   if(G.st==='ride'){G.eng=(G.eng||0)-dt;if(G.eng<0){G.eng=.09;snd(55+v*9,.12,'sawtooth',.05,50+v*8)}if(q>10.5)win()}}
 }
 if(G.st==='play')veil.material.opacity=Math.max(0,veil.material.opacity-dt*2.5);
 LU.lounge.want=(G.mainL?.75:0)+(G.sideL?.3:0);if((G.fy>1.7)!==lampsUp&&Math.abs(G.fy-1.7)>.12)roomLight(G.fy>1.7);
 const inW=G.fy>2&&head.x>5.92&&head.x<7.28&&head.z>9.12;wd.forEach(d=>d.rotation.y+=(d.s*(inW?.07:1.9)-d.rotation.y)*Math.min(1,dt*6));if(inW!==G.inW){G.inW=inW;if(G.st==='play'){snd(140,.2,'triangle',.1,80);if(inW)msg('Hidden! Stay in the wardrobe until he goes',0,3)}}
 blobs.forEach((b,i)=>{b.set(items.find(i=>i.name==='Lava lamp').on);b.position.y=F+1.09+Math.sin(t*.7+i*2.1)*.09;b.scale.y=1+Math.sin(t+i)*.3});
 if(G.st==='play'&&(G.humT=(G.humT||0)-dt)<0){G.humT=.13;for(const[nm,f,ty,v]of HUM){const it=items.find(i=>i.name===nm);if(!it.on)continue;const d=it.h.position.distanceTo(head);if(d<5&&(it.h.position.y>F)===(G.fy>1.35)){if(nm==='Radio'){G.rn=(G.rn||0)+1;if(G.rn%2)snd([330,392,440,392,523,440,392,294][(G.rn>>1)%8],.2,ty,v/Math.max(1,d),0,pan(it.h.position))}else snd(f,.16,ty,v/Math.max(1,d),f*.97,pan(it.h.position))}}}
 for(const k in Lt){const l=Lt[k],goal=lampsUp&&LU[k]?LU[k].want:lampsUp?0:null;if(goal!==null){l.intensity+=(goal-l.intensity)*Math.min(1,dt*9);continue}if(l===Lt.tv)l.want=G.tv?.55+Math.sin(t*9)*.05+Math.sin(t*5.3)*.06:0;l.intensity+=(l.want-l.intensity)*Math.min(1,dt*9)}
 if(tree.on)fairy.forEach((f,i)=>f.set(calm||(t*1.6+i*.5)%2<1.35));bread.position.y+=((bread.want||1.06)-bread.position.y)*dt*10;
 steam.forEach((s,i)=>{const q=(t*.6+i/4)%1;s.position.set(2.5+q*.06,1.12+q*.45,.36);s.scale.setScalar(.06+q*.2);s.material.opacity=kett.on?(1-q)*.4:0});
 if(((t*20)|0)!==steamT){steamT=(t*20)|0;tg.fillStyle=G.tv?'#79c7ea':'#08090c';tg.fillRect(0,0,192,112);if(G.tv){const k=t*2.2;tg.fillStyle='#58a848';tg.fillRect(0,78,192,40);tg.fillStyle='#8b8a8e';tg.fillRect(0,88,192,16);tg.fillStyle='#fff';for(let i=0;i<3;i++){const x=(i*80-k*7)%240;tg.beginPath();tg.arc(x<-20?x+240:x,22+i*8,10,0,7);tg.fill()}const x=96+Math.sin(k*.6)*46,y=84-Math.abs(Math.sin(k*2))*7;tg.fillStyle='#1b1c21';for(const o of[-16,16]){tg.beginPath();tg.arc(x+o,y+6,9,0,7);tg.fill()}tg.fillStyle='#d3202f';tg.fillRect(x-16,y-8,32,9);tg.fillStyle='#f5bb9d';tg.beginPath();tg.arc(x,y-24,9,0,7);tg.fill();tg.fillStyle='#fff';tg.beginPath();tg.arc(x,y-29,9,3.1,6.3);tg.fill()}tt.needsUpdate=true}
 cam.updateMatrixWorld(true);ears(dt);jingle(dt);
 for(const p of[gran,gd]){p.talk=(p.talk||0)-dt;const on=p.talk>.05,o=on?.35+Math.abs(Math.sin(t*17)*Math.sin(t*7.3+1))*.9:0;p.mouth.visible=on;p.mouth.scale.set(1.25-o*.3,.25+o*.75,.45);p.head.rotation.x=on?Math.sin(t*9)*.05:p.head.rotation.x*.9}
 /* glowing rings: big when you are close, small markers when far */
 near=null;let nd=9;for(const h of hots){h.visible=h.on&&G.st==='play'&&(h.position.y>F)===(G.fy>1.35);if(!h.visible)continue;const d=Math.hypot(h.position.x-head.x,h.position.z-head.z),r=reach(h);h.scale.setScalar((r?.26:.09+d*.018)*(calm?1:1+Math.sin(t*4)*.12));h.material.opacity=r?1:h===hBis?0:.5;if(r){const f=cam.worldToLocal(h.position.clone()),a=Math.hypot(f.x,f.y)/Math.max(.1,-f.z);if(f.z<0&&d+a<nd){nd=d+a;near=h}}}
 if(!xr){const u=$('use');u.hidden=!near;if(near){const s=near.verb==='Switch on'?'Switch on '+near.name.toLowerCase():near.verb;if(u.textContent!==s)u.textContent=s}
  reachT-=dt;hands.forEach((h,i)=>{h.visible=G.st!=='menu';let to=h.home,k=12;if((G.st==='ride'||G.st==='won')){to=cam.worldToLocal(V(bike.position.x+(i?-.31:.31),1.15,bike.position.z+.3));k=60}else if(i&&reachT>0&&reachP){to=cam.worldToLocal(reachP.position.clone());to.z+=.1;if(to.length()>1.1)to.setLength(1.1)}h.pos.lerp(to,Math.min(1,dt*k));h.position.copy(h.pos);h.rotation.set(.2,h.s*.12,0)})}
 for(const b of bub){b.t-=dt;b.visible=b.t>0;if(b.visible){b.position.set(b.p.position.x,b.p.position.y+b.p.tall+.3,b.p.position.z);const d=b.position.distanceTo(head),k=clamp(d/2.6,.55,2.4);b.scale.set(1.05*k,.55*k,1)}}
 msgT-=dt;if(msgT<=0)$('msg').className='';vmsg.visible=xr&&msgT>0;wrist.visible=xr;
}
function size(){if(R.xr.isPresenting)return;const w=innerWidth,h=innerHeight;R.setSize(w,h);cam.aspect=w/h;cam.fov=clamp(2*Math.atan(Math.tan(.55)/cam.aspect)*57.3,62,84);cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
let last=0,TT=0;const loop=n=>{const dt=Math.min(.05,Math.max(0,(n-last)/1000));last=n;TT+=dt;if(!document.hidden||R.xr.isPresenting){tick(TT,dt);R.render(S,cam)}};
if(!window.__stop)R.setAnimationLoop(loop);

/* ---------- headset ---------- */
$('how').textContent=matchMedia('(pointer:coarse)').matches?'Left thumb walks, right thumb looks. Tap the glowing rings.':'W A S D to walk, drag to look, E to use, C to duck.';
if(navigator.xr&&navigator.xr.isSessionSupported)navigator.xr.isSessionSupported('immersive-vr').then(ok=>{if(!ok)return;$('vr').hidden=false;$('how').textContent='In VR: left stick walks, right stick turns. Touch the glowing rings with your hands, and really duck to hide.'}).catch(()=>{});
$('vr').onclick=async()=>{unlock();try{const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});R.xr.setReferenceSpaceType('local-floor');s.addEventListener('end',()=>{G.st='menu';tvPlay();$('menu').hidden=false;$('hud').hidden=true;rig.rotation.set(0,0,0);rig.position.set(0,0,0);vmsg.visible=false;setTimeout(size,50)});await R.xr.setSession(s);setTimeout(begin,400)}catch(e){$('how').textContent='VR could not start here. Open this page in the headset\'s own browser.'}};
const hp=window.claude&&window.claude.hot;if(hp&&hp.snapshot)hp.snapshot(()=>({}));
window.__g={G,ai,gd,gran,head,items,hots,rig,cam,R,begin,use,hTV,hBike,hBis,free,flood,dist,cell,lvl,floorY,hidden,wd,run(n){for(let i=0;i<n;i++){TT+=.033;tick(TT,.033)}},draw(){tick(TT,.001);R.render(S,cam);return R.info.render.calls},at(x,z,y,p,f=0){yaw=y;pit=p||0;G.fy=f;rig.position.y=f;head.y=f+G.eye;rig.position.x=head.x=x;rig.position.z=head.z=z}};
}
