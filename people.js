/* Shared 3D helpers and the two characters. Everything is drawn in code: no photos are included. */
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
const mats={},M=(c,o)=>o?new T.MeshPhongMaterial({color:c,shininess:0,...o}):(mats[c]=mats[c]||Object.assign(new T.MeshPhongMaterial({color:c,shininess:4}),{plain:1}));
const baked=new T.MeshPhongMaterial({vertexColors:true,shininess:4});
function add(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,typeof m==='number'?M(m):m);o.position.set(x,y,z);p.add(o);return o}
const box=(p,w,h,d,m,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(p,a,b,h,m,x,y,z,n=16)=>add(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z);
const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1,n=16)=>{const o=add(p,new T.SphereGeometry(r,n,Math.ceil(n*.7)),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const grp=(p,x=0,y=0,z=0,ry=0)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g};
function tex(w,h,f,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
/* join all still parts of a group into a few meshes, so the headset runs smoothly */
function bake(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),b=new Map(),del=[];
 (function walk(o){for(const c of o.children){if(c.userData.live)continue;if(c.isMesh){const plain=c.material.plain,k=plain?baked:c.material;if(!b.has(k))b.set(k,[]);b.get(k).push([c,plain&&c.material.color]);del.push(c)}walk(c)}})(root);
 for(const[m,list]of b){const P=[],N=[],U=[],C=[];for(const[o,col]of list){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array;for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<u.length;i++)U.push(u[i]);if(col)for(let i=0;i<p.length;i+=3)C.push(col.r,col.g,col.b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));if(C.length)g.setAttribute('color',new T.Float32BufferAttribute(C,3));const o=new T.Mesh(g,m);o.userData.live=1;root.add(o)}
 del.forEach(o=>o.parent.remove(o));return root}

const HR=.15,HS=[.93,1.14,.98];
const onHead=(ph,th,r=HR)=>{ph*=Math.PI/180;th*=Math.PI/180;return V(-Math.cos(ph)*Math.sin(th)*r*HS[0],Math.cos(th)*r*HS[1],Math.sin(ph)*Math.sin(th)*r*HS[2])};
function person(gran){
 const g=new T.Group(),body=grp(g),skin=gran?0xf6c6a8:0xf5bb9d;
 const legs=[-1,1].map(s=>{const l=grp(g,s*(gran?.095:.105),.86,0),je=gran?0x3d5680:0x2f4263;cyl(l,.095,.07,.76,je,0,-.4,0);ball(l,.1,gran?0xc5384a:0x7b4a2a,0,-.8,.05,.8,.55,1.45);if(!gran)ball(l,.06,0xf1e6cf,0,-.765,0,1.25,.4,1.2);return bake(l)});
 const prof=(gran?[[.16,.8],[.215,.86],[.225,.98],[.2,1.12],[.215,1.26],[.2,1.36],[.13,1.435],[.06,1.46]]:[[.17,.82],[.225,.88],[.262,1.02],[.265,1.14],[.255,1.28],[.225,1.4],[.14,1.475],[.07,1.5]]);
 const pts=prof.map(p=>new T.Vector2(...p)),sp=new T.SplineCurve(pts).getPoints(20),sz=.74;
 const lathe=(m,k,a,l)=>{const o=add(body,new T.LatheGeometry(sp.map(p=>new T.Vector2(p.x+k,p.y)),l>6?28:16,a,l),m);o.scale.z=sz;return o};
 if(gran){
  lathe(new T.MeshPhongMaterial({color:0xffffff,shininess:0,side:T.DoubleSide,map:tex(256,8,(c,w,h)=>{c.fillStyle='#d3202f';c.fillRect(0,0,w,h);c.fillStyle='#b01526';for(let i=0;i<w;i+=8)c.fillRect(i,0,2.5,h)},4,1)}),0,0,6.2832);
  lathe(new T.MeshPhongMaterial({color:0xffffff,shininess:10,transparent:true,side:T.DoubleSide,map:tex(512,512,(c,w)=>{ /* neckline, necklace, buttons */
   c.fillStyle='#f3bd9d';c.beginPath();c.moveTo(118,0);c.lineTo(150,168);c.quadraticCurveTo(256,186,362,168);c.lineTo(394,0);c.fill();c.strokeStyle='#a51222';c.lineWidth=9;c.stroke();
   c.fillStyle='#bd1829';c.fillRect(322,170,44,342);for(const y of[196,275,354,433]){c.fillStyle='#8c6420';c.beginPath();c.arc(344,y+2,13,0,7);c.fill();c.fillStyle='#ecc163';c.beginPath();c.arc(344,y,11,0,7);c.fill()}
   c.strokeStyle='#bfc4cb';c.lineWidth=5;c.beginPath();c.moveTo(172,0);c.quadraticCurveTo(200,96,256,104);c.quadraticCurveTo(312,96,340,0);c.stroke();
   for(let i=0;i<9;i++){const a=(i-4)/4;c.fillStyle=['#8f98a3','#e4e8ec','#b23a4a'][i%3];c.beginPath();c.arc(256+a*42,103-a*a*14,8,0,7);c.fill()}
   c.strokeStyle='#dfe4ea';c.lineWidth=6;c.beginPath();c.moveTo(256,152);c.bezierCurveTo(222,130,232,108,256,122);c.bezierCurveTo(280,108,290,130,256,152);c.stroke()})}),.004,-.95,1.9);
 }else{
  lathe(new T.MeshPhongMaterial({color:0x17181d,shininess:4,side:T.DoubleSide}),0,0,6.2832);
  lathe(new T.MeshPhongMaterial({color:0xffffff,shininess:4,transparent:true,side:T.DoubleSide,map:tex(512,512,(c,w,h)=>{
   c.fillStyle='#f0b08f';c.beginPath();c.moveTo(130,0);c.quadraticCurveTo(256,150,382,0);c.fill();c.strokeStyle='#2c2e36';c.lineWidth=10;c.stroke();
   c.strokeStyle='#dcae4e';c.lineWidth=5;c.beginPath();c.moveTo(160,0);c.quadraticCurveTo(256,118,352,0);c.stroke();
   c.fillStyle='#e9eef2';c.textAlign='center';c.font='900 78px Impact,"Arial Narrow",sans-serif';c.fillText('HOW MANY',256,238,300);c.font='900 74px Impact,"Arial Narrow",sans-serif';c.fillText('MOTORCYCLES',256,316,330);
   c.fillStyle='#17181d';for(let i=0;i<170;i++)c.fillRect(80+(i*97%350),165+(i*53%160),2+i%5,2+i%3)})}),.004,-.95,1.9)
 }
 const sh=gran?1.33:1.375,sx=gran?.215:.25;
 const arms=[-1,1].map(s=>{const a=grp(g,s*sx,sh,0);body.add(a);const slv=gran?0xcb1d2d:0x17181d;ball(a,gran?.075:.09,slv,0,-.01,0);
  if(gran){cyl(a,.066,.05,.5,slv,0,-.25,0);cyl(a,.054,.054,.04,0xa51222,0,-.49,0)}else{cyl(a,.085,.088,.22,slv,0,-.11,0);cyl(a,.058,.045,.36,skin,0,-.35,0)}
  ball(a,.052,skin,0,-.56,0,.75,1.2,1);ball(a,.02,skin,-s*.02,-.545,.045,1,1.6,1);if(gran&&s>0){const r=add(a,new T.TorusGeometry(.017,.006,6,14),0xe0ac3f,0,-.6,.03);r.rotation.x=1.57}
  bake(a);a.userData.live=1;a.rotation.z=s*(gran?.13:.17);return a});
 cyl(body,gran?.052:.07,gran?.062:.085,.13,skin,0,gran?1.48:1.515,0);

 /* ---- head ---- */
 const h=grp(body,0,gran?1.63:1.675,.012);h.userData.live=1;h.scale.setScalar(gran?1.08:1.14);
 const jaw=o=>{const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const t=Math.max(0,-p.getY(i)/HR),k=gran?.05:.11,f=1+k*Math.sin(Math.min(1,t*1.15)*Math.PI*.8)*1.1;p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*(1+(f-1)*.55))}o.geometry.computeVertexNormals();return o};
 jaw(ball(h,HR,skin,0,0,0,...HS,44));if(!gran)ball(h,.1,skin,0,-.135,-.03,1.05,.75,1,24);
 for(const s of[-1,1]){ball(h,.034,skin,s*.139,-.012,-.005,.45,1.15,.8);ball(h,.02,0xe28f77,s*.146,-.012,.004,.4,1.1,.7);
  const p=onHead(90+s*23,80,HR*.95),e=grp(h,p.x,p.y,p.z);e.rotation.y=s*.26;ball(e,.029,0xfdfbf6,0,0,0,1.12,.82,.7);ball(e,.0145,gran?0x6f8468:0x6a8aa0,-s*.001,.001,.0118,1,1,.7);ball(e,.0075,0x14100f,-s*.001,.001,.0195,1,1,.5);ball(e,.0034,0xffffff,.004,.007,.0232);
  const lid=add(e,new T.SphereGeometry(.0305,20,8,0,6.2832,0,1.02),gran?0xecb094:0xe9a88b);lid.scale.set(1.13,.86,.8);lid.rotation.set(.12,0,-s*(gran?.06:.12));const low=add(e,new T.SphereGeometry(.0302,18,8,0,6.2832,2.3,.85),skin);low.scale.set(1.13,.86,.8);low.rotation.x=-.05;
  const q=onHead(90+s*23,gran?61:60,HR*1.0),n=gran?1:3;for(let i=0;i<n;i++){const b=ball(h,gran?.032:.019,gran?0xb98d62:[0xb9b2a8,0xa8a198,0xc9c3ba][i],q.x+s*(i-(n-1)/2)*.019,q.y-(i===2?.005:0),q.z-(i*.006)+.002,gran?1:1.1,.14+(gran?0:.18),.3);b.rotation.set(0,s*.38,-s*(gran?.12:.08))}}
 /* nose */
 ball(h,.017,skin,0,.004,.143,.72,1.9,.7);ball(h,gran?.0195:.023,gran?0xf1b196:0xe9a088,0,-.026,.153,1.02,.85,.85);for(const s of[-1,1])ball(h,gran?.0115:.0135,gran?0xefae93:0xe69b83,s*(gran?.0155:.0185),-.029,.145,1,.85,1);
 /* painted face: rosy cheeks, smile, laugh lines */
 const fc=jaw(add(h,new T.SphereGeometry(HR*1.006,40,30,35*Math.PI/180,110*Math.PI/180,45*Math.PI/180,95*Math.PI/180),new T.MeshPhongMaterial({color:0xffffff,shininess:6,transparent:true,map:tex(512,512,(c)=>{
  const bl=(x,y,r,a,col='226,84,78')=>{const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.fillRect(0,0,512,512)};
  bl(120,300,105,gran?.42:.6);bl(392,300,105,gran?.42:.6);if(!gran){bl(256,60,150,.22);}
  const ln=(a,w,...p)=>{c.strokeStyle=`rgba(150,72,56,${a})`;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(...p.slice(2));c.stroke()};
  for(const s of[-1,1]){const X=x=>256+s*x;ln(.42,5,X(66),290,X(128),325,X(134),392);ln(.3,3.5,X(168),190,X(190),194,X(206),184);ln(.3,3.5,X(168),202,X(188),212,X(202),212);ln(.25,3.5,X(62),226,X(100),244,X(140),226)}
  if(!gran){ln(.28,4,170,62,256,48,342,62);ln(.22,4,190,34,256,24,322,34);ln(.3,3,246,120,250,136,246,150);ln(.3,3,266,120,262,136,266,150)}
  const y=gran?352:356,w=gran?112:104,sm=()=>{c.beginPath();c.moveTo(256-w,y-12);c.quadraticCurveTo(256,y+22,256+w,y-12);c.quadraticCurveTo(256+w*.55,y+(gran?74:62),256,y+(gran?76:64));c.quadraticCurveTo(256-w*.55,y+(gran?74:62),256-w,y-12);c.closePath()};
  sm();c.fillStyle='#74262a';c.fill();c.save();sm();c.clip();c.fillStyle='#fbf3e2';c.beginPath();c.moveTo(256-w,y-20);c.lineTo(256+w,y-20);c.lineTo(256+w,y-4);c.quadraticCurveTo(256,y+112,256-w,y-4);c.fill();c.strokeStyle='rgba(150,120,95,.35)';c.lineWidth=2;for(let i=-4;i<5;i++){c.beginPath();c.moveTo(256+i*19-9,y-20);c.lineTo(256+i*18-9,y+44);c.stroke()}c.restore();
  sm();c.strokeStyle=gran?'#cf6d69':'#cd7568';c.lineWidth=gran?9:7;c.lineJoin='round';c.stroke();ln(.35,4,226,470,256,480,286,470)})})));fc.scale.set(...HS);fc.renderOrder=1;
 /* hair */
 const tuft=(x,y,z,a,b,d,rx,ry,rz,c)=>{const o=ball(h,1,c,x,y,z,a,b,d,14);o.rotation.set(rx,ry,rz);return o};
 const strands=(cols,grey)=>new T.MeshPhongMaterial({color:0xffffff,shininess:22,specular:gran?0x4a3520:0x333333,side:T.DoubleSide,map:tex(512,256,(c,w,H)=>{c.fillStyle=cols[0];c.fillRect(0,0,w,H);for(let i=0;i<420;i++){c.globalAlpha=.35+(i%5)*.1;c.fillStyle=cols[i%cols.length];c.fillRect((i*137.5)%w,0,1+(i*7%4),H)}c.globalAlpha=1;if(grey){const q=c.createLinearGradient(0,0,0,H*.3);q.addColorStop(0,'rgba(205,194,178,.95)');q.addColorStop(1,'rgba(205,194,178,0)');c.fillStyle=q;c.fillRect(0,0,w,H*.3)}})});
  const sweep=(m,pts,w0,w1,th=.38)=>{const cv=new T.CatmullRomCurve3(pts.map(q=>V(...q))),n=22,G=new T.CylinderGeometry(1,1,1,12,n,true),q=G.attributes.position;for(let i=0;i<q.count;i++){const t=.5-q.getY(i),c=cv.getPoint(t),an=Math.atan2(q.getZ(i),q.getX(i)),tn=cv.getTangent(t),out=V(c.x,c.y*.6,c.z).normalize(),sd=V().crossVectors(tn,out).normalize(),w=(w0+(w1-w0)*t)*Math.sin(Math.min(1,.18+t*3)*1.57)*(t>.8?1-(t-.8)*3.5:1);c.addScaledVector(sd,Math.cos(an)*w).addScaledVector(out,Math.sin(an)*w*th);q.setXYZ(i,c.x,c.y,c.z)}G.computeVertexNormals();return add(h,G,m)};
 if(gran){const top=strands(['#bd8a50','#a87440','#d3a56a','#c79759','#b07c45'],1),H=strands(['#bd8a50','#a87440','#d3a56a','#c79759','#b07c45']);
  /* crown, parted slightly to one side */
  const cap=add(h,new T.SphereGeometry(.166,40,24,0,6.2832,0,1.86),top);cap.scale.set(1,1.12,1.02);cap.rotation.set(-.86,0,-.1);cap.position.set(0,.006,-.012);
  /* shoulder-length curtain, open at the face */
  const g2=new T.PlaneGeometry(1,1,72,16),p=g2.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=.5-p.getY(i),a=u*2*2.27,y=.075-v*(.355+.03*Math.cos(a*1.3)),r=.158+.028*Math.sin(Math.min(1,v*1.25)*2.6)+Math.sin(a*17)*.0032*v+(v>.85?-(v-.85)*.12:0);p.setXYZ(i,Math.sin(a)*r*.99,y,-Math.cos(a)*r*(Math.abs(a)>1.5?.9:.93)-.008)}g2.computeVertexNormals();add(h,g2,H);
  for(const s of[-1,1]){const x0=.022;sweep(H,[[x0,.168,.062],[s*.06+x0*.5,.142,.112],[s*.112,.08,.104],[s*.14,-.005,.072],[s*.152,-.1,.058]],.012,.034);sweep(H,[[x0,.176,.03],[s*.075+x0*.5,.15,.082],[s*.132,.07,.07],[s*.158,-.04,.048],[s*.164,-.17,.045],[s*.15,-.25,.05]],.014,.03);ball(h,.006,0xe3e7ec,s*.146,-.06,.03)}
 }else{const W=strands(['#f6f4ee','#e6e4dc','#ffffff','#d6d4cc','#fbfaf6']);
  const cap=add(h,new T.SphereGeometry(.163,40,24,0,6.2832,0,1.68),W);cap.scale.set(1.0,1.14,1.03);cap.rotation.x=-.8;cap.position.set(0,.01,-.014);
  /* full wavy top: broad locks swept across from a side parting, lifting at the front */
  for(let r=0;r<7;r++){const z=.122-r*.037,l=[.0,.022,.03,.028,.02,.008,0][r],e=r%2*.01;sweep(W,[[.098,.118+l*.4,z-.03],[.062,.166+l,z-.006+e],[.012,.18+l,z+.004],[-.045,.17+l*.9,z-e],[-.1,.128+l*.6,z-.022],[-.143,.062,z-.036-(r?0:.014)]],.026,.034,.6);
   sweep(W,[[.07,.158+l*.8,z-.01],[.108,.138+l*.6,z-.016+e],[.138,.09,z-.03],[.153,.035,z-.045]],.02,.026,.6)}
  /* loose wisps on the forehead */
  sweep(W,[[.05,.165,.1],[.03,.15,.13],[-.01,.122,.143],[-.05,.112,.139]],.012,.02,.5);sweep(W,[[.045,.168,.1],[.07,.146,.122],[.092,.112,.118],[.108,.078,.104]],.012,.02,.5);sweep(W,[[-.02,.172,.1],[-.06,.146,.12],[-.098,.108,.108],[-.122,.066,.088]],.013,.022,.5);
  for(const s of[-1,1])for(let i=0;i<4;i++)sweep(W,[[s*.135,.1,.03-i*.035],[s*.156,.05,.022-i*.036],[s*.156,-.005-(i%2)*.012,.008-i*.036],[s*.146,-.05,-.008-i*.034]],.02,.022,.5);
  for(let i=0;i<8;i++){const x=(i-3.5)*.034,z=-.16+x*x*3.4;sweep(W,[[x*.9,.09,z+.006],[x,.03,z-.006],[x*1.02,-.03,z],[x,-.085-(i%2)*.012,z+.02]],.024,.024,.5)}
 }
 bake(h);bake(body);
 /* open mouth, shown only while talking */
 const mp=onHead(90,gran?113.5:114.5,HR*1.0),mo=grp(h,mp.x,mp.y,mp.z);mo.userData.live=1;mo.rotation.x=.4;ball(mo,.026,0x5a1a20,0,0,0);ball(mo,.017,0xd9696c,0,-.009,.012,1,.6,.8);mo.visible=false;g.mouth=mo;
 g.walk=(t,k=1)=>{const s=Math.sin(t)*.55*k;legs[0].rotation.x=s;legs[1].rotation.x=-s;arms[0].rotation.x=-s*.9;arms[1].rotation.x=s*.9;body.position.y=Math.abs(Math.cos(t))*.025*k;body.rotation.z=Math.sin(t)*.035*k};
 g.head=h;g.arms=arms;g.legs=legs;g.body=body;g.tall=gran?1.86:1.95;return g}
