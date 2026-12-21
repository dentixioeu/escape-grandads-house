/* The downstairs, taken from the hand-drawn plan. 1 unit = 1 metre. x runs left to right on the plan, z runs top to bottom. */
const W=new T.Group(),solids=[],glows=[];
/* solid(): something you cannot walk through; h = height, so you can duck behind low things */
let B=0,HH=2.5;const solid=(x0,z0,x1,z1,h=2.5)=>solids.push([x0,z0,x1,z1,B+h,B?B-.1:-1]);
const F=2.7; /* height of the upstairs floor */
const CREAK=[[4.6,2.75,4.85,3.45],[6.3,3.5,7.2,3.72],[2.6,5.6,3.9,5.85],[5.3,8.2,6.6,8.45]]; /* creaky boards upstairs */
const glow=(p,g,off,on,x,y,z)=>{const m=new T.MeshPhongMaterial({color:off,shininess:0}),o=add(p,g,m,x,y,z);o.userData.live=1;o.set=v=>{m.emissive.setHex(v?on:0);m.emissiveIntensity=.85};return o};
const lm=(t)=>new T.MeshPhongMaterial({map:t,shininess:0});
const H=2.5;
{
const fill=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)};
const Tx={
 lounge:tex(128,128,(g,w,h)=>{fill(g,w,h,'#e7d9bf');for(let i=0;i<4;i++){g.fillStyle=i%2?'#dfceaf':'#eadfc9';g.fillRect(i*32,0,16,h)}},1,1),
 kitchen:tex(64,64,(g,w,h)=>fill(g,w,h,'#eef0ea')),
 bath:tex(64,64,(g,w,h)=>{fill(g,w,h,'#bfe0e2');g.strokeStyle='#f2fbfb';g.lineWidth=4;g.strokeRect(0,0,w,h)},1,1),
 brick:tex(128,128,(g,w,h)=>{fill(g,w,h,'#c9b8a4');for(let r=0;r<8;r++)for(let i=-1;i<4;i++){g.fillStyle=['#a5543c','#9a4a36','#b0604a'][(r*2+i+3)%3];g.fillRect(i*32+(r%2)*16+1,r*16+1,30,13)}}),
 wood:tex(128,128,(g,w,h)=>{fill(g,w,h,'#a9713f');for(let i=0;i<4;i++){g.fillStyle=['#a06838','#b27a47','#976132','#ab7340'][i];g.fillRect(i*32+1,0,30,h);g.fillStyle='#8a562c';g.fillRect(i*32+1,(i*47)%128,30,2)}}),
 tile:tex(64,64,(g,w,h)=>{fill(g,w,h,'#d8d4cb');g.strokeStyle='#b6b1a6';g.lineWidth=2;g.strokeRect(0,0,w,h)}),
 grass:tex(128,128,(g,w,h)=>{fill(g,w,h,'#3f7a3c');for(let i=0;i<260;i++){g.fillStyle=i%2?'#4c8c45':'#356a35';g.fillRect((i*53)%128,(i*89)%128,2,5)}}),
 slab:tex(128,128,(g,w,h)=>{fill(g,w,h,'#8b8a8e');for(let i=0;i<150;i++){g.fillStyle=i%2?'#949398':'#7f7e83';g.fillRect((i*61)%128,(i*37)%128,3,3)}g.strokeStyle='#747378';g.lineWidth=3;g.strokeRect(0,0,w,h)}),
 fence:tex(128,128,(g,w,h)=>{fill(g,w,h,'#7a5230');for(let i=0;i<8;i++){g.fillStyle=i%2?'#865c37':'#74502f';g.fillRect(i*16+1,0,14,h)}})};
 Object.assign(Tx,{
 blue:tex(128,128,(g,w,h)=>{fill(g,w,h,'#bcd4e6');g.fillStyle='#f6f3ec';for(const[x,y]of[[32,32],[96,96]]){g.beginPath();for(let i=0;i<10;i++){const a=i*.628-1.571,q=i%2?5:12;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}}),
 rose:tex(128,128,(g,w,h)=>{fill(g,w,h,'#efe0d6');for(const[x,y]of[[32,32],[96,96]]){g.fillStyle='#8fae8a';g.fillRect(x-14,y+4,28,3);g.fillStyle='#d98a94';for(let i=0;i<5;i++){g.beginPath();g.arc(x+Math.cos(i*1.257)*6,y+Math.sin(i*1.257)*6,6,0,7);g.fill()}g.fillStyle='#f3d27a';g.beginPath();g.arc(x,y,4,0,7);g.fill()}}),
 craft:tex(64,64,(g,w,h)=>{fill(g,w,h,'#f3e3b3');g.fillStyle='#ecd89c';g.fillRect(0,0,32,64)}),cream2:tex(64,64,(g,w,h)=>{fill(g,w,h,'#eadfca')}),cream:tex(64,64,(g,w,h)=>{fill(g,w,h,'#cdbb9c')}),
 carpB:tex(64,64,(g,w,h)=>{fill(g,w,h,'#5f7fa6');for(let i=0;i<120;i++){g.fillStyle=i%2?'#6a8ab1':'#567599';g.fillRect((i*37)%64,(i*23)%64,3,3)}}),carpR:tex(64,64,(g,w,h)=>{fill(g,w,h,'#a98f86');for(let i=0;i<120;i++){g.fillStyle=i%2?'#b49a91':'#9d837a';g.fillRect((i*37)%64,(i*23)%64,3,3)}}),carpG:tex(64,64,(g,w,h)=>{fill(g,w,h,'#7c2f3a');for(let i=0;i<120;i++){g.fillStyle=i%2?'#883843':'#702832';g.fillRect((i*37)%64,(i*23)%64,3,3)}})});
Tx.m={};let tgt=W;const TM=k=>Tx.m[k]=Tx.m[k]||lm(Tx[k]);
/* box whose texture repeats every s metres */
function tb(k,x0,x1,y0,y1,z0,z1,s=1){const w=x1-x0,h=y1-y0,d=z1-z0,g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const[a,b]=D[i>>2];u.setXY(i,u.getX(i)*a/s,u.getY(i)*b/s)}return add(tgt,g,TM(k),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)}
/* ground and floors */
tb('grass',-14,20,-.12,-.03,-14,10.4,2);tb('wood',0,7.4,-.05,0,3.6,10,1.2);tb('tile',0,7.4,-.05,.001,0,3.6,.6);tb('bath',0,2.05,-.04,.006,3.75,5.9,.4);tb('slab',-2.3,0,-.05,0,-4.4,10.4,1.1);tb('slab',2.5,7,-.1,-.005,-1.3,0,.7);
/* walls: a run of wall with gaps for doors, [from,to] and optional [from,to,sill,top] windows */
function wall(ax,at,a,b,inK,outK,out,gaps=[],t=.1){let p=a;const seg=(s,e,y0,y1)=>{if(e-s<.01)return;const m=t/2;if(ax==='x'){tb(inK,s,e,y0,y1,at-m,at+m);if(outK)tb(outK,s-.08,e+.08,y0,y1,out>0?at+m:at-m-.1,out>0?at+m+.1:at-m)}else{tb(inK,at-m,at+m,y0,y1,s,e);if(outK)tb(outK,out>0?at+m:at-m-.1,out>0?at+m+.1:at-m,y0,y1,s-.08,e+.08)}if(y0<.1&&y1>1.2)ax==='x'?solid(s,at-m,e,at+m):solid(at-m,s,at+m,e)};
 for(const[s,e,y0=0,y1=2.05]of gaps){seg(p,s,0,HH);seg(s,e,y1,HH);if(y0>0){seg(s,e,0,y0);ax==='x'?solid(s,at-.05,e,at+.05):solid(at-.05,s,at+.05,e);const g=box(tgt,ax==='x'?e-s:.03,y1-y0,ax==='x'?.03:e-s,Object.assign(M(0x27406f,{emissive:0x16264a}),{}),ax==='x'?(s+e)/2:at,(y0+y1)/2,ax==='x'?at:(s+e)/2);for(const f of[0,.5,1])ax==='x'?box(tgt,.05,y1-y0,.13,0xffffff,s+(e-s)*f,(y0+y1)/2,at):box(tgt,.13,y1-y0,.05,0xffffff,at,(y0+y1)/2,s+(e-s)*f);for(const y of[y0,y1])ax==='x'?box(tgt,e-s,.05,.16,0xffffff,(s+e)/2,y,at):box(tgt,.16,.05,e-s,0xffffff,at,y,(s+e)/2)}p=e}seg(p,b,0,HH)}
wall('x',0,0,7.4,'kitchen','brick',-1,[[.9,2.1,1.1,2.05],[2.9,6.6]]);
wall('x',10,0,7.4,'lounge','brick',1,[[3,5.8,.9,2.05]]);
wall('z',0,0,10,'lounge','brick',-1,[[6,7]]);
wall('z',7.4,0,10,'lounge','brick',1);
/* paint the kitchen and bathroom sides */
tb('kitchen',.05,.07,0,H,0,3.7);tb('kitchen',7.33,7.35,0,H,0,3.5);
wall('x',3.75,0,2.1,'bath');wall('x',5.9,0,2.1,'bath');wall('z',2.05,3.75,5.9,'bath',null,0,[[5,5.75]]);
tb('kitchen',0,2.1,0,H,3.68,3.7);tb('lounge',2.1,2.115,0,H,3.75,5);tb('lounge',2.1,2.115,0,H,5.75,5.95);tb('lounge',0,2.1,0,H,5.95,5.965);tb('bath',.05,.065,0,H,3.8,5.85,.4);
wall('x',3.6,3,7.4,'kitchen');tb('lounge',3,7.35,0,H,3.65,3.665);tb('lounge',2.1,3,2.05,H,3.7,3.8);
/* patio doors: open on the left, glass on the right */
const gl=new T.MeshPhongMaterial({color:0xbfe4f2,transparent:true,opacity:.22,shininess:60});for(const x of[4.95,6.0]){box(W,1.2,2,.03,gl,x,1.02,.02+(x<5?.06:0));for(const e of[-.6,.6])box(W,.06,2.05,.06,0xffffff,x+e,1.02,.02+(x<5?.06:0));for(const y of[.03,2.02])box(W,1.2,.06,.06,0xffffff,x,y,.02+(x<5?.06:0))}solid(4.35,-.05,6.6,.12);
/* front door, standing open */
const fd=grp(W,.08,0,5.98,.35);box(fd,.95,2,.05,0x9c2430,.48,1.01,0);box(fd,.5,.5,.06,M(0x8fc3d8,{emissive:0x27506a}),.48,1.5,0);ball(fd,.035,0xf0c24b,.86,1,.05);ball(fd,.035,0xf0c24b,.86,1,-.05);box(W,.9,.02,.55,0x5b4a34,-.5,.01,6.5);
/* bathroom door */
const bd=grp(W,2.05,0,5.76,2.75);box(bd,.72,2,.04,0xf7f4ec,.36,1.01,0);ball(bd,.03,0xc8ccd0,.65,1,.04);
/* kitchen door */
const kd=grp(W,2.12,0,3.86,-.12);box(kd,.05,2,.85,0xf7f4ec,.03,1.01,.43);ball(kd,.03,0xc8ccd0,.08,1,.78);

/* ---- kitchen: L of worktops, sink, oven, island ---- */
const cab=(x0,x1,z0,z1)=>{box(W,x1-x0,.84,z1-z0,0xf4f1e8,(x0+x1)/2,.44,(z0+z1)/2);box(W,x1-x0+.03,.05,z1-z0+.03,0x5a4334,(x0+x1)/2,.89,(z0+z1)/2)};
cab(.05,2.75,.05,.68);cab(.05,.7,.68,2.1);cab(.05,.7,2.85,3.68);solid(0,0,2.78,.7,.92);solid(0,.7,.73,3.7,.92);
for(let i=0;i<4;i++)box(W,.015,.7,.015,0xc9c2b2,.72+i*.55,.45,.69);for(const z of[1.2,1.7,3.2])box(W,.015,.7,.015,0xc9c2b2,.71,.45,z);
box(W,.75,.03,.42,0xc3cace,1.5,.915,.36);box(W,.62,.02,.32,0x7f8a90,1.5,.925,.36);cyl(W,.015,.015,.26,0xdfe5e8,1.5,1.04,.12);const tp=cyl(W,.013,.013,.18,0xdfe5e8,1.5,1.17,.2);tp.rotation.x=1.57;
box(W,.66,.88,.74,0x2b2d33,.38,.45,2.475);box(W,.68,.03,.76,0x15161a,.38,.905,2.475);for(const[x,z]of[[.25,2.3],[.52,2.3],[.25,2.66],[.52,2.66]])cyl(W,.085,.085,.01,0x3b3d45,x,.925,z,20);box(W,.02,.4,.52,M(0x5a2a10,{emissive:0xb0500e}),.72,.45,2.475);box(W,.03,.03,.56,0xd5dade,.75,.72,2.475);for(let i=0;i<4;i++)ball(W,.022,0xd5dade,.72,.83,2.25+i*.15);
box(W,.35,.5,.9,0xf4f1e8,.23,1.9,1.35);box(W,.4,.14,.7,0xc3cace,.25,1.75,2.475);box(W,.22,.65,.24,0xc3cace,.17,2.15,2.475);
cab(3.3,5.9,1.4,2.75);solid(3.27,1.37,5.93,2.78,.92);for(let i=0;i<3;i++){const x=3.8+i*.8;cyl(W,.17,.17,.05,0x9c2430,x,.68,3.03);cyl(W,.02,.02,.66,0xc3cace,x,.34,3.03);cyl(W,.15,.16,.02,0xc3cace,x,.02,3.03)}
box(W,.72,.02,.42,0x9aa3a8,3.95,.925,2.0);cyl(W,.15,.09,.14,0x6fb0c9,3.62,.98,1.62);const rp=cyl(W,.035,.035,.34,0xc9965c,4.5,.95,1.75);rp.rotation.set(1.57,0,.5);ball(W,.12,0xf0dcae,4.75,.93,2.1,1.2,.35,1);for(let i=0;i<4;i++)ball(W,.05,[0xd8432f,0x7fae3f,0xf2a932,0xd8432f][i],5.45+(i%2)*.1,.97,2.0+(i>>1)*.1);cyl(W,.17,.1,.07,0xffffff,5.5,.945,2.05);
for(let i=0;i<3;i++){cyl(W,.006,.006,.7,0x333333,4+i*.6,2.15,2.07);const c=add(W,new T.ConeGeometry(.13,.15,18,1,true),M(0x9c2430,{side:T.DoubleSide}),4+i*.6,1.8,2.07)}

/* ---- bathroom ---- */
box(W,.72,.55,1.75,0xffffff,.42,.28,4.75);box(W,.56,.05,1.55,0x9fd6e4,.42,.54,4.75);solid(.05,3.85,.8,5.65,.6);
cyl(W,.17,.13,.4,0xffffff,1.35,.2,4.13);box(W,.4,.36,.16,0xffffff,1.35,.6,3.9);cyl(W,.19,.19,.04,0xf1f1f1,1.35,.42,4.17);solid(1.12,3.8,1.58,4.4,.6);
box(W,.44,.12,.34,0xffffff,1.35,.82,5.66);cyl(W,.05,.07,.76,0xffffff,1.35,.38,5.7);box(W,.42,.55,.02,M(0xa9c9d4,{emissive:0x22343a}),1.35,1.5,5.835);

/* ---- stairs, between kitchen and lounge ---- */
for(let i=0;i<14;i++){const x=3+i*.225,h=(i+1)*F/14;box(W,.225,h,.95,0xd9c9ae,x+.1125,h/2,4.12);box(W,.24,.02,.66,0x7c2f3a,x+.11,h+.004,4.12);const top=Math.min(H,h+.86);box(W,.03,top-h,.03,0xffffff,x+.11,(top+h)/2,4.6)}
const rl=box(W,2.55,.06,.06,0x7a4a22,4.02,1.93,4.6);rl.rotation.z=.708;box(W,.09,1.15,.09,0x7a4a22,3.0,.58,4.6);
tb('lounge',6.15,7.35,0,H,4.58,4.62);solid(6.15,3.6,7.4,4.64,2.35);solids.push([3,4.58,6.2,4.66,F+.9,-1,1]);

/* ---- lounge ---- */
function sofa(cx,cz,w,ry){const s=grp(W,cx,0,cz,ry),c=0x5f6f8c,d=0x52617c;box(s,w,.4,.92,c,0,.23,0);box(s,w,.55,.24,d,0,.62,-.36);for(const e of[-1,1])box(s,.2,.6,.92,d,e*(w/2-.1),.32,0);const n=w>2?3:2;for(let i=0;i<n;i++)box(s,(w-.42)/n-.03,.14,.66,0x6c7d9c,(i-(n-1)/2)*(w-.42)/n,.47,.1);const p=box(s,.36,.36,.12,[0xd8a03c,0x9c2430,0x3f7a5c][Math.round(cx)%3],w/2-.42,.7,-.14);p.rotation.set(-.3,0,.2)}
sofa(5,5.2,2.3,0);solid(3.85,4.74,6.15,5.66,.88);sofa(3.55,7.75,1.9,1.57);solid(3.09,6.8,4.01,8.7,.88);sofa(5.75,9.1,2.3,3.14);solid(4.6,8.64,6.9,9.6,.88);
box(W,.42,.45,1.7,0x7a4a22,7.1,.24,7.35);solid(6.85,6.5,7.4,8.2,.5);box(W,.07,.78,1.32,0x111216,7.12,.93,7.35);
box(W,1.4,.015,2,0x9c2430,5.5,.01,7.3);box(W,1.2,.017,1.8,0xe7d3a8,5.5,.012,7.3);box(W,1.05,.019,1.65,0x9c2430,5.5,.013,7.3);
box(W,.55,.05,1,0x7a4a22,5.3,.4,7.3);for(const[x,z]of[[5.08,6.86],[5.52,6.86],[5.08,7.74],[5.52,7.74]])box(W,.05,.38,.05,0x7a4a22,x,.2,z);solid(5.02,6.8,5.58,7.8,.43);
/* L-shaped desk */
box(W,1.6,.05,.55,0xb98a54,.86,.74,7.72);box(W,.55,.05,1.45,0xb98a54,1.38,.74,8.72);for(const[x,z]of[[.12,7.5],[.12,7.94],[1.62,7.5],[1.62,9.4],[1.14,9.4]])box(W,.05,.73,.05,0x5b4a34,x,.37,z);solid(.05,7.44,1.67,8,.78);solid(1.1,8,1.67,9.45,.78);
box(W,.5,.04,.18,0x2b2d33,.75,.78,7.78);cyl(W,.03,.03,.14,0x2b2d33,.75,.84,7.6);box(W,.2,.4,.4,0x2b2d33,.2,.21,7.75);cyl(W,.24,.22,.08,0x2b2d33,.62,.48,8.55);box(W,.42,.5,.07,0x2b2d33,.62,.82,8.78);cyl(W,.025,.025,.45,0xc3cace,.62,.24,8.55);cyl(W,.22,.25,.03,0x2b2d33,.62,.03,8.55);
const pic=(x,y,z,ry,w,h,c)=>{const g=grp(W,x,y,z,ry);box(g,w,h,.03,0x4a3524);box(g,w-.06,h-.06,.035,0xf4ecd8);box(g,w-.16,h-.16,.04,c);return g};
{const p=pic(.08,1.6,9.3,1.57,.6,.45,0xbfd9e2);for(const s of[-.1,.1]){const t=add(p,new T.TorusGeometry(.055,.012,8,20),0x222222,s,-.05,.03)}box(p,.2,.03,.02,0x9c2430,0,0,.03)}
pic(7.33,1.6,9.3,-1.57,.45,.55,0xd9b56a);pic(2.2,1.6,4.4,1.57,.5,.4,0x7fa88a);pic(6.4,1.75,9.93,3.14,.55,.42,0xc97f6a);
/* curtains */
for(const x of[2.85,5.95])for(let i=0;i<3;i++)cyl(W,.06,.07,1.45,0x9c2430,x+(i-1)*.09,1.45,9.9,8);

/* ---- outside: garden, shed, garage, car port ---- */
const fen=(x0,x1,z0,z1)=>{tb('fence',x0,x1,0,1.7,z0,z1,1);solid(x0,z0,x1,z1,1.7)};fen(.4,7.5,-4.7,-4.62);fen(7.42,7.5,-4.7,0);
tb('fence',4.75,7.3,0,1.9,-4.5,-2.95,1);solid(4.75,-4.6,7.4,-2.95,2);const sr=box(W,2.75,.08,1.85,0x3d4a44,6.02,2.0,-3.72);sr.rotation.x=.12;box(W,.75,1.65,.04,0x5d3d22,5.4,.86,-2.93);ball(W,.03,0xf0c24b,5.68,.9,-2.9);
for(let i=0;i<11;i++){const x=1+i*.33;ball(W,.17,i%2?0x2f6a34:0x3a7a3c,x,.13,-4.35);for(let k=0;k<3;k++)ball(W,.04,[0xe85a6a,0xffd05a,0xf4f0ff,0xb77ad6][(i+k)%4],x-.1+k*.1,.27+(k%2)*.05,-4.25,1,1,1,8)}solid(.5,-4.62,4.7,-4.1,.35);
cyl(W,.32,.32,.04,0xffffff,1.6,.72,-1.9);cyl(W,.03,.03,.7,0xffffff,1.6,.36,-1.9);for(const s of[-.6,.6]){cyl(W,.19,.19,.04,0xffffff,1.6+s,.43,-1.9);cyl(W,.03,.12,.42,0xffffff,1.6+s,.21,-1.9)}solid(1.25,-2.25,1.95,-1.55,.75);
/* garage at the top left, car port down the side */
wall('z',.35,-4.4,-.12,'brick');wall('z',-2.25,-4.4,10.3,'brick');wall('x',-4.4,-2.3,.4,'brick');box(W,2.75,.08,4.5,0x4a4d57,-.95,H+.02,-2.2);box(W,2.5,.35,.12,0xe9e6df,-1.1,2.33,-.05);for(let i=0;i<5;i++)box(W,2.35,.025,.24,0xf2efe8,-1.1,2.42,-.35-i*.26);solid(.05,-.12,.35,.1);
box(W,.5,.06,1.7,0x7a5230,.05,.9,-3.3);box(W,.45,.9,.06,0x7a5230,.05,.45,-2.5);solid(-.2,-4.35,.35,-2.4,.95);for(let i=0;i<4;i++)cyl(W,.06,.06,.15,[0xd3202f,0x3b6fa8,0xffc53d,0x3f7a5c][i],.1,1,-2.7-i*.3);for(let i=0;i<4;i++)box(W,.03,.3+i%2*.1,.05,0xaeb6bb,.27,1.55,-2.7-i*.28);
for(let i=0;i<8;i++)box(W,2.35,.05,.09,0x7a5230,-1.12,2.4,.7+i*1.28);for(const z of[1.8,4.6,9.9])box(W,.09,2.4,.09,0x7a5230,-2.12,1.2,z);add(W,new T.PlaneGeometry(2.3,10),new T.MeshPhongMaterial({color:0xaad4e6,transparent:true,opacity:.16,side:T.DoubleSide}),-1.12,2.44,5).rotation.x=1.57;
/* bins make a good hiding place */
for(const[z,c]of[[1.5,0x3a6b45],[2.2,0x33363d]]){box(W,.55,.95,.58,c,-.42,.5,z);box(W,.6,.07,.64,c,-.4,1,z)}solid(-.75,1.2,-.1,2.52,1.02);

/* ================= UPSTAIRS, from the second hand-drawn plan. Heights below are measured from the upstairs floor ================= */
const U=grp(W,0,F,0);
/* the slab between the floors, with a hole for the stairs */
for(const[a,b,c,d]of[[0,7.4,0,3.65],[0,7.4,4.65,10],[0,3,3.65,4.65],[6.15,7.4,3.65,4.65]]){box(W,b-a+.02,.08,d-c+.02,0xf4f1ea,(a+b)/2,H+.04,(c+d)/2);tb('cream',a,b,H+.08,F,c,d,1.2)}
tb('brick',-.12,7.52,H,F,-.12,0);tb('brick',-.12,7.52,H,F,10,10.12);tb('brick',-.12,0,H,F,0,10);tb('brick',7.4,7.52,H,F,0,10);
tgt=U;B=F;HH=2.4;
wall('x',0,0,7.4,'blue','brick',-1,[[1.4,2.4,.95,1.95],[3.9,5.5,.95,1.95]]);wall('x',10,0,7.4,'rose','brick',1,[[1,2.6,.9,2],[3.9,5.4,.9,2]]);
wall('z',0,0,10,'rose','brick',-1,[[5.2,6,1,1.9]]);wall('z',7.4,0,10,'rose','brick',1,[[3,4.1,1,1.95]]);
wall('z',3.45,0,3.6,'blue',null,0,[[2.68,3.5]]);wall('x',2.55,3.45,7.4,'craft',null,0,[[5.95,6.8]]);
wall('x',3.6,0,6.12,'cream2');wall('x',4.7,0,7.4,'rose',null,0,[[6.2,7.05]]);wall('z',2.95,3.6,4.7,'cream2');
/* wallpaper for each room */
const L2=HH;tb('blue',.05,.065,0,L2,.05,3.55);tb('blue',.05,3.4,0,L2,3.535,3.55);tb('craft',3.5,3.515,0,L2,.05,2.5);tb('craft',7.335,7.35,0,L2,.05,2.5);tb('craft',3.5,3.9,0,L2,.05,.065);tb('craft',5.5,7.35,0,L2,.05,.065);tb('craft',3.9,5.5,0,.93,.05,.065);tb('craft',3.9,5.5,1.97,L2,.05,.065);
tb('cream2',3.5,5.95,0,L2,2.6,2.612);tb('cream2',6.8,7.35,0,L2,2.6,2.612);tb('cream2',7.335,7.35,0,.98,2.6,4.65);tb('cream2',7.335,7.35,1.97,L2,2.6,4.65);tb('cream2',3,6.2,0,L2,4.638,4.65);tb('cream2',7.05,7.35,0,L2,4.638,4.65);tb('cream2',3.5,3.512,0,L2,3.5,3.55);
box(U,7.6,.08,10.2,0xf6f3ec,3.7,HH+.04,5);
/* carpets */
tb('carpB',.05,3.4,0,.012,.05,3.55,.8);tb('wood',3.5,7.35,0,.012,.05,2.5,1.2);tb('carpR',.05,7.35,0,.012,4.75,9.95,.8);tb('carpG',3.5,7.35,0,.012,2.6,3.55,.8);tb('carpG',6.15,7.35,0,.012,3.55,4.65,.8);
/* creaky boards */
for(const c of CREAK)box(U,c[2]-c[0],.006,c[3]-c[1],0x6b4a30,(c[0]+c[2])/2,.014,(c[1]+c[3])/2);
/* doors, standing open */
const dr=(x,z,ry,c=0xf7f4ec)=>{const d=grp(U,x,0,z,ry);box(d,.8,1.98,.04,c,.4,1,0);ball(d,.03,0xc8ccd0,.73,1,.04);ball(d,.03,0xc8ccd0,.73,1,-.04)};dr(3.36,2.68,1.63);dr(6.82,2.5,2.0);dr(6.2,4.78,-1.75);

/* --- spare bedroom: cabin bed with a den underneath --- */
for(const[x,z]of[[.12,.3],[1.05,.3],[.12,2.3],[1.05,2.3]])box(U,.08,1.75,.08,0xd9a866,x,.88,z);box(U,1,.1,2.08,0xd9a866,.58,1.12,1.3);box(U,.9,.16,1.95,0xffffff,.58,1.24,1.3);box(U,.94,.13,1.35,0x3b6fa8,.58,1.32,1.62);for(let i=0;i<5;i++)ball(U,.07,0xffc53d,.35+(i%2)*.4,1.385,1.15+i*.24,1,.1,1,8);box(U,.6,.13,.32,0xfff3d9,.58,1.38,.52);box(U,.05,.28,1.35,0xd9a866,1.05,1.45,1.62);
for(let i=0;i<5;i++)box(U,.04,.04,.34,0xd9a866,1.12,.22+i*.22,.52);box(U,.03,1.05,.04,0xd9a866,1.12,.6,.35);box(U,.03,1.05,.04,0xd9a866,1.12,.6,.69);
box(U,.03,1,.75,0xd3202f,1.06,.58,1.95);box(U,.9,.06,1.9,0xffc53d,.58,.04,1.3);ball(U,.16,0x3f7a5c,.3,.16,.55,1,.7,1);ball(U,.18,0xe58fb0,.32,.16,2.0,1,.6,1);
solids.push([.05,.25,1.1,2.35,F+1.5,F+1.02]);solids.push([1.02,1.58,1.1,2.33,F+1.1,F-.1]);
box(U,.78,.86,.42,0xf7f4ec,2.9,.43,.3);for(const y of[.2,.45,.7]){box(U,.68,.2,.02,0xe9e2d0,2.9,y,.52);ball(U,.02,0x3b6fa8,2.9,y,.54)}solid(2.48,.05,3.32,.53,.88);
box(U,.36,.86,.95,0xd9a866,.26,.43,2.98);solid(.05,2.5,.46,3.48,.88);for(let i=0;i<9;i++)box(U,.2,.22+i%3*.04,.06,[0xd3202f,0x3b6fa8,0xffc53d,0x3f7a5c][i%4],.2,.98,2.56+i*.066);
box(U,.55,.34,.4,0x3f7a5c,1.75,.17,.32);box(U,.57,.04,.42,0xffc53d,1.75,.36,.32);solid(1.45,.05,2.05,.55,.4);ball(U,.36,0x7a5aa8,2.75,.2,1.95,1,.62,1);solid(2.45,1.65,3.05,2.25,.4);
/* teddy on the beanbag */
{const t=grp(U,2.75,.4,1.95,-.6),c=0xb0793f;ball(t,.12,c,0,.1,0,1,1.1,.9);ball(t,.09,c,0,.28,.01);for(const s of[-1,1]){ball(t,.032,c,s*.065,.36,0);ball(t,.045,c,s*.11,.13,.05,1,.8,1.4);ball(t,.05,c,s*.07,.02,.1,1,.9,1.4);ball(t,.011,0x1b1210,s*.03,.3,.085)}ball(t,.035,0xe0b985,0,.26,.08);ball(t,.013,0x1b1210,0,.27,.112)}
{const p=grp(U,.09,1.75,2.98,1.57);box(p,.7,.48,.02,0x1d1230);ball(p,.09,0xffc53d,.18,.08,.01,1,1,.15);const r=ball(p,.05,0xffffff,-.12,-.04,.02,.8,2,.3);r.rotation.z=-.5}

/* --- craft room --- */
box(U,1.7,.05,.6,0xb98a54,4.65,.74,.38);for(const[x,z]of[[3.86,.12],[5.44,.12],[3.86,.62],[5.44,.62]])box(U,.05,.73,.05,0xf7f4ec,x,.37,z);solid(3.78,.05,5.52,.7,.78);
{const m=grp(U,4.65,.77,.36);box(m,.42,.05,.19,0xf7f4ec,0,.03,0);box(m,.09,.24,.13,0xf7f4ec,.15,.17,0);box(m,.38,.1,.13,0xc45a7a,.0,.32,0);box(m,.07,.12,.1,0xf7f4ec,-.15,.24,0);cyl(m,.006,.006,.12,0xc3cace,-.15,.13,0,6);const w=cyl(m,.055,.055,.03,0xc3cace,.215,.31,0);w.rotation.z=1.57;cyl(m,.022,.022,.06,0xffc53d,.06,.4,0,10)}
box(U,.5,.02,.36,0x7fb6c9,4.15,.78,.38);box(U,.42,.5,.42,0xc45a7a,4.65,.25,1.15);solid(4.44,.94,4.86,1.36,.52);
for(const y of[.5,.95,1.4,1.85])box(U,.32,.03,1.7,0xf7f4ec,7.16,y,1.2);for(const z of[.36,2.04])box(U,.32,1.9,.03,0xf7f4ec,7.16,.95,z);solid(6.98,.33,7.36,2.07,1.9);for(let r=0;r<4;r++)for(let i=0;i<8;i++){const y=[.62,1.07,1.52,.17][r];ball(U,.1,[0xd3202f,0xffc53d,0x3f7a5c,0x7fb6c9,0xc45a7a,0x7a5aa8,0xf08a3c,0xfff3d9][(i*3+r)%8],7.13,y,.48+i*.2,1,1,1,10)}
/* dressmaker's dummy, wearing a red cardigan */
cyl(U,.02,.02,.85,0x7a4a22,3.95,.45,2.05);cyl(U,.17,.19,.03,0x7a4a22,3.95,.02,2.05);ball(U,.2,0xd3202f,3.95,1.05,2.05,1,1.35,.75);ball(U,.17,0xd3202f,3.95,1.32,2.05,1.1,.75,.75);cyl(U,.05,.06,.12,0xe7d3a8,3.95,1.48,2.05);for(let i=0;i<4;i++)ball(U,.014,0xecc163,3.95,.9+i*.13,2.21,1,1,1,6);solid(3.72,1.85,4.18,2.25,1.5);
for(let i=0;i<5;i++){const c=cyl(U,.045,.045,.95,[0x3b6fa8,0xffc53d,0xc45a7a,0x3f7a5c,0xf08a3c][i],3.66+(i%2)*.1,.48,.85+i*.12);c.rotation.z=-.05}solid(3.5,.78,3.84,1.42,.95);
{const p=grp(U,6.25,1.55,.07);box(p,1,.7,.02,0x7a4a22);box(p,.92,.62,.03,0xc9975f);for(let i=0;i<8;i++)box(p,.15,.17,.035,[0xffffff,0xffc53d,0x7fb6c9,0xe58fb0][i%4],-.33+(i%4)*.22,i>3?-.15:.15,.004).rotation.z=(i%3-1)*.1}

/* --- landing --- */
{const p=grp(U,4.6,1.5,3.54,3.14);box(p,.5,.4,.03,0x4a3524);box(p,.42,.32,.035,0x9cc3a8)}{const p=grp(U,3.02,1.3,4.15,1.57);box(p,.5,.6,.03,0x4a3524);box(p,.42,.52,.035,0xe8d2b0);ball(p,.09,0xf5bb9d,-.09,.02,.02,1,1.15,.2);ball(p,.095,0xffffff,-.09,.1,.015,1,.6,.2);ball(p,.085,0xf6c6a8,.1,-.02,.02,1,1.1,.2);ball(p,.1,0xc79759,.1,.05,.01,1,.8,.15)}
/* --- main bedroom --- */
box(U,2.15,.3,1.7,0x7a4a22,1.2,.2,7.3);box(U,2.05,.24,1.6,0xffffff,1.2,.45,7.3);box(U,1.4,.16,1.68,0x9c2430,1.52,.53,7.3);for(let i=0;i<12;i++)box(U,.2,.012,.24,[0xffc53d,0xfff3d9,0xe58fb0,0x7fb6c9][(i*3+(i>>2))%4],1.02+(i%4)*.31,.617,6.78+(i>>2)*.5);for(const z of[6.9,7.7])box(U,.36,.16,.62,0xfff8ea,.42,.63,z).rotation.z=.12;box(U,.08,1.1,1.8,0x7a4a22,.1,.6,7.3);solid(.05,6.4,2.32,8.2,.66);
for(const z of[6.1,8.5]){box(U,.42,.5,.42,0x7a4a22,.28,.25,z);ball(U,.02,0xecc163,.5,.33,z);solid(.05,z-.22,.51,z+.22,.52)}
cyl(U,.05,.07,.03,0xecc163,.27,.515,6.1);box(U,.16,.03,.12,0x3b6fa8,.32,.52,6.18);/* his motorbike magazine */box(U,.22,.01,.3,0xffc53d,.33,.51,6.02);
/* dressing table */
box(U,.48,.05,1.25,0xf7f4ec,7.1,.74,6.9);for(const z of[6.32,7.48])box(U,.44,.72,.05,0xf7f4ec,7.1,.37,z);solid(6.84,6.25,7.36,7.55,.78);const mi=add(U,new T.CylinderGeometry(.34,.34,.03,28),M(0xbcd8e4,{emissive:0x3a5560}),7.32,1.28,6.9);mi.rotation.z=1.57;const mr2=add(U,new T.TorusGeometry(.35,.025,8,28),0xecc163,7.32,1.28,6.9);mr2.rotation.y=1.57;for(let i=0;i<4;i++)cyl(U,.025,.03,.1+i%2*.04,[0xe58fb0,0x7a5aa8,0xecc163,0x7fb6c9][i],7.2,.82,7.1+i*.09,10);cyl(U,.17,.17,.06,0x9c2430,6.55,.46,6.9);cyl(U,.02,.02,.44,0xecc163,6.55,.22,6.9);cyl(U,.14,.14,.02,0xecc163,6.55,.01,6.9);
/* chest of drawers with a model motorbike */
box(U,1.2,.85,.45,0x7a4a22,3.9,.43,5.02);for(const y of[.2,.45,.7])for(const x of[3.62,4.18]){box(U,.52,.2,.02,0x8a5a2c,x,y,5.25);ball(U,.02,0xecc163,x,y,5.27)}solid(3.28,4.75,4.52,5.27,.88);
{const b=grp(U,3.7,.86,5.02,1.57);for(const z of[-.13,.13]){const w=add(b,new T.TorusGeometry(.055,.018,8,16),0x1b1c21,0,.07,z);w.rotation.y=1.57}ball(b,.05,0xd3202f,0,.15,.02,.7,.6,1.6);box(b,.05,.02,.12,0x1b1c21,0,.15,-.09);box(b,.14,.01,.01,0xc3cace,0,.2,.08)}
box(U,2,.012,1.2,0xe7d3a8,4,.013,7.4);box(U,1.8,.014,1,0x3b6fa8,4,.013,7.4);
for(const x of[.85,2.75,3.75,5.55])for(let i=0;i<2;i++)cyl(U,.06,.07,1.35,0x3b6fa8,x+(i-.5)*.1,1.42,9.88,8);
/* wardrobe big enough to hide in (its doors are in game.js) */
box(U,1.5,.06,.85,0x6b4426,6.6,2.13,9.52);box(U,.05,2.1,.85,0x6b4426,5.87,1.05,9.52);box(U,.05,2.1,.85,0x6b4426,7.32,1.05,9.52);box(U,1.45,2.1,.03,0x54341c,6.6,1.05,9.93);box(U,1.45,.05,.85,0x54341c,6.6,.025,9.52);const rl2=cyl(U,.015,.015,1.4,0xc3cace,6.6,1.9,9.7);rl2.rotation.z=1.57;for(let i=0;i<6;i++){const x=i<3?5.95+i*.09:7.06+(i-3)*.09;box(U,.05,.95,.42,[0x17181d,0xd3202f,0x3b6fa8,0x3f7a5c,0xe58fb0,0x17181d][i],x,1.38,9.7)}
solid(5.84,9.1,5.9,9.95,2.1);solid(7.29,9.1,7.35,9.95,2.1);
tgt=W;B=0;HH=H;
/* roof */
box(W,8,.1,10.6,0xe9e6df,3.7,F+2.55,5);const roofG=new T.CylinderGeometry(.01,5.75,2.2,4);roofG.rotateY(.785);const rf=add(W,roofG,M(0x59474a),3.7,F+3.7,5);rf.scale.z=1.32;box(W,.7,1.5,.7,0x93513f,5.9,F+4.1,3);
/* street and neighbours */
box(W,60,.05,2.2,0x9a979c,0,-.03,11.5);box(W,7,.06,90,0x34363f,-1,-.04,57.6);box(W,60,.04,90,0x2e5a33,0,-.09,57);for(let i=0;i<22;i++)box(W,.14,.01,1.6,0xf4ecd8,-1,-.005,15+i*4);for(const x of[-5.3,3.3])box(W,1.6,.1,88,0x9a979c,x,0,57);
for(let i=0;i<7;i++)for(const s of[-1,1]){const n=grp(W,-1+s*11,0,18+i*11);box(n,7,5,8,[0xa8604a,0xc7a06a,0x93513f,0xbcae94][(i*2+(s>0?1:0))%4],0,2.5,0);const r=add(n,new T.CylinderGeometry(.01,6.4,2.4,4),0x4d3e44,0,6.15,0);r.geometry.rotateY(.785);box(n,.1,2,1,[0xd3202f,0x3f7a5c,0x3b6fa8][i%3],-s*3.53,1,0);for(const[y,z,k]of[[1.5,-2.4,0],[1.5,2.4,1],[3.8,-2.4,1],[3.8,2.4,0]])box(n,.08,1.1,1.5,(i+k)%3?M(0xffd98a,{emissive:0xc98a30}):0x27406f,-s*3.53,y,z)}
for(const s of[-1,1]){const n=grp(W,3.7+s*13,0,5);box(n,7.5,5,10,s>0?0xb98f6a:0x93513f,0,2.5,0);const r=add(n,new T.CylinderGeometry(.01,7,2.3,4),0x4d3e44,0,6.1,0);r.geometry.rotateY(.785)}
for(let i=0;i<8;i++){const s=i%2?1:-1,p=grp(W,-1+s*4.1,0,15+i*9);cyl(p,.05,.07,4.6,0x3a3f4a,0,2.3,0,8);ball(p,.2,M(0xffe6ae,{emissive:0xffc860}),-s*.5,4.6,0,1.4,.5,1)}
const mo=ball(W,2.4,new T.MeshBasicMaterial({color:0xfff6d8}),-24,30,74);const m2=ball(W,2.2,new T.MeshBasicMaterial({color:0xfff6d8}),16,24,-60);
{const sp=[];for(let i=0;i<420;i++){const a=i*2.4,r=95;sp.push(Math.cos(a)*r,12+(i*37%70),20+Math.sin(a)*r)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(sp,3));const p=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:.45}));p.userData.live=1;W.add(p)}
}
bake(W);
/* ---- Grandad's motorbike ---- */
function motorbike(){const b=new T.Group(),red=0xb3202c,cr=0xcfd5da,bk=0x1b1c21;for(const z of[-.68,.72]){const t=add(b,new T.TorusGeometry(.27,.075,12,28),bk,0,.34,z);t.rotation.y=1.57;const r=cyl(b,.2,.2,.05,cr,0,.34,z,20);r.rotation.z=1.57}
 ball(b,.2,red,0,.86,.14,.85,.72,1.5);box(b,.03,.012,.5,0xffc53d,0,1.0,.14);box(b,.24,.09,.62,bk,0,.8,-.4);box(b,.2,.32,.42,0x5a5f68,0,.5,0);for(let i=0;i<4;i++)box(b,.27,.02,.34,cr,0,.42+i*.07,.02);
 for(const s of[-1,1]){const e=cyl(b,.035,.045,.95,cr,s*.17,.32,-.35);e.rotation.x=1.57;const f=cyl(b,.022,.022,.75,cr,s*.1,.68,.6);f.rotation.x=-.32;const k=cyl(b,.026,.026,.15,bk,s*.36,1.12,.32);k.rotation.z=1.57;const mr=cyl(b,.008,.008,.18,cr,s*.27,1.21,.36);ball(b,.055,cr,s*.29,1.31,.36,1.1,.75,.3)}
 const br=cyl(b,.015,.015,.75,cr,0,1.11,.35);br.rotation.z=1.57;ball(b,.11,M(0xfff2c4,{emissive:0xffd76a}),0,.96,.62);const fe=add(b,new T.TorusGeometry(.33,.03,6,16,2),red,0,.36,.72);fe.rotation.set(0,1.57,0);fe.scale.z=3.2;box(b,.14,.07,.04,M(0xd3202f,{emissive:0x8a0f18}),0,.8,-.74);return bake(b)}
