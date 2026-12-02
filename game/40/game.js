/* PALO! — 6v6 barangay volleyball. Developed by Hanz Rodil. v2.2.18 (build 40). Built from src/ by build.sh */
(function(){
'use strict';
var GAME_VERSION='2.2.18',GAME_BUILD=40;
/* ===== src/core.js ===== */
/* PALO! — 6v6 barangay volleyball. Developed by Hanz Rodil. */
/* saves carried over from v2.0 (Android only, once) + update info from the app shell */
(function(){try{if(window.AndroidApp&&AndroidApp.takeMigration){var s=AndroidApp.takeMigration();if(s){var o=JSON.parse(s);for(var k in o)if(localStorage.getItem(k)===null)localStorage.setItem(k,o[k])}}}catch(e){}})();
var D2R=Math.PI/180,$=function(s){return document.querySelector(s)};
function cl(v,a,b){return Math.max(a,Math.min(b,v))}
function lerp(a,b,k){return a+(b-a)*k}
function rnd(a,b){return a+Math.random()*(b-a)}
function chance(p){return Math.random()<p}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function angTo(a,b,k){var d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+d*k}
function frac(x){return ((x%1)+1)%1}

/* ---------- renderer / scene ---------- */
var app=$('#app'),glc=$('#gl'),hud=$('#hud'),o=hud.getContext('2d');
var R=new THREE.WebGLRenderer({canvas:glc,antialias:true,powerPreference:'high-performance'});R.setClearColor('#f7f6f3');
var scene=new THREE.Scene();scene.fog=new THREE.Fog('#f7f6f3',34,80);
var cam=new THREE.PerspectiveCamera(50,9/13,.1,200);
scene.add(new THREE.HemisphereLight('#ffffff','#9a9a9a',.72));var dl=new THREE.DirectionalLight('#ffffff',.72);dl.position.set(-4,8,5);scene.add(dl);
var GRAD=(function(){var d=new Uint8Array([105,105,105,255,185,185,185,255,255,255,255,255]);var t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
var TOONS={};function toon(c){return new THREE.MeshToonMaterial({color:c,gradientMap:GRAD})}
var OL=new THREE.MeshBasicMaterial({color:0x111111,side:THREE.BackSide});
OL.onBeforeCompile=function(s){s.uniforms.ow={value:.0105};s.vertexShader='uniform float ow;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normal * ow;')};
var INK=new THREE.MeshBasicMaterial({color:0x111111});
var tmpV=new THREE.Vector3(),tmpM=new THREE.Matrix4();

/* floor + court lines + net (venue is in venue.js) */
var floor=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshBasicMaterial({color:'#f7f6f3'}));floor.rotation.x=-Math.PI/2;scene.add(floor);
var courtLines=new THREE.Group();scene.add(courtLines);
(function(){function L(w,d,x,z){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),INK);m.rotation.x=-Math.PI/2;m.position.set(x,.005,z);courtLines.add(m)}
 L(9.1,.05,0,-9);L(9.1,.05,0,9);L(.05,18,-4.5,0);L(.05,18,4.5,0);L(9,.05,0,-3);L(9,.05,0,3);L(9,.04,0,0)})();
var net=new THREE.Group();scene.add(net);
(function(){var c=document.createElement('canvas');c.width=1024;c.height=128;var g=c.getContext('2d');g.strokeStyle='#222';g.lineWidth=1.6;for(var x=0;x<1024;x+=13){g.beginPath();g.moveTo(x,0);g.lineTo(x,128);g.stroke()}for(var y=0;y<128;y+=13){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke()}
 var nm=new THREE.Mesh(new THREE.PlaneGeometry(9.5,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,side:THREE.DoubleSide,depthWrite:false}));nm.position.y=1.93;net.add(nm);
 var tg=new THREE.BoxGeometry(9.5,.07,.03),tape=new THREE.Mesh(tg,toon('#ffffff'));tape.add(new THREE.Mesh(tg,OL));tape.position.y=2.43;net.add(tape);var bg=new THREE.BoxGeometry(9.5,.035,.02),bt=new THREE.Mesh(bg,toon('#ffffff'));bt.add(new THREE.Mesh(bg,OL));bt.position.y=1.44;net.add(bt);
 [-4.75,4.75].forEach(function(x){var p=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.6,8),INK);p.position.set(x,1.3,0);net.add(p);var an=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1.2,6),toon('#d62828'));an.position.set(x>0?4.5:-4.5,2.9,0);net.add(an)})})();
/* ball */
var BR=.13;var HIT={stop:0,shake:0,net:0},UPV=new THREE.Vector3(0,1,0);
var ballM=new THREE.Group();scene.add(ballM);
(function(){var g=new THREE.SphereGeometry(BR,20,14),m=new THREE.Mesh(g,toon('#ffffff'));m.add(new THREE.Mesh(g,OL));ballM.add(m);
 var sg=new THREE.TorusGeometry(BR,.009,4,28);for(var i=0;i<3;i++){var s=new THREE.Mesh(sg,INK);s.rotation.set(i*1.05,i*.7,0);m.add(s)}ballM.userData.m=m})();
var ballSh=new THREE.Mesh(new THREE.CircleGeometry(.15,16),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));ballSh.rotation.x=-Math.PI/2;scene.add(ballSh);

var TN=['MAPAYAPA','SAN ROQUE'],TS=['MPY','SRQ'];

/* ===== src/rig_body.js ===== */
/* ---------- geometry helpers ---------- */
var RIGQ=.65;/* tessellation scale for player meshes (performance) */
function ell(rx,ry,rz,ws,hs){var g=new THREE.SphereGeometry(1,Math.max(6,Math.round((ws||18)*RIGQ)),Math.max(4,Math.round((hs||12)*RIGQ)));g.scale(rx,ry,rz);return g}
function lathe(prof,zs,segs){var pts=prof.map(function(p){return new THREE.Vector2(Math.max(p[1],.0008),p[0])});var g=new THREE.LatheGeometry(pts,segs&&segs<8?segs:Math.max(8,Math.round((segs||18)*RIGQ)));if(zs&&zs!==1)g.scale(1,1,zs);if(segs&&segs<8){g=g.toNonIndexed();g.computeVertexNormals()}return g}

/* ---------- bodies ---------- */
/* ---------- rosters ---------- */
/* Brgy. Mapayapa (yours, customisable in My Team). pos: S setter, OH outside, MB middle, OPP opposite, L libero */
var BODIES=[
 {id:'jun',name:'Hanz',role:'Setter',pos:'S',H:1.81,sex:'m',hair:'spike',num:7,team:0,sh:.27,hip:.152,waist:.138,rib:.17,chest:.19,limb:.95,arm:.95,pads:0,sleeves:0,acc:{headband:1}},
 {id:'tala',name:'Ela',role:'Outside hitter',pos:'OH',H:1.80,sex:'f',hair:'pony',num:4,team:0,sh:.226,hip:.19,waist:.122,rib:.146,chest:.152,limb:1,arm:1,pads:1,sleeves:0},
 {id:'bogs',name:'Jolo',role:'Middle blocker',pos:'MB',H:1.97,sex:'m',hair:'buzz',num:11,team:0,sh:.285,hip:.152,waist:.14,rib:.178,chest:.2,limb:1.08,arm:1.1,pads:1,sleeves:0,acc:{wrist:1}},
 {id:'migs',name:'Migs',role:'Opposite',pos:'OPP',H:1.88,sex:'m',hair:'spike',num:9,team:0,sh:.28,hip:.152,waist:.14,rib:.175,chest:.196,limb:1.04,arm:1.06,pads:1,sleeves:0},
 {id:'rina',name:'Rina',role:'Outside hitter',pos:'OH',H:1.76,sex:'f',hair:'bun',num:12,team:0,sh:.226,hip:.19,waist:.122,rib:.146,chest:.152,limb:1,arm:1,pads:1,sleeves:0},
 {id:'paolo',name:'Paolo',role:'Middle blocker',pos:'MB',H:1.93,sex:'m',hair:'messy',num:14,team:0,sh:.282,hip:.152,waist:.14,rib:.176,chest:.198,limb:1.06,arm:1.08,pads:1,sleeves:0},
 {id:'ising',name:'Ica',role:'Libero',pos:'L',H:1.64,sex:'f',hair:'bun',num:1,team:2,sh:.232,hip:.198,waist:.13,rib:.15,chest:.156,limb:1.1,arm:1.04,pads:1,sleeves:1}];
/* Brgy. San Roque (CPU) */
var RIVALS=[
 {id:'r_dax',base:'jun',name:'Dax',role:'Setter',pos:'S',H:1.83,hair:'buzz',hairC:1,skin:3,num:3,team:1,eyes:'focused'},
 {id:'r_mara',base:'rina',name:'Mara',role:'Outside hitter',pos:'OH',H:1.82,hair:'long',hairC:4,skin:2,num:10,team:1,eyes:'determined'},
 {id:'r_tonyo',base:'paolo',name:'Tonyo',role:'Middle blocker',pos:'MB',hair:'messy',hairC:0,skin:4,num:15,team:1,eyes:'sharp',brows:'angry'},
 {id:'r_lyn',base:'tala',name:'Lyn',role:'Opposite',pos:'OPP',H:1.74,hair:'bob',hairC:5,skin:1,num:6,team:1,mouth:'smirk',eyes:'wink'},
 {id:'r_kiko',base:'migs',name:'Kiko',role:'Outside hitter',pos:'OH',H:1.86,hair:'spike',hairC:6,skin:2,num:8,team:1,acc:{},eyes:'big'},
 {id:'r_lito',base:'bogs',name:'Lito',role:'Middle blocker',pos:'MB',H:1.95,hair:'mohawk',hairC:3,skin:5,num:5,team:1,acc:{},eyes:'sleepy',mouth:'grin'},
 {id:'r_pia',base:'ising',name:'Pia',role:'Libero',pos:'L',num:2,team:3,hair:'pony',hairC:2,skin:3,sleeves:0,eyes:'happy'}];
var TEAMKEY='palo.team.v1',FIELDS=['name','num','hair','hairC','skin','eyes','brows','mouth','acc','pads','sleeves','stats','sp','shoeCut','shoeCol','sockCol','sockCol2','sockLen','sockDes','shoeCol2','shoeDes','padCol','accCol','handDes','handCol'],DEFAULTS={};
BODIES.forEach(function(b){b.acc=b.acc||{};var d={};FIELDS.forEach(function(f){d[f]=JSON.parse(JSON.stringify(b[f]===undefined?null:b[f]))});DEFAULTS[b.id]=d});
try{var saved=JSON.parse(localStorage.getItem(TEAMKEY)||'null');if(saved)BODIES.forEach(function(b){var o=saved[b.id];if(o)FIELDS.forEach(function(f){if(o[f]!==undefined&&o[f]!==null)b[f]=o[f]})})}catch(e){}
function saveTeam(){var o={};BODIES.forEach(function(b){o[b.id]={};FIELDS.forEach(function(f){o[b.id][f]=b[f]})});try{localStorage.setItem(TEAMKEY,JSON.stringify(o))}catch(e){}}
function bodyOf(id){return BODIES.filter(function(b){return b.id===id})[0]}
RIVALS=RIVALS.map(function(r){var b=Object.assign({},DEFAULTS[r.base]?BODIES.filter(function(x){return x.id===r.base})[0]:{},r);
 var src=BODIES.filter(function(x){return x.id===r.base})[0];['sh','hip','waist','rib','chest','limb','arm','sex','pads','sleeves'].forEach(function(k){if(r[k]===undefined)b[k]=src[k]});
 if(r.H===undefined)b.H=src.H;b.acc=r.acc||{};b.hairC=r.hairC||0;b.skin=r.skin||0;b.eyes=r.eyes||'round';b.brows=r.brows||'normal';b.mouth=r.mouth||'line';b.shoeCut='mid';b.shoeCol=null;b.stats=null;return b});
var KIT=[{jersey:'#d62828',trim:'#ffffff',shorts:'#1c1c1c',num:'#ffffff',pad:'#222222',shoe:'#ffffff',sleeve:'#222222'},
 {jersey:'#1f4fb4',trim:'#ffffff',shorts:'#ffffff',num:'#ffffff',pad:'#f0f0f0',shoe:'#1c1c1c',sleeve:'#f0f0f0'},
 {jersey:'#f2c230',trim:'#111111',shorts:'#1c1c1c',num:'#111111',pad:'#222222',shoe:'#ffffff',sleeve:'#1c1c1c'},
 {jersey:'#ffffff',trim:'#1f4fb4',shorts:'#1f4fb4',num:'#1f4fb4',pad:'#1f4fb4',shoe:'#1c1c1c',sleeve:'#1f4fb4'}];
var SKINS=['#f6f3ee','#e6dccd','#cdbca4','#a8937b','#8a6e55','#5e4636'],HAIRC=['#151515','#555555','#d8d8d8','#d62828','#5b3a22','#d9732b','#e9c766'];
var JN=['pelvis','spine','chest','neck','head','shL','elL','wrL','shR','elR','wrR','hipL','knL','anL','hipR','knR','anR'];
var ALL=[];

function numTex(n,col){var c=document.createElement('canvas');c.width=200;c.height=256;var g=c.getContext('2d'),txt=String(n),sz=236;g.font=sz+'px Bangers, Impact, sans-serif';var w=g.measureText(txt).width;if(w>176){sz=sz*176/w;g.font=sz+'px Bangers, Impact, sans-serif'}
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';var ink=col!=='#111111'&&col!=='#ffffff';if(ink){g.lineWidth=12;g.strokeStyle='#111';g.strokeText(txt,100,138)}g.fillStyle=col;g.fillText(txt,100,138);var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}

/* ---------- strand hair: tapered flat locks that follow the skull (approved prototype) ---------- */
var STROL=new THREE.MeshBasicMaterial({color:0x111111,side:THREE.BackSide});STROL.onBeforeCompile=function(s){s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normal * .0075;')};
var HRAD=[.049,.066,.058],HCEN=[0,.056,.006];
function hSk(d,k,H){return new THREE.Vector3((HCEN[0]+d.x*HRAD[0]*k)*H,(HCEN[1]+d.y*HRAD[1]*k)*H,(HCEN[2]+d.z*HRAD[2]*k)*H)}
function hDir(yaw,pit){var y=yaw*Math.PI/180,p=pit*Math.PI/180;return new THREE.Vector3(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p))}
function hSweep(y0,p0,y1,p1,bulge,flick,wob,H){var pts=[],n=6;for(var i=0;i<=n;i++){var t=i/n,yy=y0+(y1-y0)*t,pp=p0+(p1-p0)*t;var k=1.02+bulge*Math.sin(Math.min(1,t*1.15)*Math.PI*.9)+(t>.7?flick*(t-.7):0);var w=wob?Math.sin(t*Math.PI*2.2)*wob:0;pts.push(hSk(hDir(yy+w*40,pp),k,H))}return pts}
function hLock(pts,w,th,mat,H){var hc=new THREE.Vector3(HCEN[0]*H,HCEN[1]*H,HCEN[2]*H),cv=new THREE.CatmullRomCurve3(pts),N=14,S=7,pos=[],idx=[];
 for(var i=0;i<=N;i++){var t=i/N,p=cv.getPoint(t),tg=cv.getTangent(t).normalize();var nrm=p.clone().sub(hc).normalize();var sd=new THREE.Vector3().crossVectors(tg,nrm);if(sd.lengthSq()<1e-6)sd.set(1,0,0);sd.normalize();var n2=new THREE.Vector3().crossVectors(sd,tg).normalize();
  var ww=w*Math.pow(Math.sin(Math.PI*Math.min(1,t*1.1+.12)*.5),.6)*(1-Math.pow(t,2.6))+.0008,tt=th*(1-.6*t)+.0006;
  for(var j=0;j<S;j++){var a=j/S*Math.PI*2,cx=Math.cos(a)*ww,cy=Math.sin(a)*tt;pos.push(p.x+sd.x*cx+n2.x*cy,p.y+sd.y*cx+n2.y*cy,p.z+sd.z*cx+n2.z*cy)}}
 for(var i2=0;i2<N;i2++)for(var j2=0;j2<S;j2++){var a0=i2*S+j2,a1=i2*S+(j2+1)%S,b0=(i2+1)*S+j2,b1=(i2+1)*S+(j2+1)%S;idx.push(a0,b0,a1,a1,b0,b1)}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();var m=new THREE.Mesh(g,mat);m.add(new THREE.Mesh(g,STROL));return m}
function hRadial(a,p,len,lean,H){var d0=hDir(a,p),d1=hDir(a,p+4),up=new THREE.Vector3(0,lean,0);return [hSk(d0,1.0,H),hSk(d0,1.0+len*.45,H).add(up.clone().multiplyScalar(len*.06*H)),hSk(d1,1.0+len,H).add(up.clone().multiplyScalar(len*.35*H))]}
function hHang(a,p0,pEnd,drop,out,sway,H){var pts=[],n=5;for(var i=0;i<=n;i++){var t=i/n;pts.push(hSk(hDir(a,p0+(pEnd-p0)*t),1.03+.08*Math.sin(t*Math.PI*.9),H))}
 var last=pts[pts.length-1].clone();for(var j=1;j<=4;j++){var t2=j/4;pts.push(new THREE.Vector3(last.x*(1+out*t2)+Math.sin(t2*3+a)*sway*H,last.y-drop*H*t2,last.z*(1+out*.4*t2)))}return pts}
function bunAt(c,r,hm,g,H){for(var i=0;i<9;i++){var ph=i*.7,tilt=i*.5,pts=[];for(var k=0;k<=10;k++){var t=k/10,ang=ph+t*Math.PI*2.1,rr=r*(1-.35*t)*(.85+.15*Math.sin(i+k));var x=Math.cos(ang)*rr,y=Math.sin(ang)*rr*Math.cos(tilt),z=Math.sin(ang)*rr*Math.sin(tilt)*.8+(t-.5)*r*.5;pts.push(new THREE.Vector3(c.x+x,c.y+y,c.z+z))}
  var cv=new THREE.CatmullRomCurve3(pts);var tube=new THREE.TubeGeometry(cv,24,r*.34*(1-.25*(i%3)*.4),6,false);var m=new THREE.Mesh(tube,hm);m.add(new THREE.Mesh(tube,STROL));g.add(m)}}
function strandHair(hd,style,mat,H){
 var sk=function(d,k){return hSk(d,k,H)},dir=hDir,radial=function(a,p,len,lean){return hRadial(a,p,len,lean,H)},hang=function(a,p0,pe,drop,out,sway){return hHang(a,p0,pe,drop,out,sway,H)},sweep=function(a,b,c,d,len,e,f,g){return hSweep(a,b,c,d,e,f,g,H)};
 function L(p,w,t){hd.add(hLock(p,w*H,t*H,mat,H))}
 function nrm(a){a=((a%360)+360)%360;return a>180?a-360:a}
 function ring(n,endP,drift,bulge,flick,wob,w,th,off){for(var i=0;i<n;i++){var a=nrm(i*360/n+(off||0)+((i*37)%7)-3),ep=endP(a,i),dr=drift(a,i);var fl=typeof flick==='function'?flick(a,i):flick;L(hSweep(a,84,a+dr,ep,bulge(a,i),fl,wob,H),w,th)}}
 var fr=function(a){return Math.abs(a)<62},sd=function(a){return Math.abs(a)>=62&&Math.abs(a)<125};
 if(style==='sidepart'){
  /* neat side part: high hairline, volume swept back, thick temples, ears free, short tapered nape */
  var spEnd=function(a,i){var A=Math.abs(a),j=((i*7)%3)*2;if(A<40)return 56+j;if(A<75)return 56-(A-40)/35*46+j;if(A<105)return 22+j;if(A<150)return 22-(A-105)/45*30+j;return -26+j};
  var spBulge=function(a){var A=Math.abs(a);return (A<55?.19:A<150?.24:.16)+(a<0&&A<55?.03:0)};
  ring(46,spEnd,function(){return 0},spBulge,function(){return .25},.04,.034,.013,0);
  ring(22,function(a,i){return spEnd(a,i)+8},function(){return 0},function(a){return spBulge(a)+.03},function(){return .3},.04,.03,.012,4)}
 if(style==='messy'){ring(36,function(a,i){var l=((i*7)%5)/5;return fr(a)?36+l*20:sd(a)?20+l*20:-10+l*26},function(a,i){return ((i%3)-1)*34},function(a,i){return .13+(((i*7)%5)/5)*.05},function(a,i){return 1.5+(((i*7)%5)/5)*1.2},.1,.036,.0145,0);
  for(var i=0;i<12;i++){var a=nrm(i*30+11);L(hRadial(a,70+((i*5)%3)*5,.09,.8,H),.034,.016)}}
 if(style==='shag'){
  ring(34,function(a,i){var l=((i*7)%5)/5;return fr(a)?44+(((i*11)%5))*5:sd(a)?14+l*24:-18+l*30},function(a,i){return ((i%3)-1)*22},function(a,i){return .12+(((i*7)%5)/5)*.04},function(a,i){return 1.1+(((i*7)%5)/5)*.9},.1,.024,.0095,0);
  ring(16,function(a,i){return fr(a)?(60+((i*3)%3)*4):30},function(a,i){return ((i%2)?1:-1)*10},function(){return .14},function(){return .5},.1,.02,.009,5)}
 if(style==='wavy'){
  ring(26,function(a,i){return fr(a)?(48+((i*7)%4)*6):sd(a)?20:8+((i*5)%3)*8},function(a,i){return ((i%2)?1:-1)*20},function(){return .16},function(){return .35},.3,.03,.0125,0);
  ring(14,function(a,i){return fr(a)?(60+((i*3)%3)*4):34},function(a,i){return ((i%2)?1:-1)*16},function(){return .19},function(){return .3},.3,.026,.0115,6)}
 if(style==='spike'){ring(30,function(a,i){return fr(a)?54+(i%3)*4:sd(a)?38:-4},function(){return 0},function(){return .06},function(){return .3},0,.026,.009,3);
  for(var i=0;i<17;i++){var a=nrm(i*360/17+((i*37)%11)-5),p=58+((i*7)%4)*9;if(Math.abs(a)>140)p-=12;L(radial(a,p,.1+((i*5)%4)*.02,.45,1.0),.02,.011)}}
 if(style==='mohawk'){for(var i=0;i<12;i++){var t=i/11,p=64-t*68,ln=(i%2?.17:.13)-.03*Math.abs(t-.3);L(radial(((i%2)?2.5:-2.5),p,ln*.8,.5,1.0),.017,.014)}
  for(var i=0;i<9;i++){var t=i/8,p=62-t*60;[-1,1].forEach(function(sd){L(radial(sd*(9+(i%2)*4),p+3,.07,.4,1.0),.015,.01)})}
  ring(28,function(a,i){return fr(a)?66:sd(a)?60:30},function(){return 0},function(){return .03},function(){return .1},0,.016,.004,0)}
 if(style==='messy'){ring(36,function(a,i){var l=((i*7)%5)/5;return fr(a)?36+l*20:sd(a)?20+l*20:-10+l*26},function(a,i){return ((i%3)-1)*34},function(a,i){return .13+(((i*7)%5)/5)*.05},function(a,i){return 1.5+(((i*7)%5)/5)*1.2},.1,.022,.0095,0);
  for(var i=0;i<12;i++){var a=nrm(i*30+11);L(radial(a,70+((i*5)%3)*5,.09,.8,1.0),.02,.01)}}
 if(style==='buzz'){ring(44,function(a,i){return fr(a)?54+((i*7)%3)*3:sd(a)?38:0},function(){return 0},function(){return .075},function(){return .2},0,.032,.008,0)}
 if(style==='bob'){ring(34,function(a,i){return fr(a)?50+((i*7)%3)*3:-24+((i*5)%3)*4},function(a,i){return fr(a)?(a>0?10:-10):0},function(){return .12},function(){return .8},.05,.03,.0095,0)}
 if(style==='long'){for(var i=0;i<12;i++){var a=(i<6?1:-1)*(40+(i%6)*10);L(hang(a,72,34,.16+(i%2)*.02,.06,.006),.03,.011)}
  for(var i=0;i<30;i++){var a=nrm(i*12+((i*37)%7)-3);if(Math.abs(a)<50){L(sweep(a,82,a+(a>0?14:-14),(i%3)?52:46,0,.12,.4,0),.024,.009)}else{L(hang(a,82,Math.abs(a)>=120?10:30,.17+((i*5)%3)*.03,.12,.01),.034,.011)}}}
 if(style==='twin'){ring(22,function(a,i){return fr(a)?50:sd(a)?44:46},function(){return 0},function(){return .1},function(){return .3},.05,.026,.009,0);
  [-1,1].forEach(function(s){var anch=sk(dir(s*84,42),1.25);for(var i=0;i<8;i++){var o=(i-3.5)*.0045*H;var pts=[sk(dir(s*84,66),1.05),anch.clone().add(new THREE.Vector3(o*.3,0,0)),anch.clone().add(new THREE.Vector3(s*.03*H+o,-.04*H,.003*H*(i-4))),anch.clone().add(new THREE.Vector3(s*.04*H+o*2,-.09*H,.006*H*(i-4))),anch.clone().add(new THREE.Vector3(s*.05*H+o*2.5,-.15*H,.008*H*(i-4)))];L(pts,.02,.012)}
   var tie=new THREE.Mesh(new THREE.TorusGeometry(.014*H,.0045*H,6,12),toon('#d62828'));tie.position.copy(anch.clone().add(new THREE.Vector3(0,-.012*H,0)));tie.rotation.y=1.57;hd.add(tie)})}
 if(style==='bun'){ring(30,function(a,i){return fr(a)?50:sd(a)?38:48},function(a){return 0},function(){return .08},function(){return .25},.04,.026,.008,0);bunAt(sk(dir(180,60),1.35).add(new THREE.Vector3(0,.016*H,0)),.034*H,mat,hd,H)}
 if(style==='pony'){ring(30,function(a,i){return fr(a)?52:sd(a)?38:52},function(a){return 0},function(){return .08},function(){return .25},.04,.026,.008,0)}
 if(style==='knot'){ring(34,function(a,i){return fr(a)?(52+((i*5)%3)*4):sd(a)?70:70},function(){return 0},function(){return .1},function(){return .3},.04,.022,.008,0);
  var ctr=sk(dir(180,68),1.0).add(new THREE.Vector3(0,.05*H,0));bunAt(ctr,.03*H,mat,hd,H)}

 if(/^(spike|buzz|bun|pony|twin)$/.test(style)){for(var ni=0;ni<24;ni++){var na=nrm(98+ni*(164/23));L(hSweep(na,36,na,-6+((ni*5)%3)*3,.03,.1,0,H),.036,.013)}}
}
/* back print: surname above the number */
function nameTex(n,col){var c=document.createElement('canvas');c.width=512;c.height=96;var g=c.getContext('2d'),txt=String(n||'').toUpperCase(),sz=84;g.font=sz+'px Bangers, Impact, sans-serif';var w=g.measureText(txt).width+txt.length*6;if(w>470){sz=sz*470/w;g.font=sz+'px Bangers, Impact, sans-serif'}
 g.textAlign='center';g.textBaseline='middle';if('letterSpacing' in g)g.letterSpacing='6px';var ink=col!=='#111111'&&col!=='#ffffff';if(ink){g.lineJoin='round';g.lineWidth=8;g.strokeStyle='#111';g.strokeText(txt,256,52)}g.fillStyle=col;g.fillText(txt,256,52);var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
/* jersey designs drawn on a transparent overlay wrapped round the torso.
   Texture u: 0 = front centre, .25 = the player's left side, .5 = back centre, .75 = right side. v: 0 = waist, 1 = shoulders. */
var JPAT={sash:'Sash',panels:'Side panels',pinstripe:'Pinstripe',chevron:'Chevron',yoke:'Yoke',split:'Half & half',halftone:'Screentone'};
var JPATC={};
function jerseyPatTex(pat,col,trim){var key=pat+'|'+col+'|'+trim;if(JPATC[key])return JPATC[key];var c=document.createElement('canvas');c.width=512;c.height=256;var g=c.getContext('2d'),W=512,Hc=256;g.fillStyle=trim;g.strokeStyle=trim;
 function wrap(fn){[-W,0,W].forEach(function(dx){g.save();g.translate(dx,0);fn();g.restore()})}
 if(pat==='sash')wrap(function(){g.lineWidth=46;g.lineCap='butt';g.beginPath();g.moveTo(110,-10);g.lineTo(-110,Hc+10);g.stroke();g.beginPath();g.moveTo(146,-10);g.lineTo(366,Hc+10);g.stroke()});
 else if(pat==='panels'){g.fillRect(100,0,56,Hc);g.fillRect(356,0,56,Hc)}
 else if(pat==='pinstripe'){g.globalAlpha=.85;for(var x=0;x<W;x+=16)g.fillRect(x,0,3,Hc);g.globalAlpha=1}
 else if(pat==='chevron')wrap(function(){g.lineWidth=26;g.lineJoin='miter';[0,256].forEach(function(cx){g.beginPath();g.moveTo(cx-120,46);g.lineTo(cx,130);g.lineTo(cx+120,46);g.stroke()})});
 else if(pat==='yoke'){g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,64);for(var x2=W;x2>=0;x2-=32)g.lineTo(x2,(x2/32)%2?82:64);g.closePath();g.fill()}
 else if(pat==='split'){g.fillRect(0,0,256,Hc)}
 else if(pat==='halftone'){for(var y=8;y<Hc;y+=14)for(var x3=((y/14)|0)%2?7:0;x3<W;x3+=14){var r=Math.max(0,(y/Hc-.25))*8.5;if(r>.4){g.beginPath();g.arc(x3,y,r,0,6.283);g.fill()}}}
 var tx=new THREE.CanvasTexture(c);tx.anisotropy=4;tx.wrapS=THREE.RepeatWrapping;return JPATC[key]=tx}
function jerseyPatOf(spec,kit){var p=kit.pat;if((!p||p==='plain')&&!window.LGK&&typeof KITSET!=='undefined'){var K=KITSET[kitSide(spec.team)];if(K&&K.pat)p=K.pat}return p||'plain'}
var HANDS={
 classic:{pw:.02,ph:.038,pt:.011,py:-.037,fy:-.07,fl:[.04,.045,.042,.033],fx:[-.0145,-.0048,.0048,.0145],fr:[.0056,.0056,.0056,.0052],tr:.0068,tl:1},
 cartoon:{pw:.0215,ph:.031,pt:.0125,py:-.033,fy:-.062,fl:[.034,.038,.035,.028],fx:[-.0152,-.005,.005,.0152],fr:[.0068,.0068,.0066,.0062],tr:.0085,tl:.9},
 blocky:{box:1,pw:.021,ph:.024,pt:.0105,py:-.032,fy:-.058,fl:[.036,.04,.037,.03],fx:[-.0155,-.0052,.0052,.0155],fr:[.0072,.0072,.007,.0066],tr:.0075,tl:1},
 mitten:{pw:.0225,ph:.036,pt:.0135,py:-.036,fy:-.066,fl:[.038,.04,.038,.032],fx:[-.0105,-.0035,.0035,.0105],fr:[.0108,.0108,.0105,.0098],tr:.0095,tl:.95},
 glove3:{pw:.0215,ph:.031,pt:.0125,py:-.033,fy:-.062,fl:[.033,.036,.03],fx:[-.0125,0,.0125],fr:[.0095,.0095,.0088],tr:.0095,tl:.9}};
function lumHex(c){var n=parseInt(String(c).slice(1),16);return (.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255))/255}
function buildChar(spec,ghost){
 var H=spec.H,lb=spec.limb,ab=spec.arm,C={spec:spec,H:H,J:{},mk:[],root:new THREE.Group(),ghost:!!ghost,mats:{},hand:{}};
 var kit=KIT[spec.team];if(spec.kitOv)kit=Object.assign({},kit,spec.kitOv);
 var names=['skin','jersey','trim','shorts','hair','shoe','sock','sock2','shoe2','glove','pad','sleeve','acc','glass'];if(!kit.acc)kit=Object.assign({},kit,{acc:kit.trim});if(!kit.glass)kit=Object.assign({},kit,{glass:'#3a3a3a'});
 var base={skin:SKINS[spec.skin||0],hair:HAIRC[spec.hairC||0],sock:spec.sockCol||'#ffffff'};if(spec.shoeCol)base.shoe=spec.shoeCol;if(spec.padCol)base.pad=spec.padCol;if(spec.accCol)base.acc=spec.accCol;
 base.glove=spec.handCol||SKINS[spec.skin||0];base.sock2=spec.sockCol2||(spec.sockCol&&lumHex(spec.sockCol)>.6?'#111111':kit.trim||'#111111');var shc=base.shoe||kit.shoe;base.shoe2=spec.shoeCol2||(lumHex(shc)>.55?'#111111':'#ffffff');
 names.forEach(function(n){C.mats[n]=ghost?GHOST:toon(base[n]||kit[n])});
 C.baseCol=function(n){return base[n]||kit[n]};
 function add(par,geo,mn,x,y,z,noOl){var m=new THREE.Mesh(geo,typeof mn==='string'?C.mats[mn]:mn);m.position.set(x||0,y||0,z||0);if(!ghost&&!noOl)m.add(new THREE.Mesh(geo,OL));par.add(m);return m}
 function joint(par,n,x,y,z,ord){var g=new THREE.Group();g.position.set(x,y,z);g.rotation.order=ord||'XYZ';par.add(g);C.J[n]=g;return g}
 function mark(par,x,y,z){var m=new THREE.Object3D();m.position.set(x,y,z);par.add(m);C.mk.push(m);return m}
 var thL=.24*H,shL=.23*H,ank=.058*H,ua=.18*H,fa=.15*H;C.standHip=thL+shL+ank;C.ua=ua;C.fa=fa;
 var hipH=spec.hip/2*H,waH=spec.waist/2*H,riH=spec.rib/2*H,chH=spec.chest/2*H,shH=spec.sh/2*H,neckR=(spec.sex==='f'?.025:.03)*H,dz=spec.sex==='f'?.64:.66;
 var pel=joint(C.root,'pelvis',0,C.standHip,0,'YXZ');
 add(pel,lathe(spec.sex==='m'?[[-.064*H,0],[-.058*H,hipH*.45],[-.042*H,hipH*.74],[-.005*H,hipH*.86],[.035*H,hipH*.86],[.075*H,waH*1.0],[.09*H,0]]:[[-.07*H,0],[-.064*H,hipH*.55],[-.045*H,hipH*.86],[-.005*H,hipH*.97],[.035*H,hipH*.92],[.075*H,waH*1.02],[.09*H,0]],spec.sex==='m'?.64:.74),'shorts');
 mark(pel,0,-.07*H,0);
 var shortLen=spec.sex==='f'?.04*H:.15*H;var tm=spec.sex==='m'?.9:1;
 ['L','R'].forEach(function(s){var sd=s==='L'?1:-1,hp=joint(pel,'hip'+s,sd*hipH*.52,-.012*H,0,'XZY');
  add(hp,lathe(spec.sex==='m'?[[-shortLen-.002*H,0],[-shortLen,.055*H*lb],[-shortLen*.5,.057*H*lb],[-.01*H,.058*H*lb],[.02*H,.053*H*lb],[.03*H,0]]:[[-shortLen-.002*H,0],[-shortLen,.063*H*lb],[-.01*H,.066*H*lb],[.02*H,.06*H*lb],[.03*H,0]]),'shorts');
  /* thigh skin starts just inside the shorts hem: a full-height thigh poked its top cap out through the seat of the shorts when the hip flexed */
  var thP=[[-thL-.006*H,0],[-thL,.032*H*lb],[-thL*.85,.039*H*lb],[-thL*.55,.051*H*lb],[-thL*.25,.058*H*lb*tm],[-.02*H,.06*H*lb*tm]],y0=-shortLen+.014*H,thQ=[];
  for(var ti=0;ti<thP.length;ti++){if(thP[ti][0]<y0)thQ.push(thP[ti]);else{var a0=thP[ti-1],b0=thP[ti],f0=(y0-a0[0])/(b0[0]-a0[0]);thQ.push([y0,(a0[1]+(b0[1]-a0[1])*f0)*.97]);break}}
  thQ.push([y0+.006*H,0]);add(hp,lathe(thQ),'skin');
  var kn=joint(hp,'kn'+s,0,-thL,0);add(kn,ell(.03*H*lb,.032*H*lb,.032*H*lb),'skin');mark(kn,0,0,.032*H*lb);
  if(spec.pads)add(kn,lathe([[-.055*H,0],[-.05*H,.036*H*lb],[.02*H,.038*H*lb],[.03*H,0]],1.1),'pad');
  add(kn,lathe([[-shL-.004*H,0],[-shL,.019*H*lb],[-shL*.85,.021*H*lb],[-shL*.55,.034*H*lb],[-shL*.28,.041*H*lb],[-shL*.08,.034*H*lb],[0,.03*H*lb],[.012*H,0]]),'skin');
  var SHN=[[-shL-.004*H,.0],[-shL,.019*H*lb],[-shL*.85,.021*H*lb],[-shL*.55,.034*H*lb],[-shL*.28,.041*H*lb],[-shL*.08,.034*H*lb],[0,.03*H*lb]];
  function shinR(y){for(var q=1;q<SHN.length;q++){if(y<=SHN[q][0]+1e-9){var a0=SHN[q-1],b0=SHN[q],f=(y-a0[0])/(b0[0]-a0[0]||1);return a0[1]+(b0[1]-a0[1])*cl(f,0,1)}}return SHN[SHN.length-1][1]}
  function bandGeo(y0,y1,out){var n=4,pr=[];for(var q=0;q<=n;q++){var y=y0+(y1-y0)*q/n;pr.push([y,shinR(y)+out*H])}pr.unshift([y0,.0008]);pr.push([y1,.0008]);return lathe(pr)}
  var sl=spec.sockLen||'crew',stop=sl==='ankle'?-shL*.93:sl==='high'?-shL*.2:-shL*.7,sp0=[[-shL-.008*H,0],[-shL-.006*H,.02*H*lb]];
  for(var q=0;q<=6;q++){var y=-shL+(stop+shL)*q/6;sp0.push([y,shinR(y)+.0022*H])}sp0.push([stop,0]);add(kn,lathe(sp0),'sock');
  if(!ghost){var sd2=spec.sockDes||'plain',sh=stop+shL;
   if(sd2==='stripes'){[.12,.38].forEach(function(f){add(kn,bandGeo(stop-sh*f-.012*H,stop-sh*f,.0042),'sock2')})}
   else if(sd2==='hoops'){[.18,.42,.66,.9].forEach(function(f){if(sh*f<sh)add(kn,bandGeo(-shL+sh*f-.01*H,-shL+sh*f,.0042),'sock2')})}
   else if(sd2==='twotone'){add(kn,bandGeo(stop-sh*.5,stop,.0042),'sock2')}
   else if(sd2==='cuff'){add(kn,bandGeo(stop-.03*H,stop,.0045),'sock2')}
   }
  var an=joint(kn,'an'+s,0,-shL,0);var sg=ell(.031*H*lb,.031*H,.075*H,20,14),sp=sg.attributes.position;for(var vi=0;vi<sp.count;vi++){var yy=sp.getY(vi);if(yy<-.021*H)sp.setY(vi,-.021*H-(yy+.021*H)*.04)}sg.computeVertexNormals();add(an,sg,'shoe',0,-.035*H,.036*H);
  add(an,ell(.0238*H*lb,.026*H,.0255*H*lb),'sock',0,-.004*H,.001*H);
  if(!ghost&&spec.sockDes==='heel')add(an,ell(.0245*H*lb,.0265*H,.0135*H*lb),'sock2',0,-.006*H,-.0105*H,true);
  var cut=spec.shoeCut||'low',ct={low:-.009,mid:.025,high:.055}[cut],cr=cut==='high'?.0265:cut==='mid'?.0262:.0262;
  if(cut==='low')add(an,lathe([[-.04*H,0],[-.036*H,.029*H*lb],[-.018*H,.0285*H*lb],[(ct-.004)*H,cr*H*lb],[ct*H,(cr+.0012)*H*lb],[(ct+.0015)*H,0]],1.12),'shoe',0,0,.003*H);
  else{/* foot half rides the ankle (domed at the pivot so it turns inside itself); collar rides the shin so it can never cut through the leg */
   add(an,lathe([[-.04*H,0],[-.036*H,.029*H*lb],[-.018*H,.0285*H*lb],[-.006*H,.0262*H*lb],[.006*H,.02*H*lb],[.014*H,.009*H*lb],[.017*H,0]],1.12),'shoe',0,0,.003*H);
   add(kn,lathe([[-shL-.016*H,0],[-shL-.015*H,.0295*H*lb],[-shL-.004*H,.0298*H*lb],[-shL+(ct-.004)*H,(cr+.0008)*H*lb],[-shL+ct*H,(cr+.0018)*H*lb],[-shL+(ct+.0015)*H,0]],1.12),'shoe',0,0,.002*H);}
  if(!ghost){var sdz=spec.shoeDes||'plain';
   if(sdz==='stripe')[-1,1].forEach(function(sd){var m=add(an,ell(.0032*H,.011*H,.052*H,10,6),'shoe2',sd*.0315*H*lb,-.03*H,.034*H,true);m.rotation.x=-.18});
   else if(sdz==='toe')add(an,ell(.0285*H*lb,.0235*H,.026*H),'shoe2',0,-.047*H,.092*H,true);
   else if(sdz==='sole')add(an,ell(.0325*H*lb,.0075*H,.078*H),'shoe2',0,-.064*H,.036*H,true);
   else if(sdz==='heel')add(an,ell(.031*H*lb,.03*H,.026*H),'shoe2',0,-.038*H,-.02*H,true);
   else if(sdz==='strap')add(an,ell(.0325*H*lb,.0042*H,.014*H),'shoe2',0,-.0125*H,.048*H,true);
   else if(sdz==='tip'){add(an,ell(.0285*H*lb,.0235*H,.026*H),'shoe2',0,-.047*H,.092*H,true);add(an,ell(.031*H*lb,.03*H,.024*H),'shoe2',0,-.038*H,-.02*H,true)}}
  if(!ghost){var sc=new THREE.Color(base.shoe||kit.shoe),strC=(sc.r+sc.g+sc.b)/3>.55?'#111111':'#ffffff';
   [-1,1].forEach(function(sd){var st=new THREE.Mesh(ell(.002*H,.0042*H,.036*H,10,6),toon(strC));st.position.set(sd*.0305*H*lb,-.031*H,.03*H);st.rotation.x=-.42;an.add(st)});
   if(cut!=='low'){var rim=new THREE.Mesh(lathe([[(ct-.008)*H,0],[(ct-.007)*H,(cr+.0024)*H*lb],[(ct-.001)*H,(cr+.0024)*H*lb],[ct*H,0]],1.12),toon(strC));rim.position.set(0,-shL,.002*H);kn.add(rim)}}
  mark(an,0,-.0575*H,.105*H);mark(an,0,-.0575*H,-.032*H);});
 var sp=joint(pel,'spine',0,.07*H,0,'YXZ');
 add(sp,lathe([[-.04*H,0],[-.035*H,waH*1.02],[0,waH],[.06*H,(waH+riH)/2*1.03],[.12*H,riH],[.135*H,0]],dz),'jersey');
 add(sp,lathe([[-.04*H,0],[-.037*H,waH*1.07],[-.022*H,waH*1.06],[-.02*H,0]],dz),'trim');
 var ch=joint(sp,'chest',0,.12*H,0,'YXZ');
 add(ch,lathe([[-.025*H,0],[-.02*H,riH],[.04*H,chH],[.085*H,chH*1.02],[.11*H,shH*(spec.sex==='m'?.86:.8)],[.128*H,shH*(spec.sex==='m'?.6:.52)],[.14*H,neckR*1.35],[.145*H,0]],dz),'jersey');
 add(ch,lathe([[.124*H,0],[.127*H,neckR*1.6],[.137*H,neckR*1.45],[.14*H,0]],dz),'trim');
 if(kit.pat&&kit.pat!=='plain'||kit.crest&&kit.crest!=='none'){var CPz=[[-.025*H,0],[-.02*H,riH],[.04*H,chH],[.085*H,chH*1.02],[.11*H,shH*(spec.sex==='m'?.86:.8)]],rAt=function(y){for(var q=1;q<CPz.length;q++)if(y<=CPz[q][0]){var a0=CPz[q-1],a1=CPz[q],u=(y-a0[0])/(a1[0]-a0[0]);return a0[1]+(a1[1]-a0[1])*u}return CPz[CPz.length-1][1]},
  pband=function(y0,y1){var n=4,pr=[[y0,.0008]];for(var q=0;q<=n;q++){var y=y0+(y1-y0)*q/n;pr.push([y,rAt(y)*1.018])}pr.push([y1,.0008]);return lathe(pr,dz)};
  var PB={hoops:[[.0,.022],[.05,.072]],wide:[[.02,.078]],pin:[[.0,.01],[.026,.036],[.052,.062]]}[kit.pat];if(PB)PB.forEach(function(b){add(ch,pband(b[0]*H,b[1]*H),'trim',0,0,0,true)});
  if(kit.crest&&kit.crest!=='none'){var cg,cs=.017*H;if(kit.crest==='dot')cg=new THREE.CylinderGeometry(cs,cs,.004*H,14);else if(kit.crest==='diamond')cg=new THREE.BoxGeometry(cs*1.8,.004*H,cs*1.8);else{var sh2=new THREE.Shape(),pn=5;for(var q=0;q<pn*2;q++){var rr=q%2?cs*.45:cs*1.15,an2=q/(pn*2)*Math.PI*2+Math.PI/2;q?sh2.lineTo(Math.cos(an2)*rr,Math.sin(an2)*rr):sh2.moveTo(Math.cos(an2)*rr,Math.sin(an2)*rr)}cg=new THREE.ExtrudeGeometry(sh2,{depth:.004*H,bevelEnabled:false})}
   var cm=add(ch,cg,'trim',-.05*H,.07*H,rAt(.07*H)*dz*1.0,true);if(kit.crest==='star'){cm.rotation.x=0}else{cm.rotation.x=Math.PI/2;if(kit.crest==='diamond')cm.rotation.y=.78}}}
 mark(ch,0,.06*H,chH*dz);mark(ch,0,.12*H,-chH*dz*.8);
 if(spec.sex==='f'){[-1,1].forEach(function(sd){add(ch,ell(.028*H,.024*H,.016*H),'jersey',sd*.036*H,.058*H,chH*dz*.84,true)})}
 var jp=jerseyPatOf(spec,kit);C.pat=JPAT[jp]?jp:null;
 if(!ghost&&C.pat){/* design overlay on the spine + chest segments, just outside the shirt */
  var SPr=[[-.035*H,waH*1.02],[0,waH],[.06*H,(waH+riH)/2*1.03],[.12*H,riH]],CHr=[[-.02*H,riH],[.04*H,chH],[.085*H,chH*1.02],[.11*H,shH*(spec.sex==='m'?.86:.8)],[.124*H,shH*(spec.sex==='m'?.64:.56)]],y0=-.035*H,yr=.124*H+.12*H-y0,
   pm=new THREE.MeshToonMaterial({gradientMap:GRAD,map:jerseyPatTex(C.pat,kit.jersey,kit.trim),transparent:true,alphaTest:.5,depthWrite:true});C.patMat=pm;C.patTrim=kit.trim;
  var shell=function(pr,off){var g=new THREE.LatheGeometry(pr.map(function(q){return new THREE.Vector2(q[1]*1.016+.0012*H,q[0])}),24);g.scale(1,1,dz);var pa=g.attributes.position,uv=g.attributes.uv;for(var i=0;i<pa.count;i++)uv.setY(i,(pa.getY(i)+off-y0)/yr);return g};
  var m1=new THREE.Mesh(shell(SPr,0),pm),m2=new THREE.Mesh(shell(CHr,.12*H),pm);sp.add(m1);ch.add(m2)}
 if(!ghost){var nt=new THREE.MeshBasicMaterial({map:numTex(spec.num,kit.num),transparent:true});C.numMat=nt;C.numCol=kit.num;
  /* back print: number in the middle of the back, surname arched above it; bands follow the torso so they sit on the shirt */
  var shK=spec.sex==='m'?.86:.8,PRF=[[-.07*H,riH*.97],[-.02*H,riH],[.04*H,chH],[.085*H,chH*1.02],[.11*H,shH*shK],[.128*H,shH*(spec.sex==='m'?.6:.52)]],
   rAtP=function(y){for(var i=1;i<PRF.length;i++)if(y<=PRF[i][0]){var a0=PRF[i-1],b0=PRF[i];return a0[1]+(b0[1]-a0[1])*(y-a0[0])/(b0[0]-a0[0])}return PRF[PRF.length-1][1]},
   band=function(yc,hh,arc,mat){var g=new THREE.CylinderGeometry(1,1,hh,24,8,true,Math.PI-arc/2,arc),pa=g.attributes.position;for(var vi=0;vi<pa.count;vi++){var r=rAtP(yc+pa.getY(vi))*1.045+.002*H;pa.setX(vi,pa.getX(vi)*r);pa.setZ(vi,pa.getZ(vi)*r)}g.computeVertexNormals();g.scale(1,1,dz);var m=new THREE.Mesh(g,mat);m.position.set(0,yc,0);ch.add(m);return m};
  band(.006*H,.092*H,.86,nt);
  var nmt=new THREE.MeshBasicMaterial({map:nameTex(spec.name,kit.num),transparent:true});C.nameMat=nmt;band(.071*H,.028*H,1.5,nmt);
  var nf=new THREE.Mesh(new THREE.PlaneGeometry(.04*H,.051*H),nt);nf.position.set(.04*H,.09*H,chH*dz*.95+.004*H);ch.add(nf);}
 ['L','R'].forEach(function(s){var sd=s==='L'?1:-1,sh=joint(ch,'sh'+s,sd*(shH-.026*H),.104*H,0,'XZY');
  var slv=spec.sex==='f'?.035*H:.075*H;
  var dm=spec.sex==='m'?1.12:1;add(sh,ell(.035*H*ab*dm,.032*H*ab*dm,.033*H*ab*dm),'jersey',0,-.004*H,0);
  add(sh,lathe([[-slv-.002*H,0],[-slv,.036*H*ab*Math.max(dm,1.05)],[-.01*H,.042*H*ab*dm],[.012*H,.04*H*ab*dm],[.035*H,0]],1),'jersey');
  var am=spec.sleeves?'sleeve':'skin';
  var LP=(HANDS[spec.handDes||'blocky']||{}).box?6:0;add(sh,lathe([[-ua-.004*H,0],[-ua,.021*H*ab],[-ua*.6,.027*H*ab],[-ua*.3,.029*H*ab],[0,.03*H*ab],[.01*H,0]],0,LP),am);
  var el=joint(sh,'el'+s,0,-ua,0);add(el,ell(.021*H*ab,.022*H*ab,.021*H*ab),am);mark(el,0,0,-.02*H);
  add(el,lathe([[-fa-.003*H,0],[-fa,.015*H*ab],[-fa*.6,.02*H*ab],[-fa*.2,.024*H*ab],[0,.022*H*ab],[.008*H,0]],0,LP),am);
  var wr=joint(el,'wr'+s,0,-fa,0);
  var HD=HANDS[spec.handDes||'blocky']||HANDS.blocky,hmt='glove',pc=function(rx,ry,rz,w,h){return HD.box?new THREE.BoxGeometry(rx*2,ry*2,rz*2):ell(rx,ry,rz,w,h)};
  add(wr,pc(HD.pw*H,HD.ph*H,HD.pt*H,16,12),hmt,0,HD.py*H,.004*H);
  if(!ghost&&RIGQ>=.55){/* light hand articulation: the fingers are two bones (knuckle + tip, spread by x-scale), the thumb is two more. HANDS holds the look of each hand design */
   var FL=HD.fl,FX=HD.fx,La=.0215*H,fg1=new THREE.Group(),fg2=new THREE.Group();fg1.position.set(0,HD.fy*H,.004*H);wr.add(fg1);fg2.position.set(0,-La,0);fg1.add(fg2);
   FX.forEach(function(fx,i){var L1=FL[i]*H*.55,L2=FL[i]*H*.45,x=-sd*fx*H,rr=(HD.fr[i]||HD.fr[0])*H;add(fg1,pc(rr,L1/2+.002*H,rr*.92,10,8),hmt,x,-L1/2,0);add(fg2,pc(rr*.92,L2/2+.002*H,rr*.86,10,8),hmt,x,-(L1-La)-L2/2,0)});
   var t1=new THREE.Group();t1.position.set(sd*.017*H,-.024*H,.008*H);wr.add(t1);add(t1,pc(HD.tr*H*1.1,.012*H*HD.tl,HD.tr*H,10,8),hmt,0,-.01*H*HD.tl,0);
   var t2=new THREE.Group();t2.position.set(0,-.021*H*HD.tl,0);t1.add(t2);add(t2,pc(HD.tr*H*.95,.01*H*HD.tl,HD.tr*H*.9,10,8),hmt,0,-.009*H*HD.tl,0);
   C.fing=C.fing||{};C.fb=(C.fb||[]).concat([fg1,fg2,t1,t2]);C.fing[s]={g:[fg1,fg2],t:[t1,t2],sd:sd}}
  else add(wr,ell(.007*H,.018*H,.007*H),'skin',sd*.017*H,-.022*H,.011*H);
  C.hand[s]=mark(wr,0,-.05*H,0);mark(wr,0,-.088*H,0);});
 var nk=joint(ch,'neck',0,.125*H,-.004*H,'YXZ');add(nk,lathe([[-.01*H,0],[-.005*H,neckR*1.1],[.035*H,neckR],[.05*H,0]]),'skin');
 var hd=joint(nk,'head',0,.04*H,0,'YXZ');C.headJ=hd;
 add(hd,ell(.049*H,.066*H,.058*H,22,16),'skin',0,.056*H,.006*H);
 add(hd,ell(.033*H,.037*H,.036*H),'skin',0,.022*H,.02*H,true);
 mark(hd,0,.125*H,0);
 var eyes=spec.eyes||'round',brows=spec.brows||'normal',mouthS=spec.mouth||'line',acc=spec.acc||{},hair=spec.hair;
 if(!ghost){
  [-1,1].forEach(function(sd){add(hd,ell(.011*H,.015*H,.008*H),'skin',sd*.049*H,.052*H,0,true)});
  var fg=new THREE.SphereGeometry(1,28,16,Math.PI/2-.75,1.5,1.05,.8);fg.scale(.0495*H*1.012,.0665*H*1.012,.0585*H*1.012);
  var fm=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({map:faceTex(eyes,brows,spec.face),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));fm.position.set(0,.056*H,.006*H);fm.renderOrder=2;hd.add(fm);
  var nose=new THREE.Mesh(ell(.006*H,.01*H,.008*H),C.mats.skin);nose.position.set(0,.046*H,.068*H);hd.add(nose);
  var mg=new THREE.SphereGeometry(1,24,14,Math.PI/2-.7,1.4,Math.PI/2-.45,.9);mg.scale(.0335*H*1.03,.037*H*1.03,.037*H*1.03);
  var mm=new THREE.MeshBasicMaterial({map:mouthTex(mouthS,spec.face),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});var mmesh=new THREE.Mesh(mg,mm);mmesh.position.set(0,.024*H,.02*H);mmesh.renderOrder=2;hd.add(mmesh);
  C.mouth={mat:mm,rest:mouthTex(mouthS,spec.face),open:mouthTex(mouthS==='scream'||mouthS==='laugh'?mouthS:'shout',spec.face),isOpen:false};
  if(acc.glasses){var gm=new THREE.MeshBasicMaterial({color:'#111'});[-1,1].forEach(function(sd){var l=new THREE.Mesh(ell(.016*H,.011*H,.004*H,14,8),C.mats.glass);l.position.set(sd*.022*H,.059*H,.066*H);l.add(new THREE.Mesh(l.geometry,OL));hd.add(l)});
   var gb=new THREE.Mesh(new THREE.TorusGeometry(.058*H,.0026*H,4,28),gm);gb.rotation.x=Math.PI/2;gb.scale.set(1,1.12,1);gb.position.set(0,.06*H,.004*H);hd.add(gb)}
  if(acc.plaster){var pl=add(hd,new THREE.BoxGeometry(.022*H,.008*H,.004*H),toon('#ffffff'),.03*H,.04*H,.058*H);pl.rotation.set(0,.45,.35)}}
 /* hair */
 var strand=!ghost&&/^(sidepart|shag|wavy|messy|spike|mohawk|buzz|bob|long|twin|bun|pony|knot)$/.test(hair);
 var capAng=hair==='knot'?1.5:hair==='buzz'||hair==='mohawk'?1.75:hair==='bob'||hair==='long'||hair==='shag'?2.2:1.95;
 var cap=strand?add(hd,new THREE.SphereGeometry(1,24,14,0,Math.PI*2,0,.8).scale(.049*H*1.04,.066*H*1.05,.058*H*1.04),'hair',0,.056*H,.006*H,true):add(hd,new THREE.SphereGeometry(1,Math.round(24*RIGQ),Math.round(14*RIGQ),0,Math.PI*2,0,capAng).scale(.053*H,.071*H,.063*H),'hair',0,.06*H,-.004*H);cap.rotation.x=strand?-.45:hair==='bob'||hair==='long'||hair==='shag'?-.32:-.55;
 if(!ghost&&!strand&&/pony|bun|bob|twin|long/.test(hair)){[-1,0,1].forEach(function(i){var b=add(hd,ell(.022*H,.012*H,.012*H),'hair',i*.024*H,.098*H,.052*H);b.rotation.z=i*.4})}
 if(!strand&&hair==='bun')add(hd,ell(.03*H,.028*H,.03*H),'hair',0,.1*H,-.055*H);
 if(!strand&&hair==='twin')[-1,1].forEach(function(sd){var t=add(hd,ell(.02*H,.055*H,.02*H),'hair',sd*.062*H,.05*H,-.03*H);t.rotation.z=sd*.25});
 if(!strand&&hair==='long'){add(hd,ell(.056*H,.105*H,.026*H),'hair',0,-.005*H,-.064*H);[-1,1].forEach(function(sd){add(hd,ell(.014*H,.07*H,.03*H),'hair',sd*.052*H,.02*H,-.03*H)})}
 if(!strand&&hair==='bob')[-1,1].forEach(function(sd){add(hd,ell(.016*H,.04*H,.04*H),'hair',sd*.052*H,.04*H,-.004*H)});
 function spikes(n,fn){for(var i=0;i<n;i++){var r=fn(i),dir=r[0].normalize();var cn=add(hd,new THREE.ConeGeometry(r[1]*H,r[2]*H,6),'hair',dir.x*.055*H,.06*H+dir.y*.06*H,dir.z*.058*H);cn.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir)}}
 if(hair==='spike'&&!ghost&&!strand)spikes(11,function(i){var a=i/11*Math.PI*2,el=.55+(i%2)*.35;return [new THREE.Vector3(Math.cos(a)*Math.sin(el)*.9,Math.cos(el),Math.sin(a)*Math.sin(el)-.35),.02,.065]});
 if(hair==='mohawk'&&!ghost&&!strand)spikes(6,function(i){var el=-.2+i*.32;return [new THREE.Vector3(0,Math.cos(el),-Math.sin(el)*1.1),.016,.07]});
 if(hair==='messy'&&!ghost&&!strand)spikes(16,function(i){var a=i*2.39,el=.35+((i*7)%5)*.22;return [new THREE.Vector3(Math.cos(a)*Math.sin(el),Math.cos(el),Math.sin(a)*Math.sin(el)-.15),.017,.045]});
 function curls(n,fn){for(var i=0;i<n;i++){var q=fn(i),d=q[0].normalize(),sz=q[1];add(hd,ell(sz*H,sz*.85*H,sz*H,10,8),'hair',d.x*.058*H,.06*H+d.y*.068*H,d.z*.064*H)}}
 if(strand)strandHair(hd,hair,C.mats.hair,H);
 if(hair==='knot'&&!ghost&&!strand){/* top knot with a shaved undercut: sides are left bare, a tuft runs up to the bun */
  add(hd,ell(.032*H,.03*H,.032*H),'hair',0,.14*H,-.012*H);add(hd,ell(.016*H,.012*H,.016*H),'trim',0,.118*H,-.012*H);
  add(hd,ell(.03*H,.012*H,.05*H),'hair',0,.124*H,.012*H)}
 if(hair==='pony'&&!ghost){C.pony={anchor:mark(hd,0,.098*H,-.052*H),seg:.052*H,n:6,pts:[],prev:[],meshes:new THREE.Group()};C.mk.pop();
  for(var k=0;k<6;k++){var r=lerp(.024,.009,k/5)*H;var m=add(C.pony.meshes,ell(r*1.05,C.pony.seg*.62,r),'hair');C.pony.pts.push(new THREE.Vector3());C.pony.prev.push(new THREE.Vector3())}
  add(C.pony.meshes,ell(.016*H,.008*H,.016*H),'trim');C.pony.init=false;scene.add(C.pony.meshes)}
 if(!ghost&&acc.headband){var hb=add(hd,lathe([[-.008*H,0],[-.006*H,.06*H],[.006*H,.061*H],[.008*H,0]],1.12),'acc',0,.084*H,.004*H);hb.rotation.x=-.25}
 if(!ghost&&acc.forearm&&!spec.sleeves)['L','R'].forEach(function(sd){add(C.J['el'+sd],lathe([[-fa-.003*H,0],[-fa+.004*H,.0175*H*ab],[-fa*.6,.0228*H*ab],[-fa*.2,.0268*H*ab],[-.01*H,.025*H*ab],[-.006*H,0]]),'sleeve')});
 if(!ghost&&acc.wrist)['L','R'].forEach(function(sd){add(C.J['wr'+sd],lathe([[.002*H,0],[.004*H,.019*H*ab],[.028*H,.021*H*ab],[.03*H,0]]),'acc')});
 if(!ghost&&acc.ankle)['L','R'].forEach(function(sd){add(C.J['kn'+sd],lathe([[-shL-.004*H,0],[-shL,.026*H*lb],[-shL*.82,.027*H*lb],[-shL*.8,0]]),'pad')});
 if(!ghost&&acc.elbow)['L','R'].forEach(function(sd){add(C.J['el'+sd],lathe([[-.05*H,0],[-.045*H,.027*H*ab],[.012*H,.0305*H*ab],[.028*H,0]],1.1),'pad')});
 if(!ghost&&acc.kneebrace)['L','R'].forEach(function(sd){add(C.J['kn'+sd],lathe([[-.052*H,0],[-.048*H,.043*H*lb],[.028*H,.045*H*lb],[.04*H,0]],1.1),'sleeve')});
 if(!ghost&&acc.calf)['L','R'].forEach(function(sd){var kj=C.J['kn'+sd],y0=-shL*.86,y1=-shL*.18,pr=[[y0,.0008]];for(var q=0;q<=5;q++){var y=y0+(y1-y0)*q/5;pr.push([y,(function(y){var s=[[-shL,.019],[-shL*.85,.021],[-shL*.55,.034],[-shL*.28,.041],[-shL*.08,.034]];for(var i=1;i<s.length;i++)if(y<=s[i][0]){var f=(y-s[i-1][0])/(s[i][0]-s[i-1][0]);return (s[i-1][1]+(s[i][1]-s[i-1][1])*f)*H*lb+.0055*H}return .034*H*lb})(y)])}pr.push([y1,.0008]);add(kj,lathe(pr),'sleeve')});
 if(!ghost&&acc.tape){var tp=toon('#f4f1ea');['L','R'].forEach(function(sd){var w=C.J['wr'+sd];[.012,.026].forEach(function(o){var m=new THREE.Mesh(lathe([[o*H,0],[(o+.002)*H,.0215*H*ab],[(o+.011)*H,.0215*H*ab],[(o+.013)*H,0]]),tp);w.add(m);var o2=new THREE.Mesh(m.geometry,OL);m.add(o2)})})}
 if(!ghost&&acc.chain){var rg=new THREE.Mesh(new THREE.TorusGeometry(.036*H,.0034*H,6,18),C.mats.acc);rg.rotation.x=Math.PI/2+.25;rg.position.set(0,.018*H,.012*H);nk.add(rg);var pn=new THREE.Mesh(ell(.0065*H,.0085*H,.004*H),C.mats.acc);pn.position.set(0,-.012*H,.045*H);nk.add(pn)}
 if(!ghost&&acc.earring)[-1,1].forEach(function(sd){add(hd,ell(.0055*H,.0055*H,.0055*H),'acc',sd*.059*H,.036*H,.004*H,true)});
 if(!ghost&&acc.bandana){var bd=add(hd,lathe([[-.014*H,0],[-.01*H,.063*H],[.01*H,.064*H],[.014*H,0]],1.12),'acc',0,.086*H,.004*H);bd.rotation.x=-.25;var kt=add(hd,ell(.014*H,.014*H,.01*H),'acc',0,.09*H,-.066*H,true);add(hd,ell(.008*H,.026*H,.005*H),'acc',-.012*H,.064*H,-.072*H,true).rotation.z=.4;add(hd,ell(.008*H,.026*H,.005*H),'acc',.012*H,.064*H,-.072*H,true).rotation.z=-.4}
 /* shadow */
 C.shadow=new THREE.Mesh(new THREE.CircleGeometry(.42*H/1.8,20),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:ghost?0:.18,depthWrite:false}));C.shadow.rotation.x=-Math.PI/2;scene.add(C.shadow);
 optimizeChar(C);ALL.push(C);return C}

function setMouth(C,mo){if(!C.mouth)return;var open=mo>.15;if(open!==C.mouth.isOpen){C.mouth.isOpen=open;C.mouth.mat.map=open?C.mouth.open:C.mouth.rest;C.mouth.mat.needsUpdate=true}}
function setVisible(C,v){C.root.visible=v;C.shadow.visible=v&&!C.ghost;if(C.pony)C.pony.meshes.visible=v}
var accent=false;
var ACCOLS=[['Red','#d62828'],['Orange','#e8762c'],['Yellow','#e9c23a'],['Green','#2e9d5b'],['Teal','#1b9aa6'],['Blue','#2f62d8'],['Purple','#7a45c2'],['Pink','#e0569a'],['Gold','#b8903a']];
var KITSET={0:{on:0,col:'#d62828',parts:{trim:1,num:1,shorts:1,gear:1}},1:{on:0,col:'#2f62d8',parts:{trim:1,num:1,shorts:0,gear:1}}};
try{var ks=JSON.parse(localStorage.getItem('palo.kit.v1')||'null');if(ks)[0,1].forEach(function(t){if(ks[t])KITSET[t]=Object.assign(KITSET[t],ks[t])})}catch(e){}
function saveKit(){try{localStorage.setItem('palo.kit.v1',JSON.stringify(KITSET))}catch(e){}}
function kitSide(team){return team===1||team===3?1:0}
function applyKit(C){if(C.ghost)return;var kit=C.spec.kitOv?Object.assign({},KIT[C.spec.team],C.spec.kitOv):KIT[C.spec.team],K=window.LGK?{on:0,col:'#000',parts:{}}:KITSET[kitSide(C.spec.team)],on=K.on,P=K.parts,isLib=C.spec.team===2||C.spec.team===3;
 var use={trim:on&&P.trim,shorts:on&&P.shorts&&!isLib,sleeve:on&&P.gear,pad:on&&P.gear};
 ['trim','shorts','sleeve','pad'].forEach(function(n){C.mats[n].color.set(use[n]?K.col:kit[n])});C.mats.acc.color.set(C.spec.kitOv&&C.spec.kitOv.acc?C.spec.kitOv.acc:use.trim?K.col:kit.trim);if(C.recolor)C.recolor();
 var nc=on&&P.num?K.col:kit.num;if(nc!==C.numCol){C.numCol=nc;C.numMat.map=numTex(C.spec.num,nc);C.numMat.needsUpdate=true;if(C.nameMat){C.nameMat.map=nameTex(C.spec.name,nc);C.nameMat.needsUpdate=true}}
 if(C.patMat){var tc=use.trim?K.col:kit.trim;if(tc!==C.patTrim){C.patTrim=tc;C.patMat.map=jerseyPatTex(C.pat,kit.jersey,tc);C.patMat.needsUpdate=true}}}


/* ---------- cartoon face decals (drawn in ink) ---------- */
var FACES={},FACE_S=1,MOUTH_S=1;/* decal scale: bigger eyes/brows/mouth without changing the head */
/* per-player face tuning: values -5..5 (size, width, up/down, spacing) */
function fTune(f){f=f||{};var g=function(k){return +f[k]||0};return {es:1+g('es')*.08,ew:1+g('ew')*.08,ey:g('ey')*5,ex:g('ex')*5,bs:1+g('bs')*.07,bw:1+g('bw')*.07,by:g('by')*4,ms:1+g('ms')*.07,mw:1+g('mw')*.07,my:g('my')*5,key:JSON.stringify(f)}}
function faceTex(style,brows,ft){var T=fTune(ft),key=style+'|'+brows+'|'+FACE_S+'|'+T.key;if(FACES[key])return FACES[key];var c=document.createElement('canvas');c.width=512;c.height=256;var g=c.getContext('2d');
 g.lineCap='round';g.lineJoin='round';var INKC='#111',E=[[113,-1],[399,1]],cy=158;
 function scl(x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.283);g.fillStyle='#fff';g.fill();g.lineWidth=7;g.strokeStyle=INKC;g.stroke()}
 function pup(x,y,r,hl){g.beginPath();g.arc(x,y,r,0,6.283);g.fillStyle=INKC;g.fill();if(hl!==0){g.beginPath();g.arc(x-r*.35,y-r*.4,r*(hl||.32),0,6.283);g.fillStyle='#fff';g.fill()}}
 function lid(x,y,rx,ry,iy,oy,inner,pupFn){/* clip sclera below a lid line from inner (iy) to outer (oy) */
  g.save();g.beginPath();g.moveTo(x+inner*rx*1.4,iy);g.lineTo(x-inner*rx*1.4,oy);g.lineTo(x-inner*rx*1.4,y+ry*2);g.lineTo(x+inner*rx*1.4,y+ry*2);g.closePath();g.clip();
  scl(x,y,rx,ry);pupFn();g.restore();g.beginPath();g.moveTo(x+inner*rx*1.05,iy+(oy-iy)*.04);g.lineTo(x-inner*rx*1.05,oy-(oy-iy)*.04);g.lineWidth=9;g.strokeStyle=INKC;g.stroke()}
 function arcEye(x,y,w,up){g.beginPath();if(up)g.arc(x,y+14,w,Math.PI*1.15,Math.PI*1.85);else g.arc(x,y-14,w,Math.PI*.15,Math.PI*.85);g.lineWidth=9;g.strokeStyle=INKC;g.stroke()}
 function spiral(x,y){g.beginPath();for(var a=0;a<6*Math.PI;a+=.2){var r=3+a*2.2;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.lineWidth=5;g.strokeStyle=INKC;g.stroke()}
 function tear(x,y){g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-16,y+26,x-14,y+52,x,y+56);g.bezierCurveTo(x+14,y+52,x+16,y+26,x,y);g.fillStyle='#8fc3f0';g.fill();g.lineWidth=4;g.strokeStyle=INKC;g.stroke()}
 E.forEach(function(e){var x0=e[0],s=e[1],x=x0,inner=-s,rx=34,ry=44;g.save();g.translate(x0+s*T.ex,cy+T.ey);g.scale(1.22*FACE_S*T.es*T.ew,1.22*FACE_S*T.es);g.translate(-x,-cy);
  switch(style){
   case 'big':g.beginPath();g.ellipse(x,cy,24,36,0,0,6.283);g.fillStyle=INKC;g.fill();g.beginPath();g.arc(x-8,cy-14,9,0,6.283);g.arc(x+8,cy+12,4,0,6.283);g.fillStyle='#fff';g.fill();break;
   case 'sharp':g.beginPath();g.ellipse(x,cy,30,11,s*-.28,0,6.283);g.fillStyle=INKC;g.fill();break;
   case 'sleepy':g.beginPath();g.ellipse(x,cy+4,28,6,0,0,6.283);g.fillStyle=INKC;g.fill();break;
   case 'toon':scl(x,cy,rx,ry);pup(x+inner*6,cy+4,15);break;
   case 'wink':if(s<0){scl(x,cy,rx,ry);pup(x+inner*6,cy+4,15)}else arcEye(x,cy,30,true);break;
   case 'angry':lid(x,cy,rx,ry,cy-ry*.1,cy-ry*.85,inner,function(){pup(x+inner*8,cy+8,14)});break;
   case 'determined':lid(x,cy,rx,ry*.9,cy-ry*.45,cy-ry*.7,inner,function(){pup(x+inner*4,cy+4,10)});break;
   case 'bored':lid(x,cy,rx,ry,cy-4,cy-4,inner,function(){pup(x,cy+16,14)});break;
   case 'tired':lid(x,cy,rx,ry,cy+2,cy-8,inner,function(){pup(x,cy+18,13)});g.beginPath();g.arc(x,cy+30,26,Math.PI*.2,Math.PI*.8);g.lineWidth=4;g.strokeStyle=INKC;g.stroke();break;
   case 'sad':lid(x,cy,rx,ry,cy-ry*.85,cy-ry*.05,inner,function(){pup(x+inner*3,cy+16,14)});break;
   case 'teary':lid(x,cy,rx,ry,cy-ry*.8,cy-ry*.15,inner,function(){pup(x+inner*3,cy+12,17,.45)});tear(x-s*8,cy+40);break;
   case 'shocked':scl(x,cy,rx+4,ry+6);pup(x,cy,6,0);break;
   case 'suspicious':if(s<0)lid(x,cy,rx,ry,cy+2,cy-6,inner,function(){pup(x+inner*10,cy+16,13)});else{scl(x,cy,rx,ry);pup(x+inner*10,cy+6,13)}break;
   case 'happy':arcEye(x,cy,30,true);break;
   case 'dizzy':scl(x,cy,rx,ry);spiral(x,cy);break;
   case 'closed':arcEye(x,cy,30,false);break;
   default:g.beginPath();g.ellipse(x,cy,15,24,0,0,6.283);g.fillStyle=INKC;g.fill();g.beginPath();g.arc(x-5,cy-9,5,0,6.283);g.fillStyle='#fff';g.fill()}
  g.restore();
  /* brows */
  var by=style==='toon'||style==='shocked'||style==='dizzy'||style==='suspicious'&&s>0?78:style==='round'||style==='big'||style==='sharp'||style==='sleepy'||style==='happy'||style==='closed'||style==='wink'?92:84,
   bw=brows==='thick'?18:11,ix=x+inner*12,ox=x-inner*48,iy=by-12,oy=by-12;
  if(style==='suspicious'&&s>0){iy-=10;oy-=14}
  if(brows==='angry'){iy+=16;oy-=10}else if(brows==='worried'){iy-=14;oy+=10}
  g.save();g.translate(x+s*T.ex,cy+T.ey+T.by);g.scale(FACE_S*T.bs*T.bw,FACE_S*T.bs);g.translate(-x,-cy);g.beginPath();g.moveTo(ix,iy);g.quadraticCurveTo((ix+ox)/2,Math.min(iy,oy)-10,ox,oy);g.lineWidth=bw;g.strokeStyle=INKC;g.stroke();g.restore()});
 var t=new THREE.CanvasTexture(c);t.anisotropy=4;FACES[key]=t;return t}

var MOUTHS={};
function mouthTex(style,ft){var T=fTune(ft),mk=style+'|'+MOUTH_S+'|'+T.key;if(MOUTHS[mk])return MOUTHS[mk];var c=document.createElement('canvas');c.width=512;c.height=256;var g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';
 var K='#111',TONGUE='#e0566a',x0=256,y0=128;g.translate(x0,y0+T.my);g.scale(1.25*MOUTH_S*T.ms*T.mw,1.25*MOUTH_S*T.ms);g.translate(-x0,-y0);
 function ink(w){g.lineWidth=w||7;g.strokeStyle=K;g.stroke()}
 function teethV(x1,x2,y1,y2,n){g.save();g.clip();g.beginPath();for(var i=1;i<n;i++){var x=x1+(x2-x1)*i/n;g.moveTo(x,y1);g.lineTo(x,y2)}g.lineWidth=4;g.strokeStyle=K;g.stroke();g.restore()}
 switch(style){
  case 'smile':g.beginPath();g.arc(x0,y0-50,70,Math.PI*.22,Math.PI*.78);ink(8);break;
  case 'cat':g.beginPath();g.arc(x0-22,y0-6,22,Math.PI*.05,Math.PI*.95);g.moveTo(x0+44,y0-6);g.arc(x0+22,y0-6,22,Math.PI*.05,Math.PI*.95);ink(7);break;
  case 'frown':g.beginPath();g.arc(x0,y0+60,64,Math.PI*1.25,Math.PI*1.75);ink(8);break;
  case 'grin':g.beginPath();g.moveTo(x0-110,y0-26);g.quadraticCurveTo(x0,y0-12,x0+110,y0-26);g.quadraticCurveTo(x0+90,y0+52,x0,y0+56);g.quadraticCurveTo(x0-90,y0+52,x0-110,y0-26);g.closePath();g.fillStyle='#fff';g.fill();
   g.beginPath();g.moveTo(x0-110,y0-26);g.quadraticCurveTo(x0,y0-12,x0+110,y0-26);g.quadraticCurveTo(x0+90,y0+52,x0,y0+56);g.quadraticCurveTo(x0-90,y0+52,x0-110,y0-26);teethV(x0-110,x0+110,y0-40,y0+60,8);
   g.beginPath();g.moveTo(x0-100,y0+10);g.quadraticCurveTo(x0,y0+24,x0+100,y0+10);g.lineWidth=4;g.strokeStyle=K;g.stroke();
   g.beginPath();g.moveTo(x0-110,y0-26);g.quadraticCurveTo(x0,y0-12,x0+110,y0-26);g.quadraticCurveTo(x0+90,y0+52,x0,y0+56);g.quadraticCurveTo(x0-90,y0+52,x0-110,y0-26);ink(8);break;
  case 'gritted':g.beginPath();g.roundRect?g.roundRect(x0-100,y0-30,200,62,20):g.rect(x0-100,y0-30,200,62);g.fillStyle='#fff';g.fill();teethV(x0-100,x0+100,y0-40,y0+40,7);
   g.beginPath();g.moveTo(x0-100,y0+1);g.lineTo(x0+100,y0+1);g.lineWidth=5;g.strokeStyle=K;g.stroke();g.beginPath();g.roundRect?g.roundRect(x0-100,y0-30,200,62,20):g.rect(x0-100,y0-30,200,62);ink(8);break;
  case 'smirk':g.beginPath();g.moveTo(x0-90,y0+4);g.quadraticCurveTo(x0,y0-6,x0+100,y0-34);g.quadraticCurveTo(x0+70,y0+34,x0,y0+30);g.quadraticCurveTo(x0-60,y0+26,x0-90,y0+4);g.closePath();g.fillStyle='#fff';g.fill();
   g.save();g.clip();g.beginPath();for(var i=1;i<6;i++){var xx=x0-90+190*i/6;g.moveTo(xx,y0-40);g.lineTo(xx,y0+40)}g.lineWidth=4;g.strokeStyle=K;g.stroke();g.restore();
   g.beginPath();g.moveTo(x0-90,y0+4);g.quadraticCurveTo(x0,y0-6,x0+100,y0-34);g.quadraticCurveTo(x0+70,y0+34,x0,y0+30);g.quadraticCurveTo(x0-60,y0+26,x0-90,y0+4);ink(8);break;
  case 'nervous':g.beginPath();g.moveTo(x0-100,y0-16);for(var i=0;i<=8;i++)g.lineTo(x0-100+25*i,y0-16+(i%2?-8:6));for(i=8;i>=0;i--)g.lineTo(x0-100+25*i,y0+22+(i%2?6:-6));g.closePath();g.fillStyle='#fff';g.fill();
   teethV(x0-100,x0+100,y0-40,y0+40,8);g.beginPath();g.moveTo(x0-96,y0+3);for(i=1;i<=8;i++)g.lineTo(x0-100+25*i,y0+3+(i%2?5:-5));g.lineWidth=4;g.strokeStyle=K;g.stroke();
   g.beginPath();g.moveTo(x0-100,y0-16);for(i=0;i<=8;i++)g.lineTo(x0-100+25*i,y0-16+(i%2?-8:6));for(i=8;i>=0;i--)g.lineTo(x0-100+25*i,y0+22+(i%2?6:-6));g.closePath();ink(7);break;
  case 'laugh':case 'shout':case 'scream':{var w=style==='scream'?120:style==='laugh'?115:90,top=y0-(style==='laugh'?32:46),bot=y0+(style==='laugh'?78:70);
   function shape(){g.beginPath();if(style==='laugh'){g.moveTo(x0-w,top);g.quadraticCurveTo(x0,top-14,x0+w,top);g.quadraticCurveTo(x0+w*.8,bot,x0,bot);g.quadraticCurveTo(x0-w*.8,bot,x0-w,top)}else g.ellipse(x0,(top+bot)/2,w,(bot-top)/2,0,0,6.283);g.closePath()}
   shape();g.fillStyle='#2a1114';g.fill();g.save();shape();g.clip();
   g.fillStyle='#fff';g.fillRect(x0-w,top-30,w*2,48);if(style!=='laugh'){g.fillRect(x0-w,bot-34,w*2,40)}
   g.beginPath();for(var i=1;i<7;i++){var xx=x0-w+2*w*i/7;g.moveTo(xx,top-30);g.lineTo(xx,top+18);if(style!=='laugh'){g.moveTo(xx,bot-34);g.lineTo(xx,bot+6)}}g.lineWidth=4;g.strokeStyle=K;g.stroke();
   g.beginPath();g.moveTo(x0-w,top+18);g.lineTo(x0+w,top+18);if(style!=='laugh'){g.moveTo(x0-w,bot-34);g.lineTo(x0+w,bot-34)}g.lineWidth=5;g.stroke();
   g.beginPath();g.ellipse(x0+(style==='scream'?0:10),bot-(style==='laugh'?12:22),w*.55,26,0,0,6.283);g.fillStyle=TONGUE;g.fill();g.beginPath();g.moveTo(x0+10,bot-40);g.lineTo(x0+10,bot-14);g.lineWidth=4;g.strokeStyle=K;g.stroke();
   g.restore();shape();ink(8);break}
  default:g.beginPath();g.moveTo(x0-34,y0+2);g.quadraticCurveTo(x0,y0+8,x0+34,y0+2);ink(8)}
 var t=new THREE.CanvasTexture(c);t.anisotropy=4;MOUTHS[mk]=t;return t}
/* ---------- poses ---------- */

/* ===== src/skin.js ===== */
/* ---------- one skinned mesh per player (performance) ----------
   buildChar makes ~50 jointed parts (each with its own outline) = ~100 draw calls per player.
   Here every opaque toon part is baked into ONE skinned mesh (vertex colours, rigid 1-bone weights, the joint Groups are the bones)
   plus ONE skinned outline mesh. Face/mouth decals and numbers stay separate. ~6 draw calls per player. */
var SKTOON=new THREE.MeshToonMaterial({gradientMap:GRAD,vertexColors:true,skinning:true});
var SKOL=new THREE.MeshBasicMaterial({color:0x111111,side:THREE.BackSide,skinning:true});
SKOL.onBeforeCompile=OL.onBeforeCompile;
function mergeGeos(list){var nv=0,ni=0;list.forEach(function(e){nv+=e.g.attributes.position.count;ni+=e.g.index?e.g.index.count:e.g.attributes.position.count});
 var pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),si=new Uint16Array(nv*4),sw=new Float32Array(nv*4),idx=new Uint32Array(ni),slot=new Uint8Array(nv),v0=0,i0=0;
 list.forEach(function(e){var g=e.g,p=g.attributes.position,n=g.attributes.normal,c=e.c,cnt=p.count;
  for(var i=0;i<cnt;i++){pos[(v0+i)*3]=p.getX(i);pos[(v0+i)*3+1]=p.getY(i);pos[(v0+i)*3+2]=p.getZ(i);nor[(v0+i)*3]=n.getX(i);nor[(v0+i)*3+1]=n.getY(i);nor[(v0+i)*3+2]=n.getZ(i);
   col[(v0+i)*3]=c.r;col[(v0+i)*3+1]=c.g;col[(v0+i)*3+2]=c.b;si[(v0+i)*4]=e.b;sw[(v0+i)*4]=1;slot[v0+i]=e.s}
  if(g.index){var ix=g.index.array;for(i=0;i<ix.length;i++)idx[i0+i]=ix[i]+v0;i0+=ix.length}else{for(i=0;i<cnt;i++)idx[i0+i]=v0+i;i0+=cnt}v0+=cnt});
 var G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));
 G.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));G.setIndex(new THREE.BufferAttribute(nv>65535?idx:new Uint16Array(idx),1));G.userData.slot=slot;return G}
function optimizeChar(C){C.root.updateMatrixWorld(true);
 var bones=JN.map(function(n){return C.J[n]}).concat(C.fb||[]),boneOf=function(o){while(o&&o!==C.root){var i=bones.indexOf(o);if(i>=0)return i;o=o.parent}return 0};
 var palette=[],slotOf=function(m){var i=palette.indexOf(m);if(i<0){palette.push(m);i=palette.length-1}return i};
 var body=[],outl=[],kill=[];
 C.root.traverse(function(m){if(!m.isMesh||m.material===OL)return;var mt=m.material;if(!mt.isMeshToonMaterial||mt.map||mt.transparent)return;
  var g=m.geometry.index?m.geometry.clone():m.geometry.clone();g.applyMatrix4(m.matrixWorld);if(!g.attributes.normal)g.computeVertexNormals();
  var e={g:g,c:mt.color,b:boneOf(m.parent),s:slotOf(mt)};body.push(e);if(m.children.some(function(k){return k.material===OL}))outl.push(e);kill.push(m)});
 kill.forEach(function(m){m.parent.remove(m)});
 var GB=mergeGeos(body),GO=mergeGeos(outl),sk=new THREE.Skeleton(bones);
 var mb=new THREE.SkinnedMesh(GB,SKTOON),mo=new THREE.SkinnedMesh(GO,SKOL);[mb,mo].forEach(function(m){m.frustumCulled=false;C.root.add(m);m.bind(sk,new THREE.Matrix4())});
 C.skin={body:mb,outline:mo,palette:palette};
 C.recolor=function(){[GB,GO].forEach(function(G){var c=G.attributes.color,sl=G.userData.slot;for(var i=0;i<sl.length;i++){var k=palette[sl[i]].color;c.setXYZ(i,k.r,k.g,k.b)}c.needsUpdate=true})};
 /* the ponytail is also folded into one skinned mesh: its segment meshes become the bones */
 if(C.pony){var segs=C.pony.meshes.children.slice(),pl=[],po=[];C.pony.segs=segs;segs.forEach(function(m,i){m.updateMatrixWorld(true);var e={g:m.geometry.clone(),c:m.material.color,b:i,s:slotOf(m.material)};pl.push(e);po.push(e);m.visible=false;m.children.forEach(function(k){k.visible=false})});
  var PG=mergeGeos(pl),sk2=new THREE.Skeleton(segs,segs.map(function(){return new THREE.Matrix4()})),pm=new THREE.SkinnedMesh(PG,SKTOON),pom=new THREE.SkinnedMesh(PG,SKOL);
  [pm,pom].forEach(function(m){m.frustumCulled=false;C.pony.meshes.add(m);m.bind(sk2,new THREE.Matrix4())});
  var r0=C.recolor;C.recolor=function(){r0();var c=PG.attributes.color,sl=PG.userData.slot;for(var i=0;i<sl.length;i++){var k=palette[sl[i]].color;c.setXYZ(i,k.r,k.g,k.b)}c.needsUpdate=true}}}
function setOutlines(on){ALL.forEach(function(C){if(C.skin)C.skin.outline.visible=on;if(C.pony)C.pony.meshes.children.forEach(function(m){if(m.material===SKOL)m.visible=on})})}

/* ===== src/rig_pose.js ===== */
var NEUTRAL={p:0,py:0,pr:0,s:[0,0,0],c:[0,0,0],n:[0,0],h:[0,0,0],aL:[0,8,0,12,0],aR:[0,8,0,12,0],lL:[0,4,0,3,0,1],lR:[0,4,0,3,0,1],air:0,gnd:1,lift:0,fz:0,fx:0,yaw:0,mo:0};
function pad(a,n){a=a.slice();while(a.length<n)a.push(0);return a}
function P(o,base){var r={},b=base||NEUTRAL,k;for(k in b)r[k]=Array.isArray(b[k])?b[k].slice():(b[k]&&typeof b[k]==='object'?b[k]:b[k]);
 for(k in o){var v=o[k];if(k==='s'||k==='c'||k==='h')v=pad(v,3);else if(k==='n')v=pad(v,2);else if((k==='lL'||k==='lR')&&Array.isArray(v))v=pad(v,6);r[k]=v}return r}
var READY=P({p:18,s:[10],c:[6],n:[-12],h:[-12],aL:[35,18,0,80,15],aR:[35,18,0,80,15],lL:[50,14,-8,70,0,1],lR:[50,14,-8,70,0,1]});
function RD(o){return P(o,READY)}
var STAND=P({pr:2.5,aL:[4,9,0,14,0],aR:[-2,11,0,20,0],lL:[-2,3,0,2,0,1],lR:[7,10,8,14,0,1],h:[-4,10,0],n:[-2]});

var tmpV=new THREE.Vector3(),tmpM=new THREE.Matrix4();
function solveArm(C,s,ik){var sd=s==='L'?1:-1,H=C.H,sh=C.J['sh'+s],a=C.ua,b=C.fa;
 var S=sh.position.clone(),T=new THREE.Vector3(sd*ik.ik[0]*H,ik.ik[1]*H,ik.ik[2]*H),pl=new THREE.Vector3(sd*ik.pole[0],ik.pole[1],ik.pole[2]).normalize();
 var D=T.clone().sub(S),d=cl(D.length(),.05*H,(a+b)*.999);D.normalize();
 var cb=cl((a*a+d*d-b*b)/(2*a*d),-1,1),B=Math.acos(cb);
 var pp=pl.clone().sub(D.clone().multiplyScalar(pl.dot(D)));if(pp.lengthSq()<1e-6)pp.set(0,-1,0);pp.normalize();
 var u=D.clone().multiplyScalar(Math.cos(B)).add(pp.clone().multiplyScalar(Math.sin(B))).normalize();
 var E=S.clone().add(u.clone().multiplyScalar(a)),Tc=S.clone().add(D.clone().multiplyScalar(d)),f=Tc.sub(E).normalize();
 var zl=f.clone().sub(u.clone().multiplyScalar(f.dot(u)));if(zl.lengthSq()<1e-6)zl=pp.clone().sub(u.clone().multiplyScalar(pp.dot(u)));if(zl.lengthSq()<1e-6)zl.set(0,0,1);zl.normalize();
 var th=Math.acos(cl(f.dot(u),-1,1)),Y=u.clone().negate(),X=new THREE.Vector3().crossVectors(Y,zl);
 tmpM.makeBasis(X,Y,zl);sh.quaternion.setFromRotationMatrix(tmpM);C.J['el'+s].rotation.set(-th,0,0);C.J['wr'+s].rotation.set(-(ik.wr||0)*D2R,0,0)}
function applyFK(C,ps){var J=C.J;
 J.pelvis.rotation.set(ps.p*D2R,ps.py*D2R,ps.pr*D2R);J.spine.rotation.set(ps.s[0]*D2R,ps.s[1]*D2R,ps.s[2]*D2R);J.chest.rotation.set(ps.c[0]*D2R,ps.c[1]*D2R,ps.c[2]*D2R);
 J.neck.rotation.set(ps.n[0]*D2R,ps.n[1]*D2R,0);J.head.rotation.set(ps.h[0]*D2R,ps.h[1]*D2R,ps.h[2]*D2R);
 ['L','R'].forEach(function(s){var sd=s==='L'?1:-1,a=ps['a'+s],l=ps['l'+s];
  if(Array.isArray(a)){J['sh'+s].rotation.set(-a[0]*D2R,sd*a[2]*D2R,sd*a[1]*D2R);J['el'+s].rotation.set(-a[3]*D2R,0,0);J['wr'+s].rotation.set(-a[4]*D2R,0,0)}else solveArm(C,s,a);
  J['hip'+s].rotation.set(-l[0]*D2R,sd*l[2]*D2R,sd*l[1]*D2R);J['kn'+s].rotation.set(l[3]*D2R,0,0);
  var flat=l[4]-(ps.p-l[0]+l[3]);J['an'+s].rotation.set(lerp(l[4],flat,l[5])*D2R,0,0)})}
function ground(C,gnd,air,lift){C.J.pelvis.position.y=C.standHip;C.root.updateMatrixWorld(true);var m=1e9;C.mk.forEach(function(k){k.getWorldPosition(tmpV);if(tmpV.y<m)m=tmpV.y});
 var al=C.standHip-m+.004;C.J.pelvis.position.y=lerp(C.standHip+air,al,gnd)+lift;C.root.updateMatrixWorld(true)}
function poseStatic(C,ps){C.root.position.set(ps.fx,0,ps.fz);C.root.rotation.y=ps.yaw*D2R;applyFK(C,ps);ground(C,ps.gnd,ps.air,ps.lift);setMouth(C,ps.mo)}

/* ===== src/clips.js ===== */
/* ---------- clips ---------- */
function E(o){return o}

var TILT={w:-12,h:16,f:16};
/* whole-body twist (pelvis yaw) and tilt (pelvis roll) on every spike: coil after the leap, unwind and lean into the hit, carry through, settle on landing. [yaw, roll] in degrees; o.body overrides per swing */
var BODYT={take:[-10,-4],wind:[-26,-9],hit:[20,11],fol:[30,14],land:[10,4]};
function SPK(o){var BT=o.body||BODYT,TL=o.TL||{w:TILT.w,h:TILT.h,f:TILT.f},z0=o.z0||0,dr=o.drift||1.25,A=o.arms,tw=o.tw||{},air=o.air,zt=function(t){return z0+2.2+dr*(t-.84)};
 var LG=o.LG||{take:[[4,6,0,8,40,0],[4,6,0,8,40,0]],wind:[[10,10,0,70,30,0],[-14,10,0,100,30,0]],hit:[[35,10,0,45,30,0],[25,10,0,40,30,0]],fol:[[40,10,0,30,25,0],[35,10,0,30,25,0]]};
 return {id:o.id,name:o.name,desc:o.desc,net:4.0,keys:[
  {t:0,P:P({p:8,s:[5],aL:[10,10,0,30,0],aR:[10,10,0,30,0],lL:[10,6,0,15,0,1],lR:[-5,6,0,12,0,1],fz:z0})},
  {t:.26,P:P({p:15,s:[8],aL:[30,10,0,60,0],aR:[-30,10,0,40,0],lL:[40,6,0,20,-10,1],lR:[-25,6,0,45,30,0],fz:z0+.55})},
  {t:.5,P:P({p:26,s:[12],n:[-10],aL:[-55,14,0,15,0],aR:[-55,14,0,15,0],lR:[52,8,0,38,-10,1],lL:[-30,8,0,55,35,0],fz:z0+1.45})},
  {t:.68,P:P({p:42,s:[18],c:[5],n:[-22],h:[-15],aL:[-80,16,0,8,0],aR:A.plantR||[-86,16,0,8,0],lL:[75,10,0,102,0,1],lR:[70,10,0,96,0,1],fz:z0+2.02})},
  {t:.84,e:'out',P:P({p:0,py:BT.take[0],pr:BT.take[1],s:[-5],c:[0,10,0],n:[-10],h:[-25],aL:A.take[0],aR:A.take[1],lL:LG.take[0],lR:LG.take[1],gnd:0,air:air[0],fz:zt(.84)})},
  {t:o.tW,e:'out',P:P({p:-8,py:BT.wind[0],pr:BT.wind[1],s:[o.arch==null?-14:o.arch],c:[-8,tw.wind==null?-32:tw.wind,TL.w],n:[-10],h:[-22,25,0],aL:A.wind[0],aR:A.wind[1],lL:LG.wind[0],lR:LG.wind[1],gnd:0,air:air[1],fz:zt(o.tW)})},
  {t:o.tH,e:'in',fx:o.fx||'PALO!!',P:P({p:10,py:BT.hit[0],pr:BT.hit[1],s:[o.crunch==null?18:o.crunch],c:[12,tw.hit==null?26:tw.hit,TL.h],n:[-6],h:[-12],aL:A.hit[0],aR:A.hit[1],lL:LG.hit[0],lR:LG.hit[1],gnd:0,air:air[2],fz:zt(o.tH)})},
  {t:o.tF,e:'in',P:P({p:15,py:BT.fol[0],pr:BT.fol[1],s:[o.crunch==null?28:o.crunch+8],c:[10,tw.fol==null?30:tw.fol,TL.f],aL:A.fol[0],aR:A.fol[1],lL:LG.fol[0],lR:LG.fol[1],gnd:0,air:air[3],fz:zt(o.tF)})},
  {t:o.tL,P:P({p:30,py:BT.land[0],pr:BT.land[1],s:[12],n:[-10],aL:A.land[0],aR:A.land[1],lL:[60,12,0,85,0,1],lR:[55,12,0,80,0,1],fz:zt(o.tL)})},
  {t:o.tL+.4,P:RD({aL:[35,18,0,80,15],aR:A.rec||[35,18,0,80,15],fz:zt(o.tL)+.12})},{t:o.tL+.8,P:RD({aL:[35,18,0,80,15],aR:A.rec||[35,18,0,80,15],fz:zt(o.tL)+.12})}],
  ball:[{t:.3,p:[-.6,5.8,z0+3.9],arc:0},{t:o.tH,at:'R',off:[0,.06,.04],arc:o.ballArc||0},{t:o.tH+(o.ballT||.24),p:o.ballEnd||[.4,.11,8.8]}]}}
var CLIPS=[
 {id:'idle',name:'Ready',desc:'Bouncing ready stance between plays.',loop:1,net:null,keys:[E({t:0,P:READY}),{t:.45,P:RD({p:21,lL:[54,14,-8,78,0,1],lR:[54,14,-8,78,0,1],h:[-14]})},{t:.9,P:READY}]},
 {id:'run',name:'Run',desc:'Athletic run cycle with arm drive.',loop:1,keys:[
  {t:0,P:P({p:12,s:[6],n:[-6],aL:[-40,10,0,85,0],aR:[45,10,0,95,0],lL:[42,6,0,18,-12,0],lR:[-28,6,0,40,32,0]})},
  {t:.13,P:P({p:12,s:[6],n:[-6],aL:[0,10,0,90,0],aR:[0,10,0,90,0],lL:[5,6,0,25,0,1],lR:[35,6,0,105,25,0],lift:.05})},
  {t:.26,P:P({p:12,s:[6],n:[-6],aR:[-40,10,0,85,0],aL:[45,10,0,95,0],lR:[42,6,0,18,-12,0],lL:[-28,6,0,40,32,0]})},
  {t:.39,P:P({p:12,s:[6],n:[-6],aL:[0,10,0,90,0],aR:[0,10,0,90,0],lR:[5,6,0,25,0,1],lL:[35,6,0,105,25,0],lift:.05})},
  {t:.52,P:P({p:12,s:[6],n:[-6],aL:[-40,10,0,85,0],aR:[45,10,0,95,0],lL:[42,6,0,18,-12,0],lR:[-28,6,0,40,32,0]})}]},
 {id:'walk',name:'Walk',desc:'Loose athletic walk used for repositioning — feet plant and roll, no sliding. Played backwards it is the backpedal.',loop:1,keys:[
  {e:'lin',t:0,P:P({p:12,s:[5],n:[-8],h:[-10],aL:[-16,12,0,36,5],aR:[32,12,0,60,8],lL:[40,7,0,14,-6,1],lR:[-18,7,0,28,22,0]})},
  {e:'lin',t:.24,P:P({p:12,s:[5],n:[-8],h:[-10],aL:[8,12,0,46,5],aR:[8,12,0,46,5],lL:[12,7,0,22,0,1],lR:[34,7,0,70,-8,0],lift:.012})},
  {e:'lin',t:.48,P:P({p:12,s:[5],n:[-8],h:[-10],aR:[-16,12,0,36,5],aL:[32,12,0,60,8],lR:[40,7,0,14,-6,1],lL:[-18,7,0,28,22,0]})},
  {e:'lin',t:.72,P:P({p:12,s:[5],n:[-8],h:[-10],aL:[8,12,0,46,5],aR:[8,12,0,46,5],lR:[12,7,0,22,0,1],lL:[34,7,0,70,-8,0],lift:.012})},
  {e:'lin',t:.96,P:P({p:12,s:[5],n:[-8],h:[-10],aL:[-16,12,0,36,5],aR:[32,12,0,60,8],lL:[40,7,0,14,-6,1],lR:[-18,7,0,28,22,0]})}]},
 {id:'shuffle',name:'Side shuffle',desc:'Low defensive side-step: lead foot opens, trail foot closes, chest stays square to the ball.',loop:1,keys:[
  {e:'lin',t:0,P:RD({lL:[50,4,-6,72,0,1],lR:[50,4,-6,72,0,1]})},
  {e:'lin',t:.16,P:RD({lL:[54,40,-6,60,0,0],lR:[50,-4,-6,74,0,1],pr:-4,lift:.03})},
  {e:'lin',t:.3,P:RD({lL:[50,30,-6,72,0,1],lR:[50,30,-6,72,0,1]})},
  {e:'lin',t:.46,P:RD({lL:[50,-4,-6,74,0,1],lR:[54,4,-6,60,0,0],pr:4,lift:.025})},
  {e:'lin',t:.6,P:RD({lL:[50,4,-6,72,0,1],lR:[50,4,-6,72,0,1]})}]},
 SPK({id:'spike',name:'Spike · Bow-and-arrow',desc:'The power swing: both arms up, elbow cocks back behind the head, whip through.',
  air:[.22,1.02,1.08,.72],tW:1.12,tH:1.26,tF:1.44,tL:1.7,
  arms:{take:[[140,14,0,12,0],[140,20,0,22,0]],wind:[[166,12,0,14,0],[152,34,0,125,25]],hit:[[25,20,0,95,0],[170,13,0,4,-28]],fol:[[10,20,0,60,0],[12,-6,0,30,0]],land:[[30,30,0,40,0],[30,30,0,40,0]]}}),
 SPK({id:'circle',name:'Spike · Circle swing',desc:'Windmill: the hitting arm stays low, loops back and over the top in one big circle.',
  air:[.22,1.0,1.08,.72],tW:1.1,tH:1.26,tF:1.44,tL:1.7,tw:{wind:-40,hit:30,fol:34},
  arms:{take:[[140,14,0,12,0],[-40,22,0,10,0]],wind:[[166,12,0,14,0],[-150,26,0,12,0]],hit:[[20,20,0,95,0],[-190,12,0,4,-30]],fol:[[10,20,0,60,0],[-330,-8,0,20,0]],land:[[30,30,0,40,0],[-330,28,0,40,0]],rec:[-325,18,0,80,15]}}),
 SPK({id:'reach',name:'Spike · Full reach',desc:'Big jump, body stretched toward the ball: the off-arm reaches long for balance and force while the hitting arm stays cocked and bent at the chest, knees trailing behind, eyes on the ball. Then the cocked arm whips through.',
  air:[.24,1.12,1.2,.84],tW:1.12,tH:1.3,tF:1.48,tL:1.74,arch:-20,crunch:-4,tw:{wind:-30,hit:24,fol:28},
  LG:{take:[[4,6,0,8,40,0],[4,6,0,8,40,0]],wind:[[12,8,0,98,35,0],[-12,8,0,118,35,0]],hit:[[30,10,0,70,30,0],[8,10,0,95,30,0]],fol:[[30,10,0,70,30,0],[10,10,0,90,30,0]]},
  arms:{take:[[150,14,0,12,0],[120,18,0,60,0]],wind:[[166,26,0,6,-24],[48,34,0,108,0]],hit:[[30,20,0,92,0],[170,14,0,4,-28]],fol:[[12,20,0,60,0],[12,-6,0,30,0]],land:[[30,30,0,40,0],[30,30,0,40,0]]}}),
 SPK({id:'snap',name:'Spike · Snap (quick)',desc:'Short, fast swing for a quick set: elbow high, tiny backswing, all wrist.',
  air:[.22,.84,.88,.55],tW:.98,tH:1.06,tF:1.18,tL:1.44,arch:-6,crunch:12,tw:{wind:-14,hit:14,fol:16},
  arms:{take:[[150,14,0,12,0],[165,18,0,20,0]],wind:[[160,12,0,20,0],[172,26,0,92,20]],hit:[[60,20,0,80,0],[175,12,0,4,-40]],fol:[[40,20,0,70,0],[95,6,0,40,-20]],land:[[30,30,0,40,0],[30,30,0,40,0]]}}),
 SPK({id:'backrow',name:'Spike · Back-row',desc:'Takes off behind the 3 m line and broad-jumps forward through the whole swing.',z0:-1.6,drift:2.1,
  air:[.24,1.0,1.06,.7],tW:1.12,tH:1.28,tF:1.46,tL:1.72,
  arms:{take:[[140,14,0,12,0],[140,20,0,22,0]],wind:[[166,12,0,14,0],[150,36,0,128,25]],hit:[[25,20,0,95,0],[168,13,0,4,-24]],fol:[[10,20,0,60,0],[12,-6,0,30,0]],land:[[30,30,0,40,0],[30,30,0,40,0]]},ballEnd:[.3,.11,9.5],ballT:.3}),
 SPK({id:'roll',name:'Spike · Roll shot',desc:'Sells the big swing, then slows the arm and rolls the wrist over the top for a soft drop.',fx:'ROLL~',
  air:[.22,1.02,1.08,.75],tW:1.12,tH:1.3,tF:1.5,tL:1.74,crunch:8,tw:{hit:10,fol:12},
  arms:{take:[[140,14,0,12,0],[140,20,0,22,0]],wind:[[166,12,0,14,0],[152,34,0,125,25]],hit:[[50,20,0,90,0],[165,12,0,25,-70]],fol:[[40,20,0,70,0],[140,12,0,30,-80]],land:[[30,30,0,40,0],[40,30,0,40,0]]},ballEnd:[.2,.11,6.2],ballArc:1.1,ballT:.75}),
 {id:'serve',name:'Serve · Float',desc:'Standing float: toss, cocked arm, step and pop. The arm stops dead so the ball wobbles.',net:10,keys:[
  {t:0,P:P({p:4,aL:{ik:[.05,-.03,.24],pole:[1,-1,0],wr:-10},aR:[60,45,0,100,0],lL:[18,8,0,12,0,1],lR:[-12,10,0,18,0,1],h:[-5]})},
  {t:.4,P:P({p:-2,s:[-6],c:[0,-28,0],n:[-8],h:[-30,15,0],aL:[166,10,0,5,0],aR:[150,34,0,125,10],lL:[10,8,0,8,0,1],lR:[-8,10,0,25,0,1]})},
  {t:.85,fx:'PAH!',P:P({p:8,s:[10],c:[6,20,0],h:[-25],aL:[30,20,0,70,0],aR:[170,12,0,3,-10],lL:[28,8,0,22,0,1],lR:[-25,10,0,35,40,0],fz:.25})},
  {t:1.1,P:P({p:8,s:[10],c:[4,16,0],h:[-15],aL:[25,20,0,70,0],aR:[150,15,0,10,0],lL:[28,8,0,22,0,1],lR:[-20,10,0,35,40,0],fz:.3})},
  {t:1.7,P:P({fz:.45})},{t:2.1,P:P({fz:.45})}],
  ball:[{t:0,at:'L',off:[0,.025,.03]},{t:.4,at:'L',off:[0,.06,0],arc:1.1},{t:.85,at:'R',off:[0,.05,.04],arc:.6},{t:2.0,p:[.3,.11,16.8]}]},
 {id:'topspin',name:'Serve · Topspin',desc:'Standing topspin: higher toss, full whip and wrist snap, arm follows through across the body.',net:10,keys:[
  {t:0,P:P({p:4,aL:{ik:[.05,-.03,.24],pole:[1,-1,0],wr:-10},aR:[60,45,0,100,0],lL:[18,8,0,12,0,1],lR:[-12,10,0,18,0,1],h:[-5]})},
  {t:.45,P:P({p:-4,s:[-10],c:[-4,-34,0],n:[-8],h:[-34,15,0],aL:[170,10,0,5,0],aR:[150,34,0,128,25],lL:[10,8,0,8,0,1],lR:[-8,10,0,30,0,1]})},
  {t:.95,fx:'ZIP!',P:P({p:12,s:[16],c:[10,26,0],h:[-22],aL:[30,20,0,80,0],aR:[172,12,0,3,-42],lL:[30,8,0,24,0,1],lR:[-25,10,0,35,40,0],fz:.3})},
  {t:1.15,P:P({p:20,s:[24],c:[8,30,0],h:[-10],aL:[20,20,0,70,0],aR:[15,-8,0,30,0],lL:[35,8,0,30,0,1],lR:[-15,10,0,40,40,0],fz:.4})},
  {t:1.7,P:P({fz:.5})},{t:2.1,P:P({fz:.5})}],
  ball:[{t:0,at:'L',off:[0,.025,.03]},{t:.45,at:'L',off:[0,.06,0],arc:1.5},{t:.95,at:'R',off:[0,.05,.04],arc:.5},{t:1.95,p:[-.4,.11,16]}]},
 {id:'jumpserve',name:'Serve · Jump (power)',desc:'Starts far behind the end line. Very high toss, then he walks, builds speed step by step and arrives at a full run just as the ball comes down; big arm swing back, leap at the line, full spike swing.',net:10,keys:[
  {t:0.000,P:P({p:4,h:[-6],aL:{ik:[.05,-.03,.24],pole:[1,-1,0],wr:-10},aR:[10,10,0,30,0],lL:[10,6,0,15,0,1],lR:[-5,6,0,12,0,1]})},
  {t:0.380,P:P({p:9,s:[4],h:[-8],aL:{ik:[.06,-.1,.27],pole:[1,-1,0],wr:-14},aR:[12,10,0,34,0],lL:[16,6,0,26,0,1],lR:[-6,6,0,24,0,1]})},
  {t:0.660,e:'out',P:P({p:-3,s:[-8],c:[0,6,0],n:[-10],h:[-46],aL:[176,10,0,4,10],aR:[24,12,0,36,0],lL:[8,6,0,10,0,1],lR:[-4,6,0,14,0,1],fz:0.10})},
  {t:0.937,e:'lin',P:P({p:8,s:[2],n:[-12],h:[-46],aL:[32,12,0,60,8],aR:[-16,12,0,36,5],lR:[40,7,0,14,-6,1],lL:[-18,7,0,28,22,0],fz:0.34,lift:.012})},
  {t:1.221,e:'lin',P:P({p:8,s:[2],n:[-12],h:[-46],aR:[32,12,0,60,8],aL:[-16,12,0,36,5],lL:[40,7,0,14,-6,1],lR:[-18,7,0,28,22,0],fz:0.81,lift:.012})},
  {t:1.473,e:'lin',P:P({p:10,s:[2],n:[-12],h:[-40],aL:[40,12,0,80,0],aR:[-30,12,0,70,0],lR:[42,6,0,20,-10,0],lL:[-26,6,0,40,30,0],fz:1.49,lift:.035})},
  {t:1.630,e:'lin',P:P({p:12,s:[4],n:[-10],h:[-34],aR:[45,10,0,95,0],aL:[-40,10,0,85,0],lL:[44,6,0,18,-12,0],lR:[-28,6,0,42,32,0],fz:2.25,lift:.05})},
  {t:1.756,P:P({p:18,s:[8],n:[-14],h:[-30],aL:[-30,16,0,60,0],aR:[-40,16,0,60,0],lR:[52,8,0,38,-10,1],lL:[-30,8,0,55,35,0],fz:2.89})},
  {t:1.851,P:P({p:30,s:[14],n:[-16],h:[-22],aL:[-60,14,0,14,0],aR:[-66,14,0,14,0],lR:[40,8,0,30,-10,1],lL:[-28,8,0,60,35,0],fz:3.31})},
  {t:1.920,P:P({p:44,s:[18],c:[5],n:[-22],h:[-18],aL:[-82,16,0,8,0],aR:[-88,16,0,8,0],lL:[75,10,0,102,0,1],lR:[70,10,0,96,0,1],fz:3.48})},
  {t:1.996,e:'out',P:P({p:0,s:[-5],n:[-10],h:[-30],aL:[142,14,0,12,0],aR:[140,20,0,22,0],lL:[4,6,0,8,40,0],lR:[4,6,0,8,40,0],gnd:0,air:.22,fz:3.65})},
  {t:2.084,e:'out',P:P({p:-10,s:[-16],c:[-8,-34,0],n:[-10],h:[-28,25,0],aL:[166,12,0,14,0],aR:[150,36,0,128,25],lL:[10,10,0,70,30,0],lR:[-14,10,0,100,30,0],gnd:0,air:.92,fz:3.82})},
  {t:2.159,e:'in',fx:'BOOM!',P:P({p:10,s:[20],c:[12,28,0],n:[-6],h:[-12],aL:[25,20,0,95,0],aR:[170,13,0,4,-30],lL:[35,10,0,45,30,0],lR:[25,10,0,40,30,0],gnd:0,air:.98,fz:4.00})},
  {t:2.30,e:'in',P:P({p:14,s:[26],c:[10,30,0],aL:[10,20,0,60,0],aR:[12,-6,0,30,0],lL:[38,10,0,38,25,0],lR:[28,10,0,34,25,0],gnd:0,air:.92,fz:4.3})},
  {t:2.46,P:P({p:12,s:[16],c:[4,16,0],n:[-8],h:[-16],aL:[30,26,0,50,0],aR:[24,16,0,40,0],lL:[26,10,0,28,35,0],lR:[34,10,0,40,35,0],gnd:0,air:.56,fz:4.5})},
  {t:2.62,P:P({p:30,s:[12],n:[-10],aL:[30,30,0,40,0],aR:[30,30,0,40,0],lL:[60,12,0,85,0,1],lR:[55,12,0,80,0,1],fz:4.66})},
  {t:2.95,P:RD({fz:4.8})},{t:3.25,P:RD({fz:4.8})}],
  ball:[{t:0,at:'L',off:[0,.03,.03]},{t:.38,at:'L',off:[0,.03,.04]},{t:.66,at:'L',off:[0,.1,.02],arc:2.76},{t:2.16,at:'R',off:[0,.06,.04],arc:.2},{t:2.96,p:[.3,.11,16.5]}]},
 {id:'jumpfloat',name:'Serve · Jump float',desc:'Two-step approach, low toss, small jump. Firm palm, arm stops — no spin.',net:10,keys:[
  {t:0,P:P({p:4,aL:{ik:[.03,-.02,.24],pole:[1,-1,0],wr:-10},aR:{ik:[.03,-.02,.24],pole:[1,-1,0],wr:-10},lL:[10,6,0,15,0,1],lR:[-5,6,0,12,0,1]})},
  {t:.3,P:P({p:6,s:[2],h:[-25],aL:[125,12,0,10,0],aR:[150,34,0,125,20],lL:[38,6,0,20,-10,1],lR:[-20,6,0,40,30,0],fz:.4})},
  {t:.55,P:P({p:22,s:[10],h:[-25],c:[0,-24,0],aL:[130,12,0,10,0],aR:[150,34,0,128,20],lL:[60,10,0,80,0,1],lR:[55,10,0,75,0,1],fz:1.0})},
  {t:.7,e:'out',P:P({p:0,s:[-6],c:[-4,-28,0],h:[-28],aL:[140,12,0,10,0],aR:[150,34,0,128,20],lL:[4,6,0,8,40,0],lR:[4,6,0,8,40,0],gnd:0,air:.15,fz:1.15})},
  {t:.86,fx:'FLOAT~',P:P({p:6,s:[6],c:[4,16,0],h:[-18],aL:[40,20,0,80,0],aR:[172,12,0,3,-4],lL:[20,8,0,30,30,0],lR:[15,8,0,30,30,0],gnd:0,air:.45,fz:1.35})},
  {t:1.02,e:'in',P:P({p:6,s:[6],c:[4,14,0],h:[-14],aL:[40,20,0,80,0],aR:[160,12,0,5,-4],lL:[25,8,0,30,25,0],lR:[20,8,0,30,25,0],gnd:0,air:.3,fz:1.5})},
  {t:1.22,P:P({p:22,aL:[30,30,0,40,0],aR:[60,30,0,40,0],lL:[50,12,0,70,0,1],lR:[45,12,0,65,0,1],fz:1.65})},
  {t:1.7,P:RD({fz:1.9})},{t:2.0,P:RD({fz:1.9})}],
  ball:[{t:0,at:'LR',off:[0,.03,.03]},{t:.3,at:'LR',off:[0,.1,.05],arc:.7},{t:.86,at:'R',off:[0,.05,.04],arc:.5},{t:2.0,p:[.2,.11,17.2]}]},
 {id:'underhand',name:'Serve · Underhand',desc:'Safe beginner serve: ball low in the off hand, pendulum swing, pop it off the fist.',net:10,keys:[
  {t:0,P:P({p:22,s:[8],h:[-8],aL:{ik:[.0,-.17,.24],pole:[1,-1,0],wr:-20},aR:[-10,10,0,20,0],lL:[25,8,0,25,0,1],lR:[-15,10,0,25,0,1]})},
  {t:.45,P:P({p:26,s:[10],c:[0,-15,0],h:[-6],aL:{ik:[.0,-.17,.24],pole:[1,-1,0],wr:-20},aR:[-75,12,0,8,0],lL:[22,8,0,22,0,1],lR:[-18,10,0,35,0,1]})},
  {t:.78,fx:'PAK!',P:P({p:20,s:[8],c:[0,10,0],h:[-10],aL:[-25,20,0,20,0],aR:[38,4,0,4,0],lL:[30,8,0,30,0,1],lR:[-25,10,0,30,35,0],fz:.15})},
  {t:1.05,P:P({p:8,s:[0],c:[0,14,0],h:[-20],aL:[-15,20,0,20,0],aR:[115,10,0,10,0],lL:[25,8,0,20,0,1],lR:[-25,10,0,25,40,0],fz:.25})},
  {t:1.6,P:P({fz:.35})},{t:1.9,P:P({fz:.35})}],
  ball:[{t:0,at:'L',off:[0,.03,0]},{t:.78,at:'R',off:[0,-.02,.05],arc:3},{t:2.6,p:[0,.11,15.5]}]},
 {id:'skyball',name:'Serve · Sky ball',desc:'Crouch, swing straight up from the hip and send it into the sky — drops almost vertically.',net:10,keys:[
  {t:0,P:P({p:30,pr:8,s:[12],h:[-10],aL:{ik:[.02,-.18,.22],pole:[1,-1,0],wr:-20},aR:[-20,25,0,15,0],lL:[50,14,0,70,0,1],lR:[40,14,0,60,0,1]})},
  {t:.5,P:P({p:38,pr:12,s:[18],c:[0,-20,0],h:[-6],aL:{ik:[.02,-.18,.22],pole:[1,-1,0],wr:-20},aR:[-60,40,0,10,0],lL:[62,14,0,95,0,1],lR:[52,14,0,82,0,1]})},
  {t:.82,fx:'SKY BALL!',P:P({p:4,pr:0,s:[-8],c:[-4,12,0],n:[-25],h:[-35],aL:[-30,25,0,20,0],aR:[40,12,0,4,0],lL:[12,10,0,10,30,0],lR:[8,10,0,10,30,0],gnd:1})},
  {t:1.05,P:P({p:-4,s:[-12],c:[-4,10,0],n:[-30],h:[-45],aL:[10,25,0,30,0],aR:[175,10,0,6,0],lL:[4,8,0,4,35,0],lR:[2,8,0,4,35,0],gnd:0,air:.12})},
  {t:1.4,P:P({p:-2,s:[-10],n:[-30],h:[-48],aL:[20,25,0,40,0],aR:[160,12,0,10,0],lL:[8,8,0,8,0,1],lR:[8,8,0,8,0,1]})},
  {t:2.4,P:P({p:0,n:[-28],h:[-45],aL:[10,15,0,30,0],aR:[40,15,0,40,0]})},{t:2.8,P:P({h:[-20]})}],
  ball:[{t:0,at:'L',off:[0,.03,0]},{t:.82,at:'R',off:[0,-.01,.05],arc:9},{t:3.7,p:[.3,.11,13.5]}]},
 {id:'dig',name:'Dig',desc:'Shuffle, wide lunge, straight-arm platform under the ball.',net:null,keys:[
  {t:0,P:READY},{t:.22,P:RD({lL:[50,22,-8,70,0,1],lR:[50,10,-8,70,0,1],fx:-.35,lift:.04})},
  {t:.5,P:P({p:32,s:[18],c:[8],n:[-22],h:[-14],aL:{ik:[0,-.12,.24],pole:[1,-1,0],wr:12},aR:{ik:[0,-.12,.24],pole:[1,-1,0],wr:12},lR:[72,18,-12,108,0,1],lL:[14,46,0,4,0,1],fx:-.95})},
  {t:.58,fx:'DIG!',P:P({p:30,s:[16],c:[6],n:[-24],h:[-18],aL:{ik:[0,-.08,.25],pole:[1,-1,0],wr:12},aR:{ik:[0,-.08,.25],pole:[1,-1,0],wr:12},lR:[72,18,-12,105,0,1],lL:[14,46,0,4,0,1],fx:-.97})},
  {t:.85,P:P({p:26,s:[12],c:[4],n:[-24],h:[-22],aL:{ik:[0,-.02,.26],pole:[1,-1,0],wr:8},aR:{ik:[0,-.02,.26],pole:[1,-1,0],wr:8},lR:[66,16,-10,95,0,1],lL:[14,40,0,6,0,1],fx:-.97})},
  {t:1.3,P:RD({fx:-.85})},{t:1.6,P:RD({fx:-.85})}],
  ball:[{t:0,p:[-1.3,2.6,4.6],arc:.2},{t:.58,at:'LR',off:[0,.03,.05]},{t:1.5,p:[1.4,4.6,1.2],arc:1.4}]},
 {id:'set',name:'Set',desc:'Get under it, sink at the knees, hands up in the window above the forehead; the legs drive and the arms follow through forward, toward the target.',net:null,keys:[
  {t:0,P:P({p:6,s:[3],h:[-10],aL:[30,15,0,70,0],aR:[30,15,0,70,0],lL:[20,8,0,25,0,1],lR:[20,8,0,25,0,1]})},
  {t:.26,P:P({p:9,s:[4],n:[-12],h:[-24],aL:{ik:[.08,.27,.12],pole:[1,-.5,.1],wr:-40},aR:{ik:[.08,.27,.12],pole:[1,-.5,.1],wr:-40},lL:[50,10,0,70,0,1],lR:[50,10,0,70,0,1]})},
  {t:.44,fx:'SET!',P:P({p:3,s:[-3],n:[-18],h:[-32],aL:{ik:[.06,.37,.1],pole:[1,-.3,.05],wr:-28},aR:{ik:[.06,.37,.1],pole:[1,-.3,.05],wr:-28},lL:[30,10,0,42,6,1],lR:[30,10,0,42,6,1]})},
  {t:.58,P:P({p:1,s:[-6],n:[-16],h:[-30],aL:[128,-2,0,30,-18],aR:[128,-2,0,30,-18],lL:[8,8,0,10,24,1],lR:[8,8,0,10,24,1]})},
  {t:.82,P:P({p:3,s:[-4],n:[-12],h:[-24],aL:[162,-6,0,6,-14],aR:[162,-6,0,6,-14],lL:[6,8,0,8,14,1],lR:[6,8,0,8,14,1]})},
  {t:1.3,P:P({p:6,s:[3],h:[-10],aL:[30,15,0,70,0],aR:[30,15,0,70,0],lL:[20,8,0,25,0,1],lR:[20,8,0,25,0,1]})}],
  ball:[{t:0,p:[.4,4.5,1.6]},{t:.44,at:'LR',off:[0,.045,.02],arc:1.3},{t:1.3,p:[3.6,4.4,.3]}]},
 {id:'block',name:'Block',desc:'Load, jump, press both hands over the net.',net:.48,keys:[
  {t:0,P:P({p:4,h:[-8],aL:{ik:[.11,.2,.1],pole:[1,-.6,-.2]},aR:{ik:[.11,.2,.1],pole:[1,-.6,-.2]},lL:[25,10,0,35,0,1],lR:[25,10,0,35,0,1]})},
  {t:.32,P:P({p:14,s:[6],h:[-12],aL:{ik:[.12,.17,.12],pole:[1,-.6,0]},aR:{ik:[.12,.17,.12],pole:[1,-.6,0]},lL:[60,12,0,90,0,1],lR:[60,12,0,90,0,1]})},
  {t:.5,e:'out',P:P({p:0,h:[-16],aL:{ik:[.08,.42,.08],pole:[1,-.2,0]},aR:{ik:[.08,.42,.08],pole:[1,-.2,0]},lL:[3,6,0,5,35,0],lR:[3,6,0,5,35,0],gnd:0,air:.18})},
  {t:.8,e:'in',fx:'BLOCK!',P:P({p:6,s:[10],c:[4],n:[-10],h:[-20],aL:{ik:[.07,.5,.18],pole:[1,0,0],wr:35},aR:{ik:[.07,.5,.18],pole:[1,0,0],wr:35},lL:[8,6,0,12,40,0],lR:[8,6,0,12,40,0],gnd:0,air:.88})},
  {t:.96,P:P({p:6,s:[4],n:[-8],h:[-16],aL:[172,12,0,6,0],aR:[172,12,0,6,0],lL:[8,6,0,12,40,0],lR:[8,6,0,12,40,0],gnd:0,air:.5})},
  {t:1.1,P:P({p:20,aL:[30,30,0,100,0],aR:[30,30,0,100,0],lL:[55,12,0,85,0,1],lR:[55,12,0,85,0,1]})},
  {t:1.5,P:P({p:4,h:[-8],aL:{ik:[.11,.2,.1],pole:[1,-.6,-.2]},aR:{ik:[.11,.2,.1],pole:[1,-.6,-.2]},lL:[25,10,0,35,0,1],lR:[25,10,0,35,0,1]})}],
  ball:[{t:.3,p:[.4,3.8,3.6]},{t:.8,at:'LR',off:[0,.08,.1]},{t:1.15,p:[.2,.11,2.2]}]},
 {id:'dive',name:'Pancake dive',desc:'Push off, fly flat, palm on the floor, slide, kneel back up.',net:null,keys:[
  {t:0,P:P({p:15,s:[10],aL:[-30,10,0,60,0],aR:[40,10,0,80,0],lL:[35,8,0,25,-10,1],lR:[-20,8,0,60,30,0]})},
  {t:.22,P:P({p:45,s:[15],n:[-25],h:[-15],aL:[-60,15,0,20,0],aR:[-60,15,0,20,0],lL:[80,10,0,110,0,1],lR:[-5,10,0,50,30,0],fz:.45})},
  {t:.42,e:'lin',P:P({p:78,s:[-5],c:[-5],n:[-45],h:[-30],aR:[175,8,0,0,-30],aL:[150,35,0,20,0],lL:[-8,8,0,10,40,0],lR:[-5,8,0,25,40,0],lift:.42,fz:1.15})},
  {t:.62,fx:'PANCAKE!',P:P({p:86,s:[-5],c:[-5],n:[-45],h:[-30],aR:[178,6,0,0,-60],aL:[140,40,0,25,0],lL:[-8,8,0,10,40,0],lR:[-5,8,0,25,40,0],lift:.1,fz:2})},
  {t:.82,e:'out',P:P({p:90,s:[-10],n:[-40],h:[-25],aR:[170,10,0,10,-40],aL:[120,45,0,40,0],lL:[-10,8,0,20,40,0],lR:[-5,12,0,80,40,0],fz:2.7})},
  {t:1.2,P:P({p:90,s:[-10],n:[-40],h:[-25],aR:[165,12,0,15,-30],aL:[115,45,0,45,0],lL:[-10,8,0,20,40,0],lR:[-5,12,0,80,40,0],fz:2.95})},
  {t:1.7,P:P({p:20,s:[16],n:[-20],h:[-18],aL:[50,22,0,8,40],aR:[15,12,0,30,0],lL:[85,12,0,95,0,1],lR:[-12,8,0,98,40,0],fz:2.95})},
  {t:2.2,P:RD({fz:2.95})},{t:2.5,P:RD({fz:2.95})}],
  ball:[{t:.35,p:[0,1.1,2.9]},{t:.62,at:'R',off:[0,.06,0]},{t:1.25,p:[.3,3,1.4],arc:.5}]},
 {id:'celebrate',name:'Yes!!',desc:'Jump with both arms up, land, fist pump.',loop:1,keys:[
  {t:0,P:STAND},{t:.2,P:P({p:12,aL:[20,15,0,100,0],aR:[20,15,0,100,0],lL:[45,12,0,70,0,1],lR:[45,12,0,70,0,1],mo:.3})},
  {t:.42,e:'out',fx:'YES!!',P:P({p:-10,s:[-14],n:[-15],h:[-25],aL:[166,38,0,8,0],aR:[166,38,0,8,0],lL:[5,8,0,70,40,0],lR:[-10,8,0,85,40,0],gnd:0,air:.68,mo:1})},
  {t:.62,e:'in',P:P({p:-6,s:[-10],n:[-12],h:[-22],aL:[160,36,0,10,0],aR:[160,36,0,10,0],lL:[15,8,0,40,30,0],lR:[10,8,0,45,30,0],gnd:0,air:.48,mo:1})},
  {t:.8,P:P({p:15,aL:[60,30,0,90,0],aR:[60,30,0,90,0],lL:[45,12,0,65,0,1],lR:[45,12,0,65,0,1],mo:.6})},
  {t:1,P:P({p:18,s:[16],h:[2],aR:{ik:[.16,-.03,.12],pole:[.3,-1,-1.2]},aL:[20,20,0,40,0],lL:[40,14,0,55,0,1],lR:[30,12,0,45,0,1],mo:1})},
  {t:1.2,P:P({p:12,s:[10],h:[-2],aR:{ik:[.16,.04,.14],pole:[.3,-1,-1.2]},aL:[20,20,0,40,0],lL:[35,14,0,45,0,1],lR:[25,12,0,38,0,1],mo:1})},
  {t:1.4,P:P({p:18,s:[16],h:[2],aR:{ik:[.16,-.03,.12],pole:[.3,-1,-1.2]},aL:[20,20,0,40,0],lL:[40,14,0,55,0,1],lR:[30,12,0,45,0,1],mo:1})},
  {t:2,P:STAND}]},
 {id:'frust',name:'Frustrated',desc:'Hands on head after an error, then hands on knees.',loop:1,keys:[
  {t:0,P:STAND},{t:.45,P:P({s:[-6],n:[-10],h:[-25],aL:{ik:[.07,.31,-.01],pole:[1,.6,0],wr:20},aR:{ik:[.07,.31,-.01],pole:[1,.6,0],wr:20},lL:[0,8,0,4,0,1],lR:[4,8,0,8,0,1],mo:.5})},
  {t:1.3,P:P({s:[-6],n:[-12],h:[-28,12,0],aL:{ik:[.07,.31,-.01],pole:[1,.6,0],wr:20},aR:{ik:[.07,.31,-.01],pole:[1,.6,0],wr:20},lL:[0,8,0,4,0,1],lR:[4,8,0,8,0,1],mo:.5})},
  {t:1.8,P:P({p:38,s:[14],c:[6],n:[-25],h:[-10],aL:[42,12,0,8,0],aR:[42,12,0,8,0],lL:[38,12,0,40,0,1],lR:[38,12,0,40,0,1]})},
  {t:2.8,P:P({p:41,s:[15],c:[8],n:[-22],h:[-8,-10,0],aL:[44,12,0,8,0],aR:[44,12,0,8,0],lL:[40,12,0,44,0,1],lR:[40,12,0,44,0,1]})},
  {t:3.4,P:STAND}]}];


/* ---------- weak-stat versions (for the Skill levels tab) ---------- */
function clipById(id){return CLIPS.filter(function(c){return c.id===id})[0]}

/* straight standing pose for the player creator (gentle breathing only) */
CLIPS.push({id:'stand',hidden:1,name:'Stand',desc:'',loop:1,net:null,keys:[{t:0,P:P({aL:[0,7,0,8,0],aR:[0,7,0,8,0],lL:[0,3,0,2,0,1],lR:[0,3,0,2,0,1]})},{t:1.7,e:'io',P:P({s:[1.5],n:[-1],h:[-1.5],aL:[0,8,0,10,0],aR:[0,8,0,10,0],lL:[0,3,0,2,0,1],lR:[0,3,0,2,0,1]})},{t:3.4,P:P({aL:[0,7,0,8,0],aR:[0,7,0,8,0],lL:[0,3,0,2,0,1],lR:[0,3,0,2,0,1]})}]});
(function(){var uh=clipById('underhand');
 CLIPS.push({id:'serve_low',hidden:1,name:'Underhand (weak)',net:10,keys:uh.keys,ball:[{t:0,at:'L',off:[0,.03,0]},{t:.78,at:'R',off:[0,-.02,.05],arc:1.5},{t:2.2,p:[.6,.6,13],netFault:true}]});
 CLIPS.push(SPK({id:'spike_low',name:'Spike (weak)',desc:'',fx:'pok…',drift:.8,air:[.08,.3,.34,.16],tW:1.02,tH:1.16,tF:1.3,tL:1.46,arch:-4,crunch:6,tw:{wind:-12,hit:8,fol:10},
  arms:{take:[[110,14,0,30,0],[115,20,0,40,0]],wind:[[120,14,0,40,0],[140,28,0,70,8]],hit:[[60,20,0,80,0],[148,14,0,32,-5]],fol:[[40,20,0,70,0],[90,10,0,50,0]],land:[[30,30,0,40,0],[30,30,0,40,0]]},ballEnd:[.5,1.6,8],ballArc:.9,ballT:.75}));
 CLIPS[CLIPS.length-1].hidden=1;
 var dg=clipById('dig');
 CLIPS.push({id:'dig_low',hidden:1,name:'Dig (weak)',net:null,keys:[
  {t:0,P:P({p:8,s:[4],n:[-6],h:[-8],aL:[20,15,0,60,0],aR:[20,15,0,60,0],lL:[25,12,0,35,0,1],lR:[25,12,0,35,0,1]})},
  {t:.4,P:P({p:12,s:[6],n:[-10],h:[-10],aL:[30,15,0,40,0],aR:[30,15,0,40,0],lL:[30,14,0,40,0,1],lR:[22,10,0,30,0,1],fx:-.25})},
  {t:.58,fx:'OOF!',P:P({p:10,s:[4],n:[-14],h:[-6],aL:{ik:[.03,-.06,.17],pole:[1,-.6,.3],wr:5},aR:{ik:[.03,-.06,.17],pole:[1,-.6,.3],wr:5},lL:[25,14,0,30,0,1],lR:[18,10,0,24,0,1],fx:-.3,mo:.6})},
  {t:.74,P:P({p:-20,s:[-14],n:[-5],h:[10],aL:[110,45,0,40,0],aR:[95,40,0,40,0],lL:[-8,12,0,20,0,1],lR:[28,12,0,40,0,1],fx:-.3,fz:-.35,mo:.8})},
  {t:.98,e:'out',P:P({p:-8,s:[12],n:[-8],h:[-5],aL:[-45,28,0,12,-30],aR:[-45,28,0,12,-30],lL:[82,16,0,72,20,0],lR:[78,16,0,60,20,0],fx:-.3,fz:-.6,mo:.6})},
  {t:1.7,P:P({p:-6,s:[14],n:[-10],h:[6,-18,0],aL:[-45,28,0,12,-30],aR:[-45,28,0,12,-30],lL:[82,16,0,72,20,0],lR:[78,16,0,60,20,0],fx:-.3,fz:-.6,mo:.3})},
  {t:2.2,P:P({p:30,s:[12],n:[-10],h:[-6],aL:[40,20,0,15,40],aR:[10,15,0,30,0],lL:[85,12,0,95,0,1],lR:[-10,8,0,96,40,0],fx:-.3,fz:-.6})},
  {t:2.7,P:RD({fx:-.3,fz:-.6})},{t:2.9,P:RD({fx:-.3,fz:-.6})}],
  ball:[{t:0,p:[-.6,2.3,4.6],arc:.1},{t:.58,at:'LR',off:[0,.03,.05],arc:1.4},{t:1.5,p:[1.4,4.6,1.2]}]});
 CLIPS.push({id:'dig_high',hidden:1,name:'Dig (strong)',net:null,keys:dg.keys,ball:[{t:0,p:[-1.3,2.3,4.6],arc:.1},{t:.58,at:'LR',off:[0,.03,.05],arc:1.4},{t:1.5,p:[1.4,4.6,1.2]}]});
 var bk=clipById('block');
 CLIPS.push({id:'block_low',hidden:1,name:'Block (weak)',net:.48,keys:[
  bk.keys[0],
  {t:.4,P:P({p:8,s:[4],h:[-10],aL:{ik:[.13,.16,.08],pole:[1,-.6,0]},aR:{ik:[.13,.16,.08],pole:[1,-.6,0]},lL:[45,12,0,60,0,1],lR:[45,12,0,60,0,1]})},
  {t:.62,e:'out',P:P({p:0,h:[-18],aL:{ik:[.13,.38,.02],pole:[1,-.2,0]},aR:{ik:[.13,.38,.02],pole:[1,-.2,0]},lL:[3,6,0,5,30,0],lR:[3,6,0,5,30,0],gnd:0,air:.08})},
  {t:.8,e:'in',fx:'touch…',P:P({p:-4,s:[-4],n:[-12],h:[-22],aL:{ik:[.15,.45,.0],pole:[1,0,0],wr:-25},aR:{ik:[.15,.45,.0],pole:[1,0,0],wr:-25},lL:[8,6,0,14,35,0],lR:[8,6,0,14,35,0],gnd:0,air:.36})},
  {t:1.02,P:P({p:16,h:[-30,20,0],aL:[90,30,0,30,0],aR:[90,30,0,30,0],lL:[45,12,0,70,0,1],lR:[45,12,0,70,0,1]})},
  {t:1.5,P:bk.keys[0].P}],
  ball:[{t:.3,p:[.4,3.4,3.6]},{t:.8,at:'LR',off:[0,.1,.04],arc:.9},{t:1.45,p:[.8,1.2,-3.6]}]});
 CLIPS.push({id:'block_high',hidden:1,name:'Block (strong)',net:.48,keys:bk.keys,ball:[{t:.3,p:[.4,3.8,3.6]},{t:.8,at:'LR',off:[0,.08,.1]},{t:1.15,p:[.2,.11,2.2]}]});
 CLIPS.push({id:'set_low',hidden:1,name:'Set (weak)',net:null,keys:[
  {t:0,P:P({p:6,s:[3],h:[-10],aL:[30,15,0,70,0],aR:[30,15,0,70,0],lL:[20,8,0,25,0,1],lR:[20,8,0,25,0,1]})},
  {t:.32,P:P({p:6,s:[0],n:[-10],h:[-24],aL:{ik:[.09,.22,.13],pole:[1,-.6,.2],wr:-20},aR:{ik:[.09,.22,.13],pole:[1,-.6,.2],wr:-20},lL:[22,10,0,25,0,1],lR:[18,10,0,20,0,1],fx:.12})},
  {t:.42,fx:'oops',P:P({p:8,s:[2],n:[-10],h:[-24],aL:{ik:[.08,.27,.15],pole:[1,-.4,.2],wr:-30},aR:{ik:[.08,.27,.15],pole:[1,-.4,.2],wr:-30},lL:[18,10,0,18,0,1],lR:[14,10,0,15,0,1],fx:.12,mo:.4})},
  {t:.8,P:P({p:6,s:[3],h:[-14,20,0],aL:[140,22,0,30,-10],aR:[140,22,0,30,-10],lL:[15,8,0,15,0,1],lR:[15,8,0,15,0,1],fx:.12})},
  {t:1.3,P:P({p:6,s:[3],h:[-10],aL:[30,15,0,70,0],aR:[30,15,0,70,0],lL:[20,8,0,25,0,1],lR:[20,8,0,25,0,1],fx:.12})}],
  ball:[{t:0,p:[.9,4.5,1.9]},{t:.42,at:'LR',off:[0,.045,.05],arc:.4},{t:1.2,p:[1.7,2.6,1.6]}]});
 CLIPS.push({id:'set_high',hidden:1,name:'Set (strong)',net:null,keys:clipById('set').keys,ball:[{t:0,p:[.4,4.5,1.6]},{t:.44,at:'LR',off:[0,.045,.02],arc:1.5},{t:1.3,p:[3.6,4.4,.3]}]});
/* standing back set: same square stance facing the target side, but the ball is taken above the forehead and pushed up and over the head: the spine arches, the head tips back, the arms finish up and behind */
 CLIPS.push({id:'set_back',name:'Back set (standing)',desc:'Square to the target side, take the ball above the forehead, then arch and push it up and back over the head.',net:null,keys:[
  {t:0,P:P({p:6,s:[3],h:[-10],aL:[30,15,0,70,0],aR:[30,15,0,70,0],lL:[20,8,0,25,0,1],lR:[20,8,0,25,0,1]})},
  {t:.26,P:P({p:8,s:[0],n:[-18],h:[-28],aL:{ik:[.08,.29,.08],pole:[1,-.5,.1],wr:-44},aR:{ik:[.08,.29,.08],pole:[1,-.5,.1],wr:-44},lL:[48,10,0,66,0,1],lR:[48,10,0,66,0,1]})},
  {t:.44,fx:'BACK SET!',P:P({p:0,s:[-9],n:[-26],h:[-38],aL:{ik:[.05,.4,-.02],pole:[1,-.3,0],wr:-22},aR:{ik:[.05,.4,-.02],pole:[1,-.3,0],wr:-22},lL:[26,10,0,36,10,1],lR:[26,10,0,36,10,1]})},
  {t:.58,P:P({p:-3,s:[-16],c:[-8,0,0],n:[-30],h:[-46],aL:[176,-6,0,6,-10],aR:[176,-6,0,6,-10],lL:[4,8,0,8,28,1],lR:[4,8,0,8,28,1]})},
  {t:.84,P:P({p:-2,s:[-12],c:[-6,0,0],n:[-24],h:[-38],aL:[172,-6,0,6,-10],aR:[172,-6,0,6,-10],lL:[6,8,0,8,16,1],lR:[6,8,0,8,16,1]})},
  {t:1.3,P:P({p:6,s:[3],h:[-10],aL:[30,15,0,70,0],aR:[30,15,0,70,0],lL:[20,8,0,25,0,1],lR:[20,8,0,25,0,1]})}],
  ball:[{t:0,p:[.4,4.5,1.6]},{t:.44,at:'LR',off:[0,.045,-.01],arc:1.3},{t:1.3,p:[-3.6,4.4,-.3]}]});

})();

/* ---------- spike polish: reach + draw-back, heavier staggered landing, look-down ---------- */
(function(){var LGR=[[12,8,0,98,35,0],[-12,8,0,118,35,0]];
 /* reach pose before the cock-back: off-arm stretches long, hitting arm bent at the chest */
 [['spike',0,1.0,.78],['backrow',-1.6,1.0,.76],['snap',0,.9,.5]].forEach(function(q){var c=clipById(q[0]);if(!c)return;var dr=q[0]==='backrow'?2.1:1.25,t=q[2],i=0;c.keys.forEach(function(k,j){if(k.t<t)i=j});
  c.keys.splice(i+1,0,{t:t,e:'out',P:P({p:-6,s:[-16],c:[-8,-26,-8],n:[-10],h:[-22,20,0],aL:[166,26,0,6,-24],aR:[48,34,0,108,0],lL:LGR[0],lR:LGR[1],gnd:0,air:q[3],fz:q[1]+2.2+dr*(t-.84)})})});
 /* full reach: extra draw-back key between the reach pose and the hit */
 (function(){var rc=clipById('reach'),i=0;rc.keys.forEach(function(k,j){if(k.t===1.12)i=j});
  rc.keys.splice(i+1,0,{t:1.2,e:'out',P:P({p:-8,s:[-20],c:[-8,-34,-12],n:[-10],h:[-22,25,0],aL:[163,26,0,6,-22],aR:[152,34,0,125,25],lL:LGR[0],lR:LGR[1],gnd:0,air:1.16,fz:2.2+1.25*(1.2-.84)})})})();
 /* landing: fall with gravity, reach for the floor looking down, plant a staggered stance, absorb, unwind */
 ['spike','circle','snap','backrow','reach','roll','spike_low'].forEach(function(id){var c=clipById(id);if(!c)return;var n=c.keys.length,F=c.keys[n-4],L=c.keys[n-3],tL=L.t,fz=L.P.fz,fa=Math.max(.04,(F.P.air||0)*Math.pow(.07/Math.max(.1,tL-F.t),2));c.ld=F.t;
  c.keys.splice(n-3,3,
   {t:tL-.07,e:'lin',P:P({p:20,s:[10],c:[6,-14,0],n:[8],h:[18],aL:[28,38,0,36,0],aR:[24,38,0,40,0],lL:[42,8,0,30,10,0],lR:[2,8,0,52,30,0],gnd:0,air:fa,fz:fz-.03})},
   {t:tL,e:'out',P:P({p:34,s:[16],c:[8,-18,0],n:[12],h:[16],aL:[48,26,0,50,0],aR:[44,26,0,54,0],lL:[66,12,0,78,0,1],lR:[-8,14,0,44,25,1],fz:fz})},
   {t:tL+.1,e:'out',P:P({p:38,s:[20],c:[8,-8,0],n:[14],h:[14],aL:[58,22,0,60,0],aR:[54,22,0,64,0],lL:[74,14,0,96,0,1],lR:[2,16,0,64,25,1],fz:fz+.04})},
   {t:tL+.32,e:'out',P:RD({p:26,h:[-8],aL:[30,22,0,60,10],aR:[30,22,0,60,10],fz:fz+.1})},
   {t:tL+.58,P:RD({fz:fz+.12})},{t:tL+.95,P:RD({fz:fz+.12})})})})();

/* ---------- SUPER spike (full HYPE): deeper load, higher leap, longer hang, bigger coil and unwind, heavy landing ---------- */
(function(){var S=SPK({id:'super',name:'Spike · SUPER',desc:'',air:[.3,1.3,1.38,.95],tW:1.2,tH:1.4,tF:1.58,tL:1.92,arch:-24,crunch:24,tw:{wind:-50,hit:36,fol:42},
 body:{take:[-14,-5],wind:[-42,-15],hit:[30,16],fol:[42,20],land:[14,6]},
 arms:{take:[[150,14,0,12,0],[150,20,0,22,0]],wind:[[170,14,0,10,-10],[150,40,0,135,30]],hit:[[20,24,0,95,0],[172,12,0,2,-34]],fol:[[5,22,0,60,0],[-5,-10,0,30,0]],land:[[40,40,0,30,0],[25,30,0,50,0]]}});
 S.hidden=1;CLIPS.push(S);
 /* reach pose before the cock-back, like the normal power swing */
 var i=0;S.keys.forEach(function(k,j){if(k.t<1.06)i=j});
 S.keys.splice(i+1,0,{t:1.06,e:'out',P:P({p:-6,py:-30,pr:-11,s:[-18],c:[-8,-30,-10],n:[-10],h:[-22,20,0],aL:[166,26,0,6,-24],aR:[48,34,0,108,0],lL:[12,8,0,98,35,0],lR:[-12,8,0,118,35,0],gnd:0,air:1.15,fz:2.2+1.25*(1.06-.84)})});
 /* heavy landing: falls hard, front knee deep, back knee nearly on the floor, looks down, then rises */
 var n=S.keys.length,F=S.keys[n-4],L=S.keys[n-3],tL=L.t,fz=L.P.fz;S.ld=F.t;
 S.keys.splice(n-3,3,
  {t:tL-.07,e:'lin',P:P({p:22,s:[12],c:[6,-14,0],n:[8],h:[18],aL:[28,38,0,36,0],aR:[24,38,0,40,0],lL:[42,8,0,30,10,0],lR:[2,8,0,52,30,0],gnd:0,air:.08,fz:fz-.03})},
  {t:tL,e:'out',P:P({p:42,py:14,pr:6,s:[22],c:[8,-18,0],n:[16],h:[18],aL:[52,30,0,46,0],aR:[44,26,0,54,0],lL:[85,14,0,118,0,1],lR:[-6,14,0,120,40,1],fz:fz})},
  {t:tL+.16,e:'out',P:P({p:46,s:[26],c:[8,-8,0],n:[18],h:[16],aL:[60,22,0,60,0],aR:[56,22,0,64,0],lL:[88,14,0,126,0,1],lR:[4,16,0,130,40,1],fz:fz+.04})},
  {t:tL+.5,e:'out',P:RD({p:26,h:[-8],aL:[30,22,0,60,10],aR:[30,22,0,60,10],fz:fz+.1})},
  {t:tL+.76,P:RD({fz:fz+.12})},{t:tL+1.1,P:RD({fz:fz+.12})})})();

/* ---------- setter clips: jump set / run-through set / back set ---------- */
(function(){
 var HU=function(y,x,z,wr){return {ik:[x==null?.07:x,y,z==null?.1:z],pole:[1,-.4,.1],wr:wr==null?-45:wr}};
 var STEPA={lL:[34,8,0,42,-5,1],lR:[-24,8,0,58,28,0]},STEPB={lL:[-24,8,0,58,28,0],lR:[34,8,0,42,-5,1]};
 function run(o,st){return P(Object.assign({p:11,s:[3],n:[-12],h:[-24],aL:HU(.13,.12,.18,-15),aR:HU(.13,.12,.18,-15)},st,o))}
 var JS=clipById('set');
 var jset={id:'jset',hand:{a:.76,r:.92},name:'Jump set (on the move)',desc:'Run into the ball, load, jump and set at the peak, drifting toward the net.',net:2.55,keys:[
  {t:0,P:run({fz:-0.5,yaw:0},STEPA)},
  {t:.16,P:run({fz:-0.12,yaw:25},STEPB)},
  {t:.32,P:run({fz:0.22,yaw:60,p:14,aL:HU(.2,.1,.16,-25),aR:HU(.2,.1,.16,-25)},STEPA)},
  {t:.44,P:P({p:25,s:[-2],n:[-16],h:[-28],aL:HU(.3,.07,.12,-45),aR:HU(.3,.07,.12,-45),lL:[72,12,0,102,0,1],lR:[66,12,0,96,0,1],fz:0.45,yaw:90})},
  {t:.58,e:'out',P:P({p:8,s:[-6],n:[-14],h:[-32],aL:HU(.36,.06,.1,-45),aR:HU(.36,.06,.1,-45),lL:[10,8,0,12,40,0],lR:[8,8,0,10,40,0],gnd:0,air:.12,fz:0.55,yaw:90})},
  {t:.72,e:'out',P:P({p:2,s:[-8],n:[-14],h:[-34],aL:HU(.42,.06,.08,-40),aR:HU(.42,.06,.08,-40),lL:[-2,8,0,16,34,0],lR:[-4,8,0,20,34,0],gnd:0,air:.42,fz:0.65,yaw:90})},
  {t:.84,e:'out',fx:'SET!',P:P({p:0,s:[-10],c:[0,-6,0],n:[-14],h:[-38],aL:HU(.45,.06,.06,-40),aR:HU(.45,.06,.06,-40),lL:[-4,8,0,22,34,0],lR:[-8,8,0,28,34,0],gnd:0,air:.56,fz:0.7,yaw:90})},
  {t:.96,e:'in',P:P({p:0,s:[-9],c:[0,-12,0],n:[-12],h:[-34],aL:[172,-5,0,6,-32],aR:[172,-5,0,6,-32],lL:[-2,8,0,16,34,0],lR:[-4,8,0,20,34,0],gnd:0,air:.5,fz:0.8,yaw:90})},
  {t:1.1,e:'in',P:P({p:4,s:[-4],c:[0,-8,0],n:[-8],h:[-20],aL:[154,-4,0,12,-10],aR:[154,-4,0,12,-10],lL:[4,8,0,12,34,0],lR:[3,8,0,12,34,0],gnd:0,air:.18,fz:0.9,yaw:90})},
  {t:1.22,P:P({p:28,s:[8],n:[-10],h:[-14],aL:[55,28,0,45,0],aR:[55,28,0,45,0],lL:[58,12,0,86,0,1],lR:[54,12,0,82,0,1],fz:0.98,yaw:90})},
  {t:1.5,P:RD({fz:1.05,yaw:90})},{t:1.85,P:RD({fz:1.05,yaw:90})}],
  ball:[{t:0,p:[.15,5.6,-1.8]},{t:.78,at:'LR',off:[0,.035,.02]},{t:.9,at:'LR',off:[0,.05,.0],arc:1.4},{t:1.55,p:[3.3,4.5,2.2]}]};
 var rset={id:'rset',hand:{a:.4,r:.56},name:'Run-through set',desc:'Two quick steps under the ball, then set without stopping.',net:2.55,keys:[
  {t:0,P:run({fz:-0.5,yaw:0},STEPA)},
  {t:.16,P:run({fz:-0.05,yaw:30},STEPB)},
  {t:.32,P:P({p:18,s:[0],n:[-16],h:[-28],aL:HU(.28,.07,.12,-45),aR:HU(.28,.07,.12,-45),lL:[50,10,0,70,0,1],lR:[44,10,0,62,0,1],fz:0.35,yaw:80})},
  {t:.46,e:'out',fx:'SET!',P:P({p:4,s:[-6],n:[-14],h:[-32],aL:HU(.45,.06,.06,-40),aR:HU(.45,.06,.06,-40),lL:[10,8,0,14,28,0],lR:[6,8,0,10,30,0],fz:0.55,yaw:90})},
  {t:.66,P:P({p:5,s:[-6],c:[0,-10,0],n:[-12],h:[-28],aL:[168,-5,0,8,-20],aR:[168,-5,0,8,-20],lL:[14,8,0,20,10,1],lR:[10,8,0,16,10,1],fz:0.65,yaw:90})},
  {t:.95,P:P({p:8,s:[0],n:[-8],h:[-14],aL:[60,22,0,40,0],aR:[60,22,0,40,0],lL:[24,8,0,30,0,1],lR:[20,8,0,26,0,1],fz:0.72,yaw:90})},
  {t:1.25,P:RD({fz:0.75,yaw:90})},{t:1.6,P:RD({fz:0.75,yaw:90})}],
  ball:[{t:0,p:[.1,4.0,-.8]},{t:.4,at:'LR',off:[0,.035,.02]},{t:.52,at:'LR',off:[0,.05,.0],arc:1.3},{t:1.2,p:[3.3,4.4,2.0]}]};
 var bset={id:'bset',hand:{a:.69,r:.85},name:'Back set (jump)',desc:'Run-in, square to zone 3, receive the ball upright above the forehead, then arch and push it back over the head to zone 2.',net:2.55,keys:[
  {t:0,P:run({fz:-.5,yaw:0},STEPA)},
  {t:.16,P:run({fz:-.12,yaw:25},STEPB)},
  {t:.32,P:run({fz:.22,yaw:60,p:14,aL:HU(.2,.1,.16,-25),aR:HU(.2,.1,.16,-25)},STEPA)},
  {t:.44,P:P({p:25,s:[-2],n:[-16],h:[-28],aL:HU(.3,.07,.12,-45),aR:HU(.3,.07,.12,-45),lL:[72,12,0,102,0,1],lR:[66,12,0,96,0,1],fz:.45,yaw:90})},
  {t:.58,e:'out',P:P({p:6,s:[-4],n:[-14],h:[-34],aL:HU(.36,.06,.08,-45),aR:HU(.36,.06,.08,-45),lL:[8,8,0,12,40,0],lR:[4,8,0,10,40,0],gnd:0,air:.12,fz:.55,yaw:90})},
  {t:.69,e:'out',P:P({p:3,s:[-6],n:[-14],h:[-38],aL:HU(.43,.06,.05,-42),aR:HU(.43,.06,.05,-42),lL:[-2,8,0,16,34,0],lR:[-4,8,0,20,34,0],gnd:0,air:.42,fz:.65,yaw:90})},
  {t:.77,P:P({p:-1,s:[-8],c:[0,-4,0],n:[-16],h:[-42],aL:HU(.47,.06,-.03,-38),aR:HU(.47,.06,-.03,-38),lL:[-4,8,0,22,34,0],lR:[-8,8,0,28,34,0],gnd:0,air:.52,fz:.7,yaw:90})},
  {t:.85,e:'out',fx:'BACK SET!',P:P({p:-4,s:[-15],c:[0,-6,0],n:[-20],h:[-48],aL:HU(.52,.06,-.18,-30),aR:HU(.52,.06,-.18,-30),lL:[-8,8,0,28,34,0],lR:[-12,8,0,34,34,0],gnd:0,air:.56,fz:.8,yaw:90})},
  {t:.98,e:'in',P:P({p:-3,s:[-12],c:[0,-5,0],n:[-18],h:[-44],aL:HU(.5,.06,-.24,-30),aR:HU(.5,.06,-.24,-30),lL:[-6,8,0,24,34,0],lR:[-10,8,0,30,34,0],gnd:0,air:.3,fz:.88,yaw:90})},
  {t:1.1,e:'in',P:P({p:2,s:[-10],c:[0,-8,0],n:[-10],h:[-24],aL:HU(.4,.06,-.1,-30),aR:HU(.4,.06,-.1,-30),lL:[4,8,0,12,34,0],lR:[3,8,0,12,34,0],gnd:0,air:.1,fz:.94,yaw:90})},
  {t:1.22,P:P({p:28,s:[8],n:[-10],h:[-14],aL:[55,28,0,45,0],aR:[55,28,0,45,0],lL:[58,12,0,86,0,1],lR:[54,12,0,82,0,1],fz:1.0,yaw:90})},
  {t:1.5,P:RD({fz:1.05,yaw:90})},{t:1.85,P:RD({fz:1.05,yaw:90})}],
  ball:[{t:0,p:[.15,5.6,-1.8]},{t:.69,at:'LR',off:[0,.035,.03]},{t:.77,at:'LR',off:[0,.035,0]},{t:.85,at:'LR',off:[0,.05,-.06],arc:1.4},{t:1.55,p:[-3.4,4.5,1.9]}]};

CLIPS.splice(CLIPS.indexOf(JS)+1,0,jset,rset,bset);
})();

/* ---------- dead-ball loops (huddles, scolding, celebrations) ---------- */
(function(){var HIP={ik:[.13,-.13,-.03],pole:[1,0,-1],wr:0};function L(id,keys){CLIPS.push({id:id,hidden:1,loop:1,name:id,net:null,keys:keys})}
 L('clap',[{t:0,P:P({p:4,h:[-6],aL:{ik:[.2,.1,.18],pole:[1,-.6,0]},aR:{ik:[.2,.1,.18],pole:[1,-.6,0]},mo:.5})},{t:.18,P:P({p:4,h:[-6],aL:{ik:[.015,.12,.22],pole:[1,-.6,0]},aR:{ik:[.015,.12,.22],pole:[1,-.6,0]},mo:.2,lift:.02})},{t:.36,P:P({p:4,h:[-6],aL:{ik:[.2,.1,.18],pole:[1,-.6,0]},aR:{ik:[.2,.1,.18],pole:[1,-.6,0]},mo:.5})}]);
 L('pump',[{t:0,P:P({p:12,s:[10],aR:{ik:[.17,.02,.1],pole:[.4,-1,-1]},aL:[20,20,0,60,0],lL:[35,12,0,45,0,1],lR:[25,12,0,35,0,1],mo:1})},{t:.32,P:P({p:4,s:[0],h:[-20],aR:{ik:[.16,.27,.08],pole:[.4,-1,-.6]},aL:[20,20,0,60,0],lL:[15,12,0,20,0,1],lR:[10,12,0,15,0,1],mo:.7,lift:.05})},{t:.7,P:P({p:12,s:[10],aR:{ik:[.17,.02,.1],pole:[.4,-1,-1]},aL:[20,20,0,60,0],lL:[35,12,0,45,0,1],lR:[25,12,0,35,0,1],mo:1})}]);
 L('flex',[{t:0,P:P({s:[-8],h:[-16],aL:{ik:[.22,.2,.02],pole:[1,-.3,-.3]},aR:{ik:[.22,.2,.02],pole:[1,-.3,-.3]},lL:[8,16,0,14,0,1],lR:[8,16,0,14,0,1],mo:1})},{t:.6,P:P({s:[-12],h:[-24],aL:{ik:[.22,.24,.03],pole:[1,-.3,-.3]},aR:{ik:[.22,.24,.03],pole:[1,-.3,-.3]},lL:[8,16,0,14,0,1],lR:[8,16,0,14,0,1],mo:.8,lift:.02})},{t:1.2,P:P({s:[-8],h:[-16],aL:{ik:[.22,.2,.02],pole:[1,-.3,-.3]},aR:{ik:[.22,.2,.02],pole:[1,-.3,-.3]},lL:[8,16,0,14,0,1],lR:[8,16,0,14,0,1],mo:1})}]);
 L('point',[{t:0,P:P({s:[-6],h:[-34],aR:[178,8,0,0,0],aL:[30,20,0,80,0],mo:.6})},{t:.5,P:P({s:[-8],h:[-28,10,0],aR:[170,14,0,6,0],aL:[30,20,0,80,0],mo:.3,lift:.02})},{t:1,P:P({s:[-6],h:[-34],aR:[178,8,0,0,0],aL:[30,20,0,80,0],mo:.6})}]);
 L('highfive',[{t:0,P:P({p:6,aR:[95,20,0,70,0],aL:[20,15,0,40,0],mo:.4})},{t:.3,P:P({p:-4,s:[-6],h:[-20],aR:[172,14,0,8,0],aL:[20,15,0,40,0],mo:.8,lift:.06})},{t:.42,P:P({p:8,s:[6],h:[-6],aR:[130,10,0,8,-30],aL:[20,15,0,40,0],mo:1})},{t:1,P:P({p:6,aR:[95,20,0,70,0],aL:[20,15,0,40,0],mo:.4})}]);
 L('huddle',[{t:0,P:P({p:32,s:[12],n:[8],h:[18],aL:[72,78,0,15,0],aR:[72,78,0,15,0],lL:[32,14,0,38,0,1],lR:[32,14,0,38,0,1]})},{t:.8,P:P({p:35,s:[14],n:[10],h:[24],aL:[72,80,0,18,0],aR:[72,80,0,18,0],lL:[36,14,0,44,0,1],lR:[36,14,0,44,0,1]})},{t:1.6,P:P({p:32,s:[12],n:[8],h:[18],aL:[72,78,0,15,0],aR:[72,78,0,15,0],lL:[32,14,0,38,0,1],lR:[32,14,0,38,0,1]})}]);
 L('huddleJump',[{t:0,P:P({p:18,s:[8],h:[-4],aL:[80,80,0,15,0],aR:[80,80,0,15,0],lL:[40,12,0,60,0,1],lR:[40,12,0,60,0,1],mo:.8})},{t:.33,e:'in',P:P({p:4,s:[0],h:[-16],aL:[95,80,0,10,0],aR:[95,80,0,10,0],lL:[5,8,0,25,30,0],lR:[5,8,0,25,30,0],gnd:0,air:.28,mo:1})},{t:.66,P:P({p:18,s:[8],h:[-4],aL:[80,80,0,15,0],aR:[80,80,0,15,0],lL:[40,12,0,60,0,1],lR:[40,12,0,60,0,1],mo:.8})}]);
 L('scold',[{t:0,P:P({s:[6],h:[-4,14,0],aR:[85,8,0,8,0],aL:HIP,mo:.9})},{t:.25,P:P({s:[10],h:[0,-12,0],aR:[68,8,0,28,0],aL:HIP,mo:.15})},{t:.5,P:P({s:[6],h:[-4,14,0],aR:[85,8,0,8,0],aL:HIP,mo:.9})},{t:.75,P:P({s:[10],h:[0,-10,0],aR:[70,8,0,25,0],aL:HIP,mo:.2})},{t:1,P:P({s:[6],h:[-4,14,0],aR:[85,8,0,8,0],aL:HIP,mo:.9})}]);
 L('scolded',[{t:0,P:P({p:4,s:[6],n:[10],h:[22],aL:HIP,aR:HIP})},{t:.7,P:P({p:5,s:[8],n:[12],h:[32],aL:HIP,aR:HIP})},{t:1.4,P:P({p:4,s:[6],n:[10],h:[22],aL:HIP,aR:HIP})}]);
 L('handsHips',[{t:0,P:P({p:2,h:[-4,18,0],aL:HIP,aR:HIP,lL:[0,6,0,4,0,1],lR:[6,10,0,12,0,1]})},{t:.9,P:P({p:2,h:[-6,-18,0],aL:HIP,aR:HIP,lL:[4,8,0,10,0,1],lR:[0,6,0,4,0,1]})},{t:1.8,P:P({p:2,h:[-4,18,0],aL:HIP,aR:HIP,lL:[0,6,0,4,0,1],lR:[6,10,0,12,0,1]})}]);
})();
/* ---------- extra dead-ball reactions (picked at random after each rally so no two endings look alike) ---------- */
(function(){var HIP={ik:[.13,-.13,-.03],pole:[1,0,-1],wr:0};function L(id,keys){CLIPS.push({id:id,hidden:1,loop:1,name:id,net:null,keys:keys})}
 L('roar',[{t:0,P:P({p:-6,h:[-26],aL:[150,50,0,40,0],aR:[150,50,0,40,0],lL:[12,14,0,24,0,1],lR:[12,14,0,24,0,1],mo:1})},{t:.4,P:P({p:-10,h:[-32],aL:[165,55,0,20,0],aR:[165,55,0,20,0],lL:[6,12,0,12,0,1],lR:[6,12,0,12,0,1],mo:1,lift:.03})},{t:.8,P:P({p:-6,h:[-26],aL:[150,50,0,40,0],aR:[150,50,0,40,0],lL:[12,14,0,24,0,1],lR:[12,14,0,24,0,1],mo:1})}]);
 L('dance',[{t:0,P:P({s:[10],h:[0,12,0],aL:[130,30,0,90,0],aR:[40,25,0,70,0],lL:[22,12,0,34,0,1],lR:[4,10,0,8,0,1],mo:1})},{t:.35,P:P({s:[-10],h:[0,-12,0],aL:[40,25,0,70,0],aR:[130,30,0,90,0],lL:[4,10,0,8,0,1],lR:[22,12,0,34,0,1],mo:1,lift:.02})},{t:.7,P:P({s:[10],h:[0,12,0],aL:[130,30,0,90,0],aR:[40,25,0,70,0],lL:[22,12,0,34,0,1],lR:[4,10,0,8,0,1],mo:1})}]);
 L('sulk',[{t:0,P:P({p:30,s:[10],n:[14],h:[28],aL:[22,10,0,6,0],aR:[22,10,0,6,0],lL:[22,10,0,36,0,1],lR:[22,10,0,36,0,1]})},{t:1.1,P:P({p:34,s:[12],n:[16],h:[34],aL:[24,10,0,6,0],aR:[24,10,0,6,0],lL:[24,10,0,40,0,1],lR:[24,10,0,40,0,1]})},{t:2.2,P:P({p:30,s:[10],n:[14],h:[28],aL:[22,10,0,6,0],aR:[22,10,0,6,0],lL:[22,10,0,36,0,1],lR:[22,10,0,36,0,1]})}]);
 L('headHold',[{t:0,P:P({p:6,h:[18],aL:[150,30,0,125,0],aR:[150,30,0,125,0],mo:.5})},{t:.9,P:P({p:9,h:[26,8,0],aL:[155,30,0,130,0],aR:[155,30,0,130,0],mo:.5})},{t:1.8,P:P({p:6,h:[18],aL:[150,30,0,125,0],aR:[150,30,0,125,0],mo:.5})}]);
 L('wave',[{t:0,P:P({h:[-8],aR:[165,30,0,30,0],aL:HIP,mo:.6})},{t:.3,P:P({h:[-8],aR:[165,30,0,70,0],aL:HIP,mo:.6})},{t:.6,P:P({h:[-8],aR:[165,30,0,30,0],aL:HIP,mo:.6})}]);
 L('salute',[{t:0,P:P({p:-2,h:[-6],aR:[120,12,0,135,0],aL:[10,10,0,10,0],mo:.5})},{t:1,P:P({p:-3,h:[-8],aR:[122,12,0,138,0],aL:[10,10,0,10,0],mo:.5})},{t:2,P:P({p:-2,h:[-6],aR:[120,12,0,135,0],aL:[10,10,0,10,0],mo:.5})}]);
 L('bounce',[{t:0,P:P({p:8,aL:[40,20,0,60,0],aR:[40,20,0,60,0],lL:[30,12,0,48,0,1],lR:[30,12,0,48,0,1],mo:1})},{t:.25,P:P({p:2,aL:[55,24,0,40,0],aR:[55,24,0,40,0],lL:[6,10,0,10,0,1],lR:[6,10,0,10,0,1],mo:1,lift:.05})},{t:.5,P:P({p:8,aL:[40,20,0,60,0],aR:[40,20,0,60,0],lL:[30,12,0,48,0,1],lR:[30,12,0,48,0,1],mo:1})}]);
 L('shrug',[{t:0,P:P({s:[4],h:[-4,14,0],aL:[20,45,0,100,0],aR:[20,45,0,100,0],mo:.6})},{t:.5,P:P({s:[-4],h:[-6,-14,0],aL:[24,50,0,110,0],aR:[24,50,0,110,0],mo:.6,lift:.01})},{t:1,P:P({s:[4],h:[-4,14,0],aL:[20,45,0,100,0],aR:[20,45,0,100,0],mo:.6})}]);
})();
var SKILLS={
 serve:{low:'serve_low',high:'jumpserve',lo:['Rating 2','Underhand only','Slow pendulum swing with no power. The ball drops into the net — dead ball, point to the other side.'],hi:['Rating 9','Jump power serve','High toss, 3-step approach, full spike swing in the air. Fast, heavy, with topspin.']},
 spike:{low:'spike_low',high:'spike',lo:['Rating 2','Small hop, bent arm','Barely leaves the floor, short backswing, contact low with a bent elbow. Ball loops softly.'],hi:['Rating 9','Bow-and-arrow, ~1.1 m jump','Big approach, long hang time, full cock and whip. Ball goes straight down.']},
 dig:{low:'dig_low',high:'dig_high',lo:['Rating 2','Perfect pass, but bowled over','Timed it right, so the pass still goes up perfectly to the setter. But the hit knocks them back onto their butt, and they are slow to get up for the next play.'],hi:['Rating 9','Perfect pass, stays on their feet','Reads early, wide lunge, straight platform. Absorbs the hit, passes to the setter and is ready again right away.']},
 block:{low:'block_low',high:'block_high',lo:['Rating 2','Late jump, hands apart','Jumps late and low, hands go straight up and wide. Ball deflects off the fingers and out behind.'],hi:['Rating 9','On time, hands over the net','Loads early, jumps high, presses both hands over the tape. Stuffs the ball straight down.']},
 set:{low:'set_low',high:'set_high',lo:['Rating 2','Lazy feet, low hands','Not under the ball, contact low and in front of the face. Set is short and off target.'],hi:['Rating 9','Square, hands at forehead','Gets under the ball early, extends through it. High, accurate set to the hitter.']}};
function ease(k,e){if(e==='lin')return k;if(e==='in')return k*k;if(e==='out')return 1-(1-k)*(1-k);return k*k*(3-2*k)}
function bake(C,clip){var keys=clip.keys.map(function(k){var ps=k.P;applyFK(C,ps);var q={};JN.forEach(function(n){q[n]=C.J[n].quaternion.clone()});
  return {t:k.t,e:k.e||'io',q:q,aL:ps.aL,aR:ps.aR,pp:ps.p,air:ps.air,gnd:ps.gnd,lift:ps.lift,fz:ps.fz,fx:ps.fx,yaw:ps.yaw,mo:ps.mo,fxT:k.fx}});
 var B={clip:clip,keys:keys,dur:keys[keys.length-1].t,ball:null,fx:keys.filter(function(k){return k.fxT}).map(function(k){return {t:k.t,txt:k.fxT}})};
 var par=C.root.parent,inv=null;if(par&&par.type!=='Scene'){par.updateMatrixWorld(true);inv=new THREE.Matrix4().copy(par.matrixWorld).invert()}
 if(clip.ball){B.ball=clip.ball.map(function(b){var p;if(b.p)p=new THREE.Vector3(b.p[0],b.p[1],b.p[2]);else{evalB(C,B,b.t);p=new THREE.Vector3();
   var hs=b.at==='LR'?['L','R']:[b.at];hs.forEach(function(s){C.hand[s].getWorldPosition(tmpV);if(inv)tmpV.applyMatrix4(inv);p.add(tmpV)});p.multiplyScalar(1/hs.length);
   if(b.off)p.add(new THREE.Vector3(b.off[0]*C.H,b.off[1]*C.H,b.off[2]*C.H))}return {t:b.t,p:p,arc:b.arc||0,netFault:!!b.netFault}})}
 if(B.ball&&clip.net!=null)for(var i=0;i<B.ball.length-1;i++){var a=B.ball[i],c=B.ball[i+1];
  if(c.netFault){var k0=(clip.net-a.p.z)/(c.p.z-a.p.z);if(k0>0&&k0<1){var hp=a.p.clone().lerp(c.p,k0);hp.y+=4*a.arc*k0*(1-k0);hp.y=Math.min(hp.y,NET_TOP-.25);a.hit={k:k0,p:hp,t:a.t+k0*(c.t-a.t),dir:Math.sign(c.p.z-a.p.z)};B.fx.push({t:a.hit.t,txt:'NET!'})}}
  else a.arc=netClear(a.p,c.p,a.arc,clip.net)}
 return B}
var NET_TOP=2.43;
function netClear(a,b,arc,nz){if((a.z-nz)*(b.z-nz)>=0||Math.abs(a.z-nz)<.6||Math.abs(b.z-nz)<.6)return arc;var k=(nz-a.z)/(b.z-a.z),y=lerp(a.y,b.y,k)+4*arc*k*(1-k),need=NET_TOP+.32;
 return y<need?arc+(need-y)/(4*k*(1-k)):arc}
var qa=new THREE.Quaternion();
function evalB(C,B,t,mir){mir=mir||1;var ks=B.keys,i=0;t=cl(t,0,B.dur);while(i<ks.length-2&&t>ks[i+1].t)i++;var a=ks[i],b=ks[i+1]||a,k=b.t>a.t?cl((t-a.t)/(b.t-a.t),0,1):0,kr=k;k=ease(k,a.e);
 JN.forEach(function(n){C.J[n].quaternion.copy(a.q[n]).slerp(b.q[n],k)});
 ['L','R'].forEach(function(s){var x=a['a'+s],y=b['a'+s];if(Array.isArray(x)&&Array.isArray(y)){var sd=s==='L'?1:-1,v=x.map(function(q,i){return lerp(q,y[i],k)});
  C.J['sh'+s].rotation.set(-v[0]*D2R,sd*v[2]*D2R,sd*v[1]*D2R);C.J['el'+s].rotation.set(-v[3]*D2R,0,0);C.J['wr'+s].rotation.set(-v[4]*D2R,0,0)}});
 C.root.position.set(lerp(a.fx,b.fx,kr)*mir,0,lerp(a.fz,b.fz,kr));C.root.rotation.y=lerp(a.yaw,b.yaw,k)*D2R*mir;
 ground(C,lerp(a.gnd,b.gnd,k),lerp(a.air,b.air,k),lerp(a.lift,b.lift,k));setMouth(C,lerp(a.mo,b.mo,k))}
/* ---- hand articulation: fan = finger spread, c1/c2 = knuckle / tip curl, tz/tc = thumb out/curl, wr = wrist ---- */
var FSHAPE={rel:{fan:.12,c1:.31,c2:.39,tz:.55,tc:.2,wr:0},open:{fan:.3,c1:.12,c2:.12,tz:.75,tc:.05,wr:0},ready:{fan:.34,c1:.41,c2:.49,tz:.45,tc:.25,wr:.05},
 reach:{fan:.52,c1:.1,c2:.1,tz:.8,tc:.05,wr:.18},absorb:{fan:.3,c1:.82,c2:.94,tz:.25,tc:.5,wr:.42},snap:{fan:.58,c1:.03,c2:.03,tz:.65,tc:0,wr:-.3}};
var _fv=new THREE.Vector3(),_hv=new THREE.Vector3(),FM=['fan','c1','c2','tz','tc','wr'];
function rmp(t,a,b){return cl((t-a)/(b-a),0,1)}function sst(k){return k*k*(3-2*k)}
function mixS(A,B,k){var o={};FM.forEach(function(n){o[n]=lerp(A[n],B[n],k)});return o}
function applyFing(C,s,S,wrist){var F=C.fing[s];F.g[0].rotation.x=S.c1;F.g[1].rotation.x=S.c2;F.g[0].scale.x=F.g[1].scale.x=.9+S.fan*.8;F.t[0].rotation.set(.5*S.tc,0,-F.sd*S.tz);F.t[1].rotation.set(S.tc,0,0);if(wrist){var w=C.J['wr'+s];if(w)w.rotation.x+=S.wr}}
function handShape(C,B,t){if(!C.fing||!C.J.head)return;var cp=B&&B.clip,id=(cp&&cp.id)||'',hp=cp&&cp.hand,Bm,mode=/block|spike|super|attack|tip|roll|snap|circle|reach|backrow|jset|rset|bset/.test(id)&&!hp?'open':'rel';
 if(hp){var ta=hp.a,tr=hp.r,wR=sst(rmp(t,ta-.24,ta-.08))*(1-sst(rmp(t,ta-.08,ta+.01))),wA=sst(rmp(t,ta-.03,ta+.07))*(1-sst(rmp(t,tr-.07,tr))),wS=sst(rmp(t,tr-.05,tr+.02))*(1-sst(rmp(t,tr+.06,tr+.22))),tot=Math.max(1,wR+wA+wS),P=FSHAPE.ready;
  P=mixS(P,FSHAPE.reach,wR/tot);P=mixS(P,FSHAPE.absorb,wA/tot);P=mixS(P,FSHAPE.snap,wS/tot);Bm=P}
 else Bm=FSHAPE[mode];
 C.J.head.getWorldPosition(_hv);var hy=_hv.y;
 ['L','R'].forEach(function(s){if(!C.fing[s])return;C.hand[s].getWorldPosition(_fv);var a=cl((_fv.y-hy+.3*C.H*.57)/(.3*C.H*.57),0,1);applyFing(C,s,mixS(FSHAPE.rel,Bm,a),!!hp)});C.fshape=null}
function fingRest(C){if(!C.fing||C.fshape==='rel')return;['L','R'].forEach(function(s){if(C.fing[s])applyFing(C,s,FSHAPE.rel,false)});C.fshape='rel'}
var _evalB0=evalB;evalB=function(C,B,t,mir){_evalB0(C,B,t,mir);handShape(C,B,t)};
function ballAt(B,t){var b=B.ball;if(!b||t<b[0].t)return null;for(var j=0;j<b.length;j++)if(b[j].hit&&t>=b[j].hit.t){var h=b[j].hit,e=t-h.t;if(e>1.6)return null;var q=h.p.clone();q.z-=h.dir*Math.min(e,.5)*.5;q.y=Math.max(.11,h.p.y-4.9*e*e);if(q.y<=.11)q.y=.11+Math.abs(Math.sin((e-Math.sqrt((h.p.y-.11)/4.9))*9))*.25*Math.exp(-e*3);return q}
 if(t>b[b.length-1].t+.25)return null;var i=0;while(i<b.length-2&&t>b[i+1].t)i++;var a=b[i],c=b[i+1];
 if(t>c.t){return c.p.clone().add(c.p.clone().sub(a.p).multiplyScalar((t-c.t)/(c.t-a.t)))}
 var k=(t-a.t)/(c.t-a.t),p=a.p.clone().lerp(c.p,k);p.y+=4*a.arc*k*(1-k);return p}

(function(){
var hd=function(id,o){CLIPS.push({id:id,hidden:1,name:id,desc:'',loop:1,net:null,keys:[{t:0,P:P(o)},{t:2,e:'io',P:P(o)}]})};
var HA={pr:2.5,aL:[-14,40,-70,96,0],aR:[3,9,0,14,0],lL:[-2,4,-3,3,0,1],lR:[7,10,8,14,0,1],h:[-7,10,0],n:[-3],s:[0,-3,0]},HB={pr:2.2,aL:[-14,41,-70,97,0],aR:[4,10,0,15,0],lL:[-2,4,-3,3,0,1],lR:[7,10,8,14,0,1],h:[-6,6,0],n:[-3],s:[0,-1,0]};
 CLIPS.push({id:'hero',hidden:1,name:'hero',desc:'',loop:1,net:null,keys:[{t:0,P:P(HA)},{t:1.5,e:'io',P:P(HB)},{t:3,e:'io',P:P(HA)}]});
})();

/* ===== src/look.js ===== */
/* ---------- head look-at ---------- */
var LQ=new THREE.Quaternion(),LP=new THREE.Quaternion(),LF=new THREE.Vector3(),LD=new THREE.Vector3(),LE=new THREE.Vector3(),ID=new THREE.Quaternion();
function lookStep(C,target,want,dt){C.lt=C.lt||new THREE.Vector3(0,1.6,5);C.lw=C.lw||0;
 if(target){if(!C.ltInit){C.lt.copy(target);C.ltInit=true}C.lt.lerp(target,Math.min(1,dt*9))}
 C.lw+=((target&&want?1:0)-C.lw)*Math.min(1,dt*6);if(C.lw<.01)return;
 C.root.updateMatrixWorld(true);var v=C.J.chest.worldToLocal(LE.copy(C.lt));v.y-=.2*C.H;
 var hz=Math.hypot(v.x,v.z),yaw=Math.atan2(v.x,v.z)*cl(hz/(.35*C.H),0,1),pit=Math.atan2(v.y,Math.max(hz,.15*C.H)),beh=Math.abs(yaw)>110*D2R;
 yaw=cl(yaw,-80*D2R,80*D2R);pit=cl(pit,-40*D2R,beh?20*D2R:60*D2R);var w=C.lw*(beh?.6:1);
 [['neck',.4],['head',.6]].forEach(function(js){var j=C.J[js[0]];LQ.setFromEuler(new THREE.Euler(-pit*js[1],yaw*js[1],0,'YXZ'));j.quaternion.slerp(LQ,w)});
 C.root.updateMatrixWorld(true)}
function headPos(c){var v=new THREE.Vector3();c.C.J.head.localToWorld(v.set(0,.06*c.C.H,0));return v}
/* ---------- ponytail physics ---------- */
var gV=new THREE.Vector3(0,-9.8,0),up=new THREE.Vector3(0,1,0),hq=new THREE.Quaternion();
function ponyStep(C,dt,reset){var P=C.pony;if(!P)return;var A=P.anchor.getWorldPosition(new THREE.Vector3());C.headJ.getWorldQuaternion(hq);
 var rest=new THREE.Vector3(0,-.55,-1).normalize().applyQuaternion(hq);
 if(reset||!P.init){for(var i=0;i<P.n;i++){P.pts[i].copy(A).addScaledVector(rest,P.seg*i);P.prev[i].copy(P.pts[i])}P.init=true}
 P.pts[0].copy(A);P.prev[0].copy(A);
 for(i=1;i<P.n;i++){var p=P.pts[i],v=p.clone().sub(P.prev[i]).multiplyScalar(.9);P.prev[i].copy(p);p.add(v).addScaledVector(gV,dt*dt*.6);
  var target=A.clone().addScaledVector(rest,P.seg*i);p.lerp(target,.06)}
 for(var it=0;it<3;it++)for(i=1;i<P.n;i++){var d=P.pts[i].clone().sub(P.pts[i-1]),L=d.length()||1e-6;P.pts[i].copy(P.pts[i-1]).addScaledVector(d,P.seg/L)}
 var ms=P.segs||P.meshes.children;for(i=0;i<P.n-1+1&&i<ms.length-1;i++){var a=P.pts[i],b=P.pts[Math.min(i+1,P.n-1)];var dir=b.clone().sub(a);if(dir.lengthSq()<1e-8)dir.set(0,-1,0);
  ms[i].position.copy(a).lerp(b,.5);ms[i].quaternion.setFromUnitVectors(up,dir.normalize())}
 ms[ms.length-1].position.copy(A)}
function settlePony(C){if(!C.pony)return;ponyStep(C,1/60,true);for(var i=0;i<90;i++)ponyStep(C,1/60)}

/* ===== src/loco.js ===== */
/* stride = how far the planted foot sweeps (relative to the body) over one cycle; measured from the clip itself per character */
function strideOf(c,id){c.strd=c.strd||{};if(c.strd[id]!=null)return c.strd[id];var C=c.C,B=c.bake(id),N=96,V=new THREE.Vector3(),ax=id==='shuffle'?'x':'z',P={L:[],R:[]};
 for(var i=0;i<N;i++){evalB(C,B,B.dur*i/N);ground(C,1,0,0);['L','R'].forEach(function(s){C.J['an'+s].getWorldPosition(V);P[s].push(C.root.worldToLocal(V.clone()))})}
 /* body speed = how fast a grounded foot sweeps backwards; distance per cycle = that speed x cycle time */
 var tot=0,n=0;['L','R'].forEach(function(s){var a=P[s],mn=Math.min.apply(null,a.map(function(p){return p.y})),sw=0,cnt=0;
  for(var i=0;i<N;i++){var b=a[i],nx=a[(i+1)%N];if(b.y<mn+.012*C.H/1.8&&nx.y<mn+.012*C.H/1.8){sw+=nx[ax]-b[ax];cnt++}}if(cnt){tot+=sw/cnt*N;n++}});
 return c.strd[id]=n?tot/n:-.5}
function frac(x){return ((x%1)+1)%1}
var IKV={a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),d:new THREE.Vector3(),q:new THREE.Quaternion(),q2:new THREE.Quaternion(),m:new THREE.Matrix4(),m2:new THREE.Matrix4(),X:new THREE.Vector3(1,0,0),Y:new THREE.Vector3(0,1,0)};
function basisQ(u,f,out){var y=u.clone().normalize(),z=f.clone().sub(y.clone().multiplyScalar(f.dot(y))).normalize(),x=new THREE.Vector3().crossVectors(y,z);IKV.m.makeBasis(x,y,z);return out.setFromRotationMatrix(IKV.m)}
/* two-bone leg IK: puts the ankle on a world point, knee pointing along the body's forward, foot flat at yaw fy */
function legIK(C,s,T,fy,toe){var hip=C.J['hip'+s],kn=C.J['kn'+s],an=C.J['an'+s],pel=hip.parent,sd=s==='L'?1:-1;
 var th=kn.position.length(),sh=an.position.length();pel.updateMatrixWorld(true);var hw=hip.getWorldPosition(new THREE.Vector3()),pq=pel.getWorldQuaternion(new THREE.Quaternion()),pqi=pq.clone().invert();
 var d=T.clone().sub(hw).applyQuaternion(pqi),L=cl(d.length(),Math.abs(th-sh)+.02,(th+sh)*.995),ci=cl((th*th+sh*sh-L*L)/(2*th*sh),-1,1),k=Math.PI-Math.acos(ci);
 var a=new THREE.Vector3(0,-th-sh*Math.cos(k),-sh*Math.sin(k));var fw=new THREE.Vector3(Math.sin(fy)+sd*.0,0,Math.cos(fy)).applyQuaternion(pqi);
 var qA=basisQ(a,new THREE.Vector3(0,0,1),new THREE.Quaternion()),qB=basisQ(d,fw,new THREE.Quaternion());hip.quaternion.copy(qB.multiply(qA.invert()));
 kn.quaternion.setFromAxisAngle(IKV.X,k);hip.updateMatrixWorld(true);var kq=kn.getWorldQuaternion(new THREE.Quaternion()).invert();
 an.quaternion.copy(kq.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(toe||0,fy,0,'YXZ'))))}
/* foot lock: the walk/shuffle cycles drive the legs (smooth); while a foot is down in the cycle it is pinned to the floor
   with a soft weight so it can't skate. Pins ease in/out and let go if the body drifts too far from them. */
function footIK(c,dt,w){var C=c.C,sc=C.H/1.8,J=C.J;if(w<.01){c.ik=null;return}
 if(!c.ik)c.ik={L:{lk:0,p:null},R:{lk:0,p:null}};var yaw=c.box.rotation.y;C.root.updateMatrixWorld(true);
 ['L','R'].forEach(function(s){var f=c.ik[s],fk=J['an'+s].getWorldPosition(new THREE.Vector3()),gy=c.homeL[s].y+.016*sc,down=fk.y<gy;
  if(down&&!f.p&&f.lk<.05){f.p=fk.clone();f.y=yaw}
  if(f.p&&(Math.hypot(fk.x-f.p.x,fk.z-f.p.z)>.11*sc||Math.abs(angTo(f.y,yaw,1)-f.y)>.6))down=false;
  f.lk+=((down&&f.p?1:0)-f.lk)*Math.min(1,dt*(down?16:10));if(f.lk<.03&&!down){f.p=null;f.lk=0}
  var k=f.lk*w;if(k<.01||!f.p)return;var q0=[J['hip'+s].quaternion.clone(),J['kn'+s].quaternion.clone(),J['an'+s].quaternion.clone()];
  var T=f.p.clone();T.y=fk.y;legIK(C,s,T,f.y,0);
  J['hip'+s].quaternion.copy(q0[0].slerp(J['hip'+s].quaternion,k));J['kn'+s].quaternion.copy(q0[1].slerp(J['kn'+s].quaternion,k));J['an'+s].quaternion.copy(q0[2].slerp(J['an'+s].quaternion,k));C.root.updateMatrixWorld(true)});
}
function locomote(c,dt,tI,baseId){var C=c.C,v=c.vel,sp=v.length(),r=c.box.rotation.y,fw=v.x*Math.sin(r)+v.z*Math.cos(r),sd=v.x*Math.cos(r)-v.z*Math.sin(r);
 /* cycle phase advances by distance travelled, so feet stay planted instead of skating */
 var dW=-strideOf(c,'walk'),dS=-strideOf(c,'shuffle'),dR=-strideOf(c,'run');
 var runT=fw>0?cl((sp-1.5)/1.1,0,1)*cl(fw/sp*1.4,0,1):0;c.runW=(c.runW||0)+(runT-(c.runW||0))*Math.min(1,dt*5);var run=c.runW;
 /* walk and run share one phase (both start on the left-foot contact) so blending between them never scrambles the legs */
 c.pW=(c.pW||0)+lerp(cl(fw/dW,-1.7,1.7),fw/2.2,run)*dt;c.pS=(c.pS||0)+cl(sd/dS,-2.2,2.2)*dt;
 var Bi=c.bake(baseId||'idle');evalB(C,Bi,tI);ground(C,1,0,0);c.box.updateMatrixWorld(true);
 var inv=new THREE.Matrix4().copy(c.box.matrixWorld).invert();c.homeL={};['L','R'].forEach(function(s){c.homeL[s]=C.J['an'+s].getWorldPosition(new THREE.Vector3()).applyMatrix4(inv)});
 var ikOn=baseId&&baseId!=='idle'?cl(sp/.25,0,1):1;
 var w0=cl(sp/.35,0,1);c.wS=c.wS==null?w0:c.wS+Math.max(-dt*5,Math.min(dt*5,w0-c.wS));var w=c.wS;if(w<.02){footIK(c,dt,ikOn);return}var qI=JN.map(function(n){return C.J[n].quaternion.clone()});
 var Bw=c.bake('walk'),Bs=c.bake('shuffle'),Br=c.bake('run');evalB(C,Bw,frac(c.pW)*Bw.dur);var qW=JN.map(function(n){return C.J[n].quaternion.clone()});
 var side=sp>.01?Math.abs(sd)/sp:0,sideW=cl((side-.35)/.45,0,1);
 if(sideW>.01){evalB(C,Bs,frac(c.pS)*Bs.dur);JN.forEach(function(n,i){qW[i].slerp(C.J[n].quaternion,sideW)})}
 if(run>.01){evalB(C,Br,frac(c.pW)*Br.dur);JN.forEach(function(n,i){qW[i].slerp(C.J[n].quaternion,run)})}
 JN.forEach(function(n,i){C.J[n].quaternion.copy(qI[i].slerp(qW[i],w))});C.root.position.set(0,0,0);ground(C,1,0,0);footIK(c,dt,ikOn*(1-run))}

/* ===== src/venue.js ===== */
/* ---------- venue: barangay covered court ---------- */
var SBOARD=null;
function drawBoard(a,b){if(!SBOARD)return;var g=SBOARD.c.getContext('2d'),w=300,h=140;g.fillStyle='#111';g.fillRect(0,0,w,h);[[10,a],[160,b]].forEach(function(d){g.fillStyle='#fff';g.fillRect(d[0],22,130,100);g.fillStyle='#111';g.font='92px Bangers, Impact';g.textAlign='center';g.fillText(String(d[1]),d[0]+65,108)});g.fillStyle='#fff';g.font='18px Bangers, Impact';g.textAlign='center';g.fillText(TS[0],75,16);g.fillText(TS[1],225,16);SBOARD.t.needsUpdate=true}
var FLAGS=[],FANS=[],HOOPS=[];var venue=new THREE.Group();scene.add(venue);var roofParts=[];
function venueParts0(){
var z,x;
 function V(geo,col,x,y,z,ol,par){var m=new THREE.Mesh(geo,typeof col==='string'?toon(col):col);m.position.set(x,y,z);if(ol!==false)m.add(new THREE.Mesh(geo,OL));(par||venue).add(m);return m}
 function F(w,d,x,z,y,col){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:col}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);venue.add(m);return m}
 function ring(r,w,x,z,a0,al,col,y){var m=new THREE.Mesh(new THREE.RingGeometry(r-w/2,r+w/2,48,1,a0,al),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,y||.0035,z);venue.add(m);return m}
 function tex(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
 /* ground + concrete slab + painted basketball court */
 F(120,120,0,0,.0006,'#e9e6df');F(26,48,0,0,.0012,'#d8d3c9');F(15,28,0,0,.0018,'#ebe7df');
 var BL='#8c8880',lw=.06;
 F(lw,28,-7.5,0,.003,BL);F(lw,28,7.5,0,.003,BL);F(15,lw,0,-14,.003,BL);F(15,lw,0,14,.003,BL);F(15,lw,0,0,.0028,BL);
 ring(1.8,lw,0,0,0,Math.PI*2,BL);
 [-1,1].forEach(function(sd){var zb=sd*14,zf=sd*(14-5.8),key=F(4.9,5.8,0,sd*(14-2.9),.0024,'#d6d1c7');
  F(lw,5.8,-2.45,sd*(14-2.9),.003,BL);F(lw,5.8,2.45,sd*(14-2.9),.003,BL);F(4.9,lw,0,zf,.003,BL);
  ring(1.8,lw,0,zf,sd>0?0:Math.PI,Math.PI,BL);
  var bz=sd*(14-1.575),a=Math.asin(6.6/6.75);ring(6.75,lw,0,bz,sd>0?Math.PI+(Math.PI/2-a):Math.PI/2-a+0,2*a,BL);
  var cz=Math.cos(a)*6.75;F(lw,14-1.575-cz+0.02,-6.6,sd*(14-(14-1.575-cz)/2),.003,BL);F(lw,14-1.575-cz+.02,6.6,sd*(14-(14-1.575-cz)/2),.003,BL);
  /* hoop: stanchion, arm, board, ring, net (fades when it sits between the camera and the court) */
  var hg=new THREE.Group();venue.add(hg);HOOPS.push({g:hg,sd:sd});
  V(new THREE.BoxGeometry(.22,3.4,.22),'#2b2b2b',0,1.7,sd*15.4,true,hg);V(new THREE.BoxGeometry(.18,.18,1.3),'#2b2b2b',0,3.3,sd*14.8,true,hg);
  V(new THREE.BoxGeometry(.5,.12,.9),'#2b2b2b',0,.06,sd*15.6,true,hg);
  V(new THREE.BoxGeometry(1.8,1.05,.05),'#ffffff',0,3.45,sd*14.0,true,hg);
  var sq=new THREE.Mesh(new THREE.PlaneGeometry(.59,.45),new THREE.MeshBasicMaterial({color:'#111'}));sq.position.set(0,3.25,sd*(14.0-.03*sd));sq.rotation.y=sd>0?Math.PI:0;
  var sqi=new THREE.Mesh(new THREE.PlaneGeometry(.53,.39),new THREE.MeshBasicMaterial({color:'#fff'}));sqi.position.copy(sq.position);sqi.position.z-=sd*.002;sqi.rotation.y=sq.rotation.y;hg.add(sq);hg.add(sqi);
  var rim=V(new THREE.TorusGeometry(.23,.018,6,24),'#d62828',0,3.05,sd*(14-.3),true,hg);rim.rotation.x=Math.PI/2;
  var nt=new THREE.Mesh(new THREE.CylinderGeometry(.23,.15,.4,12,1,true),new THREE.MeshBasicMaterial({color:'#fff',wireframe:true}));nt.position.set(0,2.84,sd*(14-.3));hg.add(nt);
  hg.traverse(function(m){if(m.isMesh&&m.material!==OL){m.material=m.material.clone();m.material.transparent=true;m.userData.base=m.material.opacity}})});
 /* columns, eave beams, arched roof + trusses */
 var R=16,a=Math.asin(10/R),cy=8-R*Math.cos(a);
 var CZ=[-22.2,-19.25,-13.75,-8.25,-2.75,2.75,8.25,13.75,19.25,22.2];CZ.forEach(function(z){[-10,10].forEach(function(x){roofParts.push(V(new THREE.BoxGeometry(.32,8,.32),'#3a3a3a',x,4,z))})});
 [-10,10].forEach(function(x){roofParts.push(V(new THREE.BoxGeometry(.3,.4,44.4),'#3a3a3a',x,8,0))});
 var corr=tex(64,512,function(g,w,h){g.fillStyle='#d9d9d6';g.fillRect(0,0,w,h);for(var y=0;y<h;y+=16){g.fillStyle='#b9b9b4';g.fillRect(0,y,w,7)}});corr.wrapS=corr.wrapT=THREE.RepeatWrapping;corr.repeat.set(14,6);
 var roof=new THREE.Mesh(new THREE.CylinderGeometry(R,R,44.6,40,1,true,Math.PI-a,2*a),new THREE.MeshToonMaterial({map:corr,gradientMap:GRAD,side:THREE.DoubleSide}));roof.rotation.x=Math.PI/2;roof.position.set(0,cy,0);venue.add(roof);roofParts.push(roof);
 CZ.forEach(function(z){var tr=V(new THREE.TorusGeometry(R-.35,.1,5,40,2*a),'#3a3a3a',0,cy,z,false);tr.rotation.z=Math.PI/2-a;roofParts.push(tr);
  var tr2=V(new THREE.TorusGeometry(R-1.1,.06,4,40,2*a*.96),'#3a3a3a',0,cy,z,false);tr2.rotation.z=Math.PI/2-a*.96;roofParts.push(tr2);
  var k;for(k=1;k<10;k++){var an=Math.PI/2-a+2*a*k/10,x1=Math.cos(an)*(R-.35),y1=Math.sin(an)*(R-.35)+cy,x2=Math.cos(an)*(R-1.1),y2=Math.sin(an)*(R-1.1)+cy;
   var w=V(new THREE.BoxGeometry(.05,Math.hypot(x2-x1,y2-y1),.05),'#3a3a3a',(x1+x2)/2,(y1+y2)/2,z,false);w.rotation.z=Math.atan2(y2-y1,x2-x1)-Math.PI/2+(k%2?.35:-.35);roofParts.push(w)}});
 for(x=-8;x<=8.01;x+=4){var py=cy+Math.sqrt(R*R-x*x)-.35;roofParts.push(V(new THREE.BoxGeometry(.12,.16,44.4),'#3a3a3a',x,py,0,false))}
 /* hanging lamps */
 for(z=-16.5;z<=16.6;z+=11)for(x=-5;x<=5;x+=10){var ly=cy+Math.sqrt(R*R-x*x)-1.3;roofParts.push(V(new THREE.CylinderGeometry(.02,.02,1.6,4),'#222',x,ly+.4,z,false));
  var sh=V(new THREE.ConeGeometry(.45,.35,16,1,true),'#2b2b2b',x,ly-.4,z,false);sh.material.side=THREE.DoubleSide;roofParts.push(sh);var bl=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),new THREE.MeshBasicMaterial({color:'#fffbe8'}));bl.position.set(x,ly-.55,z);venue.add(bl);roofParts.push(bl)}
 /* banderitas (fiesta flags) */
 var FC=['#d62828','#ffffff','#e9c766','#1c1c1c','#3a6fd8'];
 [-5.5,0,5.5,11].forEach(function(z,zi){var pts=[];for(var i=0;i<=40;i++){var t=i/40,xx=-10+20*t,yy=7.6-Math.sin(t*Math.PI)*1.1;pts.push(new THREE.Vector3(xx,yy,z))}
  venue.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial(z<=0?{color:'#333',transparent:true,opacity:.2}:{color:'#333'})));
  for(i=1;i<40;i++){var p0=pts[i],tri=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.17,0,0),new THREE.Vector3(.17,0,0),new THREE.Vector3(0,-.42,0)]),new THREE.MeshBasicMaterial({color:FC[(i+zi)%FC.length],side:THREE.DoubleSide}));
   tri.position.copy(p0);tri.rotation.y=(i%3-1)*.25;tri.userData.ph=i*.7+zi;venue.add(tri);FLAGS.push(tri)}});
 /* stage with tarpaulin at the far end */
 V(new THREE.BoxGeometry(13,1.1,4.2),'#cfc8bb',0,.55,20.2);V(new THREE.BoxGeometry(13.2,.12,4.4),'#9b9384',0,1.12,20.2,false);
 for(var st=0;st<3;st++)V(new THREE.BoxGeometry(2.4,.36,.35),'#cfc8bb',-4.5,.18+st*.36-.0,17.95+st*.0-.35*(2-st)*0,true).position.z=17.9-(2-st)*.35;
 V(new THREE.BoxGeometry(13,5.5,.3),'#efebe4',0,3.85,22.4);
 var tarp=new THREE.Mesh(new THREE.PlaneGeometry(10.5,3.3),new THREE.MeshBasicMaterial({map:tex(1050,330,function(g,w,h){g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d62828';g.fillRect(0,0,w,26);g.fillRect(0,h-26,w,26);
  g.fillStyle='#111';g.textAlign='center';g.font='46px Bangers, Impact, sans-serif';g.fillText('SANGGUNIANG BARANGAY NG SAN ROQUE',w/2,80);
  g.font='112px Bangers, Impact, sans-serif';g.fillText('PALO! LIGA 2026',w/2,200);g.font='40px Bangers, Impact, sans-serif';g.fillStyle='#d62828';g.fillText('INTER-BARANGAY VOLLEYBALL TOURNAMENT · COVERED COURT',w/2,262);
  g.fillStyle='#111';g.font='26px Inter, sans-serif';g.fillText('“Sama-sama sa laro, sama-sama sa barangay!”',w/2,298)})}));tarp.position.set(0,4.1,22.23);tarp.rotation.y=Math.PI;venue.add(tarp);
 /* side tarps on the columns */
 [['GOOD LUCK, MAPAYAPA!',-10,-8.25],['WELCOME TEAMS!',10,8.25],['NO SMOKING · BAWAL MANIGARILYO',10,-8.25]].forEach(function(t){var m=new THREE.Mesh(new THREE.PlaneGeometry(5,1.1),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,map:tex(600,132,function(g,w,h){g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='#d62828';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#111';g.font='54px Bangers, Impact';g.textAlign='center';g.fillText(t[0],w/2,86)})}));
  m.position.set(t[1]+(t[1]<0?-.2:.2),6.6,t[2]);m.rotation.y=t[1]<0?Math.PI/2:-Math.PI/2;venue.add(m)});
 /* bleachers + seated crowd (east side) */
 for(var tier=0;tier<4;tier++)V(new THREE.BoxGeometry(2.2,.45*(tier+1),36),'#c9c2b5',10.9+tier*.95-.0,.225*(tier+1),0).position.x=11.0+tier*.95;
 var cb=new THREE.CylinderGeometry(.2,.24,.55,8),chd=new THREE.SphereGeometry(.15,8,6),CW=toon('#f4f4f4'),CB=toon('#1c1c1c'),CG=toon('#8a8a8a');
 for(tier=0;tier<4&&false;tier++)for(z=-16;z<=16;z+=.75){if(Math.random()<.42)continue;var gp=new THREE.Group();gp.position.set(11.0+tier*.95,.45*(tier+1),z+Math.random()*.2);
  var body=new THREE.Mesh(cb,[CW,CB,CG][Math.floor(Math.random()*3)]);body.position.y=.28;body.add(new THREE.Mesh(cb,OL));gp.add(body);var hh=new THREE.Mesh(chd,toon('#f6f3ee'));hh.position.y=.68;hh.add(new THREE.Mesh(chd,OL));gp.add(hh);
  var hr=new THREE.Mesh(new THREE.SphereGeometry(.155,8,6,0,6.283,0,1.6),toon('#151515'));hr.position.y=.7;gp.add(hr);gp.userData.ph=Math.random()*6;venue.add(gp);FANS.push(gp)}
 /* team benches: monobloc chairs (west side) + flip scoreboard */
 function chair(x,z){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI/2;var c=toon('#f2f2f0');
  [[.42,.05,.42,0,.45,0],[.42,.45,.05,0,.7,-.2]].forEach(function(b){var m=new THREE.Mesh(new THREE.BoxGeometry(b[0],b[1],b[2]),c);m.position.set(b[3],b[4],b[5]);m.add(new THREE.Mesh(m.geometry,OL));g.add(m)});
  [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]].forEach(function(l){var m=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,.45,5),c);m.position.set(l[0],.22,l[1]);g.add(m)});venue.add(g)}
 for(z=-12;z<=-3;z+=.8)chair(-9.0,z);for(z=3;z<=12;z+=.8)chair(-9.0,z);
 V(new THREE.BoxGeometry(.8,.75,1.8),'#8a6a4a',-8.6,.375,0);
 var sbC=document.createElement('canvas');sbC.width=300;sbC.height=140;SBOARD={c:sbC,t:new THREE.CanvasTexture(sbC)};drawBoard(0,0);var sb=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.7),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,map:SBOARD.t}));
 sb.position.set(-8.55,1.15,0);sb.rotation.y=Math.PI/2;venue.add(sb);
 /* outside: houses and coconut trees */
 [[-19,-14],[-21,-2],[-19,10],[-22,20],[19,-18],[21,-6],[19,6],[22,17],[-6,-30],[7,-31],[-4,30],[9,29]].forEach(function(h,i){var w=4+i%3,hh=3+i%2,col=['#f1eee8','#e6e1d8','#ddd6ca'][i%3];
  V(new THREE.BoxGeometry(w,hh,4),col,h[0],hh/2,h[1]);var rf=V(new THREE.ConeGeometry(Math.max(w,4)*.75,1.6,4),i%2?'#5a5a5a':'#9c3b30',h[0],hh+.8,h[1]);rf.rotation.y=Math.PI/4;rf.scale.set(1,1,.8)});
 [[-16,-22],[16,24],[-17,15],[17,-12],[-13,27]].forEach(function(t){V(new THREE.CylinderGeometry(.14,.22,7,6),'#7a6a55',t[0],3.5,t[1]);
  for(var k=0;k<7;k++){var lf=V(new THREE.ConeGeometry(.35,2.6,4),'#2f3a2a',t[0],7,t[1]);lf.rotation.set(1.15,k/7*Math.PI*2,0);lf.translateY(1.2)}});
}
function venueParts1(){var z,x,i;
 function V(geo,col,x,y,z,ol,par){var m=new THREE.Mesh(geo,typeof col==='string'?toon(col):col);m.position.set(x,y,z);if(ol!==false)m.add(new THREE.Mesh(geo,OL));(par||venue).add(m);return m}
 function F(w,d,x,z,y,col){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:col}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);venue.add(m);return m}
 function ring(r,w,x,z,a0,al,col,y){var m=new THREE.Mesh(new THREE.RingGeometry(r-w/2,r+w/2,48,1,a0,al),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,y||.0035,z);venue.add(m);return m}
 function tex(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
 /* INTER-TOWN: an indoor town gymnasium - wood floor, painted walls, windows, bleachers on both sides */
 F(120,120,0,0,.0006,'#8b6b47');F(34,58,0,0,.0012,'#c48a52');F(24,40,0,0,.0016,'#2f62d8');F(15,28,0,0,.0018,'#e2b878');
 [[-16.6,0,.5,10,60],[16.6,0,.5,10,60]].forEach(function(w){V(new THREE.BoxGeometry(w[2],w[3],w[4]),'#ece8de',w[0],w[3]/2,w[1],false);V(new THREE.BoxGeometry(w[2]+.06,1.4,w[4]),'#2f62d8',w[0],.7,w[1],false)});
 [-29,29].forEach(function(zz){V(new THREE.BoxGeometry(34,10,.5),'#ece8de',0,5,zz,false);V(new THREE.BoxGeometry(34,1.4,.56),'#2f62d8',0,.7,zz,false)});
 /* windows along both long walls */
 [-1,1].forEach(function(sd){for(z=-24;z<=24;z+=6){var wm=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.8),new THREE.MeshBasicMaterial({color:'#bfe3f7',side:THREE.DoubleSide}));wm.position.set(sd*16.33,6.4,z);wm.rotation.y=Math.PI/2;venue.add(wm);V(new THREE.BoxGeometry(.08,1.9,.08),'#fff',sd*16.3,6.4,z,false);V(new THREE.BoxGeometry(.08,.08,3.5),'#fff',sd*16.3,6.4,z,false)}});
 /* ceiling, beams and big lamp panels */
 var cl=V(new THREE.BoxGeometry(34,.3,60),'#f4f2ec',0,10.3,0,false);roofParts.push(cl);
 for(z=-27;z<=27.1;z+=4.5){roofParts.push(V(new THREE.BoxGeometry(34,.45,.35),'#6a6f7a',0,10,z,false))}
 for(z=-18;z<=18.1;z+=9)for(x=-8;x<=8.1;x+=8){var lp=new THREE.Mesh(new THREE.BoxGeometry(2.6,.12,1.2),new THREE.MeshBasicMaterial({color:'#fffbe8'}));lp.position.set(x,9.85,z);venue.add(lp);roofParts.push(lp)}
 /* pennant strings in the town colours */
 var FC=['#2f62d8','#ffffff','#f2c230','#d62828'];
 [-5.5,0,5.5,11].forEach(function(zz,zi){var pts=[];for(var k=0;k<=40;k++){var t=k/40,xx=-16+32*t,yy=8.3-Math.sin(t*Math.PI)*1.3;pts.push(new THREE.Vector3(xx,yy,zz))}
  venue.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial(zz<=0?{color:'#333',transparent:true,opacity:.2}:{color:'#333'})));
  for(k=1;k<40;k++){var p0=pts[k],tri=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.17,0,0),new THREE.Vector3(.17,0,0),new THREE.Vector3(0,-.42,0)]),new THREE.MeshBasicMaterial({color:FC[(k+zi)%FC.length],side:THREE.DoubleSide}))
   tri.position.copy(p0);tri.rotation.y=(k%3-1)*.25;tri.userData.ph=k*.7+zi;venue.add(tri);FLAGS.push(tri)}});
 /* far wall banner */
 var bn=new THREE.Mesh(new THREE.PlaneGeometry(12,3.6),new THREE.MeshBasicMaterial({map:tex(1200,360,function(g,w,h){g.fillStyle='#2f62d8';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,0,w,22);g.fillRect(0,h-22,w,22);g.fillStyle='#f2c230';g.textAlign='center';g.font='120px Bangers, Impact, sans-serif';g.fillText('INTER-TOWN LEAGUE',w/2,190);g.fillStyle='#fff';g.font='46px Bangers, Impact, sans-serif';g.fillText('EVERY TOWN SENDS ITS BEST SIX',w/2,262);g.font='30px Inter, sans-serif';g.fillText('Municipal Sports Complex  \u00b7  Volleyball Cup',w/2,318)})}));bn.position.set(0,5.6,28.7);bn.rotation.y=Math.PI;venue.add(bn);
 [['TEAM UP, TOWN UP!',-16.3,-12],['LAKAS NG BAYAN',16.3,12]].forEach(function(t){var m=new THREE.Mesh(new THREE.PlaneGeometry(5,1.1),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,map:tex(600,132,function(g,w,h){g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d62828';g.fillRect(0,0,w,12);g.fillRect(0,h-12,w,12);g.fillStyle='#111';g.textAlign='center';g.font='62px Bangers, Impact, sans-serif';g.fillText(t[0],w/2,88)})}));
  m.position.set(t[1]+(t[1]<0?.12:-.12),3.6,t[2]);m.rotation.y=t[1]<0?Math.PI/2:-Math.PI/2;venue.add(m)});
 /* bleachers on both sides with a painted crowd on the wall behind */
 var crowd=tex(1024,128,function(g,w,h){g.fillStyle='#d9d4c8';g.fillRect(0,0,w,h);var cs=['#d62828','#2f62d8','#f2c230','#fff','#2e9d5b','#111','#e0569a'];for(var q=0;q<260;q++){var cx=(q*37%w)+Math.random()*10,cy=h-14-(q%5)*20;g.fillStyle=cs[(q*7)%cs.length];g.fillRect(cx-7,cy-4,14,26);g.fillStyle='#f3d3b3';g.beginPath();g.arc(cx,cy-12,8,0,6.3);g.fill();g.strokeStyle='#111';g.lineWidth=2;g.stroke()}});
 [-1,1].forEach(function(sd){var cm=new THREE.Mesh(new THREE.PlaneGeometry(48,6),new THREE.MeshBasicMaterial({map:crowd,side:THREE.DoubleSide}));cm.position.set(sd*16.3,4.1,0);cm.rotation.y=sd>0?-Math.PI/2:Math.PI/2;venue.add(cm)});
 for(var tier=0;tier<4;tier++){V(new THREE.BoxGeometry(1.0,.45*(tier+1),44),tier%2?'#8f9bb3':'#a7b2c8',11.5+tier*1.2,.225*(tier+1),0);V(new THREE.BoxGeometry(1.0,.45*(tier+1),44),tier%2?'#8f9bb3':'#a7b2c8',-12.8-tier*.9,.225*(tier+1),0)}
 /* team benches: monobloc chairs (west side) + flip scoreboard */
 function chair(x,z){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI/2;var c=toon('#f2f2f0');
  [[.42,.05,.42,0,.45,0],[.42,.45,.05,0,.7,-.2]].forEach(function(b){var m=new THREE.Mesh(new THREE.BoxGeometry(b[0],b[1],b[2]),c);m.position.set(b[3],b[4],b[5]);m.add(new THREE.Mesh(m.geometry,OL));g.add(m)});
  [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]].forEach(function(l){var m=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,.45,5),c);m.position.set(l[0],.22,l[1]);g.add(m)});venue.add(g)}
 for(z=-12;z<=-3;z+=.8)chair(-9.0,z);for(z=3;z<=12;z+=.8)chair(-9.0,z);
 V(new THREE.BoxGeometry(.8,.75,1.8),'#8a6a4a',-8.6,.375,0);
 var sbC=document.createElement('canvas');sbC.width=300;sbC.height=140;SBOARD={c:sbC,t:new THREE.CanvasTexture(sbC)};drawBoard(0,0);var sb=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.7),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,map:SBOARD.t}));
 sb.position.set(-8.55,1.15,0);sb.rotation.y=Math.PI/2;venue.add(sb);

}
function venueParts2(){var z,x,i;
 function V(geo,col,x,y,z,ol,par){var m=new THREE.Mesh(geo,typeof col==='string'?toon(col):col);m.position.set(x,y,z);if(ol!==false)m.add(new THREE.Mesh(geo,OL));(par||venue).add(m);return m}
 function F(w,d,x,z,y,col){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:col}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);venue.add(m);return m}
 function ring(r,w,x,z,a0,al,col,y){var m=new THREE.Mesh(new THREE.RingGeometry(r-w/2,r+w/2,48,1,a0,al),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,y||.0035,z);venue.add(m);return m}
 function tex(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
 /* PRO LEAGUE: a lit arena. Dark surroundings, blue free zone, tiered stands full of people on all four sides, LED boards, a jumbotron and spot lights */
 F(160,160,0,0,.0006,'#141826');F(40,64,0,0,.0012,'#1d2540');F(25,43,0,0,.0016,'#2a4fa3');F(15,28,0,0,.0018,'#ece4d2');
 var crowd=tex(512,64,function(g,w,h){g.fillStyle='#2e3a62';g.fillRect(0,0,w,h);var cs=['#d62828','#2f62d8','#f2c230','#fff','#e0569a','#2e9d5b','#8a4bd6'];for(var q=0;q<560;q++){g.fillStyle=cs[Math.floor(Math.random()*cs.length)];g.beginPath();g.arc(Math.random()*w,Math.random()*h,3+Math.random()*2,0,6.3);g.fill()}});crowd.wrapS=crowd.wrapT=THREE.RepeatWrapping;
 function stand(cx,cz,len,dir,alongX){for(var t=0;t<7;t++){var h=.7*(t+1),off=t*1.15,sx=alongX?1.05:len,sz=alongX?len:1.05;
   var px=alongX?cx+dir*off:cx,pz=alongX?cz:cz+dir*off;V(new THREE.BoxGeometry(sx,h,sz),t%2?'#46568c':'#3b4a7c',px,h/2,pz,false);
   var top=new THREE.Mesh(new THREE.PlaneGeometry(sx*.96,sz*.96),new THREE.MeshBasicMaterial({map:crowd}));top.rotation.x=-Math.PI/2;top.position.set(px,h+.012,pz);var rp=crowd.clone();rp.needsUpdate=true;rp.repeat.set(alongX?1:len/6,alongX?len/6:1);top.material.map=rp;venue.add(top)}}
 stand(12.9,0,52,1,true);stand(-13.8,0,52,-1,true);stand(0,20.2,34,1,false);stand(0,-20.2,34,-1,false);
 /* LED boards ring */
 var led=tex(1024,64,function(g,w,h){g.fillStyle='#0b0f1c';g.fillRect(0,0,w,h);g.font='44px Bangers, Impact, sans-serif';g.textBaseline='middle';var tx=['PALO PRO LEAGUE','\u2605 THE BIG STAGE','NO EASY POINTS','PALO!'],cs=['#ffd23a','#fff','#ff4d4d','#39d0ff'];for(var q=0;q<4;q++){g.fillStyle=cs[q];g.fillText(tx[q],q*256+14,34)}});led.wrapS=THREE.RepeatWrapping;
 [[0,-17.2,0],[0,17.2,Math.PI],[10.8,0,-Math.PI/2],[-10.6,0,Math.PI/2]].forEach(function(b,bi){var len=bi<2?25:36,t2=led.clone();t2.needsUpdate=true;t2.repeat.set(len/8,1);var m=new THREE.Mesh(new THREE.PlaneGeometry(len,.95),new THREE.MeshBasicMaterial({map:t2,side:THREE.DoubleSide}));
  var px=bi<2?b[0]:b[0],pz=bi<2?b[1]:b[1];m.position.set(bi<2?0:b[0],.55,bi<2?b[1]:0);m.rotation.y=b[2];venue.add(m);
  V(new THREE.BoxGeometry(bi<2?len:.2,.12,bi<2?.2:len),'#222',bi<2?0:b[0],.06,bi<2?b[1]:0,false)});
 /* jumbotron, truss ring and spot lights (hidden when the camera is above them) */
 var jt=tex(512,256,function(g,w,h){g.fillStyle='#0b0f1c';g.fillRect(0,0,w,h);g.fillStyle='#d62828';g.fillRect(0,0,w,18);g.fillRect(0,h-18,w,18);g.fillStyle='#fff';g.textAlign='center';g.font='110px Bangers, Impact, sans-serif';g.fillText('PALO!',w/2,140);g.fillStyle='#ffd23a';g.font='42px Bangers, Impact, sans-serif';g.fillText('PRO LEAGUE',w/2,200)});
 var jb=V(new THREE.BoxGeometry(5.2,2.4,5.2),'#1a1f30',0,12.5,0,false);roofParts.push(jb);
 [[0,1],[0,-1],[1,0],[-1,0]].forEach(function(d){var s=new THREE.Mesh(new THREE.PlaneGeometry(4.8,2.2),new THREE.MeshBasicMaterial({map:jt}));s.position.set(d[0]*2.62,12.5,d[1]*2.62);s.rotation.y=Math.atan2(d[0],d[1]);venue.add(s);roofParts.push(s)});
 var tr=V(new THREE.TorusGeometry(13,.16,6,48),'#2b3250',0,15,0,false);tr.rotation.x=Math.PI/2;roofParts.push(tr);
 for(i=0;i<10;i++){var an=i/10*Math.PI*2,sx=Math.cos(an)*13,sz=Math.sin(an)*13;var cone=new THREE.Mesh(new THREE.ConeGeometry(4.2,15,20,1,true),new THREE.MeshBasicMaterial({color:'#fff4c8',transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide}));cone.position.set(sx*.45,7.5,sz*.45);cone.rotation.set(Math.atan2(-sz,15)*.0+Math.sin(an)*.55,0,-Math.cos(an)*.55);venue.add(cone);roofParts.push(cone);
  roofParts.push(V(new THREE.CylinderGeometry(.35,.5,.6,10),'#111',sx,14.7,sz,false))}
 /* flags of the league teams hang from the stands */
 [-1,1].forEach(function(sd){for(z=-18;z<=18.1;z+=6){var fl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2.6),new THREE.MeshBasicMaterial({color:['#d62828','#2f62d8','#f2c230','#2e9d5b'][Math.abs(z/6|0)%4],side:THREE.DoubleSide}));fl.position.set(sd*(sd>0?20.5:21),8.2,z);fl.rotation.y=Math.PI/2;venue.add(fl)}});
 /* team benches: monobloc chairs (west side) + flip scoreboard */
 function chair(x,z){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI/2;var c=toon('#f2f2f0');
  [[.42,.05,.42,0,.45,0],[.42,.45,.05,0,.7,-.2]].forEach(function(b){var m=new THREE.Mesh(new THREE.BoxGeometry(b[0],b[1],b[2]),c);m.position.set(b[3],b[4],b[5]);m.add(new THREE.Mesh(m.geometry,OL));g.add(m)});
  [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]].forEach(function(l){var m=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,.45,5),c);m.position.set(l[0],.22,l[1]);g.add(m)});venue.add(g)}
 for(z=-12;z<=-3;z+=.8)chair(-9.0,z);for(z=3;z<=12;z+=.8)chair(-9.0,z);
 V(new THREE.BoxGeometry(.8,.75,1.8),'#8a6a4a',-8.6,.375,0);
 var sbC=document.createElement('canvas');sbC.width=300;sbC.height=140;SBOARD={c:sbC,t:new THREE.CanvasTexture(sbC)};drawBoard(0,0);var sb=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.7),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,map:SBOARD.t}));
 sb.position.set(-8.55,1.15,0);sb.rotation.y=Math.PI/2;venue.add(sb);

}

/* ---------- merge the static venue into a handful of draw calls (performance) ---------- */
var VTOON=new THREE.MeshToonMaterial({gradientMap:GRAD,vertexColors:true}),VBASIC=new THREE.MeshBasicMaterial({vertexColors:true}),VBASIC2=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
function flatGeo(g){g=g.index?g.toNonIndexed():g.clone();if(!g.attributes.normal)g.computeVertexNormals();return g}
function mergeFlat(list){var n=0;list.forEach(function(e){n+=e.g.attributes.position.count});var P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),v=0;
 list.forEach(function(e){var p=e.g.attributes.position,q=e.g.attributes.normal;for(var i=0;i<p.count;i++){P[v*3]=p.getX(i);P[v*3+1]=p.getY(i);P[v*3+2]=p.getZ(i);N[v*3]=q.getX(i);N[v*3+1]=q.getY(i);N[v*3+2]=q.getZ(i);C[v*3]=e.c.r;C[v*3+1]=e.c.g;C[v*3+2]=e.c.b;v++}});
 var G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));return G}
function mergeGroup(root,skip){root.updateMatrixWorld(true);var inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),T=[],O=[],Bs=[],B2=[],kill=[];
 root.traverse(function(m){if(!m.isMesh||m.material===OL||skip(m))return;var mt=m.material;if(mt.map||mt.transparent||mt.wireframe)return;
  var g=flatGeo(m.geometry);g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld));var e={g:g,c:mt.color};
  if(mt.isMeshToonMaterial){(mt.side===THREE.DoubleSide?B2:T).push(e);if(m.children.some(function(k){return k.material===OL}))O.push(e)}else if(mt.isMeshBasicMaterial)(mt.side===THREE.DoubleSide?B2:Bs).push(e);else return;kill.push(m)});
 kill.forEach(function(m){m.parent.remove(m)});
 var out=[];if(T.length)out.push(new THREE.Mesh(mergeFlat(T),VTOON));if(O.length){var om=new THREE.Mesh(mergeFlat(O),OL);om.userData.outline=1;out.push(om)}if(Bs.length)out.push(new THREE.Mesh(mergeFlat(Bs),VBASIC));if(B2.length)out.push(new THREE.Mesh(mergeFlat(B2),VBASIC2));
 out.forEach(function(m){root.add(m)});return out}
var FLAGMS=[],FLAGM=null;

var FQ=new THREE.Quaternion(),FE=new THREE.Euler(),FV=new THREE.Vector3();
function waveFlags(now){FLAGMS.forEach(function(M0){var P=M0.geometry.attributes.position,src=M0.userData.src,loc=M0.userData.loc,v=0;
 for(var i=0;i<src.length;i++){var s=src[i];FE.set(Math.sin(now/600+s.ph)*.25,s.ry,0,'YXZ');FQ.setFromEuler(FE);var L=loc[i];for(var k=0;k<L.length;k+=3){FV.set(L[k],L[k+1],L[k+2]).applyQuaternion(FQ).add(s.p);P.setXYZ(v++,FV.x,FV.y,FV.z)}}P.needsUpdate=true})}

var CLMERGED=false;
function venueMerge(){var inHoop=function(m){var o=m;while(o){if(HOOPS.some(function(h){return h.g===o}))return true;o=o.parent}return false};
 /* flags -> one mesh per group, waved on the CPU. The two lines over the near half fade out so they never block the view. */
 venue.updateMatrixWorld(true);
 [[function(f){return f.position.z<=0},new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.22,depthWrite:false})],[function(f){return f.position.z>0},VBASIC2]].forEach(function(gp){
  var list=FLAGS.filter(gp[0]);if(!list.length)return;var fl=list.map(function(f){venue.remove(f);return {g:flatGeo(f.geometry),c:f.material.color}});
  var m=new THREE.Mesh(mergeFlat(fl),gp[1]);venue.add(m);m.userData.src=list.map(function(f){return {p:f.position.clone(),ry:f.rotation.y,ph:f.userData.ph}});m.userData.loc=fl.map(function(e){return e.g.attributes.position.array.slice()});FLAGMS.push(m)});
 FLAGM=FLAGMS[0];
 mergeGroup(venue,function(m){return inHoop(m)||FLAGMS.indexOf(m)>=0||roofParts.indexOf(m)>=0});
 if(!CLMERGED){CLMERGED=true;mergeGroup(courtLines,function(){return false})}
}

var VTIER=-1,VSKY=['#f7f6f3','#f1ece2','#10131d'];
function venueClear(){for(var k=venue.children.length-1;k>=0;k--){var c=venue.children[k];venue.remove(c);c.traverse(function(o){if(o.geometry&&o.geometry.dispose)o.geometry.dispose();if(o.material&&o.material.map&&o.material.map.dispose)o.material.map.dispose()})}
 FLAGS=[];FANS=[];HOOPS=[];roofParts=[];FLAGMS=[];FLAGM=null}
/* one venue per league: barangay covered court, inter-town gym, pro arena */
function venueSet(k){k=k|0;if(k<0||k>2)k=0;if(k===VTIER)return;VTIER=k;venueClear();[venueParts0,venueParts1,venueParts2][k]();
 venue.updateMatrixWorld(true);venueMerge();
 var c=VSKY[k];scene.fog.color.set(c);R.setClearColor(c);
 try{drawBoard(M&&M.score?M.score[0]:0,M&&M.score?M.score[1]:0)}catch(e){}}
venueSet(0);

/* ===== src/play.js ===== */
/* ======================================================================
   GAME: 6v6 rules, rotation, touches, AI, scoring
   Team 0 = Brgy. Mapayapa (you, near side, z<0, facing +z)
   Team 1 = Brgy. San Roque (CPU, far side, z>0, facing -z)
   ====================================================================== */
var GRAV=9.8,NET_H=2.43,GRACE=.1,CX=4.5,CZ=9,STEP=1/120,DECK=.7;

/* ---------- settings ---------- */
var SET={ctl:'swipe',cam:'std',camUser:null,diff:1,sound:1,vib:1,gfx:'auto',res:1,fps:60,outl:1,venue:1,detail:2,fx:1,cb:0,cal:0};
try{var sv0=JSON.parse(localStorage.getItem('palo.settings.v2')||'null');if(sv0)for(var k0 in SET)if(k0 in sv0)SET[k0]=sv0[k0]}catch(e){}
function saveSet(){try{localStorage.setItem('palo.settings.v2',JSON.stringify(SET))}catch(e){}}
var DIFF=[
 {q:[.22,.43],recv:[.62,.88,.97],dig:[.32,.66,.86],tip:.68,block:[.04,.16],st:-1.5},
 {q:[.38,.42],recv:[.74,.93,.98],dig:[.46,.76,.92],tip:.78,block:[.09,.24],st:0},
 {q:[.55,.37],recv:[.85,.96,.99],dig:[.6,.85,.95],tip:.86,block:[.15,.3],st:1.2}];
/* team names shown in banners / scoreboards (league matches rename them) */
function lerpDiff(l){l=cl(l,0,2);var i=Math.min(1,Math.floor(l)),k=l-i,a=DIFF[i],b=DIFF[i+1],mx=function(x,y){return x.map(function(v,j){return v+(y[j]-v)*k})};
 return {q:mx(a.q,b.q),recv:mx(a.recv,b.recv),dig:mx(a.dig,b.dig),tip:a.tip+(b.tip-a.tip)*k,block:mx(a.block,b.block),st:a.st+(b.st-a.st)*k}}
function DF(T){return M.mode==='play'&&T===1?(M.lg?lerpDiff(M.lg.lvl):DIFF[SET.diff]):DIFF[1]}
var QI={perfect:0,good:1,bad:2,weak:2};
var FORMATS={short:{to:15,cap:17,sw:8,tos:1,name:'Short game · to 15'},long:{to:25,cap:30,sw:13,tos:2,name:'Long game · to 25'}};
var MODES={quick:{sets:['short'],name:'Quick match'},exhib:{sets:['long'],name:'Exhibition'},liga:{sets:['long','long','short'],name:'Liga · best of 3'},lg1:{sets:['short'],name:'League · group stage'},lg3:{sets:['short','short','short'],name:'League · semifinal'},lgF:{sets:['long','long','short'],name:'League · FINAL'}};

/* ---------- stats ---------- */
var STATS=[['serve','Serve'],['spike','Spike'],['jump','Jump'],['pass','Pass'],['dig','Dig'],['block','Block'],['set','Set'],['speed','Speed'],['read','Reading'],['stamina','Stamina'],['clutch','Clutch']];
var BASE_STATS={
 jun:{serve:5,spike:3,jump:4.5,pass:4,dig:4,block:3.5,set:7,speed:6,read:6,stamina:6,clutch:6},
 tala:{serve:4,spike:6,jump:6,pass:5,dig:4,block:4,set:3,speed:6,read:5,stamina:6,clutch:5},
 bogs:{serve:3.5,spike:5.5,jump:6.5,pass:2.5,dig:2.5,block:6.5,set:2,speed:4,read:4.5,stamina:5,clutch:4},
 migs:{serve:5.5,spike:6,jump:5.5,pass:3.5,dig:3.5,block:5,set:2.5,speed:5,read:5,stamina:5.5,clutch:5},
 rina:{serve:4.5,spike:5,jump:5,pass:5.5,dig:5,block:3.5,set:3,speed:6,read:5.5,stamina:6,clutch:5},
 paolo:{serve:3.5,spike:5,jump:6,pass:2.5,dig:2.5,block:6,set:2,speed:4.5,read:4.5,stamina:5,clutch:4},
 ising:{serve:5,spike:1.5,jump:3,pass:7,dig:7.5,block:1,set:4,speed:7,read:6.5,stamina:7,clutch:5}};
var CAPS={ising:{spike:3,block:2,jump:6},jun:{spike:7,block:7},bogs:{pass:6,dig:6,speed:7},paolo:{pass:6,dig:6,speed:7}};
var UNLOCK={serve:[[1,'Underhand'],[2,'Sky ball'],[3,'Float'],[4,'Jump float'],[3,'Power serve'],[7,'Jump power']],spike:[[1,'Tip'],[2,'Roll shot'],[3,'Bow-and-arrow'],[5,'Snap quick'],[6,'Circle swing'],[7,'Full reach'],[8,'Back-row']],
 set:[[1,'Front set'],[3,'Back set'],[5,'Quick set'],[6.5,'Jump set'],[7.5,'Setter dump']],dig:[[1,'Platform'],[4,'Sprawl'],[6,'Pancake dive']],block:[[1,'Touch'],[4,'Soft block'],[7,'Stuff block']]};
var SP_START=6;
BODIES.forEach(function(b){if(!b.stats)b.stats=Object.assign({},BASE_STATS[b.id]);if(b.sp==null)b.sp=SP_START});
var RSTATS={S:{serve:5,spike:3.5,jump:5,pass:4.5,dig:4.5,block:4,set:7,speed:6,read:6,stamina:6,clutch:6},OH:{serve:5,spike:6,jump:6,pass:5.5,dig:5,block:4.5,set:3,speed:6,read:5.5,stamina:6,clutch:5},
 MB:{serve:4,spike:5.5,jump:6.5,pass:3,dig:3,block:6.5,set:2,speed:4.5,read:5,stamina:5,clutch:5},OPP:{serve:5.5,spike:6,jump:6,pass:4,dig:4,block:5,set:2.5,speed:5,read:5,stamina:5.5,clutch:5},L:{serve:4,spike:1.5,jump:3,pass:7,dig:7.5,block:1,set:4.5,speed:7,read:6.5,stamina:7,clutch:5}};
/* our players are never weaker than the same role on the CPU team */
BODIES.forEach(function(b){var r=RSTATS[b.pos];if(!r||!b.stats)return;for(var k in r)if(b.stats[k]!=null&&b.stats[k]<r[k])b.stats[k]=r[k]});
function st(p,k){var v=p.team===0?(p.b.stats||BASE_STATS[p.b.id]||RSTATS[p.pos])[k]+(M.lg&&M.mode==='play'&&M.lg.tb?M.lg.tb[k]||0:0):RSTATS[p.pos][k]+(p.b.adj?p.b.adj[k]||0:0)+(M.mode==='play'&&!M.lg?DIFF[SET.diff].st:0);
 if(k!=='clutch'&&M.mode==='play'){var tired=Math.max(0,M.rallies-30)*.02*(1-(st0(p,'stamina')-1)/9);v-=tired}
 if(M.mode==='play'){v+=moraleOf(p.team)+staPen(p,k);if(M.tutor&&p.team===1)v-=3}return cl(v,1,10)}
function moraleOf(T){return (M.streak[T]>=3?.4:0)-(M.streak[1-T]>=3?.3:0)}
function staGet(p){var k=p.b.id||p.b.name;if(M.sta[k]==null)M.sta[k]=100-(p.team===0&&M.lg&&M.lg.fat?(M.lg.fat[k]||0)*.45:0);return M.sta[k]}
function staPen(p,k){if(k==='clutch'||!M.sta)return 0;var v=M.sta[p.b.id||p.b.name];return v==null?0:v<25?-1:v<50?-.5:v<70?-.2:0}
function st0(p,k){return p.team===0?(p.b.stats||BASE_STATS[p.b.id])[k]:RSTATS[p.pos][k]}

/* ---------- sound ---------- */
var AC=null,UIC=0;/* game sounds only during a match (the home-screen demo is silent); UI clicks always */
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();loadSamples();return AC}
/* recorded sound effects (sfx/*.ogg, Opus); the synth sounds below are the fallback until they load */
var SMP={},SMPLIST=[]/* recorded samples switched off: the original synthesized sounds are used. Old list: ['serve1','serve2','spike','spike_power','net','bounce','squeak','ambience','hit1','hit2','dig1','dig2','set1','set2','crowd1','crowd2','chatter','ui_select','ui_switch','ui_switch2','ui_tick','ui_error','ui_drop','ui_drop2','ui_dialog'] */,SQT=0;
function loadSamples(){if(!AC||loadSamples.done)return;loadSamples.done=1;SMPLIST.forEach(function(n){try{fetch('sfx/'+n+'.ogg').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){return new Promise(function(res,rej){AC.decodeAudioData(b,res,rej)})}).then(function(buf){SMP[n]=buf}).catch(function(){})}catch(e){}})}
function play(n,vol,off,rate){if(!SET.sound||!AC||!SMP[n]||!LIVE())return false;var s=AC.createBufferSource(),g=AC.createGain();s.buffer=SMP[n];if(rate)s.playbackRate.value=rate;g.gain.value=vol==null?1:vol;s.connect(g);g.connect(AC.destination);s.start(AC.currentTime,off||0);return true}
/* menu + feedback sounds play everywhere (menus too), not only during a match */
function uiPlay(n,vol,rate){if(!SET.sound||!AC||!SMP[n])return false;var s=AC.createBufferSource(),g=AC.createGain();s.buffer=SMP[n];if(rate)s.playbackRate.value=rate;g.gain.value=vol==null?1:vol;s.connect(g);g.connect(AC.destination);s.start();return true}
var AMB=null;function ambUpdate(){var want=SET.sound&&AC&&SMP.ambience&&LIVE()&&!M.paused&&UI.screen==='game';
 if(want&&!AMB){var s=AC.createBufferSource(),g=AC.createGain();s.buffer=SMP.ambience;s.loop=true;g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(.32,AC.currentTime+1.2);s.connect(g);g.connect(AC.destination);s.start();AMB={s:s,g:g};/* crowd chatter on top of the gym ambience */if(SMP.chatter){var s2=AC.createBufferSource();s2.buffer=SMP.chatter;s2.loop=true;s2.connect(g);s2.start(AC.currentTime,Math.random()*2);AMB.s2=s2}}
 else if(!want&&AMB){var a=AMB;AMB=null;try{a.g.gain.cancelScheduledValues(AC.currentTime);a.g.gain.setValueAtTime(a.g.gain.value,AC.currentTime);a.g.gain.linearRampToValueAtTime(0,AC.currentTime+.4);a.s.stop(AC.currentTime+.45);if(a.s2)a.s2.stop(AC.currentTime+.45)}catch(e){}}}
function tone(f,dur,type,vol,f2,delay){if(!SET.sound||!AC||(!LIVE()&&!UIC))return;var a=ac();if(!a)return;var t=a.currentTime+(delay||0),os=a.createOscillator(),g=a.createGain();os.type=type||'sine';os.frequency.setValueAtTime(f,t);if(f2)os.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol||.2,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);os.connect(g);g.connect(a.destination);os.start(t);os.stop(t+dur+.02)}
var NB=null;
function noise(dur,freq,vol,type,attack){if(!SET.sound||!AC||(!LIVE()&&!UIC))return;var a=ac();if(!a)return;if(!NB){NB=a.createBuffer(1,a.sampleRate*2,a.sampleRate);var d=NB.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 var t=a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=NB;f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=.8;
 g.gain.setValueAtTime(attack?.001:vol,t);if(attack)g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);s.stop(t+dur+.05)}
var SFX={
 hit:function(){if(play(chance(.5)?'dig1':'dig2',.95,0,rnd(.95,1.05)))return;noise(.07,1600,.5);tone(190,.08,'triangle',.25,90)},
 set:function(){if(play(chance(.5)?'set1':'set2',.8,0,rnd(.96,1.06)))return;noise(.05,2400,.35);tone(320,.06,'sine',.15,220)},
 /* SUPER: the clip's biggest hit pitched down, the game's power hit and a low boom */
 superHit:function(){play('hit2',1.2,0,.8);play('spike_power',.7,.4);if(!SET.sound||!AC||!LIVE())return;var t=AC.currentTime,os=AC.createOscillator(),g=AC.createGain();os.type='sine';os.frequency.setValueAtTime(90,t);os.frequency.exponentialRampToValueAtTime(38,t+.7);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.9);os.connect(g);g.connect(AC.destination);os.start(t);os.stop(t+1)},
 crowd:function(v){play(chance(.5)?'crowd1':'crowd2',v==null?.8:v,0,rnd(.95,1.05))},
 spike:function(sup,perf){if(sup)return;if(play(chance(.5)?'hit1':'hit2',perf?1.1:.95,0,rnd(.96,1.04))){if(perf)play('spike_power',.35,.4);return}if(perf?play('spike_power',1,.4):play('spike',1))return;noise(.16,800,.9,'lowpass');tone(130,.22,'sine',.5,45);if(sup)noise(.4,300,.6,'lowpass')},
 serve:function(){if(play(chance(.5)?'serve1':'serve2',.95))return;SFX.hit()},
 squeak:function(){if(!AC||M.now-SQT<.6)return;SQT=M.now;play('squeak',.45,chance(.5)?0:.55,rnd(.92,1.08))},
 whistle:function(){if(!SET.sound||!AC||(!LIVE()&&!UIC))return;var a=ac();if(!a)return;var t=a.currentTime,os=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),g=a.createGain();os.type='square';os.frequency.value=2300;l.frequency.value=32;lg.gain.value=120;l.connect(lg);lg.connect(os.frequency);g.gain.setValueAtTime(.06,t);g.gain.setValueAtTime(.06,t+.3);g.gain.exponentialRampToValueAtTime(.001,t+.4);os.connect(g);g.connect(a.destination);os.start(t);l.start(t);os.stop(t+.42);l.stop(t+.42)},
 perfect:function(){if(uiPlay('ui_drop2',.75))return;tone(880,.08,'sine',.18);tone(1320,.14,'sine',.18,0,.07)},
 cheer:function(){if(play(chance(.5)?'crowd1':'crowd2',.85))return;noise(1.4,1100,.22,'bandpass',.25)},
 groan:function(){tone(260,.55,'sawtooth',.05,150)},
 net:function(){if(play('net',.9))return;noise(.2,500,.4)},
 thud:function(){if(play('bounce',.8))return;noise(.08,300,.5,'lowpass')},
 click:function(){ac();if(uiPlay('ui_select',.55))return;UIC=1;tone(700,.04,'square',.06);UIC=0},
 tab:function(){ac();if(!uiPlay('ui_switch',.5))SFX.click()},
 next:function(){ac();if(!uiPlay('ui_switch2',.6))SFX.click()},
 tick:function(){uiPlay('ui_tick',.8)},
 err:function(){uiPlay('ui_error',.55)},
 pop:function(q){uiPlay(q==='perfect'?'ui_drop2':'ui_drop',.7)},
 dialog:function(){uiPlay('ui_dialog',.55)}};
function vib(ms){if(!SET.vib||!ms)return;try{if(window.AndroidApp&&AndroidApp.vibrate){AndroidApp.vibrate(Array.isArray(ms)?ms.reduce(function(a,b){return a+b},0):ms)}else if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}

/* ---------- geometry of the court ---------- */
function side(T){return T===0?-1:1}         /* which half (z sign) */
function lx(T){return T===0?1:-1}           /* the team's LEFT, as world x sign */
function fwdYaw(T){return T===0?0:Math.PI}  /* facing the net */

/* ---------- state ---------- */
var B={p:{x:0,y:1,z:-9},v:{x:0,y:0,z:0},live:false,dead:false,held:null,heldClip:null,last:0,lastType:'serve',netHit:false,threat:null,spin:0,touches:0,side:0,sp:0,vo:{x:0,y:0,z:0},hv:{x:0,y:0,z:0},sq:0,sd:{x:0,y:1,z:0},roll:false,fetch:null};
var M={lg:null,ptsTot:[0,0],setLog:[],pst:{},sta:{},scorer:null,mode:'demo',state:'idle',now:0,score:[0,0],sets:[0,0],setNo:0,fmt:'short',modeKey:'quick',serving:0,pend:[],stamps:[],fx:null,msg:null,hype:0,stats:null,rally:0,rallies:0,paused:false,nextT:0,blockEval:null,server:null,tos:[0,0],swDone:false,streak:[0,0]};
var PL=[],TEAM=[[],[]],ROT=[[],[]],ONC=[[],[]];

/* ---------- players ---------- */
function mkPlayer(spec,T){RIGQ=rigQ(T);var C=buildChar(spec),box=new THREE.Group();scene.add(box);box.add(C.root);applyKit(C);
 var p={team:T,b:spec,pos:spec.pos,C:C,box:box,vel:new THREE.Vector3(),bk:{},cl:{},phase:Math.random()*5,act:null,tgt:null,on:true,zone:0,key:spec.name};
 p.bake=function(id){if(!p.bk[id]){var c=clipById(id);p.bk[id]=bake(p.C,c)}return p.bk[id]};
 box.rotation.y=fwdYaw(T);return p}
function rigQ(T){var q=SET.gfx==='low'||SET.venue===0&&SET.fps<=30?.45:SET.gfx==='high'?.7:.6;return T===1?q*.8:q}
function rebuildPlayer(p,spec){RIGQ=rigQ(p.team);var keep={x:p.box.position.x,z:p.box.position.z,r:p.box.rotation.y};destroyChar(p.C);p.b=spec;p.C=buildChar(spec);p.box.add(p.C.root);applyKit(p.C);p.bk={};p.cl={};p.strd=null;p.fade=null;p.lastId=undefined;p.ik=null;
 p.box.position.set(keep.x,0,keep.z);p.box.rotation.y=keep.r}
function destroyChar(C){if(C.root.parent)C.root.parent.remove(C.root);scene.remove(C.shadow);if(C.pony)scene.remove(C.pony.meshes);var i=ALL.indexOf(C);if(i>=0)ALL.splice(i,1)}
function setupTeams(){BODIES.forEach(function(b){var p=mkPlayer(b,0);TEAM[0].push(p);PL.push(p)});RIVALS.forEach(function(b){var p=mkPlayer(b,1);TEAM[1].push(p);PL.push(p)})}
/* rotation order in zones 1..6: S, OH1, MB1, OPP, OH2, MB2 (setter opposite the opposite, OHs and MBs opposite each other) */
function initRot(T){var t=TEAM[T],by=function(pos,n){return t.filter(function(p){return p.pos===pos})[n||0]};ROT[T]=[by('S'),by('OH'),by('MB'),by('OPP'),by('OH',1),by('MB',1)]}
function rotate(T){var r=ROT[T];ROT[T]=[r[1],r[2],r[3],r[4],r[5],r[0]]}
function libero(T){return TEAM[T].filter(function(p){return p.pos==='L'})[0]}
/* who is on court: the libero replaces whichever middle is in the back row (not while that middle serves) */
function lineup(T){var on=[],lib=libero(T),used=false;PL.forEach(function(p){if(p.team===T){p.on=false;p.zone=0}});
 for(var z=1;z<=6;z++){var p=ROT[T][z-1];if(p.pos==='MB'&&!used&&(z===5||z===6||(z===1&&M.serving!==T))){lib.on=true;lib.zone=z;on[z]=lib;used=true;p.on=false;p.zone=0}else{p.on=true;p.zone=z;on[z]=p}}
 ONC[T]=on}
function front(p){return p.zone===2||p.zone===3||p.zone===4}
function onCourt(T){return TEAM[T].filter(function(p){return p.on})}
function setterOf(T){return TEAM[T].filter(function(p){return p.pos==='S'})[0]}

/* ---------- ball maths ---------- */
var DRAGK=0;/* air drag off: original ball timing */
function dragK(){return M.mode==='drill'?0:DRAGK}
/* one physics step: air drag (quadratic), gravity and the topspin dip; update() and every predictor share it so what is planned is what happens */
function bStep(p,v,dt,sp){var k=dragK()*Math.sqrt(v.x*v.x+v.y*v.y+v.z*v.z);if(k){var f=1-k*dt;v.x*=f;v.y*=f;v.z*=f}v.y-=GRAV*dt;if(sp)v.y-=sp*Math.sqrt(v.x*v.x+v.z*v.z)*dt;p.x+=v.x*dt;p.y+=v.y*dt;p.z+=v.z*dt}
function spOf(sp){return M.mode==='drill'?0:sp===undefined?(B.sp||0):sp}
function posAt(p,v,t,sp){sp=spOf(sp);if(!dragK()&&!sp)return {x:p.x+v.x*t,y:p.y+v.y*t-.5*GRAV*t*t,z:p.z+v.z*t};
 var q={x:p.x,y:p.y,z:p.z},w={x:v.x,y:v.y,z:v.z},n=Math.floor(t/STEP);for(var i=0;i<n;i++)bStep(q,w,STEP,sp);var r=t-n*STEP;if(r>1e-6)bStep(q,w,r,sp);return q}
function trajTo(p0,p1,T,sp){sp=spOf(sp);var v={x:(p1.x-p0.x)/T,y:(p1.y-p0.y+.5*GRAV*T*T)/T,z:(p1.z-p0.z)/T};
 if(dragK()||sp)for(var i=0;i<4;i++){var q=posAt(p0,v,T,sp);v.x+=(p1.x-q.x)/T;v.y+=(p1.y-q.y)/T;v.z+=(p1.z-q.z)/T}return v}
function timeToY(p,v,h,sp){sp=spOf(sp);if(!dragK()&&!sp){var a=-.5*GRAV,b=v.y,c=p.y-h,d=b*b-4*a*c;if(d<0)return null;var t=(-b-Math.sqrt(d))/(2*a);return t>0?t:null}
 var q={x:p.x,y:p.y,z:p.z},w={x:v.x,y:v.y,z:v.z},t=0,above=q.y>h;for(var i=0;i<1200;i++){var py=q.y;bStep(q,w,STEP,sp);t+=STEP;if(py>h&&q.y<=h)return t-STEP*((h-q.y)/(py-q.y));if(q.y>h)above=true}return null}
function netY(p,v,sp){sp=spOf(sp);if(!v.z||(p.z<0)===(p.z+v.z*9<0))return null;if(!dragK()&&!sp){var t=-p.z/v.z;return t>0?posAt(p,v,t,0).y:null}
 var q={x:p.x,y:p.y,z:p.z},w={x:v.x,y:v.y,z:v.z},s0=q.z<0;for(var i=0;i<720;i++){var pz=q.z,py=q.y;bStep(q,w,STEP,sp);if((q.z<0)!==s0){var k=pz/(pz-q.z);return py+(q.y-py)*k}}return null}
function d3(a,b){return Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)}
function aim(from,to,speed,clear){var T=Math.max(.25,d3(from,to)/speed),v=trajTo(from,to,T),n=0;
 if(clear)while(n++<80){var y=netY(from,v);if(y===null||y>NET_H+BR+.2)break;T+=.04;v=trajTo(from,to,T)}return v}
function inCourt(p){return Math.abs(p.x)<=CX+.1&&Math.abs(p.z)<=CZ+.1}
function V3(p){return new THREE.Vector3(p.x,p.y,p.z)}

/* ---------- animation planning ----------
   Every touch is a keyframed clip whose contact frame lands exactly on the ball:
   the clip starts at (contact time - clip contact time) and the player is anchored so the hand meets the ball. */
var CONTACT={serve:[.85,'R',.05],topspin:[.95,'R',.05],jumpserve:[2.16,'R',.06],jumpfloat:[.86,'R',.05],underhand:[.78,'R',-.02],skyball:[.82,'R',-.01],
 dig:[.58,'LR',.03],dig_low:[.58,'LR',.03],dig_high:[.58,'LR',.03],dive:[.62,'R',.04],set:[.44,'LR',.05],set_low:[.42,'LR',.05],set_high:[.44,'LR',.05],set_back:[.44,'LR',.05],
 jset:[.86,'LR',.04],rset:[.46,'LR',.04],bset:[.8,'LR',.04],block:[.8,'LR',.08],blk_pen:[1.12,'LR',.08],blk_penM:[1.12,'LR',.08],blk_reach:[1.12,'R',.08],blk_reachM:[1.12,'L',.08],blk_dbl:[1.1,'LR',.08],blk_dblM:[1.1,'LR',.08],blk_late:[.98,'LR',.08],blk_lateM:[.98,'LR',.08],block_low:[.8,'LR',.1],block_high:[.8,'LR',.08],
 spike:[1.26,'R',.06],super:[1.4,'R',.06],reach:[1.3,'R',.06],circle:[1.26,'R',.06],snap:[1.06,'R',.06],backrow:[1.28,'R',.06],roll:[1.3,'R',.06],spike_low:[1.16,'R',.05]};
function contactLocal(p,id){if(p.cl[id])return p.cl[id];var c=CONTACT[id],B=p.bake(id),C=p.C;var sv=C.root.position.clone(),sr=C.root.rotation.y;
 var qs=JN.map(function(n){return C.J[n].quaternion.clone()}),py=C.J.pelvis.position.y;
 evalB(C,B,c[0]);C.root.updateMatrixWorld(true);var w=new THREE.Vector3(),hs=c[1]==='LR'?['L','R']:[c[1]];
 /* hand position relative to the root's parent (box), as if the box were at the origin facing +z */
 var inv=new THREE.Matrix4().copy(p.box.matrixWorld).invert();hs.forEach(function(s){C.hand[s].getWorldPosition(tmpV);w.add(tmpV.applyMatrix4(inv))});w.multiplyScalar(1/hs.length);w.y+=c[2]*C.H;
 JN.forEach(function(n,i){C.J[n].quaternion.copy(qs[i])});C.J.pelvis.position.y=py;C.root.position.copy(sv);C.root.rotation.y=sr;C.root.updateMatrixWorld(true);
 return p.cl[id]=w}
function planAct(p,id,C,cp,yaw,mir){mir=mir||1;var c=CONTACT[id],tc=c?c[0]:0,L=c?contactLocal(p,id).clone():new THREE.Vector3(),cs=Math.cos(yaw),sn=Math.sin(yaw);L.x*=mir;
 var ax=cp.x-(L.x*cs+L.z*sn),az=cp.z-(-L.x*sn+L.z*cs);
 p.act={id:id,t0:C-tc,tc:tc,B:p.bake(id),anchor:{x:ax,z:az,yaw:yaw},from:null,C:C,mir:mir};return p.act}
function playAct(p,id,yaw,t0){var B=p.bake(id);p.act={id:id,t0:t0==null?M.now:t0,tc:0,B:B,anchor:{x:p.box.position.x,z:p.box.position.z,yaw:yaw==null?p.box.rotation.y:yaw},from:null,free:1};return p.act}
function handY(p,id){return contactLocal(p,id).y}

/* clip choice by rating */
var SVUNL={underhand:1,skyball:2,serve:3,jumpfloat:5,topspin:5,jumpserve:7},SVNAME={underhand:'UNDER',skyball:'SKY BALL',serve:'FLOAT',jumpfloat:'JUMP FLOAT',topspin:'POWER',jumpserve:'JUMP POWER'},SVTAG={underhand:'soft',skyball:'high arc',serve:'wobbles',jumpfloat:'wobbles',topspin:'fast',jumpserve:'fastest'};
/* serve families: S soft, F float, P power. Hitters (OH/OPP) own sky ball / power / jump power; setters, middles and libero own underhand / float / jump float.
   Anyone can learn the other group's serves, but it needs 2.5 more Serve. */
var SVFAM={underhand:'S',skyball:'S',serve:'F',jumpfloat:'F',topspin:'P',jumpserve:'P'},SVHOME={skyball:1,topspin:1,jumpserve:1,underhand:2,serve:2,jumpfloat:2},FAMN={S:'SOFT',F:'FLOAT',P:'POWER'};
function svGroup(pos){return pos==='OH'||pos==='OPP'?1:2}
function svNeed(pos,c){return SVUNL[c]+(SVHOME[c]===svGroup(pos)?0:2.5)}
function svOpen(pos,s){return Object.keys(SVUNL).filter(function(c){return svNeed(pos,c)<=s}).sort(function(a,b){return ((SVHOME[a]===svGroup(pos)?0:1)-(SVHOME[b]===svGroup(pos)?0:1))||SVUNL[b]-SVUNL[a]})}
function svKitOf(pos,s,ld){var open=svOpen(pos,s),k=ld?ld.filter(function(c){return open.indexOf(c)>=0}):[];if(!k.length)k=open.slice(0,3);return k.slice(0,3).length?k.slice(0,3):['underhand']}
function serveKit(p){return svKitOf(p.pos||p.b.pos,st(p,'serve'),p.b.svLoad)}
/* receiver types. Float beats HITTER, power beats WALL, soft beats DIGGER; each type shrugs off the family that the next one is weak to */
var RTYPES={H:{n:'HITTER',weak:'F',res:'P',col:'#d62828'},W:{n:'WALL',weak:'P',res:'S',col:'#1f4fb4'},D:{n:'DIGGER',weak:'S',res:'F',col:'#1f9d55'}};
function rtOf(pos,pass,dig){if(pos==='L')return 'D';if(pos==='MB'||pos==='S')return 'W';return (pass+dig)/2>=7?'D':'H'}
function rtype(p){return rtOf(p.pos||p.b.pos,st(p,'pass'),st(p,'dig'))}
function svMu(kind,p){var f=SVFAM[kind],t=RTYPES[rtype(p)];return f===t.weak?1:f===t.res?-1:0}
function serveClip(p){var kit=serveKit(p);if(isHuman(p.team)){return M.svPick&&kit.indexOf(M.svPick)>=0?M.svPick:kit[0]}
 /* the CPU reads the receivers: usually it throws the serve that beats somebody on the court, and aims at them */
 var opp=onCourt(1-p.team),best=null,bs=-9,easy=M.lg?.3+M.lg.lvl*.35:.55;M.aiTgt=null;
 if(Math.random()<easy){kit.forEach(function(c){opp.forEach(function(q){var sc=svMu(c,q)*2+(q.pos==='S'?-1:0)+Math.random()*.7;if(sc>bs){bs=sc;best={c:c,q:q}}})})}
 if(best){M.aiTgt=best.q;return best.c}return kit[Math.floor(Math.random()*kit.length)]}
function hideScorePop(){var e=$('#scPop');if(e)e.hidden=true}
function showScorePop(p,why){var e=$('#scPop');if(!e)return;var o=M.pst[p.b.id||p.b.name]||{pts:1,kills:0,aces:0,blocks:0},t=0;STATS.forEach(function(k){t+=st(p,k[0])});var ovr=Math.round(t/STATS.length*10),top=STATS.map(function(k){return [k[1],st(p,k[0])]}).sort(function(a,b){return b[1]-a[1]}).slice(0,3);
 e.className=p.team===0?'mine':'theirs';e.innerHTML='<div class="spN">'+(p.b.num!=null?p.b.num:'')+'</div><div class="spT"><b>'+String(p.b.name||'').toUpperCase().replace(/[<>&]/g,'')+'</b><small>'+(p.pos||p.b.pos)+' · '+TN[p.team]+' · OVR '+ovr+'</small><div class="spS"><span>PTS <b>'+o.pts+'</b></span><span>KILLS <b>'+o.kills+'</b></span><span>ACES <b>'+o.aces+'</b></span><span>BLOCKS <b>'+o.blocks+'</b></span></div><div class="spR">'+top.map(function(x){return '<i>'+x[0].toUpperCase().slice(0,5)+' '+x[1]+'</i>'}).join('')+'</div></div>';
 e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';clearTimeout(showScorePop.t);showScorePop.t=setTimeout(hideScorePop,2300)}
function pickServe(c){if(!humanServing()||M.serveQ||M.svHold||M.pend.length)return;var sv=M.server;if(serveKit(sv).indexOf(c)<0)return;M.svPick=c;M.serveSpot=serveSpot(sv.team,sv);M.serveReadyT=null}
function spikeClip(p,kind){var s=st(p,'spike');if(s<3)return 'spike_low';/* full HYPE: our hitter gets the SUPER swing (not on quicks, tips or back-row) */if(isHuman(p.team)&&M.hype>=100&&kind!=='quick'&&kind!=='back'&&kind!=='tip')return 'super';if(kind==='quick')return s>=5?'snap':'spike';if(kind==='back')return 'backrow';if(kind==='tip')return 'roll';if(s>=6){var r=Math.random();return r<.3?'circle':(r<.6&&s>=7?'reach':'spike')}return 'spike'}
function digClip(p,strong,far){var s=st(p,'dig');if(far&&(s>=6||!isHuman(p.team)))return 'dive';if(strong&&(s<4||Math.random()<cl(.3-.03*s,.04,.22)))return 'dig_low';/* now and then a hard hit bowls a receiver over; weaker diggers more often */return 'dig'}

/* ---------- pending touches (the timing circle) ---------- */
function addPend(p){p.done=false;p.pressT=null;M.pend.push(p);try{coachPend(p)}catch(e){}return p}
function isHuman(T){return M.mode==='play'&&T===0}
function activePend(){var best=null;M.pend.forEach(function(p){if(!p.done&&p.pressT===null&&isHuman(p.team)&&M.now>=p.S&&(!best||p.C<best.C))best=p});return best}
function nextHumanPend(){var best=null;M.pend.forEach(function(p){if(!p.done&&p.pressT===null&&isHuman(p.team)&&(!best||p.C<best.C))best=p});return best}
function cancelTeam(T){M.pend.forEach(function(p){if(p.team===T&&!p.done&&p.type!=='serve')p.done=true})}
/* timing window by rating: higher rating = wider green */
function windowOf(p,type){var k={serve:'serve',bump:'pass',dig:'dig',set:'set',spike:'spike',block:'block'}[type]||'pass',s=st(p.actor,k);
 var good=.55-(s-5)*.025,perf=.8-(s-5)*.022;if(setPoint())perf+=(6-st(p.actor,'clutch'))*.012;return {good:cl(good,.35,.68),perf:cl(perf,.62,.9),red:.28}}
function setPoint(){var f=FORMATS[M.fmt],s=M.score;return [0,1].some(function(t){return s[t]>=f.to-1&&s[t]>s[1-t]})}
function cpuQ(T,pl,k){var d=DF(T),r=Math.random(),bonus=pl?(st(pl,k)-5)*.03:0;return r<d.q[0]+bonus?'perfect':r<d.q[0]+d.q[1]+bonus*.5?'good':'bad'}

/* ---------- stamps / fx ---------- */
function stamp(txt,w,opt){opt=opt||{};M.stamps.push({txt:txt,w:w,t0:M.now,dur:opt.dur||.8,size:opt.size||26,col:opt.col||'#111',fill:opt.fill||'#fff',rot:opt.rot===undefined?rnd(-.12,.06):opt.rot})}
function headW(p){var v=new THREE.Vector3();p.C.J.head.getWorldPosition(v);v.y+=.45;return v}
function qStamp(q,pl){var y=headW(pl);if(pl.team===0&&(M.mode==='drill'||isHuman(0))){if(q==='good')SFX.pop('good');else if(q==='bad'||q==='miss')SFX.err()}if(q==='perfect')stamp('PERFECT!',y,{size:28});else if(q==='good')stamp('GOOD',y,{size:22});else if(q==='bad')stamp('EARLY!',y,{fill:'#d62828',size:22});else if(q==='miss')stamp('MISS!',y,{fill:'#d62828',size:26})}
function gainHype(q,T){if(isHuman(T)&&q==='perfect'){M.hype=Math.min(100,M.hype+7);M.stats.perfect++;SFX.perfect();if(M.hype>=100)stamp('SUPER READY!',{x:0,y:3,z:-3},{fill:'#d62828',size:30,dur:1.1})}}
function whistleCall(txt){stamp(txt,{x:0,y:3.4,z:0},{fill:'#d62828',size:34,dur:1.2,rot:-.06});SFX.whistle()}

/* ---------- touches ---------- */
function resolve(p,q){if(window.QA_TOUCH)window.QA_TOUCH(p,q);p.done=true;var a=p.actor;if(q!=='miss'){B.lastP=a;B.sp=0;B.roll=false}
 if(isHuman(p.team)&&q!=='weak'&&p.type!=='block'){qStamp(q,a);gainHype(q,p.team)}
 ({serve:doServe,bump:doBump,set:doSet,spike:doSpike})[p.type](p,q);
 if(q!=='miss'&&B.live&&!B.held){var spd=Math.sqrt(B.v.x*B.v.x+B.v.y*B.v.y+B.v.z*B.v.z);impact(p.type==='spike'?(B.lastType==='tip'?'tip':'spike'):p.type,p.type==='spike'?(B.lastType==='tip'?.25:.55+spd/60):p.type==='serve'?spd/22:p.type==='bump'?.35+spd/40:.2,a)}}
function faultRoll(p){if(p.k==null||p.k>=p.w.red)return false;var s=st(p.actor,{serve:'serve',set:'set',spike:'spike',bump:'pass'}[p.type]||'pass');return chance((p.w.red-p.k)/p.w.red*cl(.55-s*.045,.06,.5))}

function handWorld(p,which){var v=new THREE.Vector3(),hs=which==='LR'?['L','R']:[which||'R'];p.C.root.updateMatrixWorld(true);var s=new THREE.Vector3();hs.forEach(function(h){p.C.hand[h].getWorldPosition(v);s.add(v)});return s.multiplyScalar(1/hs.length)}

/* the ball changes position at a touch (to the blocker's hands, to the server's hand): keep the picture continuous by drawing the old spot and sliding to the new one */
function setBall(x,y,z){B.vo.x+=B.p.x-x;B.vo.y+=B.p.y-y;B.vo.z+=B.p.z-z;B.p={x:x,y:y,z:z}}
/* feel of a hit: the ball squashes along its new direction, the hitter recoils, hard hits get a tiny freeze and a camera tick */
function impact(kind,pow,actor){var sp=Math.sqrt(B.v.x*B.v.x+B.v.y*B.v.y+B.v.z*B.v.z)||1;pow=Math.max(.1,Math.min(1,pow));B.sq=pow;B.sd={x:B.v.x/sp,y:B.v.y/sp,z:B.v.z/sp};
 if(actor)actor.kick={t0:M.now,mag:pow,kind:kind,dx:B.sd.x,dz:B.sd.z};
 if(SET.fx&&M.mode!=='drill'&&!(B.threat&&B.threat.sup)){var st=0,sh=0;if(kind==='spike'&&pow>.8){st=.05;sh=.03*pow}else if(kind==='block'){st=.06;sh=.04}else if(kind==='serve'&&pow>.85){st=.035;sh=.02}else if(kind==='spike'){sh=.012}
  if(st)HIT.stop=Math.max(HIT.stop,st);if(sh)HIT.shake=Math.max(HIT.shake,sh)}}
/* before a touch the ball is drawn into the hitter's actual hand (the body is nudged by footwork, so the planned point is only close), so there is no snap at contact */
function ballMagnet(rdt){if(M.mode==='drill')return;
 M.pend.forEach(function(p){if(p.done||p.type==='block')return;var a=p.actor,ac=a&&a.act;if(!ac||!ac.C||Math.abs(ac.C-p.C)>.25)return;var c=CONTACT[ac.id];if(!c)return;
  var rem=p.C-M.now;if(rem>.2||rem<-.08)return;var h=handWorld(a,c[1]),pm=p.mh;p.mh={x:h.x,y:h.y,z:h.z,t:M.now};
  /* lead the hand a little: the pose on screen is the one from the last frame, the touch lands a frame later */
  if(pm&&M.now>pm.t+1e-4){var ld=Math.max(0,Math.min(rem,.05)),ik=ld/(M.now-pm.t),dx=cl((h.x-pm.x)*ik,-.25,.25),dy=cl((h.y-pm.y)*ik,-.25,.25),dz=cl((h.z-pm.z)*ik,-.25,.25);h.x+=dx;h.y+=dy;h.z+=dz}
  var ty=h.y+c[2]*a.C.H;
  if(B.held&&p.type==='serve'){var ha=B.heldClip,bp=ha&&ballAt(ha.B,M.now-ha.t0);if(bp){var w=bp.clone().applyMatrix4(a.box.matrixWorld),e=cl(1-rem/.2,0,1);e=e*e*(3-2*e);B.hv={x:(h.x-w.x)*e,y:(ty-w.y)*e,z:(h.z-w.z)*e}}}
  else if(B.live&&!B.held){var g=rem<=rdt*1.01?1:Math.min(1,rdt/rem);B.p.x+=(h.x-B.p.x)*g;B.p.y+=(ty-B.p.y)*g;B.p.z+=(h.z-B.p.z)*g}})}

function doServe(p,q){var T=p.team,od=-side(T),a=p.actor,human=isHuman(T),kind=p.clip;
 var hp=handWorld(a,'R');setBall(hp.x,hp.y+.06,hp.z);B.held=null;B.heldClip=null;B.hv={x:0,y:0,z:0};B.live=true;B.roll=false;B.sp=0;/* topspin dip off: original ball timing */
 var sa=M.serveAim||{x:0,z:6.5},spr=p.ringR!=null?p.ringR*.7:({perfect:.3,good:.7,bad:1.2,weak:1.4}[q==='miss'?'weak':q]||.8);
 var to=human?{x:cl(sa.x+rnd(-spr,spr),-4.4,4.4),y:0,z:od*cl(sa.z+rnd(-spr,spr),1.2,8.8)}:{x:cl((M.aiTgt&&M.aiTgt.box?M.aiTgt.box.position.x:rnd(-3.5,3.5))+rnd(-.7,.7),-4,4),y:0,z:od*(M.aiTgt&&M.aiTgt.box&&Math.abs(M.aiTgt.box.position.z)>3?Math.abs(M.aiTgt.box.position.z)+rnd(-.6,.6):rnd(5.5,8.2))};
 if(q==='miss')q='weak';
 var SP={jumpserve:[20,17,14],topspin:[17,15,12.5],jumpfloat:[15,13,11.5],serve:[14,12.5,11],underhand:[10,9.5,9],skyball:[9,9,9]}[kind]||[14,12,11],speed=q==='weak'?9:SP[QI[q]],fault=null;
 if(faultRoll(p)||q==='bad'&&chance(human?.18:.1))fault=chance(.5)?'net':'out';
 if(kind==='jumpserve'&&p.k!=null&&p.k<.12&&chance(.4))fault='foot';
 if(fault==='foot'){B.live=false;stamp('FOOT FAULT!',{x:a.box.position.x,y:1.6,z:a.box.position.z},{fill:'#d62828',size:26});whistleCall('FOOT FAULT');M.state='rally';point(1-T,'FOOT FAULT');return}
 if(fault==='out'){to.z=od*rnd(9.8,11.5);if(chance(.4))to.x=(to.x<0?-1:1)*rnd(4.9,6)}
 if(kind==='skyball')B.v=trajTo(B.p,to,2.9);else if(kind==='underhand')B.v=aim(B.p,to,9.5,true);
 else B.v=fault==='net'?aim(B.p,{x:to.x*.4,y:rnd(1.4,2.1),z:0},speed,false):aim(B.p,to,speed,true);
 B.float=/float|serve$/.test(kind)?{a:rnd(.4,.9),ph:rnd(0,6)}:null;
 B.last=T;B.lastType='serve';B.threat={kind:'serve',q:q,power:kind==='jumpserve',sk:kind};M.serveT=M.now;B.touches=0;B.side=T;SFX.serve();vib(human?20:0);
 if(q==='perfect'&&kind==='jumpserve')stamp('BOOM!',V3(B.p),{size:28});
 M.state='rally';planReceive(1-T)}

/* first contact on the receiving side (serve receive, dig, free ball) */
function planReceive(Rt){if(M.state!=='rally')return;
 var tl=timeToY(B.p,B.v,BR);if(tl===null)return;var land=posAt(B.p,B.v,tl),rs=side(Rt);
 if((land.z<0?-1:1)!==rs)return;var ny=netY(B.p,B.v);if(ny!==null&&ny<NET_H+BR)return;
 if(!inCourt(land)&&!(Math.abs(land.x)<CX+.6&&Math.abs(land.z)<CZ+.6&&chance(.35)))return;
 var th=B.threat||{kind:'free',q:'good'},strong=th.kind==='spike'&&!th.tip||th.power;
 /* pick the passer: libero / outsides first, never the setter if anyone else can, not players already committed (blockers) */
 var cands=onCourt(Rt).filter(function(p){return !(p.act&&!p.act.free)&&!p.blocking}),best=null,bs=1e9;
 cands.forEach(function(p){var d=Math.hypot(p.box.position.x-land.x,p.box.position.z-land.z),sc=d+(p.pos==='L'?-1.4:p.pos==='OH'?-.5:p.pos==='S'?2.5:0)+(front(p)&&th.kind==='serve'?.6:0);if(sc<bs){bs=sc;best=p}});
 if(!best)return;var dist=Math.hypot(best.box.position.x-land.x,best.box.position.z-land.z);
 var clip=digClip(best,strong,dist>2.2&&tl<1.7),hy=handY(best,clip),t=timeToY(B.p,B.v,Math.max(.35,hy));if(t===null||t<.25)return;
 var cp=posAt(B.p,B.v,t);if((cp.z<0?-1:1)!==rs)cp.z=rs*.7;
 var yaw=fwdYaw(Rt)+cl(Math.atan2(B.v.x,-B.v.z*rs)*-.35*rs,-.5,.5),C=M.now+t;
 planAct(best,clip,C,cp,yaw);
 var p=addPend({team:Rt,actor:best,type:'bump',S:Math.max(M.now,C-1.15),C:C,cp:cp,clip:clip});
 var d=DF(Rt),ok,pas=st(best,th.kind==='serve'?'pass':'dig');
 if(th.kind==='serve')ok=d.recv[QI[th.q]]+(pas-5)*.02;else if(th.kind==='spike')ok=(th.sup?.12:d.dig[QI[th.q]])+(pas-5)*.03+(st(best,'read')-5)*.01;else if(th.kind==='tip')ok=d.tip;else if(th.kind==='dump')ok=.8;else ok=.97;
 var mu=th.kind==='serve'&&th.sk?svMu(th.sk,best):0;if(mu)ok=cl(ok-.15*mu,.04,.99);
 if(dist>4.5&&t<1)ok*=.35;p.cpuOk=chance(ok);p.w=windowOf(p,th.kind==='serve'?'bump':'dig');
 if(mu){p.w=Object.assign({},p.w,{good:cl(p.w.good+.07*mu,.3,.78),perf:cl(p.w.perf+.06*mu,.58,.92),red:cl(p.w.red+.05*mu,.2,.4)});
  var tn=RTYPES[rtype(best)].n;stamp(mu>0?FAMN[SVFAM[th.sk]]+' vs '+tn+'!':tn+' READS IT',{x:best.box.position.x,y:2.3,z:best.box.position.z},{size:20,fill:mu>0?'#d62828':'#1f9d55',dur:1.1})}
 return p}

function setSpot(T){return {x:-.9*lx(T),z:side(T)*.85}}
function backupSetter(T,passer){var s=setterOf(T);if(s.on&&s!==passer&&!(s.act&&!s.act.free&&s.act.id!=='dig'))return s;
 var l=libero(T);if(l.on&&l!==passer)return l;var c=onCourt(T).filter(function(p){return p!==passer&&p.pos!=='MB'});return c.sort(function(a,b){return Math.hypot(a.box.position.x,a.box.position.z)-Math.hypot(b.box.position.x,b.box.position.z)})[0]||onCourt(T)[0]}

function doBump(p,q){var T=p.team,d=side(T),a=p.actor,human=isHuman(T);
 if(q==='miss'){if(!human&&chance(.5))stamp('NO!',headW(a),{size:22});return}
 B.netHit=false;SFX.hit();if(human)vib(15);B.touches=1;B.side=T;if(B.threat&&B.threat.kind==='spike'&&(B.threat.sup||q==='perfect')){var cv0=B.threat.sup?.95:.6;setTimeout(function(){SFX.crowd(cv0)},120)}
 if((q==='bad'&&chance(human?.22:.1))||faultRoll(p)){var sx=chance(.5)?1:-1;B.v=trajTo(B.p,{x:sx*rnd(5.2,7),y:0,z:d*rnd(2,8)},1.3);B.last=T;B.lastType='bump';B.threat=null;stamp('SHANK!',headW(a),{fill:'#d62828',size:24});return}
 var setter=backupSetter(T,a),ss=setSpot(T),off={perfect:.25,good:.9,bad:1.8}[q],at0=human?null:pickAttack(T,setter,false);
 var sx={x:ss.x+rnd(-off,off),z:d*Math.max(.5,Math.abs(ss.z)+Math.random()*off*.7)},sclip=setClipFor(setter,sx,at0),hy=handY(setter,sclip),sp={x:sx.x,y:hy,z:sx.z},tt=1.35+(q==='bad'?.15:0);
 B.v=trajTo(B.p,sp,tt);B.last=T;B.lastType='bump';B.threat=null;M.poss=T;
 var C=M.now+tt,mir=sclip==='set'||sclip==='set_low'||sclip==='set_high'||sclip==='set_back'?1:setMir(T,sp.x),yaw=mir===1&&!/^(jset|rset|bset)$/.test(sclip)?Math.atan2(lx(T),0):fwdYaw(T);/* the classic clips already face the outside hitter; the move-and-set clips turn from the net to zone 3 */
 planAct(setter,sclip,C,sp,yaw,mir);
 var ps=addPend({team:T,actor:setter,type:'set',S:C-(isHuman(T)&&swipeMode()?1.9:1.1),C:C,cp:sp,bq:q,w:windowOf({actor:setter},'set'),sclip:sclip});
 if(!human&&at0){ps.q0=cpuQ(T,setter,'set');if(at0.kind==='dump')ps.at=at0;else buildAttack(ps,at0,ps.q0)}
 setterGlance(setter,T,C)}
function setMir(T,ax){return Math.abs(ax)<.3?1:-(ax>0?1:-1)*lx(T)}
function setClipFor(setter,sp,at){var s=st(setter,'set');if(window.QA_SC){var qc=window.QA_SC(at);if(qc)return qc}if(s<3)return chance(.6)?'set_low':'set';
 var dd=Math.hypot(setter.box.position.x-sp.x,setter.box.position.z-sp.z);
 if(at&&at.p&&at.kind!=='dump'&&at.x*lx(setter.team)<-1.2){if(s>=5)return 'bset';if(dd<=1.3)return 'set_back'}
 if(dd>1.3&&s>=4)return 'rset';if(s>=6.5&&chance(.5))return 'jset';return 'set'}
function setterGlance(s,T,C){s.glance={T:T,t0:M.now,C:C}}

/* attack options for the team that is setting */
/* formation plays (our team): swap who runs which lane before the set. std = OH left / MB quick / OPP right */
var PLAYK='std',PLAYS={std:{},decoy:{},pipe:{}};
function rl(p){return p.team===0&&p.pos!=='S'?(PLAYS[PLAYK][p.pos]||p.pos):p.pos}
function attackOptions(T,setter){var on=onCourt(T).filter(function(p){return p!==setter&&p.pos!=='L'}),L=lx(T),o={};
 on.forEach(function(p){var R=rl(p);if(front(p)){if(R==='OH'&&!o.left)o.left={p:p,x:3.3*L,kind:'out',z:1.0,T:1.15};else if(R==='MB'&&!o.quick)o.quick={p:p,x:-.15*L,kind:'quick',z:.9,T:.62};else if((R==='OPP'||R==='OH')&&!o.right)o.right={p:p,x:-3.3*L,kind:'out',z:1.0,T:1.1}}
  else if(p.pos==='OH'&&!o.pipe&&st(p,'spike')>=4)o.pipe={p:p,x:-.2*L,kind:'back',z:3.4,T:1.0};else if(p.pos==='OPP'&&!o.backR&&st(p,'spike')>=4)o.backR={p:p,x:-2.6*L,kind:'back',z:3.4,T:1.05}});
 if(!o.right&&o.backR){o.right=o.backR}if(!o.left&&o.right)o.left=o.right;if(!o.left&&o.quick)o.left=o.quick;
 if(T===0&&(PLAYK==='decoy'||PLAYK==='pipe')&&o.quick){o.decoyMB=o.quick.p;delete o.quick}
 /* PIPE play: the zone-5 player attacks a set to the back part of the middle's area; if zone 5 is the libero (or a setter / weak hitter) a back-row hitter who can attack takes it, coming in from the side like a slide */
 if(T===0&&PLAYK==='pipe'){var back=onCourt(T).filter(function(p){return !front(p)&&p!==setter&&p.pos!=='L'&&p.pos!=='S'&&st(p,'spike')>=3}),z5=onCourt(T).filter(function(p){return p.zone===5})[0],pp=(z5&&back.indexOf(z5)>=0)?z5:back.filter(function(p){return p.zone===6}).concat(back.filter(function(p){return p.zone===1}),back)[0];
  if(pp){o.pipe={p:pp,x:-.2*L,kind:'back',z:3.4,T:1.0};o.pipeSlide=pp.zone!==5}}
 if(setter.pos==='S'&&front(setter)&&st(setter,'set')>=7.5)o.dump={p:setter,kind:'dump'};return o}
function setChoice(){var s=stick();if(s.y<-.5&&Math.abs(s.x)<.6)return 'up';if(s.y>.5&&Math.abs(s.x)<.6)return 'down';if(s.x>.35)return 'right';if(s.x<-.35)return 'left';return 'left'}
function busy(h){return !!(h.act&&!h.act.free&&M.now<h.act.C+.35)}
function pickAttack(T,setter,human,pend){var o=attackOptions(T,setter),c;
 if(human){var ch=setChoice();if(pend&&pend.aimPick)c=pend.aimPick;else c=ch==='left'?o.left:ch==='right'?(o.right||o.left):ch==='down'?(o.quick||o.left):(o.dump||o.pipe||o.left)}
 else{var l=[];[['left',2],['right',1],['quick',1]].forEach(function(e){var x=o[e[0]];if(x&&!busy(x.p))for(var i=0;i<e[1];i++)l.push(x)});if(o.pipe&&!busy(o.pipe.p)&&chance(T===0&&PLAYK==='pipe'?.85:.4)){l.push(o.pipe);if(T===0&&PLAYK==='pipe'){l.push(o.pipe);l.push(o.pipe)}}
  if(!l.length){if(o.left)l.push(o.left);if(o.right)l.push(o.right)}c=chance(.08)&&o.dump?o.dump:pick(l)}
 return c||o.left}

/* DECOY / PIPE plays: the middle runs a full quick-attack approach and jumps FIRST while the set goes to somebody else.
   The other middle blocker may bite on him (the better his read, the less likely) and is then in the air too early to block the real hitter. */
function planDecoy(T,hit,kind,Cs,tt){if(T!==0||(PLAYK!=='decoy'&&PLAYK!=='pipe')||kind==='dump'||kind==='quick')return null;
 var mb=onCourt(T).filter(function(p){return rl(p)==='MB'&&front(p)&&p!==hit&&!busy(p)&&!(p.act&&!p.act.free)})[0];if(!mb)return null;
 var d=side(T),L=lx(T),Cm=Math.max(Cs-.55,M.now+.95);if(Cm>Cs-.3)return null;
 var ap={x:-.15*L,y:handY(mb,'snap'),z:d*.9};planAct(mb,'snap',Cm,ap,fwdYaw(T));mb.decoyUntil=Cm+.6;
 return {mb:mb,Cm:Cm,x:ap.x}}
function baitBlock(Rt,dc){var d=side(Rt),fr=onCourt(Rt).filter(function(p){return front(p)&&!(p.act&&!p.act.free)});if(!fr.length)return;
 fr.sort(function(a,b){return Math.abs(a.box.position.x-dc.x)-Math.abs(b.box.position.x-dc.x)});var mid=fr[0],bite=cl(.82-(st(mid,'read')-5)*.1,.12,.92);
 if(chance(bite)){var bp={x:cl(dc.x,-4,4),y:handY(mid,'block'),z:d*.1};planAct(mid,'block',dc.Cm+.04,bp,fwdYaw(Rt));mid.blocking=true;
  setTimeout(function(){stamp('BAITED!',headW(mid),{size:24,fill:'#d62828'})},Math.max(0,(dc.Cm-M.now)*1000+250))}
 else setTimeout(function(){stamp('READ IT!',headW(mid),{size:22})},Math.max(0,(dc.Cm-M.now)*1000+250))}

/* the whole attack: hitter, set point, flight time and the hitter's run-up. Built as soon as the target is known (CPU: at the pass, human: on release) so hitters start moving before the set */
function buildAttack(p,at,q){var T=p.team,d=side(T),a=p.actor,hit=at.p,kind=at.kind,clip=spikeClip(hit,kind),hy=handY(hit,clip),off={perfect:0,good:.4,bad:1}[q]*(1.2-st(a,'set')*.08);
 var ap={x:at.x+rnd(-off,off),y:hy-(q==='bad'?.25:0),z:d*(at.z+(q==='bad'?rnd(0,.7):rnd(0,.2)))},tt=at.T+(q==='bad'?.12:0),Cs=Math.max(M.now,p.C)+tt,yaw=fwdYaw(T)+cl(-(ap.x)*.06*(T?-1:1),-.3,.3);
 planAct(hit,clip,Cs,ap,yaw);
 /* a late call must not make the hitter teleport onto his approach: if he cannot get to his start spot in time, the set simply floats a little longer */
 var ha=hit.act,ho=startOffset(ha),hd=Math.hypot(hit.box.position.x-(ha.anchor.x+ho.x),hit.box.position.z-(ha.anchor.z+ho.z)),hn=M.now+hd/7+.1;
 if(ha.t0<hn){var ex=Math.min(hn-ha.t0,1.1);Cs+=ex;tt+=ex;planAct(hit,clip,Cs,ap,yaw)}
 var spk=addPend({team:T,actor:hit,type:'spike',S:Cs-.85,C:Cs,cp:ap,sq:{perfect:1,good:.9,bad:.75}[q],kind:kind,clip:clip,w:windowOf({actor:hit},'spike'),aimDef:p.aimDef||null});
 if(!isHuman(T))planCpuSpike(spk);
 var dec=planDecoy(T,hit,kind,Cs,tt);
 p.sp={at:at,hit:hit,kind:kind,clip:clip,ap:ap,tt:tt,Cs:Cs,spk:spk,q:q,decoy:dec};try{superAttackPlanned(p.sp)}catch(e){}return p.sp}

function doSet(p,q){var T=p.team,d=side(T),a=p.actor,human=isHuman(T);
 if(q==='miss'){return}
 SFX.set();if(human)vib(15);B.touches=2;
 if(faultRoll(p)&&chance(.6)){whistleCall('DOUBLE!');B.live=false;point(1-T,'DOUBLE CONTACT');return}
 var at=p.at||(p.sp?p.sp.at:pickAttack(T,a,human,p));
 if(at.kind==='dump'){B.v=aim(B.p,{x:rnd(-3,3),y:0,z:-d*rnd(1.8,3)},5,true);B.last=T;B.lastType='dump';B.threat={kind:'dump',q:'good'};stamp('DUMP!',headW(a),{size:26});planReceive(1-T);return}
 var sp=p.sp||buildAttack(p,at,q);
 B.v=trajTo(B.p,sp.ap,sp.tt);B.last=T;B.lastType='set';B.threat=null;
 if(sp.decoy)baitBlock(1-T,sp.decoy);
 planBlock(1-T,sp.spk,sp.ap,sp.Cs)}

/* blockers: the front-row player in front of the hitter, plus a middle if close enough */
function planBlock(Rt,sp,ap,C){var fr=onCourt(Rt).filter(function(p){return front(p)&&!(p.act&&!p.act.free)});if(!fr.length)return;
 fr.sort(function(a,b){return Math.abs(a.box.position.x-ap.x)-Math.abs(b.box.position.x-ap.x)});
 var main=fr[0],second=fr.filter(function(p){return p!==main&&Math.abs(p.box.position.x-ap.x)<3.4})[0],d=side(Rt),yaw=fwdYaw(Rt);
 var csy=Math.cos(yaw),pickB=function(b,i){var base=st(main,'block')<3?'blk_late':second?'blk_dbl':Math.abs(ap.x-b.box.position.x)>1.15?'blk_reach':'blk_pen';return base+(((ap.x-b.box.position.x)*csy)>=0?'':'M')};
 var hand=null;
 [main,second].forEach(function(b,i){if(!b)return;var bc=pickB(b,i),x=cl(ap.x+(i?(ap.x>b.box.position.x?-.55:.55):0),-4,4),bp={x:x,y:handY(b,bc),z:d*.1};planAct(b,bc,C-.02+i*.03,bp,yaw);b.blocking=true;if(!i)hand={x:bp.x,y:bp.y,z:d*.2}});
 sp.block=addPend({team:Rt,actor:main,type:'block',S:C-.85,C:C,cp:{x:ap.x,y:3,z:d*.3},hand:hand,second:second,w:windowOf({actor:main},'block')})}

function planCpuSpike(sp){var T=sp.team,a=sp.actor,q=cpuQ(T,a,'spike'),tip=sp.kind!=='quick'&&chance(.12),rs=-side(T);
 sp.plan={q:q,tip:tip,to:{x:rnd(-3.8,3.8),y:0,z:rs*(tip?rnd(1.3,2.6):rnd(4.2,8.3))},speed:spikeSpeed(a,q)*sp.sq,error:q==='bad'&&chance(.22)?(chance(.5)?'net':'out'):null,sup:false};
 if(sp.plan.error==='out'){sp.plan.to.z=rs*rnd(9.8,11.5)}}
function spikeSpeed(a,q){return {perfect:24,good:19,bad:14.5}[q]*(.72+st(a,'spike')*.055)}
function attackVel(from,pl){if(pl.tip)return aim(from,pl.to,3.6,true);if(pl.error==='net')return aim(from,{x:pl.to.x*.4,y:rnd(1.3,2),z:0},pl.speed,false);
 var v=aim(from,pl.to,pl.speed,false),y=netY(from,v);if(y!==null&&y<NET_H+BR+.1){var T=d3(from,pl.to)/pl.speed,n=0;while(n++<40&&y!==null&&y<NET_H+BR+.1){T*=1.05;v=trajTo(from,pl.to,T);y=netY(from,v)}if(y!==null&&y<NET_H+BR+.1)v=aim(from,pl.to,pl.speed*.8,true)}return v}

function doSpike(p,q){var T=p.team,od=-side(T),a=p.actor,human=isHuman(T);
 if(q==='miss'){if(p.block)p.block.done=true;return}
 var plan=p.plan;
 if(!plan){var sa=spikeAim(p),tip=sa.tip,sup=!tip&&(human?M.hype>=100:!!(a.b.rival&&chance(.1))),sc=p.ringR!=null?p.ringR*.7:({perfect:.25,good:.6,bad:1.2}[q]||.8);
  plan={q:q,tip:tip,sup:sup,speed:sup?31:spikeSpeed(a,q)*p.sq,error:!sup&&q==='bad'&&chance(.28)?(chance(.5)?'net':'out'):null,
   to:{x:cl(sa.x+(swipeMode()&&(p.aim||p.aimDef)?rnd(-sc,sc):rnd(-.4,.4)),-4.1,4.1),y:0,z:od*(tip?cl(sa.depth+rnd(-.3,.3),1.2,2.6):cl(sa.depth+(swipeMode()&&(p.aim||p.aimDef)?rnd(-sc,sc):rnd(-.8,.8)),3.2,8.6))}};
  if(!plan.error&&faultRoll(p))plan.error=chance(.6)?'net':'out';
  if(plan.error==='out'){plan.to.z=od*rnd(9.8,12);if(chance(.4))plan.to.x=(plan.to.x<0?-1:1)*rnd(4.9,6)}
 if(sup){if(human)M.hype=0;try{superContact(a)}catch(e){}}else{try{auraSet(a,false)}catch(e){}}}
 if(p.k!=null&&p.k>1.02&&Math.abs(B.p.z)<.7&&chance(.35)){whistleCall('NET TOUCH!');B.live=false;point(1-T,'NET TOUCH');return}
 B.netHit=false;B.v=attackVel(B.p,plan);B.float=null;B.last=T;B.lastType=plan.tip?'tip':'spike';B.threat={kind:plan.tip?'tip':'spike',q:plan.q,sup:plan.sup,tip:plan.tip};B.touches=3;
 if(plan.tip){SFX.set();stamp('TIP!',headW(a),{size:24})}
 else{SFX.spike(plan.sup,plan.q==='perfect');M.fx={t0:M.now,team:T,sup:plan.sup,at:{x:B.p.x,y:B.p.y,z:B.p.z}};vib(plan.sup?[40,30,60]:human?35:0)}
 var tn=Math.abs(B.v.z)>.1?Math.max(.02,(Math.abs(B.p.z)-.15)/Math.abs(B.v.z)):.07;
 M.blockEval={t:M.now+Math.min(.16,tn),sp:p,plan:plan}}

function evalBlock(){var e=M.blockEval;M.blockEval=null;var bp=e.sp.block,A=e.sp.team;
 var after=function(){onCourt(1-A).forEach(function(p){p.blocking=false});planReceive(1-A)};
 if(!bp||bp.done&&bp.q===undefined){if(bp)bp.done=true;after();return}
 var Rt=bp.team,res='none',human=isHuman(Rt);bp.done=true;
 if(e.plan.tip||e.plan.error==='net'||Math.abs(B.p.z)>1.8)res='none';
 else if(human){if(bp.pressT!==null){var q=bp.q;qStamp(q,bp.actor);gainHype(q,Rt);var bs=st(bp.actor,'block');res=q==='perfect'?(chance(.35+bs*.05)?'stuff':'touch'):q==='good'?(chance(.45+bs*.03)?'touch':'none'):'none';if(bp.k!=null&&bp.k<.15&&SET.diff===2&&chance(.3))res='over'}}
 else{var d=DF(Rt),m=e.plan.sup?0:e.plan.q==='perfect'?.5:1,r=Math.random(),bk=(st(bp.actor,'block')-5)*.03;res=r<(d.block[0]+bk)*m?'stuff':r<(d.block[0]+d.block[1]+bk)*m?'touch':'none'}
 if(res==='over'){whistleCall('REACHING OVER!');B.live=false;point(A,'REACHING OVER');return}
 if(res==='none'){after();return}
 if(bp.hand)setBall(bp.hand.x,Math.max(bp.hand.y,2.3),bp.hand.z);/* the ball meets the blocker's hands */
 cancelTeam(Rt);onCourt(Rt).forEach(function(p){p.blocking=false});
 if(res==='stuff'){B.v=trajTo(B.p,{x:B.p.x+rnd(-1.5,1.5),y:0,z:side(A)*rnd(1,3.5)},.5);B.last=Rt;B.lastType='block';B.threat=null;M.fx=null;
  stamp('BLOCK!!',{x:B.p.x,y:3.6,z:B.p.z},{size:40,fill:'#fff',dur:1.1,rot:-.1});SFX.spike();vib(human?50:0);impact('block',1,bp.actor);planReceive(A)}
 else{B.v=trajTo(B.p,{x:cl(B.p.x+rnd(-2,2),-4,4),y:0,z:side(Rt)*rnd(2.5,5.5)},rnd(.62,.85));B.last=Rt;B.lastType='touch';B.threat={kind:'free',q:'good'};
  stamp('TOUCH!',{x:B.p.x,y:3.4,z:B.p.z},{size:24});SFX.set();impact('block',.6,bp.actor);planReceive(Rt)}}

/* ---------- serve / point / sets ---------- */
function serveSpot(T,sv){var clip=serveClip(sv),back={jumpserve:5.2,jumpfloat:2.0,topspin:.7,serve:.8,underhand:.5,skyball:.6}[clip]||.8;return {x:-2.2*lx(T)+(clip==='skyball'?-.6*lx(T):0),z:side(T)*(9+back),clip:clip}}
function startServe(){hideScorePop();try{superReset()}catch(e){}trailReset();var _r=$('#rpl');if(_r){_r.hidden=true;TR.rep=null}M.scorer=null;var T=M.serving;lineup(0);lineup(1);var sv=ONC[T][1];M.server=sv;M.state='serve';M.pend=[];M.rally=0;M.fx=null;M.blockEval=null;M.poss=T;
 PL.forEach(function(p){p.blocking=false;p.glance=null});
 B.fetch=B.p&&B.p.y>0&&(B.dead||B.live)?{t0:M.now,d:Math.max(.9,Math.min(2.4,Math.hypot(B.p.x-sv.box.position.x,B.p.z-sv.box.position.z)/7)),x:B.p.x,y:B.p.y,z:B.p.z,sw:1}:null;B.sc=1;B.sp=0;B.hv={x:0,y:0,z:0};B.roll=false;B.live=false;B.dead=false;B.held=sv;B.heldClip=null;B.netHit=false;B.last=T;B.lastType='serve';B.threat=null;B.float=null;B.touches=0;
 M.svPick=null;M.serveReadyT=null;M.serveWait=0;M.serveQ=0;M.serveK=null;M.svHold=0;M.serveWaitT=0;if(!M.serveAim)M.serveAim={x:0,z:6.5};M.serveSpot=serveSpot(T,sv);SFX.whistle();drawBoard(M.score[0],M.score[1])}
function serveUpdate(){var sv=M.server,s=M.serveSpot;if(M.state!=='serve'||M.pend.length)return;
 var d=Math.hypot(sv.box.position.x-s.x,sv.box.position.z-s.z),others=PL.every(function(p){return !p.on||p===sv||!p.tgt||Math.hypot(p.box.position.x-p.tgt.x,p.box.position.z-p.tgt.z)<.6});
 if(d<.25&&(others||M.now-M.pointT>5.5)){if(M.serveReadyT==null)M.serveReadyT=M.now+(isHuman(sv.team)?.5:.7)}
 if(M.serveReadyT!=null&&M.now>=M.serveReadyT&&isHuman(sv.team)&&!M.serveQ){if(!M.serveWait){M.serveWait=1;M.serveWaitT=M.now}if(M.now-M.serveWaitT<8)return;stamp('8 SECONDS!',headW(sv),{size:24,fill:'#d62828'});SFX.err()}
 if(M.serveReadyT!=null&&M.now>=M.serveReadyT){M.serveWait=0;var clip=s.clip,tc=CONTACT[clip][0],C=M.now+tc;
  sv.act={id:clip,t0:M.now,tc:tc,B:sv.bake(clip),anchor:{x:sv.box.position.x,z:sv.box.position.z,yaw:fwdYaw(sv.team)},C:C};B.heldClip=sv.act;
  var sp0=addPend({team:sv.team,actor:sv,type:'serve',S:Math.max(M.now,C-1.1),C:C,clip:clip,w:windowOf({actor:sv},'serve')});
  /* swipe mode: the accuracy was locked in when the finger left the AIM button, so the serve fires by itself at contact */
  if(swipeMode()&&M.serveK!=null&&isHuman(sv.team)){sp0.pressT=M.now;sp0.k=M.serveK;sp0.q=sp0.k<sp0.w.good?'bad':sp0.k<sp0.w.perf?'good':'perfect';sp0.ringR=ringR(sp0.k);sp0.ticked=1;M.serveK=null}}}
function land(){var side0=B.p.z<0?0:1,w,why,inB=inCourt(B.p);
 if(B.netHit){w=1-B.last;why='NET!'}
 else if(inB){w=1-side0;if(B.last===w)why={serve:'ACE!',spike:'KILL!',tip:'TIP KILL!',dump:'DUMP KILL!',block:'BLOCK!',touch:'KILL!'}[B.lastType]||'POINT!';else why=B.lastType==='touch'?'KILL!':'DROPPED!'}
 else{w=1-B.last;why='OUT!'}
 stamp(inB?'DOON!':'OUT!',{x:B.p.x,y:.6,z:B.p.z},{size:inB?34:30,dur:1,fill:inB?'#fff':'#d62828'});SFX.thud();if(inB&&B.lastType==='spike'&&B.threat&&B.threat.sup){try{superLanded(B.p)}catch(e){}}
 point(w,why)}
function point(w,why){try{if(isHuman(1-w)&&M.hype<100)M.hype=Math.max(0,M.hype-12)}catch(e){}B.live=false;B.dead=true;M.pend=[];M.blockEval=null;M.state='point';M.score[w]++;M.ptsTot[w]++;M.rallies++;M.pointT=M.now;M.nextT=M.now+3.4;
 PL.forEach(function(p){p.blocking=false;if(p.act&&!p.act.free&&M.now<p.act.t0)p.act=null});
 var S=M.stats;if(M.mode==='play'){if(w===0){if(/KILL/.test(why))S.kills++;if(why==='ACE!')S.aces++;if(why==='BLOCK!')S.blocks++}else if(B.last===0)S.errors++;S.best=Math.max(S.best,M.rally)}
 var sc0=null;M.scorer=null;if(M.mode==='play'&&B.lastP&&B.lastP.team===w&&/KILL|ACE|BLOCK|DUMP|TIP|PALO/.test(why)){sc0=B.lastP;var pk0=sc0.b.id||sc0.b.name,o0=M.pst[pk0]||(M.pst[pk0]={pts:0,kills:0,aces:0,blocks:0});o0.pts++;if(/ACE/.test(why))o0.aces++;else if(/BLOCK/.test(why))o0.blocks++;else o0.kills++;M.scorer=sc0;setTimeout(function(){if(M.scorer===sc0&&M.state==='point')showScorePop(sc0,why)},1000)}
 M.lastErr=B.lastP&&B.lastP.team!==w?B.lastP:null;try{if(M.mode==='play'){[0,1].forEach(function(T){onCourt(T).forEach(function(q){var was=staGet(q),k=q.b.id||q.b.name;M.sta[k]=Math.max(0,was-M.rally*.32*(1.4-st0(q,'stamina')*.07));if(was>=50&&M.sta[k]<50&&T===0)setTimeout(function(){stamp('TIRED',{x:q.box.position.x,y:2.6,z:q.box.position.z},{size:20,fill:'#e0a020',dur:1})},300)})});if(M.streak[w]===3||M.streak[w]===4)setTimeout(function(){if(M.state==='point')say(w===0?'MOMENTUM! The team is on fire.':'They are heating up. Break the run.')},1500)}}catch(e){}M.msg={w:w,why:why,t0:M.now};M.streak[w]++;M.streak[1-w]=0;
 if(w===0||M.mode!=='play'){SFX.cheer()}else{SFX.groan();vib(80)}
 if(w!==M.serving){rotate(w);M.serving=w}
 drawBoard(M.score[0],M.score[1]);assignPost(w,why);/* kill cam: the scorer turns to the camera side and celebrates on the spot */if(M.scorer&&M.mode==='play'){var sp1=M.scorer.box.position,fp=new THREE.Vector3(sp1.x*.7,0,sp1.z-3.5);M.scorer.post={clip:M.scorer.team===0?pick(['celebrate','roar','pump']):pick(['roar','flex','pump']),x:sp1.x,z:sp1.z,faceP:fp,look:fp.clone().setY(1.5),wander:0,lookOn:true,ph:0}}try{extrasPoint(w,why);coachPoint(w)}catch(e){}
 /* CPU timeout when the run gets away from them */
 if(M.mode==='play'&&w===0&&M.streak[0]>=4&&M.tos[1]>0&&M.score[0]+M.score[1]>4){M.tos[1]--;M.timeoutT=1;stamp('TIMEOUT · '+TN[1],{x:0,y:3,z:3},{size:26,dur:1.6})}}
function afterPoint(){var s=M.score,f=FORMATS[M.fmt];
 if(!M.swDone&&Math.max(s[0],s[1])===f.sw){M.swDone=true;stamp('SWITCH SIDES',{x:0,y:3,z:0},{size:30,dur:1.4,fill:'#fff'})}
 for(var t=0;t<2;t++)if((s[t]>=f.to&&s[t]-s[1-t]>=2)||s[t]>=f.cap){if(M.mode==='play')return endSet(t);M.score=[0,0];break}
 startServe()}
function endSet(w){M.sets[w]++;M.setLog.push([M.score[0],M.score[1]]);var need=Math.ceil(MODES[M.modeKey].sets.length/2);if(M.sets[w]>=need)return gameOver(w);
 Object.keys(M.sta).forEach(function(k){M.sta[k]=Math.min(100,M.sta[k]+22)});M.setNo++;M.fmt=MODES[M.modeKey].sets[M.setNo];M.score=[0,0];M.swDone=false;M.tos=[FORMATS[M.fmt].tos+(M.lg&&M.lg.tos||0),FORMATS[M.fmt].tos];M.serving=M.setNo%2;
 M.banner={t0:M.now,txt:'SET '+M.setNo+' · '+TN[w],sub:'Sets '+M.sets[0]+' – '+M.sets[1]+' · next: '+FORMATS[M.fmt].name};startServe()}
function resetMatch(mode,modeKey){try{superReset()}catch(e){}try{venueSet(mode==='play'&&M.lg&&LG&&LG.S?LG.S.tier:0)}catch(e){}M.mode=mode;M.modeKey=modeKey||'quick';M.setNo=0;M.fmt=MODES[M.modeKey].sets[0];M.score=[0,0];M.ptsTot=[0,0];M.pst={};M.sta={};M.scorer=null;M.setLog=[];M.sets=[0,0];M.serving=0;M.hype=0;M.stamps=[];M.msg=null;M.paused=false;M.rallies=0;M.swDone=false;M.banner=null;M.streak=[0,0];
 M.tos=[FORMATS[M.fmt].tos+(M.lg&&M.lg.tos||0),FORMATS[M.fmt].tos];M.stats={perfect:0,kills:0,blocks:0,aces:0,errors:0,best:0};M.pointT=M.now;
 initRot(0);initRot(1);lineup(0);lineup(1);PL.forEach(function(p){p.act=null;p.fade=null;p.ik=null;p.post=null;var f=formation(p);p.box.position.set(f.x,0,f.z);p.box.rotation.y=fwdYaw(p.team);p.vel.set(0,0,0)});startServe()}
function gameOver(w){M.mode='over';$('#pauseBtn').style.display='none';
 var t=$('#oTitle');t.textContent=w===0?'YOU WIN!':'YOU LOSE';t.className='big '+(w===0?'win':'lose');
 $('#oScore').textContent=(MODES[M.modeKey].sets.length>1?'SETS '+M.sets[0]+' – '+M.sets[1]+' · ':'')+TN[0]+' '+M.score[0]+' – '+M.score[1]+' '+TN[1];
 var S=M.stats;$('#oStats').innerHTML=[['PERFECTS',S.perfect],['KILLS',S.kills],['BLOCKS',S.blocks],['ACES',S.aces],['ERRORS',S.errors],['BEST RALLY',S.best]].map(function(r){return '<div class="stat"><b>'+r[1]+'</b><span>'+r[0]+'</span></div>'}).join('');
 if(M.lg)lgOver(w);else lgOverReset();show('sOver');if(w===0)SFX.cheer();setTimeout(function(){if(M.mode==='over')resetMatch('demo')},300)}

/* ---------- dead-ball scenes (nobody stands still after a point) ---------- */
M.lastSc=[null,null];function pickSc(T,a){var o=a.filter(function(x){return x!==M.lastSc[T]}),r=pick(o);M.lastSc[T]=r;return r}
function assignPost(w){[0,1].forEach(function(T){var team=onCourt(T),win=T===w,sc=M.timeoutT&&T===1?'huddle':pickSc(T,win?['huddleW','scatter','party','roarAll','shake']:['huddle','scold','shake','sulkAll','shrugAll']),cz=side(T)*4.6,ctr=new THREE.Vector3(0,0,cz);
 team.forEach(function(c,i){var p=c.box.position,ph=i*1.7;c.post={clip:'handsHips',x:p.x,z:p.z,faceP:ctr.clone(),look:ctr.clone().setY(1.5),wander:0,ph:ph,lookOn:true};
  if(sc==='huddle'||sc==='huddleW'){var a=i/team.length*Math.PI*2;c.post.x=Math.cos(a)*.95;c.post.z=cz+Math.sin(a)*.95;c.post.clip=sc==='huddle'?'cel_stack':pick(['cel_stack','huddleJump']);c.post.look=ctr.clone().setY(sc==='huddle'?.2:1.6)}
  else if(sc==='scatter'){c.post.x=p.x+(0-p.x)*.25;c.post.z=p.z+(cz-p.z)*.25;c.post.clip=pick(['celebrate','pump','flex','clap','point','roar','dance','bounce','wave','salute']);c.post.faceP=new THREE.Vector3(c.post.x*.3,0,0);c.post.lookOn=false;c.post.wander=.35}
  else if(sc==='party'||sc==='roarAll'){var a3=i/team.length*Math.PI*2;c.post.x=Math.cos(a3)*1.3;c.post.z=cz+Math.sin(a3)*1.3;c.post.clip=sc==='party'?pick(['dance','bounce','dance','pump']):pick(['roar','celebrate','roar','flex']);c.post.look=ctr.clone().setY(1.6);c.post.wander=.1}
  else if(sc==='sulkAll'||sc==='shrugAll'){c.post.x=p.x+(0-p.x)*.15;c.post.z=p.z;c.post.clip=sc==='sulkAll'?pick(['sulk','headHold','sulk','handsHips']):pick(['shrug','handsHips','headHold']);c.post.lookOn=false;c.post.wander=.2}
  else if(sc==='shake'){var a2=i/team.length*Math.PI*2+.4;c.post.x=Math.cos(a2)*1.9;c.post.z=cz+Math.sin(a2)*1.6;c.post.clip=pick(['clap','handsHips','wave','salute','bounce','shrug']);c.post.wander=.55}});
 if(sc==='scatter'&&team.length>1){var pc=pick(['highfive','cel_chest','cel_hug','highfive']),g2={highfive:.45,cel_chest:.4,cel_hug:.42}[pc],a=team[0],b=team[1],mx=(a.box.position.x+b.box.position.x)/2,mz=(a.box.position.z+b.box.position.z)/2;[a,b].forEach(function(c,k){c.post.x=mx+(k?g2:-g2);c.post.z=mz;c.post.clip=pc;c.post.faceP=new THREE.Vector3(mx+(k?-5:5),0,mz);c.post.wander=0;c.post.lookOn=pc!=='cel_hug';c.post.look=new THREE.Vector3(mx+(k?-g2:g2),1.55,mz)})}
 if(sc==='party'||sc==='roarAll'||sc==='shake'||(sc==='scatter'&&team.length>2)){team.forEach(function(c,i){if(sc==='scatter'&&i<2)return;var nx=team[(i+1)%team.length];c.post.look=new THREE.Vector3(nx.post.x,1.55,nx.post.z);c.post.lookOn=true})}
 if(sc==='scold'){var vic=team.filter(function(c){return c===M.lastErr})[0]||pick(team.filter(function(c){return c.pos!=='S'})),boss=setterOf(T).on&&setterOf(T)!==vic?setterOf(T):team.filter(function(c){return c!==vic})[0];
  var vp=new THREE.Vector3(cl(vic.box.position.x,-3.5,3.5),0,T?cl(vic.box.position.z,2,8):cl(vic.box.position.z,-8,-2)),dir=ctr.clone().sub(vp).setY(0);if(dir.lengthSq()<.01)dir.set(0,0,-side(T));dir.normalize();var bpp=vp.clone().addScaledVector(dir,1.15);
  vic.post={clip:'scolded',x:vp.x,z:vp.z,faceP:bpp.clone(),look:bpp.clone().setY(1.2),wander:0,lookOn:false,ph:0};boss.post={clip:'scold',x:bpp.x,z:bpp.z,faceP:vp.clone(),look:vp.clone().setY(1.6),wander:0,lookOn:true,ph:0};
  team.forEach(function(c){if(c!==vic&&c!==boss){c.post.look=vp.clone().setY(1.4);c.post.faceP=vp.clone();c.post.wander=.45}})}});M.timeoutT=0}

/* ---------- positions ---------- */
var ZX={1:-1,2:-1,3:0,4:1,5:1,6:0};/* zone -> left(+1)/middle/right(-1) */
function formation(p){var T=p.team,d=side(T),L=lx(T);
 if(!p.on){var bi=TEAM[T].filter(function(q){return !q.on}).indexOf(p);return {x:-8.4,z:d*(4.2+bi*1.3),face:Math.PI/2,bench:1}}
 if(M.state==='serve'){
  if(p===M.server)return {x:M.serveSpot.x,z:M.serveSpot.z,face:fwdYaw(T)};
  if(T===M.serving){var fr=front(p);return {x:ZX[p.zone]*2.6*L,z:d*(fr?1.2:6.6),face:fwdYaw(T)}}
  /* receive: setter hides near the net, middle stays front, three passers spread across the court */
  if(p.pos==='S')return {x:-1.2*L,z:d*(front(p)?.9:1.6),face:fwdYaw(T)};
  if(front(p)&&p.pos!=='OH')return {x:ZX[p.zone]*2.5*L,z:d*1.6,face:fwdYaw(T)};
  var passers=onCourt(T).filter(function(q){return q.pos==='L'||q.pos==='OH'||(!front(q)&&q.pos==='OPP')}).sort(function(a,b){return (ZX[b.zone]-ZX[a.zone])||(a.zone-b.zone)}),i=passers.indexOf(p);
  var NP=passers.length,lanes=NP>=5?[3.4,1.7,0,-1.7,-3.4]:NP===4?[3.2,1.1,-1.1,-3.2]:NP===3?[2.8,0,-2.8]:NP===2?[1.9,-1.9]:[0];/* the passers always fan out across the whole width, never bunch in the middle */
  if(i>=0)return {x:lanes[Math.min(i,lanes.length-1)]*L,z:d*(Math.abs(lanes[i])<1.2&&NP>=3?6.5:5.7),face:fwdYaw(T)};return {x:ZX[p.zone]*2.6*L,z:d*6.8,face:fwdYaw(T)}}
 /* rally */
 var fr=front(p),poss=M.poss===T&&B.live&&(B.p.z<0?0:1)===T;
 /* our ball just went over: hitters and setter get back to their lanes right away so they are in place when it comes back */
 var back=!poss&&B.live&&B.last===T&&B.lastType!=='dump'&&!(p.act&&!p.act.free)&&!p.blocking&&(fr||p.pos==='S');
 if(back){if(p.pos==='S')return {x:setSpot(T).x,z:setSpot(T).z};var R3=rl(p);return {x:(R3==='OH'?3.4:R3==='MB'?-.2:-3.4)*L,z:d*(R3==='MB'?2.6:3.4)}}
 if(poss){if(p.pos==='S'&&B.touches<2&&!(p.act&&!p.act.free)){var ss=setSpot(T);return {x:ss.x,z:ss.z}}
  if(fr){var R2=rl(p);if(R2==='MB'&&!(p.act&&!p.act.free))return {x:-.5*L,z:d*6.3};var lane=R2==='OH'?3.4:R2==='MB'?-.2:-3.4;return {x:lane*L,z:d*3.4}}
  var zq=ZX[p.zone];return {x:(zq===1?2.7:zq===0?0:-2.7)*L,z:d*(zq===0?6.6:5.4)}}/* back row covers by thirds, wherever the ball is */
 /* defence: front row at the net shading toward the ball, back row deep */
 var bx=B.live?cl(B.p.x,-4,4):0;
 if(fr){var R4=rl(p),lane2=R4==='OH'?2.7:R4==='MB'?0:-2.7;return {x:lane2*L+cl((bx-lane2*L)*.25,-1,1),z:d*.75}}
 var zb=ZX[p.zone],bl=zb===1?2.7:zb===0?0:-2.7;/* back-row defenders hold their own thirds of the court by zone (left back / deep middle / right back), so the three never bunch up */
 return {x:bl*L+cl((bx-bl*L)*.12,-.5,.5),z:d*(zb===0?7.6:6.7)}}

/* ---------- input ---------- */

/* ---------- swipe / drag controls ----------
   Touch the court and drag to where you want the ball to go; a ring pulses big -> small -> big and the moment you let go decides the quality.
   Set: drag onto a teammate's zone (through the middle zone and over the net = quick). Spike / serve: drag to the landing spot. */
function swipeMode(){return SET.ctl==='swipe'&&M.mode==='play'}
var SWR=new THREE.Raycaster(),SWP=new THREE.Plane(new THREE.Vector3(0,1,0),0),SWV=new THREE.Vector3();
function floorAt(nx,ny){SWR.setFromCamera({x:nx,y:ny},cam);return SWR.ray.intersectPlane(SWP,SWV)?{x:SWV.x,z:SWV.z}:null}
function ringR(k){return lerp(2.1,.45,k)*1.3}/* world radius of the accuracy ring: the area the ball can land in */
function svK(){var per=.88;return cl(1-.95*.5*(1+Math.cos(6.2832*Math.max(0,M.now-SET.cal*.001-(M.svT0||M.now))/per)),0,1)}
function pulsePer(p){return p.type==='set'?.72:p.type==='spike'?.8:.88}
function pulseF(p){return .5*(1+Math.cos(6.2832*Math.max(0,M.now-SET.cal*.001-p.S)/pulsePer(p)))}
function cE(){return SET.cb?'#444444':'#d62828'}function cG(){return SET.cb?'#1f6fd6':'#1f9d55'}
function swipeKQ(p){var f=pulseF(p),w=p.w||{good:.55,perf:.8,red:.28},k=cl(1-f*.95,0,1);return {k:k,q:k<w.good?'bad':k<w.perf?'good':'perfect'}}
function humanServing(){return M.mode==='play'&&M.state==='serve'&&M.server&&isHuman(M.server.team)}
/* our serve is run from the AIM / SERVE button on the right, not from the court */
function swipeStart(e){if(!swipeMode()||M.paused||humanServing())return;
 var ap=activePend();if(ap&&ap.type==='bump'){swipeCommit(null);return}/* receiving is a plain tap: timing is taken the moment the finger lands, no swipe needed */IN.sw={id:e.pointerId,path:[],end:null,len:0}}
function swipeMove(w){var sw=IN.sw;if(!sw||!w)return;var l=sw.path[sw.path.length-1];if(l)sw.len+=Math.hypot(w.x-l.x,w.z-l.z);if(sw.path.length<240)sw.path.push(w);sw.end=w;var tn=performance.now()/1000;IN.tr=IN.tr||[];IN.tr.push({x:w.x,z:w.z,t:tn});while(IN.tr.length&&tn-IN.tr[0].t>.35)IN.tr.shift();
 if(M.state==='serve'&&M.server&&isHuman(M.server.team)&&M.serveAim&&w.z>1){M.serveAim.x=cl(w.x,-4.2,4.2);M.serveAim.z=cl(w.z,1.6,8.6)}}
function swipeEnd(e){var sw=IN.sw;if(!sw||e&&e.pointerId!==sw.id)return;IN.sw=null;swipeCommit(sw)}
function swipeCommit(sw){if(!swipeMode()||M.paused||M.state==='point')return;var p=activePend();if(!p)return;
 var r=p.type==='set'?{k:.9,q:st(p.actor,'set')>=7.5?'perfect':'good'}:swipeKQ(p);p.k=r.k;p.q=r.q;if(p.type==='spike')p.ringR=ringR(r.k);/* sets are not timed */p.pressT=M.now;vib(12);p.ticked=1;
 if(sw&&sw.end){p.aim=sw.end;p.path=sw.path;p.drag=sw.len>.8}
 if(p.type==='block'&&M.now>p.C+GRACE)p.done=true;
 if(p.type==='serve'&&p.aim&&p.aim.z>1){M.serveAim.x=cl(p.aim.x,-4.2,4.2);M.serveAim.z=cl(p.aim.z,1.6,8.6)}
 if(p.type==='set')commitSet(p)}
/* which hitter does this drag mean? */
function swipePick(T,setter,sw){var o=attackOptions(T,setter),L=lx(T),d=side(T),end=sw&&sw.end;if(!end)return null;
 var opp=end.z*d<-.2,pass=(sw.path||[]).some(function(q){return Math.abs(q.x)<1.6&&q.z*d>.3&&q.z*d<5.5}),ex=end.x*L,bk=end.z*d>3.1,res={};
 var any=function(){for(var i=0;i<arguments.length;i++)if(arguments[i]&&!busy(arguments[i].p))return arguments[i];return arguments[0]};
 if(opp){if(sw.len<1.2&&o.dump)return {at:o.dump};if(pass&&o.quick)return {at:o.quick,aimDef:{x:end.x,z:end.z}};
  /* a set that is swiped on over the net to a side zone is a fast "shoot" set to that outside hitter: quick, flat, untimed */
  if(Math.abs(ex)>1.6){var oh=ex>1.6?any(o.left,o.right):any(o.right,o.left);if(oh&&oh.kind==='out')return {at:Object.assign({},oh,{kind:'quick',T:.72,z:.8}),aimDef:{x:end.x,z:end.z}};return {at:oh}}
  return {at:any(o.quick,o.left)}}
 if(bk)return {at:ex<-1.2?any(o.backR,o.right,o.left):any(o.pipe,o.backR,o.left)};
 return {at:ex>1.6?any(o.left,o.right):ex<-1.6?any(o.right,o.left):any(o.quick,o.left)}}
function commitSet(p){var T=p.team,a=p.actor,pk=swipePick(T,a,{end:p.aim,path:p.path,len:p.drag?2:0});
 if(!pk||!pk.at)return;p.aimPick=pk.at;p.aimDef=pk.aimDef||null;if(pk.at.kind==='dump'){p.at=pk.at;return}
 /* behind the setter: re-plan the setter's move as a back set while there is still time */
 var ac=a.act;if(ac&&ac.id!=='bset'&&ac.id!=='set_back'&&pk.at.x*lx(T)<-1.2&&M.now<ac.t0-.02&&(st(a,'set')>=5||/^set/.test(ac.id)&&Math.hypot(a.box.position.x-p.cp.x,a.box.position.z-p.cp.z)<=1.3)){var sp=p.cp,bc=st(a,'set')>=5?'bset':'set_back',by=bc==='bset'?fwdYaw(T):Math.atan2(lx(T),0),bm=bc==='bset'?setMir(T,sp.x):1;planAct(a,bc,p.C,{x:sp.x,y:handY(a,bc),z:sp.z},by,bm);p.cp={x:sp.x,y:handY(a,bc),z:sp.z}}
 if(p.sp&&p.sp.spk)p.sp.spk.done=true;var sp2=buildAttack(p,pk.at,p.q);
 /* a quick is not timed: the hitter is already in the air, so the spike goes off on its own, a solid hit to the swiped spot */
 if(pk.at.kind==='quick'&&isHuman(T)&&swipeMode()&&sp2&&sp2.spk){var k=sp2.spk;k.pressT=M.now;k.k=.72;k.q='good';k.ringR=ringR(.72);k.ticked=1;k.aimDef=p.aimDef||k.aimDef}}
/* where does this spike go? (depth is measured from the net on the far side) */
function spikeAim(p){var od=-side(p.team),a=p.aim&&p.drag&&p.aim.z*od>.2?p.aim:p.aimDef;
 if(a&&a.z*od>.2)return {x:a.x,depth:Math.abs(a.z),tip:Math.abs(a.z)<2.8};
 var s=stick();return {x:-s.x*3.8,depth:s.y<-.5&&Math.abs(s.x)<.6?1.9:6.5,tip:s.y<-.5&&Math.abs(s.x)<.6}}
var IN={keys:{},touch:null,tx:0,ty:0};
function stick(){if(IN.ov)return IN.ov;if(IN.touch)return {x:IN.tx,y:IN.ty};var k=IN.keys,x=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),y=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0),m=Math.hypot(x,y);return m>1?{x:x/m,y:y/m}:{x:x,y:y}}
function press(){ac();if(M.mode!=='play'||M.paused||M.state==='point')return;
 if(swipeMode()&&!(M.state==='serve'&&M.server&&isHuman(M.server.team)&&!M.pend.length)){swipeCommit(null);return}
 /* serving: the first tap starts the toss (or queues it while the server walks out); the next tap is the timing press */
 if(M.state==='serve'&&M.server&&isHuman(M.server.team)&&!M.pend.length){if(!M.serveQ){M.serveQ=1;vib(10);SFX.click()}return}
 var p=activePend();if(!p)return;
 p.pressT=M.now;var k=(M.now-SET.cal*.001-p.S)/(p.C-p.S),w=p.w||{good:.55,perf:.8,red:.28};p.k=k;p.q=k<w.good?'bad':k<w.perf?'good':'perfect';vib(12);
 if(p.type==='block'&&M.now>p.C+GRACE)p.done=true}

/* ---------- update (fixed step) ---------- */
/* the planned dig must beat the floor: if the ball reaches the floor a hair before the planned contact time, run the contact now instead of awarding an ace */
function dugEarly(){var hit=false;M.pend.forEach(function(p){if(hit||p.done||p.type!=='bump'||p.C-M.now>.3)return;if(isHuman(p.team)){if(p.pressT===null)return;resolve(p,p.q);hit=true}else{resolve(p,p.cpuOk?cpuQ(p.team,p.actor,'pass'):'miss');hit=!p.cpuOk?false:true}});return hit}
function update(dt){M.now+=dt;try{coachUpdate(dt)}catch(e){}if(M.mode==='drill'){drillUpdate(dt);return}
 if(M.state==='serve'){if(M.server&&isHuman(M.server.team)&&M.serveAim){var sk=stick();M.serveAim.x=cl(M.serveAim.x-sk.x*4.5*dt,-4.2,4.2);M.serveAim.z=cl(M.serveAim.z-sk.y*4.5*dt,1.6,8.6)}serveUpdate()}
 /* ball */
 if(B.held){var sv=B.held,ha=B.heldClip;
  if(ha){var tt=M.now-ha.t0,bp=ballAt(ha.B,tt);if(bp){var w=bp.clone().applyMatrix4(sv.box.matrixWorld);if(!ha.off)ha.off={x:B.p.x-w.x,y:B.p.y-w.y,z:B.p.z-w.z};var k0=cl(tt/.3,0,1),f0=1-k0*k0*(3-2*k0);B.p={x:w.x+ha.off.x*f0+B.hv.x,y:w.y+ha.off.y*f0+B.hv.y,z:w.z+ha.off.z*f0+B.hv.z}}}
  else{var hw=handWorld(sv,'L'),fe=B.fetch;
   if(fe&&fe.sw){var el=M.now-fe.t0;/* dead ball: it shrinks away where it lies, a fresh one pops into the server's hand (no flying across the court) */if(el<.26){B.p={x:fe.x,y:Math.min(fe.y,BR),z:fe.z};B.sc=1-el/.26}else{B.p={x:hw.x,y:hw.y,z:hw.z};B.sc=Math.min(1,(el-.26)/.2)}if(el>=.46){B.fetch=null;B.sc=1}}
   else if(fe){var kf=cl((M.now-fe.t0)/fe.d,0,1),ef=kf*kf*(3-2*kf);B.p={x:fe.x+(hw.x-fe.x)*ef,y:fe.y+(hw.y-fe.y)*ef+1.3*4*kf*(1-kf),z:fe.z+(hw.z-fe.z)*ef};if(kf>=1)B.fetch=null}
   else if(B.p.y<0)B.p={x:hw.x,y:hw.y,z:hw.z};
   else{var gq=1-Math.exp(-dt/.05);B.p={x:B.p.x+(hw.x-B.p.x)*gq,y:B.p.y+(hw.y-B.p.y)*gq,z:B.p.z+(hw.z-B.p.z)*gq}}}}
 else if(B.live||B.dead){var pz=B.p.z;
  if(B.roll){B.p.y=BR;B.v.y=0;var hs=Math.hypot(B.v.x,B.v.z),dc=Math.max(0,hs-1.4*dt);if(hs>1e-3){B.v.x*=dc/hs;B.v.z*=dc/hs}B.p.x+=B.v.x*dt;B.p.z+=B.v.z*dt;B.spin+=hs*dt*7.5}
  else{bStep(B.p,B.v,dt,B.sp);B.spin+=dt*Math.hypot(B.v.x,B.v.z)*(B.sp?3.4:2)}
  if(B.live&&M.mode==='play')trailTick(dt);
  if(B.float&&B.live){B.p.x+=Math.sin(M.now*9+B.float.ph)*B.float.a*dt*.6}
  if(B.live&&M.state==='rally'&&(pz<0)!==(B.p.z<0)){if(Math.abs(B.p.x)<5&&B.p.y<NET_H+BR*.5){B.netHit=true;B.p.z=pz<0?-BR:BR;B.v.z*=-.15;B.v.x*=.4;B.v.y=Math.min(B.v.y,0)*.3;M.pend.forEach(function(p){p.done=true});M.blockEval=null;SFX.net();B.sq=.7;B.sd={x:0,y:0,z:1};HIT.net=1;stamp('NET!',{x:B.p.x,y:2.8,z:0},{fill:'#d62828',size:30})}else{M.rally++;B.touches=0;M.poss=B.p.z<0?0:1}}
  if(!B.roll&&B.p.y<=BR&&B.v.y<0&&B.live&&M.state==='rally'&&dugEarly()){}
  else if(!B.roll&&B.p.y<=BR&&B.v.y<0){B.p.y=BR;if(B.live&&M.state==='rally'){land()}else{var vy=-B.v.y;B.v.y=vy*.58;B.v.x*=.8;B.v.z*=.8;B.sq=Math.min(.5,vy/14);B.sd={x:0,y:1,z:0};if(B.v.y<.9){B.v.y=0;B.roll=true}}}}
 /* pending touches */
 M.pend.forEach(function(p){if(p.done||p.type==='block')return;
  if(isHuman(p.team)){if(p.pressT!==null){if(M.now>=Math.max(p.pressT,p.C))resolve(p,p.q)}else if(M.now>p.C+GRACE){if(swipeMode()&&(p.type==='set'||p.type==='spike')){p.k=.25;p.q=p.type==='set'?'good':'bad';p.auto=1;resolve(p,p.q)}else resolve(p,p.type==='serve'?'weak':'miss')}}
  else if(M.now>=p.C){var q=p.type==='bump'?(p.cpuOk?cpuQ(p.team,p.actor,'pass'):'miss'):p.type==='spike'?p.plan.q:p.q0||cpuQ(p.team,p.actor,p.type==='set'?'set':'serve');resolve(p,q)}});
 if(M.blockEval&&M.now>=M.blockEval.t)evalBlock();
 M.pend=M.pend.filter(function(p){return !p.done||p.type==='block'&&M.now<p.C+.6});
 if(M.state==='point'&&M.now>=M.nextT)afterPoint();
 M.stamps=M.stamps.filter(function(s){return M.now-s.t0<s.dur})}

/* ===== src/extras.js ===== */
/* ---------- extras: signature cut-ins, commentary, ball-path replay ---------- */
var SIGS={OH:['THUNDER SPIKE','Lightning off the left'],OPP:['METEOR SMASH','Falling from the sky'],MB:['QUICK BLAST','Faster than the eye'],S:['PHANTOM DUMP','Nobody saw it'],L:['IRON ARM','Nothing gets through']};
function sigOf(p){return SIGS[p.pos||p.b.pos]||SIGS.OH}
function showCutIn(p,sub){var e=$('#cutIn');if(!e)return;var s=sigOf(p);
 e.className=p.team===0?'mine':'theirs';e.innerHTML='<div class="ciL"></div><div class="ciN">'+(p.b.num!=null?p.b.num:'')+'</div><div class="ciT"><small>'+String(p.b.name||'').toUpperCase().replace(/[<>&]/g,'')+'</small><b>'+(sub||s[0])+'</b><em>'+s[1]+'</em></div>';
 e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';clearTimeout(showCutIn.t);showCutIn.t=setTimeout(function(){e.hidden=true},1250)}
/* commentary: one short caption after a point, varied so it does not repeat */
var CMT={ACE:['ACE! Nobody touched that one.','What a serve!','Pinpoint serve, no chance.'],KILL:['Smashed down the line!','That one had a name on it.','Massive swing!','Cannot be stopped!'],BLOCK:['Stuffed at the net!','The wall holds!','Roofed! Sent right back.'],ERR:['Unforced error. Costly.','Into the net!','Just out. Painful.','Nerves showing there.'],LONG:['What a rally! Both sides diving!','Incredible defence, all the way through!'],SP:['SET POINT! The crowd is on its feet.'],MP:['MATCH POINT!'],RUN:['That is a run now. Momentum swinging.']};
function say(txt){var e=$('#cmt');if(!e||!txt)return;e.textContent=txt;e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';clearTimeout(say.t);say.t=setTimeout(function(){e.hidden=true},2600)}
function cmtPick(k){var a=CMT[k];return a&&pick(a)}
/* ball trail recorder (top-down replay of the winning rally) */
var TR={a:[],t:0,rep:null};
function trailReset(){TR.a=[];TR.t=0}
function trailTick(dt){TR.t+=dt;if(TR.t>=.05){TR.t=0;TR.a.push([B.p.x,B.p.y,B.p.z,B.last==null?0:B.last]);if(TR.a.length>160)TR.a.shift()}}
function replayShow(w,why){var c=$('#rpl'),o;if(!c||TR.a.length<6)return;var tr=TR.a.slice(-60);o=c.getContext('2d');c.hidden=false;var W=c.width,H=c.height,t0=performance.now(),dur=2300;TR.rep=t0;
 function xy(p){return [W/2+p[0]*(W*.42/4.5),H/2+p[2]*(H*.44/9)]}
 function draw(){if(TR.rep!==t0)return;var k=Math.min(1,(performance.now()-t0)/(dur*.8)),n=Math.max(2,Math.round(k*tr.length));
  o.clearRect(0,0,W,H);o.fillStyle='#f4f1ea';o.fillRect(0,0,W,H);o.strokeStyle='#111';o.lineWidth=3;o.strokeRect(W*.08,H*.06,W*.84,H*.88);o.beginPath();o.moveTo(W*.04,H/2);o.lineTo(W*.96,H/2);o.lineWidth=4;o.stroke();
  o.lineWidth=1.5;o.beginPath();o.moveTo(W*.08,H*.28);o.lineTo(W*.92,H*.28);o.moveTo(W*.08,H*.72);o.lineTo(W*.92,H*.72);o.stroke();
  for(var i=1;i<n;i++){var a=xy(tr[i-1]),b=xy(tr[i]);o.strokeStyle=tr[i][3]===0?'#d62828':'#111';o.lineWidth=2+4*(i/n);o.beginPath();o.moveTo(a[0],a[1]);o.lineTo(b[0],b[1]);o.stroke()}
  var h=xy(tr[n-1]);o.fillStyle='#fff';o.strokeStyle='#111';o.lineWidth=3;o.beginPath();o.arc(h[0],h[1],7+Math.max(0,tr[n-1][1])*.8,0,7);o.fill();o.stroke();
  o.fillStyle='#d62828';o.font='20px Bangers,Impact';o.fillText('REPLAY',8,22);
  if(performance.now()-t0<dur)requestAnimationFrame(draw);else setTimeout(function(){if(TR.rep===t0)c.hidden=true},400)}
 draw()}
function extrasPoint(w,why){
 if(M.mode!=='play')return;var sp=M.score,f=FORMATS[M.fmt],k=null;
 if(/ACE/.test(why))k='ACE';else if(/KILL|DUMP|TIP|PALO/.test(why))k='KILL';else if(/BLOCK/.test(why))k='BLOCK';else if(/NET|OUT|FAULT|DOUBLE|LIFT|TOUCH|OVER|FOOT/.test(why))k='ERR';
 if(M.rally>=9)k='LONG';else if(M.streak[w]>=4)k='RUN';
 var setPt=Math.max(sp[0],sp[1])>=f.to-1&&sp[w]>sp[1-w]-1&&Math.abs(sp[0]-sp[1])>=1;
 var line=cmtPick(k);if(setPt&&chance(.5)){var need=Math.ceil(MODES[M.modeKey].sets.length/2);line=(M.sets[w]+1>=need&&sp[w]>=f.to-1)?CMT.MP[0]:CMT.SP[0]}
 setTimeout(function(){if(M.state==='point')say(line)},500);
 if(k==='ACE'||k==='KILL'||k==='BLOCK'||k==='LONG')setTimeout(function(){if(M.state==='point')replayShow(w,why)},1700)}

/* ===== src/superfx.js ===== */
/* ======================================================================
   SUPER SPIKE: red ink aura while HYPE is full, slow-motion jump, a flashing
   black-and-white impact frame at contact, a red streak behind the ball and a
   cracked floor where it lands. Everything is built once and pre-compiled so the
   first super never hitches, and every slow-down ends on a real-time clock so the
   game can never stay frozen.
   ====================================================================== */
var TSC=1;/* global game-time scale, read by the main loop */
var SX={imp:null,impEnd:0,flash:-1,after:0,hitter:null,streak:[],streakOn:false,crackT:null,dustT:null,cutT:null,warm:false,slowSince:null};
var SX_IMP=450,SX_FLASH=55;/* impact frame length and flash period (real ms) */

/* --- aura: a thick gold outline (reads on any kit colour) that shares the player's skinned outline geometry --- */
var AURA=new THREE.MeshBasicMaterial({color:0xffcf2a,side:THREE.BackSide,skinning:true,transparent:true,opacity:.85,depthWrite:false});
AURA.onBeforeCompile=function(s){s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normal * 0.05;')};
function auraOf(C){if(C.aura!==undefined)return C.aura;C.aura=null;
 if(C.skin&&C.skin.outline){var o=C.skin.outline,m=new THREE.SkinnedMesh(o.geometry,AURA);m.frustumCulled=false;m.renderOrder=-1;m.visible=false;C.root.add(m);m.bind(o.skeleton,o.bindMatrix);C.aura=m}
 return C.aura}
function auraSet(p,on){if(!p||!p.C)return;var a=auraOf(p.C);if(a)a.visible=!!on}
function auraAllOff(){PL.forEach(function(p){if(p.C&&p.C.aura)p.C.aura.visible=false})}

/* --- cracked floor + dust ring (made once) --- */
var CRACK=(function(){var c=document.createElement('canvas');c.width=c.height=512;var g=c.getContext('2d');g.strokeStyle='#111';g.lineCap='round';
 function crack(x,y,a,len,w,d){var n=6;g.lineWidth=w;g.beginPath();g.moveTo(x,y);for(var i=0;i<n;i++){a+=Math.sin(i*7.3+d*3.1)*.5;x+=Math.cos(a)*len/n;y+=Math.sin(a)*len/n;g.lineTo(x,y)}g.stroke();if(d<2)for(var k=0;k<2;k++)crack(x,y,a+(k?.7:-.7),len*.5,w*.6,d+1)}
 for(var i=0;i<9;i++){var a=i/9*6.283+Math.sin(i*4.1)*.3;crack(256+Math.cos(a)*18,256+Math.sin(a)*18,a,150+((i*53)%70),7,0)}
 g.fillStyle='#111';g.beginPath();g.arc(256,256,26,0,6.283);g.fill();
 var m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:0}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);return m})();
var DUST=(function(){var m=new THREE.Mesh(new THREE.RingGeometry(.7,1,40),new THREE.MeshBasicMaterial({color:0x9a958c,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);return m})();

/* compile every super material once (at match start) so the first super does not stall on shader compiles */
function superWarm(){try{/* upload every texture now (numbers, names, faces, jersey designs) so they do not stall the first frames they appear in */scene.traverse(function(m){var mt=m.material;if(mt&&mt.map&&!mt.map.__up){mt.map.__up=1;try{R.initTexture(mt.map)}catch(e){}}});PL.forEach(function(p){if(p.team===0){var a=auraOf(p.C);if(a)a.visible=true}});CRACK.visible=DUST.visible=true;R.compile(scene,cam)}catch(e){}
 auraAllOff();CRACK.visible=DUST.visible=false}

/* --- hooks from the rally code --- */
function superAttackPlanned(sp){/* human super swing planned: light the hitter up */if(sp&&sp.clip==='super')auraSet(sp.hit,true)}
function superContact(a){/* called when a SUPER spike leaves the hand (either team) */
 SX.imp=performance.now();SX.impEnd=SX.imp+SX_IMP;SX.after=M.now;SX.hitter=a;SX.streak=[];SX.streakOn=true;vib([40,30,60]);
 clearTimeout(SX.cutT);SX.cutT=setTimeout(function(){try{showCutIn(a)}catch(e){}},SX_IMP+20);
 try{SFX.superHit()}catch(e){}}
function superLanded(p){/* a super hit the floor: crack + dust where it landed */
 CRACK.position.set(p.x,.008,p.z);CRACK.material.opacity=0;CRACK.visible=true;DUST.position.set(p.x,.012,p.z);DUST.visible=true;SX.crackT=M.now;SX.dustT=M.now;S_shake=2.4}
function superReset(){SX.imp=null;SX.flash=-1;SX.streak=[];SX.streakOn=false;SX.hitter=null;CRACK.visible=false;DUST.visible=false;SX.crackT=SX.dustT=null;auraAllOff();glc.style.filter='';TSC=1;SX.slowSince=null}
var S_shake=0;

/* --- time scale: called once per animation frame with the real clock --- */
function superScale(now){
 if(M.mode!=='play'||UI.screen!=='game'||M.paused){if(SX.imp!=null||glc.style.filter)superReset();return 1}
 var s=1;
 /* 1) impact frame: near-freeze, flashing negative/ink frames */
 if(SX.imp!=null){if(now<SX.impEnd){s=.025;var f=Math.floor((now-SX.imp)/SX_FLASH)%2;if(RM_SUPER||!SET.fx)f=1;/* no flashing with reduced motion or Effects off: one steady ink frame */if(f!==SX.flash){SX.flash=f;glc.style.filter=f===0?'grayscale(1) contrast(9) invert(1)':'grayscale(1) contrast(9) brightness(1.15)'}}
  else{SX.imp=null;SX.flash=-1;glc.style.filter='';SX.after=M.now}}
 /* 2) slow motion for the ball's flight right after the frame */
 else if(SX.after&&M.now-SX.after<.3&&SX.streakOn)s=.35;
 /* 3) slow motion through our SUPER jump: from the last step to contact */
 else{var sp=null;M.pend.forEach(function(p){if(!p.done&&p.type==='spike'&&isHuman(p.team)&&p.clip==='super')sp=p});
  if(sp&&sp.actor.act&&sp.actor.act.id==='super'){var t=M.now-sp.actor.act.t0;if(t>.7&&M.now<sp.C)s=t<.84?lerp(1,.3,(t-.7)/.14):.3}}
 if(RM_SUPER)s=Math.max(s,.6);
 /* safety: never stay slowed for more than 6 s of real time */
 if(s<1){if(SX.slowSince==null)SX.slowSince=now;else if(now-SX.slowSince>6000){superReset();s=1}}else SX.slowSince=null;
 return s}
var RM_SUPER=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* --- per-frame visuals (render side) --- */
function superFrame(dt){
 if(SX.streakOn){if(B.live&&!B.held&&B.lastType==='spike'&&B.threat&&B.threat.sup){var q=SX.streak[SX.streak.length-1];if(!q||Math.hypot(q.x-B.p.x,q.y-B.p.y,q.z-B.p.z)>.05)SX.streak.push({x:B.p.x,y:B.p.y,z:B.p.z});if(SX.streak.length>40)SX.streak.shift()}else{SX.streakOn=false;SX.streak=[]}}/* red streak vanishes as soon as the spike is over */
 if(SX.crackT!=null){var e=M.now-SX.crackT;CRACK.material.opacity=cl(e/.06,0,1)*(M.state==='point'?1:Math.max(0,1-(e-3)/.5))}
 if(SX.dustT!=null){var e2=M.now-SX.dustT;if(e2<.7){DUST.material.opacity=.55*(1-e2/.7);var sc=1+e2*5;DUST.scale.set(sc,sc,sc)}else{DUST.visible=false;SX.dustT=null}}
 if(SX.hitter&&!SX.streakOn&&SX.imp==null)auraSet(SX.hitter,false);
 AURA.opacity=.55+.35*Math.sin(performance.now()/90);/* rainbow aura: hue sweeps gold > red > magenta > blue > cyan > green */AURA.color.setHSL((.12-(performance.now()/1400)%1+1)%1,1,.55)}

/* --- HUD layer: burst lines during the impact frame, red streak, SUPER PALO!! --- */
function superHUD(W,H,u){
 if(SX.imp!=null&&SX.flash>=0){var c=scr(B.p),cx=c[0],cy=c[1],D=Math.hypot(W,H),neg=SX.flash===0;o.save();o.fillStyle=neg?'#fff':'#111';
  for(var i=0;i<44;i++){var an=i/44*6.283+Math.sin(i*12.9898)*.05,r0=D*.05,w=.012+((i*53)%5)*.004;
   o.beginPath();o.moveTo(cx+Math.cos(an)*r0,cy+Math.sin(an)*r0);o.lineTo(cx+Math.cos(an-w)*D,cy+Math.sin(an-w)*D);o.lineTo(cx+Math.cos(an+w)*D,cy+Math.sin(an+w)*D);o.closePath();o.fill()}o.restore()}
 if(SX.streak.length>1&&SX.imp==null){var pts=SX.streak.map(function(p){return scr(p)}).filter(function(p){return p[2]});
  if(pts.length>1){o.save();o.lineCap='round';o.lineJoin='round';[[16,'#111'],[10,'#d62828'],[3,'#fff']].forEach(function(L){o.lineWidth=L[0]*u;o.strokeStyle=L[1];o.beginPath();pts.forEach(function(p,i){if(i)o.lineTo(p[0],p[1]);else o.moveTo(p[0],p[1])});o.stroke()});o.restore()}}
 if(SX.hitter&&SX.imp==null&&SX.after&&M.now-SX.after<1.1){var e=(M.now-SX.after)/1.1,sc=e<.08?1.6-e*7.5:1;o.globalAlpha=e>.75?1-(e-.75)/.25:1;inkText('SUPER',W*.5,H*.3-30*u,44*u*sc,'#fff',-.1);inkText('PALO!!',W*.5,H*.3+18*u,64*u*sc,'#d62828',-.1);o.globalAlpha=1}}

/* ===== src/coach.js ===== */
/* ---------- on-court coached tutorial: real match, slow-mo + freeze + live indicators ---------- */
var COACH={on:false,seen:{},done:{},pts:0,res:null,fin:false,serveSeen:false};
var CSTEPS=[['serve','SERVE'],['bump','RECEIVE'],['set','SET'],['spike','SPIKE'],['block','BLOCK']];
function cSw(){return SET.ctl==='swipe'}
function cText(t){var sw=cSw();return {
 serve:['SERVE','The ball is yours. A ring pulses over the court. Do these three things:',[sw?'<b>1.</b> Pick a serve with the buttons above the court':'<b>1.</b> Pick a serve with the buttons above the court',sw?'<b>2.</b> HOLD and DRAG to aim where it lands':'<b>2.</b> Aim with the LEFT STICK',sw?'<b>3.</b> RELEASE when the ring is <i class="g">smallest = GREEN</i>':'<b>3.</b> Press the big button when the ring is <i class="g">smallest = GREEN</i>']],
 bump:['RECEIVE','The other team is serving. The ring shrinks onto the ball. Time is slowed down for you.',['<b>1.</b> Watch the <i class="g">arrow</i>: that is where the ball comes to you','<b>2.</b> Wait... wait... when the text says <i class="g">NOW</i>, '+(sw?'TAP':'press the big button'),'<b>3.</b> Green = a perfect pass straight to your setter']],
 set:['SET','You set for your hitters. Setting is not timed, you choose who gets it.',[sw?'<b>1.</b> Drag toward a teammate\'s zone, then release':'<b>1.</b> Point the LEFT STICK at a hitter, then press','<b>2.</b> <b>Middle</b> = quick attack, <b>outside</b> = high ball','<b>3.</b> Better Set rating = better sets']],
 spike:['SPIKE','Your hitter jumps for the ball. Aim it, then time the hit.',[sw?'<b>1.</b> Drag LEFT / MIDDLE / RIGHT to aim (push DOWN for a soft tip)':'<b>1.</b> LEFT STICK aims left / middle / right (down = tip)','<b>2.</b> Hit when the ring is <i class="g">GREEN</i> = <b>PALO!</b>','<b>3.</b> Perfect hits fill HYPE for a SUPER SPIKE']],
 block:['BLOCK','They are attacking. Jump at the right moment to put hands in the way.',['<b>1.</b> The ring shrinks onto the ball again','<b>2.</b> '+(sw?'Tap':'Press')+' when it is <i class="g">GREEN</i>','<b>3.</b> A perfect block stuffs the ball back at them']]}[t]}
function coachStart(){COACH={on:true,seen:{},done:{},pts:0,res:null,fin:false,serveSeen:false};
 ac();startMatch('quick');M.tutor=true;M.serving=1;startServe();$('#pauseBtn').style.display='none';coachBar();$('#coachBar').hidden=false;
 setTimeout(function(){if(COACH.on){COACH.cTitle=1;coachPanel('INTRO','WELCOME TO THE COURT',['This is a <b>real match</b>, but the opponents are easy and the game <b>slows down</b> whenever you need to act.','Each new action <b>freezes</b> the game and explains it first.','Follow the <b>arrow</b>, read the <i class="g">WAIT / NOW</i> text, and tap on <i class="g">GREEN</i>.'],function(){})}},200)}
function coachBar(){$('#coachBar').firstElementChild.innerHTML=CSTEPS.map(function(s){return '<span class="'+(COACH.done[s[0]]?'ok':'')+'">'+(COACH.done[s[0]]?'✓ ':'')+s[1]+'</span>'}).join('')}
function coachPanel(type,title,lines,after){M.paused=true;COACH.frz=true;COACH.after=after;var b=$('#coachBox');b.innerHTML='<h3>'+title+'</h3><ul>'+lines.map(function(l){return '<li>'+l+'</li>'}).join('')+'</ul><button id="coachOk">GOT IT</button>';b.hidden=false;
 $('#coachOk').onclick=function(){SFX.click();b.hidden=true;COACH.frz=false;M.paused=false;var f=COACH.after;COACH.after=null;f&&f()}}
function coachSay(type){var t=cText(type);coachPanel(type,t[0],[t[1]].concat(t[2]).map(function(x,i){return i?x:'<em>'+x+'</em>'}),function(){})}
function coachScale(){if(!COACH.on)return 1;if(COACH.frz)return .0001;if(COACH.fin)return 1;var p=nextHumanPend();
 if(p&&M.state!=='point'&&M.now>=p.S-.6&&p.pressT===null&&!COACH.done[p.type])return .3;
 if(humanServing()&&!COACH.done.serve)return M.svHold?.4:1;return 1}
function coachPend(p){if(!COACH.on||!isHuman(p.team)||p.type==='serve'&&COACH.seen.serve)return;if(!COACH.seen[p.type]){COACH.seen[p.type]=1;coachSay(p.type)}}
function coachUpdate(dt){if(!COACH.on)return;
 if(humanServing()&&!COACH.seen.serve&&!COACH.frz){COACH.seen.serve=1;coachSay('serve')}
 M.pend.forEach(function(p){if(isHuman(p.team)&&!p.cd&&(p.pressT!==null||p.done)){p.cd=1;if(p.pressT!==null){var q=p.q||'good',good=q==='perfect'||q==='good';COACH.res={t0:performance.now(),txt:q==='perfect'?'PERFECT!':q==='good'?'GOOD!':'TOO EARLY, TRY GREEN',col:q==='perfect'?'#1f9d55':q==='good'?'#e8a33a':'#d62828'};if(good||p.type==='set'||p.type==='serve'){if(!COACH.done[p.type]){COACH.done[p.type]=1;coachBar()}}}
  else if(p.type!=='serve'&&p.type!=='set'){COACH.res={t0:performance.now(),txt:'TOO LATE. IT HAPPENS!',col:'#d62828'}}}});
 if(M.mode==='play'&&M.state==='serve'&&M.server&&isHuman(M.server.team)&&M.serveQ&&!COACH.done.serve&&COACH.seen.serve){/* serve fired */COACH.done.serve=1;coachBar()}}
function coachPoint(w){if(!COACH.on)return;COACH.pts++;var d=COACH.done,all=d.serve&&d.bump&&(d.spike||d.set)&&(d.block||COACH.pts>=7);
 if(all||COACH.pts>=10)setTimeout(coachFinish,1700)}
function coachFinish(){if(!COACH.on||COACH.fin)return;COACH.fin=true;var d=COACH.done,first=!localStorage.getItem('palo.tut.court');try{localStorage.setItem('palo.tut.court','1')}catch(e){}
 var tick=CSTEPS.map(function(s){return '<li>'+(d[s[0]]?'<i class="g">✓</i> ':'<i style="color:#888">○</i> ')+s[1]+(d[s[0]]?'':' <small>(will come up in your matches)</small>')+'</li>'}).join('');
 if(first&&PROFILE&&typeof CAREER!=='undefined'){CAREER.pawis=(CAREER.pawis||0)+40;try{saveCareer()}catch(e){}}
 var b=$('#coachBox');M.paused=true;COACH.frz=true;b.innerHTML='<h3>TUTORIAL COMPLETE!</h3><ul>'+tick+'</ul>'+(first?'<p class="rw">+40 ICE TUBIG</p>':'')+'<button id="coachOk">TO THE HOME SCREEN</button>';b.hidden=false;$('#coachOk').onclick=function(){SFX.click();coachEnd()}}
function coachEnd(){if(!COACH.on)return;COACH.on=false;COACH.fin=false;M.tutor=false;M.paused=false;COACH.frz=false;$('#coachBox').hidden=true;$('#coachBar').hidden=true;$('#pauseBtn').style.display='none';tutDone();resetMatch('demo');show('sTitle');homeRender()}
function coachDraw(o,W,H,u){if(!COACH.on||COACH.fin)return;var p=nextHumanPend();
 if(COACH.res&&performance.now()-COACH.res.t0<1500){var e=(performance.now()-COACH.res.t0)/1500;o.globalAlpha=e>.7?1-(e-.7)/.3:1;inkText(COACH.res.txt,W/2,H*.4-e*14*u,34*u,COACH.res.col,-.05);o.globalAlpha=1}
 if(humanServing()&&!COACH.fin){txt(cSw()?'PICK A SERVE · HOLD & DRAG TO AIM · RELEASE ON GREEN':'PICK A SERVE · STICK AIMS · BUTTON ON GREEN',W/2,H*.36,12.5*u,'#fff','#111',4*u);return}
 if(!p||M.state==='point'||p.pressT!==null||p.done)return;var t=performance.now()/1000,bob=Math.sin(t*6)*4*u;
 if(p.cp){var g=scr({x:p.cp.x,y:.02,z:p.cp.z}),a=scr({x:p.cp.x,y:p.type==='spike'||p.type==='block'?Math.max(p.cp.y,2.2):1.9,z:p.cp.z});if(g[2]){o.save();o.strokeStyle='#d62828';o.lineWidth=4*u;o.globalAlpha=.6+.4*Math.sin(t*6);o.beginPath();o.ellipse(g[0],g[1],26*u*(1+.1*Math.sin(t*6)),11*u,0,0,7);o.stroke();o.restore();
  o.save();o.translate(a[0],a[1]+bob-18*u);o.fillStyle='#d62828';o.strokeStyle='#111';o.lineWidth=3*u;o.beginPath();o.moveTo(0,18*u);o.lineTo(-13*u,0);o.lineTo(-5*u,0);o.lineTo(-5*u,-14*u);o.lineTo(5*u,-14*u);o.lineTo(5*u,0);o.lineTo(13*u,0);o.closePath();o.fill();o.stroke();o.restore();
  txt(p.type==='spike'?'HIT HERE':p.type==='block'?'BLOCK HERE':p.type==='set'?'SET HERE':'BALL HERE',a[0],a[1]-32*u+bob,13*u,'#fff','#111',4*u)}}
 if(p.type==='set'){txt('DRAG / AIM AT A HITTER',W/2,H*.36,15*u,'#fff','#111',4*u);return}
 var k=(M.now-p.S)/(p.C-p.S),w=p.w||{good:.55,perf:.8,red:.28},lab,col;
 if(M.now<p.S){lab='GET READY';col='#fff'}else if(k<w.red){lab='WAIT...';col='#fff'}else if(k<w.good){lab='WAIT...';col='#ffb0b0'}else if(k<w.perf){lab='ALMOST...';col='#ffe14a'}else{lab='NOW!!';col='#7dff9a'}
 var big=lab==='NOW!!'?1+.12*Math.sin(t*30):1;inkText(lab,W/2,H*.36,(lab==='NOW!!'?36:28)*u*big,col,-.04);
 var bw=150*u,bx=W/2-bw/2,by=H*.36+14*u;o.fillStyle='#fff';o.strokeStyle='#111';o.lineWidth=3*u;o.fillRect(bx,by,bw,9*u);o.strokeRect(bx,by,bw,9*u);var z=[[0,w.good,'#d62828'],[w.good,w.perf,'#e8a33a'],[w.perf,1,'#1f9d55']];z.forEach(function(q){o.fillStyle=q[2];o.fillRect(bx+bw*q[0],by,bw*(q[1]-q[0]),9*u)});o.strokeRect(bx,by,bw,9*u);var kk=cl(k,0,1);o.fillStyle='#111';o.fillRect(bx+bw*kk-2*u,by-4*u,4*u,17*u)}
$('#coachSkip').onclick=function(){SFX.click();coachEnd()};

/* ===== src/frame.js ===== */
/* ======================================================================
   PER-FRAME: player movement, animation, look-at, camera
   ====================================================================== */
var CLIPLOOK=/celebrate|frust|serve|topspin|float|underhand|skyball|dive/;
function ss(k){return k*k*(3-2*k)}
function startOffset(a){var k=a.B.keys[0];var cs=Math.cos(a.anchor.yaw),sn=Math.sin(a.anchor.yaw);return {x:(k.fx||0)*cs+(k.fz||0)*sn,z:-(k.fx||0)*sn+(k.fz||0)*cs}}
function endAct(p){var C=p.C;C.root.updateMatrixWorld(true);C.root.getWorldPosition(tmpV);p.box.position.set(tmpV.x,0,tmpV.z);C.root.position.set(0,0,0);C.root.rotation.y=0;p.act=null;p.wasIn=null;p.actW=null;p.vel.set(0,0,0)}
function moveTarget(p){
 if(p.act&&M.now<p.act.t0){var a=p.act,o=startOffset(a);
  /* a hitter who is called early keeps heading to his waiting spot, then runs the approach only when it is time */
  if(/spike|super|snap|circle|reach|backrow|roll/.test(a.id)){var ddA=Math.hypot(a.anchor.x+o.x-p.box.position.x,a.anchor.z+o.z-p.box.position.z);if(a.t0-M.now>ddA/7+.35){var f0=formation(p);return {x:f0.x,z:f0.z,face:f0.face,slow:false,bench:f0.bench}}}
  return {x:a.anchor.x+o.x,z:a.anchor.z+o.z,face:a.anchor.yaw,anchor:true,dt:a.t0-M.now,watch:/^(set|set_low|set_high|set_back|rset|jset|bset)$/.test(a.id)}}
 if(M.mode==='drill')return p.drillHome||null;
 if(M.state==='point'&&p.post&&M.now>M.pointT+.6&&M.now<M.nextT-1.2){var w=p.post.wander,tt=M.now-M.pointT;return {x:p.post.x+Math.sin(tt*.9+p.post.ph)*w,z:p.post.z+Math.cos(tt*.7+p.post.ph)*w*.7,post:true}}
 if(M.state==='point'&&M.now<M.pointT+.6)return null;
 var f=formation(p);return {x:f.x,z:f.z,face:f.face,slow:M.state!=='rally',bench:f.bench}}

/* ---- what a player does while standing: stance by role, by court situation, plus personal fidgets ---- */
var ROLEIDLE={S:'idle_setter',OH:'idle_outside',MB:'idle_middle',OPP:'idle_opposite',L:'idle_libero'},FIDS=['fid_clap','fid_shake','fid_shoulders','fid_knee','fid_scan','fid_hop'];
function standId(p,sp){var role=ROLEIDLE[p.pos]||'idle_outside',fr=p.on&&front(p);
 if(M.mode==='drill')return role;
 if(M.state==='rally'&&(B.live||B.held)){return fr?'blk_ready':(p.pos==='L'?'idle_libero':'def_base')}
 if(M.state==='serve'&&p!==M.server&&M.serving!==p.team&&p.on)return fr?role:(p.pos==='L'?'idle_libero':'def_base');
 /* idle moments: each player breathes in their own way and now and then does their own little habit */
 if(sp<.3&&p.on){var n=M.now;if(!p.fid||n>p.fid.end){if(p.fid&&n>p.fid.end+p.fid.gap||!p.fid){var seed=hs(p.key)*7+Math.floor(n/9)*3,id=FIDS[(seed+(p.team?2:0))%FIDS.length];if(p.b&&p.b.id==='bogs'&&id==='fid_knee')id='fid_scan';var B2=p.bake(id);p.fid={id:id,t0:n,end:n+B2.dur,dur:B2.dur,gap:4+((seed*13)%7)*.9}}}
  if(p.fid&&n>=p.fid.t0&&n<=p.fid.end)return p.fid.id}
 /* between plays (after a point, walking back, waiting to serve) players stand and walk upright; the crouched stance is only for when the ball is in play or about to be received */
 return 'stand'}
function hs(s){var h=0;s=String(s||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%997;return h}
function angd(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}

/* ---- bodies are solid: players that get too close are eased apart (soft, so nobody pops) ---- */
function sepCompute(dt){var on=PL.filter(function(q){return q.on&&q.box.visible!==false});on.forEach(function(q){q.C.root.getWorldPosition(tmpV);q.wx=tmpV.x;q.wz=tmpV.z});on.forEach(function(q){q.sepN=q.sepN||{x:0,z:0};q.sepN.x=0;q.sepN.z=0});
 for(var i=0;i<on.length;i++)for(var j=i+1;j<on.length;j++){var a=on[i],b=on[j],dx=a.wx-b.wx,dz=a.wz-b.wz,d=Math.hypot(dx,dz);
  var cel=M.state==='point'&&a.post&&b.post&&/cel_|highfive/.test(a.post.clip+b.post.clip),mn=cel?.27:.5;
  if(d<mn){if(d<1e-4){dx=a.team?1:-1;dz=0;d=1}var push=(mn-d)*.5/d;a.sepN.x+=dx*push;a.sepN.z+=dz*push;b.sepN.x-=dx*push;b.sepN.z-=dz*push}}
 var k=Math.min(1,dt*9);on.forEach(function(q){var mx=Math.hypot(q.sepN.x,q.sepN.z),c=mx>.06?.06/mx:1,ox=q.sepN.x*c*k*3,oz=q.sepN.z*c*k*3;q.sepA={x:ox,z:oz}})}
function stepPlayer(p,dt,detail){var C=p.C,a=p.act;
 var inAct=a&&M.now>=a.t0;
 if(inAct){var t=M.now-a.t0,clip=a.B.clip,end=a.B.dur+(clip.loop?0:.2);
  if(t>end&&!clip.loop){endAct(p);inAct=false}
  else{if(p.wasIn!==a){p.wasIn=a;a.tS=M.now;var k0=a.B.keys[0],fy0=p.box.rotation.y,ox=(k0.fx||0)*(a.mir||1),oz=(k0.fz||0);/* the clip's own start offset is added by the root: take it off the box so the body does not jump at the first frame */
   a.from={x:p.box.position.x-(ox*Math.cos(fy0)+oz*Math.sin(fy0)),z:p.box.position.z-(-ox*Math.sin(fy0)+oz*Math.cos(fy0)),yaw:fy0};p.vel.set(0,0,0);p.ik=null;if(/dig|dive/.test(a.id)&&(a.id!=='dig'||chance(.6)))setTimeout(SFX.squeak,Math.max(0,(a.tc-.35)*1000))}
   /* slide the body onto its anchor during the lead-in so the hand meets the ball */
   if(a.slide==null){var dd0=Math.hypot(a.from.x-a.anchor.x,a.from.z-a.anchor.z),s0=Math.max(.12,Math.min(a.tc*.7,.55));a.slide=dd0>.45?Math.min(Math.max(s0,dd0/6),Math.max(.14,a.tc-.12)):s0;a.slide=Math.max(a.slide,dd0/5);a.lin=dd0>.45;if(/^blk_/.test(a.id))a.slide=Math.max(a.slide,a.tc*.5)}
   var k=a.free?1:cl((M.now-(a.tS==null?a.t0:a.tS))/a.slide,0,1);k=a.lin?k*(2-k):ss(k);
   p.box.position.x=lerp(a.from.x,a.anchor.x,k);p.box.position.z=lerp(a.from.z,a.anchor.z,k);p.box.rotation.y=angTo(a.from.yaw,a.anchor.yaw,/^(set|set_low|set_high|set_back)$/.test(a.id)?ss(cl((M.now-(a.tS==null?a.t0:a.tS))/Math.max(.2,a.tc*.88),0,1)):k);if(p.wasIn===a){p.sepO=p.sepO||{x:0,z:0};if(a.sepFor!==a){a.sepFor=a;p.sepO.x=p.sepO.z=0}if(p.sepA){p.sepO.x+=p.sepA.x;p.sepO.z+=p.sepA.z}p.box.position.x+=p.sepO.x;p.box.position.z+=p.sepO.z}
   evalB(C,a.B,clip.loop?t%a.B.dur:t,a.mir);p.sbid=null;C.root.updateMatrixWorld(true);C.root.getWorldPosition(tmpV);p.actW={x:tmpV.x,z:tmpV.z,ry:C.root.rotation.y};footLock(C,dt,!/dive|roll|fall|^blk_/.test(a.id))}}
 if(!inAct&&p.actW){/* an act was replaced before it ended: carry its last root offset into the body so nobody jumps back */
  p.box.position.set(p.actW.x,0,p.actW.z);p.box.rotation.y+=p.actW.ry;C.root.position.set(0,0,0);C.root.rotation.y=0;p.actW=null;p.wasIn=null}
 if(!inAct){var tg=moveTarget(p);p.tgt=tg;var des=new THREE.Vector3(),spd=4.2+st(p,'speed')*.25;
  if(tg){des.set(tg.x-p.box.position.x,0,tg.z-p.box.position.z);var dd=des.length(),vmax=tg.anchor?Math.min(8.2,/spike|super|snap|circle|reach|backrow|roll/.test(p.act.id)&&tg.dt>.3?(tg.dt>dd/7+.2?0:Math.min(8.2,dd/Math.max(.15,tg.dt-.05))):Math.max(spd,dd/Math.max(.15,tg.dt-.05))):tg.slow?(p===M.server&&M.state==='serve'?3.8:dd>3?3.2:2.1):tg.post?1.6:spd;
   des.multiplyScalar(dd>.04?Math.min(vmax,dd*(tg.slow||tg.post?1.4:3.2))/dd:0)}
  p.vel.lerp(des,Math.min(1,dt*7));p.box.position.addScaledVector(p.vel,dt);if(p.sepA){p.box.position.x+=p.sepA.x;p.box.position.z+=p.sepA.z}var sp=p.vel.length();
  /* facing */
  var bp=B.p,fy;
  if(tg&&tg.watch&&sp<2.6)fy=Math.atan2(bp.x-p.box.position.x,bp.z-p.box.position.z);/* a setter who is about to set keeps his eyes and chest on the pass; he turns to his target only as the ball arrives */
  else if(tg&&tg.post&&sp<1.4&&p.post&&p.post.faceP)fy=Math.atan2(p.post.faceP.x-p.box.position.x,p.post.faceP.z-p.box.position.z);
  else if(tg&&tg.bench)fy=tg.face;
  else if(sp>2.6||(tg&&!tg.anchor&&sp>.7&&dd>1.3))fy=Math.atan2(p.vel.x,p.vel.z);/* long walks: turn and walk forwards, never backpedal across the court */
  else if(tg&&tg.face!=null&&(tg.anchor||M.state==='serve'||M.mode==='drill'))fy=tg.face;
  else if(M.state==='rally'||B.held)fy=Math.atan2(bp.x-p.box.position.x,bp.z-p.box.position.z);else fy=fwdYaw(p.team);
  var ey=angd(fy,p.box.rotation.y),wantW=sp>2.6?ey*8:Math.max(-4.6,Math.min(4.6,ey*6.5)),mxA=(sp>2.6?60:26)*dt;p.omega=(p.omega||0)+Math.max(-mxA,Math.min(mxA,wantW-(p.omega||0)));
  if(Math.abs(ey)<.012&&Math.abs(p.omega)<.06)p.omega=0;else{var dy=p.omega*dt;if(Math.abs(dy)>Math.abs(ey))dy=ey;p.box.rotation.y+=dy}
  p.turnE=ey;
  var inPost=M.state==='point'&&p.post&&tg&&tg.post,bid=inPost?p.post.clip:tg&&tg.bench?(M.state==='point'&&M.msg&&M.msg.w===p.team?'clap':'handsHips'):standId(p,sp),Bi=p.bake(bid);if(p.fid&&p.fid.id===bid&&!inPost&&!(tg&&tg.bench))Bi=p.bake(bid);
  var tI=(p.fid&&p.fid.id===bid)?Math.min(Bi.dur,M.now-p.fid.t0):((M.now)+p.phase*5+(inPost?p.post.ph:0))%Bi.dur;
  locomote(p,dt,tI,bid);fingRest(C);p.sbid=bid;
  /* torso and head lead a turn: the upper body gets there first, the feet step round after it */
  p.lead=(p.lead||0)+(Math.max(-.55,Math.min(.55,(p.turnE||0)*.5))-(p.lead||0))*Math.min(1,dt*9);if(Math.abs(p.lead)>.004){C.J.spine.rotateY(p.lead*.55);C.J.chest.rotateY(p.lead*.45)}
  p.lockOn=(sp<.08&&(p.wS==null||p.wS<.06))?true:sp>.3?false:p.lockOn;footLock(C,dt,!!p.lockOn&&p.on)}
 /* cross-fade whenever the driving clip changes, so nobody snaps between poses */
 var curId=inAct?'a:'+a.id+':'+a.t0:'loco:'+(p.sbid||'');
 if(p.lastId!==undefined&&p.lastId!==curId&&!(inAct&&a.free===2)){p.fade={q:p.fadeQ||JN.map(function(n){return C.J[n].quaternion.clone()}),py:p.fadePy||C.J.pelvis.position.y,t:0}}
 p.lastId=curId;
 if(p.fade){p.fade.t+=dt;var fk=Math.min(1,p.fade.t/.3);fk=ss(fk);JN.forEach(function(n,i){C.J[n].quaternion.copy(p.fade.q[i].clone().slerp(C.J[n].quaternion,fk))});C.J.pelvis.position.y=lerp(p.fade.py,C.J.pelvis.position.y,fk);if(fk>=1)p.fade=null}
 /* look-at */
 if(detail){var lt=null,want=false;
  if(M.state==='serve'&&M.server&&p!==M.server){lt=headW(M.server);lt.y-=.4;want=true}
  else if(B.live||B.held){lt=V3(B.p);want=!(inAct&&(CLIPLOOK.test(a.id)||(a.B.clip.ld!=null&&M.now-a.t0>a.B.clip.ld)))}
  if(p.glance&&M.now<p.glance.C-.35){var g=M.now-p.glance.t0,hs=attackOptions(p.team,p),list=['left','quick','right'].map(function(k){return hs[k]}).filter(Boolean);if(list.length&&g>.1){var h=list[Math.floor(g/.3)%list.length];lt=headW(h.p);lt.y-=.4;want=true}}
  if(M.state==='point'){want=false;if(p.post&&p.post.lookOn&&M.now>M.pointT+.6){lt=p.post.look;want=true}}
  lookStep(C,lt,want,dt);gazeFix(C,inAct?a.id:(p.sbid||''));if(p.kick){var kt=M.now-p.kick.t0;if(kt>.4||kt<0)p.kick=null;else{var kk=p.kick.mag*Math.exp(-kt/.1)*Math.sin(Math.min(1,kt/.035)*Math.PI/2),sg=/spike|serve/.test(p.kick.kind)?1:-1;C.J.chest.rotateX(sg*.1*kk);C.J.spine.rotateX(sg*.05*kk)}}}
 C.root.updateMatrixWorld(true);
 p.fadeQ=JN.map(function(n){return C.J[n].quaternion.clone()});p.fadePy=C.J.pelvis.position.y;
 C.root.getWorldPosition(tmpV);C.shadow.position.set(tmpV.x,.004,tmpV.z);
 if(detail)ponyStep(C,dt)}

/* ---------- camera: behind our baseline, raised (portrait) ---------- */
var CS={x:0,z:0};
/* camera settings (tuned with the camera config tool) */
var CAM={x:0,y:14.1,z:-16.3,fov:62.5,lookY:1.1,lookZ:-3.1,followX:0,posX:0,lookX:.7,followZ:0,lookFollowZ:.6,sway:3.2,serve:1,aimX:0,svAX:-.4,svX:-.4,svY:5.8,svZ:-12.6,svFov:50,svLX:.4,svLY:1.8,svLZ:-1.8};
/* camera angles (Settings -> Camera): presets laid over the tuned base */
var CAMBASE=Object.assign({},CAM),CAMP={std:{},corner:{x:-9.3,y:14,z:-19.7,fov:52.5,lookY:.5,lookZ:-5,lookX:.2,aimX:-2.1}};
var CAMD={x:0,y:14.1,z:-16.3,svX:-.4,svY:5.8,svZ:-12.6};/* moving the camera shifts its aim point by the same amount, so it slides instead of swivelling round a fixed spot */
function camPreset(){var k=SET.cam&&CAMP[SET.cam]?SET.cam:'std';if(k==='corner'&&SET.ctl!=='swipe')k='std';if(CAM.__k===k)return;Object.keys(CAMBASE).forEach(function(n){CAM[n]=CAMBASE[n]});Object.assign(CAM,CAMP[k]);CAMD={x:CAM.x,y:CAM.y,z:CAM.z,svX:CAM.svX||0,svY:CAM.svY,svZ:CAM.svZ};var uo=SET.camUser2&&SET.camUser2[k];if(uo)Object.assign(CAM,uo);CAM.__k=k}
/* serve cam: while a serve is being set up, the camera frames the server, then eases back to the main view once the ball is in play */
var SV={w:0,pos:new THREE.Vector3(),look:new THREE.Vector3()},CP=new THREE.Vector3(),CL=new THREE.Vector3(),CLc=new THREE.Vector3(0,.4,2.6);
function serveFrame(force){var s=M.server;if(!s)return null;var sp=s.box.position,T=s.team;if(force&&T!==0){var o=serveSpot(0,ONC[0][1]);sp={x:o.x,z:o.z};T=0}/* tuner preview always frames our own server */
 if(T===0||force)return {pos:new THREE.Vector3(sp.x*.55+(CAM.svX||0),CAM.svY,sp.z+CAM.svZ),look:new THREE.Vector3(sp.x*CAM.svLX+(CAM.svAX||0)+((CAM.svX||0)-CAMD.svX),CAM.svLY+(CAM.svY-CAMD.svY),sp.z+CAM.svLZ+(CAM.svZ-CAMD.svZ)),fov:CAM.svFov};
 return {pos:new THREE.Vector3(sp.x*.3,9.4,-6.5),look:new THREE.Vector3(sp.x*.6,.8,sp.z-1.5),fov:46}}
function placeCamera(rdt,demo){camPreset();var bx=B.p.x,bz=B.p.z;CS.x+=(bx*CAM.followX-CS.x)*Math.min(1,rdt*2.6);CS.z+=(cl(bz,-9,9)*CAM.followZ-CS.z)*Math.min(1,rdt*2.2);
 var sway=demo&&!window.CAMTOOL?Math.sin(M.now*.18)*CAM.sway:0;
 var mp=CP.set(CAM.x+CS.x*CAM.posX+sway,CAM.y,CAM.z+CS.z),ml=CL.set(CS.x*CAM.lookX+(CAM.aimX||0)+(CAM.x-CAMD.x),CAM.lookY+(CAM.y-CAMD.y),CAM.lookZ+(CAM.z-CAMD.z)+CS.z*CAM.lookFollowZ),fov=CAM.fov;
 /* serve cam weight: on from the moment the server is walking out until shortly after contact */
 var mine=M.server&&(M.server.team===0||M.mode!=='play'),want=CAM.serve&&M.state==='serve'&&mine?1:0;if(mine&&B.live&&B.lastType==='serve'&&B.side===0&&M.state==='rally'&&!B.touches&&M.now-(M.serveT||0)<.35)want=1;if(window.CAMPREV)want=1;
 SV.w+=(want-SV.w)*Math.min(1,rdt*(want?2.2:1.6));var w=SV.w*SV.w*(3-2*SV.w);
 if(w>.001){var f=serveFrame(!!window.CAMPREV);if(f){mp=mp.clone().lerp(f.pos,w);ml=ml.clone().lerp(f.look,w);fov=lerp(fov,f.fov,w)}}
 /* kill cam: swing in low in front of whoever just scored (on the side they turn to), hold while the stats pop up, ease out before they walk back for the next serve */
 if(M.scorer&&M.state==='point'&&M.mode==='play'){var te=M.now-M.pointT,k1=cl((te-.35)/.75,0,1),k2=cl((te-2.0)/.4,0,1),w2=k1*k1*(3-2*k1)*(1-k2*k2*(3-2*k2));
  if(w2>.001){var sp=M.scorer.box.position,fpp=M.scorer.post&&M.scorer.post.faceP,ry=fpp?Math.atan2(fpp.x-sp.x,fpp.z-sp.z):M.scorer.box.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry),drift=cl((te-1.1)/1.2,0,1)*.28,
    cx=sp.x+fx*5.3+fz*(.6+drift),cz=sp.z+fz*5.3-fx*(.6+drift),ch=M.scorer.C.J.chest.getWorldPosition(new THREE.Vector3());
   mp=mp.clone().lerp(new THREE.Vector3(cx,Math.max(.6,ch.y-.55),cz),w2);ml=ml.clone().lerp(new THREE.Vector3(sp.x,ch.y-.15,sp.z),w2);fov=lerp(fov,40,w2)}}
 /* SUPER landing shake */
 if(S_shake>.01){S_shake*=Math.pow(.02,rdt);ml=ml.clone();ml.x+=(Math.random()-.5)*.16*S_shake;ml.y+=(Math.random()-.5)*.16*S_shake}
 /* taller view in swipe mode: zoom a touch and tilt down so the court fills the screen */
 cam.fov=fov;cam.position.lerp(mp,Math.min(1,rdt*6));if(cam.position.y<.45)cam.position.y=.45;/* never below the floor */CLc.lerp(ml,Math.min(1,rdt*6));if(HIT.shake>.0005){cam.position.x+=(Math.random()-.5)*HIT.shake*2;cam.position.y+=(Math.random()-.5)*HIT.shake*2;HIT.shake*=Math.exp(-rdt*16)}else HIT.shake=0;cam.lookAt(CLc);if(window.QA_CAM)window.QA_CAM(cam);cam.updateProjectionMatrix()}

/* ===== src/hud.js ===== */
/* ======================================================================
   HUD: timing ring, aim arcs, stamps, scorebug, controls deck
   ====================================================================== */
var ringMat,timingRing,sweet,setPath,altA,altB,tgtRing,tgtFill,trail=[],TRAILP=[];
function buildCtrl(){
 ringMat=new THREE.MeshBasicMaterial({color:'#d62828',transparent:true,opacity:.95,side:THREE.DoubleSide,depthWrite:false});
 timingRing=new THREE.Mesh(new THREE.RingGeometry(.86,1,48),ringMat);timingRing.rotation.x=-Math.PI/2;timingRing.renderOrder=5;scene.add(timingRing);
 sweet=new THREE.Mesh(new THREE.RingGeometry(.7,.78,40),new THREE.MeshBasicMaterial({color:'#1f9d55',transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}));sweet.rotation.x=-Math.PI/2;scene.add(sweet);
 function arcLine(col){var l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,1)]),new THREE.LineDashedMaterial({color:col,dashSize:.35,gapSize:.25,transparent:true}));l.frustumCulled=false;scene.add(l);return l}
 setPath=arcLine('#d62828');altA=arcLine('#111');altB=arcLine('#111');altA.material.opacity=altB.material.opacity=.3;
 tgtRing=new THREE.Mesh(new THREE.RingGeometry(.5,.62,36),new THREE.MeshBasicMaterial({color:'#d62828',side:THREE.DoubleSide,depthWrite:false,transparent:true}));tgtRing.rotation.x=-Math.PI/2;scene.add(tgtRing);
 tgtFill=new THREE.Mesh(new THREE.CircleGeometry(.5,36),new THREE.MeshBasicMaterial({color:'#d62828',transparent:true,opacity:.2,depthWrite:false}));tgtFill.rotation.x=-Math.PI/2;scene.add(tgtFill);
 for(var i=0;i<7;i++){var tm=new THREE.Mesh(new THREE.SphereGeometry(BR*.85,6,4),new THREE.MeshBasicMaterial({color:'#111',transparent:true,opacity:0}));scene.add(tm);trail.push(tm)}}
function arcPts(l,a,b,h){var pts=[];for(var i=0;i<=30;i++){var k=i/30;pts.push(new THREE.Vector3(lerp(a.x,b.x,k),lerp(a.y,b.y,k)+Math.sin(k*Math.PI)*h,lerp(a.z,b.z,k)))}l.geometry.setFromPoints(pts);l.computeLineDistances();l.visible=true}
function tgt(x,z){tgtRing.visible=tgtFill.visible=true;tgtRing.position.set(x,.06,z);tgtFill.position.set(x,.055,z)}
function ctrlFrame(){var p=M.mode==='play'&&M.state!=='point'?activePend():null;
 timingRing.visible=sweet.visible=setPath.visible=altA.visible=altB.visible=tgtRing.visible=tgtFill.visible=false;
 var hs=M.mode==='play'&&M.state==='serve'&&M.server&&isHuman(M.server.team)&&M.serveAim;if(hs){tgt(M.serveAim.x,M.serveAim.z);tgtRing.scale.setScalar(1)}
 if(!p){if(hs&&M.svHold&&swipeMode()){var k0=svK(),sa0=M.serveAim,wv={good:.55,perf:.8};timingRing.visible=sweet.visible=true;timingRing.scale.setScalar(ringR(k0));timingRing.position.set(sa0.x,.05,sa0.z);sweet.position.set(sa0.x,.045,sa0.z);sweet.scale.setScalar(ringR(.8));ringMat.color.set(k0<.55?'#d62828':k0<.8?'#e8a33a':cG())}return null}
 var sw=swipeMode(),a=p.actor,k=sw?(p.type==='set'?0:p.pressT!==null?p.k:swipeKQ(p).k):cl((M.now-p.S)/(p.C-p.S),0,1),s=stick(),w=p.w||{good:.55,perf:.8},ax=a.act?a.act.anchor.x:a.box.position.x,az=a.act?a.act.anchor.z:a.box.position.z;
 timingRing.visible=sweet.visible=true;timingRing.scale.setScalar(lerp(2.1,.45,k));timingRing.position.set(ax,.05,az);sweet.position.set(ax,.045,az);
 sweet.scale.setScalar(lerp(2.1,.45,w.perf)/.82);
 if(sw&&p.type==='set')timingRing.visible=sweet.visible=false;/* the set is not timed: one swipe picks the hitter */
 ringMat.color.set(k<w.good?cE():k<w.perf?'#e8a33a':cG());sweet.material.color.set(cG());if(k>=w.perf&&!p.ticked){p.ticked=1;SFX.tick()}
 if(sw&&p.type==='set'){var pk=IN.sw&&IN.sw.end?swipePick(0,a,IN.sw):null,at=pk&&pk.at;if(at){var tp=at.kind==='dump'?new THREE.Vector3(0,0,2.2):new THREE.Vector3(at.x,3,-(at.z||1));arcPts(setPath,V3(p.cp),tp,tp.y?1.4:.9);tgt(tp.x,tp.y?tp.z:2.2);p.hint=at.kind==='dump'?'DUMP':at.p.b.name}else p.hint=null}
 else if(p.type==='set'){var f=V3(p.cp),o=attackOptions(0,a),c=setChoice(),pts={};
  ['left','right','down','up'].forEach(function(key){var at=key==='left'?o.left:key==='right'?(o.right||o.left):key==='down'?(o.quick||o.left):(o.dump||o.pipe||o.left);if(!at)return;pts[key]=at.kind==='dump'?new THREE.Vector3(0,0,2.2):new THREE.Vector3(at.x,3,-(at.z||1))});
  var cur=pts[c]||pts.left,others=Object.keys(pts).filter(function(x){return pts[x]!==cur});if(cur){arcPts(setPath,f,cur,cur.y?1.4:.9);tgt(cur.x,cur.y?cur.z:2.2)}
  if(others[0])arcPts(altA,f,pts[others[0]],1.2);if(others[1])arcPts(altB,f,pts[others[1]],1.2)}
 if(sw&&p.type==='spike'){var q0=IN.sw&&IN.sw.end&&IN.sw.end.z>.2?IN.sw.end:p.aimDef,tx0=q0?cl(q0.x,-4.1,4.1):0,tz0=q0?cl(q0.z,.8,8.8):6.5,tp0=!!q0&&tz0<2.8;arcPts(setPath,V3(p.cp),new THREE.Vector3(tx0,0,tz0),tp0?.8:.15);tgt(tx0,tz0);p.hint=tp0?'TIP':q0?'AIM':'DRAG TO AIM';
  /* the spike's timing ring lives on the target: let go on the small ring to hit it accurately */
  p.tgtW={x:tx0,z:tz0};timingRing.position.set(tx0,.05,tz0);sweet.position.set(tx0,.045,tz0);timingRing.scale.setScalar(lerp(2.1,.45,k)*1.3);sweet.scale.setScalar(lerp(2.1,.45,w.perf)/.82*1.3)}
 else if(p.type==='spike'){var tip=s.y<-.5&&Math.abs(s.x)<.6,tx=cl(-s.x*3.8,-4.1,4.1),tz=tip?1.9:6.5;arcPts(setPath,V3(p.cp),new THREE.Vector3(tx,0,tz),tip?.8:.15);tgt(tx,tz)}
 if(p.type==='serve'){p.hint=null;var sa=M.serveAim||{x:0,z:6.8};arcPts(setPath,V3(B.p),new THREE.Vector3(sa.x,0,sa.z),3);tgt(sa.x,sa.z)}
 return {p:p,k:k,w:w}}

function scr(p){var v=new THREE.Vector3(p.x,p.y,p.z).project(cam);return [(v.x*.5+.5)*hud.width,(-v.y*.5+.5)*hud.height*GLH,v.z<1]}
function txt(s,x,y,size,fill,stroke,lw,align,rot){o.save();o.translate(x,y);if(rot)o.rotate(rot);o.font=size+'px Bangers, Impact, sans-serif';o.textAlign=align||'center';o.lineJoin='round';
 if(stroke){o.lineWidth=lw;o.strokeStyle=stroke;o.strokeText(s,0,0)}o.fillStyle=fill;o.fillText(s,0,0);o.restore()}
function inkText(s,x,y,size,fill,rot){o.save();o.translate(x,y);o.rotate(rot||0);o.font=size+'px Bangers, Impact, sans-serif';o.textAlign='center';o.lineJoin='round';
 o.lineWidth=size*.36;o.strokeStyle='#111';o.strokeText(s,0,0);o.lineWidth=size*.15;o.strokeStyle='#fff';o.strokeText(s,0,0);o.fillStyle=fill==='#fff'?'#111':fill;o.fillText(s,0,0);o.restore()}
var DOTS=null;
function drawHUD(CT){var W=hud.width,H0=hud.height,H=H0*GLH,u=W/300,play=M.mode==='play';o.clearRect(0,0,W,H0);var OFF=GLH>=1&&play;var svMode=OFF&&swipeMode()&&UI.screen==='game'&&!M.paused&&humanServing()?(M.serveQ||M.pend.length?'wait':'aim'):null;window.setSv&&window.setSv(svMode);window.setPlays&&window.setPlays(OFF&&UI.screen==='game'&&!M.paused&&!svMode);/* swipe layout: the court fills the screen, so all call-outs live in the top-left strip instead of over the court */
 if(UI.screen==='team')return;
 o.save();o.beginPath();o.rect(0,0,W,H);o.clip();
 /* spike splash */
 if(M.fx&&M.now-M.fx.t0<.6&&SET.fx){var f=M.fx,e=M.now-f.t0,c=scr(f.at),cx=c[0],cy=c[1];

  o.strokeStyle=f.sup&&e<.12?'#fff':'#111';for(var i=0;i<(OFF?0:90);i++){var an=i/90*6.283+Math.sin(i*3.1)*.03,r0=H*.22+((i*37)%50)*u;o.lineWidth=(1+(i%3))*u;o.beginPath();o.moveTo(cx+Math.cos(an)*r0,cy+Math.sin(an)*r0);o.lineTo(cx+Math.cos(an)*W*1.4,cy+Math.sin(an)*W*1.4);o.stroke()}
  var kk=cl(e/.12,0,1),sz=(f.sup?62:52)*u*(.6+kk*.4);o.globalAlpha=e>.45?1-(e-.45)/.15:1;
  if(f.sup){}/* the SUPER call-out is drawn big by superHUD */else if(OFF)inkText('PALO!!',W*.22,H*.17,26*u,'#fff',-.08);else inkText('PALO!!',W*.5,H*(f.team===0?.3:.24),sz,'#fff',-.12);o.globalAlpha=1}
 try{superHUD(W,H,u)}catch(e){}
 /* stamps */
 M.stamps.forEach(function(s,si){var c=scr(s.w),e=(M.now-s.t0)/s.dur;if(OFF){var nn=M.stamps.length-1-si;if(nn>2)return;c=[W*.2,H*.2+nn*30*u,1];o.globalAlpha=e>.7?1-(e-.7)/.3:1;inkText(s.txt,c[0],c[1],Math.min(s.size,26)*u*(e<.12?1.2:1),s.fill,s.rot);o.globalAlpha=1;return}if(!c[2])return;o.globalAlpha=e>.7?1-(e-.7)/.3:1;var sc0=e<.12?1.35-e/.12*.35:1;
  inkText(s.txt,c[0],c[1]-e*16*u,s.size*u*sc0,s.fill,s.rot);o.globalAlpha=1});
 try{coachDraw(o,W,H,u)}catch(e){}
 /* point message */
 if(M.msg&&M.state==='point'&&M.now-M.msg.t0<2.4){var e2=M.now-M.msg.t0,ours=M.msg.w===0,lab=play?(ours?'YOUR POINT!':'THEIR POINT!'):(ours?'POINT '+TN[0]:'POINT '+TN[1]),k2=cl(e2/.18,0,1);
  o.save();if(OFF||M.scorer){/* swipe layout, or the kill cam is on: keep the call-out in the top strip, off the scorer's face */o.translate(W*.42,H*.11);o.rotate(-.03);o.scale((.7+k2*.3)*.62,(.7+k2*.3)*.62)}else{o.translate(W/2,H*.47);o.rotate(-.06);o.scale(.7+k2*.3,.7+k2*.3)}o.fillStyle=ours?'#111':'#fff';o.strokeStyle='#111';o.lineWidth=4*u;o.fillRect(-W*.42,-30*u,W*.84,44*u);o.strokeRect(-W*.42,-30*u,W*.84,44*u);
  txt(lab,0,4*u,36*u,ours?'#fff':'#111');o.font=22*u+'px Bangers';var ww=o.measureText(M.msg.why).width+20*u;o.fillStyle='#d62828';o.fillRect(-ww/2,18*u,ww,26*u);txt(M.msg.why,0,38*u,22*u,'#fff');o.restore()}
 /* set banner */
 if(M.banner&&M.now-M.banner.t0<3.2){var bk=cl((M.now-M.banner.t0)/.2,0,1);o.save();o.globalAlpha=M.now-M.banner.t0>2.8?(3.2-(M.now-M.banner.t0))/.4:1;if(OFF){o.translate(W*.42,H*.11);o.rotate(-.03);o.scale((.8+bk*.2)*.62,(.8+bk*.2)*.62)}else{o.translate(W/2,H*.3);o.rotate(-.05);o.scale(.8+bk*.2,.8+bk*.2)}
  o.fillStyle='#111';o.fillRect(-W*.45,-34*u,W*.9,70*u);txt(M.banner.txt,0,2*u,32*u,'#fff');txt(M.banner.sub,0,26*u,13*u,'#d62828');o.restore();o.globalAlpha=1}
 /* scorebug */
 var bx=M.mode==='drill'?-9999:W-150*u,by=10*u,multi=MODES[M.modeKey].sets.length>1&&play;o.fillStyle='#111';o.fillRect(bx,by,140*u,38*u);o.fillStyle='#fff';o.fillRect(bx+70*u,by+4*u,2*u,30*u);
 txt(TS[0],bx+20*u,by+16*u,11*u,'#bbb');txt(TS[1],bx+120*u,by+16*u,11*u,'#bbb');txt(String(M.score[0]),bx+46*u,by+31*u,28*u,'#fff');txt(String(M.score[1]),bx+96*u,by+31*u,28*u,'#fff');
 o.fillStyle='#fff';o.beginPath();o.arc(M.serving===0?bx+14*u:bx+126*u,by+28*u,4*u,0,6.28);o.fill();
 var yy=by+40*u;if(multi){o.fillStyle='#fff';o.fillRect(bx,yy,140*u,16*u);o.strokeStyle='#111';o.lineWidth=2*u;o.strokeRect(bx,yy,140*u,16*u);txt('SETS '+M.sets[0]+' – '+M.sets[1]+' · SET '+(M.setNo+1),bx+70*u,yy+12*u,12*u,'#111');yy+=18*u}
 var f=FORMATS[M.fmt],mp=setPoint();
 if(mp&&M.state!=='point'&&play){var last=MODES[M.modeKey].sets.length===1||[0,1].some(function(t){return M.sets[t]===Math.ceil(MODES[M.modeKey].sets.length/2)-1&&M.score[t]>M.score[1-t]});o.fillStyle='#d62828';o.fillRect(bx,yy,140*u,18*u);txt(last?'MATCH POINT':'SET POINT',bx+70*u,yy+14*u,14*u,'#fff');yy+=20*u}
 if(M.rally>=4&&M.state==='rally')txt('RALLY '+M.rally,bx+70*u,yy+14*u,15*u,'#111','#fff',4*u);
 if(play){txt(f.to+' PTS · CAP '+f.cap,10*u+44*u,by+16*u,11*u,'#111','#fff',3*u,'left');txt('TIMEOUTS '+M.tos[0],10*u+44*u,by+30*u,11*u,'#111','#fff',3*u,'left')}
 /* position + receiver type under every player's feet */
 if(play&&UI.screen==='game'&&M.mode==='play'&&M.state==='serve'&&!M.paused){var tt=0;PL.forEach(function(q){if(!q.on)return;var c=scr({x:q.box.position.x,y:0,z:q.box.position.z});if(!c[2])return;var rt=RTYPES[rtype(q)],pos=q.pos||q.b.pos,mine=q.team===0,w2=(pos.length>2?30:pos.length>1?24:18)*u*.62,hh=11*u*.62+2*u,x0=c[0]-w2/2-5*u*.62,y0=c[1]+3*u;
  o.fillStyle=mine?'#fff':'#111';o.strokeStyle='#111';o.lineWidth=1.6*u;o.fillRect(x0,y0,w2,hh);o.strokeRect(x0,y0,w2,hh);txt(pos,x0+w2/2,y0+hh-2.2*u,9*u,mine?'#111':'#fff');
  o.fillStyle=rt.col;o.fillRect(x0+w2,y0,10*u*.62+1*u,hh);o.strokeRect(x0+w2,y0,10*u*.62+1*u,hh);txt(rt.n[0],x0+w2+5.5*u*.62,y0+hh-2.2*u,9*u,'#fff')}) }
 o.restore();
 /* ---- deck ---- */
 if(!DOTS||DOTS.u!==u){var pc=document.createElement('canvas'),s0=Math.round(9*u);pc.width=pc.height=s0*2;var pg=pc.getContext('2d');pg.fillStyle='#f3f1ec';pg.fillRect(0,0,s0*2,s0*2);pg.fillStyle='rgba(17,17,17,.13)';[[s0*.5,s0*.5],[s0*1.5,s0*1.5]].forEach(function(q){pg.beginPath();pg.arc(q[0],q[1],1.2*u,0,6.28);pg.fill()});DOTS={u:u,pat:o.createPattern(pc,'repeat')}}
 o.fillStyle=DOTS.pat;o.fillRect(0,H,W,H0-H);o.fillStyle='#111';o.fillRect(0,H-2*u,W,5*u);
 var DT=H,DH=H0-H;if(GLH>=1&&play){DT=H0-190*u;DH=190*u}
 if(M.mode==='drill'){drillDeck(o,W,u,DT,DH);return}
 if(!play){if(GLH<1)txt('PALO!',W/2,DT+DH*.55,56*u,'#111','#d62828',0);return}
 var act=CT?CT.p:null,k=CT?CT.k:0,w=CT?CT.w:{good:.55,perf:.8},green=act&&k>=w.perf,nxt=act||nextHumanPend(),s=stick();
 var pr='';if(act)pr={serve:'SERVE! stick aims · press on green',block:'BLOCK! jump on green',bump:'PASS! press on green',set:'SET! stick picks the hitter',spike:M.hype>=100?'SUPER SPIKE! press on green':'SPIKE! stick aims · press on green'}[act.type];
 if(act&&swipeMode())pr={serve:'SERVE! tap on the small ring',block:'BLOCK! tap on small',bump:'PASS! tap on small',set:'SET! one swipe to a hitter',spike:M.hype>=100?'SUPER SPIKE! let go on the small ring':'SPIKE! let go on the small ring'}[act.type];
 else if(M.state==='serve'&&M.server&&isHuman(M.server.team))pr=M.serveQ?'GET READY…':swipeMode()?(M.svHold?'LET GO ON THE SMALL RING':'HOLD AIM · SMALL RING = ACCURATE'):'AIM · TAP TO SERVE';
 else if(M.state==='point')pr=M.msg&&M.msg.w===0?'NICE!':'SHAKE IT OFF';else if(nxt)pr='GET READY…';else if(M.state==='serve'&&M.serving===1)pr='RECEIVE';else if(B.live&&B.p.z>0)pr='DEFEND!';
 if(pr){o.font=20*u+'px Bangers, Impact';var tw=o.measureText(pr).width+28*u;o.fillStyle=act?'#111':'#fff';o.strokeStyle='#111';o.lineWidth=3*u;o.fillRect(W/2-tw/2,DT+12*u,tw,30*u);o.strokeRect(W/2-tw/2,DT+12*u,tw,30*u);txt(pr,W/2,DT+34*u,20*u,act?'#fff':'#111')}
 if(act&&!swipeMode()){var who=act.actor.b.name+' #'+act.actor.b.num;txt(who,W/2,DT+56*u,13*u,'#555')}
 if(swipeMode()){var hint=act?(act.hint||{serve:'TAP SERVE ON SMALL',block:'TAP ON SMALL',bump:'TAP ON SMALL',set:'SWIPE TO A HITTER',spike:'DRAG · LET GO ON SMALL'}[act.type]):'';
  if(hint)txt(hint,W/2,DT+56*u,16*u,'#d62828','#fff',4*u);
  if(IN.tr&&IN.tr.length){var tn2=performance.now()/1000;while(IN.tr.length&&tn2-IN.tr[0].t>.35)IN.tr.shift();var tr=IN.tr;o.lineCap='round';
   for(var ti=1;ti<tr.length;ti++){var ag=1-(tn2-tr[ti].t)/.35,c0=scr({x:tr[ti-1].x,y:0,z:tr[ti-1].z}),c1=scr({x:tr[ti].x,y:0,z:tr[ti].z});o.strokeStyle='rgba(214,40,40,'+(.9*ag).toFixed(2)+')';o.lineWidth=(2+9*ag)*u;o.beginPath();o.moveTo(c0[0],c0[1]);o.lineTo(c1[0],c1[1]);o.stroke()}}
  var hw0=W*.42,hx0=W/2-hw0/2,hy0=DT+DH-26*u;txt('HYPE',hx0-6*u,hy0+9*u,13*u,'#111',null,0,'right');
  o.fillStyle='#fff';o.fillRect(hx0,hy0,hw0,11*u);o.fillStyle=M.hype>=100?(Math.sin(M.now*12)>0?'#d62828':'#111'):'#111';o.fillRect(hx0,hy0,hw0*M.hype/100,11*u);o.strokeStyle='#111';o.lineWidth=2*u;o.strokeRect(hx0,hy0,hw0,11*u);
  if(act&&green&&SET.fx){var c3=scr(act.type==='spike'&&act.tgtW?{x:act.tgtW.x,y:.2,z:act.tgtW.z}:headW(act.actor));inkText('NOW!',c3[0],c3[1],24*u,cG(),-.06)}

  return}
 /* stick */
 var dpr=W/hud.getBoundingClientRect().width||1,jx=IN.touch?IN.touch.ox*dpr:W*.25,jy=IN.touch?IN.touch.oy*dpr:DT+DH*.6;
 o.fillStyle='rgba(255,255,255,.9)';o.strokeStyle='#111';o.lineWidth=3*u;o.beginPath();o.arc(jx,jy,44*u,0,6.28);o.fill();o.stroke();
 o.setLineDash([4*u,5*u]);o.beginPath();o.moveTo(jx-44*u,jy);o.lineTo(jx+44*u,jy);o.moveTo(jx,jy-44*u);o.lineTo(jx,jy+44*u);o.lineWidth=1.5*u;o.stroke();o.setLineDash([]);
 var aimT=act&&(act.type==='set'||act.type==='spike'||act.type==='serve');
 o.fillStyle='#fff';o.strokeStyle=aimT?'#d62828':'#111';o.lineWidth=3.5*u;o.beginPath();o.arc(jx+s.x*24*u,jy+s.y*24*u,20*u,0,6.28);o.fill();o.stroke();
 var al=null;if(act){if(act.type==='set'){var op=attackOptions(0,act.actor),c=setChoice(),at=c==='left'?op.left:c==='right'?(op.right||op.left):c==='down'?(op.quick||op.left):(op.dump||op.pipe||op.left);al=at?(at.kind==='dump'?'DUMP':(at.kind==='quick'?'QUICK: ':at.kind==='back'?'BACK ROW: ':c==='right'?'RIGHT: ':'LEFT: ')+at.p.b.name):'SET'}
  else if(act.type==='spike')al=s.y<-.5&&Math.abs(s.x)<.6?'AIM: TIP':s.x<-.35?'AIM: LEFT':s.x>.35?'AIM: RIGHT':'AIM: MIDDLE';
  else if(act.type==='serve')al=(s.x<-.35?'LEFT':s.x>.35?'RIGHT':'MIDDLE')+' · '+({jumpserve:'JUMP',topspin:'TOPSPIN',jumpfloat:'JUMP FLOAT',serve:'FLOAT',underhand:'UNDERHAND',skyball:'SKY BALL'}[act.clip]||'')}
 txt(al||'AIM',jx,jy-54*u,(al&&al.length>14?14:17)*u,al?'#d62828':'#888');
 /* button */
 var bxp=W*.75,byp=DT+DH*.6,BRr=46*u,sup=M.hype>=100&&act&&act.type==='spike',lab=act?(act.type==='bump'?'PASS':act.type.toUpperCase()):nxt?(nxt.type==='bump'?'PASS':nxt.type.toUpperCase()):'READY';if(sup)lab='SUPER';if(!act&&M.state==='serve'&&M.server&&isHuman(M.server.team))lab='SERVE';
 o.fillStyle=green?cG():sup?'#d62828':'#fff';o.strokeStyle='#111';o.lineWidth=4*u;o.beginPath();o.arc(bxp,byp,BRr,0,6.28);o.fill();o.stroke();
 if(act){o.strokeStyle=k<w.good?cE():k<w.perf?'#e8a33a':cG();o.lineWidth=5*u;o.beginPath();o.arc(bxp,byp,BRr+lerp(24,5,k)*u,0,6.28);o.stroke()}
 txt(lab,bxp,byp+8*u,(lab.length>5?21:27)*u,green||sup?'#fff':act?'#111':'#999');
 if(act&&green&&SET.fx){var c2=scr(headW(act.actor));inkText('NOW!',c2[0],c2[1],24*u,cG(),-.06)}
 /* hype meter */
 var hw=W*.42,hx=W/2-hw/2,hy=DT+DH-26*u;txt('HYPE',hx-6*u,hy+9*u,13*u,'#111',null,0,'right');
 o.fillStyle='#fff';o.fillRect(hx,hy,hw,11*u);o.fillStyle=M.hype>=100?(Math.sin(M.now*12)>0?'#d62828':'#111'):'#111';o.fillRect(hx,hy,hw*M.hype/100,11*u);o.strokeStyle='#111';o.lineWidth=2*u;o.strokeRect(hx,hy,hw,11*u);
 for(var hi=1;hi<5;hi++){o.fillStyle='#f3f1ec';o.fillRect(hx+hw*hi/5-u,hy,2*u,11*u)}}

/* ===== src/ui.js ===== */
/* ======================================================================
   SCREENS: title, mode select, My Team, settings, pause, game over
   ====================================================================== */
var UI={screen:'sTitle'};
function show(id){UI.screen=id==='sTeam'?'team':id;document.querySelectorAll('.scr').forEach(function(s){s.classList.toggle('hide',s.id!==id)});
 var g=id==='sTeam'?.44:id==='sPause'?GLH:DECK;if(g!==GLH){GLH=g;size()}if(id==='sTeam')teamOpen();if(TM.view==='home'&&id!=='sTitle'){TM.view='body';TM.pose='idle';TM.fr=null}if(id==='sTitle'&&typeof homeHero==='function')homeHero()}
function deckFor(drill){return SET.ctl==='swipe'&&!drill?1:DECK}
function hideScreens(drill){UI.screen='game';document.querySelectorAll('.scr').forEach(function(s){s.classList.add('hide')});var g=deckFor(drill);if(GLH!==g){GLH=g;size()}}
function startMatch(modeKey,lg){M.lg=lg||null;if(!lg&&LGA)lgRestore();hideScreens();$('#pauseBtn').style.display='block';resetMatch('play',modeKey||M.modeKey);autoQ.start()}
function togglePause(){if(M.mode!=='play'&&M.mode!=='drill')return;M.paused=!M.paused;if(M.paused){show('sPause');$('#toBtn').hidden=M.mode==='drill';$('#toBtn').textContent='Timeout ('+M.tos[0]+' left)';$('#toBtn').disabled=!(M.tos[0]>0&&M.state!=='rally')}else hideScreens()}
document.querySelectorAll('[data-go]').forEach(function(b){b.addEventListener('click',function(){SFX.click();show(b.dataset.go)})});
document.querySelectorAll('[data-act]').forEach(function(b){b.addEventListener('click',function(){ac();SFX.click();var a=b.dataset.act;
 if(a==='quick'||a==='exhib'||a==='liga')startMatch(a);else if(a==='restart'){if(M.mode==='drill')startDrill();else startMatch(M.modeKey,M.lg)}else if(a==='resume')togglePause();
 else if(a==='timeout'){if(M.tos[0]>0&&M.state!=='rally'){M.tos[0]--;M.timeoutT=1;M.state='point';M.pointT=M.now;M.nextT=M.now+4.2;M.msg=null;assignPost(1);[0].forEach(function(){onCourt(0).forEach(function(p,i){var a2=i/6*Math.PI*2;p.post={clip:'huddle',x:Math.cos(a2)*.8,z:-4.6+Math.sin(a2)*.8,faceP:new THREE.Vector3(0,0,-4.6),look:new THREE.Vector3(0,.2,-4.6),wander:0,ph:i,lookOn:true}})});stamp('TIMEOUT · '+TN[0],{x:0,y:3,z:-3},{size:26,dur:1.6})}togglePause()}
 else if(a==='quit'&&M.mode==='drill'){endDrill()}
 else if(a==='quit'){$('#pauseBtn').style.display='none';resetMatch('demo');if(M.lg){M.lg=null;lgOpen()}else show('sTitle')}})});
/* settings segments */
function markSeg(sg){var key=sg.dataset.set;sg.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',String(SET[key])===b.dataset.v)})}
document.querySelectorAll('.seg[data-set]').forEach(function(sg){var key=sg.dataset.set;
 sg.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){var v=b.dataset.v;SET[key]=isNaN(+v)?v:+v;if(key==='ctl'&&UI.screen==='game'){var g0=deckFor(M.mode==='drill');if(GLH!==g0){GLH=g0;size()}}if(key==='gfx'&&v!=='auto')applyPreset(v);if(key!=='gfx'&&/res|fps|outl|venue|detail|fx/.test(key))SET.gfx='custom';saveSet();applyGfx();document.querySelectorAll('.seg[data-set]').forEach(markSeg);SFX.click()})});markSeg(sg)});
$('#pauseBtn').addEventListener('click',togglePause);
document.addEventListener('visibilitychange',function(){if(document.hidden&&M.mode==='play'&&!M.paused)togglePause()});
window.onAndroidBack=function(){var vis=[].filter.call(document.querySelectorAll('.scr'),function(s){return !s.classList.contains('hide')})[0];
 if(M.mode==='play'&&!vis){togglePause();return true}if(M.mode==='play'&&vis&&vis.id==='sPause'){togglePause();return true}if(vis&&vis.id!=='sTitle'){show('sTitle');return true}return false};

/* ---------- graphics settings ---------- */
var PRESETS={low:{res:.75,fps:30,outl:1,venue:0,detail:1,fx:0},medium:{res:1,fps:60,outl:1,venue:1,detail:1,fx:1},high:{res:1.25,fps:60,outl:1,venue:1,detail:2,fx:1}};
function applyPreset(n){var p=PRESETS[n];if(!p)return;for(var k in p)SET[k]=p[k];SET.gfx=n}
function applyGfx(){venue.visible=!!SET.venue;floor.visible=!SET.venue;var q=rigQ(0);if(PL.length&&UI.rq!==q){UI.rq=q;PL.forEach(function(p){rebuildPlayer(p,p.b)})}UI.rq=q;setOutlines(!!SET.outl);size()}
var autoQ={t0:0,n:0,on:false,start:function(){if(SET.gfx!=='auto'){this.on=false;return}this.on=true;this.t0=performance.now();this.n=0;this.skip=20},
 tick:function(){if(!this.on)return;if(this.skip>0){this.skip--;this.t0=performance.now();return}this.n++;var e=(performance.now()-this.t0)/1000;if(e>4){var fps=this.n/e;this.on=false;applyPreset(fps<34?'low':fps<52?'medium':'high');SET.gfx='auto';applyGfx();document.querySelectorAll('.seg[data-set]').forEach(markSeg);UI.autoMsg='Auto quality: '+(fps<34?'Low':fps<52?'Medium':'High')+' ('+Math.round(fps)+' fps)'}}};

/* ---------- input ---------- */
function pt(e){var r=hud.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,px:e.clientX-r.left,py:e.clientY-r.top,w:r.width,h:r.height}}
function swFloor(e){var p=pt(e);return floorAt(p.x*2-1,-(2*Math.min(p.y,GLH-.002)/GLH-1))}
hud.addEventListener('pointerdown',function(e){var p=pt(e);e.preventDefault();ac();
 if(swipeMode()&&!M.paused){try{hud.setPointerCapture(e.pointerId)}catch(_){}swipeStart(e);swipeMove(swFloor(e));return}
 var btn=function(){if(M.mode==='drill'){IN.btn=e.pointerId;try{hud.setPointerCapture(e.pointerId)}catch(_){}drillBtn(1)}else press()};
 if(p.y>GLH){if(p.x<.5){IN.touch={id:e.pointerId,ox:cl(p.px,p.w*.12,p.w*.4),oy:cl(p.py,p.h*(GLH+.08),p.h*.92)};IN.tx=IN.ty=0;try{hud.setPointerCapture(e.pointerId)}catch(_){};move(e)}else btn()}
 else btn()});
function move(e){if(IN.sw&&e.pointerId===IN.sw.id){swipeMove(swFloor(e));return}if(!IN.touch||e.pointerId!==IN.touch.id)return;var p=pt(e),r=44*p.w/300,dx=(p.px-IN.touch.ox)/r,dy=(p.py-IN.touch.oy)/r,m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}IN.tx=dx;IN.ty=dy}
hud.addEventListener('pointermove',move);
function ptrUp(e){if(IN.sw&&e.pointerId===IN.sw.id){swipeMove(swFloor(e));swipeEnd(e);return}if(IN.touch&&e.pointerId===IN.touch.id){IN.touch=null;IN.tx=IN.ty=0}if(IN.btn!=null&&e.pointerId===IN.btn){IN.btn=null;drillBtn(0)}}
hud.addEventListener('pointerup',ptrUp);hud.addEventListener('pointercancel',ptrUp);
/* phones can lose the pointerup of a long hold (long-press handling, capture quirks): also watch window + touch events */
addEventListener('pointerup',ptrUp);addEventListener('pointercancel',ptrUp);
function touchUp(e){var r=hud.getBoundingClientRect(),L=false,Rt=false;for(var i=0;i<e.touches.length;i++){var t=e.touches[i],x=(t.clientX-r.left)/r.width,y=(t.clientY-r.top)/r.height;if(y>GLH&&x<.6)L=true;if(x>=.5||y<=GLH)Rt=true}
 if(IN.touch&&!L){IN.touch=null;IN.tx=IN.ty=0}if(M.mode==='drill'&&IN.btn!=null&&!Rt){IN.btn=null;drillBtn(0)}}
addEventListener('touchend',touchUp,{passive:true});addEventListener('touchcancel',touchUp,{passive:true});
hud.addEventListener('contextmenu',function(e){e.preventDefault()});hud.addEventListener('lostpointercapture',ptrUp);
addEventListener('keydown',function(e){if(e.target&&/INPUT/.test(e.target.tagName))return;if(e.code==='Escape'||e.code==='KeyP'){togglePause();return}
 if(e.code==='Space'||e.code==='KeyJ'||e.code==='KeyK'||e.code==='Enter'){if(!e.repeat){if(M.mode==='drill'){IN.keyBtn=true;drillBtn(1)}else press()}e.preventDefault();return}IN.keys[e.code]=true;if(/Arrow/.test(e.code))e.preventDefault()});
addEventListener('keyup',function(e){IN.keys[e.code]=false;if(M.mode==='drill'&&/Space|KeyJ|KeyK|Enter/.test(e.code)){IN.keyBtn=false;drillBtn(0)}});
addEventListener('blur',function(){IN.keys={};IN.keyBtn=false;if(M.mode==='drill'&&IN.btn!=null){IN.btn=null;drillBtn(0)}});

/* ======================================================================
   MY TEAM (cosmetics, kit, attributes) with a live 3D preview
   ====================================================================== */
var pScene=new THREE.Scene();pScene.add(new THREE.HemisphereLight('#ffffff','#9a9a9a',.72));var pdl=new THREE.DirectionalLight('#ffffff',.72);pdl.position.set(-4,8,5);pScene.add(pdl);
var PFL=[];(function(){var f=new THREE.Mesh(new THREE.CircleGeometry(2.2,40),new THREE.MeshBasicMaterial({color:'#ebe7df'}));f.rotation.x=-Math.PI/2;pScene.add(f);var r=new THREE.Mesh(new THREE.RingGeometry(2.17,2.22,48),INK);r.rotation.x=-Math.PI/2;r.position.y=.002;pScene.add(r);PFL.push(f,r)})();
function curB(){return TM.mode==='career'?CAREER.look:BODIES[TM.sel]}
var TM={mode:'team',sel:0,view:'face',pose:'idle',yaw:-20,t:0,C:null,B:{},drag:null,tab:'look'};
var SHOECOLS=[['Kit',''],['White','#ffffff'],['Black','#1c1c1c'],['Gray','#8a8a8a'],['Red','#d62828'],['Orange','#e8762c'],['Yellow','#e9c23a'],['Green','#2e9d5b'],['Blue','#2f62d8'],['Purple','#7a45c2'],['Pink','#e0569a']];
var OPT={shoeCut:[['low','Low-top'],['mid','Mid-top'],['high','High-top']],hair:[['pony','Ponytail'],['bun','Bun'],['bob','Bob'],['twin','Twin tails'],['long','Long'],['spike','Short & spiky'],['mohawk','Mohawk'],['messy','Messy'],['buzz','Buzz cut'],['shag','Messy shag'],['sidepart','Side part'],['knot','Top knot'],['wavy','Wavy flop']],
 eyes:[['round','Dot'],['big','Shiny'],['sharp','Sharp'],['sleepy','Sleepy'],['toon','Wide'],['wink','Wink'],['angry','Angry'],['determined','Focused'],['bored','Bored'],['tired','Tired'],['sad','Sad'],['teary','Teary'],['shocked','Shocked'],['suspicious','Suspicious'],['happy','Happy'],['closed','Closed'],['dizzy','Dizzy']],brows:[['normal','Normal'],['angry','Fierce'],['worried','Worried'],['thick','Thick']],mouth:[['line','Line'],['smile','Smile'],['cat','Cat'],['frown','Frown'],['grin','Toothy grin'],['smirk','Smirk'],['gritted','Gritted'],['nervous','Nervous'],['laugh','Laugh'],['shout','Shout'],['scream','Scream']],
 gear:[['headband','Headband'],['bandana','Bandana'],['wrist','Wristbands'],['tape','Finger tape'],['sleeves','Full arm sleeves'],['forearm','Forearm sleeves'],['calf','Calf sleeves'],['glasses','Sports glasses'],['plaster','Cheek plaster'],['chain','Chain'],['earring','Earrings'],['pads','Knee pads'],['elbow','Elbow pads'],['kneebrace','Knee brace'],['ankle','Ankle braces']],
 handDes:[['blocky','Low-poly'],['cartoon','Cartoon'],['mitten','Mitten'],['glove3','3-finger toon'],['classic','Classic']],
 sockLen:[['ankle','Ankle'],['crew','Crew'],['high','Knee-high']],sockDes:[['plain','Plain'],['stripes','Stripes'],['hoops','Hoops'],['twotone','Two-tone'],['cuff','Cuff band'],['heel','Heel patch']],shoeDes:[['plain','Plain'],['stripe','Side stripe'],['toe','Toe cap'],['heel','Heel cup'],['sole','Contrast sole'],['strap','Strap'],['tip','Toe + heel']]};
var PADKEYS=['pads','elbow','kneebrace','ankle'],COLFIELDS=['handCol','shoeCol','shoeCol2','sockCol','sockCol2','padCol','accCol'];
function previewBuild(){if(TM.C){destroyChar(TM.C);pScene.remove(TM.C.root);pScene.remove(TM.C.shadow);if(TM.C.pony)pScene.remove(TM.C.pony.meshes)}
 RIGQ=Math.max(.75,rigQ(0));var _lk=window.LGK;if(typeof LG!=='undefined'&&LG&&TM.mode==='career')window.LGK=1;var C=buildChar(curB());applyKit(C);window.LGK=_lk;scene.remove(C.shadow);if(C.pony){scene.remove(C.pony.meshes);pScene.add(C.pony.meshes)}pScene.add(C.root);pScene.add(C.shadow);TM.C=C;TM.B={}}
function teamB(){var id=TM.mode==="career"&&TM.pose==="idle"?"stand":TM.pose;if(!TM.B[id])TM.B[id]=bake(TM.C,clipById(id));return TM.B[id]}
function teamOpen(){if(!TM.C)previewBuild();renderRoster()}
function rebuildMine(i){if(TM.mode==='career'){saveCareer();previewBuild();renderRoster();return}var b=BODIES[i];saveTeam();previewBuild();var p=TEAM[0].filter(function(q){return q.b.id===b.id})[0];if(p)rebuildPlayer(p,b);renderRoster()}
function renderRoster(){var car=TM.mode==='career';if($('#attrs').parentNode.id!=='tp_attr')$('#tp_attr').appendChild($('#attrs'));$('#crPanel').hidden=!car;['#roster','#tTabsRow','.tform','#teamNote'].forEach(function(q){$(q).hidden=car});$('#tNext').hidden=true;$('#tBack').dataset.back=car?(CAREER.created?'sCareer':'sMode'):'sTitle';if(car){renderCreator();return}document.querySelectorAll('#tView button').forEach(function(y){y.classList.toggle('on',y.dataset.v===TM.view)});$('#roster').innerHTML=BODIES.map(function(b,i){return '<button class="chip'+(i===TM.sel?' on':'')+'" data-i="'+i+'">'+b.name+' #'+b.num+'<small>'+b.pos+'</small></button>'}).join('');
 document.querySelectorAll('#tTabs button').forEach(function(x){x.classList.toggle('on',x.dataset.v===TM.tab)});document.querySelectorAll('.tpage').forEach(function(pg){pg.hidden=pg.id!=='tp_'+TM.tab});renderForm();renderKit();renderAttrs()}
function renderForm(){var b=curB();$('#fName').value=b.name;$('#fNum').value=b.num;$('#tRole').textContent=b.role;
 document.querySelectorAll('.tform .opts[data-k]').forEach(function(el){var k=el.dataset.k,html='';
  if(k==='hairC')html=HAIRC.map(function(c,i){return '<button aria-label="Hair colour '+(i+1)+'" style="background:'+c+'" data-v="'+i+'" class="'+((b.hairC||0)===i?'on':'')+'"></button>'}).join('');
  else if(k==='shoeCol')html=SHOECOLS.map(function(c){var cur=b.shoeCol||'';return '<button aria-label="'+c[0]+' shoes" title="'+c[0]+'" style="background:'+(c[1]||'repeating-linear-gradient(45deg,#fff 0 4px,#111 4px 8px)')+'" data-v="'+c[1]+'" class="'+(cur===c[1]?'on':'')+'"></button>'}).join('');
  else if(k==='skin')html=SKINS.map(function(c,i){return '<button aria-label="Skin tone '+(i+1)+'" style="background:'+c+'" data-v="'+i+'" class="'+((b.skin||0)===i?'on':'')+'"></button>'}).join('');
  else if(k==='gear')html=OPT.gear.map(function(o){var on=o[0]==='pads'?b.pads:o[0]==='sleeves'?b.sleeves:(b.acc||{})[o[0]];return '<button data-v="'+o[0]+'" class="'+(on?'on':'')+'">'+o[1]+'</button>'}).join('');
  else html=OPT[k].map(function(o){var cur=b[k]||OPT[k][0][0];return '<button data-v="'+o[0]+'" class="'+(cur===o[0]?'on':'')+'">'+o[1]+'</button>'}).join('');
  el.innerHTML=html})}
$('#roster').addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;TM.sel=+x.dataset.i;previewBuild();renderRoster();SFX.click()});
$('#tTabs').addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;TM.tab=x.dataset.v;if(TM.tab==='attr'||TM.tab==='kit')TM.view='body';renderRoster();SFX.click()});
document.querySelector('.tform').addEventListener('click',function(e){var x=e.target.closest('.opts[data-k] button');if(!x)return;var k=x.parentNode.dataset.k,b=curB(),v=x.dataset.v;
 if(k==='gear'){if(v==='pads')b.pads=b.pads?0:1;else if(v==='sleeves')b.sleeves=b.sleeves?0:1;else{b.acc=Object.assign({},b.acc);b.acc[v]=b.acc[v]?0:1}}
 else if(k==='hairC'||k==='skin')b[k]=+v;else if(k==='shoeCol')b.shoeCol=v||null;else b[k]=v;if(k==='shoeCut'||k==='shoeCol')TM.view='feet';else if(k!=='gear')TM.view='face';rebuildMine(TM.sel)});
var nameT;$('#fName').addEventListener('input',function(){var v=this.value.replace(/[<>&"]/g,'').slice(0,12);if(!v.trim())return;curB().name=v;clearTimeout(nameT);nameT=setTimeout(function(){rebuildMine(TM.sel)},300)});
$('#fNum').addEventListener('change',function(){var n=cl(Math.round(+this.value||0),0,99);this.value=n;curB().num=n;rebuildMine(TM.sel)});
$('#tView').addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;TM.view=x.dataset.v;document.querySelectorAll('#tView button').forEach(function(y){y.classList.toggle('on',y===x)})});
$('#tPose').addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;TM.pose=x.dataset.v;TM.t=0;document.querySelectorAll('#tPose button').forEach(function(y){y.classList.toggle('on',y===x)});if(TM.C.pony)TM.C.pony.init=false});
$('#tRand').addEventListener('click',function(){var b=curB(),pk=function(a){return a[Math.floor(Math.random()*a.length)][0]};b.hair=pk(OPT.hair);b.eyes=pk(OPT.eyes);b.brows=pk(OPT.brows);b.mouth=pk(OPT.mouth);b.hairC=Math.random()<.5?0:Math.floor(Math.random()*HAIRC.length);b.skin=Math.floor(Math.random()*4);
 b.acc={};['headband','wrist','glasses','plaster','ankle'].forEach(function(g){if(Math.random()<.3)b.acc[g]=1});b.shoeCut=pk(OPT.shoeCut);b.shoeCol=Math.random()<.5?null:pick(SHOECOLS.slice(1))[1];rebuildMine(TM.sel)});
$('#tReset').addEventListener('click',function(){if(TM.mode==='career'){careerResetLook();return}var b=curB(),d=DEFAULTS[b.id];FIELDS.forEach(function(f){if(f!=='stats'&&f!=='sp')b[f]=d[f]===null?(f==='shoeCol'?null:b[f]):JSON.parse(JSON.stringify(d[f]))});rebuildMine(TM.sel)});
/* team kit accent */
var KSEL=0;
function renderKit(){var K=KITSET[KSEL],h='<h4>Team kit <small>uniform accent colour</small></h4>';
 h+='<div class="row"><div class="seg" id="kitTeam"><button data-v="0" class="'+(KSEL===0?'on':'')+'">Mapayapa</button><button data-v="1" class="'+(KSEL===1?'on':'')+'">San Roque</button></div></div>';
 h+='<div class="row"><span class="lbl">Accent</span><div class="opts sw" id="kitCol"><button data-v="none" class="'+(K.on?'':'on')+'" aria-label="No accent" style="background:'+(KSEL?'#1c1c1c':'#fff')+';color:'+(KSEL?'#fff':'#111')+'">∅</button>'+
  ACCOLS.map(function(c){return '<button data-v="'+c[1]+'" aria-label="'+c[0]+'" title="'+c[0]+'" style="background:'+c[1]+'" class="'+(K.on&&K.col===c[1]?'on':'')+'"></button>'}).join('')+'</div></div>';
 h+='<div class="row"><span class="lbl">Applies to</span><div class="opts" id="kitParts">'+[['trim','Collar + hem'],['num','Numbers'],['shorts','Shorts'],['gear','Pads + sleeves']].map(function(p){return '<button data-v="'+p[0]+'" class="'+(K.parts[p[0]]?'on':'')+'">'+p[1]+'</button>'}).join('')+'</div></div>';
 $('#kitPanel').innerHTML=h}
$('#kitPanel').addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;var K=KITSET[KSEL];
 if(x.parentNode.id==='kitTeam')KSEL=+x.dataset.v;else if(x.parentNode.id==='kitCol'){if(x.dataset.v==='none')K.on=0;else{K.on=1;K.col=x.dataset.v}}else if(x.parentNode.id==='kitParts'){K.parts[x.dataset.v]=K.parts[x.dataset.v]?0:1;K.on=1}
 saveKit();ALL.forEach(applyKit);renderKit();SFX.click()});
/* attributes (2K-style chevrons) */
function renderAttrs(){var b=curB(),cap=TM.mode==='career'?POSCAPS[CAREER.pos]||{}:CAPS[b.id]||{},sts=b.stats,ovr=0;STATS.forEach(function(k){ovr+=sts[k[0]]});ovr=Math.round(ovr/STATS.length*10);
 var h='<h4>Attributes · '+b.name+' <small>OVR '+ovr+' · '+b.sp+' skill points</small></h4>';
 STATS.forEach(function(k){var v=sts[k[0]],c=cap[k[0]]||10,n=Math.round(v*2),cn=Math.round(c*2),ch='';
  for(var i=0;i<20;i++)ch+='<i class="chev'+(i<n?' f':i===n&&n<cn&&b.sp>0?' n':i>=cn?' cap':'')+'"></i>';if(c<10)ch+='<span class="cap-m" title="Position cap">›</span>';
  h+='<div class="arow"><span class="an">'+k[1]+'</span><div class="chevs" aria-label="'+k[1]+' '+v+' of 10">'+ch+'</div><span class="av">'+v.toFixed(1).replace('.0','')+'</span><span class="pm"><button data-k="'+k[0]+'" data-d="-1" aria-label="Lower '+k[1]+'"'+(v<=1?' disabled':'')+'>−</button><button data-k="'+k[0]+'" data-d="1" aria-label="Raise '+k[1]+'"'+(v>=c||b.sp<=0?' disabled':'')+'>+</button></span></div>';
  if(UNLOCK[k[0]])h+='<div class="unl">'+UNLOCK[k[0]].map(function(u){var ok=v>=u[0];return '<span class="'+(ok?'':'lk')+'">'+(ok?'':'🔒 ')+u[1]+(ok?'':' · '+u[0])+'</span>'}).join('')+'</div>'});
 h+='<div class="row" style="justify-content:flex-end"><button class="chip" id="spReset">Reset attributes</button></div>';$('#attrs').innerHTML=h}
$('#attrs').addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;var b=curB();
 if(x.id==='spReset'){if(TM.mode==='career'){careerResetStats()}else{b.stats=Object.assign({},BASE_STATS[b.id]);b.sp=SP_START;saveTeam()}renderAttrs();return}
 var k=x.dataset.k,d=+x.dataset.d,c=(TM.mode==='career'?POSCAPS[CAREER.pos]||{}:CAPS[b.id]||{})[k]||10,v=b.stats[k];
 if(d>0&&b.sp>0&&v<c){b.stats[k]=Math.min(c,v+.5);b.sp--}else if(d<0&&v>1){b.stats[k]=v-.5;b.sp++}b.stats=Object.assign({},b.stats);if(TM.mode==='career')saveCareer();else saveTeam();renderAttrs();SFX.click()});
/* drag to spin the preview */
$('#teamTop').addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;TM.drag={x:e.clientX,yaw:TM.yaw};try{this.setPointerCapture(e.pointerId)}catch(_){}});
$('#teamTop').addEventListener('pointermove',function(e){if(TM.drag)TM.yaw=TM.drag.yaw-(e.clientX-TM.drag.x)*.5});
['pointerup','pointercancel'].forEach(function(ev){$('#teamTop').addEventListener(ev,function(){TM.drag=null})});
function renderTeamPreview(dt){var C=TM.C;if(!C)return;var B=teamB();TM.t=(TM.t+dt)%(B.dur+(B.clip.loop?0:.6));evalB(C,B,Math.min(TM.t,B.dur));C.root.position.x=0;C.root.position.z=0;C.root.updateMatrixWorld(true);
 C.shadow.position.set(0,.004,0);ponyStep(C,dt);
 var hands=TM.view==='hands',home=TM.view==='home';try{roomShow(home&&!!HR.g);if(home)roomUpdate(dt)}catch(e){}var face=TM.view==='face',feet=TM.view==='feet',tg;C.J.head.getWorldPosition(tmpV);
 if(face)tg=tmpV.clone().add(new THREE.Vector3(0,.09,0));else if(feet)tg=new THREE.Vector3(0,.16,.05);else if(hands){C.J.wrL.getWorldPosition(tmpV);tg=tmpV.clone().add(new THREE.Vector3(0,.07*C.H,0))}else if(home)tg=new THREE.Vector3(.2,C.H*.56,0);else tg=new THREE.Vector3(0,C.H*.5+Math.max(0,C.J.pelvis.position.y-C.standHip),0);
 var pt=(face?4:feet?14:hands?10:home?5:8),dt2=face?1.0:feet?1.7:hands?.9:home?C.H*4.3:C.H*2.3,now=performance.now();if(!TM.tgt||TM.lv==null){TM.tgt=tg.clone();TM.cp=pt;TM.cd=dt2;TM.lv=TM.view}
 if(TM.view!==TM.lv){TM.lv=TM.view;TM.fr={t:TM.tgt.clone(),p:TM.cp,d:TM.cd};TM.tw0=now}
 var u=TM.fr?cl((now-TM.tw0)/550,0,1):1;u=u*u*(3-2*u);if(u>=1)TM.fr=null;
 if(TM.fr){TM.tgt.copy(TM.fr.t).lerp(tg,u);TM.cp=TM.fr.p+(pt-TM.fr.p)*u;TM.cd=TM.fr.d+(dt2-TM.fr.d)*u}else{TM.tgt.copy(tg);TM.cp=pt;TM.cd=dt2}var yaw=(TM.yaw+(hands?75:0))*D2R,pit=TM.cp*D2R,dist=TM.cd;
 cam.fov=home?40:30;cam.position.set(TM.tgt.x+Math.sin(yaw)*Math.cos(pit)*dist,TM.tgt.y+Math.sin(pit)*dist,TM.tgt.z+Math.cos(yaw)*Math.cos(pit)*dist);cam.lookAt(TM.tgt);cam.updateProjectionMatrix();R.render(pScene,cam)}

/* ---------- version + over-the-air updates (Android shell) ---------- */
function updInfo(){try{return window.AndroidApp&&AndroidApp.updateInfo?JSON.parse(AndroidApp.updateInfo()):null}catch(e){return null}}
function renderVersion(){var i=updInfo(),el=$('#verLine'),msg='v'+GAME_VERSION+' · build '+GAME_BUILD;
 if(i){var st=i.status||'';if(/^ready/.test(st)&&UI.screen==='sTitle'&&M.mode!=='play'){var n0=$('#updNote');if(n0.classList.contains('hide'))SFX.dialog();n0.innerHTML='<b>Update downloaded.</b> <button class="chip" id="rsNow">Restart now</button>';n0.classList.remove('hide');$('#rsNow').onclick=function(){try{AndroidApp.restartGame()}catch(e){}};el.textContent='v'+GAME_VERSION+' · build '+GAME_BUILD;return}msg+=st==='latest'?' · up to date':/^ready/.test(st)?' · update ready, restart the game':st==='downloading'?' · downloading update…':st==='offline'?' · offline':''}
 el.textContent=msg;
 var n=$('#updNote');n.classList.add('hide');if(!i)return;
 if(/^updated/.test(i.note)){n.innerHTML='<b>Updated to v'+GAME_VERSION+'!</b>';n.classList.remove('hide');setTimeout(function(){try{AndroidApp.clearNote()}catch(e){}},4000)}
 else if(/^rolledback/.test(i.note)){n.innerHTML='An update failed to start, so the previous version is back.';n.classList.remove('hide');try{AndroidApp.clearNote()}catch(e){}}
 if(i.shellUrl){n.innerHTML=(i.shellNeeded?'<b>Please update the app</b> to get the latest game.':'A new app version is available.')+' <button class="chip" id="getApk">Download</button>';n.classList.remove('hide');$('#getApk').onclick=function(){try{AndroidApp.openUrl(i.shellUrl)}catch(e){}}}}
renderVersion();setTimeout(renderVersion,6000);setTimeout(renderVersion,20000);
try{if(window.AndroidApp&&AndroidApp.gameReady)AndroidApp.gameReady()}catch(e){}

/* ---------- player profile (first launch) + the MyLiga jersey ---------- */
var PROFILE=null;try{PROFILE=JSON.parse(localStorage.getItem('palo.profile.v1')||'null')}catch(e){}
function jerseySVG(name,num,col,ink){col=col||'#7a1f2b';ink=ink||'#fff';var n=String(name||'').toUpperCase().slice(0,10),fs=n.length>7?11:n.length>5?13:15,x=String(num==null||num===''?'':num);
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 10l-24 14 9 20 11-6v52h48V38l11 6 9-20-24-14c-3 7-11 11-20 11s-17-4-20-11z" fill="'+col+'" stroke="#111" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M30 10c3 7 11 11 20 11s17-4 20-11" fill="none" stroke="'+ink+'" stroke-width="4"/><path d="M6 24l9 20M94 24l-9 20" stroke="'+ink+'" stroke-width="3"/>'+
  '<text x="50" y="40" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="'+fs+'" fill="'+ink+'" letter-spacing="1">'+n.replace(/[<>&"]/g,'')+'</text>'+
  '<text x="50" y="80" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="38" fill="'+ink+'" stroke="#111" stroke-width="1.5">'+x+'</text></svg>'}
function renderJersey(){var p=PROFILE||{name:'',num:''};$('#jerseyIco').innerHTML=jerseySVG(p.name||'YOU',p.num===''?'?':p.num)}
function welcomePreview(){$('#jerseyPrev').innerHTML=jerseySVG($('#wName').value||'NAME',$('#wNum').value===''?'?':cl(Math.round(+$('#wNum').value),0,99))}
['wName','wNum'].forEach(function(id){$('#'+id).addEventListener('input',welcomePreview)});
$('#wGo').addEventListener('click',function(){var n=$('#wName').value.replace(/[<>&"]/g,'').trim().slice(0,10),num=$('#wNum').value;
 if(!n){$('#wName').focus();$('#wName').style.borderColor='#d62828';return}if(num===''||isNaN(+num)){$('#wNum').focus();$('#wNum').style.borderColor='#d62828';return}
 PROFILE={name:n,num:cl(Math.round(+num),0,99)};try{localStorage.setItem('palo.profile.v1',JSON.stringify(PROFILE))}catch(e){}ac();SFX.click();renderJersey();show('sTitle');if(typeof homeRender==='function')homeRender()});
renderJersey();if(!PROFILE){welcomePreview();show('sWelcome')}

/* Classic expands in place to Fast / Long */
$('#classicBtn').addEventListener('click',function(){var o=$('#classicOpts'),open=o.classList.contains('hide');o.classList.toggle('hide',!open);this.setAttribute('aria-expanded',open?'true':'false');ac();SFX.click()});
document.querySelectorAll('[data-go="sMode"]').forEach(function(b){b.addEventListener('click',function(){$('#classicOpts').classList.add('hide');$('#classicBtn').setAttribute('aria-expanded','false')})});

/* ---------- camera tuner (Settings -> Tune camera): live sliders on the demo scene, saved per angle, "Copy" gives the values as JSON ---------- */
(function(){var F=[['x','X  (left / right)',-20,20,.1],['y','Y  (height)',2,26,.1],['z','Z  (distance back)',-26,-4,.1],['fov','Zoom (lower = closer)',28,85,.5],['lookY','Tilt (aim up / down)',-6,8,.1],['lookZ','Aim far / near',-8,14,.1],['aimX','Aim left / right',-10,10,.1],['svX','Serve X',-10,10,.1],['svY','Serve Y',1,14,.1],['svZ','Serve Z',-14,0,.1],['svFov','Serve zoom',28,85,.5],['svLY','Serve tilt (up / down)',-4,6,.1],['svLZ','Serve aim far / near',0,16,.1],['svAX','Serve aim left / right',-10,10,.1]],ALL=['x','y','z','fov','lookY','lookZ','lookX','posX','followZ','lookFollowZ','aimX','svAX','svX','svY','svZ','svFov','svLX','svLY','svLZ'];
 var box=null;function key(){return CAM.__k||'std'}
 function save(n,v){var k=key();SET.camUser2=SET.camUser2||{};SET.camUser2[k]=SET.camUser2[k]||{};SET.camUser2[k][n]=v;CAM[n]=v;saveSet()}
 function json(){var o={};ALL.forEach(function(n){o[n]=+(+(CAM[n]||0)).toFixed(3)});o.lookY=+(CAM.lookY+CAM.y-CAMD.y).toFixed(3);o.lookZ=+(CAM.lookZ+CAM.z-CAMD.z).toFixed(3);o.aimX=+((CAM.aimX||0)+CAM.x-CAMD.x).toFixed(3);o.svLY=+(CAM.svLY+CAM.svY-CAMD.svY).toFixed(3);o.svLZ=+(CAM.svLZ+CAM.svZ-CAMD.svZ).toFixed(3);o.svAX=+((CAM.svAX||0)+(CAM.svX||0)-CAMD.svX).toFixed(3);o.serve=CAM.serve;return JSON.stringify({preset:key(),cam:o})}
 function build(){if(box)box.remove();box=document.createElement('div');var aw=Math.min(innerWidth,innerHeight*9/19.5),sp=(innerWidth-aw)/2;/* on a wide screen the panel sits beside the phone-shaped court so the whole court stays visible; on a phone it is a see-through sheet */
  if(sp>=300)box.style.cssText='position:fixed;left:'+(innerWidth/2+aw/2+10)+'px;top:10px;bottom:10px;width:'+Math.min(380,sp-20)+'px;overflow:auto;background:rgba(255,255,255,.97);border:4px solid #111;padding:8px 10px;z-index:60;font:13px Bangers,Impact,sans-serif;touch-action:pan-y';
  else box.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:34vh;overflow:auto;background:rgba(255,255,255,.7);border-top:4px solid #111;padding:8px 10px;z-index:60;font:13px Bangers,Impact,sans-serif;touch-action:pan-y';
  var h='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">';['std','corner'].forEach(function(p){h+='<button data-p="'+p+'" style="padding:4px 8px;border:3px solid #111;background:'+(key()===p?'#d62828;color:#fff':'#fff')+'">'+p+'</button>'});  h+='<button id="ctPrev" style="padding:4px 8px;border:3px solid #111;background:'+(window.CAMPREV?'#d62828;color:#fff':'#fff')+'">serve view</button></div>';
  F.forEach(function(f){h+='<label style="display:flex;align-items:center;gap:6px;margin:2px 0"><span style="width:44%">'+f[1]+'</span><input type="range" data-n="'+f[0]+'" min="'+f[2]+'" max="'+f[3]+'" step="'+f[4]+'" value="'+(CAM[f[0]]||0)+'" style="flex:1"><b data-v="'+f[0]+'" style="width:38px;text-align:right">'+(+(CAM[f[0]]||0)).toFixed(2)+'</b></label>'});
  h+='<div style="display:flex;gap:6px;margin-top:6px"><button id="ctCopy" style="flex:1;padding:6px;border:3px solid #111">Copy values</button><button id="ctReset" style="flex:1;padding:6px;border:3px solid #111">Reset this angle</button><button id="ctDone" style="flex:1;padding:6px;border:3px solid #111;background:#111;color:#fff">Done</button></div><textarea id="ctOut" readonly rows="2" style="width:100%;margin-top:6px;font:11px monospace"></textarea>';
  box.innerHTML=h;document.body.appendChild(box);
  box.querySelectorAll('input[type=range]').forEach(function(r){r.addEventListener('input',function(){var v=+r.value;save(r.dataset.n,v);box.querySelector('[data-v="'+r.dataset.n+'"]').textContent=v.toFixed(2);box.querySelector('#ctOut').value=json()})});
  box.querySelectorAll('[data-p]').forEach(function(b){b.addEventListener('click',function(){SET.cam=b.dataset.p;saveSet();CAM.__k=null;camPreset();build()})});
  box.querySelector('#ctPrev').addEventListener('click',function(){window.CAMPREV=!window.CAMPREV;build()});
  
  box.querySelector('#ctReset').addEventListener('click',function(){if(SET.camUser2)delete SET.camUser2[key()];saveSet();CAM.__k=null;camPreset();build()});
  box.querySelector('#ctCopy').addEventListener('click',function(){var t=json(),o=box.querySelector('#ctOut');o.value=t;o.select();try{navigator.clipboard.writeText(t)}catch(e){try{document.execCommand('copy')}catch(_){}}SFX.click()});
  box.querySelector('#ctOut').value=json()}
 addEventListener('resize',function(){if(box&&box.parentNode)build()});
 function openTune(){document.querySelectorAll('.scr').forEach(function(s){s.classList.add('hide')});window.CAMTOOL=1;var g=deckFor(false);if(GLH!==g){GLH=g;size()}CAM.__k=null;camPreset();build()}
 $('#camTuneBtn').addEventListener('click',function(){SFX.click();openTune()});
 if(window.AUTOTUNE)setTimeout(openTune,400);
 function close(){if(box){box.remove();box=null}window.CAMTOOL=0;window.CAMPREV=0;show('sSet')}
 document.addEventListener('click',function(e){if(e.target&&e.target.id==='ctDone')close()});
})();

/* ---------- formation plays: a strip under the court in swipe mode picks who runs which lane for our next attack (drawn like a playbook card) ---------- */
(function(){var box=$('#plays'),shown=false,CO={OH:'#d62828',MB:'#111',OPP:'#2f5fc4'},ST={OH:[16,48],MB:[45,48],OPP:[74,48]};
 /* runs: role -> where it ends up at the net */
 var PL=[['std','STANDARD',{OH:[16,22],MB:[45,26],OPP:[74,22]}],['decoy','DECOY',{OH:[16,22],MB:[45,26],OPP:[74,22]},'MB'],['pipe','PIPE',{OH:[45,36],MB:[45,24],OPP:[74,22]},'MB',{OH:[14,58]}]];
 function icon(run,fake,from){from=from||{};var s='<svg viewBox="0 0 90 70" preserveAspectRatio="xMidYMid meet"><defs>';
  ['OH','MB','OPP'].forEach(function(r){s+='<marker id="ah'+r+'" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0L8,4L0,8z" fill="'+CO[r]+'"/></marker>'});
  s+='</defs><rect x="0" y="0" width="90" height="70" fill="#f3f1ec"/><line x1="4" y1="9" x2="86" y2="9" stroke="#111" stroke-width="3"/><line x1="4" y1="66" x2="86" y2="66" stroke="#bbb" stroke-width="1" stroke-dasharray="3 3"/>';
  ['OH','MB','OPP'].forEach(function(r){var a=from[r]||ST[r],b=run[r],straight=a[0]===b[0];
   s+='<path d="M'+a[0]+','+a[1]+(straight?' L':' Q'+((a[0]+b[0])/2)+','+(a[1]+2)+' ')+b[0]+','+b[1]+'" fill="none" stroke="'+CO[r]+'" stroke-width="2" stroke-linecap="round"'+(fake===r?' stroke-dasharray="3 2.4"':'')+' marker-end="url(#ah'+r+')"/>'});
  ['OH','MB','OPP'].forEach(function(r){var a=from[r]||ST[r];s+='<circle cx="'+a[0]+'" cy="'+a[1]+'" r="6.5" fill="#fff" stroke="'+CO[r]+'" stroke-width="2.4"/><text x="'+a[0]+'" y="'+(a[1]+2.6)+'" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="7.5" fill="'+CO[r]+'">'+r+'</text>'});
  s+='<circle cx="58" cy="62" r="4.5" fill="#888"/><text x="58" y="64.4" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="6.5" fill="#fff">S</text></svg>';return s}
 box.innerHTML='<span class="pl">PLAYS</span>'+PL.map(function(q){return '<button data-k="'+q[0]+'" aria-label="'+q[1]+'">'+icon(q[2],q[3],q[4])+'<b>'+q[1]+'</b></button>'}).join('');
 function mark(){box.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.k===PLAYK)})}
 box.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){PLAYK=b.dataset.k;mark();SFX.click()});b.addEventListener('pointerdown',function(e){e.stopPropagation()})});
 mark();window.setPlays=function(on){if(on!==shown){shown=on;box.style.display=on?'flex':'none';if(on)mark()}}})();

/* ---------- serve button (swipe mode): AIM -> drag to place the target, let go to start the serve -> SERVE -> tap on the small ring ---------- */
(function(){var b=$('#sv'),lab=b.querySelector('span'),mode=null,drag=null,green=false;
 function css(c){var r=hud.getBoundingClientRect(),k=r.width/hud.width;return [r.left+c[0]*k,r.top+c[1]*k]}
 function aimAt(cx,cy){var r=hud.getBoundingClientRect(),px=(cx-r.left)/r.width,py=(cy-r.top)/r.height,w=floorAt(px*2-1,-(2*Math.min(py,GLH-.002)/GLH-1));if(w&&w.z>1&&M.serveAim){M.serveAim.x=cl(w.x,-4.2,4.2);M.serveAim.z=cl(w.z,1.6,8.6)}}
 window.svRect=function(){var r=b.getBoundingClientRect();return {cx:r.left+r.width/2,cy:r.top+r.height/2,r:r.width/2}};
 window.setSv=function(m){if(m!==mode){mode=m;b.style.display=m==='aim'?'flex':'none';b.classList.toggle('aim',m==='aim');lab.textContent=m==='aim'?'AIM':'';if(m!=='aim'){drag=null;M.svHold=0}}
  if(!m&&green){green=false;b.classList.remove('green')}updateKit(m==='aim')};
 var kb=$('#svk'),kkey='';
 function updateKit(on){if(!on||!M.server){if(kkey){kb.style.display='none';kkey=''}return}var sv=M.server,kit=serveKit(sv),cur=serveClip(sv),key=sv.b.id+kit.join()+cur;if(key===kkey)return;kkey=key;kb.style.display='flex';kb.innerHTML='';
  kit.forEach(function(c){var x=document.createElement('button');x.className=c===cur?'on':'';var bt=Object.keys(RTYPES).filter(function(k){return RTYPES[k].weak===SVFAM[c]})[0];x.innerHTML=SVNAME[c]+'<small>'+FAMN[SVFAM[c]]+' › '+RTYPES[bt].n+'</small>';x.addEventListener('pointerdown',function(e){e.stopPropagation()});x.addEventListener('click',function(e){e.stopPropagation();pickServe(c);SFX.click&&SFX.click();kkey=''});kb.appendChild(x)})}
 window.svGreen=function(g){if(g!==green){green=g;b.classList.toggle('green',g)}};
 b.addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();
  if(mode==='aim'){try{b.setPointerCapture(e.pointerId)}catch(_){}var c=M.serveAim?css(scr({x:M.serveAim.x,y:0,z:M.serveAim.z})):[e.clientX,e.clientY-120];drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,bx:c[0],by:c[1]};M.svHold=1;M.svT0=M.now;SFX.click()}
});
 b.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;aimAt(drag.bx+(e.clientX-drag.x0)*1.1,drag.by+(e.clientY-drag.y0)*1.1)});
 function end(e){if(!drag||e.pointerId!==drag.id)return;drag=null;if(mode==='aim'&&!M.serveQ&&!M.pend.length){M.serveK=svK();M.svHold=0;M.serveQ=1;vib(10);SFX.click()}else M.svHold=0}
 b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end)})();

/* ===== src/career.js ===== */
/* ======================================================================
   MYLIGA — your player's career.  Creation flow: look > position > barangay > hub
   ====================================================================== */
var POSDEF={
 OH:{name:'Outside Hitter',short:'OH',desc:'Attacks from the left, passes serves. The busiest player on the court.',
  base:{serve:5,spike:6,jump:6,pass:5.5,dig:5,block:4.5,set:3,speed:6,read:5,stamina:6,clutch:5},key:['spike','pass','jump']},
 OPP:{name:'Opposite',short:'OPP',desc:'The big scorer on the right side. Hits hard, blocks the other team\'s best hitter.',
  base:{serve:5.5,spike:6.5,jump:6,pass:3.5,dig:4,block:5.5,set:2.5,speed:5,read:5,stamina:5.5,clutch:5.5},key:['spike','block','serve']},
 MB:{name:'Middle Blocker',short:'MB',desc:'Lives at the net. Quick attacks and the most blocks.',
  base:{serve:4,spike:5.5,jump:6.5,pass:2.5,dig:3,block:6.5,set:2,speed:4.5,read:5.5,stamina:5,clutch:5},key:['block','jump','read']},
 S:{name:'Setter',short:'S',desc:'Touches the ball every rally and decides who attacks. The brain of the team.',
  base:{serve:5,spike:3.5,jump:5,pass:4.5,dig:4.5,block:4,set:7,speed:6,read:6.5,stamina:6,clutch:5.5},key:['set','read','speed']},
 L:{name:'Libero',short:'L',desc:'Back-row defender in a different jersey. Digs everything, never attacks.',
  base:{serve:3,spike:1.5,jump:3,pass:7,dig:7.5,block:1,set:4.5,speed:7,read:6.5,stamina:7,clutch:5},key:['dig','pass','speed']}};
var POSCAPS={OH:{},OPP:{pass:8},MB:{pass:6,dig:6,speed:7},S:{spike:7,block:7},L:{spike:3,block:2,jump:6}};
var STARTERS={OH:2,OPP:1,MB:2,S:1,L:1};
/* barangays: team ratings (out of 10) and the players already at each position (their OVR) */
var BRGYS=[
 {id:'mapayapa',name:'Brgy. Mapayapa',spec:'Balanced',tag:'Underdogs with heart. Hanz runs the offence.',stars:3,col:'#ffffff',ink:'#111111',kit:{team:0},
  r:{Serve:6,Attack:6,Block:6,Receive:6,Defense:6,Setting:6.5},depth:{OH:[55,49],OPP:[52],MB:[56,50],S:[58],L:[53]},bonus:1.15},
 {id:'sanroque',name:'Brgy. San Roque',spec:'Blocking',tag:'Tall, strict and stubborn at the net.',stars:3,col:'#1c1c1c',ink:'#ffffff',kit:{team:1},
  r:{Serve:5.5,Attack:6,Block:8,Receive:5,Defense:5.5,Setting:6},depth:{OH:[54,51],OPP:[55],MB:[62,59],S:[50],L:[46]},bonus:1.15},
 {id:'pagasa',name:'Brgy. Bagong Pag-asa',spec:'Receiving',tag:'Scrappy diggers who never let the ball drop. Needs a hitter.',stars:2,col:'#2e9d5b',ink:'#ffffff',kit:{team:0,kitOv:{jersey:'#2e9d5b',num:'#ffffff',trim:'#ffffff'}},
  r:{Serve:5,Attack:4.5,Block:5,Receive:8,Defense:8,Setting:6},depth:{OH:[47],OPP:[45],MB:[50,46],S:[53],L:[60,57]},bonus:1.3},
 {id:'malaya',name:'Brgy. Malaya',spec:'Attacking',tag:'Jump servers and big hitters. Flashy, and a lot of errors.',stars:4,col:'#2f62d8',ink:'#ffffff',kit:{team:0,kitOv:{jersey:'#2f62d8',num:'#ffffff',trim:'#111111'}},
  r:{Serve:8,Attack:8,Block:6,Receive:4.5,Defense:5,Setting:6},depth:{OH:[60,57],OPP:[62],MB:[49,44],S:[54],L:[46]},bonus:1}];
var STAGES=['Barangay Liga','Municipal Cup','Provincial Meet','College League','Pro League','National Team Tryouts'];
var CAREER=null;
function loadCareer(){try{CAREER=JSON.parse(localStorage.getItem('palo.career.v1')||'null')}catch(e){CAREER=null}}
function saveCareer(){if(!CAREER)return;try{localStorage.setItem('palo.career.v1',JSON.stringify(CAREER))}catch(e){}}
loadCareer();
function bodyTemplate(sex,H){var src=BODIES.filter(function(b){return b.id===(sex==='f'?'tala':'jun')})[0],o={};
 ['sh','hip','waist','rib','chest','limb','arm','sex'].forEach(function(k){o[k]=src[k]});o.H=H;return o}
function newCareer(){var p=PROFILE||{name:'Player',num:7},look=Object.assign(bodyTemplate('m',1.80),{id:'career',name:p.name,num:p.num,role:'Rookie',pos:'OH',team:0,hair:'spike',hairC:0,skin:1,eyes:'round',brows:'normal',mouth:'line',acc:{},pads:1,sleeves:0,shoeCut:'mid',shoeCol:null,stats:Object.assign({},POSDEF.OH.base),sp:6});
 return {v:1,created:0,look:look,pos:null,brgy:null,stats:null,sp:6,pawis:0,stage:0,games:0,wins:0}}
function careerOVR(st){if(!st)return 0;var s=0;STATS.forEach(function(k){s+=st[k[0]]});return Math.round(s/STATS.length*10)}
function careerResetLook(){var keep={name:CAREER.look.name,num:CAREER.look.num,sex:CAREER.look.sex,H:CAREER.look.H};CAREER.look=Object.assign(newCareer().look,bodyTemplate(keep.sex,keep.H),keep);saveCareer();previewBuild();renderRoster()}
function careerResetStats(){var b=CAREER.look;b.stats=Object.assign({},POSDEF[CAREER.pos].base);b.sp=6;CAREER.stats=b.stats;saveCareer()}
/* ---------- creator: sections > icon tabs > picture grid (+ swatches) ---------- */
function hTag(H){return H<1.70?'Libero size: quick and low':H<1.80?'Setter size: quick hands, good balance':H<1.90?'Hitter size: good reach, still fast':'Middle size: huge at the net, slower'}
var IC={
 build:'<svg viewBox="0 0 32 32"><circle cx="16" cy="7" r="4.5" fill="#111"/><path d="M8 28V17q0-5 8-5t8 5v11z" fill="#111"/></svg>',
 height:'<svg viewBox="0 0 32 32"><rect x="11" y="3" width="10" height="26" rx="2" fill="none" stroke="#111" stroke-width="3"/><path d="M11 9h5M11 14h3M11 19h5M11 24h3" stroke="#111" stroke-width="2.5"/></svg>',
 eyes:'<svg viewBox="0 0 32 32"><ellipse cx="10" cy="17" rx="4" ry="6" fill="#111"/><ellipse cx="22" cy="17" rx="4" ry="6" fill="#111"/><circle cx="11.5" cy="14.5" r="1.6" fill="#fff"/><circle cx="23.5" cy="14.5" r="1.6" fill="#fff"/></svg>',
 brows:'<svg viewBox="0 0 32 32"><path d="M4 15q6-6 11-2M17 13q5-4 11 2" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/></svg>',
 mouth:'<svg viewBox="0 0 32 32"><path d="M6 13q10 14 20 0z" fill="#111"/><path d="M10 15q6 5 12 0" fill="#e66" /></svg>',
 hair:'<svg viewBox="0 0 32 32"><path d="M5 22q-2-16 11-17t11 13l-4-5-3 4-3-5-4 5-3-4z" fill="#111"/></svg>',
 gear:'<svg viewBox="0 0 32 32"><circle cx="16" cy="17" r="9" fill="none" stroke="#111" stroke-width="3"/><path d="M6 13h20v5H6z" fill="#d62828" stroke="#111" stroke-width="2"/></svg>',
 hands:'<svg viewBox="0 0 32 32"><path d="M9 28V16l-2-6q0-2 2-2t2 3V6q0-2 2-2t2 2v3q0-2 2-2t2 2v2q0-2 2-1.5t1 2.5v10q0 5-5 7z" fill="#fff" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/></svg>',
 pads:'<svg viewBox="0 0 32 32"><path d="M9 6h14v8q2 3-1 6H10q-3-3-1-6z" fill="#fff" stroke="#111" stroke-width="3"/><path d="M10 25h12" stroke="#111" stroke-width="3"/></svg>',
 socks:'<svg viewBox="0 0 32 32"><path d="M11 4h10v14l6 5q1 4-3 5H10q-3-1-1-5l2-4z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/></svg>',
 sockd:'<svg viewBox="0 0 32 32"><path d="M11 4h10v14l6 5q1 4-3 5H10q-3-1-1-5l2-4z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M11 9h10M11 14h10" stroke="#d62828" stroke-width="3"/></svg>',
 shoed:'<svg viewBox="0 0 32 32"><path d="M4 22V11h7q2 5 8 5l8 3q2 1 2 3v3H4z" fill="#fff" stroke="#111" stroke-width="2"/><path d="M8 20l16 1" stroke="#d62828" stroke-width="3"/></svg>',
 shoes:'<svg viewBox="0 0 32 32"><path d="M4 22V11h7q2 5 8 5l8 3q2 1 2 3v3H4z" fill="#111"/><path d="M4 26h25" stroke="#111" stroke-width="3"/></svg>'};
var CSECS=[{id:'body',t:'Body',tabs:['build','height']},{id:'face',t:'Face',tabs:['eyes','brows','mouth']},{id:'hair',t:'Hair',tabs:['hair']},{id:'gear',t:'Gear',tabs:['gear','hands','pads','socks','sockd','shoes','shoed'],locker:1}];
var CTABS={build:{t:'Build',view:'body',sw:'skin'},height:{t:'Height',view:'body',sw:'skin'},eyes:{t:'Eyes',view:'face'},brows:{t:'Brows',view:'face'},mouth:{t:'Mouth',view:'face'},hair:{t:'Hair style',view:'face',sw:'hairC'},gear:{t:'Accessories',view:'body',sw:'accCol'},hands:{t:'Hands',view:'hands',sw:'handCol'},pads:{t:'Pads & braces',view:'body',sw:'padCol'},socks:{t:'Sock length',view:'feet',sw:'sockCol'},sockd:{t:'Sock design',view:'feet',sw:'sockCol2'},shoes:{t:'Shoes',view:'feet',sw:'shoeCol'},shoed:{t:'Shoe design',view:'feet',sw:'shoeCol2'}};
var CR={sec:0,tab:'build',page:0};
var TUNE={eyes:[['es','Size'],['ew','Width'],['ey','Up / down'],['ex','Spacing']],brows:[['bs','Size'],['bw','Width'],['by','Up / down']],mouth:[['ms','Size'],['mw','Width'],['my','Up / down']]};
function crSecs(){return CSECS.filter(function(s){return !s.locker||CAREER.created})}
function careerOpenCreator(){CR.sec=0;CR.tab='build';CR.page=0;TM.view='body';TM.yaw=-12;TM.pose='idle';TM.t=0;document.querySelectorAll('#tPose button').forEach(function(y){y.classList.toggle('on',y.dataset.v==='idle')})}
/* 2D thumbnails from the face decals */
function decalThumb(tex,crop){var c=document.createElement('canvas');c.width=c.height=120;var g=c.getContext('2d');g.fillStyle=SKINS[CAREER.look.skin||0];g.fillRect(0,0,120,120);var im=tex.image,sw=im.width*crop[2],sh=im.height*crop[3];
 var k=Math.min(120/sw,120/sh)*.95;g.drawImage(im,im.width*crop[0],im.height*crop[1],sw,sh,(120-sw*k)/2,(120-sh*k)/2,sw*k,sh*k);return c}
/* 3D thumbnails (hair, build) rendered off-screen, one per frame */
var TH={rt:null,cache:{},q:[]};
function thumb3d(spec,mode){var S=128;if(!TH.rt){TH.rt=new THREE.WebGLRenderTarget(S,S);TH.sc=new THREE.Scene();TH.sc.add(new THREE.HemisphereLight('#ffffff','#9a9a9a',.72));var d=new THREE.DirectionalLight('#ffffff',.72);d.position.set(-4,8,5);TH.sc.add(d);TH.cam=new THREE.PerspectiveCamera(30,1,.05,50)}
 var C=buildChar(spec);applyKit(C);scene.remove(C.shadow);TH.sc.add(C.root);if(C.pony){scene.remove(C.pony.meshes);TH.sc.add(C.pony.meshes)}
 evalB(C,bake(C,clipById('stand')),0);C.root.position.set(0,0,0);C.root.updateMatrixWorld(true);if(C.pony)for(var i=0;i<40;i++)ponyStep(C,1/30);
 var h=new THREE.Vector3(),tg;C.J.head.getWorldPosition(h);var a=.75,dist;
 if(mode==='head'){tg=h.clone().add(new THREE.Vector3(0,.07,-.02));dist=.95}else{tg=new THREE.Vector3(0,C.H*.5,0);dist=C.H*2.25;a=.35}
 TH.cam.position.set(tg.x+Math.sin(a)*dist,tg.y+dist*.1,tg.z+Math.cos(a)*dist);TH.cam.lookAt(tg);TH.cam.updateMatrixWorld();
 R.setRenderTarget(TH.rt);R.setClearColor('#f4f1ea',1);R.clear();R.render(TH.sc,TH.cam);var px=new Uint8Array(S*S*4);R.readRenderTargetPixels(TH.rt,0,0,S,S,px);R.setRenderTarget(null);R.setClearColor('#f7f6f3');
 destroyChar(C);TH.sc.remove(C.root);if(C.pony)TH.sc.remove(C.pony.meshes);
 var c=document.createElement('canvas');c.width=c.height=S;var g=c.getContext('2d'),id=g.createImageData(S,S);for(var y=0;y<S;y++)id.data.set(px.subarray((S-1-y)*S*4,(S-y)*S*4),y*S*4);g.putImageData(id,0,0);return c}
function thumbJob(key,make,el){if(TH.cache[key]){el.innerHTML='';el.appendChild(TH.cache[key].cloneNode?cloneCanvas(TH.cache[key]):TH.cache[key]);return}TH.q.push({key:key,make:make,el:el});if(!TH.run){TH.run=1;requestAnimationFrame(thumbTick)}}
function cloneCanvas(c){var d=document.createElement('canvas');d.width=c.width;d.height=c.height;d.getContext('2d').drawImage(c,0,0);return d}
function thumbTick(){var j=TH.q.shift();if(!j){TH.run=0;return}if(document.body.contains(j.el)){if(!TH.cache[j.key])TH.cache[j.key]=j.make();j.el.innerHTML='';j.el.appendChild(cloneCanvas(TH.cache[j.key]))}requestAnimationFrame(thumbTick)}
function lookWith(o){return Object.assign({},CAREER.look,{acc:{},kitOv:null},o)}
function crItems(tab){var b=CAREER.look;
 if(tab==='build')return [['m','Male'],['f','Female']].map(function(o){return {v:o[0],on:b.sex===o[0],label:o[1],thumb:'b|'+o[0]+'|'+(b.skin||0),make:function(){var t=bodyTemplate(o[0],o[0]==='f'?1.72:1.80);return thumb3d(lookWith(Object.assign(t,{hair:o[0]===b.sex?b.hair:(o[0]==='f'?'pony':'spike')})),'body')}}});
 if(tab==='height')return [[1.66,'Libero'],[1.76,'Setter'],[1.86,'Hitter'],[1.96,'Middle']].map(function(o){return {v:o[0],on:Math.abs(b.H-o[0])<.005,txt:o[1],sub:o[0].toFixed(2)+' m'}});
 if(tab==='eyes')return OPT.eyes.map(function(o){return {v:o[0],on:(b.eyes||'round')===o[0],label:o[1],canvas:function(){return decalThumb(faceTex(o[0],'normal'),[.05,.15,.9,.8])}}});
 if(tab==='brows')return OPT.brows.map(function(o){return {v:o[0],on:(b.brows||'normal')===o[0],label:o[1],canvas:function(){return decalThumb(faceTex(b.eyes||'round',o[0]),[.05,0,.9,.7])}}});
 if(tab==='mouth')return OPT.mouth.map(function(o){return {v:o[0],on:(b.mouth||'line')===o[0],label:o[1],canvas:function(){return decalThumb(mouthTex(o[0]),[.15,.1,.7,.8])}}});
 if(tab==='hair')return OPT.hair.map(function(o){return {v:o[0],on:b.hair===o[0],label:o[1],thumb:'h|'+o[0]+'|'+b.sex+'|'+(b.hairC||0)+'|'+(b.skin||0),make:function(){return thumb3d(lookWith({hair:o[0]}),'head')}}});
 if(tab==='gear'||tab==='pads')return OPT.gear.filter(function(o){return (PADKEYS.indexOf(o[0])>=0)===(tab==='pads')}).map(function(o){var on=o[0]==='pads'?b.pads:o[0]==='sleeves'?b.sleeves:(b.acc||{})[o[0]];return {v:o[0],on:!!on,txt:o[1]}});
 if(tab==='hands')return OPT.handDes.map(function(o){return {v:o[0],on:(b.handDes||'blocky')===o[0],txt:o[1]}});
 if(tab==='socks')return OPT.sockLen.map(function(o){return {v:o[0],on:(b.sockLen||'crew')===o[0],txt:o[1]}});
 if(tab==='sockd')return OPT.sockDes.map(function(o){return {v:o[0],on:(b.sockDes||'plain')===o[0],txt:o[1]}});
 if(tab==='shoed')return OPT.shoeDes.map(function(o){return {v:o[0],on:(b.shoeDes||'plain')===o[0],txt:o[1]}});
 if(tab==='shoes')return OPT.shoeCut.map(function(o){return {v:o[0],on:(b.shoeCut||'mid')===o[0],txt:o[1]}})}
function renderCreator(){var secs=crSecs(),sec=secs[CR.sec]||secs[0],tab=CTABS[CR.tab],b=CAREER.look,cr=!CAREER.created;
 TM.view=tab.view;if(tab.view==='hands'){TM.pose='set_high';TM.t=0}else if(TM.pose==='set_high'){TM.pose='idle'}$('#tRole').textContent=b.name+' #'+b.num;document.querySelectorAll('#tView button').forEach(function(y){y.classList.toggle('on',y.dataset.v===TM.view)});
 var h='<div class="crSec">'+secs.map(function(s,i){return '<button data-sec="'+i+'" class="'+(i===CR.sec?'on':cr&&i<CR.sec?'done':'')+'">'+(cr&&i<CR.sec?'✓ ':'')+s.t+'</button>'}).join('')+'</div>';
 h+='<div class="crMain"><div class="crTabs">'+sec.tabs.map(function(t){return '<button data-tab="'+t+'" class="'+(t===CR.tab?'on':'')+'" aria-label="'+CTABS[t].t+'">'+IC[t]+'</button>'}).join('')+'</div><div class="crCard"><div class="crHead">'+tab.t+'<button id="crRand" aria-label="Randomize">🎲</button></div>';
 var items=crItems(CR.tab),per=CR.tab==='build'?2:CR.tab==='height'?4:TUNE[CR.tab]?8:(CR.tab==='gear'||CR.tab==='sockd'||CR.tab==='shoed')?6:12,pages=Math.ceil(items.length/per);CR.page=Math.min(CR.page,pages-1);
 if(CR.tab==='height')h+='<div class="crH"><div class="hrow"><b>'+b.H.toFixed(2)+' m</b><small>'+hTag(b.H)+'</small></div><input type="range" id="crHt" min="1.60" max="2.02" step="0.01" value="'+b.H+'"></div>';
 h+='<div class="crGrid'+(per<=4?' c'+(per===2?'2':'4'):'')+'"'+(per===2?' style="grid-template-columns:1fr 1fr"':'')+'>';
 items.slice(CR.page*per,CR.page*per+per).forEach(function(it,i){var idx=CR.page*per+i;
  h+=it.txt?'<button class="crT txt'+(it.on?' on':'')+'" data-i="'+idx+'">'+it.txt+(it.sub?'<small>'+it.sub+'</small>':'')+'</button>':'<button class="crT'+(it.on?' on':'')+'" data-i="'+idx+'" aria-label="'+it.label+'"><span class="th"><span class="ld"></span></span><span class="tl">'+it.label+'</span></button>'});
 h+='</div>'+(pages>1?'<div class="crPg"><button id="crPrev"'+(CR.page<=0?' disabled':'')+'>◀</button><span>'+(CR.page+1)+'/'+pages+'</span><button id="crNext"'+(CR.page>=pages-1?' disabled':'')+'>▶</button></div>':'')+'</div></div>';
 if(tab.sw){var arr=tab.sw==='skin'?SKINS.map(function(c,i){return [i,c]}):tab.sw==='hairC'?HAIRC.map(function(c,i){return [i,c]}):SHOECOLS.map(function(c){return [c[1],c[1]||'repeating-linear-gradient(45deg,#fff 0 4px,#111 4px 8px)']}),cur=COLFIELDS.indexOf(tab.sw)>=0?(b[tab.sw]||''):(b[tab.sw]||0);
  h+='<div class="crSwL">'+({skin:'Skin tone',hairC:'Hair colour',shoeCol:'Shoe colour',shoeCol2:'Shoe accent colour',sockCol:'Sock colour',sockCol2:'Sock accent colour',handCol:'Glove colour (first = bare hands)',padCol:'Pad colour',accCol:'Accessory colour'})[tab.sw]+'</div><div class="crSw">'+arr.map(function(x){return '<button data-sw="'+x[0]+'" style="background:'+x[1]+'" class="'+(String(cur)===String(x[0])?'on':'')+'"></button>'}).join('')+'</div>'}
 if(TUNE[CR.tab]){var F=b.face||{};h+='<div class="crTune">'+TUNE[CR.tab].map(function(t){var v=+F[t[0]]||0;return '<label><span>'+t[1]+'</span><input type="range" min="-5" max="5" step="1" data-tune="'+t[0]+'" value="'+v+'"><b>'+(v>0?'+':'')+v+'</b></label>'}).join('')+'<button class="chip" id="crTuneReset">Reset</button></div>'}
 var last=CR.sec>=secs.length-1;h+='<div class="crOk"><button class="btn main" id="crOk">'+(!cr?'OK ✓':last?'Next: Position ›':'OK › '+secs[CR.sec+1].t)+'</button></div>';
 var P=$('#crPanel');P.innerHTML=h;P._items=items;
 P.querySelectorAll('.crT .th').forEach(function(el){var it=items[+el.parentNode.dataset.i];if(it.canvas){el.innerHTML='';el.appendChild(it.canvas())}else if(it.make)thumbJob(it.thumb,it.make,el)});
 P.querySelectorAll('[data-tune]').forEach(function(inp){var tT;inp.addEventListener('input',function(){var v=+this.value;b.face=Object.assign({},b.face);b.face[this.dataset.tune]=v;SFX.tick();this.nextSibling.textContent=(v>0?'+':'')+v;clearTimeout(tT);tT=setTimeout(function(){saveCareer();previewBuild()},90)})});
 var hs=$('#crHt');if(hs){var hT;hs.addEventListener('input',function(){b.H=+this.value;P.querySelector('.crH b').textContent=b.H.toFixed(2)+' m';P.querySelector('.crH small').textContent=hTag(b.H);clearTimeout(hT);SFX.tick();hT=setTimeout(function(){saveCareer();previewBuild();P.querySelectorAll('.crT.txt').forEach(function(x){x.classList.toggle('on',Math.abs(items[+x.dataset.i].v-b.H)<.005)})},120)})}}
function crApply(tab,v){var b=CAREER.look;
 if(tab==='build'){if(b.sex===v)return;Object.assign(b,bodyTemplate(v,v==='f'?Math.min(b.H,1.80):Math.max(b.H,1.76)));if(v==='f'&&/spike|mohawk|buzz|messy/.test(b.hair))b.hair='pony';if(v==='m'&&/pony|twin|long|bun/.test(b.hair))b.hair='spike'}
 else if(tab==='height')b.H=v;else if(tab==='eyes'||tab==='brows'||tab==='mouth'||tab==='hair')b[tab==='hair'?'hair':tab]=v;
 else if(tab==='hands')b.handDes=v;else if(tab==='socks')b.sockLen=v;else if(tab==='sockd')b.sockDes=v;else if(tab==='shoed')b.shoeDes=v;
 else if(tab==='gear'||tab==='pads'){if(v==='pads')b.pads=b.pads?0:1;else if(v==='sleeves')b.sleeves=b.sleeves?0:1;else{b.acc=Object.assign({},b.acc);b.acc[v]=b.acc[v]?0:1}}
 else if(tab==='shoes')b.shoeCut=v;rebuildMine(0)}
function crGoSec(i){var secs=crSecs();CR.sec=i;CR.tab=secs[i].tabs[0];CR.page=0;renderCreator()}
$('#crPanel').addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;if(x.dataset.sec!=null||x.id==='crOk')SFX.next();else if(x.id==='crPrev'||x.id==='crNext'||x.id==='crTuneReset')SFX.tick();else SFX.tab();var b=CAREER.look;
 if(x.dataset.sec!=null){crGoSec(+x.dataset.sec);return}
 if(x.dataset.tab){CR.tab=x.dataset.tab;CR.page=0;renderCreator();return}
 if(x.id==='crPrev'){CR.page--;renderCreator();return}if(x.id==='crNext'){CR.page++;renderCreator();return}
 if(x.dataset.sw!=null){var k=CTABS[CR.tab].sw,v=x.dataset.sw;if(COLFIELDS.indexOf(k)>=0)b[k]=v||null;else b[k]=+v;rebuildMine(0);return}
 if(x.dataset.i!=null){var it=$('#crPanel')._items[+x.dataset.i];crApply(CR.tab,it.v);return}
 if(x.id==='crRand'){var pk=function(a){return a[Math.floor(Math.random()*a.length)][0]};if(CR.tab==='hair')b.hair=pk(OPT.hair);else if(CR.tab==='eyes')b.eyes=pk(OPT.eyes);else if(CR.tab==='brows')b.brows=pk(OPT.brows);else if(CR.tab==='mouth')b.mouth=pk(OPT.mouth);
  else if(CR.tab==='build'||CR.tab==='height'){b.skin=Math.floor(Math.random()*SKINS.length);b.H=Math.round((1.64+Math.random()*.34)*100)/100}else if(CR.tab==='shoes'){b.shoeCut=pk(OPT.shoeCut);b.shoeCol=pick(SHOECOLS.slice(1))[1]}else{b.acc={};['headband','wrist','glasses','plaster','ankle'].forEach(function(g){if(Math.random()<.3)b.acc[g]=1})}rebuildMine(0);return}
 if(x.id==='crTuneReset'){b.face=Object.assign({},b.face);TUNE[CR.tab].forEach(function(t){delete b.face[t[0]]});rebuildMine(0);return}
 if(x.id==='crOk'){var secs=crSecs();if(CAREER.created){saveCareer();openHub();return}if(CR.sec<secs.length-1){crGoSec(CR.sec+1);return}show('sPos');renderPos()}});
/* back walks back through the sections while creating */
$('#tBack').addEventListener('click',function(){SFX.click();if(TM.mode==='career'&&CAREER&&!CAREER.created&&CR.sec>0){crGoSec(CR.sec-1);return}show(TM.mode==='career'&&CAREER&&CAREER.created&&LG?'sLeague':this.dataset.back);if(UI.screen==='sLeague')lgRender()});
/* ---------- creation flow ---------- */
function startCareer(){if(CAREER&&CAREER.created){openHub();return}CAREER=newCareer();TM.mode='career';careerOpenCreator();destroyPreview();show('sTeam')}
function destroyPreview(){if(!TM.C)return;destroyChar(TM.C);pScene.remove(TM.C.root);pScene.remove(TM.C.shadow);if(TM.C.pony)pScene.remove(TM.C.pony.meshes);TM.C=null}
var PSEL=null;
function bars(obj,keys,max){return '<div class="bars">'+keys.map(function(k){var v=obj[k];return '<span class="bl">'+k+'</span><span class="bt"><i style="width:'+(v/(max||10)*100)+'%"></i></span><span class="bv">'+(Math.round(v*10)/10)+'</span>'}).join('')+'</div>'}
function renderPos(){var h='';Object.keys(POSDEF).forEach(function(k){var d=POSDEF[k],o={};d.key.forEach(function(s){o[STATS.filter(function(x){return x[0]===s})[0][1]]=d.base[s]});
  h+='<button class="pcard'+(PSEL===k?' on':'')+'" data-p="'+k+'"><span class="ptag">'+k+'</span><b>'+d.name+'</b><small>'+d.desc+'</small>'+bars(o,Object.keys(o))+'</button>'});
 $('#posList').innerHTML=h;$('#posNext').disabled=!PSEL}
$('#posList').addEventListener('click',function(e){var x=e.target.closest('.pcard');if(!x)return;PSEL=x.dataset.p;renderPos();SFX.tab()});
$('#posNext').addEventListener('click',function(){if(!PSEL)return;CAREER.pos=PSEL;SFX.click();lgnOpen()});
var BSEL=null;
function outlook(b,pos,ovr){var dep=b.depth[pos]||[],ahead=dep.filter(function(v){return v>=ovr}).length,n=STARTERS[pos];
 return ahead<n?{t:'Starter',c:'#1f9d55',d:'You start right away'}:ahead===n?{t:'Fight for a spot',c:'#e8a33a',d:ahead+' ahead of you at '+pos}:{t:'Bench start',c:'#d62828',d:ahead+' ahead of you at '+pos}}
function renderBrgy(){var ovr=careerOVR(POSDEF[CAREER.pos].base),h='';
 BRGYS.forEach(function(b){var o=outlook(b,CAREER.pos,ovr);
  h+='<button class="bcard'+(BSEL===b.id?' on':'')+'" data-b="'+b.id+'"><span class="bkit" style="background:'+b.col+';color:'+b.ink+'">'+b.spec.toUpperCase()+'</span><b>'+b.name+'</b><span class="stars">'+'★★★★★'.slice(0,b.stars)+'<span>'+'★★★★★'.slice(b.stars)+'</span></span><small>'+b.tag+'</small>'+bars(b.r,Object.keys(b.r))+
   '<span class="out" style="border-color:'+o.c+'"><b style="color:'+o.c+'">'+o.t+'</b> · '+o.d+(b.bonus>1?' · <b>+'+Math.round((b.bonus-1)*100)+'% Ice Tubig</b>':'')+'</span></button>'});
 $('#brgyList').innerHTML=h;$('#brgyGo').disabled=!BSEL;$('#brgyPos').textContent=POSDEF[CAREER.pos].name+' · OVR '+ovr}
$('#brgyList').addEventListener('click',function(e){var x=e.target.closest('.bcard');if(!x)return;BSEL=x.dataset.b;renderBrgy();SFX.tab()});
$('#brgyGo').addEventListener('click',function(){if(!BSEL)return;var b=BRGYS.filter(function(x){return x.id===BSEL})[0],L=CAREER.look;CAREER.brgy=BSEL;
 L.pos=CAREER.pos;L.role=POSDEF[CAREER.pos].name;L.team=CAREER.pos==='L'?(b.kit.team===1?3:2):b.kit.team;L.kitOv=CAREER.pos==='L'?null:(b.kit.kitOv||null);
 L.stats=Object.assign({},POSDEF[CAREER.pos].base);L.sp=6;CAREER.stats=L.stats;CAREER.created=Date.now();saveCareer();SFX.dialog();openHub()});
/* ---------- hub ---------- */
function openHub(){lgOpen()}
function renderHub(){var c=CAREER,L=c.look,b=BRGYS.filter(function(x){return x.id===c.brgy})[0],ovr=careerOVR(L.stats);
 $('#hubCard').innerHTML='<span class="ico">'+jerseySVG(L.name,L.num)+'</span><span class="hc"><b>'+L.name.toUpperCase()+' #'+L.num+'</b><small>'+POSDEF[c.pos].name+' · '+b.name+'</small><span class="ovr">OVR <b>'+ovr+'</b></span></span>';
 $('#hubStage').innerHTML='<b>'+STAGES[c.stage]+'</b> · Season 1 · '+c.wins+'-'+(c.games-c.wins)+'<span>Ice Tubig '+c.pawis+' · '+L.sp+' skill points</span>';
 $('#hubAttrs').hidden=true}
function hubTop(){var h=$('#hubAttrs').hidden;renderHub();$('#hubAttrs').hidden=h}
$('#attrs').addEventListener('click',function(){if(TM.mode==='career'&&UI.screen==='sCareer')setTimeout(hubTop,0)});
$('#hubBtns').addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;var a=x.dataset.h;SFX.click();
 if(a==='attr'){var el=$('#hubAttrs');el.hidden=!el.hidden;if(!el.hidden){TM.sel=0;renderAttrsInto()}}
 else if(a==='locker'){careerOpenCreator();destroyPreview();show('sTeam')}
 else if(a==='train'){startDrill()}
 else if(a==='retire'){$('#retireBox').hidden=false;SFX.dialog()}});
function renderAttrsInto(){/* reuse the chevron UI */var tmp=$('#attrs');$('#hubAttrs').appendChild(tmp);renderAttrs()}
$('#retireNo').addEventListener('click',function(){$('#retireBox').hidden=true});
$('#retireYes').addEventListener('click',function(){try{localStorage.removeItem('palo.career.v1')}catch(e){}$('#tp_attr').appendChild($('#attrs'));CAREER=null;$('#retireBox').hidden=true;TM.mode='team';destroyPreview();show('sMode')});
/* MyLiga button */
(function(){var b=document.querySelector('[data-mode="myliga"]');if(!b)return;b.disabled=false;b.classList.remove('soon');var t=b.querySelector('i');if(t)t.remove();b.addEventListener('click',function(){ac();SFX.click();startCareer()})})();

/* ===== src/league.js ===== */
/* ======================================================================
   LEAGUE — the tournament career.
   Barangay Liga -> Inter-Town League -> Palo Pro League.
   Every season: group stage (3 matches) -> semifinal -> final. Win the final to move up.
   Ice Tubig (sweat money) buys training, facilities and new players with different stats.
   ====================================================================== */
var LG=null,LGKEY='palo.league.v1',SLOTS=['S','OH','MB','OPP','OH','MB','L'],LGA=false;/* LGA: the court currently holds league rosters */
function rng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function lgLoad(){try{LG=JSON.parse(localStorage.getItem(LGKEY)||'null')}catch(e){LG=null}}
function lgSave(){if(!LG)return;try{localStorage.setItem(LGKEY,JSON.stringify(LG))}catch(e){}saveCareer()}
lgLoad();
function lum(c){var n=parseInt(String(c).slice(1),16);return (.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255))/255}
function shade(c,k){var n=parseInt(c.slice(1),16),f=function(v){return Math.max(0,Math.min(255,Math.round(v*k)))};return '#'+[f(n>>16&255),f(n>>8&255),f(n&255)].map(function(v){return (v<16?'0':'')+v.toString(16)}).join('')}
var TEAMCOLS=['#d62828','#1f4fb4','#2e9d5b','#f2c230','#7a45c2','#e8762c','#1b9aa6','#e0569a','#111111','#ffffff'];
/* uniform: jersey colour + contrast ink; the libero wears a different colour */
var PATS=['plain','hoops','wide','pin'],CRESTS=['none','dot','star','diamond'];
/* jersey designs (cosmetics): the four classic bands are free, the printed designs cost Ice Tubig */
var KITDES=[{id:'plain',name:'Plain',cost:0},{id:'hoops',name:'Hoops',cost:0},{id:'wide',name:'Wide band',cost:0},{id:'pin',name:'Pin bands',cost:0},
 {id:'pinstripe',name:'Pinstripe',cost:250},{id:'panels',name:'Side panels',cost:250},{id:'sash',name:'Sash',cost:350},{id:'chevron',name:'Chevron',cost:350},{id:'yoke',name:'Yoke',cost:400},{id:'split',name:'Half & half',cost:450},{id:'halftone',name:'Screentone',cost:600}];
function jerseyDesignSVG(id,col,ink){var s='<svg viewBox="0 0 60 60" aria-hidden="true"><defs><clipPath id="jc'+id+'"><path d="M16 6h28l12 10-7 9-5-4v33H16V21l-5 4-7-9z"/></clipPath></defs><g clip-path="url(#jc'+id+')"><rect width="60" height="60" fill="'+col+'"/>',k=ink;
 if(id==='hoops')s+='<rect y="22" width="60" height="5" fill="'+k+'"/><rect y="33" width="60" height="5" fill="'+k+'"/>';else if(id==='wide')s+='<rect y="26" width="60" height="13" fill="'+k+'"/>';else if(id==='pin')s+='<rect y="22" width="60" height="2" fill="'+k+'"/><rect y="28" width="60" height="2" fill="'+k+'"/><rect y="34" width="60" height="2" fill="'+k+'"/>';
 else if(id==='pinstripe'){for(var x=18;x<44;x+=5)s+='<rect x="'+x+'" width="1.4" height="60" fill="'+k+'"/>'}else if(id==='panels')s+='<rect x="16" width="6" height="60" fill="'+k+'"/><rect x="38" width="6" height="60" fill="'+k+'"/>';
 else if(id==='sash')s+='<path d="M14 6l9 0 26 48h-9z" fill="'+k+'"/>';else if(id==='chevron')s+='<path d="M14 16l16 14 16-14v6L30 36 14 22z" fill="'+k+'"/>';else if(id==='yoke')s+='<path d="M0 0h60v20l-5 3-5-3-5 3-5-3-5 3-5-3-5 3-5-3-5 3-5-3z" fill="'+k+'"/>';
 else if(id==='split')s+='<rect x="30" width="30" height="60" fill="'+k+'"/>';else if(id==='halftone'){for(var y=28;y<56;y+=5)for(var x2=16+(y%10?2:0);x2<46;x2+=5)s+='<circle cx="'+x2+'" cy="'+y+'" r="'+((y-24)/14).toFixed(2)+'" fill="'+k+'"/>'}
 return s+'</g><path d="M16 6h28l12 10-7 9-5-4v33H16V21l-5 4-7-9z" fill="none" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/></svg>'}
function lgKit(col,lib,pat,crest){var l=lum(col),ink=l>.6?'#111111':'#ffffff',dark=l<.22;
 if(lib){var lc=l>.45?'#1f4fb4':'#f2c230',li=lum(lc)>.6?'#111111':'#ffffff';return {jersey:lc,trim:li,num:li,shorts:'#1c1c1c',pad:'#222222',shoe:'#ffffff',sleeve:'#1c1c1c',acc:li}}
 return {jersey:col,trim:ink,num:ink,shorts:dark?'#f2f2f2':l>.6?'#1c1c1c':shade(col,.55),pad:l>.6?'#222222':'#f0f0f0',shoe:'#ffffff',sleeve:l>.6?'#222222':'#f0f0f0',acc:ink,pat:pat||'plain',crest:crest||'none'}}
/* ---------- tiers and teams ---------- */
var TIERS=[
 {id:'brgy',name:'Barangay Liga',short:'BRGY LIGA',sub:'Neighbourhood pride on a covered court',pow:[2.4,3.0,3.5,4.0,4.6,5.1,5.7],mult:1,
  teams:[['Brgy. Maligaya','Balanced','#2e9d5b'],['Brgy. Sta. Lucia','Receiving','#e0569a'],['Brgy. San Isidro','Blocking','#f2c230'],['Brgy. Bagong Silang','Attacking','#2f62d8'],['Brgy. Pag-asa','Receiving','#1b9aa6'],['Brgy. Mabuhay','Serving','#e8762c'],['Brgy. Kalayaan','Tempo','#7a45c2'],['Brgy. Masagana','Balanced','#8a4b2a'],['Brgy. Dalisay','Blocking','#111111']]},
 {id:'town',name:'Inter-Town League',short:'INTER-TOWN',sub:'Every town sends its best six',pow:[4.9,5.4,5.9,6.4,6.8,7.2,7.7],mult:1.9,
  teams:[['Tayabas Tigers','Attacking','#e8762c'],['Sariaya Sharks','Receiving','#1b9aa6'],['Pagbilao Pythons','Blocking','#2e9d5b'],['Candelaria Cobras','Serving','#7a45c2'],['Tiaong Titans','Balanced','#2f62d8'],['Dolores Dragons','Attacking','#d62828'],['Mauban Mavericks','Tempo','#111111'],['Lucena Lightning','Serving','#f2c230'],['Infanta Hawks','Blocking','#8a8a8a']]},
 {id:'pro',name:'Palo Pro League',short:'PRO LEAGUE',sub:'The big stage. No easy points.',pow:[6.6,7.1,7.6,8.1,8.6,9.0,9.5],mult:3.2,
  teams:[['Manila Magma','Attacking','#d62828'],['Cebu Cyclones','Serving','#2f62d8'],['Davao Dragons','Blocking','#2e9d5b'],['Iloilo Inferno','Tempo','#e8762c'],['Baguio Blizzard','Receiving','#1b9aa6'],['Bicol Bolts','Attacking','#f2c230'],['Zamboanga Zeal','Balanced','#7a45c2'],['Pampanga Panthers','Blocking','#111111'],['Laguna Lancers','Receiving','#e0569a']]}];
var BIAS={Balanced:{},Blocking:{block:1.6,jump:.5,spike:-.3,pass:-.2},Receiving:{pass:1.4,dig:1.6,speed:.5,spike:-.6},Attacking:{spike:1.4,serve:1,jump:.5,block:-.3,dig:-.6,pass:-.5},Serving:{serve:1.8,pass:-.3,spike:.3},Tempo:{set:1.4,read:1,speed:.5,block:-.2}};
var NAMES_M=['Dax','Tonyo','Kiko','Lito','Rey','Jun','Bong','Carlo','Migo','Enzo','Ramon','Nico','Bryan','Joel','Ariel','Gelo','Toto','Ian','Marco','Vince','Renz','Sonny','Edgar','Dino'];
var NAMES_F=['Mara','Lyn','Pia','Gina','Ana','Joy','Cely','Nena','Bea','Kath','Liza','Mika','Tess','Rhea','Aya','Jhen','Sam','Dolly','Cha','Ning','Ronna','Fe','Ayla','Mayi'];
var ARCH={
 S:[['PLAYMAKER',['set','read'],['spike']],['SPEEDY SETTER',['speed','pass'],['block']],['JUMP SETTER',['jump','spike'],['set']]],
 OH:[['POWER HITTER',['spike','jump'],['pass']],['TWO-WAY',['pass','dig'],['spike']],['ROCKET SERVER',['serve','spike'],['dig']],['CLUTCH HITTER',['clutch','spike'],['stamina']]],
 MB:[['THE WALL',['block','jump'],['speed']],['QUICK ATTACKER',['spike','speed'],['block']],['READ BLOCKER',['read','block'],['spike']]],
 OPP:[['CANNON',['spike','jump'],['dig']],['BIG BLOCKER',['block','jump'],['speed']],['ACE MACHINE',['serve','spike'],['pass']]],
 L:[['FLOOR MAGNET',['dig','read'],['speed']],['RALLY SAVER',['speed','stamina'],['pass']],['SERVE RECEIVER',['pass','dig'],['clutch']]]};
var HGT={S:[1.74,1.86],OH:[1.74,1.88],MB:[1.90,2.00],OPP:[1.84,1.94],L:[1.60,1.70]};
var FAC=[
 {id:'gym',name:'Weight Room',icon:'💪',desc:'Spike, Jump and Block +0.25 for every starter, each level.',keys:['spike','jump','block'],cost:[400,900,1600]},
 {id:'drill',name:'Defence Drills',icon:'🧤',desc:'Pass, Dig and Speed +0.25 for every starter, each level.',keys:['pass','dig','speed'],cost:[400,900,1600]},
 {id:'coach',name:'Coaching Staff',icon:'📋',desc:'Set, Reading and Clutch +0.25 each level. Level 3 also gives +1 timeout.',keys:['set','read','clutch'],cost:[450,1000,1800]}];
var CAPS2={S:{spike:7,block:7},OH:{},MB:{pass:6,dig:6,speed:7},OPP:{pass:8},L:{spike:3,block:2,jump:6}};
function capOf(spec,k){var c=(CAPS2[spec.pos]||{})[k];return c==null?10:c}
function ovrOf(spec){return careerOVR(spec.stats)}
function starsOf(o){return o>=76?5:o>=68?4:o>=58?3:o>=48?2:1}
/* ---------- creating the league save ---------- */
function lgDefaultSquad(){var ids=['jun','tala','bogs','migs','rina','paolo','ising'],hero=CAREER.look,out=[],used=false;
 ids.forEach(function(id){var b=bodyOf(id),m=JSON.parse(JSON.stringify(b));m.id=id;m.stats=Object.assign({},b.stats);m.sp=0;
  if(!used&&b.pos===hero.pos){used=true;return}out.push(m)});
 out.forEach(function(m){if(m.num===hero.num)m.num=[2,5,8,10,13,15,16,17,18,19].filter(function(n){return n!==hero.num&&!out.some(function(o){return o.num===n})})[0]});
 return [{id:'hero'}].concat(out)}
function lgCreate(name,col){LG={v:1,name:name,col:col,tier:0,maxTier:0,seasonNo:0,squad:lgDefaultSquad(),lineup:[],fac:{gym:0,drill:0,coach:0},rec:{w:0,l:0},titles:[],rep:0,S:null,market:null,hist:[]};
 CAREER.pawis=Math.max(CAREER.pawis||0,300);lgAutoLineup();lgNewSeason();saveCareer();lgSave()}
function lgSpec(id){if(id==='hero')return CAREER.look;return LG.squad.filter(function(m){return m.id===id})[0]}
function lgId(m){return m===CAREER.look?'hero':m.id}
function lgInit(){if(!LG)return;LG.fat=LG.fat||{};LG.inj=LG.inj||{};LG.awards=LG.awards||[];if(LG.S)LG.S.pst=LG.S.pst||{}}
function lgAll(){return LG.squad.map(function(m){return lgSpec(m.id)}).filter(Boolean)}
function lgAutoLineup(){var used={},lu=[];var all=lgAll();
 SLOTS.forEach(function(pos,i){var c=all.filter(function(m){return m.pos===pos&&!used[m.id||'hero']}).sort(function(a,b){return (b===CAREER.look?1e3:0)+ovrOf(b)-(LG.inj&&LG.inj[lgId(b)]>0?5e3:0)-((a===CAREER.look?1e3:0)+ovrOf(a)-(LG.inj&&LG.inj[lgId(a)]>0?5e3:0))})[0];
  if(c){used[c.id||'hero']=1;lu[i]=c===CAREER.look?'hero':c.id}else lu[i]=null});LG.lineup=lu}
function lgFixLineup(){lgInit();var all=lgAll(),ok=true,seen={};SLOTS.forEach(function(pos,i){var id=LG.lineup[i],m=id&&lgSpec(id);if(!m||m.pos!==pos||seen[id]||(LG.inj[id]>0&&id!=='hero'&&all.some(function(x){return x.pos===pos&&lgId(x)!==id&&!(LG.inj[lgId(x)]>0)&&LG.lineup.indexOf(lgId(x))<0})))ok=false;else seen[id]=1});if(!ok)lgAutoLineup()}
function lgLineupSpecs(){lgFixLineup();return LG.lineup.map(function(id){return lgSpec(id)})}
function lgTB(){var tb={},tos=0;FAC.forEach(function(f){var lv=LG.fac[f.id]||0;f.keys.forEach(function(k){tb[k]=(tb[k]||0)+.25*lv});if(f.id==='coach'&&lv>=3)tos=1});tb.tos=tos;return tb}
function lgTeamRating(){var sp=lgLineupSpecs(),s=0;sp.forEach(function(m){s+=ovrOf(m)});var tb=lgTB(),t=0,n=0;STATS.forEach(function(k){t+=tb[k[0]]||0;n++});return Math.round(s/sp.length+t/n*10)}
/* ---------- opponents ---------- */
function lgOppTeam(def,pow,idx,tier,sn){var sp=def[1],A=(pow-5.5)*.6;return {id:'t'+tier+'_'+idx,name:def[0],short:def[0].replace(/^Brgy\. /,'').toUpperCase(),spec:sp,col:def[2],pow:pow,A:A,lvl:cl((pow-2.5)/3.5,0,2),rating:Math.round((5.3+A)*10),seed:hashStr(def[0]+sn),star:Math.floor(rng(hashStr(def[0]))()*6)}}
function lgNewSeason(){var t=LG.tier,T=TIERS[t],no=++LG.seasonNo,r=rng(hashStr('s'+no+LG.name+t+Date.now()%1000)),rep=t===2?LG.rep*.35:0;
 var pool=T.teams.slice();for(var i=pool.length-1;i>0;i--){var j=Math.floor(r()*(i+1));var x=pool[i];pool[i]=pool[j];pool[j]=x}pool=pool.slice(0,7);
 var pows=T.pow.slice().sort(function(){return r()-.5});
 var teams={hero:{id:'hero',name:LG.name,short:LG.name.toUpperCase().replace(/^BRGY\. /,''),col:LG.col,hero:1}},opps=[];
 pool.forEach(function(d,i){var o=lgOppTeam(d,Math.min(9.9,pows[i]+rep),i,t,no);teams[o.id]=o;opps.push(o.id)});
 opps.sort(function(a,b){return teams[a].pow-teams[b].pow});
 /* groups: the hero's group gets one team from each part of the table */
 var lo=opps.slice(0,2),mid=opps.slice(2,5),hi=opps.slice(5),pk=function(a){return a.splice(Math.floor(r()*a.length),1)[0]},gA=['hero',pk(lo),pk(mid),pk(hi)],gB=[].concat(lo,mid,hi);
 LG.S={tier:t,no:no,phase:'group',rd:0,teams:teams,gA:gA,gB:gB,res:[],semi:[],fin:null,champ:null,pawis:0,log:[]};
 LG.S.rival=opps[opps.length-1]; LG.market=null;lgSave()}
function lgTeam(id){return LG.S.teams[id]}
/* AI v AI results */
function lgSimPair(a,b,sets){var ra=a.hero?lgTeamRating():a.rating,rb=b.hero?lgTeamRating():b.rating,p=1/(1+Math.exp(-(ra-rb)/9)),need=Math.ceil(sets/2),sa=0,sb=0,pa=0,pb=0;
 while(sa<need&&sb<need){var w=Math.random()<p,lose=Math.floor(rnd(6,15)),wp=lose>=14?lose+2:15;if(w){sa++;pa+=wp;pb+=lose}else{sb++;pb+=wp;pa+=lose}}
 return {sa:sa,sb:sb,pa:pa,pb:pb}}
function lgStand(g){var S=LG.S,row={};g.forEach(function(id){row[id]={id:id,w:0,l:0,pf:0,pa:0,sw:0,sl:0}});
 S.res.forEach(function(m){if(m.k!=='g'||!row[m.a]||!row[m.b])return;var A=row[m.a],B=row[m.b];A.pf+=m.pa;A.pa+=m.pb;B.pf+=m.pb;B.pa+=m.pa;A.sw+=m.sa;A.sl+=m.sb;B.sw+=m.sb;B.sl+=m.sa;if(m.sa>m.sb){A.w++;B.l++}else{B.w++;A.l++}});
 return g.map(function(id){return row[id]}).sort(function(a,b){return b.w-a.w||(b.sw-b.sl)-(a.sw-a.sl)||(b.pf-b.pa)-(a.pf-a.pa)||hashStr(a.id)-hashStr(b.id)})}
var RR=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]];
function lgNext(){var S=LG.S;if(!S)return null;
 if(S.phase==='group'){var o=lgTeam(S.gA[RR[S.rd][0][1]]);return {kind:'g',opp:o,mode:'lg1',label:'Match day '+(S.rd+1)+' of 3 · Group stage',fmt:'1 set to 15'}}
 if(S.phase==='semi'){var m=S.semi.filter(function(x){return x.a==='hero'||x.b==='hero'})[0];return {kind:'s',opp:lgTeam(m.a==='hero'?m.b:m.a),mode:'lg3',label:'Semifinal',fmt:'Best of 3 · sets to 15'}}
 if(S.phase==='final'){var f=S.fin;return {kind:'f',opp:lgTeam(f.a==='hero'?f.b:f.a),mode:'lgF',label:'THE FINAL',fmt:'Best of 3 · 25, 25, 15'}}
 return null}
/* after the hero's match: store it, play the rest of the day, move the season on. returns an event name or null */
function lgRecord(nx,rs){var S=LG.S,ev=null,sets=nx.kind==='g'?1:3;
 if(nx.kind==='g'){var r=S.rd;S.res.push({k:'g',r:r,a:'hero',b:nx.opp.id,sa:rs.sets[0],sb:rs.sets[1],pa:rs.pts[0],pb:rs.pts[1]});
  RR[r].forEach(function(pr){var A=S.gA[pr[0]],B=S.gA[pr[1]];if(A==='hero'||B==='hero')return;var x=lgSimPair(lgTeam(A),lgTeam(B),1);S.res.push({k:'g',r:r,a:A,b:B,sa:x.sa,sb:x.sb,pa:x.pa,pb:x.pb})});
  RR[r].forEach(function(pr){var A=S.gB[pr[0]],B=S.gB[pr[1]],x=lgSimPair(lgTeam(A),lgTeam(B),1);S.res.push({k:'g',r:r,a:A,b:B,sa:x.sa,sb:x.sb,pa:x.pa,pb:x.pb})});
  S.rd++;
  if(S.rd>=3){var ta=lgStand(S.gA),tb=lgStand(S.gB),pos=ta.map(function(x){return x.id}).indexOf('hero');
   if(pos<2){S.phase='semi';S.semi=[{a:ta[0].id,b:tb[1].id},{a:tb[0].id,b:ta[1].id}];S.semi.forEach(function(m){if(m.a!=='hero'&&m.b!=='hero'){var x=lgSimPair(lgTeam(m.a),lgTeam(m.b),3);m.res=x;m.win=x.sa>x.sb?m.a:m.b}});ev='semi'}
   else{S.phase='out';S.why='Out in the group stage ('+(pos+1)+(pos===2?'rd':'th')+' place)';ev='out'}}}
 else if(nx.kind==='s'){var m=S.semi.filter(function(x){return x.a==='hero'||x.b==='hero'})[0];m.res={sa:m.a==='hero'?rs.sets[0]:rs.sets[1],sb:m.a==='hero'?rs.sets[1]:rs.sets[0],pa:0,pb:0};m.win=rs.win?'hero':nx.opp.id;
  if(rs.win){var o=S.semi.filter(function(x){return x!==m})[0];S.fin={a:'hero',b:o.win};S.phase='final';ev='final'}else{S.phase='out';S.why='Knocked out in the semifinal by '+nx.opp.name;ev='out'}}
 else if(nx.kind==='f'){S.champ=rs.win?'hero':nx.opp.id;S.fin.win=S.champ;S.phase='done';ev=rs.win?'champ':'runner'}
 return ev}
/* ---------- rewards ---------- */
function lgRewards(nx,rs,S2){var T=TIERS[LG.S.tier],m=T.mult,base=nx.kind==='g'?(rs.win?110:40):nx.kind==='s'?(rs.win?240:80):(rs.win?520:160),L=[],tot=0;
 function add(t,v){v=Math.round(v);if(v>0){L.push([t,v]);tot+=v}}
 add(rs.win?'Victory':'Played',base*m);
 add('Kills ×'+S2.kills,Math.min(200,S2.kills*4*m));add('Aces ×'+S2.aces,Math.min(120,S2.aces*8*m));add('Blocks ×'+S2.blocks,Math.min(120,S2.blocks*6*m));add('Perfect touches ×'+S2.perfect,Math.min(120,S2.perfect*2*m));
 if(rs.win&&nx.kind!=='g'&&rs.sets[1]===0)add('Straight sets',base*.2*m);
 return {list:L,total:tot}}
/* ---------- putting the lineups on the court ---------- */
function lgOppSpecs(t){var r=rng(t.seed),nm=[],bias=BIAS[t.spec]||{},out=[],usedN={};
 RIVALS.forEach(function(base,i){var m=base.sex==='f'||['rina','tala','ising'].indexOf(base.base)>=0,pool=m?NAMES_F:NAMES_M,name=pool[Math.floor(r()*pool.length)],tries=0;while(nm.indexOf(name)>=0&&tries++<20)name=pool[Math.floor(r()*pool.length)];nm.push(name);
  var s=Object.assign({},base);s.id=t.id+'_'+i;s.name=name;s.num=1+Math.floor(r()*29);while(usedN[s.num])s.num=1+Math.floor(r()*29);usedN[s.num]=1;
  s.hair=pick2(r,m?['pony','bun','bob','twin','long']:['spike','mohawk','messy','buzz','shag','sidepart','knot','wavy']);if(i===0&&!m)s.hair='buzz';s.hairC=Math.floor(r()*HAIRC.length);s.skin=Math.floor(r()*SKINS.length);s.eyes=pick2(r,['round','big','sharp','sleepy','toon','wink','angry','determined','bored','happy']);s.brows=pick2(r,['normal','angry','thick','normal']);s.mouth=pick2(r,['line','smile','smirk','grin','gritted']);
  s.H=+(base.H+(r()-.5)*.08).toFixed(2);s.kitOv=lgKit(t.col,i===6,KITDES[Math.abs(hashStr(t.id+'p'))%KITDES.length].id,CRESTS[Math.abs(hashStr(t.id+'c'))%4]);s.team=i===6?3:1;
  var star=t.star===i,adj={};STATS.forEach(function(k){adj[k[0]]=t.A+(bias[k[0]]||0)+(star?1:0)});s.adj=adj;s.star=star;if(star&&LG.S&&LG.S.rival===t.id){var rv=RIVAL_OF[LG.S.tier];s.name=rv.name;s.rival=1;STATS.forEach(function(k){adj[k[0]]+=.6})}out.push(s)});
 return out}
var RIVAL_OF=[{name:'Dante Reyes',nick:'THE KING OF THE COURT',g:['Heard you are the new kid. Try to keep up.','Win a few and people call you good. I call it luck.'],f:['This court is mine. Go home.','Last chance to bow out.'],w:['Hmph. Beginner luck.','Rematch. Next season.'],l:['Nice try. Come back when you are ready.','Told you.']},
 {name:'Kidlat Villanueva',nick:'BOLT OF THE NORTH',g:['I have been waiting for this match all year.','Your barangay won something? Cute.'],f:['No more small-town stories. This ends today.','Everything I have is going into this match.'],w:['You are a real one. Do not stop.','I will be back stronger.'],l:['Too slow. Way too slow.','Is that all?']},
 {name:'Ysabel Montenegro',nick:'THE QUEEN',g:['Pro level is a different world. Welcome.','Everyone here was a champion somewhere else.'],f:['Only one of us leaves with the trophy.','Show me why they call you the champ.'],w:['Respect. You earned that.','That was a masterpiece. Again next year.'],l:['Know your place.','Close, but not close enough.']}];
function lgScout(o){var sp=lgOppSpecs(o),c={H:0,W:0,D:0},star=null;sp.forEach(function(x){var t=rtOf(x.pos,((x.stats&&x.stats.pass)||5)+((x.adj&&x.adj.pass)||0),((x.stats&&x.stats.dig)||5)+((x.adj&&x.adj.dig)||0));c[t]++;if(x.rival||(x.star&&!star))star=x});
 var best=['H','W','D'].sort(function(a,b){return c[b]-c[a]})[0];return {c:c,star:star,rec:FAMN[RTYPES[best].weak],best:RTYPES[best].n}}
function pick2(r,a){return a[Math.floor(r()*a.length)]}
function lgApplyRoster(opp){var mine=lgLineupSpecs(),col=LG.col,theirs=lgOppSpecs(opp);window.LGK=1;
 mine.forEach(function(sp,i){sp.team=SLOTS[i]==='L'?2:0;sp.kitOv=lgKit(col,SLOTS[i]==='L',LG.pat,LG.crest);rebuildPlayer(TEAM[0][i],sp);TEAM[0][i].key=sp.name});
 theirs.forEach(function(sp,i){rebuildPlayer(TEAM[1][i],sp);TEAM[1][i].key=sp.name});
 TN[0]=LG.name.toUpperCase();TN[1]=opp.name.toUpperCase();TS[0]=lgShort(LG.name);TS[1]=lgShort(opp.name);LGA=true}
function lgShort(n){var w=n.replace(/^Brgy\.\s*/i,'').replace(/[^A-Za-z ]/g,'').trim().toUpperCase();return (w.replace(/\s+/g,'').slice(0,3)||'TEAM')}
/* back to the classic rosters (Mapayapa vs San Roque) */
function lgRestore(){if(!LGA)return;window.LGK=0;BODIES.forEach(function(b,i){rebuildPlayer(TEAM[0][i],b);TEAM[0][i].key=b.name});RIVALS.forEach(function(b,i){rebuildPlayer(TEAM[1][i],b);TEAM[1][i].key=b.name});TN[0]='MAPAYAPA';TN[1]='SAN ROQUE';TS[0]='MPY';TS[1]='SRQ';LGA=false}
/* ---------- match flow ---------- */
function lgPlay(){var nx=lgNext();if(!nx)return;ac();SFX.click();$('#lgBusy').hidden=false;
 setTimeout(function(){lgApplyRoster(nx.opp);var tb=lgTB();lgInit();var fk={};lgAll().forEach(function(m){fk[m.id||m.name]=LG.fat[lgId(m)]||0});M.lgNx=nx;M.lgDone=false;startMatch(nx.mode,{kind:nx.kind,opp:nx.opp.id,lvl:nx.opp.lvl,tb:tb,tos:tb.tos,fat:fk});$('#lgBusy').hidden=true},30)}
function lgOver(w){if(M.lgDone)return;M.lgDone=true;var nx=M.lgNx,rs={win:w===0,sets:M.sets.slice(),pts:M.ptsTot.slice()},S2=M.stats,rw=lgRewards(nx,rs,S2),ev=lgRecord(nx,rs),S=LG.S,extra=[];
 LG.rec[rs.win?'w':'l']++;
 if(ev==='champ'){var T=TIERS[S.tier],cb=Math.round(700*T.mult);rw.list.push(['CHAMPIONS bonus',cb]);rw.total+=cb;LG.titles.push({tier:S.tier,name:T.name,season:S.no,team:LG.name});
  if(S.tier<2){LG.tier=S.tier+1;LG.maxTier=Math.max(LG.maxTier,LG.tier)}else LG.rep++}
 else if(ev==='runner'){}
 CAREER.pawis=(CAREER.pawis||0)+rw.total;S.pawis+=rw.total;LG.pendingEv=ev;LG.hist.unshift({s:S.no,tier:S.tier,k:nx.kind,opp:nx.opp.name,win:rs.win,sets:rs.sets,pts:rs.pts});LG.hist.length=Math.min(LG.hist.length,30);
 lgAfterMatch(nx,rs,ev,extra);
 lgSave();
 $('#oTitle').textContent=rs.win?'YOU WIN!':'YOU LOSE';$('#oTitle').className='big '+(rs.win?'win':'lose');
 var h='<div class="lgrw"><b>REWARD</b>'+rw.list.map(function(r){return '<div><span>'+r[0]+'</span><i>+'+r[1]+'</i></div>'}).join('')+'<div class="tot"><span>Ice Tubig earned</span><i>+'+rw.total+'</i></div></div>';
 extra.forEach(function(x){h+='<div class="lgev bad">'+x+'</div>'});var nm={semi:'SEMIFINAL UNLOCKED!',final:'YOU\'RE IN THE FINAL!',out:'SEASON OVER',champ:'LEAGUE CHAMPIONS!',runner:'RUNNERS-UP'}[ev];if(nm)h+='<div class="lgev '+(ev==='out'||ev==='runner'?'bad':'good')+'">'+nm+'</div>';
 $('#oLg').innerHTML=h;$('#oLg').hidden=false;$('#oCont').hidden=false;$('#oRe').hidden=true;$('#oQuit').hidden=true;$('#oStats').hidden=false}
function lgAfterMatch(nx,rs,ev,extra){lgInit();var S=LG.S,starters={};LG.lineup.forEach(function(id){starters[id]=1});
 Object.keys(LG.inj).forEach(function(id){if(LG.inj[id]>0)LG.inj[id]--;if(LG.inj[id]<=0)delete LG.inj[id]});
 lgAll().forEach(function(m){var id=lgId(m),k=m.id||m.name,sta=M.sta&&M.sta[k]!=null?M.sta[k]:100;
  if(starters[id]){LG.fat[id]=Math.min(100,Math.round((LG.fat[id]||0)*.5+(100-sta)*.9+14));
   if(id!=='hero'&&!LG.inj[id]&&Math.random()<(LG.fat[id]>=70?.12:.05)){LG.inj[id]=2;extra.push(esc(m.name).toUpperCase()+' IS INJURED · out 2 matches')}}
  else LG.fat[id]=Math.max(0,Math.round((LG.fat[id]||0)*.35-8))});
 /* season stat sheet for the awards */
 Object.keys(M.pst||{}).forEach(function(k){var m=lgAll().filter(function(x){return (x.id||x.name)===k})[0];if(!m)return;var o=S.pst[k]||(S.pst[k]={name:m.name,pts:0,kills:0,aces:0,blocks:0}),n=M.pst[k];o.pts+=n.pts;o.kills+=n.kills;o.aces+=n.aces;o.blocks+=n.blocks});
 if(ev==='champ'||ev==='runner'||ev==='out'){var v=Object.keys(S.pst).map(function(k){return S.pst[k]});if(v.length){var mx=function(f){return v.slice().sort(function(a,b){return b[f]-a[f]})[0]},mv=mx('pts'),sv=mx('aces'),bl=mx('blocks');
  LG.awards.push({tier:S.tier,season:S.no,mvp:mv.name,srv:sv.aces?sv.name:null,blk:bl.blocks?bl.name:null,res:ev});extra.push('SEASON AWARDS · MVP '+esc(mv.name).toUpperCase())}}}
function lgOverReset(){var e=$('#oLg');if(e)e.hidden=true;$('#oCont').hidden=true;$('#oRe').hidden=false;$('#oQuit').hidden=false}
/* ---------- recruits ---------- */
function lgGenRecruit(pos,q,r,n){var arch=ARCH[pos][Math.floor(r()*ARCH[pos].length)],base=RSTATS[pos],sex=pos==='L'?(r()<.6?'f':'m'):(r()<.5?'f':'m'),H=+(HGT[pos][0]+r()*(HGT[pos][1]-HGT[pos][0])).toFixed(2),st={},m=bodyTemplate(sex,H);
 var hairs=sex==='f'?['pony','bun','bob','twin','long']:['spike','mohawk','messy','buzz','shag','sidepart','knot','wavy'];
 STATS.forEach(function(k){var v=base[k[0]]+q+(arch[1].indexOf(k[0])>=0?1.7:0)-(arch[2].indexOf(k[0])>=0?1.2:0)+(r()-.5)*1.1;st[k[0]]=Math.round(cl(Math.min(v,capOf({pos:pos},k[0])),1,9.5)*2)/2});
 var name=(sex==='f'?NAMES_F:NAMES_M)[Math.floor(r()*24)];var o=Object.assign(m,{id:'rc'+Date.now().toString(36)+n+Math.floor(r()*1e4),name:name,role:POSDEF[pos].name,pos:pos,team:pos==='L'?2:0,hair:hairs[Math.floor(r()*hairs.length)],hairC:Math.floor(r()*HAIRC.length),skin:Math.floor(r()*SKINS.length),eyes:['round','big','sharp','toon','determined','happy','wink'][Math.floor(r()*7)],brows:['normal','angry','thick'][Math.floor(r()*3)],mouth:['line','smile','smirk','grin'][Math.floor(r()*4)],num:1+Math.floor(r()*29),acc:{},pads:1,sleeves:pos==='L'?1:0,shoeCut:'mid',shoeCol:null,stats:st,sp:0,tag:arch[0],face:{}});
 var pk=function(a){return a[Math.floor(r()*a.length)]},cols=['#ffffff','#111111','#d62828','#1f4fb4','#f2c230','#2e9d5b'];o.handDes=pk(['cartoon','cartoon','blocky','mitten','glove3']);if(r()<.2)o.handCol=pk(cols);o.sockLen=pk(['ankle','crew','crew','high']);o.sockDes=pk(['plain','plain','stripes','hoops','twotone','cuff','heel']);o.sockCol=pk(cols);o.sockCol2=pk(cols);o.shoeDes=pk(['plain','stripe','toe','heel','sole','strap','tip']);o.shoeCol2=pk(cols);
 ['elbow','kneebrace','calf','tape','chain','earring','bandana'].forEach(function(k){if(r()<.22)o.acc[k]=1});
 o.cost=lgCost(o);return o}
function lgCost(m){return Math.round(Math.max(120,(ovrOf(m)-38)*26)/10)*10}
function lgMarket(force){var S=LG.S;if(LG.market&&!force&&LG.market.key===S.no+':'+LG.tier)return LG.market.list;var r=rng(hashStr('m'+S.no+LG.name+(force?Date.now():'')+LG.tier)),q=LG.tier*.85+(S.no>3?.2:0)+r()*.7,list=[],order=['S','OH','OH','MB','OPP','L'];
 for(var i=0;i<6;i++)list.push(lgGenRecruit(order[i],q+(r()-.35)*.9,r,i));LG.market={key:S.no+':'+LG.tier,list:list};lgSave();return list}
function lgTrainCost(m,k){var cur=m.stats[k];return Math.round(20*Math.pow(cur,1.6)/10)*10}

/* ===== src/lgui.js ===== */
/* ======================================================================
   LEAGUE UI — hub, squad, shop, team naming, home screen
   ====================================================================== */
var HM={mode:'liga'},SQ={slot:-1},SH={tab:'train',pid:'hero',back:'sTitle'},LGT={tab:'stand'};
function esc(s){return String(s).replace(/[<>&"]/g,'')}
function tIcon(t,sz){var c=t.col||'#d62828',ink=lum(c)>.6?'#111':'#fff';return jerseySVG((t.short||t.name||'').slice(0,8),'',c,ink)}
function stars(n){return '★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n)}
function oppStars(o){return Math.max(1,Math.min(5,Math.round((o.pow||5)/2)))}
function wallet(){return '<span class="wallet"><i></i><b>'+(CAREER?CAREER.pawis||0:0)+'</b> ICE TUBIG</span>'}
function chipStats(m,n){var a=STATS.map(function(k){return [k[0],k[1],m.stats[k[0]]]}).sort(function(x,y){return y[2]-x[2]}).slice(0,n||3);return '<div class="chips">'+a.map(function(x,i){return '<span'+(i===0?' class="hi"':'')+'>'+x[1].toUpperCase().slice(0,5)+' '+x[2]+'</span>'}).join('')+'</div>'}
function svSpecKit(m){return svKitOf(m.pos,m.stats.serve,m.svLoad)}
function pdisp(m){return (m===CAREER.look||m.id==='career')}

/* ---------- team naming ---------- */
var LGN={col:TEAMCOLS[0],pat:'plain',crest:'none'};
function lgnRender(){var c=LGN.col,ink=lum(c)>.6?'#111':'#fff';$('#lgnJersey').innerHTML=jerseySVG(($('#lgnName').value||'TEAM').toUpperCase().replace(/^BRGY\.\s*/,''),CAREER.look.num,c,ink);
 $('#lgnPat').innerHTML=PATS.map(function(x){return '<button data-p="'+x+'" class="'+(x===LGN.pat?'on':'')+'">'+x.toUpperCase()+'</button>'}).join('');$('#lgnCrest').innerHTML=CRESTS.map(function(x){return '<button data-k="'+x+'" class="'+(x===LGN.crest?'on':'')+'">'+({none:'NO CREST',dot:'● DOT',star:'★ STAR',diamond:'◆ DIAMOND'})[x]+'</button>'}).join('');
 $('#lgnCols').innerHTML=TEAMCOLS.map(function(x){return '<button data-c="'+x+'" style="background:'+x+'" class="'+(x===c?'on':'')+'" aria-label="colour"></button>'}).join('')}
$('#lgnCols').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;LGN.col=b.dataset.c;SFX.tab();lgnRender()});
$('#lgnName').addEventListener('input',lgnRender);
$('#lgnPat').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;LGN.pat=b.dataset.p;SFX.tab();lgnRender()});$('#lgnCrest').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;LGN.crest=b.dataset.k;SFX.tab();lgnRender()});
$('#lgnBack').addEventListener('click',function(){SFX.click();show('sPos')});
$('#lgnGo').addEventListener('click',function(){var n=$('#lgnName').value.replace(/[<>&"]/g,'').trim().slice(0,18);if(!n){$('#lgnName').focus();$('#lgnName').style.borderColor='#d62828';return}
 var L=CAREER.look,P=POSDEF[CAREER.pos];L.pos=CAREER.pos;L.role=P.name;L.team=CAREER.pos==='L'?2:0;L.kitOv=null;L.stats=Object.assign({},P.base);L.sp=6;CAREER.stats=L.stats;CAREER.created=Date.now();
 lgCreate(n,LGN.col);LG.pat=LGN.pat;LG.crest=LGN.crest;lgSave();SFX.dialog();lgOpen()});
function lgnOpen(){LGN.col=TEAMCOLS[0];LGN.pat='plain';LGN.crest='none';$('#lgnName').value='';$('#lgnName').style.borderColor='';show('sLgName');lgnRender()}

/* ---------- hub ---------- */
function lgOpen(){if(!LG){lgLoad()}if(!LG||!CAREER||!CAREER.created){startCareer();return}TM.mode='career';destroyPreview();lgRestore();lgFixLineup();show('sLeague');lgRender();
 if(LG.pendingEv){var e=LG.pendingEv;LG.pendingEv=null;lgSave();lgModalEv(e)}}
function lgRib(){var S=LG.S,ph=S.phase,h='',d=function(t,c){return '<div class="'+c+'">'+t+'</div>'};
 var g=ph==='group'?'on':'done';h+=d('GROUP '+Math.min(S.rd+(ph==='group'?1:0),3)+'/3',g);
 h+=d('SEMI',ph==='semi'?'on':ph==='final'||ph==='done'?'done':'');h+=d('FINAL',ph==='final'?'on':ph==='done'?(S.champ==='hero'?'win':'done'):'');return '<div class="lgRib">'+h+'</div>'}
function lgNextCard(){var S=LG.S,nx=lgNext();
 if(!nx){var done=S.phase==='done',champ=S.champ==='hero',T=TIERS[S.tier],nt=TIERS[LG.tier];
  var t=done?(champ?'CHAMPIONS!':'RUNNERS-UP'):'SEASON OVER',sub=done?(champ?(S.tier<2?'You earned promotion to the '+nt.name+'.':'Back-to-back is the next goal.'):'So close. Run it back next season.'):esc(S.why||'');
  var btn=done&&champ&&S.tier<2?'Enter the '+nt.name:'Start next season';
  return '<div class="lgNext"><div class="lab">'+T.name.toUpperCase()+' · SEASON '+S.no+'</div><div style="font:400 38px/1 Bangers,Impact;letter-spacing:.04em">'+t+'</div><div class="hint" style="border-color:#d62828">'+sub+'</div><button class="btn main" id="lgNewS">'+btn+'</button></div>'}
 var o=nx.opp,me=lgTeamRating(),them=o.rating,d=me-them,hc=d>=6?'#1f9d55':d>=-5?'#e0a020':'#d62828',ht=d>=6?'You are favoured. Do not get lazy.':d>=-5?'Even match. Execution decides it.':'They are stronger. Upgrade your squad or play smart.';
 return '<div class="lgNext"><div class="lab">'+esc(nx.label).toUpperCase()+' · '+nx.fmt.toUpperCase()+'</div><div class="vs"><div class="tm"><span class="ico">'+jerseySVG(LG.name.replace(/^Brgy\.\s*/i,'').slice(0,8),'',LG.col,lum(LG.col)>.6?'#111':'#fff')+'</span><b>'+esc(LG.name)+'</b><small>Rating '+me+'</small></div><div class="x">VS</div><div class="tm"><span class="ico">'+tIcon(o)+'</span><b>'+esc(o.name)+'</b><small>Rating '+them+' · '+esc(o.spec||'')+'</small></div></div><div class="hint" style="border-color:'+hc+'">'+ht+'</div>'+lgStory(o)+'<button class="btn main" id="lgPlay">PLAY</button></div>'}
function lgStory(o){var S=LG.S,sc;try{sc=lgScout(o)}catch(e){return ''}var rv=S.rival===o.id,R=RIVAL_OF[S.tier],ph=(S.phase==='final'||S.phase==='semi')?'f':'g',q='';
 if(rv){q='<div class="bub rv"><small>'+R.name.toUpperCase()+' · '+R.nick+'</small>'+pick(R[ph==='f'?'f':'g'])+'</div>'}
 else if(sc.star){var QS={Balanced:'We play simple. We play together.',Receiving:'Nothing drops on our side. Nothing.',Blocking:'You will see a wall. Then you will see the floor.',Attacking:'Hold your breath. It gets loud.',Serving:'Try receiving this.',Tempo:'Fast hands win games.'};q='<div class="bub"><small>'+esc(sc.star.name).toUpperCase()+' · '+esc(o.name)+'</small>'+(QS[o.spec]||'Let us play.')+'</div>'}
 return q+'<div class="scout"><b>SCOUTING</b><span>'+sc.c.H+' HITTER · '+sc.c.W+' WALL · '+sc.c.D+' DIGGER</span><span>Bring <i>'+sc.rec+'</i> serves'+(rv?' · <i>RIVAL ON COURT</i>':'')+'</span></div>'}
function lgTable(g){var S=LG.S,rows=lgStand(g);return '<table class="lgt"><tr><th>#</th><th>TEAM</th><th>W</th><th>L</th><th>SET</th><th>PTS</th></tr>'+rows.map(function(r,i){var t=lgTeam(r.id);return '<tr class="'+(r.id==='hero'?'me ':'')+(i<2?'q':'')+'"><td>'+(i+1)+'</td><td>'+esc(t.name)+'</td><td>'+r.w+'</td><td>'+r.l+'</td><td>'+(r.sw-r.sl>0?'+':'')+(r.sw-r.sl)+'</td><td>'+(r.pf-r.pa>0?'+':'')+(r.pf-r.pa)+'</td></tr>'}).join('')+'</table>'}
function lgBracket(){var S=LG.S;if(S.phase==='group')return '<div class="hint" style="border-color:#111">Top two in your group reach the semifinals. Win the semi, then the final.</div>';
 var h='<div class="brk"><div class="lgsub">SEMIFINALS</div>';S.semi.forEach(function(m){var a=lgTeam(m.a),b=lgTeam(m.b),me=m.a==='hero'||m.b==='hero';h+='<div class="m'+(me?' me':'')+'"><b'+(m.win===m.a?' class="w"':'')+'>'+esc(a.name)+'</b><i>'+(m.res?m.res.sa+'-'+m.res.sb:'vs')+'</i><b'+(m.win===m.b?' class="w"':'')+'>'+esc(b.name)+'</b></div>'});
 if(S.fin){var a=lgTeam(S.fin.a),b=lgTeam(S.fin.b);h+='<div class="lgsub">FINAL</div><div class="m me"><b'+(S.fin.win===S.fin.a?' class="w"':'')+'>'+esc(a.name)+'</b><i>vs</i><b'+(S.fin.win===S.fin.b?' class="w"':'')+'>'+esc(b.name)+'</b></div>'}return h+'</div>'}
function lgShelf(){var t=LG.titles||[],a=LG.awards||[];if(!t.length&&!a.length)return '';var h='<div class="lgsub">TROPHY SHELF</div><div class="shelf">';t.forEach(function(x){h+='<div class="tr"><span>🏆</span><b>'+esc(x.name)+'</b><small>Season '+x.season+'</small></div>'});a.forEach(function(x){h+='<div class="aw"><b>'+esc(TIERS[x.tier].short)+' S'+x.season+'</b><small>MVP '+esc(x.mvp)+(x.srv?' · SERVER '+esc(x.srv):'')+(x.blk?' · BLOCKER '+esc(x.blk):'')+'</small></div>'});return h+'</div>'}
function lgResults(){var h='<div class="hist">';var sh=lgShelf();if(!LG.hist.length)return sh+'<div class="hint" style="border-color:#111">No matches yet.</div>';LG.hist.slice(0,10).forEach(function(x){h+='<div><span>'+esc(TIERS[x.tier].short)+' S'+x.s+' · '+({g:'Group',s:'Semi',f:'Final'})[x.k]+' vs '+esc(x.opp)+'</span><span class="'+(x.win?'w':'l')+'">'+(x.win?'W ':'L ')+x.sets[0]+'-'+x.sets[1]+'</span></div>'});return h+'</div>'+sh}
function lgRender(){var S=LG.S,T=TIERS[S.tier],ovr=lgTeamRating(),h='';
 h+='<div class="lgTop"><button class="btn" id="lgHome" style="min-width:0;padding:2px 12px;font-size:18px">‹ Home</button>'+wallet()+'</div>';
 h+='<div class="lgHead"><span class="ico">'+jerseySVG(LG.name.replace(/^Brgy\.\s*/i,'').slice(0,8),CAREER.look.num,LG.col,lum(LG.col)>.6?'#111':'#fff')+'</span><span class="hc"><b>'+esc(LG.name).toUpperCase()+'</b><small>'+T.name+' · Season '+S.no+' · Record '+LG.rec.w+'-'+LG.rec.l+(LG.titles.length?' · 🏆×'+LG.titles.length:'')+'</small><span class="ovr">TEAM <b>'+ovr+'</b></span></span></div>';
 h+=lgRib()+lgNextCard();
 h+='<div class="lgTabs"><button data-t="stand" class="'+(LGT.tab==='stand'?'on':'')+'">STANDINGS</button><button data-t="brk" class="'+(LGT.tab==='brk'?'on':'')+'">BRACKET</button><button data-t="res" class="'+(LGT.tab==='res'?'on':'')+'">RESULTS</button></div>';
 if(LGT.tab==='stand')h+='<div class="lgsub">GROUP A (you)</div>'+lgTable(S.gA)+'<div class="lgsub">GROUP B</div>'+lgTable(S.gB);else if(LGT.tab==='brk')h+=lgBracket();else h+=lgResults();
 h+='<div class="lgMgr"><button class="btn" id="mgSquad">SQUAD<br><small>Lineup</small></button><button class="btn" id="mgShop">SHOP<br><small>Train · Hire · Gym</small></button><button class="btn" id="mgDrill">ENSAYO<br><small>Earn Ice Tubig</small></button><button class="btn" id="mgLook">LOCKER<br><small>Your look</small></button><button class="btn wide" id="mgRet" style="font-size:15px;background:#eee">Reset career</button></div>';
 $('#lgRoot').innerHTML=h}
$('#lgRoot').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;SFX.click();var id=b.id;
 if(b.dataset.t){LGT.tab=b.dataset.t;lgRender();return}
 if(id==='lgHome')homeOpen();else if(id==='lgPlay')lgPlay();else if(id==='mgSquad')sqOpen();else if(id==='mgShop')shOpen('sLeague');else if(id==='mgDrill'){lgRestore();TM.mode='career';startDrill()}
 else if(id==='mgLook'){lgRestore();TM.mode='career';careerOpenCreator();destroyPreview();show('sTeam')}
 else if(id==='lgNewS'){var S=LG.S;if(S.phase==='done'&&S.champ==='hero'&&S.tier<LG.tier){}lgNewSeason();lgSave();lgRender();window.scrollTo(0,0)}
 else if(id==='mgRet'){lgModal('<h3>RESET?</h3><p>This erases your player, team, squad and league progress.</p><button class="btn main" id="rtYes">Erase everything</button><button class="btn" id="rtNo">Keep playing</button>')}});
function lgModal(html){var m=$('#lgModal');m.innerHTML='<div class="box">'+html+'</div>';m.hidden=false}
$('#lgModal').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;SFX.click();
 if(b.id==='rtYes'){try{localStorage.removeItem('palo.career.v1');localStorage.removeItem(LGKEY)}catch(x){}LG=null;CAREER=null;$('#lgModal').hidden=true;lgRestore();homeOpen()}
 else $('#lgModal').hidden=true});
function lgModalEv(ev){var S=LG.S,T=TIERS[S.tier],m={semi:['SEMIFINALS!','You finished top two in your group. Two wins from the trophy.'],final:['THE FINAL!','You beat them in the semifinal. One match decides the title.'],
  out:['SEASON OVER',esc(S.why||'')+' Train up, hire better, come back stronger.'],champ:['CHAMPIONS!',S.tier<2?'You won the '+T.name+'. Promoted to the '+TIERS[LG.tier].name+'. Opponents there hit harder, so spend your Ice Tubig.':'You won the '+T.name+' again. A dynasty.'],runner:['RUNNERS-UP','Lost the final. Stay in the league and take the title next season.']}[ev];
 if(!m)return;SFX.dialog();lgModal('<h3>'+m[0]+'</h3><p>'+m[1]+'</p><button class="btn main" id="mdOk">OK</button>')}
/* after a league match: the Continue button on the result screen */
$('#oCont').addEventListener('click',function(){SFX.click();$('#pauseBtn').style.display='none';M.lg=null;resetMatch('demo');lgOpen()});

/* ---------- squad / lineup ---------- */
function sqOpen(){SQ.slot=-1;show('sSquad');sqRender()}
function mcard(m,on,extra){var ov=ovrOf(m),you=pdisp(m);return '<button class="mc'+(on?' on':'')+'" data-id="'+(you?'hero':m.id)+'"><span class="top"><span class="pos">'+m.pos+'</span><span class="nm">'+esc(m.name).toUpperCase()+' #'+m.num+'</span>'+(you?'<span class="you">YOU</span>':'')+'<span class="you" style="background:'+RTYPES[rtOf(m.pos,m.stats.pass,m.stats.dig)].col+'">'+RTYPES[rtOf(m.pos,m.stats.pass,m.stats.dig)].n+'</span>'+(function(){var id=you?'hero':m.id,inj=(LG.inj||{})[id],ft=(LG.fat||{})[id]||0;return inj>0?'<span class="you" style="background:#d62828">INJURED '+inj+'</span>':ft>=60?'<span class="you" style="background:#e0a020">TIRED</span>':ft>=35?'<span class="you" style="background:#999">WORN</span>':''})()+'<span class="ov">'+ov+'<small>'+stars(starsOf(ov)).slice(0,5)+'</small></span></span>'+chipStats(m,3)+(extra||'')+'</button>'}
function sqRender(){lgFixLineup();var h='<div class="lgTop"><button class="btn" id="sqBack" style="min-width:0;padding:2px 12px;font-size:18px">‹ League</button><span class="wallet" style="font-size:16px">RATING <b>'+lgTeamRating()+'</b></span></div><div class="lgsub">STARTING LINEUP · tap a slot to swap</div>';
 SLOTS.forEach(function(pos,i){var id=LG.lineup[i],m=lgSpec(id);h+='<div style="display:flex;gap:6px;align-items:stretch">'+mcard(m,SQ.slot===i).replace('class="mc','data-slot="'+i+'" class="mc')+'</div>'});
 if(SQ.slot>=0){var pos=SLOTS[SQ.slot],cur=LG.lineup[SQ.slot];h+='<div class="lgsub">CHOOSE A '+POSDEF[pos].name.toUpperCase()+'</div>';
  if(cur==='hero')h+='<div class="hint" style="border-color:#111">Your player holds this slot. Pick another slot to rotate teammates.</div>';
  else{var c=lgAll().filter(function(m){return m.pos===pos&&(m.id||'hero')!==cur});if(!c.length)h+='<div class="hint" style="border-color:#d62828">No other '+pos+' on the squad. Hire one in the Shop.</div>';
   c.forEach(function(m){var id=pdisp(m)?'hero':m.id,inL=LG.lineup.indexOf(id)>=0;h+=mcard(m,false,'<span class="chips"><span class="tag">'+(inL?'IN LINEUP':'BENCH')+'</span></span>').replace('class="mc','data-pick="'+id+'" class="mc')})}}
 var bench=LG.squad.filter(function(s){return s.id!=='hero'&&LG.lineup.indexOf(s.id)<0});
 h+='<div class="lgsub">BENCH ('+bench.length+') · roster '+LG.squad.length+'/12</div>';if(!bench.length)h+='<div class="hint" style="border-color:#111">Empty. Hire depth in the Shop.</div>';
 bench.forEach(function(s){var m=lgSpec(s.id);h+='<div style="display:flex;gap:6px;align-items:stretch">'+mcard(m,false)+'<button class="sm" data-rel="'+m.id+'" style="align-self:center">RELEASE</button></div>'});
 $('#sqRoot').innerHTML=h}
$('#sqRoot').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;SFX.click();
 if(b.id==='sqBack'){lgOpen();return}
 if(b.dataset.rel){var m=lgSpec(b.dataset.rel),back=Math.round(lgCost(m)*.4);if(b.dataset.sure===m.id){LG.squad=LG.squad.filter(function(s){return s.id!==m.id});CAREER.pawis+=back;saveCareer();lgSave();sqRender();return}
  b.dataset.sure=m.id;b.textContent='SELL +'+back+'?';return}
 var sl=b.dataset.slot,pk=b.dataset.pick;
 if(sl!=null){SQ.slot=SQ.slot===+sl?-1:+sl;sqRender();return}
 if(pk!=null&&SQ.slot>=0){var cur=LG.lineup[SQ.slot],j=LG.lineup.indexOf(pk);if(j>=0)LG.lineup[j]=cur;LG.lineup[SQ.slot]=pk;SQ.slot=-1;lgSave();sqRender()}});

/* ---------- shop ---------- */
function shOpen(back){SH.back=back||'sTitle';if(!LG)lgLoad();if(!LG||!CAREER||!CAREER.created){return false}show('sShop');shRender();return true}
function shRender(){var h='<div class="lgTop"><button class="btn" id="shBack" style="min-width:0;padding:2px 12px;font-size:18px">‹ Back</button>'+wallet()+'</div>';
 h+='<div class="lgTabs">'+[['train','TRAIN'],['hire','HIRE'],['fac','FACILITIES'],['kit','KIT']].map(function(t){return '<button data-t="'+t[0]+'" class="'+(SH.tab===t[0]?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div>';
 if(SH.tab==='train'){var all=lgAll(),m=lgSpec(SH.pid)||all[0];SH.pid=pdisp(m)?'hero':m.id;
  h+='<div class="sqtabs">'+all.map(function(x){var id=pdisp(x)?'hero':x.id;return '<button class="chip'+(id===SH.pid?' on':'')+'" data-pid="'+id+'">'+esc(x.name).toUpperCase()+'</button>'}).join('')+'</div>'+mcard(m,false);
  h+='<div class="panel" style="width:100%">'+STATS.map(function(k){var v=m.stats[k[0]],cap=capOf(m,k[0]),c=lgTrainCost(m,k[0]),full=v>=cap,can=!full&&CAREER.pawis>=c;return '<div class="trRow"><span class="n">'+k[1].toUpperCase()+'</span><span class="pips" style="gap:2px">'+(function(){var s='';for(var i=1;i<=10;i++)s+='<i style="width:100%;height:9px'+(i<=v?';background:#d62828':(i>cap?';background:#ccc':''))+'"></i>';return s})()+'</span><span class="v">'+v+'</span><button class="sm buy" data-tr="'+k[0]+'"'+(can?'':' disabled')+'>'+(full?'MAX':c)+'</button></div>'}).join('')+'</div>'+
  '<div class="lgsub">SERVE LOADOUT · pick up to 3</div><div class="panel" style="width:100%;gap:6px">'+(function(){var kit=svSpecKit(m),s=m.stats.serve,o='';Object.keys(SVUNL).sort(function(a,b){return (SVHOME[a]===svGroup(m.pos)?0:1)-(SVHOME[b]===svGroup(m.pos)?0:1)||SVUNL[a]-SVUNL[b]}).forEach(function(c){var need=svNeed(m.pos,c),open=need<=s,on=kit.indexOf(c)>=0,bt=Object.keys(RTYPES).filter(function(k){return RTYPES[k].weak===SVFAM[c]})[0];
   o+='<button class="svc'+(on?' on':'')+(open?'':' lock')+'" data-sv="'+c+'"'+(open?'':' disabled')+'><b>'+SVNAME[c]+'</b><small>'+FAMN[SVFAM[c]]+' · beats '+RTYPES[bt].n+'</small><i>'+(open?(on?'LOADED':'TAP'):'SERVE '+need)+'</i></button>'});return o})()+'</div>'+
  '<div class="hint" style="border-color:#111">+0.5 per upgrade. Position caps apply (grey pips). Win matches and run Ensayo to earn Ice Tubig.'+(pdisp(m)&&m.sp?' Your '+m.sp+' free skill points are in the Locker.':'')+'</div>'}
 else if(SH.tab==='hire'){var list=lgMarket();h+='<div class="hint" style="border-color:#111">Scouts bring new faces after every season. Roster '+LG.squad.length+'/12.</div>';
  list.forEach(function(m){var hired=LG.squad.some(function(s){return s.id===m.id}),can=!hired&&CAREER.pawis>=m.cost&&LG.squad.length<12;h+=mcard(m,false,'<span class="chips"><span class="tag">'+m.tag+'</span><span>'+m.H.toFixed(2)+'m</span></span><span style="display:flex;justify-content:flex-end"><span class="sm buy" data-hire="'+m.id+'" style="'+(can?'':'opacity:.35')+'">'+(hired?'HIRED':'HIRE · '+m.cost)+'</span></span>')});
  h+='<button class="btn" id="shScout" style="min-width:0;width:100%"'+(CAREER.pawis>=75?'':' disabled')+'>Scout again · 75</button>'}
 else if(SH.tab==='kit'){var own=LG.kitOwn||[],cur=LG.pat||'plain',ink=lum(LG.col)>.6?'#111':'#fff';
  h+='<div class="hint" style="border-color:#111">Jersey designs for the whole team. Buy once, switch any time. Your team colour stays.</div><div class="kitGrid">';
  KITDES.forEach(function(d){var has=d.cost===0||own.indexOf(d.id)>=0,on=cur===d.id,can=!has&&CAREER.pawis>=d.cost;
   h+='<div class="kitc'+(on?' on':'')+'"><span class="ico">'+jerseyDesignSVG(d.id,LG.col,ink)+'</span><b>'+d.name.toUpperCase()+'</b>'+(on?'<span class="sm buy" style="opacity:.6">WEARING</span>':has?'<button class="sm buy" data-kwear="'+d.id+'">WEAR</button>':'<button class="sm buy" data-kbuy="'+d.id+'"'+(can?'':' disabled')+'>BUY · '+d.cost+'</button>')+'</div>'});
  h+='</div>'}
 else{FAC.forEach(function(f){var lv=LG.fac[f.id]||0,max=lv>=3,c=f.cost[lv];h+='<div class="facc"><div class="t"><span>'+f.icon+'</span>'+f.name.toUpperCase()+'</div><div class="pips">'+[0,1,2].map(function(i){return '<i class="'+(i<lv?'f':'')+'"></i>'}).join('')+'</div><p>'+f.desc+'</p><button class="sm buy" data-fac="'+f.id+'"'+(max||CAREER.pawis<c?' disabled':'')+' style="align-self:flex-end">'+(max?'MAXED':'UPGRADE · '+c)+'</button></div>'})}
 $('#shRoot').innerHTML=h}
$('#shRoot').addEventListener('click',function(e){var b=e.target.closest('button,.sm');if(!b)return;SFX.click();
 if(b.id==='shBack'){if(SH.back==='sLeague')lgOpen();else homeOpen();return}
 if(b.dataset.t){SH.tab=b.dataset.t;shRender();return}if(b.dataset.pid){SH.pid=b.dataset.pid;shRender();return}
 if(b.dataset.sv){var m=lgSpec(SH.pid),c=b.dataset.sv,k=svSpecKit(m).slice(),i=k.indexOf(c);if(i>=0){if(k.length>1)k.splice(i,1)}else{if(k.length>=3)k.shift();k.push(c)}m.svLoad=k;saveCareer();lgSave();SFX.tab();shRender();return}
 if(b.dataset.tr){var m=lgSpec(SH.pid),k=b.dataset.tr,c=lgTrainCost(m,k);if(CAREER.pawis>=c&&m.stats[k]<capOf(m,k)){CAREER.pawis-=c;m.stats[k]=Math.min(capOf(m,k),m.stats[k]+.5);SFX.dialog();saveCareer();lgSave();shRender()}return}
 if(b.dataset.hire){var m=lgMarket().filter(function(x){return x.id===b.dataset.hire})[0];if(m&&CAREER.pawis>=m.cost&&LG.squad.length<12&&!LG.squad.some(function(s){return s.id===m.id})){CAREER.pawis-=m.cost;LG.squad.push(m);SFX.dialog();saveCareer();lgSave();shRender()}return}
 if(b.id==='shScout'&&CAREER.pawis>=75){CAREER.pawis-=75;lgMarket(true);saveCareer();shRender();return}
 if(b.dataset.kbuy){var d=KITDES.filter(function(x){return x.id===b.dataset.kbuy})[0];if(d&&CAREER.pawis>=d.cost){CAREER.pawis-=d.cost;LG.kitOwn=(LG.kitOwn||[]).concat([d.id]);LG.pat=d.id;TM.homeSig=null;SFX.dialog();saveCareer();lgSave();shRender()}return}
 if(b.dataset.kwear){LG.pat=b.dataset.kwear;TM.homeSig=null;SFX.tab();lgSave();shRender();return}
 if(b.dataset.fac){var f=FAC.filter(function(x){return x.id===b.dataset.fac})[0],lv=LG.fac[f.id]||0;if(lv<3&&CAREER.pawis>=f.cost[lv]){CAREER.pawis-=f.cost[lv];LG.fac[f.id]=lv+1;SFX.dialog();saveCareer();lgSave();shRender()}}});
$('#hmShop').addEventListener('click',function(){SFX.click();ac();if(!shOpen('sTitle')){lgModalHome()}});
function lgModalHome(){/* no career yet: nothing to shop for */var el=$('#hmTag');el.hidden=false;el.innerHTML='<b>CREATE YOUR PLAYER FIRST</b>';setTimeout(function(){el.hidden=true},2200)}

/* ---------- home ---------- */
function homeHero(){var has=CAREER&&CAREER.created&&LG&&HM.mode==='liga';var t=$('#sTitle');t.classList.toggle('hero3d',!!has);
 if(!has){if(TM.view==='home'){TM.view='body';TM.pose='idle'}if(UI.screen==='team'&&!document.querySelector('#sTeam:not(.hide)')){UI.screen='sTitle'}return}
 CAREER.look.kitOv=lgKit(LG.col,CAREER.pos==='L',LG.pat,LG.crest);try{roomBuild()}catch(e){}TM.mode='career';TM.view='home';TM.pose='hero';TM.yaw=-14;TM.tgt=null;TM.lv=null;TM.fr=null;
 var sig=CAREER.look.name+CAREER.look.num+LG.col+(LG.pat||'')+JSON.stringify(CAREER.look.hair)+CAREER.look.H;if(!TM.C||TM.homeSig!==sig){window.LGK=1;previewBuild();window.LGK=LGA?1:0;TM.homeSig=sig}
 UI.screen='team';GLH=1;size()}
function homeOpen(){TM.mode='team';destroyPreview();lgRestore();show('sTitle');homeRender()}
function homeRender(){var has=CAREER&&CAREER.created&&LG;$('#hmHero').innerHTML=has&&HM.mode==='liga'?jerseySVG(LG.name.replace(/^Brgy\.\s*/i,'').slice(0,8),CAREER.look.num,LG.col,lum(LG.col)>.6?'#111':'#fff'):jerseySVG((PROFILE&&PROFILE.name)||'PALO',(PROFILE&&PROFILE.num)||'!','#d62828','#fff');$('#sTitle').classList.toggle('noHero',true);
 var tag=$('#hmTag');if(has){tag.hidden=false;tag.innerHTML='<b>'+esc(CAREER.look.name).toUpperCase()+' #'+CAREER.look.num+'</b><span>'+esc(LG.name)+' · '+TIERS[LG.tier].short+'</span>'}else tag.hidden=true;
 $('#hmStart').textContent=has?'CONTINUE':'START';
 document.querySelectorAll('#hmModes button').forEach(function(b){b.classList.toggle('on',b.dataset.hm===HM.mode)})}
$('#hmModes').addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.disabled)return;HM.mode=b.dataset.hm;SFX.tab();homeRender();homeHero();if(HM.mode!=='liga'){UI.screen='sTitle';GLH=DECK;size()}});
$('#hmStart').addEventListener('click',function(){ac();SFX.click();
 if(!PROFILE){show('sWelcome');return}
 if(HM.mode==='classic'){show('sMode');return}
 if(!LG)lgLoad();if(CAREER&&CAREER.created&&LG){lgOpen();return}
 CAREER=newCareer();TM.mode='career';careerOpenCreator();destroyPreview();show('sTeam')});
lgLoad();if(LG&&CAREER&&CAREER.created)lgFixLineup();setTimeout(function(){homeRender();homeHero()},0);

/* ---------- tutorial ---------- */
var TUT={pg:0,raf:0,t0:0,lock:0},TUTKEY='palo.tut.v1';
var TW={good:.55,perf:.8,red:.28},TDUR=1.15;
function tutSeen(){try{return !!localStorage.getItem(TUTKEY)}catch(e){return false}}
function tutDone(){try{localStorage.setItem(TUTKEY,'1')}catch(e){}}
function zbar(extra){return '<div class="zbar" id="zb"><i class="z1">TOO EARLY</i><i class="z2">BAD</i><i class="z3">GOOD</i><i class="z4">PERFECT</i>'+(extra||'')+'</div><div class="zlab"><span>ring just appeared</span><span>ball contact</span></div>'}
var TPAGES=[
 function(){return '<h2>WELCOME TO <span>PALO!</span></h2><p>6 v 6 barangay volleyball. You control <b>every touch</b> of your team: serve, receive, set, spike and block.</p><div class="tcard"><b class="k">THE ONE RULE</b><p>Almost everything is about <b>timing</b>. A ring shrinks toward the ball. When it hits the <b style="color:#1f9d55">green</b>, you act. The next pages teach exactly when.</p></div><div class="tcard"><b class="k">WHAT YOU PLAY</b><p>Build a player, lead a team through <b>Barangay Liga → Inter-Town → Pro League</b>, earn <b>Ice Tubig</b>, hire teammates and upgrade your squad.</p></div>'},
 function(){return '<h2>TIMING <span>IS EVERYTHING</span></h2><p>Every touch gets a ring that <b>shrinks toward the ball</b>. It lasts about <b>1.1 seconds</b>. The colour tells you how good the touch will be.</p>'+zbar()+'<div class="tcard"><p><b style="color:#d62828">RED / too early</b> (first ~0.3 s): risk of a <b>fault</b>: net, out, double contact, foot fault.<br><b style="color:#c9772a">BAD</b>: weak touch, easy for the other side.<br><b style="color:#e8a33a">GOOD</b>: solid. The last 0.45 s before contact.<br><b style="color:#1f9d55">PERFECT</b>: the <b>last ~0.23 s</b>. This is the one you want.</p></div><p>A higher stat widens the green. Press <b>too late</b> and the ball drops.</p>'},
 function(){return '<h2>TRY <span>THE TIMING</span></h2><p>The ring shrinks onto the ball. Tap when the ring meets the ball. Your result shows how many milliseconds off you were.</p><div class="ringBox" id="rbox"><div class="rg" id="rg"></div><div class="ball" id="rball"></div><div class="res" id="rres">READY</div></div>'+zbar('<span class="mk" id="rmk" style="display:none"></span>')+'<button class="tapBtn" id="tapB">TAP!</button><p id="rstat" style="text-align:center;font-weight:700">Aim for green. Best of your last 5 shows below.</p>'},
 function(){return '<h2>SERVING</h2><div class="tcard"><b class="k">1 · PICK A SERVE</b><p>The buttons above the court show your loaded serves. Each one is tagged with the type it beats.</p></div><div class="tcard"><b class="k">2 · AIM</b><p>Swipe layout: drag to aim, release on the ring. Classic: left stick aims.</p></div><div class="tcard"><b class="k">3 · TIME IT</b><p>Release / press when the ring is <b style="color:#1f9d55">smallest (green)</b>. Perfect serves land exactly where you aimed. Early presses can hit the net or go out. The jump serve has a <b>foot fault</b> if you go too early.</p></div><div class="tcard"><b class="k">8 SECOND RULE</b><p>Wait too long and you are called for delay. Serve within 8 seconds of the whistle.</p></div>'},
 function(){return '<h2>SERVE <span>TYPES</span></h2><p>Every player has a <b>type</b>, shown under their feet next to their position (OH, MB, S, L, OPP). Pick the serve that <b>beats</b> the type you aim at.</p><div class="tcard"><div class="tri"><span class="a">FLOAT</span><em>›</em><span class="b" style="border-color:#d62828">HITTER</span><span class="a">POWER</span><em>›</em><span class="b" style="border-color:#1f4fb4">WALL</span><span class="a">SOFT</span><em>›</em><span class="b" style="border-color:#1f9d55">DIGGER</span></div></div><div class="tcard"><p><b>Beaten</b> means the receiver\'s timing window shrinks and the CPU passes worse. <b>Resisted</b> means the opposite:<br><b style="color:#d62828">HITTER</b> shrugs off power. <b style="color:#1f4fb4">WALL</b> shrugs off soft. <b style="color:#1f9d55">DIGGER</b> shrugs off float.</p><p><b>Types:</b> OH/OPP = HITTER (or DIGGER if their pass and dig are both high), MB/S = WALL, Libero = DIGGER.<br><b>Serves:</b> Float = Float, Jump Float. Power = Power, Jump Power. Soft = Underhand, Sky Ball.</p></div><p>The CPU reads types too. Watch what they throw at you.</p>'},
 function(){return '<h2>RECEIVE, SET <span>&amp; SPIKE</span></h2><div class="tcard"><b class="k">RECEIVE / DIG</b><p>The ring appears under the player who will touch the ball. Press on green. Perfect = the ball lands soft on the setter\'s hands.</p></div><div class="tcard"><b class="k">SET</b><p>Pick who gets it: drag onto a teammate\'s zone. <b>Middle zone then over the net</b> = quick attack. Better Set rating = better sets.</p></div><div class="tcard"><b class="k">SPIKE &amp; BLOCK</b><p>Same ring, same green. Perfect hits fill <b>HYPE</b>. When it is full, your next spike is a <b>SUPER PALO</b>. Try the plays strip: <b>Decoy</b> fakes a quick and hits another spot, <b>Pipe</b> is a back-row attack.</p></div><div class="tcard"><b class="k">NOT PRESSING</b><p>If you do nothing, the ball drops. Pressing deep in the red can fault.</p></div>'},
 function(){return '<h2>YOUR <span>SERVE LOADOUT</span></h2><p>In the <b>Shop → Train</b> tab pick up to <b>3 serves</b> per player. They unlock with the <b>Serve</b> stat.</p><div class="tcard"><b class="k">HITTERS (OH / OPP)</b><p>Sky Ball (Serve 2), Power (5), Jump Power (7).</p><b class="k">SETTERS, BLOCKERS &amp; LIBERO</b><p>Underhand (1), Float (3), Jump Float (5).</p><p>Anyone can learn the other group\'s serves for <b>+2.5 more Serve</b>.</p></div><div class="tcard"><b class="k">SQUAD TIP</b><p>Mix types in your serve loadout so you always have an answer: float for hitters, power for walls, soft for diggers.</p></div>'},
 function(){return '<h2>READY?</h2><div class="tcard"><p><b>Win the group</b> (top 2 of 4) → <b>Semifinal</b> → <b>Final</b>. Win the final to move up a league. Earn <b>Ice Tubig</b> every match, then train, hire and upgrade facilities in the Shop.</p></div><div class="tcard"><b class="k">REMEMBER</b><p>Green ring = perfect touch. Aim at the type you beat. Check the badge under every player.</p></div><p style="text-align:center">You can reopen this from the home screen: <b>Tutorial</b>.</p>'}];
function tutRender(){cancelAnimationFrame(TUT.raf);TUT.raf=0;$('#tutBody').innerHTML=TPAGES[TUT.pg]();$('#tutPg').textContent='PAGE '+(TUT.pg+1)+' / '+TPAGES.length;$('#tutPrev').style.visibility=TUT.pg?'visible':'hidden';$('#tutNext').textContent=TUT.pg===TPAGES.length-1?'Let\'s play!':'Next ›';
 $('#tutBody').scrollTop=0;if(TUT.pg===2)tutRing()}
function tutRing(){TUT.t0=performance.now();TUT.lock=0;TUT.hist=[];var rg=$('#rg'),res=$('#rres'),mk=$('#rmk'),ball=$('#rball');
 function colr(k){return k<TW.red?'#d62828':k<TW.good?'#c9772a':k<TW.perf?'#e8a33a':'#1f9d55'}
 function tick(){if(!$('#rg')){return}var k=(performance.now()-TUT.t0)/(TDUR*1000);
  if(!TUT.lock){var sc=1-Math.min(k,1.15)*0.82+0.0;rg.style.transform='scale('+Math.max(.08,sc)+')';rg.style.borderColor=colr(k);
   if(k>1.18){TUT.lock=1;res.textContent='TOO LATE: BALL DROPPED';TUT.hist.push(null);setTimeout(function(){if($('#rg')){res.textContent='READY';mk.style.display='none';TUT.t0=performance.now();TUT.lock=0}},1100)}}
  TUT.raf=requestAnimationFrame(tick)}
 $('#tapB').onclick=function(){if(TUT.lock)return;var k=(performance.now()-TUT.t0)/(TDUR*1000),ms=Math.round((k-1)*TDUR*1000),q=k<TW.red?'TOO EARLY! FAULT RISK':k<TW.good?'BAD':k<TW.perf?'GOOD':'PERFECT!';TUT.lock=1;SFX.click();
  res.textContent=q;mk.style.display='block';mk.style.left=Math.min(100,k*100)+'%';mk.className='mk'+(k>=TW.perf?' u':'');TUT.hist.push(Math.abs(ms));
  var last=TUT.hist.filter(function(x){return x!=null}).slice(-5);$('#rstat').innerHTML=(ms<=0?Math.abs(ms)+' ms before the ball':ms+' ms after the ball')+' · best of last '+last.length+': <b>'+Math.min.apply(null,last)+' ms</b>';
  setTimeout(function(){if($('#rg')){res.textContent='READY';mk.style.display='none';TUT.t0=performance.now();TUT.lock=0}},1100)};
 tick()}
function tutOpen(){TUT.pg=0;show('sTut');tutRender()}
function tutClose(play){cancelAnimationFrame(TUT.raf);tutDone();var go=TUT.after;TUT.after=null;if(play&&PROFILE){coachStart();return}if(PROFILE){show('sTitle');homeRender()}else show('sWelcome')}
$('#tutNext').addEventListener('click',function(){SFX.click();if(TUT.pg>=TPAGES.length-1){tutClose(true);return}TUT.pg++;tutRender()});
$('#tutPrev').addEventListener('click',function(){SFX.click();if(TUT.pg>0){TUT.pg--;tutRender()}});
$('#tutSkip').addEventListener('click',function(){SFX.click();tutClose()});
$('#hmTut').addEventListener('click',function(){SFX.click();ac();tutOpen()});
(function(){var w=$('#wGo');w.addEventListener('click',function(){setTimeout(function(){if(PROFILE&&!tutSeen())tutOpen()},0)},true);if(PROFILE&&!tutSeen())setTimeout(tutOpen,50)})();

/* ===== src/locker.js ===== */
/* ---------- home screen locker room: set dressing + teammates walking, stretching and tying their shoes ---------- */
(function(){function L(id,keys){CLIPS.push({id:id,hidden:1,loop:1,name:id,net:null,keys:keys})}
 var ARM0={aL:[12,10,0,8,0],aR:[12,10,0,8,0]};
 L('lr_sit',[{t:0,P:P({p:2,h:[0,-18,0],aL:[40,12,0,30,0],aR:[40,12,0,30,0],lL:[86,8,0,90,0,0],lR:[86,8,0,90,0,0]})},{t:1.3,P:P({p:2,h:[0,18,0],aL:[40,12,0,30,0],aR:[40,12,0,30,0],lL:[86,8,0,90,0,0],lR:[86,8,0,90,0,0]})},
  {t:2.2,P:P({p:30,s:[14],h:[18],aL:[75,8,0,15,0],aR:[75,8,0,15,0],lL:[86,8,0,90,0,0],lR:[86,8,0,90,0,0]})},{t:3.6,P:P({p:36,s:[16],h:[22],aL:[84,8,0,22,0],aR:[84,8,0,22,0],lL:[86,8,0,90,0,0],lR:[86,8,0,90,0,0]})},{t:4.4,P:P({p:2,h:[0,0,0],aL:[40,12,0,30,0],aR:[40,12,0,30,0],lL:[86,8,0,90,0,0],lR:[86,8,0,90,0,0]})},{t:5.2,P:P({p:2,h:[0,-18,0],aL:[40,12,0,30,0],aR:[40,12,0,30,0],lL:[86,8,0,90,0,0],lR:[86,8,0,90,0,0]})}]);
 L('lr_stretch',[{t:0,P:P({p:0,aL:[8,10,0,8,0],aR:[8,10,0,8,0]})},{t:1.0,P:P({p:26,n:[-10,0],h:[-16,0,0],aL:[55,6,0,6,0],aR:[55,6,0,6,0],lL:[70,6,0,105,0,1],lR:[70,6,0,105,0,1]})},{t:1.8,P:P({p:30,n:[-10,0],h:[-16,0,0],aL:[62,6,0,6,0],aR:[62,6,0,6,0],lL:[74,6,0,110,0,1],lR:[74,6,0,110,0,1]})},{t:2.6,P:P({p:6,aL:[20,10,0,70,0],aR:[8,10,0,8,0],lL:[8,6,0,10,0,1],lR:[8,6,0,10,0,1]})},{t:4.2,P:P({p:6,aL:[20,10,0,70,0],aR:[8,10,0,8,0],lL:[8,6,0,10,0,1],lR:[8,6,0,10,0,1]})},{t:5.0,P:P({p:0,aL:[8,10,0,8,0],aR:[8,10,0,8,0]})}]);
 L('lr_chat',[{t:0,P:P({h:[0,-14,0],aR:[70,20,0,100,0],aL:[12,10,0,8,0]})},{t:1.1,P:P({h:[0,-6,0],aR:[96,24,0,70,0],aL:[12,10,0,8,0]})},{t:2.2,P:P({h:[0,-14,0],aR:[70,20,0,100,0],aL:[12,10,0,8,0]})}])})();
var HR={g:null,npc:[],sig:'',on:false,vis:null,fl:null};
function roomTex(kind,col){var c=document.createElement('canvas'),o,t;
 if(kind==='floor'){c.width=c.height=256;o=c.getContext('2d');o.fillStyle='#2b2f37';o.fillRect(0,0,256,256);o.strokeStyle='#3b414c';o.lineWidth=3;o.strokeRect(0,0,256,256);t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,6);return t}
 if(kind==='logo'){c.width=c.height=512;o=c.getContext('2d');o.clearRect(0,0,512,512);o.fillStyle=col;o.beginPath();o.arc(256,256,240,0,7);o.fill();o.lineWidth=18;o.strokeStyle='#f4f1ea';o.stroke();o.lineWidth=8;o.strokeStyle='#111';o.beginPath();o.arc(256,256,256-4,0,7);o.stroke();o.fillStyle='#fff';o.font='190px Bangers,Impact,sans-serif';o.textAlign='center';o.textBaseline='middle';o.lineWidth=18;o.strokeStyle='#111';var ini=(window.__hrName||'PL').split(/\s+/).map(function(w){return w[0]}).join('').slice(0,3);o.strokeText(ini,256,268);o.fillText(ini,256,268);return new THREE.CanvasTexture(c)}
 if(kind==='jersey'){var num=arguments[2]||'7',nm=arguments[3]||'';c.width=256;c.height=340;o=c.getContext('2d');o.lineJoin='round';o.lineCap='round';
  /* wooden hanger + hook */
  o.strokeStyle='#8a8f98';o.lineWidth=7;o.beginPath();o.moveTo(128,2);o.lineTo(128,16);o.arc(138,16,10,Math.PI,Math.PI*1.9);o.stroke();
  o.fillStyle='#b98a55';o.strokeStyle='#111';o.lineWidth=5;o.beginPath();o.moveTo(128,24);o.lineTo(46,64);o.lineTo(52,72);o.lineTo(128,40);o.lineTo(204,72);o.lineTo(210,64);o.closePath();o.fill();o.stroke();
  /* shirt body */
  var P=function(){o.beginPath();o.moveTo(70,58);o.lineTo(30,76);o.quadraticCurveTo(14,96,16,128);o.lineTo(46,134);o.quadraticCurveTo(52,112,56,102);o.quadraticCurveTo(52,206,50,318);o.quadraticCurveTo(128,330,206,318);o.quadraticCurveTo(204,206,200,102);o.quadraticCurveTo(204,112,210,134);o.lineTo(240,128);o.quadraticCurveTo(242,96,226,76);o.lineTo(186,58);o.quadraticCurveTo(128,112,70,58);o.closePath()};
  P();o.fillStyle=col;o.fill();
  o.save();P();o.clip();
  var gr=o.createLinearGradient(0,0,256,0);gr.addColorStop(0,'rgba(0,0,0,.34)');gr.addColorStop(.22,'rgba(0,0,0,0)');gr.addColorStop(.62,'rgba(255,255,255,.1)');gr.addColorStop(1,'rgba(0,0,0,.34)');o.fillStyle=gr;o.fillRect(0,0,256,340);
  o.fillStyle='rgba(0,0,0,.2)';o.fillRect(0,300,256,40);
  o.strokeStyle='rgba(0,0,0,.2)';o.lineWidth=5;[[96,130,88,300],[162,130,172,300],[128,150,128,290]].forEach(function(l){o.beginPath();o.moveTo(l[0],l[1]);o.quadraticCurveTo((l[0]+l[2])/2+6,(l[1]+l[3])/2,l[2],l[3]);o.stroke()});
  /* side panels, sleeve cuffs and hem trim */
  o.fillStyle='rgba(255,255,255,.9)';o.fillRect(0,282,256,9);o.beginPath();o.moveTo(14,114);o.lineTo(44,122);o.lineTo(46,134);o.lineTo(16,128);o.fill();o.beginPath();o.moveTo(242,114);o.lineTo(212,122);o.lineTo(210,134);o.lineTo(240,128);o.fill();
  o.restore();
  /* collar */
  o.strokeStyle='#fff';o.lineWidth=9;o.beginPath();o.moveTo(70,58);o.quadraticCurveTo(128,112,186,58);o.stroke();o.strokeStyle='#111';o.lineWidth=3;o.beginPath();o.moveTo(70,64);o.quadraticCurveTo(128,118,186,64);o.stroke();
  P();o.strokeStyle='#111';o.lineWidth=6;o.stroke();
  /* name + number (back of the shirt) */
  o.textAlign='center';o.fillStyle='#fff';o.strokeStyle='#111';o.lineWidth=6;o.font='28px Bangers,Impact,sans-serif';if(nm){o.strokeText(nm,128,150);o.fillText(nm,128,150)}
  o.font='128px Bangers,Impact,sans-serif';o.strokeText(num,128,262);o.fillText(num,128,262);return new THREE.CanvasTexture(c)}
 if(kind==='tile'){c.width=c.height=128;o=c.getContext('2d');o.fillStyle='#cdc5b3';o.fillRect(0,0,128,128);o.fillStyle='#bbb29d';o.fillRect(0,0,64,64);o.fillRect(64,64,64,64);o.strokeStyle='#8f877a';o.lineWidth=2;o.strokeRect(0,0,128,128)}
 else{c.width=512;c.height=160;o=c.getContext('2d');o.fillStyle=col;o.fillRect(0,0,512,160);o.fillStyle='#fff';o.fillRect(0,0,512,14);o.fillRect(0,146,512,14);o.fillStyle='#111';o.font='96px Bangers,Impact,sans-serif';o.textAlign='center';o.textBaseline='middle';var nm=String(col===null?'':window.__hrName||'PALO!');o.lineWidth=14;o.strokeStyle='#111';o.strokeText(nm,256,84);o.fillStyle='#fff';o.fillText(nm,256,84)}
 t=new THREE.CanvasTexture(c);if(kind==='tile'){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,7)}return t}
function rbox(g,w,h,d,x,y,z,col,r){var sh=new THREE.Shape(),hw=w/2,hh=h/2;if(r===false)r=0;r=Math.min(r||0,hw,hh);sh.moveTo(-hw+r,-hh);sh.lineTo(hw-r,-hh);sh.quadraticCurveTo(hw,-hh,hw,-hh+r);sh.lineTo(hw,hh-r);sh.quadraticCurveTo(hw,hh,hw-r,hh);sh.lineTo(-hw+r,hh);sh.quadraticCurveTo(-hw,hh,-hw,hh-r);sh.lineTo(-hw,-hh+r);sh.quadraticCurveTo(-hw,-hh,-hw+r,-hh);
 var ge=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:5});ge.translate(0,0,-d/2);var m=new THREE.Mesh(ge,new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);g.add(m);m.add(new THREE.LineSegments(new THREE.EdgesGeometry(ge,40),new THREE.LineBasicMaterial({color:'#111'})));return m}
function roomBox(g,w,h,d,x,y,z,col,edge){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);g.add(m);if(edge!==false){var l=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:'#111'}));m.add(l)}return m}
function roomBuild(){var col=LG?LG.col:'#d62828',sig=(LG?LG.name+col+LG.pat+LG.crest:'')+(CAREER&&CAREER.look?CAREER.look.num:'');if(HR.g&&HR.sig===sig)return;roomClear();HR.sig=sig;var g=new THREE.Group();window.__hrName=LG?String(LG.name).toUpperCase().replace(/^BRGY\.?\s*/,'').slice(0,12):'PALO!';
 var DK='#23272e',WOOD='#b98a5b',WOOD2='#8f6840';
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(18,12),new THREE.MeshBasicMaterial({map:roomTex('floor',col)}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.001,-1);g.add(fl);var dc=new THREE.Mesh(new THREE.CircleGeometry(1.35,48),new THREE.MeshBasicMaterial({map:roomTex('logo',col),transparent:true}));dc.rotation.x=-Math.PI/2;dc.position.set(0,.003,.1);g.add(dc);
 /* curved back wall */
 var cw=new THREE.Mesh(new THREE.CylinderGeometry(5.2,5.2,7,48,1,true,Math.PI*.5,Math.PI),new THREE.MeshBasicMaterial({color:DK,side:THREE.BackSide}));cw.position.set(0,3.5,-3.1+5.2-.0);cw.rotation.y=Math.PI;g.add(cw);
 var cw2=new THREE.Mesh(new THREE.PlaneGeometry(18,7),new THREE.MeshBasicMaterial({color:DK}));cw2.position.set(0,3.5,-3.4);g.add(cw2);
 /* wood-panelled stalls with LED header, jersey, cushioned bench */
 var NMS=['REYES','CRUZ','SANTOS','BAUTISTA','DELA CRUZ','GARCIA','MENDOZA','TORRES','RAMOS'];
 for(var i=-4;i<=4;i++){var x=i*.88;
  rbox(g,.82,2.34,.12,x,1.17,-2.95,WOOD,.12);                /* back panel */
  rbox(g,.7,1.5,.06,x,1.45,-2.86,'#1a1d22',.09);              /* dark cubby */
  var jg=new THREE.PlaneGeometry(.56,.74,6,6),jp=jg.attributes.position;for(var q=0;q<jp.count;q++){var jx=jp.getX(q)/.28,jy=(jp.getY(q)+.37)/.74;jp.setZ(q,.035*(1-jx*jx)*(.4+.6*(1-jy))+.02*(1-jy))}jg.computeVertexNormals();var j=new THREE.Mesh(jg,new THREE.MeshBasicMaterial({map:roomTex('jersey',col,String(i+5),NMS[i+4]),transparent:true}));j.position.set(x,1.5,-2.8);j.rotation.z=(i%3-1)*.012;g.add(j);
  rbox(g,.5,.07,.04,x,1.12,-2.81,'#f4f1ea',.03);              /* nameplate */
  rbox(g,.78,.07,.34,x,.88,-2.76,WOOD2,.03);                   /* shelf */
  rbox(g,.82,.09,.12,x,2.3,-2.82,col,.04);                     /* team-colour LED header */
  rbox(g,.82,.09,.12,x,.07,-2.82,'#111',.03);
  rbox(g,.78,.14,.44,x,.43,-2.5,col,.06);rbox(g,.06,.4,.06,x-.3,.2,-2.5,'#111',false);rbox(g,.06,.4,.06,x+.3,.2,-2.5,'#111',false)}
 /* glowing ceiling light bars + wall accent line */
 for(var k=-2;k<=2;k++)rbox(g,2.6,.12,.2,k*3,4.9,-2.2,'#fffbe8',.06);
 rbox(g,18,.07,.04,0,2.55,-2.88,col,false);
 /* team logo disc on the floor and a prop bag + ball */
 var bag=rbox(g,.52,.3,.28,1.3,.15,-1.6,col,.1);var ball=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),new THREE.MeshBasicMaterial({color:'#fff'}));ball.position.set(.3,.11,-1.2);g.add(ball);
 ball.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.SphereGeometry(.11,6,4)),new THREE.LineBasicMaterial({color:'#111'})));
 pScene.add(g);HR.g=g;HR.fl=fl;
 /* teammates */
 var sp=[];try{sp=lgLineupSpecs().filter(function(s){return s!==CAREER.look})}catch(e){}
 var jobs=[{type:'walk',clip:'walk',x:-1.6,z:-.85,dir:1},{type:'sit',clip:'lr_sit',x:-.88,z:-2.5},{type:'stretch',clip:'lr_stretch',x:.85,z:-1.6,rot:Math.PI/2},{type:'chat',clip:'lr_chat',x:-1.85,z:-1.6,rot:1.2}];
 var lk=window.LGK;window.LGK=1;RIGQ=Math.max(.75,rigQ(0));
 jobs.forEach(function(j,i){var s=sp[i%Math.max(1,sp.length)];if(!s)return;var spec=Object.assign({},s,{team:0,kitOv:lgKit(LG.col,s.pos==='L',LG.pat,LG.crest)});try{var C=buildChar(spec);applyKit(C);scene.remove(C.shadow);if(C.pony){scene.remove(C.pony.meshes);pScene.add(C.pony.meshes)}pScene.add(C.root);pScene.add(C.shadow);j.C=C;j.B=bake(C,clipById(j.clip));j.t=i*1.7;HR.npc.push(j)}catch(e){}});window.LGK=lk}
function roomClear(){if(HR.g){pScene.remove(HR.g);HR.g=null}HR.npc.forEach(function(n){destroyChar(n.C);pScene.remove(n.C.root);pScene.remove(n.C.shadow);if(n.C.pony)pScene.remove(n.C.pony.meshes)});HR.npc=[];HR.sig=''}
function roomShow(on){if(HR.vis===on)return;HR.vis=on;if(HR.g)HR.g.visible=on;HR.npc.forEach(function(n){n.C.root.visible=on;n.C.shadow.visible=on;if(n.C.pony)n.C.pony.meshes.visible=on});(PFL||[]).forEach(function(m){m.visible=!on});pScene.background=on?new THREE.Color('#1c1f25'):null}
function roomUpdate(dt){if(!HR.g)return;HR.npc.forEach(function(n){var C=n.C;n.t+=dt;evalB(C,n.B,n.t%n.B.dur);var x=n.x,r=n.rot||0;
  if(n.type==='walk'){n.x+=n.dir*1.05*dt;if(n.x>1.9)n.dir=-1;if(n.x<-1.9)n.dir=1;x=n.x;var want=n.dir>0?Math.PI/2:-Math.PI/2;n.ry=n.ry==null?want:n.ry+(want-n.ry)*Math.min(1,dt*5);r=n.ry}
  C.root.position.set(x,n.y||0,n.z);C.root.rotation.y=r;C.root.updateMatrixWorld(true);C.shadow.position.set(x,.004,n.z);ponyStep(C,dt)})}

/* ===== src/phone.js ===== */
/* ===== PHONE: one place for schedule, profile and team pages (career mode). Gear stays in the locker. ===== */
var PH={app:null,sec:null};
function phHas(){return !!(CAREER&&CAREER.created&&LG)}
function phIcon(n){var P={sched:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',prof:'<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-4 3.6-6 7-6s6.2 2 7 6"/>',team:'<circle cx="8.5" cy="9" r="3"/><circle cx="16.5" cy="10" r="2.5"/><path d="M2.8 19c.6-3.2 2.8-4.8 5.7-4.8s5.1 1.6 5.7 4.8M15 14.6c3 0 5 1.4 6 4.4"/>',phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.5h3"/>'};return '<svg class="hi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P[n]+'</svg>'}
(function(){
 var css=document.createElement('style');css.textContent=
 '#sPhone{justify-content:center;background:#0d0d10}#sPhone .phFrame{width:min(340px,100%);height:min(640px,100%);background:#f3f1ec;border:5px solid #111;border-radius:30px;box-shadow:0 0 0 3px #fff,8px 8px 0 var(--red);display:flex;flex-direction:column;overflow:hidden;position:relative}'
 +'#sPhone .phBar{display:flex;justify-content:space-between;align-items:center;padding:8px 16px 4px;font:800 11px Manrope,system-ui,sans-serif;letter-spacing:.06em;color:#111}'
 +'#sPhone .phTop{display:flex;align-items:center;gap:8px;padding:2px 12px 8px}#sPhone .phTop h3{margin:0;font:800 20px Manrope,system-ui,sans-serif;letter-spacing:.02em;flex:1}'
 +'#sPhone .phBack{border:3px solid #111;background:#fff;font:800 14px Manrope,system-ui,sans-serif;padding:2px 10px;cursor:pointer;border-radius:10px}'
 +'#sPhone .phBody{flex:1;overflow-y:auto;padding:4px 14px 14px;font:700 13px Manrope,system-ui,sans-serif;color:#111;display:flex;flex-direction:column;gap:10px}'
 +'#sPhone .phGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 8px;padding:18px 6px}#sPhone .phApp{display:flex;flex-direction:column;align-items:center;gap:6px;background:none;border:0;font:800 11px Manrope,system-ui,sans-serif;letter-spacing:.04em;color:#111;cursor:pointer;position:relative}'
 +'#sPhone .phApp b{width:58px;height:58px;border-radius:16px;border:3px solid #111;display:flex;align-items:center;justify-content:center;background:#fff;box-shadow:3px 3px 0 #111}#sPhone .phApp b .hi{width:30px;height:30px}#sPhone .phApp.red b{background:var(--red);color:#fff}#sPhone .phApp.dk b{background:#111;color:#fff}'
 +'#sPhone .phApp i{position:absolute;top:-4px;right:6px;width:14px;height:14px;border-radius:50%;background:var(--red);border:2px solid #fff}'
 +'#sPhone .phCard{background:#fff;border:3px solid #111;border-radius:12px;padding:10px 12px;box-shadow:3px 3px 0 #111}#sPhone .phCard small{display:block;color:var(--mute);font-weight:700;margin-top:2px}'
 +'#sPhone .phRow{display:flex;align-items:center;gap:10px;padding:8px 10px;border:2px solid #111;border-radius:10px;background:#fff}#sPhone .phRow.nx{background:#fff3f3;border-color:var(--red);box-shadow:3px 3px 0 var(--red)}#sPhone .phRow .d{width:38px;text-align:center;font:800 10px Manrope,system-ui,sans-serif;letter-spacing:.05em;line-height:1.15;color:var(--mute)}#sPhone .phRow .m{flex:1;min-width:0}#sPhone .phRow .m b{display:block;font-size:14px}#sPhone .phRow .m small{color:var(--mute)}'
 +'#sPhone .res{font:800 12px Manrope,system-ui,sans-serif;padding:3px 8px;border-radius:8px;color:#fff}#sPhone .res.w{background:var(--green)}#sPhone .res.l{background:var(--red)}'
 +'#sPhone .phBtn{border:3px solid #111;background:var(--red);color:#fff;font:800 15px Manrope,system-ui,sans-serif;padding:9px 12px;cursor:pointer;border-radius:12px;box-shadow:3px 3px 0 #111}#sPhone .phBtn.lt{background:#fff;color:#111}'
 +'#sPhone .phFld{display:flex;gap:8px;align-items:center}#sPhone .phFld label{font:800 11px Manrope,system-ui,sans-serif;letter-spacing:.05em;width:56px}#sPhone .phFld input{flex:1;min-width:0;font:800 16px Manrope,system-ui,sans-serif;border:3px solid #111;border-radius:10px;padding:6px 8px;background:#fff}'
 +'#sPhone table.phT{width:100%;border-collapse:collapse;font-size:12px}#sPhone .phT th{font:800 10px Manrope,system-ui,sans-serif;letter-spacing:.05em;text-align:right;color:var(--mute);padding:2px 4px}#sPhone .phT th:first-child,#sPhone .phT td:first-child{text-align:left}#sPhone .phT td{text-align:right;padding:5px 4px;border-top:1px solid #ddd}'
 +'#sPhone .phSt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#sPhone .phSt div{background:#fff;border:3px solid #111;border-radius:12px;text-align:center;padding:8px 2px;font:800 10px Manrope,system-ui,sans-serif;letter-spacing:.05em;color:var(--mute)}#sPhone .phSt b{display:block;font-size:22px;color:#111;letter-spacing:0}'
 +'#hmPhone{position:relative}#hmPhone i{position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:50%;background:var(--red);border:2px solid #fff}';
 document.head.appendChild(css);
 var sc=document.createElement('section');sc.className='scr hide';sc.id='sPhone';sc.innerHTML='<div class="phFrame"><div class="phBar"><span id="phClock">9:41</span><span>PALO•NET</span></div><div class="phTop"><button class="phBack" id="phBack">‹</button><h3 id="phTitle">Phone</h3></div><div class="phBody" id="phBody"></div></div>';
 document.getElementById('app')?document.getElementById('app').appendChild(sc):document.body.appendChild(sc);
 var ic=document.querySelector('.hmIcons'),sh=document.getElementById('hmShop');
 if(ic){var b=document.createElement('button');b.className='ib';b.id='hmPhone';b.setAttribute('aria-label','Phone');b.hidden=true;b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.5h3"/></svg><i hidden></i>';ic.insertBefore(b,sh||ic.firstChild);b.addEventListener('click',function(){SFX.click();ac();phOpen()})}
 document.getElementById('phBack').addEventListener('click',function(){SFX.click();if(PH.app){PH.app=null;phRender()}else homeOpen()});
 document.getElementById('phBody').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;SFX.click();
  if(b.dataset.app){PH.app=b.dataset.app;phRender();return}
  if(b.id==='phGo'){lgOpen();return}
  if(b.id==='phLook'){lgRestore();TM.mode='career';careerOpenCreator();destroyPreview();show('sTeam');return}
  if(b.id==='phLineup'){lgOpen();return}});
 document.getElementById('phBody').addEventListener('input',function(e){var t=e.target;
  if(t.id==='phName'){var v=t.value.replace(/[<>&"]/g,'').slice(0,12);CAREER.look.name=v||CAREER.look.name;if(v){if(PROFILE)PROFILE.name=v}saveCareer();try{lgSave()}catch(x){}}
  if(t.id==='phNum'){var n=Math.max(0,Math.min(99,parseInt(t.value,10)||0));CAREER.look.num=n;if(PROFILE)PROFILE.num=n;saveCareer();try{TM.homeSig=null}catch(x){}}});
})();
function phSync(){var b=document.getElementById('hmPhone');if(!b)return;b.hidden=!phHas();var d=b.querySelector('i');if(d){var nx=null;try{nx=phHas()&&LG.S?lgNext():null}catch(e){}d.hidden=!nx}}
function phOpen(){if(!phHas())return;if(!LG.S){try{lgNewSeason()}catch(e){}}PH.app=null;TM.mode='team';try{destroyPreview()}catch(e){}show('sPhone');phRender()}
function phClock(){var d=new Date();return d.getHours()+':'+('0'+d.getMinutes()).slice(-2)}
function phRender(){var T=document.getElementById('phTitle'),B=document.getElementById('phBody');document.getElementById('phClock').textContent=phClock();
 if(!PH.app){T.textContent='Phone';var nx=null;try{nx=lgNext()}catch(e){}
  B.innerHTML='<div class="phCard"><b>'+esc(LG.name)+'</b><small>'+(nx?'Next: '+esc(nx.label)+' vs '+esc(nx.opp.name):'Season finished')+'</small></div><div class="phGrid">'
   +'<button class="phApp red" data-app="sched"><b>'+phIcon('sched')+'</b>SCHEDULE'+(nx?'<i></i>':'')+'</button>'
   +'<button class="phApp" data-app="prof"><b>'+phIcon('prof')+'</b>PROFILE</button>'
   +'<button class="phApp dk" data-app="team"><b>'+phIcon('team')+'</b>TEAM</button></div>';return}
 if(PH.app==='sched'){T.textContent='Schedule';B.innerHTML=phSched();return}
 if(PH.app==='prof'){T.textContent='Profile';B.innerHTML=phProf();return}
 if(PH.app==='team'){T.textContent='Team';B.innerHTML=phTeam();return}}
function phResult(oppId){var S=LG.S,out=null;S.res.forEach(function(m){if(m.k!=='g')return;if(m.a==='hero'&&m.b===oppId)out={me:m.sa,th:m.sb,pm:m.pa,pt:m.pb};else if(m.b==='hero'&&m.a===oppId)out={me:m.sb,th:m.sa,pm:m.pb,pt:m.pa}});return out}
function phRow(d,name,sub,res,nx){return '<div class="phRow'+(nx?' nx':'')+'"><span class="d">'+d+'</span><span class="m"><b>'+esc(name)+'</b><small>'+sub+'</small></span>'+(res?'<span class="res '+(res.me>res.th?'w':'l')+'">'+(res.me>res.th?'W':'L')+' '+res.me+'-'+res.th+'</span>':nx?'<span class="res" style="background:var(--red)">NEXT</span>':'')+'</div>'}
function phSched(){var S=LG.S,T=TIERS[S.tier],h='<div class="phCard"><b>'+T.name+' · Season '+S.no+'</b><small>Record '+LG.rec.w+'-'+LG.rec.l+(LG.titles.length?' · 🏆×'+LG.titles.length:'')+'</small></div>',nx=null;try{nx=lgNext()}catch(e){}
 h+='<div class="phSub" style="font:800 11px Manrope,system-ui,sans-serif;letter-spacing:.06em;color:var(--mute)">GROUP STAGE</div>';
 for(var i=0;i<3;i++){var oid=S.gA[RR[i][0][1]],o=lgTeam(oid),r=phResult(oid),isNx=S.phase==='group'&&S.rd===i;h+=phRow('DAY<br>'+(i+1),o.name,'1 set to 15',r,isNx)}
 h+='<div class="phSub" style="font:800 11px Manrope,system-ui,sans-serif;letter-spacing:.06em;color:var(--mute);margin-top:4px">PLAYOFFS</div>';
 var sm=S.semi&&S.semi.filter(function(x){return x.a==='hero'||x.b==='hero'})[0],sres=null;
 S.res.forEach(function(m){if(m.k==='s'&&(m.a==='hero'||m.b==='hero')){var me=m.a==='hero';sres={me:me?m.sa:m.sb,th:me?m.sb:m.sa}}});
 h+=phRow('SEMI',sm?lgTeam(sm.a==='hero'?sm.b:sm.a).name:'Top 2 of your group','Best of 3',sres,S.phase==='semi');
 var fres=null;S.res.forEach(function(m){if(m.k==='f'&&(m.a==='hero'||m.b==='hero')){var me=m.a==='hero';fres={me:me?m.sa:m.sb,th:me?m.sb:m.sa}}});
 var fo=S.fin?lgTeam(S.fin.a==='hero'?S.fin.b:S.fin.a).name:'Semifinal winners';
 h+=phRow('FINAL',fo,'Best of 3',fres,S.phase==='final');
 h+=nx?'<button class="phBtn" id="phGo">Go to League ›</button>':'<div class="phCard"><b>Season finished</b><small>Open the league to start the next one.</small></div><button class="phBtn lt" id="phGo">Open League ›</button>';return h}
function phProf(){var b=CAREER.look,ovr=careerOVR(b.stats||CAREER.stats),h='<div class="phCard" style="display:flex;gap:12px;align-items:center"><span style="width:64px;flex:none">'+jerseySVG(LG.name.replace(/^Brgy\.\s*/i,'').slice(0,8),b.num,LG.col,lum(LG.col)>.6?'#111':'#fff')+'</span><span><b style="font-size:17px">'+esc(b.name).toUpperCase()+'</b><small>'+(CAREER.pos||b.pos||'')+' · #'+b.num+' · '+(b.H?b.H.toFixed(2)+' m':'')+'</small><small>OVR <b style="color:#111">'+ovr+'</b> · '+esc(LG.name)+'</small></span></div>';
 h+='<div class="phCard"><div class="phFld"><label>NAME</label><input id="phName" maxlength="12" value="'+esc(b.name)+'"></div><div class="phFld" style="margin-top:8px"><label>NUMBER</label><input id="phNum" type="number" min="0" max="99" value="'+b.num+'"></div></div>';
 h+='<div class="phCard"><b>Attributes</b>'+bars(b.stats||CAREER.stats,STATS.map(function(k){return k[0]}),10)+'</div>';
 h+='<button class="phBtn" id="phLook">Edit look ›</button>';return h}
function phTeam(){var S=LG.S,sp=lgAll(),h='',tot={pts:0,kills:0,aces:0,blocks:0};Object.keys(S.pst||{}).forEach(function(k){var o=S.pst[k];tot.pts+=o.pts;tot.kills+=o.kills;tot.aces+=o.aces;tot.blocks+=o.blocks});
 h+='<div class="phSt"><div><b>'+LG.rec.w+'-'+LG.rec.l+'</b>RECORD</div><div><b>'+lgTeamRating()+'</b>TEAM OVR</div><div><b>'+LG.titles.length+'</b>TITLES</div><div><b>'+tot.kills+'</b>KILLS</div><div><b>'+tot.aces+'</b>ACES</div><div><b>'+tot.blocks+'</b>BLOCKS</div></div>';
 h+='<div class="phCard"><b>Squad</b><table class="phT"><tr><th>PLAYER</th><th>POS</th><th>OVR</th><th>PTS</th><th>K</th><th>A</th><th>B</th></tr>'+sp.map(function(m){var id=lgId(m),k=m.id||m.name,o=(S.pst||{})[k]||{pts:0,kills:0,aces:0,blocks:0},st=LG.lineup.indexOf(id)>=0,inj=LG.inj&&LG.inj[id]>0;
  return '<tr><td>'+(st?'<b>':'')+esc(m.name)+(st?'</b>':'')+(inj?' 🩹':'')+'</td><td>'+m.pos+'</td><td>'+ovrOf(m)+'</td><td>'+o.pts+'</td><td>'+o.kills+'</td><td>'+o.aces+'</td><td>'+o.blocks+'</td></tr>'}).join('')+'</table><small>Bold = starting six · 🩹 = injured</small></div>';
 h+='<button class="phBtn lt" id="phLineup">Set lineup in League ›</button>';
 if(LG.awards&&LG.awards.length){h+='<div class="phCard"><b>Awards</b>'+LG.awards.slice(-3).reverse().map(function(a){return '<small>S'+a.season+' · MVP '+esc(a.mvp)+(a.srv?' · Server '+esc(a.srv):'')+(a.blk?' · Blocker '+esc(a.blk):'')+'</small>'}).join('')+'</div>'}
 return h}
var _phHR=homeRender;homeRender=function(){_phHR.apply(this,arguments);phSync()};
setTimeout(phSync,0);

/* ===== src/drill.js ===== */
/* ======================================================================
   ENSAYO — spike drill.  You control your MyLiga player:
   stick = move · hold the button = approach · release = leap · press again = swing
   Ica passes, Hanz sets, you hit into an empty court.
   ====================================================================== */
var DR=null;
function LIVE(){return M.mode==='play'||M.mode==='drill'}
var DSPOT={OH:{start:{x:3.9,z:-4.3},land:{x:3.45,z:-.45},T:1.95,name:'Outside (left)'},
 OPP:{start:{x:-3.9,z:-4.3},land:{x:-3.45,z:-.45},T:1.8,name:'Opposite (right)'},
 MB:{start:{x:.6,z:-4.2},land:{x:.35,z:-.9},T:1.45,name:'Middle (quick)'},
 S:{start:{x:3.9,z:-4.3},land:{x:3.45,z:-.45},T:1.95,name:'Outside (left)'},
 L:{start:{x:3.9,z:-4.3},land:{x:3.45,z:-.45},T:1.95,name:'Outside (left)'}};
function startDrill(){ac();if(typeof lgRestore==='function')lgRestore();var pos=CAREER.pos||'OH';
 if(DR&&DR.me){destroyChar(DR.me.C);scene.remove(DR.me.box)}
 hideScreens(true);$('#pauseBtn').style.display='block';
 resetMatch('demo');M.mode='drill';M.state='drill';M.paused=false;M.pend=[];M.blockEval=null;M.stamps=[];M.fx=null;M.hype=0;
 B.live=false;B.dead=false;B.held=null;B.v={x:0,y:0,z:0};B.p={x:0,y:-5,z:0};
 PL.forEach(function(p){p.act=null;p.post=null;p.drillHome=null});
 var me=mkPlayer(CAREER.look,0),sp=DSPOT[pos];me.box.position.set(sp.start.x,0,sp.start.z);me.box.rotation.y=0;me.drill=1;
 var setter=BODIES.filter(function(b){return b.id==='jun'})[0],S=PL.filter(function(p){return p.b===setter})[0],L=PL.filter(function(p){return p.pos==='L'&&p.team===0})[0];
 var ss=setSpot(0);S.drillHome={x:ss.x,z:ss.z-.25,face:0};S.box.position.set(ss.x,0,ss.z-.25);S.box.rotation.y=0;
 L.drillHome={x:-2.6,z:-6.2,face:Math.atan2(ss.x+2.6,ss.z+6.2)};L.box.position.set(-2.6,0,-6.2);
 DR={me:me,S:S,L:L,spot:sp,st:'free',ct:0,t:0,reps:0,kills:0,perf:0,streak:0,best:0,pawis:0,next:M.now+1.6,phase:'wait',ring:null,msg:'Start on the green ring · hold to approach · let go to jump · tap to spike',msgT:M.now+14};
 autoQ.start()}
function endDrill(){if(!DR)return;var got=DR.pawis;if(got){CAREER.pawis=(CAREER.pawis||0)+got;saveCareer()}
 destroyChar(DR.me.C);scene.remove(DR.me.box);DR=null;$('#pauseBtn').style.display='none';M.paused=false;resetMatch('demo');openHub();
 if(got)$('#hubStage').insertAdjacentHTML('beforeend','<span style="color:#1f9d55">Ensayo: +'+got+' Ice Tubig</span>')}

/* ---------- the feed: Ica passes, Hanz sets ---------- */
function drillFeed(){var S=DR.S,L=DR.L,ss=setSpot(0),tp=M.now+.75,
  P0={x:L.drillHome.x+.15,y:handY(L,'dig'),z:L.drillHome.z+.35},P1={x:ss.x,y:handY(S,'set'),z:ss.z},T1=1.5;
 planAct(L,'dig',tp,P0,L.drillHome.face);
 var tgt=DR.spot.land,yaw=Math.atan2(tgt.x-P1.x,tgt.z-P1.z);planAct(S,'set',tp+T1,P1,yaw);
 var L2={x:DR.spot.land.x,y:BR,z:DR.spot.land.z};DR.feed={tp:tp,P0:P0,P1:P1,T1:T1,ts:tp+T1,v1:trajTo(P1,L2,DR.spot.T)};DR.phase='pass';DR.reps++;
 /* the set is known ahead, so the ring shows early (quick hitters start before the set) */DR.ring=drillRing(P1,DR.feed.v1,DR.feed.ts)}
function drillUpdate(dt){var d=DR;if(!d)return;drillLogic(dt);if(!DR)return;
 if((d.phase==='wait'||d.phase==='done')&&M.now>=d.next&&d.st!=='air'&&d.st!=='swing')drillFeed();
 var f=d.feed;
 if(d.phase==='pass'&&M.now>=f.tp){B.p={x:f.P0.x,y:f.P0.y,z:f.P0.z};B.v=trajTo(f.P0,f.P1,f.T1);B.live=true;B.dead=false;B.lastType='pass';SFX.hit&&SFX.hit();d.phase='toSet'}
 if(d.phase==='toSet'&&M.now>=f.ts){B.p={x:f.P1.x,y:f.P1.y,z:f.P1.z};B.v={x:f.v1.x,y:f.v1.y,z:f.v1.z};SFX.set&&SFX.set();d.phase='set'}
 if(B.live||B.dead){var pz=B.p.z;B.v.y-=GRAV*dt;B.p.x+=B.v.x*dt;B.p.y+=B.v.y*dt;B.p.z+=B.v.z*dt;B.spin+=dt*Math.hypot(B.v.x,B.v.z)*2;
  if(B.live&&(pz<0)!==(B.p.z<0)&&Math.abs(B.p.x)<5&&B.p.y<NET_H+BR*.5){B.p.z=pz<0?-BR:BR;B.v.z*=-.15;B.v.x*=.4;B.v.y=Math.min(B.v.y,0)*.3;SFX.net();if(d.phase==='hit')drillResult('net')}
  if(B.p.y<=BR&&B.v.y<0){B.p.y=BR;if(B.live){B.live=false;B.dead=true;SFX.thud&&SFX.thud();
    if(d.phase==='hit')drillResult(B.p.z>0&&inCourt(B.p)?'kill':'out');else if(d.phase==='set'){drillResult('drop')}}
   B.v.y*=-.45;B.v.x*=.7;B.v.z*=.7;if(Math.abs(B.v.y)<.6)B.v.y=0}}
 M.stamps=M.stamps.filter(function(s){return M.now-s.t0<s.dur})}
function drillResult(r){var d=DR;if(d.phase==='done')return;d.phase='done';d.ring=null;d.next=M.now+2.2;
 var at={x:B.p.x,y:1.2,z:B.p.z};
 if(r==='kill'){d.kills++;d.streak++;var g=d.hitQ==='perfect'?3:d.hitQ==='good'?2:1;d.pawis+=g+(d.streak>=3?1:0);stamp('KILL! '+d.kmh+' km/h',at,{size:30,fill:'#1f9d55'});if(d.kmh>d.best)d.best=d.kmh;SFX.cheer&&SFX.cheer()}
 else{d.streak=0;SFX.err();stamp(r==='net'?'NET!':r==='out'?'OUT!':'MISSED',at,{size:30,fill:'#d62828'});SFX.groan&&SFX.groan()}}
/* where the ball comes down to your reach: the red ring */
function drillRing(p,v,t0){var me=DR.me,id=drillClip(),cl0=CONTACT[id],L=contactLocal(me,id),reach=L.y-clipAir(me.bake(id).clip,cl0[0]).air+drillApex(1)*.95;
 var a=-.5*GRAV,b=v.y,c=p.y-reach,D=b*b-4*a*c;if(D<0)return null;var t=(-b-Math.sqrt(D))/(2*a);var q=posAt(p,v,t);return {x:q.x,z:q.z,y:reach,t:t0+t}}

/* ---------- your player ---------- */
function drillClip(){var s=st(DR.me,'spike');return s<3?'spike_low':'spike'}
function drillApex(pw){return (.85+st(DR.me,'jump')*.065)*pw}
/* linear air/ground from the clip's keys (the jump height is ours, from physics) */
function clipAir(clip,t){var k=clip.keys,i=0;while(i<k.length-2&&t>k[i+1].t)i++;var a=k[i],b=k[i+1]||a,f=b.t>a.t?cl((t-a.t)/(b.t-a.t),0,1):0;
 var ga=a.P.gnd==null?1:a.P.gnd,gb=b.P.gnd==null?1:b.P.gnd;return {air:lerp(a.P.air||0,b.P.air||0,f),gnd:lerp(ga,gb,f)}}
function drillBtn(down){var d=DR;if(!d||M.paused)return;var me=d.me;
 if(down){if(d.st==='free'){var id=drillClip(),Bk=me.bake(id),k=Bk.clip.keys;
   var yaw=0,s=stick();if(d.ring){/* aim so the hitting hand (not the body) runs through the ring */var Lh=contactLocal(me,id),px=me.box.position.x,pz=me.box.position.z;yaw=Math.atan2(d.ring.x-px,d.ring.z-pz);for(var it=0;it<3;it++){var cs=Math.cos(yaw),sn=Math.sin(yaw),tx=d.ring.x-Lh.x*cs,tz=d.ring.z+Lh.x*sn;yaw=Math.atan2(tx-px,tz-pz)}}if(Math.hypot(s.x,s.y)>.5)yaw=Math.atan2(-s.x,-s.y);
   d.act={id:id,B:Bk,tP:k[3].t,tT:k[4].t,tW:k[5].t,tH:k[6].t,tF:k[7].t,tL:k[8].t,yaw:yaw,ax:me.box.position.x,az:me.box.position.z};d.st='app';d.ct=0;d.ct0=0;d.ta=null;d.plantT=null;me.box.rotation.y=yaw;vib(10)}
  else if((d.st==='air'||d.st==='take')&&!d.swung){d.swung=1;d.st='swing';d.swR=Math.max(1,(d.act.tH-d.ct)/.15);vib(12)}}
 else{if(d.st==='app'){var a=d.act,late=d.plantT==null?0:d.ct0-d.plantT;
   d.pw=d.plantT==null?.45+.5*(d.ct/a.tP):late<.3?1:Math.max(.7,1-(late-.3)*.4);d.st='take';d.swung=0;d.hitDone=0}}}
/* timeline + movement run on the fixed game clock (same clock as the ball); the pose is drawn per frame */
function drillLogic(dt){var d=DR,me=d.me,a=d.act;
 if(d.st==='free'){var s=stick(),spd=4.2+st(me,'speed')*.25,des=new THREE.Vector3(-s.x,0,-s.y).multiplyScalar(spd);
  me.vel.lerp(des,Math.min(1,dt*8));me.box.position.addScaledVector(me.vel,dt);me.box.position.x=cl(me.box.position.x,-6,6);me.box.position.z=cl(me.box.position.z,-10,-.3);
  var sp=me.vel.length(),fy=sp>.6?Math.atan2(me.vel.x,me.vel.z):d.ring?Math.atan2(d.ring.x-me.box.position.x,d.ring.z-me.box.position.z):0;
  me.box.rotation.y=angTo(me.box.rotation.y,fy,Math.min(1,dt*(sp>2.6?8:5)));me.box.position.y=0;return}
 /* if the release got lost (no finger or key is down any more), jump anyway */
 if(d.st==='app'&&IN.btn==null&&!IN.keyBtn){drillBtn(0)}
 if(d.st==='app'){d.ct=Math.min(d.ct+dt,a.tP);d.ct0=(d.ct0||0)+dt;if(d.ct>=a.tP&&d.plantT==null)d.plantT=d.ct0}
 else if(d.st==='take'){d.ct+=dt*(d.ct<a.tP?1.6:1);if(d.ct>=a.tT)d.st='air'}
 else if(d.st==='air'){d.ct=Math.min(a.tW,d.ct+dt*.75)}
 else if(d.st==='swing'){d.ct+=dt*(d.ct<a.tH?d.swR:1);if(!d.hitDone&&d.ct>=a.tH){d.hitDone=1;drillContact()}if(d.ct>a.tF&&d.ta!=null)d.ct=Math.min(d.ct,a.tF)}
 else if(d.st==='land'){d.ct+=dt;if(d.ct>=a.B.dur){drillEndAct();return}}
 if(d.ta==null&&d.st!=='app'&&d.st!=='land'&&d.ct>=a.tT-.05){d.ta=0;d.v0=Math.sqrt(2*GRAV*drillApex(d.pw))}
 var h=0;if(d.ta!=null){d.ta+=dt;h=d.v0*d.ta-.5*GRAV*d.ta*d.ta;
  var fw=1.1*d.pw*dt;me.box.position.x+=Math.sin(a.yaw)*fw;me.box.position.z+=Math.cos(a.yaw)*fw;
  if(h<=0&&d.ta>.1){h=0;d.ta=null;if(!d.hitDone){d.hitDone=1}d.st='land';d.ct=Math.max(d.ct,a.tF);SFX.squeak&&SFX.squeak()}}
 var ca=clipAir(a.B.clip,d.ct);me.box.position.y=d.ta!=null?h-ca.air*(1-ca.gnd):0;/* the clip lifts the pelvis by its own air value; offset it so the body follows our jump arc */
 if(d.st==='app'||d.st==='take'){me.box.position.x=a.ax;me.box.position.z=a.az}me.box.rotation.y=a.yaw}
function drillPose(dt){var d=DR,me=d.me,C=me.C,a=d.act;
 if(d.st==='free'||!a)locomote(me,dt,(M.now+me.phase)%me.bake('idle').dur,'idle');
 else{evalB(C,a.B,d.ct);
  /* never through the net: slide the whole act back if the body would cross */
  C.root.updateMatrixWorld(true);C.root.getWorldPosition(tmpV);if(tmpV.z>-.18){var dz=tmpV.z+.18;me.box.position.z-=dz;a.az-=dz}}
 C.root.updateMatrixWorld(true);C.root.getWorldPosition(tmpV);C.shadow.position.set(tmpV.x,.004,tmpV.z);C.shadow.scale.setScalar(1/(1+me.box.position.y*.6));
 lookStep(C,B.live?V3(B.p):null,!!B.live,dt);ponyStep(C,dt)}
/* the approach moves the root forward inside the box; when the act ends, put the box where the body is */
function drillEndAct(){var d=DR,me=d.me,C=me.C;C.root.updateMatrixWorld(true);C.root.getWorldPosition(tmpV);me.box.position.set(tmpV.x,0,Math.min(tmpV.z,-.15));C.root.position.set(0,0,0);C.root.rotation.y=0;d.act=null;d.st='free';d.ct=0;d.ct0=0;d.ta=null;me.vel.set(0,0,0);me.fade=null}
function drillContact(){var d=DR,me=d.me,C=me.C,hw=new THREE.Vector3();evalB(C,d.act.B,d.act.tH);me.box.updateMatrixWorld(true);C.root.updateMatrixWorld(true);C.hand.R.getWorldPosition(hw);
 /* forgiving contact: look a little before/after this instant along the ball's path for the closest meeting point */
 var best=null;if(B.live&&d.phase==='set')for(var dl=-.14;dl<=.1401;dl+=.01){var bp=posAt(B.p,B.v,dl),dist=Math.hypot(hw.x-bp.x,hw.y-bp.y,hw.z-bp.z),sc=dist+Math.abs(dl)*2.2;if(!best||sc<best.sc)best={sc:sc,dist:dist,dl:dl}}
 d.dbg={hand:[hw.x,hw.y,hw.z].map(function(v){return +v.toFixed(2)}),sc:best&&+best.sc.toFixed(2),dist:best&&+best.dist.toFixed(2),dl:best&&+best.dl.toFixed(2)};
 if(!best||best.sc>.75){SFX.err();stamp(!best?'WHIFF!':best.dl>0?'TOO EARLY':'TOO LATE',headW(me),{size:22,fill:'#d62828'});return}
 var q=best.sc<.3?'perfect':best.sc<.5?'good':'bad';d.hitQ=q;if(q==='perfect')d.perf++;
 var s=stick(),tip=s.y<-.5&&Math.abs(s.x)<.6,plan={q:q,tip:tip,speed:spikeSpeed(me,q)*(.8+.2*d.pw),to:{x:cl(-s.x*3.8+rnd(-.4,.4),-4.1,4.1),y:0,z:tip?rnd(1.3,2.4):rnd(5,8)},error:q==='bad'&&chance(.3)?(chance(.5)?'net':'out'):null};
 if(plan.error==='out')plan.to.z=rnd(9.8,12);
 B.p={x:hw.x,y:hw.y,z:hw.z};B.v=attackVel(B.p,plan);d.kmh=Math.round(Math.hypot(B.v.x,B.v.y,B.v.z)*3.6);d.dbg.v=[B.v.x,B.v.y,B.v.z].map(function(v){return +v.toFixed(1)});d.dbg.plan=plan.speed.toFixed(1);d.phase='hit';d.ring=null;B.lastType=tip?'tip':'spike';
 qStamp(q,me);if(q==='perfect')SFX.perfect();if(tip){SFX.set();stamp('TIP!',headW(me),{size:24})}else{SFX.spike(false,q==='perfect');M.fx={t0:M.now,team:0,sup:false,at:{x:B.p.x,y:B.p.y,z:B.p.z}};vib(35)}}

/* ---------- per-frame: players, camera ---------- */
function drillRender(rdt){var d=DR;ctrlFrame();PL.forEach(function(p){var on=p===d.S||p===d.L;setVisible(p.C,on);if(on)stepPlayer(p,rdt,true)});
 setVisible(d.me.C,true);drillPose(rdt);
 /* ring: where to meet the ball */
 if(d.ring&&/pass|toSet|set/.test(d.phase)){tgt(d.ring.x,d.ring.z);var live=d.phase==='set',pul=live?1+Math.sin(M.now*10)*.06:1;tgtRing.scale.setScalar(pul);tgtRing.material.opacity=live?1:.45;tgtFill.material.opacity=live?.2:.08}
 /* green ring: where to start the approach so your hand meets the ball at the top of the jump */
 sweet.visible=false;d.startM=null;
 if(d.ring&&/pass|toSet|set/.test(d.phase)&&d.st==='free'){var me=d.me,id=drillClip(),Lh=contactLocal(me,id),ta=Math.sqrt(2*drillApex(1)/GRAV),lz=Lh.z+1.1*ta,
   px=me.box.position.x,pz=me.box.position.z,yaw=Math.atan2(d.ring.x-px,d.ring.z-pz);
  for(var it=0;it<3;it++){var cs=Math.cos(yaw),sn=Math.sin(yaw),sx=d.ring.x-(Lh.x*cs+lz*sn),sz=d.ring.z-(-Lh.x*sn+lz*cs);yaw=Math.atan2(d.ring.x-sx,d.ring.z-sz)}
  if(sz>-.6){sz=-.6}d.startM={x:sx,z:sz};sweet.visible=true;sweet.position.set(sx,.05,sz);sweet.scale.setScalar(.75);sweet.material.opacity=Math.hypot(px-sx,pz-sz)<.35?.95:.6}
 /* camera: behind and above your player, looking past the net */
 var mp=d.me.box.position,want=new THREE.Vector3(mp.x*.5,6.6,mp.z-8.6),look=new THREE.Vector3(mp.x*.45,1.6,mp.z+6.5);
 cam.fov=54;cam.position.lerp(want,Math.min(1,rdt*3));CLc.lerp(look,Math.min(1,rdt*3));cam.lookAt(CLc);cam.updateProjectionMatrix()}

/* ---------- deck: stick + approach/spike button ---------- */
function drillDeck(o,W,u,DT,DH){var d=DR;if(!d)return;var s=stick();
 /* top line: reps and kills */
 txt('ENSAYO · '+d.spot.name.toUpperCase(),W/2,DT+26*u,17*u,'#111');
 txt('Kills '+d.kills+'/'+Math.max(0,d.reps-(d.phase==='done'||d.phase==='wait'?0:1))+'   Perfect '+d.perf+'   Streak '+d.streak+'   Best '+(d.best?d.best+' km/h':'-'),W/2,DT+46*u,12*u,'#555');
 if(d.msg&&M.now<d.msgT)txt(d.msg,W/2,DT+DH-18*u,11.5*u,'#111','#fff',3*u);
 /* stick */
 var dpr=W/hud.getBoundingClientRect().width||1,jx=IN.touch?IN.touch.ox*dpr:W*.25,jy=IN.touch?IN.touch.oy*dpr:DT+DH*.6;
 o.fillStyle='rgba(255,255,255,.9)';o.strokeStyle='#111';o.lineWidth=3*u;o.beginPath();o.arc(jx,jy,44*u,0,6.28);o.fill();o.stroke();
 o.fillStyle='#fff';o.strokeStyle='#111';o.lineWidth=3.5*u;o.beginPath();o.arc(jx+s.x*24*u,jy+s.y*24*u,20*u,0,6.28);o.fill();o.stroke();
 var air=d.st==='air'||d.st==='swing'||d.st==='take';txt(air?(s.y<-.5&&Math.abs(s.x)<.6?'AIM: TIP':s.x<-.35?'AIM: LEFT':s.x>.35?'AIM: RIGHT':'AIM: MIDDLE'):'MOVE',jx,jy-54*u,15*u,air?'#d62828':'#888');
 /* button */
 var bx=W*.75,by=DT+DH*.6,R0=48*u,lab,sub,fill='#fff',ink='#111',ring=null;
 if(d.st==='free'){lab='APPROACH';sub='hold';if(d.phase==='set'){fill='#111';ink='#fff'}}
 else if(d.st==='app'){var a=d.act,k=d.ct/a.tP;ring=k;if(d.plantT!=null){lab='JUMP!';sub='let go';fill='#1f9d55';ink='#fff'}else{lab='STEP…';sub='keep holding'}}
 else if(d.st==='take'||d.st==='air'){lab='SPIKE!';sub='tap';fill='#d62828';ink='#fff'}
 else{lab='…';sub=''}
 o.fillStyle=fill;o.strokeStyle='#111';o.lineWidth=4*u;o.beginPath();o.arc(bx,by,R0,0,6.28);o.fill();o.stroke();
 if(ring!=null){o.strokeStyle=ring>=1?'#1f9d55':'#111';o.lineWidth=6*u;o.beginPath();o.arc(bx,by,R0+8*u,-Math.PI/2,-Math.PI/2+6.283*Math.min(1,ring));o.stroke()}
 txt(lab,bx,by+6*u,(lab.length>6?19:24)*u,ink);if(sub)txt(sub,bx,by+24*u,11*u,ink==='#fff'?'#fff':'#777')}

/* ===== src/feet.js ===== */
/* ---------- FOOT PLANTING: planted feet stay fixed in the world (2-bone leg IK); when the body travels they step instead of skating ---------- */
var FL_V=new THREE.Vector3(),FL_M=new THREE.Matrix4(),FL_Q=new THREE.Quaternion(),FL_Y=new THREE.Vector3(0,1,0);
function flYaw(q){var f=new THREE.Vector3(0,0,1).applyQuaternion(q);return Math.atan2(f.x,f.z)}
function solveLeg(C,s,T){var J=C.J,H=C.H,sd=s==='L'?1:-1,a=.24*H,b=.23*H,pel=J.pelvis,hip=J['hip'+s],kn=J['kn'+s];
 var Tl=pel.worldToLocal(T.clone()),H0=hip.position,D=Tl.clone().sub(H0),d=D.length();var dm=cl(d,Math.abs(a-b)+.03,(a+b)*.998);D.normalize();
 var al=Math.acos(cl((a*a+dm*dm-b*b)/(2*a*dm),-1,1)),pole=new THREE.Vector3(sd*.22,0,1),pp=pole.sub(D.clone().multiplyScalar(pole.dot(D)));if(pp.lengthSq()<1e-6)pp.set(0,0,1);pp.normalize();
 var u=D.clone().multiplyScalar(Math.cos(al)).add(pp.clone().multiplyScalar(Math.sin(al))).normalize(),K=H0.clone().add(u.clone().multiplyScalar(a)),Tc=H0.clone().add(D.clone().multiplyScalar(dm)),f=Tc.sub(K).normalize();
 var zl=f.clone().sub(u.clone().multiplyScalar(f.dot(u))).negate();if(zl.lengthSq()<1e-6)zl.copy(pp);zl.normalize();var Y=u.clone().negate(),X=new THREE.Vector3().crossVectors(Y,zl);
 FL_M.makeBasis(X,Y,zl);hip.quaternion.setFromRotationMatrix(FL_M);kn.rotation.set(Math.acos(cl(f.dot(u),-1,1)),0,0);return d/(a+b)}
function footLock(C,dt,on){if(C.ghost||!C.J.pelvis)return;if(!C.fl)C.fl={L:{on:0,t:new THREE.Vector3(),from:new THREE.Vector3(),psi:0,step:0,k:0},R:{on:0,t:new THREE.Vector3(),from:new THREE.Vector3(),psi:0,step:0,k:0},tw:0};
 var J=C.J,H=C.H,a=.24*H,b=.23*H,fl=C.fl,low=.0575*H+.03;C.root.updateMatrixWorld(true);
 fl.w=fl.w==null?0:fl.w;fl.w+=Math.max(-dt/.16,Math.min(dt/.16,(on?1:0)-fl.w));
 if(!on&&fl.w<.01){fl.w=0;fl.L.on=fl.R.on=0;return}var hold=!on;
 var nat={},hp={},ny={},py=flYaw(J.pelvis.getWorldQuaternion(FL_Q));['L','R'].forEach(function(s){nat[s]=J['an'+s].getWorldPosition(new THREE.Vector3());hp[s]=J['hip'+s].getWorldPosition(new THREE.Vector3());ny[s]=flYaw(J['an'+s].getWorldQuaternion(FL_Q))});
 ['L','R'].forEach(function(s){var st=fl[s],A=nat[s],o=s==='L'?'R':'L';
  if(A.y>(st.on?low+.04:low)){st.on=0;st.step=0;return}
  if(!st.on){st.on=1;st.t.copy(A);st.step=0;st.psi=flYaw(J['an'+s].getWorldQuaternion(FL_Q))}
  var T=st.t.clone();
  var yerr=Math.abs(Math.atan2(Math.sin(ny[s]-st.psi),Math.cos(ny[s]-st.psi)));
  if(st.step){st.k+=dt/.14;var k=Math.min(1,st.k),e=k*k*(3-2*k);st.psiT=st.psi+Math.atan2(Math.sin(ny[s]-st.psi),Math.cos(ny[s]-st.psi))*e;T.x=lerp(st.from.x,A.x,e);T.z=lerp(st.from.z,A.z,e);T.y=A.y+Math.sin(Math.PI*k)*.075*H/1.8;if(k>=1){st.step=0;st.t.copy(A);st.psi=ny[s]}}
  else{var far=Math.hypot(T.x-A.x,T.z-A.z),reach=hp[s].distanceTo(new THREE.Vector3(T.x,A.y,T.z))/(a+b);
   var reachA=hp[s].distanceTo(A)/(a+b);st.fo=reachA>.94;if(st.fo){st.t.lerp(A,Math.min(1,dt*14));T.copy(st.t)}else if(!hold&&(reach>.955||far>.3*H/1.8||yerr>.62)&&(!fl[o].step||reach>.985||yerr>1.0)){st.step=1;st.k=0;st.from.copy(st.t)}else T.y=A.y}
  if(!st.step)T.y=Math.max(A.y,.0575*H);
  {var Ot=fl[o].on?fl[o].t:nat[o],mn=.14*H/1.8,dx=T.x-Ot.x,dz=T.z-Ot.z,dd=Math.hypot(dx,dz);if(dd<mn&&Math.abs(T.y-Ot.y)<.1*H/1.8){var kk=dd>1e-4?mn/dd:1,px=dd>1e-4?dx:(s==='L'?1:-1),pz=dd>1e-4?dz:0;if(dd>1e-4){T.x=Ot.x+dx*kk;T.z=Ot.z+dz*kk}else{T.x=Ot.x+px*mn;T.z=Ot.z}}}
  if(fl.w<.999){T=A.clone().lerp(T,fl.w)}solveLeg(C,s,T);C.root.updateMatrixWorld(true);var kq=J['kn'+s].getWorldQuaternion(FL_Q).clone(),qd=new THREE.Quaternion().setFromAxisAngle(FL_Y,st.step&&st.psiT!=null?st.psiT:st.psi);J['an'+s].quaternion.copy(kq.invert().multiply(qd));C.root.updateMatrixWorld(true)})}

/* ---------- LEVEL GAZE: the head never hangs towards the floor unless the pose means it ---------- */
var GZ_F=new THREE.Vector3(),GZ_W=new THREE.Quaternion(),GZ_P=new THREE.Quaternion(),GZ_I=new THREE.Quaternion(),GZ_D=new THREE.Vector3();
var DOWNOK={sulk:1,headHold:1,handsHips:1,shrug:1,fid_knee:1,rcv_low:1,rcv_one:1,dig:1,dive:1,roll:1,scolded:1,lr_sit:1};
function angd(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
function gzJoint(j,q){j.parent.getWorldQuaternion(GZ_P);j.getWorldQuaternion(GZ_W);GZ_W.premultiply(q);j.quaternion.copy(GZ_P.invert().multiply(GZ_W));j.updateMatrixWorld(true)}
function gazeFix(C,id){var J=C.J;if(!J.head||!J.neck)return;C.root.updateMatrixWorld(true);J.head.getWorldQuaternion(GZ_W);GZ_F.set(0,0,1).applyQuaternion(GZ_W);
 var yaw=Math.atan2(GZ_F.x,GZ_F.z),pit=Math.asin(Math.max(-1,Math.min(1,GZ_F.y))),lo=DOWNOK[id]?-.6:-.06,hi=/spike|blk|block|atk|backrow|circle|set|serve|rcv|dig|reach|snap|float|topspin|skyball/.test(id)?.95:.35,tp=Math.max(lo,Math.min(hi,pit));
 if(Math.abs(tp-pit)<.002)return;GZ_D.set(Math.sin(yaw)*Math.cos(tp),Math.sin(tp),Math.cos(yaw)*Math.cos(tp));
 var Q=new THREE.Quaternion().setFromUnitVectors(GZ_F,GZ_D);gzJoint(J.neck,GZ_I.identity().slerp(Q,.45));
 J.head.getWorldQuaternion(GZ_W);GZ_F.set(0,0,1).applyQuaternion(GZ_W);Q=new THREE.Quaternion().setFromUnitVectors(GZ_F,GZ_D);gzJoint(J.head,Q)}

/* ===== src/moves.js ===== */
/* ---------- NEW MOVES: personal stances, fidgets, defence reads, receives, attacks, blocks, celebrations ---------- */
(function(){
var PLAT=function(y,z,wr){return {ik:[0,y,z],pole:[1,-1,0],wr:wr==null?10:wr}};
var HP={ik:[.13,-.13,-.03],pole:[1,0,-1],wr:0};
function M(id,name,cat,desc,keys,o){var c={id:id,name:name,cat:cat,desc:desc,loop:0,net:null,keys:keys,lab:1};if(o)for(var k in o)c[k]=o[k];CLIPS.push(c);return c}
/* an idle loop: base pose + bob / sway / head scan / arm drift so every player breathes differently */
function IDLE(id,name,desc,base,o){o=o||{};var T=o.T||1.6,bob=o.bob==null?5:o.bob,sw=o.sway||0,rl=o.roll||0,sc=o.scan||0,ar=o.arm||0,pp=o.pitch||0,tw=o.twist||0;
 function ps(k,ph){/* ph: 0 low, 1 high */var b=base,L=b.lL.slice(),R=b.lR.slice();var d=bob*(ph?-1:1)*.5;L[0]+=d;R[0]+=d;L[3]+=d*1.6;R[3]+=d*1.6;
  var aL=Array.isArray(b.aL)?b.aL.slice():b.aL,aR=Array.isArray(b.aR)?b.aR.slice():b.aR;if(Array.isArray(aL)){aL[0]+=ar*(ph?1:-1);aR[0]+=ar*(ph?1:-1)}
  return P({p:b.p+(ph?-pp:pp),pr:rl*k,py:tw*k,s:[(b.s?b.s[0]:0)+(ph?-2:0),tw*k*.6,0],c:b.c||[0],n:b.n||[0],h:[(b.h?b.h[0]:0),sc*k,0],aL:aL,aR:aR,lL:L,lR:R,fx:sw*k,lift:ph?.012:0,mo:b.mo||0})}
 var ks=[{t:0,P:ps(0,0)},{t:T*.25,P:ps(1,1)},{t:T*.5,P:ps(0,0)},{t:T*.75,P:ps(-1,1)},{t:T,P:ps(0,0)}];
 return M(id,name,'Ready stance',desc,ks,{loop:1})}
var S_SET=P({p:11,s:[5],c:[2],n:[-9],h:[-8],aL:[46,16,0,108,14],aR:[46,16,0,108,14],lL:[34,10,-6,52,0,1],lR:[34,10,-6,52,0,1]});
var S_OH=P({p:20,s:[10],c:[6],n:[-12],h:[-10],aL:[22,14,0,42,8],aR:[18,16,0,38,8],lL:[48,18,-8,72,0,1],lR:[46,16,-8,70,0,1]});
var S_MB=P({p:9,s:[3],c:[2],n:[-7],h:[-8],aL:[92,24,0,82,-10],aR:[92,24,0,82,-10],lL:[30,12,-6,44,0,1],lR:[30,12,-6,44,0,1]});
var S_OPP=P({p:18,s:[9],c:[4],n:[-10],h:[-10],aL:HP,aR:HP,lL:[40,22,-8,60,0,1],lR:[40,22,-8,60,0,1]});
var S_LIB=P({p:30,s:[13],c:[8],n:[-20],h:[-16],aL:PLAT(-.2,.18,16),aR:PLAT(-.2,.18,16),lL:[66,26,-10,98,0,1],lR:[66,26,-10,98,0,1]});
var S_BOU=P({p:15,s:[8],c:[4],n:[-10],h:[-10],aL:[8,22,0,60,0],aR:[44,22,0,60,0],lL:[36,16,-6,54,10,0],lR:[30,16,-6,48,10,0]});
IDLE('idle_setter','Setter · light & tall','Tall and quiet on the balls of the feet, hands cocked at the chin, eyes scanning the hitters.',S_SET,{T:1.9,bob:4,sway:.02,scan:16,arm:6});
IDLE('idle_outside','Outside · loose & springy','Athletic stance, hands swinging loose, shoulders rolling, a little weight shift side to side.',S_OH,{T:1.5,bob:7,sway:.04,roll:2.5,scan:10,arm:10,tw:3});
IDLE('idle_middle','Middle · hands up, calm','Tall block-ready stance, hands at the shoulders, tiny shuffles and long breaths.',S_MB,{T:2.2,bob:3,sway:.03,scan:14,arm:3});
IDLE('idle_opposite','Opposite · hands on thighs','Leans on the thighs, wide base, rocks from heel to toe waiting for the ball.',S_OPP,{T:2.0,bob:4,sway:.025,roll:3,pitch:4,scan:8});
IDLE('idle_libero','Libero · low & wide','Deep, wide, forearms low. Almost still: a slow settle and a small glance, head up reading the server.',S_LIB,{T:2.4,bob:1.5,sway:0,scan:5});
IDLE('idle_bouncy','Bouncy · on the toes','Never still: hops on the toes, arms pumping loosely.',S_BOU,{T:.7,bob:9,sway:.03,arm:16,scan:6});
var RESTB={p:36,s:[16],c:[6],n:[-18],h:[-18],lL:[78,9,-4,56,0,1],lR:[78,9,-4,56,0,1]};
M('idle_rest','Between points · hands on knees','Ready stance',
 'Hands resting on the knees, back flat, knees soft, head up watching the court, slow breathing.',[
 {t:0,P:P(Object.assign({},RESTB,{aL:{ik:[.10,-.12,.235],pole:[1,.2,-.6],wr:-10},aR:{ik:[.10,-.12,.235],pole:[1,.2,-.6],wr:-10}}))},
 {t:1.5,P:P(Object.assign({},RESTB,{p:38,s:[17],lL:[81,9,-4,59,0,1],lR:[81,9,-4,59,0,1],aL:{ik:[.10,-.12,.235],pole:[1,.2,-.6],wr:-10},aR:{ik:[.10,-.12,.235],pole:[1,.2,-.6],wr:-10}}))},
 {t:3,P:P(Object.assign({},RESTB,{aL:{ik:[.10,-.12,.235],pole:[1,.2,-.6],wr:-10},aR:{ik:[.10,-.12,.235],pole:[1,.2,-.6],wr:-10}}))}],{loop:1});
/* ---- fidgets: short one-shot habits that start and end in a ready stance ---- */
var RDY=function(o){return P(o,S_OH)};
M('fid_clap','Clap & call','Fidget','Two sharp claps in front of the chest, a shout to the team.',[
 {t:0,P:RDY({})},{t:.2,P:RDY({aL:{ik:[.2,.1,.18],pole:[1,-.6,0]},aR:{ik:[.2,.1,.18],pole:[1,-.6,0]},h:[-14],mo:.6})},
 {t:.32,P:RDY({aL:{ik:[.015,.12,.22],pole:[1,-.6,0]},aR:{ik:[.015,.12,.22],pole:[1,-.6,0]},h:[-14],mo:.2,lift:.015})},
 {t:.46,P:RDY({aL:{ik:[.2,.1,.18],pole:[1,-.6,0]},aR:{ik:[.2,.1,.18],pole:[1,-.6,0]},h:[-14],mo:.6})},
 {t:.58,P:RDY({aL:{ik:[.015,.12,.22],pole:[1,-.6,0]},aR:{ik:[.015,.12,.22],pole:[1,-.6,0]},h:[-14],mo:1,lift:.015})},
 {t:.9,P:RDY({})}]);
M('fid_shake','Shake it out','Fidget','Shakes out the hands and loosens the shoulders.',[
 {t:0,P:RDY({})},{t:.14,P:RDY({aL:[30,14,0,70,30],aR:[30,14,0,70,-30],s:[12],lift:.01})},{t:.28,P:RDY({aL:[30,14,0,70,-30],aR:[30,14,0,70,30],s:[8],lift:.01})},
 {t:.42,P:RDY({aL:[30,14,0,70,30],aR:[30,14,0,70,-30],s:[12],lift:.01})},{t:.56,P:RDY({aL:[30,14,0,70,-30],aR:[30,14,0,70,30],s:[8],lift:.01})},{t:.9,P:RDY({})}]);
M('fid_shoulders','Roll the shoulders','Fidget','Big slow shoulder rolls, neck stretch.',[
 {t:0,P:RDY({})},{t:.45,P:RDY({c:[0,0,8],s:[6,0,-4],h:[-4,0,10],aL:[30,22,0,36,0],aR:[10,12,0,36,0],pr:2})},
 {t:.9,P:RDY({c:[0,0,-8],s:[6,0,4],h:[-4,0,-10],aL:[10,12,0,36,0],aR:[30,22,0,36,0],pr:-2})},{t:1.35,P:RDY({})}]);
M('fid_knee','Hitch the knee pad','Fidget','Bends down and tugs the knee pad and sock into place.',[
 {t:0,P:RDY({})},{t:.45,P:P({p:34,s:[22],n:[10],h:[10],aL:{ik:[.13,-.36,.12],pole:[1,0,-1]},aR:[40,20,0,50,0],lL:[40,12,-6,50,0,1],lR:[40,12,-6,50,0,1]})},
 {t:.95,P:P({p:36,s:[24],n:[10],h:[14],aL:{ik:[.13,-.38,.12],pole:[1,0,-1]},aR:[40,20,0,50,0],lL:[40,12,-6,52,0,1],lR:[40,12,-6,52,0,1]})},{t:1.5,P:RDY({})}]);
M('fid_scan','Check the other side','Fidget','Looks over the net, then to the bench, then back to the server.',[
 {t:0,P:RDY({})},{t:.4,P:RDY({h:[-8,34,0],s:[6,10,0],n:[-6]})},{t:1.0,P:RDY({h:[-8,34,0],s:[6,10,0],n:[-6]})},{t:1.4,P:RDY({h:[-6,-28,0],s:[6,-8,0]})},{t:2.0,P:RDY({h:[-6,-28,0],s:[6,-8,0]})},{t:2.5,P:RDY({})}]);
M('fid_hop','Reset hop','Fidget','A small hop to reset the feet, lands a touch wider.',[
 {t:0,P:RDY({})},{t:.14,P:RDY({lL:[60,10,-6,90,0,1],lR:[60,10,-6,90,0,1],p:24})},
 {t:.3,e:'out',P:RDY({lL:[8,10,0,22,20,0],lR:[8,10,0,22,20,0],p:8,gnd:0,air:.1})},
 {t:.46,P:RDY({lL:[56,22,-8,84,0,1],lR:[56,22,-8,84,0,1],p:22})},{t:.75,P:RDY({lL:[52,20,-8,76,0,1],lR:[52,20,-8,76,0,1]})}]);
/* ---- defence: base, split step, reads, brace ---- */
var DB=P({p:26,s:[12],c:[6],n:[-18],h:[-14],aL:PLAT(-.14,.2,12),aR:PLAT(-.14,.2,12),lL:[58,20,-8,84,0,1],lR:[58,20,-8,84,0,1]});
M('def_base','Defence · base','Defence','Low base, forearms together and out front, weight on the balls of the feet, bouncing slightly.',[
 {t:0,P:DB},{t:.4,P:P({p:28,s:[13],c:[6],n:[-18],h:[-14],aL:PLAT(-.15,.2,12),aR:PLAT(-.15,.2,12),lL:[61,20,-8,90,0,1],lR:[61,20,-8,90,0,1]})},{t:.8,P:DB}],{loop:1});
M('def_split','Defence · split step','Defence','Small hop as the attacker swings, lands wide and loaded to go either way.',[
 {t:0,P:DB},{t:.14,P:P({p:30,s:[14],c:[6],n:[-18],h:[-14],aL:PLAT(-.14,.2,12),aR:PLAT(-.14,.2,12),lL:[64,18,-8,96,0,1],lR:[64,18,-8,96,0,1]})},
 {t:.28,e:'out',P:P({p:16,s:[8],n:[-18],h:[-14],aL:PLAT(-.12,.2,12),aR:PLAT(-.12,.2,12),lL:[28,12,-4,40,14,0],lR:[28,12,-4,40,14,0],gnd:0,air:.07})},
 {t:.42,P:P({p:30,s:[14],c:[6],n:[-18],h:[-14],aL:PLAT(-.15,.2,12),aR:PLAT(-.15,.2,12),lL:[66,26,-10,100,0,1],lR:[66,26,-10,100,0,1]})},{t:.8,P:DB}]);
M('def_readL','Defence · read left','Defence','Weight shifts to the left foot, hips open, first step already going.',[
 {t:0,P:DB},{t:.2,P:P({p:30,s:[14,-10,0],c:[6,-6,0],n:[-18],h:[-14,12,0],aL:PLAT(-.14,.2,12),aR:PLAT(-.14,.2,12),pr:-4,lL:[62,34,-8,88,0,1],lR:[56,10,-8,96,0,1],fx:.18})},
 {t:.5,P:P({p:32,s:[16,-14,0],c:[8,-8,0],n:[-20],h:[-16,14,0],aL:PLAT(-.15,.2,12),aR:PLAT(-.15,.2,12),pr:-5,lL:[66,40,-8,92,0,1],lR:[52,6,-8,100,0,1],fx:.22})},{t:.9,P:DB}]);
M('def_readR','Defence · read right','Defence','Mirror: weight onto the right foot, trail leg loaded.',[
 {t:0,P:DB},{t:.2,P:P({p:30,s:[14,10,0],c:[6,6,0],n:[-18],h:[-14,-12,0],aL:PLAT(-.14,.2,12),aR:PLAT(-.14,.2,12),pr:4,lL:[56,10,-8,96,0,1],lR:[62,34,-8,88,0,1],fx:-.18})},
 {t:.5,P:P({p:32,s:[16,14,0],c:[8,8,0],n:[-20],h:[-16,-14,0],aL:PLAT(-.15,.2,12),aR:PLAT(-.15,.2,12),pr:5,lL:[52,6,-8,100,0,1],lR:[66,40,-8,92,0,1],fx:-.22})},{t:.9,P:DB}]);
M('def_brace','Defence · brace for a bomb','Defence','Drops even lower, forearms forward and head tucked: a heavy hit is coming.',[
 {t:0,P:DB},{t:.2,P:P({p:36,s:[18],c:[8],n:[-22],h:[-10],aL:PLAT(-.1,.24,16),aR:PLAT(-.1,.24,16),lL:[74,26,-10,112,0,1],lR:[74,26,-10,112,0,1]})},
 {t:.7,P:P({p:37,s:[18],c:[8],n:[-22],h:[-10],aL:PLAT(-.1,.24,16),aR:PLAT(-.1,.24,16),lL:[76,26,-10,115,0,1],lR:[76,26,-10,115,0,1]})},{t:1.0,P:DB}]);
M('blk_ready','Block · ready','Defence','Hands up at the shoulders, elbows in, feet shoulder-wide at the net.',[
 {t:0,P:S_MB},{t:.5,P:P({p:11,s:[3],c:[2],n:[-7],h:[-8],aL:[96,22,0,84,-10],aR:[96,22,0,84,-10],lL:[34,12,-6,50,0,1],lR:[34,12,-6,50,0,1]})},{t:1.0,P:S_MB}],{loop:1});
/* ---- receives ---- */
M('rcv_pass','Receive · forearm pass','Receive','Platform out front, knees bend, the legs lift the ball; arms barely swing.',[
 {t:0,P:DB},{t:.22,P:P({p:34,s:[16],c:[7],n:[-22],h:[-16],aL:PLAT(-.12,.24,14),aR:PLAT(-.12,.24,14),lL:[70,22,-8,104,0,1],lR:[70,22,-8,104,0,1],fz:.1})},
 {t:.38,fx:'PASS!',P:P({p:26,s:[12],c:[6],n:[-22],h:[-18],aL:PLAT(-.04,.26,16),aR:PLAT(-.04,.26,16),lL:[54,20,-8,82,0,1],lR:[54,20,-8,82,0,1],fz:.18})},
 {t:.75,P:P({p:22,s:[10],c:[4],n:[-24],h:[-22],aL:PLAT(.0,.26,10),aR:PLAT(.0,.26,10),lL:[48,18,-8,70,0,1],lR:[48,18,-8,70,0,1],fz:.18})},{t:1.2,P:DB}],
 {ball:[{t:0,p:[0,2.4,3.6],arc:.1},{t:.38,at:'LR',off:[0,.03,.05]},{t:1.3,p:[1.2,4.2,.9],arc:1.2}]});
M('rcv_low','Receive · deep scoop','Receive','Ball dropping low in front: nearly a lunge, platform flat to the floor, scoops it up.',[
 {t:0,P:DB},{t:.25,P:P({p:44,s:[22],c:[8],n:[-26],h:[-22],aL:PLAT(-.26,.2,24),aR:PLAT(-.26,.2,24),lL:[88,18,-10,128,0,1],lR:[40,26,-6,60,0,1]})},
 {t:.42,fx:'SCOOP!',P:P({p:42,s:[20],c:[8],n:[-26],h:[-24],aL:PLAT(-.2,.26,30),aR:PLAT(-.2,.26,30),lL:[84,18,-10,122,0,1],lR:[40,26,-6,62,0,1]})},
 {t:.9,P:P({p:34,s:[16],c:[6],n:[-24],h:[-22],aL:PLAT(-.1,.26,20),aR:PLAT(-.1,.26,20),lL:[70,18,-10,104,0,1],lR:[46,24,-6,72,0,1]})},{t:1.4,P:DB}],
 {ball:[{t:0,p:[0,1.2,3.2],arc:.05},{t:.42,at:'LR',off:[0,.03,.05]},{t:1.4,p:[.8,3.8,1.2],arc:1.4}]});
M('rcv_over','Receive · overhead','Receive','Soft ball at the chest or head: both hands up in the setting window and the legs absorb it.',[
 {t:0,P:S_OH},{t:.22,P:P({p:12,s:[4],n:[-14],h:[-26],aL:{ik:[.07,.3,.1],pole:[1,-.4,.1],wr:-40},aR:{ik:[.07,.3,.1],pole:[1,-.4,.1],wr:-40},lL:[44,12,-6,64,0,1],lR:[44,12,-6,64,0,1]})},
 {t:.38,fx:'UP!',P:P({p:6,s:[-4],n:[-14],h:[-30],aL:{ik:[.05,.44,.08],pole:[1,-.2,0],wr:-20},aR:{ik:[.05,.44,.08],pole:[1,-.2,0],wr:-20},lL:[16,10,0,22,10,1],lR:[16,10,0,22,10,1]})},
 {t:.9,P:S_OH}],{ball:[{t:0,p:[.2,3.2,3],arc:.2},{t:.38,at:'LR',off:[0,.12,.03],arc:1.2},{t:1.3,p:[1.8,4.4,.8]}]});
M('rcv_one','Receive · one-arm save','Receive','Ball is too wide: long step, one arm stretched out with the palm flat under it.',[
 {t:0,P:DB},{t:.24,P:P({p:30,s:[16,-8,0],c:[10,-10,10],n:[-22],h:[-16],aR:[60,50,0,6,10],aL:[-14,30,0,16,0],lL:[18,50,0,12,0,1],lR:[74,18,-12,110,0,1],fx:-.4})},
 {t:.42,fx:'SAVED!',P:P({p:34,s:[20,-10,0],c:[12,-12,14],n:[-22],h:[-20],aR:[48,58,0,4,20],aL:[-18,34,0,16,0],lL:[16,54,0,8,0,1],lR:[80,18,-12,114,0,1],fx:-.7})},
 {t:.95,P:P({p:26,s:[14,-6,0],aR:[40,40,0,20,0],aL:[-10,26,0,16,0],lL:[22,40,0,24,0,1],lR:[66,18,-10,98,0,1],fx:-.7})},{t:1.5,P:DB}],
 {ball:[{t:0,p:[-1.6,1.4,3.4],arc:.05},{t:.42,at:'R',off:[0,.04,.04]},{t:1.4,p:[.8,3.6,.9],arc:1.2}]});
M('rcv_side','Receive · turned platform','Receive','Ball comes off to the side: hips turn, platform angled so the ball goes back to the setter.',[
 {t:0,P:DB},{t:.26,P:P({p:30,s:[14,-14,0],c:[8,-14,0],py:-16,n:[-20],h:[-12,18,0],aL:PLAT(-.12,.22,14),aR:PLAT(-.12,.22,14),lL:[66,26,-10,96,0,1],lR:[64,22,-10,96,0,1],fx:-.3})},
 {t:.44,fx:'PASS!',P:P({p:28,s:[12,-18,0],c:[8,-18,0],py:-22,n:[-20],h:[-14,22,0],aL:PLAT(-.05,.24,14),aR:PLAT(-.05,.24,14),lL:[60,26,-10,86,0,1],lR:[58,22,-10,86,0,1],fx:-.34})},
 {t:.9,P:P({p:26,s:[12,-12,0],py:-10,aL:PLAT(-.05,.24,12),aR:PLAT(-.05,.24,12),lL:[52,22,-8,74,0,1],lR:[52,20,-8,74,0,1],fx:-.34})},{t:1.35,P:DB}],
 {ball:[{t:0,p:[-1.4,2.2,4.4],arc:.15},{t:.44,at:'LR',off:[0,.03,.05]},{t:1.4,p:[2.4,4.2,.9],arc:1.3}]});
/* ---- attacks ---- */
/* physical hang time: rise and fall take sqrt(2h/g) each, so a jump of height h is airborne ~2*sqrt(2h/g) */
function physFlight(keys,ball){var ai=-1,hi=-1,h=0;keys.forEach(function(k,i){var a=k.P.air||0;if(a>0&&k.P.gnd===0){if(ai<0)ai=i;if(a>h)h=a;hi=i}});if(ai<1||hi+1>=keys.length)return;
 var tc=keys[ai-1].t,tOldA=keys[hi].t,tOldL=keys[hi+1].t,R=Math.sqrt(2*h/9.8)*.93,tNewA=tc+R,tNewL=tNewA+Math.max(.16,R*.98),dA=tNewA-tOldA,dL=tNewL-tOldL;
 for(var i=ai;i<keys.length;i++){var k=keys[i],o=k.t;if(i<=hi)k.t=tc+(o-tc)*(tNewA-tc)/(tOldA-tc);else k.t=o+dL}
 if(ball)ball.forEach(function(b){var o=b.t;if(o>tc&&o<=tOldA)b.t=tc+(o-tc)*(tNewA-tc)/(tOldA-tc);else if(o>tOldA)b.t=o+dL})}
function ATK(id,name,desc,keys,ball,fx){physFlight(keys,ball);return M(id,name,'Attack',desc,keys,{net:4.0,ball:ball})}
ATK('atk_quick','Quick attack · slide','A short, fast approach and a low, early jump: the hand is already up when the set arrives.',[
 {t:0,P:S_MB},{t:.2,P:P({p:16,s:[8],aL:[10,10,0,50,0],aR:[10,10,0,50,0],lL:[34,6,0,50,0,1],lR:[14,6,0,24,0,1],fz:.2})},
 {t:.38,P:P({p:30,s:[14],c:[4],n:[-14],h:[-10],aL:[-50,14,0,20,0],aR:[-50,14,0,20,0],lL:[72,10,0,100,0,1],lR:[66,10,0,94,0,1],fz:.5})},
 {t:.52,e:'out',P:P({p:4,s:[-6],c:[6,20,0],n:[-10],h:[-14],aL:[110,18,0,20,0],aR:[150,16,0,40,0],lL:[16,8,0,34,10,0],lR:[10,8,0,28,10,0],gnd:0,air:0.61,fz:.72})},
 {t:.62,e:'in',fx:'SLAM!',P:P({p:12,s:[16],c:[10,-26,6],n:[-6],h:[-8],aL:[70,20,0,20,0],aR:[165,10,0,6,0],lL:[26,10,0,40,0,0],lR:[18,10,0,34,0,0],gnd:0,air:0.65,fz:.78})},
 {t:.78,P:P({p:20,s:[24],c:[8,-30,6],aL:[44,20,0,50,0],aR:[56,10,0,30,0],lL:[40,10,0,50,0,1],lR:[36,10,0,46,0,1],fz:.85})},{t:1.1,P:S_MB}],
 [{t:.2,p:[.4,3.1,.2]},{t:.62,at:'R',off:[0,.06,.04]},{t:.95,p:[.4,.11,8.4]}]);
ATK('atk_tip','Tip · soft dink','Sells the swing, then the fingers just push the ball over the block into the open court.',[
 {t:0,P:S_OH},{t:.24,P:P({p:20,s:[10],aL:[20,12,0,40,0],aR:[20,12,0,40,0],lL:[56,10,0,88,0,1],lR:[40,10,0,64,0,1],fz:.3})},
 {t:.42,P:P({p:28,s:[14],aL:[-40,14,0,20,0],aR:[-60,14,0,10,0],lL:[76,10,0,104,0,1],lR:[70,10,0,98,0,1],fz:.7})},
 {t:.62,e:'out',P:P({p:6,s:[-4],c:[4,10,0],n:[-12],h:[-16],aL:[100,14,0,20,0],aR:[160,10,0,18,0],lL:[14,8,0,30,10,0],lR:[10,8,0,24,10,0],gnd:0,air:0.80,fz:1.1})},
 {t:.74,fx:'DINK~',P:P({p:12,s:[8],c:[6],n:[-8],h:[-10],aL:[80,16,0,20,0],aR:[155,8,0,10,-35],lL:[20,8,0,36,0,0],lR:[14,8,0,30,0,0],gnd:0,air:0.76,fz:1.16})},
 {t:.95,P:P({p:26,s:[14],aL:[40,16,0,60,0],aR:[70,10,0,40,0],lL:[60,14,0,88,0,1],lR:[56,14,0,82,0,1],fz:1.2})},{t:1.35,P:S_OH}],
 [{t:.2,p:[-.4,3.8,.4]},{t:.74,at:'R',off:[0,.06,.04],arc:.5},{t:1.3,p:[.2,.11,5.6]}]);
ATK('atk_cut','Cut shot · angled','Body turns open in the air so the arm whips across and sends it sharp down the line.',[
 {t:0,P:S_OH},{t:.24,P:P({p:20,s:[10],aL:[20,12,0,40,0],aR:[20,12,0,40,0],lL:[56,10,0,88,0,1],lR:[40,10,0,64,0,1],fz:.3})},
 {t:.44,P:P({p:30,s:[14],aL:[-50,14,0,20,0],aR:[-70,14,0,10,0],lL:[78,10,0,106,0,1],lR:[72,10,0,100,0,1],fz:.7})},
 {t:.64,e:'out',P:P({p:2,py:-20,s:[-8,-12,0],c:[10,-34,12],n:[-10],h:[-20,28,0],aL:[120,20,0,30,0],aR:[145,30,0,60,0],lL:[16,10,0,34,12,0],lR:[10,10,0,30,12,0],gnd:0,air:0.90,fz:1.1,yaw:-10})},
 {t:.78,e:'in',fx:'CUT!',P:P({p:10,py:18,s:[14,16,0],c:[12,24,-10],n:[-8],h:[-12,-14,0],aL:[60,22,0,30,0],aR:[160,12,0,6,0],lL:[26,10,0,40,0,0],lR:[20,10,0,36,0,0],gnd:0,air:0.94,fz:1.2,yaw:8})},
 {t:1.0,P:P({p:26,s:[22],aL:[40,16,0,60,0],aR:[60,12,0,40,0],lL:[60,14,0,90,0,1],lR:[56,14,0,84,0,1],fz:1.3,yaw:0})},{t:1.5,P:S_OH}],
 [{t:.3,p:[-.8,4.4,.2]},{t:.78,at:'R',off:[0,.06,.04]},{t:1.15,p:[3.2,.11,8.2]}]);
/* ---- blocks ---- */
M('blk_swing','Block · swing block','Block','Arms swing back and down, then drive up and over the tape as the legs jump.',[
 {t:0,P:S_MB},{t:.2,P:P({p:20,s:[8],aL:[-10,16,0,30,0],aR:[-10,16,0,30,0],lL:[56,12,-6,86,0,1],lR:[56,12,-6,86,0,1]})},
 {t:.36,e:'out',P:P({p:6,s:[-4],n:[-12],h:[-18],aL:[130,18,0,10,0],aR:[130,18,0,10,0],lL:[10,8,0,22,10,0],lR:[10,8,0,22,10,0],gnd:0,air:.34,fz:.15})},
 {t:.5,fx:'STUFF!',P:P({p:12,s:[8],n:[-14],h:[-26],aL:{ik:[.1,.55,.22],pole:[1,-1,0]},aR:{ik:[.1,.55,.22],pole:[1,-1,0]},lL:[14,8,0,30,10,0],lR:[14,8,0,30,10,0],gnd:0,air:.36,fz:.2})},
 {t:.7,P:P({p:16,s:[8],aL:[100,18,0,40,0],aR:[100,18,0,40,0],lL:[48,10,-6,70,0,1],lR:[48,10,-6,70,0,1],fz:.1})},{t:1.1,P:S_MB}],{net:.48});
M('blk_slide','Block · slide & jump','Block','Closes the gap at the net with two side-steps, plants, then jumps with the hands pressed over.',[
 {t:0,P:S_MB},{t:.18,P:P({p:12,s:[3],aL:[92,24,0,82,-10],aR:[92,24,0,82,-10],lL:[36,38,-6,54,0,1],lR:[30,6,-6,44,0,1],fx:.35,lift:.02})},
 {t:.34,P:P({p:12,s:[3],aL:[92,24,0,82,-10],aR:[92,24,0,82,-10],lL:[36,22,-6,60,0,1],lR:[36,22,-6,60,0,1],fx:.7})},
 {t:.48,P:P({p:22,s:[6],aL:[20,18,0,40,0],aR:[20,18,0,40,0],lL:[56,16,-6,88,0,1],lR:[56,16,-6,88,0,1],fx:.7})},
 {t:.64,e:'out',P:P({p:4,s:[-4],n:[-12],h:[-24],aL:{ik:[.1,.55,.22],pole:[1,-1,0]},aR:{ik:[.1,.55,.22],pole:[1,-1,0]},lL:[10,8,0,22,10,0],lR:[10,8,0,22,10,0],gnd:0,air:.38,fx:.7,fz:.15})},
 {t:.9,P:P({p:18,aL:[80,18,0,50,0],aR:[80,18,0,50,0],lL:[48,14,-6,70,0,1],lR:[48,14,-6,70,0,1],fx:.7})},{t:1.3,P:S_MB}],{net:.48});
M('blk_soft','Block · soft hands','Block','Hands pressed up softly so the ball is absorbed, not stuffed: it drops on their own side.',[
 {t:0,P:S_MB},{t:.2,P:P({p:18,s:[6],aL:[40,20,0,60,0],aR:[40,20,0,60,0],lL:[50,12,-6,80,0,1],lR:[50,12,-6,80,0,1]})},
 {t:.4,e:'out',P:P({p:6,s:[-2],n:[-12],h:[-20],aL:{ik:[.09,.5,.2],pole:[1,-1,0],wr:-24},aR:{ik:[.09,.5,.2],pole:[1,-1,0],wr:-24},lL:[12,8,0,24,10,0],lR:[12,8,0,24,10,0],gnd:0,air:.3,fz:.12})},
 {t:.6,P:P({p:10,s:[2],aL:{ik:[.08,.44,.2],pole:[1,-1,0],wr:-40},aR:{ik:[.08,.44,.2],pole:[1,-1,0],wr:-40},lL:[14,8,0,28,10,0],lR:[14,8,0,28,10,0],gnd:0,air:.3,fz:.12})},
 {t:.85,P:P({p:18,aL:[80,18,0,60,0],aR:[80,18,0,60,0],lL:[46,12,-6,66,0,1],lR:[46,12,-6,66,0,1]})},{t:1.2,P:S_MB}],{net:.48});
/* ---- celebrations ---- */
M('cel_chest','Chest bump','Celebrate','Two small steps in, both leap, chests touch, arms out, land together.',[
 {t:0,P:P({p:4,aL:[20,16,0,40,0],aR:[20,16,0,40,0],mo:1})},{t:.2,P:P({p:14,s:[4],aL:[40,20,0,80,0],aR:[40,20,0,80,0],lL:[50,10,0,70,0,1],lR:[40,10,0,56,0,1],fz:.09,mo:1})},
 {t:.38,e:'out',P:P({p:0,s:[-4],aL:[70,50,0,40,0],aR:[70,50,0,40,0],lL:[16,8,0,26,10,0],lR:[10,8,0,22,10,0],gnd:0,air:.22,fz:.15,mo:1})},
 {t:.5,fx:'BUMP!',P:P({p:-4,s:[-8],c:[-4],h:[-12],aL:[40,80,0,30,0],aR:[40,80,0,30,0],lL:[8,8,0,14,14,0],lR:[8,8,0,14,14,0],gnd:0,air:.26,fz:.16,mo:1})},
 {t:.74,P:P({p:16,aL:[60,60,0,40,0],aR:[60,60,0,40,0],lL:[46,10,0,66,0,1],lR:[46,10,0,66,0,1],fz:.15,mo:1})},{t:1.1,P:P({p:4,aL:[20,16,0,40,0],aR:[20,16,0,40,0],fz:.15,mo:1})}]);
M('cel_hug','Jump & hug','Celebrate','Both run in, arms go round the other player\'s shoulders, little hop in the hug.',[
 {t:0,P:P({p:4,aL:[20,16,0,40,0],aR:[20,16,0,40,0],mo:1})},{t:.25,P:P({p:12,s:[4],aL:[60,60,0,40,0],aR:[60,60,0,40,0],lL:[40,10,0,50,0,1],lR:[30,10,0,40,0,1],fz:.09,mo:1})},
 {t:.45,P:P({p:10,s:[6],h:[0,32,8],aL:{ik:[.2,.12,.26],pole:[1,-.4,.4]},aR:{ik:[.2,.12,.26],pole:[1,-.4,.4]},lL:[30,10,0,40,0,1],lR:[30,10,0,40,0,1],fz:.15,mo:1})},
 {t:.7,e:'out',P:P({p:4,s:[2],h:[0,32,8],aL:{ik:[.2,.12,.26],pole:[1,-.4,.4]},aR:{ik:[.2,.12,.26],pole:[1,-.4,.4]},lL:[10,8,0,20,10,0],lR:[10,8,0,20,10,0],gnd:0,air:.12,fz:.15,mo:1})},
 {t:.9,P:P({p:10,s:[6],h:[0,32,8],aL:{ik:[.2,.12,.26],pole:[1,-.4,.4]},aR:{ik:[.2,.12,.26],pole:[1,-.4,.4]},lL:[30,10,0,40,0,1],lR:[30,10,0,40,0,1],fz:.15,mo:1})},
 {t:1.25,P:P({p:12,s:[8],h:[0,32,-6],aL:{ik:[.2,.12,.26],pole:[1,-.4,.4]},aR:{ik:[.2,.12,.26],pole:[1,-.4,.4]},lL:[30,10,0,40,0,1],lR:[30,10,0,40,0,1],fz:.15,mo:1})},{t:1.6,P:P({p:10,s:[6],h:[0,32,8],aL:{ik:[.2,.12,.26],pole:[1,-.4,.4]},aR:{ik:[.2,.12,.26],pole:[1,-.4,.4]},lL:[30,10,0,40,0,1],lR:[30,10,0,40,0,1],fz:.15,mo:1})},{t:2.0,P:P({p:6,s:[3],aL:[30,30,0,40,0],aR:[30,30,0,40,0],lL:[16,8,0,24,0,1],lR:[16,8,0,24,0,1],mo:1})},{t:2.3,P:P({p:4,aL:[20,16,0,40,0],aR:[20,16,0,40,0],mo:1})}]);
var STKB=P({p:30,s:[12],n:[8],h:[18],aL:[72,50,0,40,0],aR:[72,50,0,40,0],lL:[32,14,0,38,0,1],lR:[32,14,0,38,0,1]});var STK=function(o){return P(o,STKB)};
M('cel_stack','Hands in the middle','Celebrate','Circle up, every hand stacks in the middle, three pumps, then everyone throws them up.',[
 {t:0,P:STK({aL:{ik:[.02,-.04,.34],pole:[1,-1,0]},aR:{ik:[.1,-.04,.34],pole:[1,-1,0]},mo:.7})},{t:.5,P:STK({p:34,s:[14],aL:{ik:[.02,-.1,.34],pole:[1,-1,0]},aR:{ik:[.1,-.1,.34],pole:[1,-1,0]},mo:1,lift:0})},
 {t:.8,P:STK({p:28,aL:{ik:[.02,.0,.34],pole:[1,-1,0]},aR:{ik:[.1,.0,.34],pole:[1,-1,0]},mo:1,lift:.03})},{t:1.1,P:STK({p:34,s:[14],aL:{ik:[.02,-.1,.34],pole:[1,-1,0]},aR:{ik:[.1,-.1,.34],pole:[1,-1,0]},mo:1})},
 {t:1.4,P:STK({p:28,aL:{ik:[.02,.0,.34],pole:[1,-1,0]},aR:{ik:[.1,.0,.34],pole:[1,-1,0]},mo:1,lift:.03})},{t:1.7,P:STK({p:34,s:[14],aL:{ik:[.02,-.1,.34],pole:[1,-1,0]},aR:{ik:[.1,-.1,.34],pole:[1,-1,0]},mo:1})},
 {t:1.95,e:'out',P:P({p:2,s:[-4],h:[-20],aL:[160,30,0,20,0],aR:[160,30,0,20,0],lL:[8,10,0,16,14,0],lR:[8,10,0,16,14,0],gnd:0,air:.3,mo:1})},
 {t:2.4,P:P({p:12,s:[4],h:[-8],aL:[70,40,0,60,0],aR:[70,40,0,60,0],lL:[44,12,0,60,0,1],lR:[44,12,0,60,0,1],mo:1})},{t:3.0,P:P({p:4,aL:[20,16,0,40,0],aR:[20,16,0,40,0],mo:1})}]);
M('cel_wide','Arms wide run','Celebrate','Sprints out with arms spread wide and a shout, sliding to a stop.',[
 {t:0,P:P({p:12,s:[4],aL:[10,70,0,10,0],aR:[10,70,0,10,0],lL:[42,6,0,18,-12,0],lR:[-28,6,0,40,32,0],mo:1,fz:0})},
 {t:.14,P:P({p:12,s:[4],aL:[10,72,0,10,0],aR:[10,72,0,10,0],lL:[5,6,0,25,0,1],lR:[35,6,0,105,25,0],lift:.05,mo:1,fz:.5})},
 {t:.28,P:P({p:12,s:[4],aL:[10,70,0,10,0],aR:[10,70,0,10,0],lR:[42,6,0,18,-12,0],lL:[-28,6,0,40,32,0],mo:1,fz:1.0})},
 {t:.42,P:P({p:12,s:[4],aL:[10,72,0,10,0],aR:[10,72,0,10,0],lR:[5,6,0,25,0,1],lL:[35,6,0,105,25,0],lift:.05,mo:1,fz:1.5})},
 {t:.7,P:P({p:-8,s:[-6],h:[-28],aL:[20,80,0,6,0],aR:[20,80,0,6,0],lL:[16,18,0,24,0,1],lR:[8,12,0,14,0,1],mo:1,fz:2.1})},
 {t:1.2,P:P({p:-10,s:[-8],h:[-30],aL:[24,82,0,6,0],aR:[24,82,0,6,0],lL:[10,16,0,16,0,1],lR:[6,12,0,10,0,1],mo:1,fz:2.2})}]);


M('cel_fist','Fist pump roar','Celebrate','Hunch and clench both fists at the hips with a growl, then explode upright and drive one fist to the sky.',[
 {t:0,P:P({p:4,aL:[20,16,0,40,0],aR:[20,16,0,40,0],mo:1})},
 {t:.22,P:P({p:22,s:[8],n:[6],h:[14],aL:[-4,12,0,96,0],aR:[-4,12,0,96,0],lL:[34,12,0,52,0,1],lR:[30,12,0,46,0,1],fz:.1,mo:1})},
 {t:.42,P:P({p:36,s:[14],n:[10],h:[22,10,0],aL:[-14,14,0,112,0],aR:[-14,14,0,112,0],lL:[42,14,0,66,0,1],lR:[38,14,0,60,0,1],lift:-.02,fz:.15,mo:1})},
 {t:.62,P:P({p:38,s:[15],n:[10],h:[24,6,0],aL:[-18,16,0,118,0],aR:[-18,16,0,118,0],lL:[44,14,0,70,0,1],lR:[40,14,0,64,0,1],lift:-.02,fz:.15,mo:1})},
 {t:.78,e:'out',P:P({p:-1,s:[-2],n:[-6],h:[-30],aL:[14,20,0,52,0],aR:[176,6,0,4,0],lL:[8,10,0,10,0,1],lR:[6,10,0,8,0,1],lift:.06,fz:.1,mo:1})},
 {t:.95,P:P({p:-2,s:[-3],n:[-8],h:[-34,-6,0],aL:[16,22,0,50,0],aR:[178,6,0,2,0],lL:[4,10,0,6,0,1],lR:[2,10,0,4,0,1],lift:.03,fz:.1,mo:1})},
 {t:1.3,P:P({p:-1,s:[-2],n:[-6],h:[-30,-4,0],aL:[16,22,0,52,0],aR:[176,6,0,4,0],lL:[6,10,0,8,0,1],lR:[4,10,0,6,0,1],lift:.02,fz:.1,mo:1})},
 {t:1.7,P:P({p:-2,s:[-3],n:[-8],h:[-34,-6,0],aL:[16,22,0,50,0],aR:[178,6,0,2,0],lL:[4,10,0,6,0,1],lR:[2,10,0,4,0,1],lift:.03,fz:.1,mo:1})},
 {t:2.2,P:P({p:6,s:[2],h:[-8],aL:[24,18,0,44,0],aR:[70,14,0,46,0],lL:[14,10,0,20,0,1],lR:[12,10,0,18,0,1],mo:1})},
 {t:2.7,P:P({p:4,aL:[20,16,0,40,0],aR:[20,16,0,40,0],mo:1})}]);
/* ---- block variants: side-step approach > plant and load > leap > hands over at the peak > fall > soft landing. contact time per clip is in BLKC ---- */
var BLKC={blk_pen:1.12,blk_reach:1.12,blk_dbl:1.1,blk_late:.98};
/* adjusting along the net: the body tilts toward the move first (feet stay put), then the slide happens; no side-stepping */
var TL=function(y,fz,o){return P(o,P({p:14,py:y,s:[3,y*.25,0],c:[0,y*.15,0],h:[0,-y*.45,0],aL:[22,30,0,96,-10],aR:[22,30,0,96,-10],lL:[42,16,-6,64,0,1],lR:[36,8,-6,54,0,1],fz:fz}))};
/* one giant step: lead leg lifts and reaches out in a long lunging stride, the trail leg pushes and then draws in; no cycle of small steps */
var STP=function(y1,y2,t0,t1){var w=t1-t0,K=[[0,y1*.2,14,[64,8,0,98,12,0],[30,12,-6,50,0,1]],[.4,(y1+y2)/2,28,[72,18,0,32,-22,0],[-26,20,-4,10,52,0]],[.75,y2,22,[52,14,-4,60,0,1],[10,16,-6,40,24,0]],[1,y2,16,[40,14,-6,60,0,1],[34,12,-6,56,0,1]]];return K.map(function(k){return {t:+(t0+w*k[0]).toFixed(3),P:TL(k[1],0,{p:k[2],lL:k[3],lR:k[4]})}})};
/* the clips are authored turning toward local +x; a mirrored twin (id+'M') serves a hitter on the other side */
function mirP(p){var o={},k;for(k in p)o[k]=Array.isArray(p[k])?p[k].slice():p[k];var sw=function(a,b){var t=o[a];o[a]=o[b];o[b]=t};sw('aL','aR');sw('lL','lR');
 ['py','pr','yaw','fx'].forEach(function(n){if(typeof o[n]==='number')o[n]=-o[n]});
 ['s','c','h','n'].forEach(function(n){if(Array.isArray(o[n])){if(o[n].length>1)o[n][1]=-o[n][1];if(n!=='n'&&o[n].length>2)o[n][2]=-o[n][2]}});return o}
function BLK(id,name,desc,keys,nt){keys=[].concat.apply([],keys.map(function(k){return Array.isArray(k)?k:[k]}));M(id,name,'Block',desc,keys,{net:nt||.5});
 var mk=keys.map(function(k){var q={},z;for(z in k)q[z]=k[z];q.P=mirP(k.P);return q});M(id+'M',name+' (mirror)','Block',desc,mk,{net:nt||.5,hidden:1})}
var SB2=P({aL:[56,24,0,106,-10],aR:[56,24,0,106,-10]},S_MB);
BLK('blk_pen','Block · penetrate','Two side-steps to close the gap, plant and load deep, explode up, hands driven over the tape and wrists snapped down at the peak, soft landing.',[
 {t:0,P:S_MB},STP(40,60,.1,0.46,5),
 {t:.56,P:P({p:20,s:[8],n:[-6],h:[-10],aL:[30,16,0,118,0],aR:[30,16,0,118,0],lL:[66,14,-6,104,0,1],lR:[66,14,-6,104,0,1],lift:-.05,fz:.1})},
 {t:.72,e:'out',P:P({p:2,s:[-3],n:[-12],h:[-22],aL:[155,8,0,8,0],aR:[155,8,0,8,0],lL:[6,8,0,12,10,0],lR:[6,8,0,12,10,0],gnd:0,air:.42,fz:.14})},
 {t:1.12,fx:'STUFF!',P:P({p:16,s:[10],n:[-8],h:[-14],aL:{ik:[.05,.76,.3],pole:[1,-1,0],wr:-62},aR:{ik:[.05,.76,.3],pole:[1,-1,0],wr:-62},lL:[18,8,0,30,10,0],lR:[18,8,0,30,10,0],gnd:0,air:1.04,fz:.2})},
 {t:1.4,P:P({p:8,s:[4],h:[-10],aL:[172,4,0,6,0],aR:[172,4,0,6,0],lL:[30,10,0,50,6,0],lR:[30,10,0,50,6,0],gnd:0,air:.4})},
 {t:1.58,P:P({p:12,s:[4],aL:[96,78,0,34,0],aR:[96,78,0,34,0],lL:[22,10,0,40,6,0],lR:[22,10,0,40,6,0],gnd:0,air:.12})},{t:1.7,P:P({p:24,s:[8],aL:[44,16,0,64,0],aR:[44,16,0,64,0],lL:[58,14,-6,92,0,1],lR:[58,14,-6,92,0,1]})},{t:2.2,P:SB2}],.5);
BLK('blk_reach','Block · one-arm reach','Long slide to the outside, push off the outside foot, lean over and stretch the near arm across the net at the peak, then land and square back up.',[
 {t:0,P:S_MB},STP(50,70,.1,0.52,5),
 {t:.62,P:P({p:16,s:[4,0,-6],aL:[30,28,0,118,0],aR:[30,28,0,118,0],lL:[60,26,-6,96,0,1],lR:[52,12,-6,86,0,1],lift:-.04})},
 {t:.76,e:'out',P:P({p:4,s:[0,0,-10],n:[-10],h:[-20,-12,0],aL:[110,64,0,16,0],aR:[160,12,0,6,0],lL:[8,12,0,18,12,0],lR:[6,6,0,12,12,0],gnd:0,air:.4,fz:.12})},
 {t:1.12,fx:'STUFF!',P:P({p:8,s:[0,0,-20],n:[-10],h:[-24,-16,0],aL:[100,78,0,20,0],aR:{ik:[.22,.72,.5],pole:[1,-1,0],wr:-56},lL:[10,12,0,22,12,0],lR:[6,6,0,14,12,0],gnd:0,air:.98,fz:.15})},
 {t:1.42,P:P({p:8,s:[2,0,-6],h:[-12,-10,0],aL:[150,40,0,10,0],aR:[172,10,0,6,0],lL:[26,12,0,48,8,0],lR:[22,8,0,42,8,0],gnd:0,air:.36})},
 {t:1.6,P:P({p:12,s:[4],aL:[96,78,0,34,0],aR:[96,78,0,34,0],lL:[22,10,0,40,6,0],lR:[22,10,0,40,6,0],gnd:0,air:.12})},{t:1.72,P:P({p:22,s:[6],aL:[30,18,0,100,0],aR:[30,18,0,100,0],lL:[56,14,-6,88,0,1],lR:[54,12,-6,84,0,1]})},{t:2.3,P:SB2}],.56);
BLK('blk_dbl','Block · double-team lean','Short slide to close the seam, shoulders turned in to the partner, jump with hands wide and angled together, land tight.',[
 {t:0,P:S_MB},STP(40,60,.1,0.46,5),
 {t:.56,P:P({p:18,s:[6],h:[-8,18,0],aL:[30,24,0,118,0],aR:[30,24,0,118,0],lL:[62,14,-6,98,0,1],lR:[62,14,-6,98,0,1],lift:-.04})},
 {t:.72,e:'out',P:P({p:3,s:[-2,10,-6],n:[-12],h:[-22,16,0],aL:[145,38,0,10,0],aR:[145,38,0,10,0],lL:[8,8,0,16,10,0],lR:[8,8,0,16,10,0],gnd:0,air:.4,fz:.12})},
 {t:1.1,P:P({p:10,s:[4,12,-8],n:[-12],h:[-26,18,0],aL:{ik:[.03,.72,.42],pole:[1,-1,0],wr:-34},aR:{ik:[.015,.74,.42],pole:[1,-1,0],wr:-34},lL:[14,8,0,28,10,0],lR:[14,8,0,28,10,0],gnd:0,air:1.0,fz:.18})},
 {t:1.4,P:P({p:8,s:[4],h:[-10,12,0],aL:[170,6,0,8,0],aR:[170,6,0,8,0],lL:[30,10,0,50,6,0],lR:[30,10,0,50,6,0],gnd:0,air:.4})},
 {t:1.56,P:P({p:12,s:[4],h:[-8,12,0],aL:[96,78,0,34,0],aR:[96,78,0,34,0],lL:[22,10,0,40,6,0],lR:[22,10,0,40,6,0],gnd:0,air:.12})},{t:1.68,P:P({p:22,s:[6],h:[-6,12,0],aL:[44,18,0,64,0],aR:[44,18,0,64,0],lL:[56,14,-6,88,0,1],lR:[56,14,-6,88,0,1]})},{t:2.2,P:SB2}],.5);
BLK('blk_late','Block · late / scrambled','Reacts a beat late: short slide, shallow load, a lower jump with bent elbows and hands barely over the tape, head turned back to find the ball.',[
 {t:0,P:S_MB},STP(35,55,.1,0.38,4),
 {t:.48,P:P({p:16,s:[4],aL:[28,26,0,104,0],aR:[28,26,0,104,0],lL:[46,12,-6,70,0,1],lR:[46,12,-6,70,0,1],lift:-.02})},
 {t:.62,e:'out',P:P({p:12,s:[2,0,4],n:[-6],h:[-14,-22,0],aL:[118,34,0,34,0],aR:[96,28,0,52,0],lL:[26,8,0,50,10,0],lR:[22,8,0,44,10,0],gnd:0,air:.22,fz:.1})},
 {t:.98,P:P({p:16,s:[4,0,6],n:[-6],h:[-10,-30,0],aL:[150,10,0,24,0],aR:[132,8,0,34,0],lL:[30,8,0,56,10,0],lR:[26,8,0,50,10,0],gnd:0,air:.7,fz:.1})},
 {t:1.2,P:P({p:12,s:[4],h:[-8,-26,0],aL:[160,8,0,14,0],aR:[150,8,0,20,0],lL:[34,10,0,56,8,0],lR:[32,10,0,52,8,0],gnd:0,air:.2})},
 {t:1.36,P:P({p:16,s:[4],h:[-6,-24,0],aL:[96,78,0,34,0],aR:[96,78,0,34,0],lL:[40,12,0,60,4,0],lR:[40,12,0,60,4,0],gnd:0,air:.1})},{t:1.48,P:P({p:22,s:[6],h:[-4,-24,0],aL:[30,18,0,100,0],aR:[30,18,0,100,0],lL:[52,12,-6,80,0,1],lR:[52,12,-6,80,0,1]})},{t:1.95,P:SB2}],.36);
/* ---- old-clip repairs: arm wind-ups that crossed ~220 degrees in two frames get a believable duration ---- */
function stretchAfter(id,t0,d){var c=CLIPS.filter(function(x){return x.id===id})[0];if(!c||c.stretched)return;c.stretched=1;c.keys.forEach(function(k){if(k.t>t0)k.t+=d});if(c.ball)c.ball.forEach(function(b){if(b.t>t0)b.t+=d})}
stretchAfter('jumpserve',1.92,.1);
/* ---- hang time: no jump falls faster than a real one (fall time = 1.18 x sqrt(2h/g)); everything after the landing shifts with it ---- */
function hangTime(c){if(c.hung||!c.keys)return;c.hung=1;var keys=c.keys,ai=-1,hi=-1,li=-1,h=0;
 keys.forEach(function(k,i){var a=k.P.air||0;if(k.P.gnd===0&&a>.05){if(ai<0)ai=i;if(a>h+1e-6){h=a;hi=i}li=i}});
 if(ai<0||h<.2||li+1>=keys.length)return;
 var tA=keys[hi].t,ln=li+1,tL=keys[ln].t,need=Math.max(.3,Math.sqrt(2*h/9.8)*1.3),have=tL-tA;if(have>=need)return;
 var S=need/Math.max(.05,have),dl=need-have;
 for(var i=hi+1;i<keys.length;i++){var k=keys[i];k.t=i<ln?tA+(k.t-tA)*S:k.t+dl}}
CLIPS.forEach(hangTime);
})();

/* ===== src/main.js ===== */
/* ======================================================================
   SIZE + LOOP
   ====================================================================== */
var GLH=DECK;
function size(){var r=app.getBoundingClientRect(),w=r.width,h=r.height,dp=devicePixelRatio||1,d=SET.res==='native'?dp:Math.max(.6,Math.min(dp,1.25)*(+SET.res||1));
 R.setPixelRatio(d);glc.style.height=(GLH*100)+'%';R.setSize(w,h*GLH,false);cam.aspect=w/(h*GLH);cam.updateProjectionMatrix();
 var hd=Math.min(2,dp);hud.width=Math.round(w*hd);hud.height=Math.round(h*hd);DOTS=null}
addEventListener('resize',size);
var lastR=performance.now(),acc=0,lastDraw=0;
function render(rdt){
 if(UI.screen==='team'){renderTeamPreview(rdt);drawHUD(null);ambUpdate();return}
 var demo=M.mode!=='play',near=SET.detail;
 if(M.mode==='drill'&&DR)drillRender(rdt);else PL.forEach(function(p){setVisible(p.C,true);stepPlayer(p,rdt,near===2||(near===1&&p.team===0))});
 /* ball */
 var showBall=B.live||B.held||B.dead;ballM.visible=ballSh.visible=showBall;if(showBall){ballM.position.set(B.p.x,B.p.y,B.p.z);ballM.userData.m.rotation.set(B.spin,B.spin*.6,0);ballSh.position.set(B.p.x,.006,B.p.z);ballSh.scale.setScalar(1-Math.min(.7,B.p.y*.15))}
 var fast=Math.hypot(B.v.x,B.v.y,B.v.z)>13&&B.live&&!B.held&&SET.fx;TRAILP.unshift({x:B.p.x,y:B.p.y,z:B.p.z});TRAILP.length=Math.min(TRAILP.length,trail.length*2);
 trail.forEach(function(m,i){var q=TRAILP[i*2+1];if(q)m.position.set(q.x,q.y,q.z);m.material.opacity=fast&&q?.32*(1-i/trail.length):0;m.scale.setScalar(1-i*.1)});
 if(venue.visible&&SET.detail)waveFlags(performance.now());
 if(M.mode!=='drill')placeCamera(rdt,demo);
 roofParts.forEach(function(r){r.visible=cam.position.y<10.5});
 HOOPS.forEach(function(h){var near2=Math.sign(cam.position.z)===h.sd&&Math.abs(cam.position.z)>12.5,tg=near2?.18:1;h.op=h.op==null?tg:h.op+(tg-h.op)*Math.min(1,rdt*6);h.g.traverse(function(m){if(!m.isMesh)return;if(m.material===OL){m.visible=h.op>.6&&!!SET.outl;return}m.material.opacity=h.op;m.material.depthWrite=h.op>.95})});
 var CT=M.mode==='drill'?null:ctrlFrame();R.render(scene,cam);drawHUD(CT);autoQ.tick();ambUpdate()}
var ERRN=0;function errToast(err){ERRN++;try{var e=document.getElementById('errBox');if(!e){e=document.createElement('div');e.id='errBox';e.style.cssText='position:fixed;left:6px;right:6px;bottom:6px;z-index:99;background:#111;color:#ffe14a;font:11px/1.3 monospace;padding:6px 8px;border:2px solid #d62828;white-space:pre-wrap;max-height:28%;overflow:auto;pointer-events:none';document.body.appendChild(e)}e.textContent='GAME ERROR #'+ERRN+' (send me a screenshot)\n'+String(err&&err.stack||err).split('\n').slice(0,5).join('\n')}catch(x){}}
function loop(t){try{loop0(t)}catch(err){errToast(err);requestAnimationFrame(loop)}}
function loop0(t){var rdt=Math.min(.05,(t-lastR)/1000);
 var minDt=SET.fps<=30?1/31:0;if(t-lastDraw<minDt*1000-1){requestAnimationFrame(loop);return}lastDraw=t;lastR=t;
 if(!window.PAUSE){var csc=coachScale();if((!M.paused||COACH.on)&&UI.screen!=='team'){if(csc>.001||!COACH.frz){acc+=rdt*csc}var n=0;while(acc>=STEP&&n++<12){update(STEP);acc-=STEP}if(n>=12)acc=0}render((rdt||.016)*csc)}
 requestAnimationFrame(loop)}
function init(){setupTeams();buildCtrl();if(SET.gfx!=='auto'&&SET.gfx!=='custom')applyPreset(SET.gfx);applyGfx();size();resetMatch('demo');requestAnimationFrame(loop);
 window.G={look:function(h,p,v,yw,ps){CAREER.look.hair=h;if(p){LG.pat=p;if(p==="x")LG.pat="plain"}TM.homeSig="";homeHero();if(v){TM.view=v;TM.tgt=null;TM.lv=null}if(yw!=null)TM.yaw=yw;if(ps)TM.pose=ps},sw:function(){swipeCommit({id:1,path:[{x:0,z:3},{x:1.5,z:5},{x:2,z:7}],end:{x:2,z:7},len:4.5})},match:function(){startMatch('quick');M.serving=1;startServe()},fin:function(){coachFinish()},set:function(k,v){SET[k]=v},ctl:function(){return SET.ctl},tap:function(){press()},pd:function(){var p=nextHumanPend();return p?[p.type,(M.now-p.S)/(p.C-p.S)]:null},coach:function(){coachStart()},C:function(){return COACH},cut:function(i){showCutIn(PL[i||0])},say:function(t){say(t)},rep:function(){TR.a=[];for(var i=0;i<40;i++)TR.a.push([Math.sin(i/6)*3,Math.max(0,3-i*.07),-8+i*.4,i<20?0:1]);replayShow(0,'KILL')},pop:function(i){var p=PL[i||0];M.pst[p.b.id||p.b.name]={pts:3,kills:2,aces:1,blocks:0};M.scorer=p;M.pointT=M.now;M.nextT=M.now+6;B.live=false;B.dead=true;M.pend=[];M.state='point';showScorePop(p,'KILL!')},dr:function(){return DR},drillBtn:function(v){IN.keyBtn=!!v;drillBtn(v)},TM:TM,M:M,B:B,PL:PL,SET:SET,TEAM:TEAM,ROT:ROT,step:function(dt,n){for(var i=0;i<(n||1);i++)update(dt||STEP)},render:function(dt){render(dt||1/60)},press:press,start:startMatch,stick:function(x,y){IN.ov=x===null?null:{x:x,y:y}},activePend:activePend,show:show,CAM:CAM,cs:CS,serveScene:function(T){M.pend=[];M.blockEval=null;PL.forEach(function(p){p.act=null;p.post=null});M.serving=T;startServe()},hide:hideScreens,R:R,scene:scene,TM:TM,BODIES:BODIES}}
var fontReady=document.fonts&&document.fonts.load?Promise.race([document.fonts.load('40px Bangers'),new Promise(function(r){setTimeout(r,1500)})]):Promise.resolve();
fontReady.then(init,init);

})();
