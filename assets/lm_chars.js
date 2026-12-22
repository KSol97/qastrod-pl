/* Liga Mikołaja: rzeźbione postacie (siatka + tekstury z wypalonymi detalami), ładowane tylko dla drużyn z meczu | qastrod.pl */
(function(){
'use strict';
var me=document.currentScript||document.querySelector('script[src*="lm_chars.js"]');var BASE=(me?me.src.replace(/lm_chars\.js.*$/,''):'assets/')+'lm/',VER='?v=lm7';
var RAW={},GEO={},MATS={},MAPS={},CROWD=null;
function img(u,cb){var i=new Image();i.onload=function(){cb(i)};i.onerror=function(){cb(null)};i.src=BASE+u+VER}
function one(code,cb){if(RAW[code]){cb();return}var r={},n=5;function ok(){if(--n===0){if(r.bin&&r.a)RAW[code]=r;cb()}}
 ['a','n','m','r'].forEach(function(k){img(code+'_'+k+'.webp',function(i){r[k]=i;ok()})});
 fetch(BASE+code+'.bin'+VER).then(function(x){if(!x.ok)throw 0;return x.arrayBuffer()}).then(function(b){r.bin=b;ok()}).catch(ok)}
function load(codes,cb){var L=codes.filter(function(c){return !!EYE[c]}).concat(['TREE']).filter(function(c,i,a){return a.indexOf(c)===i}),n=L.length+1,t0=Date.now();function d(){if(--n===0)cb()}L.forEach(function(c){one(c,d)});if(CROWD)d();else img('crowd.webp',function(i){CROWD=i;d()})}
/* ---------- odmiany zawodników: te same postacie, ale każda odrobinę inna ----------
 w: tęgość, h: wielkość głowy, hx/hy: kształt głowy, top: [od wysokości, skala] (poroże, czapka, czub), ear: [od szerokości, skala], t: przebarwienia, x: dodatki */
var LOOK={
 REN:[{},{top:.74,w:1.05,t:[.0,.95,.66,1],x:'szalik'},{top:1.16,h:.96,w:.95,t:[.012,.80,1.30,1]},{ear:1.18,h:1.05,top:.88,t:[-.018,1.05,.84,1]},{top:1.06,w:1.08,hy:.96,t:[.006,.62,1.02,1],x:'okulary'}],
 ELF:[{},{top:.76,ear:1.2,t:[.24,.95,1.15,1],t2:[.02,.75,1.9,1]},{top:1.16,w:.94,h:.97,t2:[-.01,.9,.32,1],x:'okulary'},{ear:.82,w:1.07,hx:1.05,t:[.09,1,.85,1],t2:[-.045,1,.8,1]},{top:.9,h:1.04,t:[-.08,1,1.15,1],t2:[.03,.35,1.5,1],x:'szalik'}],
 PIN:[{},{w:1.07,top:.82,t:[.6,.95,.9,1]},{w:.93,h:.97,top:1.22,t:[.36,.95,.62,1],x:'okulary'},{hx:1.05,t:[.1,1,1.25,1],t2:[0,.5,.7,1]},{w:1.04,h:1.05,t:[-.18,.8,.8,1],x:'szalik'}],
 BAL:[{},{top:.72,w:1.06,t:[.36,.95,.62,1]},{top:1.2,w:.94,h:.96,t:[.6,.9,.9,1]},{hx:1.06,h:1.03,top:.88,t:[.11,1,1.3,1],x:'okulary'},{top:1.08,w:1.03,t:[-.18,.8,.8,1]}],
 PIE:[{},{t:[-.004,1.03,.62,1],w:1.05,top:.8},{t:[.012,.9,1.28,1],h:.95,w:.95,x:'szalik'},{hx:1.05,top:1.25,t:[-.012,1,.85,1],x:'nauszniki'},{hy:1.04,w:1.02,t:[.006,.94,1.12,1],x:'okulary'}],
 NIE:[{},{w:1.07,h:1.03,t:[.1,.95,.85,1],m:[1,.955,.88]},{w:.94,h:.96,t:[.36,.9,.95,1],m:[.90,.955,1]},{ear:1,hx:1.05,t:[-.44,.95,1.05,1],m:[.97,.96,.94]},{w:1.03,hy:1.03,t:[.24,.8,.8,1],x:'okulary'}],
 SOW:[{},{top:.7,w:1.06,m:[1,.95,.87],t:[.42,.9,.9,1]},{top:1.25,w:.94,h:.97,m:[.92,.95,1],x:'okulary'},{hx:1.05,top:.9,t:[.4,1.2,.6,1],x:'szalik'},{h:1.05,top:1.1,m:[.94,.93,.97],t:[0,.4,.6,1]}],
 ZRZ:[{},{top:.72,w:1.07,t:[.05,.95,1.25,1],t2:[-.05,1,.9,1]},{top:1.25,w:.93,h:.97,t:[.27,.9,.7,1],t2:[.05,.95,1.05,1]},{ear:1.2,hx:1.05,t:[-.09,1,.85,1],t2:[-.02,1.05,.72,1]},{ear:.85,h:1.05,top:1.05,t:[.0,.5,.35,1],t2:[.02,.8,1.25,1],x:'szalik'}]};
/* progi: skąd zaczyna się "góra" i "uszy" oraz które odcienie wolno zmienić [środek barwy, szerokość, min. nasycenie] */
var ZON={REN:{y:1.50,x:.20,a:[.065,.05,.35]},ELF:{y:1.53,x:.25,a:[.385,.09,.45],b:[.055,.045,.86]},PIN:{y:1.52,x:9,a:[.99,.05,.80],b:[.62,.1,.3]},BAL:{y:1.51,x:9,a:[.99,.024,.80]},PIE:{y:1.53,x:9,a:[.075,.05,.5]},NIE:{y:9,x:9,a:[.52,.06,.75]},SOW:{y:1.52,x:9,a:[.645,.08,.32]},ZRZ:{y:1.50,x:.24,a:[.065,.06,.80],b:[.72,.10,.25]}};
/* oczy: x, y, z, promień oprawek; szyja */
var EYE={REN:[.105,1.345,.236,.098],ELF:[.098,1.315,.236,.09],PIN:[.092,1.32,.236,.086],BAL:[.098,1.335,.252,.088],PIE:[.094,1.33,.186,.086],NIE:[.105,1.345,.236,.088],SOW:[.1,1.31,.246,.112],ZRZ:[.1,1.33,.24,.09]};
function nLook(code){return (LOOK[code]||[0]).length}
function sst(a,b,x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
function geoV(code,v){var L=(LOOK[code]||[])[v];if(!v||!L)return geo(code);var k=code+'#'+v;if(GEO[k])return GEO[k];var T3=window.THREE,b=geo(code),g=new T3.BufferGeometry();['normal','uv','skinIndex','skinWeight'].forEach(function(n){g.setAttribute(n,b.attributes[n])});g.setIndex(b.index);
 var p=b.attributes.position.array,q=new Float32Array(p),Z=ZON[code],w=(L.w||1)-1,h=L.h||1,hx=h*(L.hx||1),hy=h*(L.hy||1);
 for(var i=0;i<q.length;i+=3){var x=q[i],y=q[i+1],z=q[i+2],s=x<0?-1:1,ax=x*s;
  var bw=w*sst(.28,.5,y)*(1-sst(.94,1.03,y));ax+=Math.min(ax,.2)*bw;z*=1+bw*(ax<.24?1:0);
  if(L.top&&y>Z.y){var k1=sst(Z.y,Z.y+.06,y);y=Z.y+(y-Z.y)*(1+(L.top-1)*k1);if(code==='REN'||code==='ZRZ')ax*=1+(L.top-1)*.7*k1}
  if(L.ear&&ax>Z.x&&y>1.1&&y<1.52){ax=Z.x+(ax-Z.x)*L.ear;}
  var hk=sst(1.0,1.12,y);ax*=1+(hx-1)*hk;z*=1+(h-1)*hk;y=1.05+(y-1.05)*(1+(hy-1)*hk);
  q[i]=ax*s;q[i+1]=y;q[i+2]=z}
 g.setAttribute('position',new T3.BufferAttribute(q,3));g.computeBoundingSphere();return GEO[k]=g}
var KNIT={};function knit(a,b){var k=a+b;if(KNIT[k])return KNIT[k];var T3=window.THREE,c=document.createElement('canvas');c.width=256;c.height=64;var x=c.getContext('2d');for(var i=0;i<16;i++){x.fillStyle=i%2?b:a;x.fillRect(i*16,0,16,64)}for(i=0;i<64;i+=4)for(var j=0;j<256;j+=4){x.fillStyle=((i+j)/4)%2?'rgba(0,0,0,.16)':'rgba(255,255,255,.10)';x.fillRect(j,i,3,4)}var t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.encoding=T3.sRGBEncoding;t.anisotropy=4;return KNIT[k]=t}
var XM={};function xmat(k,o){if(XM[k])return XM[k];if(o.color!=null&&!o.color.isColor)o.color=new window.THREE.Color(o.color).convertSRGBToLinear();return XM[k]=toon(new window.THREE.MeshStandardMaterial(o),k.indexOf('ok')===0||k.charAt(0)==='k'?.05:.4)}
/* dodatki doczepiane do kości: okulary, szalik, nauszniki, opaska kapitana */
function extras(code,v,bones,kit,cap){var T3=window.THREE,L=(LOOK[code]||[])[v]||{},x=L.x,m,g;var h=L.h||1,hx=h*(L.hx||1),hy=h*(L.hy||1);function put(b,m,X,Y,Z,by){m.position.set(X,Y-by,Z);m.castShadow=true;bones[b].add(m);return m}
 if(x==='okulary'){var e=EYE[code],mt=xmat('ok'+(v%2),{color:v%2?0x1c1c22:0x9a1420,roughness:.25,metalness:.1});[-1,1].forEach(function(s){put('head',new T3.Mesh(new T3.TorusGeometry(e[3],.0115,8,30),mt),s*(e[0]+.004)*hx,1.05+(e[1]-1.05)*hy,e[2]*h,1.07).rotation.y=s*.22;
   m=put('head',new T3.Mesh(new T3.CylinderGeometry(.008,.008,.2,6),mt),s*(e[0]+e[3]+.03)*hx,1.05+(e[1]+.012-1.05)*hy,(e[2]-.115)*h,1.07);m.rotation.set(Math.PI/2,0,s*-.28)});m=put('head',new T3.Mesh(new T3.CylinderGeometry(.009,.009,.05,6),mt),0,1.05+(e[1]+.015-1.05)*hy,(e[2]+.018)*h,1.07);m.rotation.z=Math.PI/2}
 if(x==='szalik'){var a=kit?kit.t:'#d3202e',b=kit?kit.s:'#ffffff';mt=xmat('sz'+a+b,{map:knit(a,b),roughness:.95});g=new T3.TorusGeometry(.158,.056,10,34);m=put('neck',new T3.Mesh(g,mt),0,1.0,.012,1.0);m.rotation.x=Math.PI/2-.1;m.scale.set(1,1,.92);var g2=new T3.BoxGeometry(.1,.24,.035,1,1,1),u2=g2.attributes.uv;for(var ui=0;ui<u2.count;ui++){var uu=u2.getX(ui);u2.setXY(ui,u2.getY(ui)*.5,uu)}m=put('chest',new T3.Mesh(g2,xmat('sz2'+a+b,{map:knit(a,b),roughness:.95})),.085,.86,.182*(L.w||1),.86);m.rotation.set(-.08,.12,.12)}
 if(x==='nauszniki'){mt=xmat('na'+v,{color:0x1f9a47,roughness:.95});var mb=xmat('nb',{color:0xf4f4f4,roughness:.4});[-1,1].forEach(function(s){m=put('head',new T3.Mesh(new T3.SphereGeometry(.082,16,12),mt),s*.285*hx,1.29,0,1.07);m.scale.x=.62});m=put('head',new T3.Mesh(new T3.TorusGeometry(.29*hx,.016,8,30,Math.PI),mb),0,1.29,0,1.07)}
 if(cap){m=new T3.Mesh(new T3.CylinderGeometry(.106,.101,.05,24,1,true),xmat('kap',{color:0xffd02e,roughness:.7,side:T3.DoubleSide}));m.position.set(.044,-.094,.004);m.rotation.z=.68;m.castShadow=true;bones.uarmL.add(m)}}
/* kostium: prawdziwa czapka, poroże albo czupryna drużyny plus doczepiany nos, dziób, kły lub uszy na gumce */
var CUT={REN:function(x,y){return y>1.5},ELF:function(x,y){return y>1.425&&ax(x)<.45},PIN:function(x,y){return y>1.425},BAL:function(x,y){return y>1.45},PIE:function(x,y){return y>1.49},NIE:function(x,y){return y>1.415&&ax(x)>.11},SOW:function(x,y){return y>1.455&&ax(x)>.10},ZRZ:function(x,y){return y>1.44}};
function ax(x){return x<0?-x:x}
var TOPY={REN:1.52,ELF:1.545,PIN:1.6,BAL:1.52,PIE:1.55,NIE:1.53,SOW:1.52,ZRZ:1.5},CUTY={REN:1.51,ELF:1.43,PIN:1.43,BAL:1.45,PIE:1.49,NIE:1.42,SOW:1.46,ZRZ:1.45};
function part(code){var k=code+'~';if(GEO[k])return GEO[k];var T3=window.THREE,g=geo(code),p=g.attributes.position.array,ix=g.index.array,o=[],F=CUT[code];for(var i=0;i<ix.length;i+=3){var a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;if(F(p[a],p[a+1])&&F(p[b],p[b+1])&&F(p[c],p[c+1]))o.push(ix[i],ix[i+1],ix[i+2])}
 var n=new T3.BufferGeometry();['position','normal','uv'].forEach(function(q){n.setAttribute(q,g.attributes[q])});n.setIndex(o);n.computeBoundingSphere();return GEO[k]=n}
function faceZ(code,y,w){var p=geo(code).attributes.position.array,z=.1;for(var i=0;i<p.length;i+=3)if(ax(p[i])<w&&ax(p[i+1]-y)<.05&&p[i+2]>z)z=p[i+2];return z}
function costume(race,team,B,mob){var T3=window.THREE;if(!RAW[team]||!RAW[race])return;var by=1.07;
 function put(m,x,y,z){m.position.set(x,y-by,z);m.castShadow=true;B.head.add(m);return m}
 /* góra: czapka, poroże, czub, uszka */
 var top=new T3.Mesh(part(team),material(team,'',null,mob,0));top.castShadow=true;var own=TOPY[race],s=team==='BAL'||team==='PIN'?1.18:team==='ELF'?1.20:1.16,low=race==='PIE'||race==='SOW'||race==='NIE'||race==='REN'||race==='ZRZ'||race==='ELF',dy=race==='BAL'?.24:race==='PIN'?.12:race==='ELF'?.20:race==='ZRZ'?.09:race==='PIE'?.08:.03;
 top.scale.set(s,s,s);top.position.set(0,CUTY[team]+dy-by-CUTY[team]*s,0);B.head.add(top);
 if(team==='REN'||team==='NIE'||team==='SOW'||team==='ZRZ'){var bd=new T3.Mesh(new T3.TorusGeometry(.262,.017,8,32,Math.PI),xmat('kb'+team,{color:team==='ZRZ'?0x1a1a1e:0xc3122b,roughness:.6}));put(bd,0,1.36,-.02)}
 function gum(y){var g=put(new T3.Mesh(new T3.TorusGeometry(.262,.0065,6,40),xmat('gum',{color:0xf5f5f5,roughness:.7})),0,y+.03,-.02);g.rotation.x=Math.PI/2+.12;g.scale.set(1,.98,1)}
 var NY={REN:1.235,ELF:1.235,PIN:1.215,BAL:1.245,PIE:1.25,NIE:1.245,SOW:1.24,ZRZ:1.215}[race],z=faceZ(race,NY,.05),m;
 if(team==='REN'){put(new T3.Mesh(new T3.SphereGeometry(.105,20,16),xmat('kn',{color:0xf0121f,roughness:.12})),0,NY,z+.035);gum(NY)}
 if(team==='BAL'){m=put(new T3.Mesh(new T3.ConeGeometry(.068,.42,14),xmat('km',{color:0xff7a12,roughness:.55})),0,NY,z+.17);m.rotation.x=Math.PI/2;gum(NY)}
 if(team==='PIN'||team==='SOW'){m=put(new T3.Mesh(new T3.ConeGeometry(team==='PIN'?.115:.085,team==='PIN'?.27:.2,team==='PIN'?20:4),xmat('kd',{color:0xffa21f,roughness:.35})),0,NY-.005,z+.08);m.rotation.x=Math.PI/2+(team==='SOW'?.5:0);m.scale.z=.6;gum(NY)}
 if(team==='SOW'){var e=EYE[race];[-1,1].forEach(function(q){put(new T3.Mesh(new T3.TorusGeometry(e[3]*1.12,.024,10,30),xmat('kg',{color:0xffc21f,roughness:.3})),q*(e[0]+.012),e[1],e[2]+.012).rotation.y=q*.2})}
 if(team==='ZRZ'){[-1,1].forEach(function(q){m=put(new T3.Mesh(new T3.ConeGeometry(.036,.19,10),xmat('kk',{color:0xfff3d2,roughness:.3})),q*.085,1.15,faceZ(race,1.13,.12)+.015);m.rotation.set(.12,0,q*-.12);m=put(new T3.Mesh(new T3.SphereGeometry(.15,16,12),xmat('ku',{color:0x8a6bd1,roughness:.6})),q*.325,1.27,-.03);m.scale.set(1,.8,.32);m.rotation.z=q*.25});gum(1.27)}
 if(team==='ELF'){[-1,1].forEach(function(q){m=put(new T3.Mesh(new T3.ConeGeometry(.082,.38,14),xmat('ke',{color:0xf7c39e,roughness:.6})),q*.39,1.33,-.03);m.rotation.z=q*-1.05;m.scale.z=.5});gum(1.27)}
 if(team==='NIE'){m=put(new T3.Mesh(new T3.SphereGeometry(.125,18,14),xmat('kf',{color:0xf6f9ff,roughness:.9})),0,NY-.02,z+.02);m.scale.set(1.1,.8,.75);m=put(new T3.Mesh(new T3.SphereGeometry(.042,14,10),xmat('kh',{color:0x101116,roughness:.15})),0,NY+.035,z+.115);m.scale.y=.75;gum(NY)}
 if(team==='PIE'){[-1,1].forEach(function(q){put(new T3.Mesh(new T3.SphereGeometry(.052,14,10),xmat('kc',{color:0xe0152c,roughness:.12})),q*.165,NY-.02,faceZ(race,NY-.02,.2)*.82)});put(new T3.Mesh(new T3.SphereGeometry(.052,14,10),xmat('kz',{color:0x1f9a47,roughness:.12})),0,NY+.02,z+.01);gum(NY)}}
/* herb i sponsor: naszywka dopasowana do klatki piersiowej */
var BDT={};function badgeTex(team,ink){var k=team+ink;if(BDT[k])return BDT[k];var T3=window.THREE,c=document.createElement('canvas');c.width=c.height=512;var x=c.getContext('2d');function draw(im){x.clearRect(0,0,512,512);x.font='400 98px Anton,Impact,Arial';x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.fillText('QASTROD.PL',256,342);var X_=team==='BAL'?125:387,Y_=team==='ELF'?165:125;x.fillStyle='#ffd36a';x.beginPath();x.arc(X_,Y_,62,0,7);x.fill();x.fillStyle='#17306e';x.beginPath();x.arc(X_,Y_,55,0,7);x.fill();if(im){x.save();x.beginPath();x.arc(X_,Y_,58,0,7);x.clip();x.drawImage(im,X_-56,Y_-59,112,112);x.restore()}}
 draw();var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.anisotropy=8;var i=new Image();i.onload=function(){draw(i);t.needsUpdate=true};i.src=BASE+'face_'+team+'.webp'+VER;return BDT[k]=t}
function badge(code,v,team,ink,sk){var T3=window.THREE,gk=code+'^'+(v||0),g=GEO[gk];if(!g){var o=geoV(code,v||0),p=o.attributes.position,nr=o.attributes.normal,ix=o.index.array,out=[],uv=new Float32Array(p.count*2);for(var i=0;i<p.count;i++){uv[i*2]=p.getX(i)/.33+.5;uv[i*2+1]=(p.getY(i)-.655)/.29}
  function ok(q){return ax(p.getX(q))<.2&&p.getY(q)>.6&&p.getY(q)<.99&&p.getZ(q)>.01&&nr.getZ(q)>.05}for(i=0;i<ix.length;i+=3)if(ok(ix[i])&&ok(ix[i+1])&&ok(ix[i+2]))out.push(ix[i],ix[i+1],ix[i+2]);
  g=new T3.BufferGeometry();['position','normal','skinIndex','skinWeight'].forEach(function(n){g.setAttribute(n,o.attributes[n])});g.setAttribute('uv',new T3.BufferAttribute(uv,2));g.setIndex(out);GEO[gk]=g}
 var mk='bd'+team+ink;if(!XM[mk])XM[mk]=new T3.MeshStandardMaterial({map:badgeTex(team,ink),transparent:true,depthWrite:false,roughness:.75,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});var m=new T3.SkinnedMesh(g,XM[mk]);m.frustumCulled=false;if(sk)m.bind(sk,new T3.Matrix4());return m}
/* kombinezon: ręce i nogi w barwach udawanej postaci, głowa zostaje własna */
var SUIT={REN:'#a5632f',ELF:'#1f9a47',PIN:'#26345c',BAL:'#f6faff',PIE:'#cf8240',NIE:'#dcebfa',SOW:'#e6e2f6',ZRZ:'#8f6be0'};
function suit(race,team,key,kit,mob){var k='suit'+race+team+key+(mob?'m':'');if(MATS[k])return MATS[k];var T3=window.THREE,b=material(race,key,kit,mob,0),m=new T3.MeshStandardMaterial({map:b.map,normalMap:b.normalMap,normalScale:b.normalScale,roughnessMap:b.roughnessMap,roughness:1,metalness:0,envMapIntensity:.55}),col=new T3.Color(SUIT[team]).convertSRGBToLinear();
 m.onBeforeCompile=function(s){s.uniforms.lmK={value:RAW[race].mt};s.uniforms.lmS={value:col};s.vertexShader='varying float vLY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLY=position.y;');s.fragmentShader='uniform sampler2D lmK;uniform vec3 lmS;varying float vLY;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec3 lk=texture2D(lmK,vUv).rgb;float lw=(1.-smoothstep(.1,.5,lk.r+lk.g+lk.b))*smoothstep(.125,.15,vLY)*(1.-smoothstep(.985,1.01,vLY));float ll=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,lmS*(.62+.5*clamp(ll*1.6,0.,1.)),lw);')
   .replace('#include <output_fragment>','float lmR=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=lmR*(diffuseColor.rgb*.75+vec3(.05,.07,.12))*vec3(.75,.9,1.25)*.62;\n#include <output_fragment>')};m.customProgramCacheKey=function(){return 'lmsuit'};return MATS[k]=m}
function geo(code){if(GEO[code])return GEO[code];var T3=window.THREE,b=RAW[code].bin,h=new Uint32Array(b,0,2),n=h[0],m=h[1],o=8;
 function sl(C,len,sz){var a=new C(b.slice(o,o+len*sz));o+=len*sz;return a}
 var p=sl(Int16Array,n*3,2),u=sl(Uint16Array,n*2,2),ix=sl(Uint16Array,m,2),nr=sl(Int8Array,n*3,1),si=sl(Uint8Array,n*4,1),sw=sl(Uint8Array,n*4,1);var P=new Float32Array(n*3),N=new Float32Array(n*3),W=new Float32Array(n*4);
 for(var i=0;i<n*3;i++){P[i]=p[i]/1e4;N[i]=nr[i]/127}for(i=0;i<n;i++){var s=sw[i*4]+sw[i*4+1]+sw[i*4+2]+sw[i*4+3]||1;for(var k=0;k<4;k++)W[i*4+k]=sw[i*4+k]/s}
 var g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('normal',new T3.BufferAttribute(N,3));g.setAttribute('uv',new T3.BufferAttribute(u,2,true));g.setAttribute('skinIndex',new T3.BufferAttribute(new Uint16Array(si),4));g.setAttribute('skinWeight',new T3.BufferAttribute(W,4));g.setIndex(new T3.BufferAttribute(ix,1));g.computeBoundingSphere();return GEO[code]=g}
function tex(im,srgb,mob){var T3=window.THREE,t=im.getContext?new T3.CanvasTexture(im):new T3.Texture(im);t.needsUpdate=true;t.anisotropy=mob?2:8;if(srgb)t.encoding=T3.sRGBEncoding;return t}
function px(im,s){var c=document.createElement('canvas');c.width=c.height=s;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,s,s);return{c:c,x:x,d:x.getImageData(0,0,s,s)}}
/* świetlna obwódka jak w filmach animowanych */
var HSV='vec3 lmH(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-5)),d/(q.x+1e-5),q.x);}vec3 lmR3(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}'+
 'vec3 lmT(vec3 c,vec3 z,vec4 t){vec3 h=lmH(c);float d=abs(fract(h.x-z.x+.5)-.5);float w=smoothstep(z.y*1.25,z.y*.75,d)*smoothstep(z.z-.08,z.z+.04,h.y);return mix(c,lmR3(vec3(fract(h.x+t.x+1.),clamp(h.y*t.y,0.,1.),h.z*t.z)),w);}';
function toon(mat,rim,look,code,mask){var Z=ZON[code],on=!!(look&&(look.t||look.t2||look.m)&&mask);
 mat.onBeforeCompile=function(s){if(on){var T3=window.THREE,v=function(a,d){a=a||d;return {value:a.length>3?new T3.Vector4(a[0],a[1],a[2],a[3]):new T3.Vector3(a[0],a[1],a[2])}};s.uniforms.lmK={value:mask};s.uniforms.lmZa=v(Z.a);s.uniforms.lmZb=v(Z.b,[0,.0001,2]);s.uniforms.lmTa=v(look.t,[0,1,1,1]);s.uniforms.lmTb=v(look.t2,[0,1,1,1]);s.uniforms.lmM=v(look.m,[1,1,1]);
  s.fragmentShader='uniform sampler2D lmK;uniform vec3 lmZa,lmZb,lmM;uniform vec4 lmTa,lmTb;\n'+HSV+'\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec3 lk=texture2D(lmK,vUv).rgb;float lw=1.-smoothstep(.1,.5,lk.r+lk.g+lk.b);vec3 lc=lmT(lmT(diffuseColor.rgb,lmZa,lmTa),lmZb,lmTb);lc*=mix(lmM,vec3(1.),smoothstep(.25,.6,lmH(lc).y));diffuseColor.rgb=mix(diffuseColor.rgb,lc,lw);')}
 s.fragmentShader=s.fragmentShader.replace('#include <output_fragment>','float lmR=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=lmR*(diffuseColor.rgb*.75+vec3(.05,.07,.12))*vec3(.75,.9,1.25)*'+rim.toFixed(2)+';\n#include <output_fragment>')};mat.customProgramCacheKey=function(){return 'lm'+rim+(on?'v':'')};return mat}
function material(code,key,kit,mob,v){var k0=code+key+(mob?'m':''),k=k0+'#'+(v||0);if(MATS[k])return MATS[k];var T3=window.THREE,r=RAW[code],s=mob?512:1024;var map=MAPS[k0],look=v?LOOK[code][v]:null;
 if(map){}else if(kit&&r.m){var A=px(r.a,s),M=px(r.m,s),a=A.d.data,m=M.d.data,c=[kit.s,kit.t,kit.h].map(function(h){var q=new T3.Color(h);return[q.r,q.g,q.b]});
  for(var i=0;i<a.length;i+=4){var x=m[i]/255,y=m[i+1]/255,z=m[i+2]/255,sum=x+y+z;if(sum<.04)continue;var w=Math.min(1,sum),q=1/Math.max(sum,.001);for(var j=0;j<3;j++){var col=(x*c[0][j]+y*c[1][j]+z*c[2][j])*q;a[i+j]=a[i+j]*(1-w)+a[i+j]*(.06+.94*col)*w}}
  A.x.putImageData(A.d,0,0);map=tex(A.c,1,mob)}else map=tex(r.a,1,mob);
 MAPS[k0]=map;if(!r.nt){r.nt=tex(r.n,0,mob);r.rt=tex(r.r,0,mob);r.mt=tex(r.m,0,mob)}
 return MATS[k]=toon(new T3.MeshStandardMaterial({map:map,normalMap:r.nt,normalScale:new T3.Vector2(1.15,1.15),roughnessMap:r.rt,roughness:1,metalness:0,envMapIntensity:.55}),code==='TREE'?.25:.62,look,code,r.mt)}
window.LMCH={load:load,badge:badge,suit:suit,costume:costume,lookOf:function(id){return (id*7+(id/5|0)*3+1)%5},nLook:nLook,geoV:geoV,extras:extras,toon:toon,has:function(c){return !!RAW[c]},geo:geo,material:material,crowd:function(){return CROWD},reset:function(){GEO={};MATS={};MAPS={};KNIT={};XM={};BDT={};for(var c in RAW){RAW[c].nt=null}}};
})();
