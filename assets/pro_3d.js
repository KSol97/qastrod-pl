/* Qastrod: mecz 3D v5 (Three.js). Prawdziwe sylwetki, stadion, transmisja TV | qastrod.pl */
(function(){
'use strict';
var L=105,W=68,BR=.145,HY=.96;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function hexLum(h){h=String(h).replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];var r=parseInt(h.substr(0,2),16),g=parseInt(h.substr(2,2),16),b=parseInt(h.substr(4,2),16);return (r*.3+g*.59+b*.11)/255}
function lin(c){var T3=window.THREE;return (c&&c.isColor?c.clone():new T3.Color(c)).convertSRGBToLinear()}
function cvs(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function shade(hex,k){var c=hex.clone?hex.clone():hex;return c.multiplyScalar(k)}

/* ---------- tekstury ---------- */
/* murawa: trawa + śnieg mieszane w shaderze z drobnym detalem (ostre z bliska) */
function pitchCtl(T3,mob){var S=mob?10:16,M=4,c=cvs((L+2*M)*S,(W+2*M)*S),x=c.getContext('2d'),w=c.width,h=c.height;x.fillStyle='#000';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';
 function bl(px,py,r,a){var g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,0,0,'+a+')');g.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}
 var o=M*S;[[3,34],[L-3,34],[11,34],[L-11,34],[L/2,34]].forEach(function(p){for(var i=0;i<16;i++)bl(o+(p[0]+(Math.random()-.5)*5)*S,o+(p[1]+(Math.random()-.5)*9)*S,S*(1+Math.random()*2.4),.10+Math.random()*.12)});
 for(var i=0;i<18;i+=2){x.fillStyle='rgba(0,0,170,1)';x.fillRect(o+i*L*S/18,0,L*S/18,h)}for(i=0;i<12;i+=2){x.fillStyle='rgba(0,0,85,1)';x.fillRect(0,o+i*W*S/12,w,W*S/12)}
 x.strokeStyle=x.fillStyle='rgb(0,255,0)';x.lineWidth=S*.14;function Q(a,b,ww,hh){x.strokeRect(o+a*S,o+b*S,ww*S,hh*S)}function A(cx,cy,r,a,b){x.beginPath();x.arc(o+cx*S,o+cy*S,r*S,a,b);x.stroke()}function D(cx,cy){x.beginPath();x.arc(o+cx*S,o+cy*S,S*.24,0,7);x.fill()}
 Q(0,0,L,W);x.beginPath();x.moveTo(o+L/2*S,o);x.lineTo(o+L/2*S,o+W*S);x.stroke();A(L/2,W/2,9.15,0,7);D(L/2,W/2);
 [[0,1],[L,-1]].forEach(function(g){var gx=g[0],d=g[1];Q(d>0?0:L-16.5,W/2-20.16,16.5,40.32);Q(d>0?0:L-5.5,W/2-9.16,5.5,18.32);D(gx+d*11,W/2);x.save();x.beginPath();x.rect(o+(d>0?16.5:0)*S,0,(L-16.5)*S,h);x.clip();A(gx+d*11,W/2,9.15,0,7);x.restore()});
 [[0,0,0],[L,0,1],[L,W,2],[0,W,3]].forEach(function(p){A(p[0],p[1],1,p[2]*Math.PI/2,(p[2]+1)*Math.PI/2)});
 var t=new T3.CanvasTexture(c);t.anisotropy=mob?4:8;return t}
/* detal trawy: źdźbła, kępki, drobny szum */
function detTex(T3){var n=512,c=cvs(n,n),x=c.getContext('2d');x.fillStyle='rgb(118,128,128)';x.fillRect(0,0,n,n);
 for(var i=0;i<30000;i++){var a=Math.random()*n,b=Math.random()*n,l=5+Math.random()*10,v=45+Math.random()*180|0;x.strokeStyle='rgba('+v+',128,128,.55)';x.lineWidth=.8+Math.random();x.beginPath();x.moveTo(a,b);x.lineTo(a+(Math.random()-.5)*6,b-l);x.stroke()}
 var d=x.getImageData(0,0,n,n),q=d.data;function layer(ch,k,am){var g=[];for(var i=0;i<k*k;i++)g.push(Math.random());for(var y=0;y<n;y++)for(var z=0;z<n;z++){var u=z/n*k,v=y/n*k,i0=u|0,j0=v|0,f=u-i0,e=v-j0;f=f*f*(3-2*f);e=e*e*(3-2*e);var i1=(i0+1)%k,j1=(j0+1)%k;var r=(g[j0*k+i0]*(1-f)+g[j0*k+i1]*f)*(1-e)+(g[j1*k+i0]*(1-f)+g[j1*k+i1]*f)*e;q[(y*n+z)*4+ch]+=(r-.5)*am}}
 [[5,120],[11,90],[27,60],[64,40]].forEach(function(p){layer(1,p[0],p[1])});[[90,120],[180,90]].forEach(function(p){layer(2,p[0],p[1])});x.putImageData(d,0,0);var t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8;return t}
/* zdjęciowa murawa: render z prawdziwych źdźbeł, dwie próbki pod różnym kątem kasują powtórzenia */
var GRT=null;function grassTex(T3){if(GRT)return GRT;var im=window.PROCH&&PROCH.grass&&PROCH.grass(),t=new T3.Texture(im||cvs(4,4));t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8;t.encoding=T3.sRGBEncoding;t.needsUpdate=true;return GRT=t}
var GRGL='vec3 gA=texture2D(gt,wp/2.3).rgb,gB=texture2D(gt,vec2(wp.x*.83-wp.y*.56,wp.x*.56+wp.y*.83)/3.7+.37).rgb;float gM=smoothstep(.3,.7,d2.g);vec3 gC=mix(gA,gB,gM)*4.6;float bl=clamp(dot(gC,vec3(.33)),0.,2.2);gBl=bl*.5;';
function pitchMat(T3,mob,wet){var ct=pitchCtl(T3,mob),dt=detTex(T3);var m=new T3.MeshStandardMaterial({map:ct,roughness:wet?.62:.9,metalness:0,envMapIntensity:wet?.32:.25});
 m.onBeforeCompile=function(s){s.uniforms.dt={value:dt};s.uniforms.gt={value:grassTex(T3)};s.fragmentShader='uniform sampler2D dt,gt;float gBl;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 ct=texture2D(map,vUv);vec2 wp=vUv*vec2(113.,76.);vec3 d1=texture2D(dt,wp/3.6).rgb,d2=texture2D(dt,wp/19.+.3).rgb,d3=texture2D(dt,wp.yx/9.+.6).rgb;'+
  GRGL+'float st=ct.b;vec3 gr=vec3(.040,.128,.026)*mix(vec3(bl),gC,.55);gr*=mix(.74,1.24,st)*(.90+.20*d3.g);gr=mix(gr,gr*vec3(1.22,1.03,.82),clamp((d2.g*.7+d3.g*.5-.62)*1.2,0.,.30));'+
  'float wr=clamp(ct.r*1.4+(d1.g-.5)*.5*step(.02,ct.r),0.,1.);gr=mix(gr,vec3(.085,.088,.034)*(.5+.5*bl),wr*.38);float li=smoothstep(.30,.62,ct.g)*(.70+.30*smoothstep(.35,1.1,bl));diffuseColor.rgb=mix(gr,vec3(.72,.76,.72),li);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec2 gn=vec2(dFdx(gBl),dFdy(gBl));normal=normalize(normal+vec3(-gn.x,-gn.y,0.)*.55);')};return m}
function adTex(T3,k){var c=cvs(2048,64),x=c.getContext('2d');var SETS=[['#071a4a','#0d3fb8',['QASTROD.PL','ZOSTAŃ TRENEREM','QASTROD.PL','GRAJ ZA DARMO']],['#5c0716','#d3132f',['QASTROD.PL','PIOSENKI NA YOUTUBE','QASTROD.PL','ZOSTAŃ SELEKCJONEREM']],['#04261a','#0b8f56',['QASTROD.PL','ZOSTAŃ PIŁKARZEM','QASTROD.PL','GRY PIŁKARSKIE ONLINE']]],Z=SETS[k%3];
 var g=x.createLinearGradient(0,0,2048,0);[0,.25,.5,.75,1].forEach(function(p,i){g.addColorStop(p,i%2?Z[1]:Z[0])});x.fillStyle=g;x.fillRect(0,0,2048,64);x.font='400 44px Anton,Impact,Arial';x.textBaseline='middle';x.textAlign='center';
 Z[2].forEach(function(t,i){x.fillStyle=i%2?'#ffffff':'#ffd84a';x.fillText(t,256+i*512,35,470)});x.fillStyle='rgba(0,0,0,.22)';for(var i=0;i<64;i+=4)x.fillRect(0,i,2048,1);for(i=0;i<2048;i+=4)x.fillRect(i,0,1,64);
 var t=new T3.CanvasTexture(c);t.wrapS=T3.RepeatWrapping;t.anisotropy=8;t.encoding=T3.sRGBEncoding;return t}
function netTex(T3){var c=cvs(128,128),x=c.getContext('2d');x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=2;for(var i=0;i<=128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,128);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(128,i);x.stroke()}
 var t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;return t}
function ballTex(T3){var w=1024,h=512,c=cvs(w,h),x=c.getContext('2d'),d=x.createImageData(w,h),q=d.data,f=1.618034,V=[];[-1,1].forEach(function(a){[-f,f].forEach(function(b){V.push([0,a,b],[a,b,0],[b,0,a])})});V=V.map(function(v){var l=Math.hypot(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l]});
 var gc=cvs(128,128),g=gc.getContext('2d');g.font='400 104px Anton,Impact,Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('Q',64,68);var gd=g.getImageData(0,0,128,128).data;
 var AX=V.map(function(n){var a=[n[2],0,-n[0]],l=Math.hypot(a[0],a[2])||1;a=[a[0]/l,0,a[2]/l];if(Math.abs(n[1])>.99)a=[1,0,0];var b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]];return[a,b]});
 for(var y=0;y<h;y++)for(var i=0;i<w;i++){var th=(y+.5)/h*Math.PI,ph=(i+.5)/w*6.28319,px=-Math.cos(ph)*Math.sin(th),py=Math.cos(th),pz=Math.sin(ph)*Math.sin(th),m=-9,m2=-9,k0=0;for(var k=0;k<12;k++){var v=V[k],t=px*v[0]+py*v[1]+pz*v[2];if(t>m){m2=m;m=t;k0=k}else if(t>m2)m2=t}
  var s=m-m2<.016?.50:1,A=AX[k0],u=(px*A[0][0]+pz*A[0][2])/.62+.5,z=.5-(px*A[1][0]+py*A[1][1]+pz*A[1][2])/.62,al=u>0&&u<1&&z>0&&z<1?gd[(((z*128)|0)*128+((u*128)|0))*4+3]/255:0,o=(y*w+i)*4;q[o]=(232*(1-al)+205*al)*s;q[o+1]=(234*(1-al)+16*al)*s;q[o+2]=(238*(1-al)+44*al)*s;q[o+3]=255}
 x.putImageData(d,0,0);var t2=new T3.CanvasTexture(c);t2.encoding=T3.sRGBEncoding;t2.anisotropy=8;return t2}
/* pory dnia: noc, zachód, dzień, deszcz */
var SKY={noc:{s:['#02040c','#071232','#13265c','#24356e'],hem:[0x9db8ff,0x35603c,.40],sun:[0xfff3dc,1.75],rim:[0x8fb8ff,.75],exp:.60,fog:0x0d1838,crowd:.62,lamp:6,beam:.06,stars:1},
 zachod:{s:['#131a45','#5a3a78','#e0714a','#ffc27a'],hem:[0xffc9a0,0x3f5a34,.55],sun:[0xffc489,2.0],rim:[0xb48cff,.8],exp:.60,fog:0x7a4a58,crowd:.80,lamp:4,beam:.03,stars:.2},
 dzien:{s:['#1f6fd6','#4c9cf0','#a9d6ff','#dff0ff'],hem:[0xcfe4ff,0x55803a,.75],sun:[0xfff6e2,2.5],rim:[0xffffff,.3],exp:.60,fog:0xb8d6f0,crowd:1.15,lamp:1.2,beam:0,stars:0},
 deszcz:{s:['#04070f','#0c1626','#1b2a40','#2b3b52'],hem:[0xa9bddc,0x35523c,.45],sun:[0xeaf2ff,1.45],rim:[0xa8c8ff,.95],exp:.60,fog:0x1b2a3c,crowd:.58,lamp:7,beam:.11,stars:0,rain:1}};
function skyTex(T3,K){var c=cvs(1024,512),x=c.getContext('2d'),q=SKY[K];var g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,q.s[0]);g.addColorStop(.28,q.s[1]);g.addColorStop(.44,q.s[2]);g.addColorStop(.5,q.s[3]);g.addColorStop(1,q.s[2]);x.fillStyle=g;x.fillRect(0,0,1024,512);
 if(q.stars)for(var k=0;k<700;k++){var y=Math.random()*220;x.fillStyle='rgba(255,255,255,'+((Math.random()*.8+.1)*(1-y/260)*q.stars).toFixed(2)+')';x.beginPath();x.arc(Math.random()*1024,y,Math.random()<.06?1.1:.6,0,7);x.fill()}
 var cl=K==='dzien'?'255,255,255':K==='zachod'?'255,170,140':K==='deszcz'?'90,108,135':'60,80,140',a0=K==='dzien'?.16:K==='zachod'?.10:.05;for(k=0;k<26;k++){var cx=Math.random()*1024,cy=110+Math.random()*110;for(var j=0;j<14;j++){var px=cx+(Math.random()-.5)*150,py=cy+(Math.random()-.5)*20,r=12+Math.random()*26,gr=x.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,'rgba('+cl+','+a0+')');gr.addColorStop(1,'rgba('+cl+',0)');x.fillStyle=gr;x.fillRect(px-r,py-r,2*r,2*r)}}
 var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return t}
function beamTex(T3){var c=cvs(64,256),x=c.getContext('2d');var g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,250,230,1)');g.addColorStop(.35,'rgba(255,250,230,.3)');g.addColorStop(.62,'rgba(255,250,230,0)');g.addColorStop(1,'rgba(255,250,230,0)');x.fillStyle=g;x.fillRect(0,0,64,256);var t=new T3.CanvasTexture(c);return t}
function puffTex(T3){var c=cvs(64,64),x=c.getContext('2d');var g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(240,246,255,.5)');g.addColorStop(1,'rgba(240,246,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T3.CanvasTexture(c)}
function blobTex(T3){var c=cvs(64,64),x=c.getContext('2d');var g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T3.CanvasTexture(c)}
function labelTex(T3,name,bg,num){var c=cvs(512,112),x=c.getContext('2d');x.font='800 60px Barlow,Arial';var txt=(num?num+'  ':'')+name;var w=Math.min(500,x.measureText(txt).width+56);
 x.fillStyle=bg;x.beginPath();if(x.roundRect)x.roundRect((512-w)/2,10,w,88,20);else x.rect((512-w)/2,10,w,88);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,256,56);
 var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return t}

/* kąty stawów w cyklu kroku [faza, stopnie]: biodro (+ przód), kolano (+ zgięte), kostka (+ palce w dół) */
var GAIT=(function(){function lut(K){var o=new Float32Array(65),n=K.length;for(var i=0;i<=64;i++){var x=i/64,j=0;while(j<n-1&&K[j+1][0]<=x)j++;var a=K[j],b=K[(j+1)%n],p=K[(j+n-1)%n],q=K[(j+2)%n],x0=a[0],x1=b[0]<=x0?b[0]+1:b[0],t=(x-x0)/(x1-x0),t2=t*t,t3=t2*t;o[i]=.5*(2*a[1]+(-p[1]+b[1])*t+(2*p[1]-5*a[1]+4*b[1]-q[1])*t2+(-p[1]+3*a[1]-3*b[1]+q[1])*t3)*Math.PI/180}return o}
 return{rh:lut([[0,34],[.12,22],[.25,0],[.38,-20],[.5,-12],[.65,20],[.8,50],[.9,46]]),rk:lut([[0,16],[.12,38],[.25,27],[.38,12],[.5,62],[.65,108],[.8,78],[.92,26]]),ra:lut([[0,-4],[.12,-14],[.25,-6],[.38,26],[.5,20],[.65,8],[.8,-4],[.92,-8]]),
  wh:lut([[0,26],[.15,19],[.3,5],[.5,-13],[.62,-4],[.75,17],[.88,29]]),wk:lut([[0,4],[.15,17],[.4,5],[.5,12],[.62,48],[.72,58],[.85,24]]),wa:lut([[0,-4],[.12,4],[.35,-8],[.5,18],[.62,14],[.8,-3]])}})();
function gait(T,c){c=c-Math.floor(c);var x=c*64,i=x|0,f=x-i;return T[i]+(T[i+1]-T[i])*f}
/* cały stadion: murawa, trybuny z kibicami, ledy, flagi, deszcz. A_: {low,rows,fill} */
function arena(T3,scene,renderer,mob,KS,M,A_){var SQ=SKY[KS],root_=new T3.Group();scene.add(root_);
 /* boisko */
 var pm=new T3.Mesh(new T3.PlaneGeometry(L+8,W+8),pitchMat(T3,mob,SQ.rain));pm.rotation.x=-Math.PI/2;pm.receiveShadow=true;root_.add(pm);
 var gr=new T3.Mesh(new T3.PlaneGeometry(300,220),new T3.MeshLambertMaterial({color:lin(0x34542e)}));gr.rotation.x=-Math.PI/2;gr.position.y=-.3;root_.add(gr);
 var BRD=[],LED=[],R_rain=null;
 /* bandy */
 [[0,W/2+3.4,0,L+8,0],[0,-W/2-3.4,Math.PI,L+8,1],[L/2+5,0,-Math.PI/2,W+8,1],[-L/2-5,0,Math.PI/2,W+8,0]].forEach(function(b){var t=adTex(T3,b[4]);t.repeat.set(Math.max(1,Math.round(b[3]/38)),1);var m=new T3.Mesh(new T3.BoxGeometry(b[3],1,.15),new T3.MeshBasicMaterial({map:t,color:new T3.Color(1,1,1).multiplyScalar(KS==='dzien'?1:1.35)}));LED.push(t);if(Math.abs(b[2])===Math.PI/2){m.position.set(b[0],.5,b[1]);m.rotation.y=b[2]}else{m.position.set(b[0],.5,b[1]);m.rotation.y=b[2]}m.userData.b=b;BRD.push(m);root_.add(m)});
 /* trybuny */
 var beamM=new T3.MeshBasicMaterial({map:beamTex(T3),transparent:true,opacity:SQ.beam,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide,fog:false});
 var TM=(window.SS&&window.SS.TEAMS)||{};var oc=M.kO||TM[M.opp]||{c1:'#333',c2:'#fff'},pk=M.kP;if(!pk)pk=hexLum(oc.c1)>.8?{c1:'#c8102e',c2:'#ffffff'}:{c1:'#f6f7fb',c2:'#dc143c'};
 var crowdU={value:0},crowdT={value:0},cim=PROCH.crowd(),cM=null;if(cim){var ctx=new T3.Texture(cim);ctx.needsUpdate=true;ctx.encoding=T3.sRGBEncoding;ctx.anisotropy=4;
  cM=new T3.MeshBasicMaterial({map:ctx,alphaTest:.45,side:T3.DoubleSide});cM.onBeforeCompile=function(s){s.uniforms.cu=crowdU;s.uniforms.ctm=crowdT;s.uniforms.cb={value:SQ.crowd};s.vertexShader='attribute vec3 cinf;attribute vec2 cin2;uniform float cu,ctm;varying float vCb;\n'+s.vertexShader.replace('#include <uv_vertex>','float cc=mod(cinf.x,8.),cr=floor(cinf.x/8.);vUv=vec2((uv.x+cc)/8.,1.-(cr+1.-uv.y)/4.);vCb=cin2.x;').replace('#include <begin_vertex>','vec3 transformed=vec3(position);float cp=ctm*(6.+cinf.z*3.)+cinf.y*6.283,wv=0.;vec4 iw=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);transformed*=step(11.,distance(iw.xyz,cameraPosition));transformed.y+=abs(sin(cp))*(.04+cu*.5)+wv;transformed.x+=sin(cp*.5)*(.03+.09*cu)*step(.2,uv.y);');
   s.fragmentShader='varying float vCb;uniform float cb;\n'+s.fragmentShader.replace('#include <color_fragment>','float mk=texture2D(map,vUv-vec2(0.,.5)).r;diffuseColor.rgb*=mix(vec3(.92),vColor,step(.5,mk))*vCb*cb;')}}
 var cHome=M.home!==false?[pk.c1,pk.c2]:[oc.c1,oc.c2],cAway=M.home!==false?[oc.c1,oc.c2]:[pk.c1,pk.c2],NEU=['#e9edf5','#26304a','#6b7a90','#17181f','#8e2430'];
 var seatA=lin(cHome[hexLum(cHome[0])>.75?1:0]).multiplyScalar(.13),seatB=seatA.clone().multiplyScalar(.6),FLG=[];
 function stand(w,x,z,ry,nc){var g=new T3.Group(),mt=new T3.MeshLambertMaterial({color:seatA}),mt2=new T3.MeshLambertMaterial({color:seatB}),con=new T3.MeshLambertMaterial({color:lin(0x59616e)}),dk=new T3.MeshLambertMaterial({color:lin(0x181d28)});
  var T=[[Math.round((mob?9:13)*(A_.rows||1)),1.15,7,.86,1.16]].concat(A_.low?[]:[[mob?6:9,15.2,-7.6,1.14,1.12]]),rows=[];T.forEach(function(q){for(var r=0;r<q[0];r++)rows.push([q[1]+r*q[3]*(mob?1.4:1),q[2]-r*q[4]*(mob?1.4:1),r])});var dp=mob?1.62:1.16;
  [0,1].forEach(function(odd){var R_=rows.filter(function(q){return q[2]%2===odd});if(!R_.length)return;var im=new T3.InstancedMesh(new T3.BoxGeometry(w,1,dp),odd?mt:mt2,R_.length),mx=new T3.Matrix4();R_.forEach(function(q,i){im.setMatrixAt(i,mx.makeTranslation(0,q[0]-.5,q[1]))});im.frustumCulled=false;g.add(im)});
  var lip=new T3.Mesh(new T3.BoxGeometry(w,1.5,.4),con);lip.position.set(0,.75,8.1);g.add(lip);
  /* balkon z ledem między piętrami */
  var bal=new T3.Mesh(new T3.BoxGeometry(w,2.6,1),dk);bal.position.set(0,13.9,-6.6);g.add(bal);var lt=adTex(T3,2);lt.repeat.set(Math.max(1,Math.round(w/46)),1);LED.push(lt);var led=new T3.Mesh(new T3.PlaneGeometry(w,1.25),new T3.MeshBasicMaterial({map:lt,color:new T3.Color(1,1,1).multiplyScalar(KS==='dzien'?1:1.5)}));led.position.set(0,14.05,-6.05);g.add(led);
  var gap=new T3.Mesh(new T3.PlaneGeometry(w,3.2),new T3.MeshBasicMaterial({color:lin(KS==='dzien'?0x2a3040:0xffcf8a).multiplyScalar(KS==='dzien'?1:.16)}));gap.position.set(0,12.2,-7.2);g.add(gap);
  var bk=new T3.Mesh(new T3.BoxGeometry(w,30,.6),dk);bk.position.set(0,13,-18.8);g.add(bk);
  if(cM&&!nc){var sp=mob?1.2:.86,n=Math.floor((w-2)/sp),N=n*rows.length,pg=new T3.PlaneGeometry(1.86,2.41);pg.translate(0,.80,0);var im=new T3.InstancedMesh(pg,cM,N),inf=new Float32Array(N*3),in2=new Float32Array(N*2),q=new T3.Object3D(),c=new T3.Color(),t=0,CH=cHome.map(lin),CA=cAway.map(lin),CN2=NEU.map(lin);
   rows.forEach(function(rw,r){for(var i=0;i<n;i++){q.position.set(-w/2+1.4+i*sp+(r%2)*.45+(Math.random()-.5)*.25,rw[0],rw[1]+.05);var sc=.94+Math.random()*.16;q.scale.set(Math.random()<.5?sc:-sc,sc,sc);if(Math.random()>(A_.fill||.95))q.scale.setScalar(.001);q.updateMatrix();im.setMatrixAt(t,q.matrix);var aw=ry===-Math.PI/2?(i/n>.55&&r<rows.length*.8):ry===0?(i/n>.86):false,cs=aw?CA:CH;
     inf[t*3]=Math.floor(Math.random()*16);inf[t*3+1]=Math.random();inf[t*3+2]=Math.random();in2[t*2]=(.7+Math.random()*.34)*(1-(rw[2]/14)*.28);in2[t*2+1]=i;c.copy(Math.random()<.13?CN2[Math.random()*5|0]:cs[Math.random()<.66?0:1]);im.setColorAt(t,c);t++}});
   pg.setAttribute('cinf',new T3.InstancedBufferAttribute(inf,3));pg.setAttribute('cin2',new T3.InstancedBufferAttribute(in2,2));im.frustumCulled=false;g.add(im);
   for(var f=0;f<(mob?5:11);f++)FLG.push([-w/2+6+Math.random()*(w-12),1.9+Math.random()*7.5,0,g,ry===-Math.PI/2?1:0,Math.random()])}
  /* dach: płyta, kratownica i rząd lamp */
  var roof=new T3.Mesh(new T3.BoxGeometry(w+6,.7,19),new T3.MeshLambertMaterial({color:lin(0x232a38)}));roof.position.set(0,28.4,-9.4);roof.rotation.x=-.07;g.add(roof);var edge=new T3.Mesh(new T3.BoxGeometry(w+6,1.1,.5),new T3.MeshLambertMaterial({color:lin(0xd8dde6)}));edge.position.set(0,27.7,.1);g.add(edge);
  var LN=Math.round(w/5),lm=new T3.InstancedMesh(new T3.BoxGeometry(2.1,.5,.5),new T3.MeshBasicMaterial({color:new T3.Color(1,.97,.9).multiplyScalar(SQ.lamp),fog:false}),LN),lo=new T3.Object3D();for(var li=0;li<LN;li++){lo.position.set(-w/2+2.5+li*(w-5)/(LN-1),26.9,.2);lo.updateMatrix();lm.setMatrixAt(li,lo.matrix)}lm.frustumCulled=false;g.add(lm);
  for(var pi=0;pi<=6;pi++){var pl=new T3.Mesh(new T3.BoxGeometry(.5,28,.5),con);pl.position.set(-w/2+pi*w/6,14,-18.2);g.add(pl)}
  g.position.set(x,0,z);g.rotation.y=ry;root_.add(g);g.updateMatrixWorld(true)}
 stand(140,0,-(W/2+14),0);stand(140,0,(W/2+32),Math.PI,mob);stand(90,-(L/2+15),0,Math.PI/2);stand(90,(L/2+15),0,-Math.PI/2);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){if(KS==='dzien')return;var pole=new T3.Mesh(new T3.CylinderGeometry(.5,.8,46,8),new T3.MeshLambertMaterial({color:lin(0x8899aa)}));pole.position.set(p[0]*(L/2+22),23,p[1]*(W/2+24));root_.add(pole);
  var lamp=new T3.Mesh(new T3.BoxGeometry(7,3.5,1),new T3.MeshBasicMaterial({color:new T3.Color(0xfff6d8).multiplyScalar(SQ.lamp)}));lamp.position.set(p[0]*(L/2+22),46,p[1]*(W/2+24));lamp.lookAt(0,0,0);root_.add(lamp);
  for(var lb=0;lb<6;lb++){var lbm=new T3.Mesh(new T3.SphereGeometry(.42,8,6),new T3.MeshBasicMaterial({color:new T3.Color(0xffffff).multiplyScalar(9)}));lbm.position.set(-2.4+(lb%3)*2.4,(lb<3?.8:-.8),.6);lamp.add(lbm)}
  var top=new T3.Vector3(p[0]*(L/2+22),45,p[1]*(W/2+24)),aim=new T3.Vector3(p[0]*L*.12,0,p[1]*W*.1),len=top.distanceTo(aim);var cg=new T3.CylinderGeometry(1.6,15,len,24,1,true);cg.translate(0,-len/2,0);var cone=new T3.Mesh(cg,beamM);cone.position.copy(top);cone.lookAt(aim);cone.rotateX(-Math.PI/2);root_.add(cone)});
 /* flagi na trybunach, błyski telefonów, chorągiewki rożne, ławki rezerwowych */
 var fgT={value:0},FM_=[];[[cHome[0],cHome[1]],[cAway[0],cAway[1]]].forEach(function(cc,k){var A=FLG.filter(function(f){return f[4]===k});if(!A.length)return;var c=cvs(64,48),x=c.getContext('2d');x.fillStyle=cc[0];x.fillRect(0,0,64,24);x.fillStyle=cc[1];x.fillRect(0,24,64,24);var tt=new T3.CanvasTexture(c);tt.encoding=T3.sRGBEncoding;var fm=new T3.MeshBasicMaterial({map:tt,side:T3.DoubleSide,color:new T3.Color(1,1,1).multiplyScalar(SQ.crowd*.95)});fm.onBeforeCompile=function(s){s.uniforms.ft=fgT;s.uniforms.cu=crowdU;s.vertexShader='uniform float ft,cu;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=vec3(position);float ph=instanceMatrix[3][0]*1.7+ft*(4.+cu*3.);transformed.z+=sin(ph-position.x*2.4)*.32*uv.x;transformed.y+=cos(ph*.8-position.x*1.6)*.14*uv.x;transformed.x+=sin(ft*(1.6+cu*2.)+instanceMatrix[3][0])*.5;')};
  var pg=new T3.PlaneGeometry(2.6,1.7,10,2);pg.translate(1.3,2.7,0);var im=new T3.InstancedMesh(pg,fm,A.length),q=new T3.Object3D(),v=new T3.Vector3();A.forEach(function(f,i){v.set(f[0],f[1],7.2-(f[1]-1.15)/.86*1.16).applyMatrix4(f[3].matrixWorld);q.position.copy(v);q.rotation.set(0,f[3].rotation.y,0);q.scale.setScalar(.8+f[5]*.7);q.updateMatrix();im.setMatrixAt(i,q.matrix)});im.frustumCulled=false;root_.add(im)});
 var flN=mob?120:320,flG=new T3.BufferGeometry(),flP=new Float32Array(flN*3),flS=new Float32Array(flN);for(var fi0=0;fi0<flN;fi0++){var fa=Math.random();if(fa<.55){flP[fi0*3]=(Math.random()-.5)*130;var fr_=Math.random();flP[fi0*3+1]=2.4+fr_*10;flP[fi0*3+2]=-(W/2+14)+7-fr_*15}else{var sd_=fa<.78?-1:1;flP[fi0*3+2]=(Math.random()-.5)*84;fr_=Math.random();flP[fi0*3+1]=2.4+fr_*10;flP[fi0*3]=sd_*(L/2+8+fr_*15)}flS[fi0]=Math.random()*100}
 flG.setAttribute('position',new T3.BufferAttribute(flP,3));flG.setAttribute('sd',new T3.BufferAttribute(flS,1));var flM=new T3.ShaderMaterial({uniforms:{t:fgT,cu:crowdU,pr:{value:renderer.getPixelRatio()}},vertexShader:'attribute float sd;uniform float t,cu,pr;varying float a;void main(){float k=fract(t*.55+sd);float on=step(fract(sin(floor(t*.55+sd)*91.7+sd)*4375.5),.10+cu*.75);a=on*exp(-k*26.);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=pr*260./-p.z*a+.01;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||a<.02)discard;float g=pow(1.-d,3.);gl_FragColor=vec4(vec3(6.,6.4,7.)*g*a,g*a);}',transparent:true,depthWrite:false,blending:T3.AdditiveBlending});var flPt=new T3.Points(flG,flM);flPt.frustumCulled=false;root_.add(flPt);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){var pl=new T3.Mesh(new T3.CylinderGeometry(.025,.025,1.5,8),new T3.MeshStandardMaterial({color:0xf4e04a,roughness:.5}));pl.position.set(p[0]*L/2,.75,p[1]*W/2);pl.castShadow=true;root_.add(pl);var ff=new T3.Mesh(new T3.PlaneGeometry(.5,.36),new T3.MeshStandardMaterial({color:lin(cHome[1]),side:T3.DoubleSide,roughness:.8}));ff.position.set(p[0]*L/2-p[0]*.25,1.3,p[1]*W/2);root_.add(ff)});
 [-1,1].forEach(function(q){var g=new T3.Group(),fr=new T3.MeshStandardMaterial({color:0x20242e,roughness:.4}),gl=new T3.MeshStandardMaterial({color:0xbfd8ff,roughness:.1,transparent:true,opacity:.22,side:T3.DoubleSide});var b=new T3.Mesh(new T3.BoxGeometry(9,.14,1.6),fr);b.position.y=2.3;g.add(b);var k=new T3.Mesh(new T3.BoxGeometry(9,2.3,.12),fr);k.position.set(0,1.15,-.8);g.add(k);[-4.5,4.5].forEach(function(x){var s=new T3.Mesh(new T3.PlaneGeometry(1.6,2.3),gl);s.position.set(x,1.15,0);s.rotation.y=Math.PI/2;g.add(s)});for(var i=0;i<8;i++){var st=new T3.Mesh(new T3.BoxGeometry(.8,.9,.5),new T3.MeshStandardMaterial({color:lin(q<0?pk.c1:oc.c1),roughness:.6}));st.position.set(-3.7+i*1.06,.6,-.4);g.add(st)}g.position.set(q*14,0,-(W/2+4.9));root_.add(g)});
 /* deszcz */
 var rnG=null,RNN=mob?700:1800;if(SQ.rain){rnG=new T3.BufferGeometry();var rp_=new Float32Array(RNN*6),rs_=new Float32Array(RNN*2);for(var ri=0;ri<RNN;ri++){var rx_=(Math.random()-.5)*90,ry_=Math.random()*26,rz_=(Math.random()-.5)*70;rp_.set([rx_,ry_,rz_,rx_+.06,ry_+.9,rz_],ri*6);rs_[ri*2]=rs_[ri*2+1]=Math.random()}rnG.setAttribute('position',new T3.BufferAttribute(rp_,3));rnG.setAttribute('sd',new T3.BufferAttribute(rs_,1));
  var rnM=new T3.ShaderMaterial({uniforms:{t:fgT,cx:{value:new T3.Vector3()}},vertexShader:'attribute float sd;uniform float t;uniform vec3 cx;varying float a;void main(){vec3 p=position;float yb=p.y;p.y=mod(p.y-t*(22.+sd*8.),26.);p.x+=cx.x;p.z+=cx.z;a=.10+.16*sd;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.75,.85,1.,a);}',transparent:true,depthWrite:false});R_rain=new T3.LineSegments(rnG,rnM);R_rain.frustumCulled=false;root_.add(R_rain)}
 return{root:root_,TM:TM,oc:oc,pk:pk,crowdU:crowdU,crowdT:crowdT,fgT:fgT,LED:LED,BRD:BRD,rain:R_rain,cHome:cHome,cAway:cAway,tick:function(dt,ex){crowdT.value+=dt;fgT.value+=dt;crowdU.value+=((ex||0)-crowdU.value)*Math.min(1,dt*3);LED.forEach(function(t,i){t.offset.x+=dt*(i%2?.018:-.018)})}}}
function create(wrap,M,opts){var T3=window.THREE;if(!T3||!window.PROCH||!PROCH.ready())return null;opts=opts||{};
 var KS=opts.sky||M.sky||['noc','noc','zachod','noc','deszcz','dzien','noc','zachod'][PROCH.hash((M.opp||'')+(M.stage||'')+(window.SS&&SS.S&&SS.S()?(SS.S().ev||0)+'x'+(SS.S().season||0):''))%8],SQ=SKY[KS];
 var renderer;try{renderer=new T3.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){return null}
 if(!renderer.getContext())return null;
 var mob=Math.min(window.innerWidth,window.innerHeight)<700||/Mobi|Android/i.test(navigator.userAgent);
 function size(){return[Math.max(200,wrap.clientWidth||800),Math.max(200,wrap.clientHeight||500)]}
 var sz=size(),tall=sz[1]>sz[0]*1.05;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mob?1.5:1.6));renderer.setSize(sz[0],sz[1],false);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T3.PCFSoftShadowMap;renderer.outputEncoding=T3.sRGBEncoding;renderer.toneMapping=T3.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;
 renderer.domElement.className='ss3-cv';wrap.insertBefore(renderer.domElement,wrap.firstChild);
 var scene=new T3.Scene();scene.background=lin(SQ.s[0]);scene.fog=new T3.Fog(lin(SQ.fog),130,360);
 var sky=new T3.Mesh(new T3.SphereGeometry(420,32,16),new T3.MeshBasicMaterial({map:skyTex(T3,KS),side:T3.BackSide,fog:false,depthWrite:false}));scene.add(sky);
 var cam=new T3.PerspectiveCamera(30,sz[0]/sz[1],.8,700);
 var comp=null,gradeP=null,bloomP=null,fxP=null;if(window.LMPP&&!opts.noPP){try{var PP=window.LMPP;renderer.toneMapping=T3.NoToneMapping;var rt=new T3.WebGLRenderTarget(sz[0],sz[1],{type:T3.HalfFloatType,samples:mob?0:4});comp=new PP.EffectComposer(renderer,rt);comp.setPixelRatio(renderer.getPixelRatio());comp.setSize(sz[0],sz[1]);comp.addPass(new PP.RenderPass(scene,cam));
  bloomP=new PP.UnrealBloomPass(new T3.Vector2(sz[0]/2,sz[1]/2),.42,.5,2.7);comp.addPass(bloomP);
  gradeP=new PP.ShaderPass({uniforms:{tDiffuse:{value:null},exp:{value:SQ.exp},rep:{value:0},flash:{value:0},time:{value:0},asp:{value:sz[0]/sz[1]}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D tDiffuse;uniform float exp,rep,flash,time,asp;varying vec2 vUv;vec3 aces(vec3 x){x*=exp;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
   'void main(){vec4 t=texture2D(tDiffuse,vUv);vec3 c=aces(t.rgb);c=srgb(c);c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.14);c=(c-.5)*1.07+.5;vec2 q=(vUv-.5)*vec2(asp,1.);float v=smoothstep(1.05,.35,length(q)*.95);c*=mix(.72,1.,v);'+
   'if(rep>0.){float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g)*vec3(1.05,1.,.92),0.18*rep);float bar=step(vUv.y,0.05*rep)+step(1.-0.05*rep,vUv.y);c=mix(c,vec3(0.),bar);}c+=flash*.12;gl_FragColor=vec4(clamp(c,0.,1.),1.);}'});comp.addPass(gradeP);
  if(!mob){var fx=new PP.ShaderPass(PP.FXAAShader);fx.uniforms.resolution.value.set(1/(sz[0]*renderer.getPixelRatio()),1/(sz[1]*renderer.getPixelRatio()));comp.addPass(fx);fxP=fx}}catch(e){comp=null;renderer.toneMapping=T3.ACESFilmicToneMapping}}
 scene.add(new T3.HemisphereLight(SQ.hem[0],SQ.hem[1],SQ.hem[2]));
 (function(){var es=new T3.Scene();es.add(new T3.Mesh(new T3.SphereGeometry(50,16,12),new T3.MeshBasicMaterial({color:KS==='dzien'?0x6f97c8:KS==='zachod'?0x6a4a66:0x16244f,side:T3.BackSide})));[[-20,22,14,9],[20,22,14,9],[0,24,-22,6]].forEach(function(p){var b=new T3.Mesh(new T3.BoxGeometry(13,6,1),new T3.MeshBasicMaterial({color:new T3.Color(1,.95,.85).multiplyScalar(p[3])}));b.position.set(p[0],p[1],p[2]);b.lookAt(0,0,0);es.add(b)});var fl=new T3.Mesh(new T3.CircleGeometry(50,16),new T3.MeshBasicMaterial({color:0x2c5230}));fl.rotation.x=-Math.PI/2;fl.position.y=-6;es.add(fl);var pg=new T3.PMREMGenerator(renderer);scene.environment=pg.fromScene(es,.03).texture})();
 var amb=new T3.AmbientLight(0xffffff,.08);scene.add(amb);
 var sun=new T3.DirectionalLight(SQ.sun[0],SQ.sun[1]);sun.position.set(-30,60,40);sun.castShadow=true;var sc=sun.shadow.camera;sc.left=-24;sc.right=24;sc.top=24;sc.bottom=-24;sc.near=10;sc.far=160;sun.shadow.mapSize.set(mob?1024:2048,mob?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun);scene.add(sun.target);
 var fill=new T3.DirectionalLight(0xffdcb0,KS==='dzien'?.2:.4);var rim=new T3.DirectionalLight(SQ.rim[0],SQ.rim[1]);rim.position.set(-40,25,-60);scene.add(rim);fill.position.set(30,30,-40);scene.add(fill);
 var AR=arena(T3,scene,renderer,mob,KS,M,{}),TM=AR.TM,oc=AR.oc,pk=AR.pk,crowdU=AR.crowdU,crowdT=AR.crowdT,fgT=AR.fgT,LED=AR.LED,BRD=AR.BRD,R_rain=AR.rain,cHome=AR.cHome,cAway=AR.cAway;
 /* bramki */
 var nets=[];var nt=netTex(T3);
 function goal(dir){var g=new T3.Group(),wm=new T3.MeshStandardMaterial({color:0xffffff,roughness:.4});
  function post(x,y,z,h,rx){var m=new T3.Mesh(new T3.CylinderGeometry(.07,.07,h,12),wm);m.position.set(x,y,z);if(rx)m.rotation.x=rx;m.castShadow=true;g.add(m)}
  post(0,1.22,-3.66,2.44);post(0,1.22,3.66,2.44);post(0,2.44,0,7.46,Math.PI/2);
  var t1=nt.clone();t1.needsUpdate=true;t1.repeat.set(9,3);var nm=new T3.MeshBasicMaterial({map:t1,transparent:true,side:T3.DoubleSide,opacity:.92,depthWrite:false});
  var back=new T3.Mesh(new T3.PlaneGeometry(7.32,2.44,22,8),nm);back.position.set(dir*2,1.22,0);back.rotation.y=Math.PI/2;g.add(back);
  var top=new T3.Mesh(new T3.PlaneGeometry(2,7.32),nm);top.rotation.x=-Math.PI/2;top.rotation.z=Math.PI/2;top.position.set(dir*1,2.44,0);g.add(top);
  [-3.66,3.66].forEach(function(z){var sd=new T3.Mesh(new T3.PlaneGeometry(2,2.44),nm);sd.position.set(dir*1,1.22,z);g.add(sd)});
  g.position.set(dir*L/2,0,0);scene.add(g);nets.push({g:g,back:back,dir:dir})}
 goal(-1);goal(1);
 /* piłka */
 var ball=new T3.Mesh(new T3.SphereGeometry(BR,24,16),new T3.MeshStandardMaterial({map:ballTex(T3),roughness:.45}));ball.castShadow=true;scene.add(ball);
 var blobT=blobTex(T3),blobM=new T3.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,color:0x000000});
 var bsh=new T3.Mesh(new T3.CircleGeometry(.2,16),new T3.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35,depthWrite:false}));bsh.rotation.x=-Math.PI/2;scene.add(bsh);
 /* ---------- zawodnicy: jedna gładka siatka ze szkieletem (skinning) ---------- */
 var pkL=hexLum(pk.c1);
 var oc1=new T3.Color(oc.c1),oc2=new T3.Color(oc.c2);var oppNum=hexLum(oc.c1)>.6?'#111111':'#ffffff';
 var KIT={P:{sh:pk.c1,tr:pk.c2,num:pkL>.55?(hexLum(pk.c2)<.55?pk.c2:'#15171c'):(hexLum(pk.c2)>.6?pk.c2:'#ffffff')},O:{sh:oc.c1,tr:oc.c2,num:hexLum(oc.c1)>.55?(hexLum(oc.c2)<.55?oc.c2:'#15171c'):(hexLum(oc.c2)>.6?oc.c2:'#ffffff')}};
 function patOf(c){var t=TM[c];if(!t||!t.cr)return 0;if(t.cr.st)return 1;if(t.cr.s==='half')return 3;var h=PROCH.hash(c)%9;return h===1?4:h===4?5:h===6?2:0}
 KIT.P.pat=patOf(myC());KIT.O.pat=patOf(M.opp);function myC(){try{return window.SS.S().me||'POL'}catch(e){return 'POL'}}
 ['P','O'].forEach(function(k){var K=KIT[k],l=hexLum(K.sh);K.so=K.sh;K.sp=K.pat===0&&l>.8?K.tr:K.pat?(l<.5?K.sh:K.tr):l>.45?K.tr:'#'+new T3.Color(K.sh).multiplyScalar(.72).getHexString();if(!opts.club&&!M.kP&&k==='P'){K.sp=hexLum(K.sh)>.6?'#c8102e':'#f6f7fb';}});
 var blobG=new T3.PlaneGeometry(1.5,1.5),men=[],SC=1.1;
 /* herb i sponsor z przodu, nazwisko i numer z tyłu */
 var TX={};function crestDraw(x,code,cx,cy,r,done){var t=TM[code]||{c1:'#fff',c2:'#dc143c'};if(window.KMCREST&&t.cr){var i=new Image();i.onload=function(){x.drawImage(i,cx-r,cy-r*1.08,r*2,r*2.16);done()};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(KMCREST(code,t));return}
  x.save();x.beginPath();x.moveTo(cx-r*.85,cy-r);x.lineTo(cx+r*.85,cy-r);x.lineTo(cx+r*.85,cy+r*.2);x.quadraticCurveTo(cx+r*.8,cy+r*.8,cx,cy+r*1.1);x.quadraticCurveTo(cx-r*.8,cy+r*.8,cx-r*.85,cy+r*.2);x.closePath();x.fillStyle=t.c1;x.fill();x.clip();x.fillStyle=t.c2;x.fillRect(cx-r,cy+r*.05,2*r,r*1.2);x.restore();x.strokeStyle='#e8c35a';x.lineWidth=r*.12;x.stroke();x.font='400 '+Math.round(r*.72)+'px Anton,Impact,Arial';x.textAlign='center';x.textBaseline='middle';x.fillStyle=hexLum(t.c1)>.55?'#15171c':'#fff';x.fillText(code,cx,cy-r*.42)}
 function frontTex(code,ink,num){var k='f'+code+ink+num;if(TX[k])return TX[k];var c=cvs(256,256),x=c.getContext('2d'),t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.anisotropy=4;x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.font='400 50px Anton,Impact,Arial';x.fillText('QASTROD.PL',128,118);x.font='400 32px Anton,Impact,Arial';x.fillText(String(num),72,62);crestDraw(x,code,182,60,23,function(){t.needsUpdate=true});return TX[k]=t}
 function backTex(name,num,ink){var k='b'+name+num+ink;if(TX[k])return TX[k];var c=cvs(256,256),x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.font='400 34px Anton,Impact,Arial';var n=(name||'').toUpperCase();if(n)x.fillText(n,128,58,176);x.font='400 128px Anton,Impact,Arial';x.fillText(String(num),128,152);var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.anisotropy=4;return TX[k]=t}
 function mkPlayer(d,i){var k=KIT[d.t]||{},gk=d.slot==='GK',g=new T3.Group(),pl=d.t==='P'&&(!opts.club||(TM[myC()]&&!TM[myC()].cc)),lk,o;
  if(d.sp){lk=PROCH.look(d.sp+(M.opp||''),1);o=Object.assign(lk,d.sp==='ref'?{shirt:[pk.c1,pk.c2,oc.c1,oc.c2].some(function(c){var q=new T3.Color(c);return q.r>.75&&q.g>.6&&q.b<.45})?'#25d0c4':'#ffe14a',trim:'#15171c',shorts:'#15171c',socks:'#15171c',boot:'#15171c'}:{coach:1,shirt:'#1d2740',trim:d.t2||'#c8102e',shorts:'#f4f5f8',socks:'#1d2740',boot:'#14161c',hs:lk.hs==='moh'||lk.hs==='spike'?'short':lk.hs,L:{w:1.04,jaw:1,nose:.7,ear:1,face:1}})}
  else{var nm0=d.full||d.name||(d.t+d.slot+(d.num||i)+(d.t==='O'?M.opp:''));lk=PROCH.look(nm0,d.t==='P'?pl:!!(TM[M.opp]&&TM[M.opp].cr&&!TM[M.opp].cc));o=Object.assign(lk,gk?(d.t==='P'?{shirt:'#19c37d',trim:'#0d3b29',shorts:'#0d3b29',socks:'#19c37d',gk:1}:{shirt:'#ff8a1e',trim:'#3a1c02',shorts:'#2a1604',socks:'#ff8a1e',gk:1}):{shirt:k.sh,trim:k.tr,shorts:k.sp,socks:k.so,pat:k.pat,pc:k.tr,band:d.t==='P'&&i===5||d.t==='O'&&i===6?'#ffd02e':null})}
  o.lo=!o.coach;var ch=PROCH.make(o);ch.mesh.receiveShadow=!mob;if(ch.hair&&mob)ch.hair.castShadow=false;g.add(ch.mesh);var ink=gk?'#ffffff':k.num,m={g:g,B:ch.B,ch:ch,ink:ink,num:d.num,id:d.id,ph:Math.random()*6,yaw:d.t==='P'?Math.PI/2:-Math.PI/2,lab:null,labName:null,lsp:0,cs:Math.random()*5|0};
  if(!d.sp){var nmS=(d.name||'').replace(/^.*\s/,'');PROCH.decal(ch,frontTex(d.t==='P'?myC():M.opp,k.pat&&!gk?'#ffffff':ink,d.num),lk.L);m.nb=PROCH.decal(ch,backTex(nmS,d.num,k.pat&&!gk?'#ffffff':ink),lk.L,1);m.nm=nmS;m.ink2=k.pat&&!gk?'#ffffff':ink}
  var blob=new T3.Mesh(blobG,blobM);blob.rotation.x=-Math.PI/2;blob.position.y=.02;g.add(blob);g.scale.setScalar(SC*(.965+((PROCH.hash(d.name||i))%8)/100));scene.add(g);return m}
 function label(m,d,show){if(!show||!d.name){if(m.lab)m.lab.visible=false;return}
  if(m.labName!==d.name){if(m.lab){scene.remove(m.lab);m.lab.material.map.dispose()}var sp=new T3.Sprite(new T3.SpriteMaterial({map:labelTex(T3,d.name,d.t==='P'?'rgba(214,20,54,.95)':'rgba(8,14,32,.9)',d.num),depthTest:false,sizeAttenuation:false}));var ls=tall?.16:.11;sp.scale.set(ls,ls*.22,1);sp.renderOrder=10;scene.add(sp);m.lab=sp;m.labName=d.name}
  m.lab.visible=true;m.lab.position.set(m.g.position.x,2.28*SC,m.g.position.z)}
 /* konfetti */
 var CN=mob?120:240,conf=new T3.InstancedMesh(new T3.PlaneGeometry(.13,.08),new T3.MeshBasicMaterial({side:T3.DoubleSide}),CN);conf.visible=false;scene.add(conf);
 var cp=[];var dummy=new T3.Object3D();
 function confetti(x,z,cols){cp=[];for(var i=0;i<CN;i++){cp.push({x:x+(Math.random()-.5)*14,y:6+Math.random()*10,z:z+(Math.random()-.5)*14,vy:-(1.6+Math.random()*2),vx:(Math.random()-.5)*2,r:Math.random()*6});conf.setColorAt(i,new T3.Color(cols[i%cols.length]))}conf.instanceColor.needsUpdate=true;conf.visible=true}
 /* efekty kinowe */
 var PN=mob?60:120,puffs=[],ptx=puffTex(T3);for(var pi=0;pi<PN;pi++){var spm=new T3.Sprite(new T3.SpriteMaterial({map:ptx,transparent:true,depthWrite:false,opacity:0,color:SQ.rain?0xbcd0e8:0x4c7a35}));spm.visible=false;scene.add(spm);puffs.push({s:spm,t:9,life:1,vx:0,vy:0,vz:0,sc:1})}var pIdx=0;
 function puff(x,z,n,pow,y0){for(var k=0;k<n;k++){var p=puffs[pIdx++%PN];p.t=0;p.life=.5+Math.random()*.6;p.vx=(Math.random()-.5)*pow;p.vz=(Math.random()-.5)*pow;p.vy=Math.random()*pow*.6+.4;p.sc=.07+Math.random()*.13;p.s.position.set(x+(Math.random()-.5)*.4,(y0||.1),z+(Math.random()-.5)*.4);p.s.visible=true}}
 var TN=16,trail=[];for(var ti=0;ti<TN;ti++){var tsp=new T3.Sprite(new T3.SpriteMaterial({map:ptx,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,color:new T3.Color(0xffe9a8).multiplyScalar(1.6),opacity:0}));scene.add(tsp);trail.push(tsp)}var thist=[];
 var FWN=mob?1100:2800,fwG=new T3.BufferGeometry(),fwP=new Float32Array(FWN*3),fwC=new Float32Array(FWN*3),fw=[];for(var fi=0;fi<FWN;fi++){fw.push({x:0,y:-99,z:0,vx:0,vy:0,vz:0,t:9});fwP[fi*3+1]=-99}
 fwG.setAttribute('position',new T3.BufferAttribute(fwP,3));fwG.setAttribute('color',new T3.BufferAttribute(fwC,3));var fwM=new T3.PointsMaterial({size:mob?1.5:1.25,map:ptx,vertexColors:true,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,fog:false});var fwPts=new T3.Points(fwG,fwM);fwPts.frustumCulled=false;scene.add(fwPts);var fwI=0;
 function firework(x,y,z,cols){var n=mob?60:110;for(var k=0;k<n;k++){var p=fw[fwI++%FWN];var th=Math.random()*6.283,ph=Math.acos(2*Math.random()-1),sp=9+Math.random()*5;p.x=x;p.y=y;p.z=z;p.vx=Math.sin(ph)*Math.cos(th)*sp;p.vy=Math.cos(ph)*sp;p.vz=Math.sin(ph)*Math.sin(th)*sp;p.t=0;p.L=2.2;p.c=new T3.Color(cols[k%cols.length]).multiplyScalar(4)}}
 var fwOn=0,lastFwBan=null,fwQ=[],rk=[];
 /* rakiety startują z dołu kadru i wybuchają tam, gdzie akurat patrzy kamera */
 function fwAt(nx,ny,dd){return new T3.Vector3(nx,ny,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(dd).add(cam.position)}
 var FC=[['#ff3045','#ffd54a','#ffffff'],['#2fe07a','#ffffff','#ffd54a'],['#4aa8ff','#b98cff','#ffffff'],['#ff7ad9','#ffd54a','#ff3045'],['#ffd54a','#ff8a1e','#fff3b0']];
 function fire(){var n=mob?4:6;for(var k=0;k<n;k++){var x=-.78+1.56*(k+Math.random()*.7)/n,dd=opts.party?34+Math.random()*16:20+Math.random()*7;rk.push({t:-k*.13-Math.random()*.08,T:.55+Math.random()*.2,a:fwAt(x*.7,-1.05,dd),b:fwAt(x,(opts.party?.30:.12)+Math.random()*(opts.party?.55:.66),dd),c:FC[Math.random()*FC.length|0],s:dd/28})}crowdU.value=1}
 function spark(x,y,z,vx,vy,vz,c,k,life){var p=fw[fwI++%FWN];p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.t=2.2-life;p.L=life;p.c=new T3.Color(c).multiplyScalar(k)}
 function rockets(dt){for(var q=rk.length-1;q>=0;q--){var r=rk[q];r.t+=dt;if(r.t<0)continue;var k=Math.min(1,r.t/r.T),e=1-(1-k)*(1-k);tmp2.lerpVectors(r.a,r.b,e);for(var j=0;j<2;j++)spark(tmp2.x+(Math.random()-.5)*.15,tmp2.y,tmp2.z+(Math.random()-.5)*.15,(Math.random()-.5)*.8,-1.5,(Math.random()-.5)*.8,'#ffcf70',3,.55);
   if(k>=1){var n=mob?120:230,ring=Math.random()<.16;for(j=0;j<n;j++){var a=Math.random()*6.283,ph=ring?1.571+(Math.random()-.5)*.16:Math.acos(2*Math.random()-1),sp=(ring?6.4:3.2+Math.random()*3.4)*r.s;spark(r.b.x,r.b.y,r.b.z,Math.sin(ph)*Math.cos(a)*sp,(ring?Math.sin(ph)*Math.sin(a):Math.cos(ph))*sp+.8,(ring?Math.cos(ph):Math.sin(ph)*Math.sin(a))*sp,r.c[ring?0:j%r.c.length],5,1.5+Math.random()*.6)}rk.splice(q,1)}}}
 function fxTick3(V,dt){var b=V.ball;
  /* trawa i krople spod butów */
  V.dots.forEach(function(d,i){var m=men[i];if(!m)return;var kk=d.kick>0&&!(m.pk>0);if(kk)puff(m.g.position.x,m.g.position.z,6,3);m.pk=d.kick;
   if((d.slide||d.dv)&&Math.random()<.5)puff(m.g.position.x,m.g.position.z,2,2.4);if(d.fall&&d.fall<.4&&Math.random()<.5)puff(m.g.position.x,m.g.position.z,2,2);
   if(m.lsp>6&&Math.random()<dt*7)puff(m.g.position.x,m.g.position.z,1,.9)});
  puffs.forEach(function(p){if(p.t>=p.life){if(p.s.visible){p.s.visible=false}return}p.t+=dt;var k=p.t/p.life;p.s.position.x+=p.vx*dt;p.s.position.z+=p.vz*dt;p.s.position.y+=p.vy*dt;p.vy-=2.5*dt;if(p.s.position.y<.05)p.s.position.y=.05;var sc=p.sc*(1+k*2.2);p.s.scale.set(sc,sc,sc);p.s.material.opacity=.5*(1-k)});
  /* smuga piłki */
  var bp=ball.position,spd=Math.hypot(b.vx||0,b.vy||0,b.vz||0);thist.unshift([bp.x,bp.y,bp.z]);if(thist.length>TN)thist.pop();
  trail.forEach(function(t,k){var h=thist[k];if(!h||spd<11){t.material.opacity*=.8;return}t.position.set(h[0],h[1],h[2]);var f=1-k/TN;t.scale.set(.55*f+.1,.55*f+.1,1);t.material.opacity=.55*f*Math.min(1,(spd-11)/8)});
  crowdT.value+=dt;fgT.value+=dt;LED.forEach(function(t,i){t.offset.x+=dt*(i%2?.018:-.018)});if(R_rain)R_rain.material.uniforms.cx.value.set(cam.position.x*.75+R.sx*.25,0,cam.position.z*.6+R.sz*.4);crowdU.value+=((V.fx.banner?1:V.camMode==='shot'?.45:0)-crowdU.value)*Math.min(1,dt*3);
  rockets(dt);
  /* fajerwerki po golu */
  var bn=V.fx.banner;if(bn&&bn!==lastFwBan){lastFwBan=bn;fwOn=6.5;var gx=(bn.team==='P'?1:-1)*(L/2+12);var cl=bn.team==='P'?[pk.c1,pk.c2,'#ffd54a','#ffffff']:[oc.c1,oc.c2,'#ffd54a','#ffffff'];for(var q=0;q<6;q++)fwQ.push({t:.25+q*.38,x:gx+(Math.random()-.5)*10,y:30+Math.random()*16,z:(Math.random()-.5)*60,c:cl})}
  for(var qi=fwQ.length-1;qi>=0;qi--){fwQ[qi].t-=dt;if(fwQ[qi].t<=0){var f=fwQ[qi];firework(f.x,f.y,f.z,f.c);fwQ.splice(qi,1)}}
  if(fwOn>0)fwOn-=dt;if(fwOn>0||opts.party){for(var fi=0;fi<FWN;fi++){var p=fw[fi];if(p.t>2.2){if(fwP[fi*3+1]>-90){fwP[fi*3+1]=-99}continue}p.t+=dt;p.vx*=.985;p.vz*=.985;p.vy=p.vy*.985-4.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;fwP[fi*3]=p.x;fwP[fi*3+1]=p.y;fwP[fi*3+2]=p.z;var a=Math.max(0,Math.min(1,(2.2-p.t)/(p.L||2.2)));fwC[fi*3]=p.c.r*a;fwC[fi*3+1]=p.c.g*a;fwC[fi*3+2]=p.c.b*a}
  fwG.attributes.position.needsUpdate=true;fwG.attributes.color.needsUpdate=true}fwPts.visible=fwOn>0||!!opts.party;
  /* intro w stylu TV */
  if(introT>0){introT-=dt;var k2=1-introT/2.4;var ke=k2*k2*(3-2*k2);cam.position.set(lerp(-9,0,ke),lerp(16,12.5,ke),lerp(38,30,ke));cam.lookAt(lerp(-4,0,ke),lerp(3.5,.9,ke),lerp(-9,-1.5,ke));if(tall){cam.position.set(lerp(-27,-15,ke),lerp(19,13,ke),0);cam.lookAt(4,.4,0)}eIn.style.opacity=introT<.6?introT/.6:Math.min(1,k2*4);if(introT<=0){eIn.style.display='none';if(!opts.party){R.ib=1;R.ip=cam.position.clone();R.iq=cam.quaternion.clone()}camPos=cam.position.clone();lk=tall?new T3.Vector3(4,.4,0):new T3.Vector3(0,.9,-1.5)}}}
 /* nakładka DOM */
 var ov=document.createElement('div');ov.className='ss3-ov';ov.innerHTML='<div class="ss3-fade"></div><div class="ss3-flash"></div><div class="ss3-ban"><b></b><span></span></div><div class="ss3-big"></div><div class="ss3-card"><i></i><b></b><span>ŻÓŁTA KARTKA</span></div><div class="ss3-min"></div><button class="ss3-rep" data-a="skipRep">POWTÓRKA · pomiń ⏭</button><div class="ss3-intro"><small></small><b></b><i>vs</i><b></b><span></span></div>';wrap.appendChild(ov);
 var eFade=ov.querySelector('.ss3-fade'),eFlash=ov.querySelector('.ss3-flash'),eBan=ov.querySelector('.ss3-ban'),eBig=ov.querySelector('.ss3-big'),eRep=ov.querySelector('.ss3-rep');var eCard=ov.querySelector('.ss3-card'),eMin=ov.querySelector('.ss3-min');var eIn=ov.querySelector('.ss3-intro'),introT=0;try{var SSx=window.SS,me0=SSx.S().me,hm0=M.home||M.neutral;var bb=eIn.querySelectorAll('b');bb[0].textContent=SSx.tn(hm0?me0:M.opp);bb[1].textContent=SSx.tn(hm0?M.opp:me0);eIn.querySelector('small').textContent=M.stage||'MECZ';eIn.querySelector('span').textContent={noc:'Mecz przy jupiterach',zachod:'Zachód słońca nad stadionem',dzien:'Słoneczne popołudnie',deszcz:'Leje jak z cebra'}[KS];}catch(e){}introT=opts.noIntro?0:2.4;if(!introT)eIn.style.display='none';
 var shake=0,netK=0,netDir=1,lastBan=null,orb=0;
 function onResize(){var s2=size();renderer.setSize(s2[0],s2[1],false);if(comp){comp.setSize(s2[0],s2[1]);gradeP.uniforms.asp.value=s2[0]/s2[1];if(fxP)fxP.uniforms.resolution.value.set(1/(s2[0]*renderer.getPixelRatio()),1/(s2[1]*renderer.getPixelRatio()))}cam.aspect=s2[0]/s2[1];tall=s2[1]>s2[0]*1.05;cam.fov=tall?52:30;cam.updateProjectionMatrix()}
 onResize();var ro=window.ResizeObserver?new ResizeObserver(onResize):null;if(ro)ro.observe(wrap);else window.addEventListener('resize',onResize);
 var R={ok:true},camPos=null,tmp=new T3.Vector3(),tmp2=new T3.Vector3(),lk=null,REF=null,EX=[];
 var FM=new T3.Matrix4(),tM=new T3.Matrix4(),FR=new T3.Frustum(),sS=new T3.Sphere();var cV=new T3.Vector3(),lV=new T3.Vector3(),sT=new T3.Vector3(),sC=new T3.Vector3();
 function soft(c,t,v,st,dt,mx){if(!dt)return;var o=2/st,x=o*dt,e=1/(1+x+.48*x*x+.235*x*x*x);sC.copy(c).sub(t);var m=mx*st,l=sC.length();if(l>m)sC.multiplyScalar(m/l);sT.copy(sC).multiplyScalar(o).add(v).multiplyScalar(dt);var gx=c.x-sC.x,gy=c.y-sC.y,gz=c.z-sC.z;v.addScaledVector(sT,-o).multiplyScalar(e);c.set(gx+(sC.x+sT.x)*e,gy+(sC.y+sT.y)*e,gz+(sC.z+sT.z)*e)}
 function soft1(o,k,vk,t,st,dt){if(!dt)return;var w=2/st,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=o[k]-t,q=(o[vk]+w*c)*dt;o[vk]=(o[vk]-w*q)*e;o[k]=t+(c+q)*e}
 function ease(v){return v<0?0:v>1?1:v}
 /* automatyczna jakość: gdy telefon nie wyrabia, gra sama schodzi z efektów */
 var qT=0,qN=0,qL=0,qS=0;function autoQ(){var n=performance.now(),d=n-qL;qL=n;if(d>400||introT>0)return;qT+=d;qN++;if(qN<45)return;var fps=1000*qN/qT;qT=qN=0;if(fps>=(qS<2?50:38)||qS>=4)return;if(qS>1&&qF&&fps<33&&fps<qF*1.08){qS=9;return}qF=fps;qSet(qS+1)}
 var qF=0;function qSet(k){qS=k;try{sessionStorage.setItem('qastrod_q',k)}catch(e){}
  if(k>=2){if(bloomP)bloomP.enabled=false;if(fxP)fxP.enabled=false}if(k>=3){renderer.shadowMap.autoUpdate=false;sun.castShadow=false}if(k>=1){var r=k>=4?.75:k>=3?.9:mob?1.15:1;if(renderer.getPixelRatio()>r){renderer.setPixelRatio(r);if(comp)comp.setPixelRatio(r);onResize()}}}
 try{var q0=+sessionStorage.getItem('qastrod_q');if(q0>0&&q0<5)qSet(q0)}catch(e){}
 R.fire=fire;R.intro=function(){return introT>0};R.frame=function(V,dt){dt=dt||0;if(opts.party)fwOn=1;autoQ();
  if(!REF){REF={t:'R',sp:'ref',slot:'REF',id:'ref',x:L/2,y:W/2-6,vx:0,vy:0,num:0};EX=[REF];if(!mob)EX.push({t:'R',sp:'ln',slot:'AR',id:'ln',x:L/2,y:-1.6,vx:0,vy:0,num:0,ref:1});if(opts.coach!==false)EX.push({t:'R',sp:'coach',slot:'CO',id:'coach',x:L/2-9,y:-2.9,vx:0,vy:0,num:0,co:1});if(EX[1]&&EX[1].sp==='ln')EX[1].sp='ref';if(EX[1]&&EX[1].slot==='AR')EX[1].ln=1}
  if(dt)EX.forEach(function(e){var b0=V.ball,tx,ty,ms=5.6;if(e.co){tx=L/2-9+Math.sin(crowdT.value*.35)*3.2;ty=-2.9;ms=1.3;e.cele=V.hl&&V.hl.scored&&V.hl.t==='P'?1:0}else if(e.ln){tx=clamp(b0.x,4,L-4);ty=-1.5;ms=6.4}else{tx=clamp(b0.x+(V.poss==='P'?-7:7),12,L-12);ty=clamp(b0.y>15?b0.y-10:b0.y+9,5,W-14)}var dx=tx-e.x,dy=ty-e.y,q=Math.hypot(dx,dy),v=q>1.2?Math.min(ms,q*.8):0,k=Math.min(1,dt*3.2);e.vx+=((q?dx/q*v:0)-e.vx)*k;e.vy+=((q?dy/q*v:0)-e.vy)*k;e.x+=e.vx*dt;e.y+=e.vy*dt;if(q>30){e.x=tx;e.y=ty}});
  var DD=V.dots.concat(EX);if(!men.length)DD.forEach(function(d,i){men.push(mkPlayer(d,i))});
  var b=V.ball,bx=b.x-L/2,bz=b.y-W/2;
  DD.forEach(function(d,i){var m=men[i];if(m.id!==d.id){scene.remove(m.g);if(m.lab)scene.remove(m.lab);var om=m;m=men[i]=mkPlayer(d,i);m.yaw=om.yaw;m.ph=om.ph}var B=m.B;if(d.tackle>(m.ltk||0)+.01)m.tk0=d.tackle;m.ltk=d.tackle||0;if(m.nb&&m.num!==d.num){m.num=d.num;m.nb.material.map=backTex(m.nm,d.num,m.ink2)}var x=d.x-L/2,z=d.y-W/2;var sp=Math.hypot(d.vx,d.vy);m.lsp+=(sp-m.lsp)*Math.min(1,dt*8);sp=m.lsp;
   m.g.position.set(x,0,z);var faceBall=(d.slot==='GK'&&b.owner!==d)||(d.t!==V.poss&&sp<4.5&&!d.task);var ty=(sp>.8&&!faceBall)?Math.atan2(d.vx,d.vy):Math.atan2(bx-x,bz-z);var dy=ty-m.yaw;while(dy>Math.PI)dy-=6.283;while(dy<-Math.PI)dy+=6.283;if(!d.fall&&!d.slide){m.yv=(m.yv||0)+(clamp(dy*(sp>3?8:5.5),-9,9)-(m.yv||0))*Math.min(1,dt*12);m.yaw+=m.yv*dt}m.g.rotation.y=m.yaw;
   var busy=d.fall||d.slide,amp=busy?0:clamp(sp/7,0,1),spr=busy?0:clamp((sp-5)/3,0,1),an=dt*(V.replay?.5:(V.ts||1)),ac=dt?(sp-(m.osp||0))/dt:0;m.osp=sp;m.acc=(m.acc||0)+(clamp(ac,-14,14)-(m.acc||0))*Math.min(1,dt*5);m.trn=(m.trn||0)+(clamp(dy*5,-1,1)-(m.trn||0))*Math.min(1,dt*5);
   /* kierunek ruchu względem tułowia: krok odstawny i cofanie zamiast ślizgania */
   var rel=sp>.4?Math.atan2(d.vx,d.vy)-m.yaw:0;while(rel>Math.PI)rel-=6.283;while(rel<-Math.PI)rel+=6.283;var back=Math.abs(rel)>1.9?-1:1;if(back<0)rel+=rel>0?-Math.PI:Math.PI;m.rel=(m.rel||0)+(clamp(rel,-.95,.95)-(m.rel||0))*Math.min(1,dt*7);m.bk=(m.bk==null?1:m.bk)+(back-(m.bk==null?1:m.bk))*Math.min(1,dt*7);
   var go=busy?0:clamp(sp/1.6,0,1),w=clamp((sp-2.1)/2.6,0,1),str=lerp(clamp(sp/2.2,.35,1),clamp(.66+sp*.066,.75,1.2),w);
   m.ph+=an*6.283*(sp<.4?.5:(lerp(.62+.42*sp,.95+.205*sp,w)))*(m.bk<0?-1:1);var c1=m.ph/6.283,sw=Math.sin(m.ph),cw=Math.cos(m.ph);
   function leg(c){return[lerp(gait(GAIT.wh,c),gait(GAIT.rh,c),w)*str*go,lerp(gait(GAIT.wk,c),gait(GAIT.rk,c),w)*lerp(1,str,.6)*go+.05,lerp(gait(GAIT.wa,c),gait(GAIT.ra,c),w)*go]}
   var lL=leg(c1),lR=leg(c1+.5),LN=clamp(m.acc*.020*m.bk+(.05*w+.11*spr)*go,-.24,.34);
   /* wysokość bioder wynika z ustawienia nóg: noga podporowa dotyka murawy, w biegu dochodzi faza lotu */
   var fL=.93-.42*Math.cos(lL[0])-.42*Math.cos(lL[0]-lL[1]),fR=.93-.42*Math.cos(lR[0])-.42*Math.cos(lR[0]-lR[1]),air=Math.max(0,Math.sin((c1*2-.76)*6.283));
   B.root.position.set(sw*.018*go,-(Math.min(fL,fR)-.09)*.92+air*.075*w*go,0);B.root.scale.set(1,1,1);B.root.rotation.set(LN*.62,0,-m.trn*.20*amp);
   B.hips.rotation.set(0,m.rel*go*.75-sw*.10*go*(1+w),sw*.05*go);B.spine.rotation.set(LN*.35,-m.rel*go*.45+sw*.12*go*(1+.6*w),-sw*.04*go);B.chest.rotation.set(.03*go,-m.rel*go*.3+sw*.10*go*(1+.6*w),-sw*.02*go);
   B.neck.rotation.set(-LN*.45,0,0);B.head.rotation.set(-LN*.4+Math.sin(m.ph*2-1.1)*.035*go,0,Math.sin(m.ph-.6)*.035*go);
   B.thighL.rotation.set(-lL[0],0,.02);B.thighR.rotation.set(-lR[0],0,-.02);B.shinL.rotation.set(lL[1],0,0);B.shinR.rotation.set(lR[1],0,0);B.footL.rotation.set(lL[2],0,0);B.footR.rotation.set(lR[2],0,0);
   var aa=lerp(.62,1.02,w)*go;B.uarmL.rotation.set(-(lR[0]-.14*go)*aa+.08*w*go,.10*w*go,.10+.08*go);B.uarmR.rotation.set(-(lL[0]-.14*go)*aa+.08*w*go,-.10*w*go,-.10-.08*go);
   B.farmL.rotation.set(-.26-lerp(.22,1.22,w)*go-lR[0]*.32*go,0,0);B.farmR.rotation.set(-.26-lerp(.22,1.22,w)*go-lL[0]*.32*go,0,0);
   /* głowa śledzi piłkę */
   var hy0=Math.atan2(bx-x,bz-z)-m.yaw;while(hy0>Math.PI)hy0-=6.283;while(hy0<-Math.PI)hy0+=6.283;m.hy=(m.hy||0)+(clamp(hy0,-1.05,1.05)*.75-(m.hy||0))*Math.min(1,dt*6);B.head.rotation.y=m.hy;B.neck.rotation.y=m.hy*.25;B.head.rotation.x-=clamp((b.z-1.5)*.10,0,.4);
   if(sp<.7&&!busy){var br=Math.sin(m.ph*.45)*.03,ws=Math.sin(m.ph*.31+i*2);B.hips.rotation.z=ws*.05;B.spine.rotation.z=-ws*.05;B.root.position.x=ws*.03;B.root.position.y=Math.abs(Math.sin(m.ph*.45))*.025;B.spine.rotation.x=.03+br;B.uarmL.rotation.z=.13;B.uarmR.rotation.z=-.13;B.farmL.rotation.x=-.28;B.farmR.rotation.x=-.28;B.thighL.rotation.z=.07;B.thighR.rotation.z=-.07;if(d.co){B.uarmL.rotation.set(-.55,0,.12);B.uarmR.rotation.set(-.55,0,-.12);B.farmL.rotation.set(-1.5,0,-.75);B.farmR.rotation.set(-1.5,0,.75)}}
   /* kopnięcie prawą nogą */
   if(d.kick>0){var kt=clamp(1-d.kick/.5,0,1),sg=function(a,b){var v=clamp((kt-a)/(b-a),0,1);return v*v*(3-2*v)},wd=sg(0,.26),hit=sg(.26,.46),rec=sg(.68,1);
    B.thighR.rotation.set(lerp(lerp(0,1.0,wd),-1.45,hit)*(1-rec),0,.05);B.shinR.rotation.x=lerp(lerp(lerp(.1,1.75,wd),.05,sg(.32,.44)),.35,rec);B.footR.rotation.x=.5*wd*(1-rec);
    B.thighL.rotation.set(-.12*wd,0,-.05);B.shinL.rotation.x=.3*wd*(1-.5*rec);B.hips.rotation.y=lerp(.32*wd,-.38,hit)*(1-rec);B.spine.rotation.set(lerp(-.16*wd,.28,hit)*(1-rec),lerp(-.25*wd,.35,hit)*(1-rec),0);
    B.uarmL.rotation.set(lerp(-.5*wd,.7,hit)*(1-rec),0,lerp(.95*wd,.6,hit)*(1-rec)+.1);B.uarmR.rotation.set(lerp(.6*wd,-.7,hit)*(1-rec),0,-lerp(.55*wd,.5,hit)*(1-rec)-.1);B.farmL.rotation.x=-.35;B.farmR.rotation.x=-.5;B.root.rotation.set(-.10*wd*(1-hit),0,0);B.root.position.y=.07*Math.sin(clamp((kt-.4)/.35,0,1)*Math.PI)}
   if(d.head>0){var hk=clamp(1-d.head/.7,0,1);if(!d.wall){var gyw=(d.t==='P'?1:-1)*Math.PI/2,dgy=gyw-m.yaw;while(dgy>Math.PI)dgy-=6.283;while(dgy<-Math.PI)dgy+=6.283;m.yaw+=dgy*Math.min(1,dt*9);m.g.rotation.y=m.yaw}B.head.rotation.y=B.neck.rotation.y=0;var air=Math.sin(hk*Math.PI);B.root.position.y=air*.62;var arch=hk<.42?-.55*Math.sin(hk/.42*1.571):hk<.62?lerp(-.55,.62,(hk-.42)/.2):lerp(.62,.05,(hk-.62)/.38);B.spine.rotation.x=arch*.8;B.chest.rotation.x=arch*.5;B.neck.rotation.x=arch*.6;B.head.rotation.x=arch*.5;B.uarmL.rotation.set(-.6*air,0,.6+.8*air);B.uarmR.rotation.set(-.6*air,0,-.6-.8*air);B.farmL.rotation.x=-.9;B.farmR.rotation.x=-.9;B.thighL.rotation.x=-.5*air;B.thighR.rotation.x=-.2*air;B.shinL.rotation.x=1.1*air;B.shinR.rotation.x=1.3*air}
   /* wślizg albo wypad do odbioru */
   if(d.slide){var sk0=Math.min(1,((m.tk0||1.6)-d.tackle)/.3),sk=sk0*sk0*(3-2*sk0)*Math.min(1,d.tackle/.5),rs=-.95*sk;B.root.rotation.x=rs;var hy=lerp(HY,.26,sk);B.root.position.z=-HY*Math.sin(rs);B.root.position.y=hy-HY*Math.cos(rs);B.thighR.rotation.set(-.55*sk,0,0);B.shinR.rotation.x=.05;B.footR.rotation.x=-.4*sk;B.thighL.rotation.set(-.1*sk,0,-.15*sk);B.shinL.rotation.x=1.5*sk;B.spine.rotation.set(.55*sk,0,0);B.neck.rotation.x=.25*sk;B.uarmL.rotation.set(.9*sk,0,.35);B.farmL.rotation.x=-.1;B.uarmR.rotation.set(-.3,0,-.9*sk)}
   else if(d.tackle>0){var tq=Math.sin(clamp(1-d.tackle/(m.tk0||.5),0,1)*Math.PI);B.thighR.rotation.x=lerp(B.thighR.rotation.x,-.85,tq);B.shinR.rotation.x=lerp(B.shinR.rotation.x,.15,tq);B.thighL.rotation.x=lerp(B.thighL.rotation.x,.3,tq);B.shinL.rotation.x=lerp(B.shinL.rotation.x,.7,tq);B.spine.rotation.x=lerp(B.spine.rotation.x,.25,tq);B.root.position.y-=.1*tq;B.uarmL.rotation.z=lerp(B.uarmL.rotation.z,.5,tq);B.uarmR.rotation.z=lerp(B.uarmR.rotation.z,-.4,tq)}
   if(d.trip>0){var tp=Math.sin(clamp(d.trip/.5,0,1)*Math.PI);B.root.rotation.x+=.34*tp;B.root.position.y-=.05*tp;B.uarmL.rotation.set(-.9*tp,0,.9*tp);B.uarmR.rotation.set(-.6*tp,0,-1*tp)}
   /* upadek po faulu */
   if(d.fall){var t1=Math.min(1,d.fall/.3),t2=clamp((d.fall-.2)/.55,0,1),rf=1.38*t2*t2*(3-2*t2);B.root.rotation.x=rf;var hy2=Math.max(.2,HY*Math.cos(rf)-.15*t1*(1-t2))+.08*Math.sin(t2*Math.PI);B.root.position.z=.3*t2-HY*Math.sin(rf);B.root.position.y=hy2-HY*Math.cos(rf);B.thighL.rotation.set(-.5*t1*(1-t2)+.05,0,-.08);B.shinL.rotation.x=.9*t1*(1-t2)+.15*t2;B.thighR.rotation.set(.35*t1,0,.08);B.shinR.rotation.x=.7*t1*(1-t2)+.5*t2;B.spine.rotation.set(-.15*t2,0,0);B.neck.rotation.x=-.5*t2;B.head.rotation.x=-.2*t2;B.uarmL.rotation.set(-.7*t1-.9*t2,0,.35);B.uarmR.rotation.set(-.7*t1-.9*t2,0,-.35);B.farmL.rotation.x=-.9*t2;B.farmR.rotation.x=-.9*t2}
   /* radość po golu */
   if(d.cele){var ph=m.ph,lead=V.hl&&V.hl.shooter===d,cs=lead?m.cs:6+i%3;m.ct=(m.ct||0)+dt;B.farmL.rotation.x=-.2;B.farmR.rotation.x=-.2;var kt0=m.ct;
    if(cs===0){/* wślizg na kolanach */var sl=clamp(kt0*2.6,0,1);B.root.position.y=-.44*sl;B.thighL.rotation.x=.25*sl;B.thighR.rotation.x=.25*sl;B.shinL.rotation.x=1.95*sl;B.shinR.rotation.x=1.95*sl;B.spine.rotation.x=-.28*sl;B.neck.rotation.x=-.3*sl;B.uarmL.rotation.set(-.3,0,1.35+.12*Math.sin(kt0*9));B.uarmR.rotation.set(-.3,0,-1.35-.12*Math.sin(kt0*9));B.farmL.rotation.x=-.5;B.farmR.rotation.x=-.5}
    else if(cs===1){/* wyskok z obrotem i ręce w dół */var c1_=(kt0%2.6)/2.6,jp=c1_<.28?Math.sin(c1_/.28*Math.PI):0;m.g.rotation.y+=c1_<.28?6.283*(c1_/.28):0;B.root.position.y=jp*.75;if(c1_<.28){B.uarmL.rotation.set(-2.4*jp,0,.5);B.uarmR.rotation.set(-2.4*jp,0,-.5);B.thighL.rotation.x=-.6*jp;B.shinL.rotation.x=1.1*jp}else{B.uarmL.rotation.set(.35,0,.62);B.uarmR.rotation.set(.35,0,-.62);B.farmL.rotation.x=-.05;B.farmR.rotation.x=-.05;B.thighL.rotation.z=.32;B.thighR.rotation.z=-.32;B.chest.rotation.x=-.2;B.head.rotation.x=-.12;B.root.position.y=-.05}}
    else if(cs===2){/* samolot */B.uarmL.rotation.set(0,0,1.5);B.uarmR.rotation.set(0,0,-1.5);B.farmL.rotation.x=0;B.farmR.rotation.x=0;B.spine.rotation.z=Math.sin(kt0*2.6)*.42;B.root.rotation.z=Math.sin(kt0*2.6)*.16}
    else if(cs===3){/* palce w niebo */B.uarmL.rotation.set(-2.85,0,.28);B.uarmR.rotation.set(-2.85,0,-.28);B.farmL.rotation.x=-.05;B.farmR.rotation.x=-.05;B.neck.rotation.x=-.35;B.head.rotation.x=-.35;B.chest.rotation.x=-.12}
    else if(cs===4){/* całuje herb, potem pięść w górę */var hb=Math.sin(kt0*2.2)>0;B.uarmL.rotation.set(hb?-2.6:-.9,0,hb?.35:-.15);B.farmL.rotation.set(hb?-.9:-2.0,0,hb?0:-.5);B.uarmR.rotation.set(hb?-2.6:-.9,0,hb?-.35:.15);B.farmR.rotation.set(hb?-.9:-2.0,0,hb?0:.5);B.root.position.y=Math.abs(Math.sin(kt0*5))*.10}
    else if(cs===6||d.co){B.uarmL.rotation.set(0,0,2.7);B.uarmR.rotation.set(0,0,-2.7);B.farmL.rotation.x=-.3;B.farmR.rotation.x=-.3;B.root.position.y=Math.abs(Math.sin(ph*1.2))*.32}else if(cs===7){B.uarmL.rotation.set(-1.4,0,.5);B.uarmR.rotation.set(-1.4,0,-.5);B.farmL.rotation.x=-.4;B.farmR.rotation.x=-.4;B.root.position.y=Math.abs(Math.sin(ph))*.12}else{B.uarmL.rotation.set(-2.5,0,.3);B.uarmR.rotation.set(-2.5,0,-.3);B.farmL.rotation.x=-.9;B.farmR.rotation.x=-.9;B.root.position.y=Math.abs(Math.sin(ph))*.22}}
   else m.ct=0;
   
   if(d.touch>0&&!d.kick){var tq=Math.sin((1-d.touch/.22)*Math.PI);B.thighR.rotation.x=-.5*tq;B.shinR.rotation.x=.25+.35*tq}
   if(0){var wv=Math.sin(m.ph*.9);B.uarmR.rotation.set(.12*wv,0,-2.35+.22*wv);B.farmR.rotation.set(-.1,0,-.12*wv);if(d.cele){B.uarmL.rotation.set(-1.9+.5*wv,0,.5);B.farmL.rotation.x=-1.3;B.root.position.y=Math.abs(wv)*.22;B.head.rotation.x=-.18}}
   if(d.slot==='GK'&&!d.dv&&!d.hold&&V.hl&&V.hl.stage==='shot'&&V.hl.gk===d){B.root.position.y=-.13+Math.abs(Math.sin(m.ph*1.5))*.04;B.thighL.rotation.set(-.4,0,-.12);B.thighR.rotation.set(-.4,0,.12);B.shinL.rotation.x=.75;B.shinR.rotation.x=.75;B.spine.rotation.x=.35;B.uarmL.rotation.set(-.5,0,.55);B.uarmR.rotation.set(-.5,0,-.55);B.farmL.rotation.x=-.5;B.farmR.rotation.x=-.5}
   if(d.hold&&!d.dv){B.uarmL.rotation.set(-1.25,0,-.15);B.uarmR.rotation.set(-1.25,0,.15);B.farmL.rotation.x=-.6;B.farmR.rotation.x=-.6}
   /* bramkarz: parada */
   if(d.dv){var v=d.dv,p=v.p||{ox:0,oy:0,th:0,ar:0,cr:0,fw:0},sd=d.t==='P'?1:-1,fy=sd*Math.PI/2,gs=m.g.scale.x;m.yaw=fy;m.g.rotation.y=fy;m.lsp=0;var cr=p.cr||0;
    B.root.scale.set(1,1,1);B.root.rotation.set(0,0,p.th*sd);B.root.position.set(-sd*p.ox/gs,p.oy/gs-.25*cr*Math.cos(p.th),0);
    B.hips.rotation.set(0,0,0);B.chest.rotation.set(0,0,0);B.spine.rotation.set(.45*cr*(1-p.ar),0,-p.th*sd*.10*p.ar);B.neck.rotation.set(-.1,0,0);B.head.rotation.set(-.12,0,-p.th*sd*.25*p.ar);
    var ld=p.th*sd>0?1:-1;B.thighL.rotation.set(-.75*cr-.15*p.ar,0,.12+(ld<0?.35:0)*p.ar);B.thighR.rotation.set(-.75*cr-.15*p.ar,0,-.12-(ld>0?.35:0)*p.ar);B.shinL.rotation.set(1.3*cr+.35*p.ar,0,0);B.shinR.rotation.set(1.3*cr+.2*p.ar,0,0);B.footL.rotation.set(.5*p.ar,0,0);B.footR.rotation.set(.5*p.ar,0,0);
    var az=lerp(.75,3.38,p.ar);B.uarmL.rotation.set(-.5*(1-p.ar),0,az);B.uarmR.rotation.set(-.5*(1-p.ar),0,-az);B.farmL.rotation.set(-.3*(1-p.ar),0,.18*p.ar);B.farmR.rotation.set(-.3*(1-p.ar),0,-.18*p.ar);
    if(p.fw){var fh=clamp(((p.fh||1)/gs-1.44+.25*cr)/.52,-1,1),ax=-(Math.PI/2+Math.asin(fh))*p.fw;B.uarmL.rotation.set(ax,0,-.42*p.fw+.2);B.uarmR.rotation.set(ax,0,.42*p.fw-.2);B.farmL.rotation.set(-.15,0,-.3*p.fw);B.farmR.rotation.set(-.15,0,.3*p.fw)}}
   if(V.hl&&V.hl.scored&&!d.cele&&d.t!==V.hl.t&&!d.dv){B.head.rotation.x=.42;B.neck.rotation.x=.2;B.spine.rotation.x=.22;B.uarmL.rotation.z=.12;B.uarmR.rotation.z=-.12}
   var sk1=dt&&m.pr?1-Math.exp(-dt*(d.dv?34:d.kick>0||d.head>0?30:sp>.7&&!busy&&!d.cele&&!(d.tackle>0)?34:13)):1;m.pr=m.pr||{};for(var bn in B){var rr2=B[bn].rotation,o3=m.pr[bn];if(!o3){m.pr[bn]=[rr2.x,rr2.y,rr2.z];continue}if(sk1<1&&!(d.dv&&bn==='root')){o3[0]+=(rr2.x-o3[0])*sk1;o3[1]+=(rr2.y-o3[1])*sk1;o3[2]+=(rr2.z-o3[2])*sk1;rr2.set(o3[0],o3[1],o3[2])}else{o3[0]=rr2.x;o3[1]=rr2.y;o3[2]=rr2.z}}
   if(!d.sp)label(m,d,V.focus.indexOf(d)>=0)});
  ball.position.set(bx,BR+b.z,bz);var bv=dt?Math.hypot(b.x-(R.lbx||b.x),b.y-(R.lby||b.y))/dt:0;if(bv>.01&&bv<60&&dt&&R.lbx!=null){var ang=Math.atan2(b.y-R.lby,b.x-R.lbx);ball.rotateOnWorldAxis(tmp.set(Math.sin(ang),0,-Math.cos(ang)).normalize(),-Math.min(bv*dt/BR,.9))}R.lbx=b.x;R.lby=b.y;
  bsh.position.set(bx,.012,bz);var hs=clamp(1-b.z/6,.3,1);bsh.scale.set(hs,hs,hs);bsh.material.opacity=.38*hs;
  if(!R.ring){R.ring=new T3.Mesh(new T3.RingGeometry(.36,.46,40),new T3.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.8,depthWrite:false,fog:false,toneMapped:false}));R.ring.rotation.x=-Math.PI/2;R.ring.renderOrder=3;scene.add(R.ring)}var bd_=camPos?camPos.distanceTo(ball.position):30,bk=clamp(bd_*(tall?1.3:1)/34,1,tall?1.5:1.32);ball.scale.setScalar(bk);ball.position.y=BR*bk+b.z;R.ring.position.set(bx,.03,bz);R.ring.scale.setScalar(bk*(1+Math.min(b.z,6)*.07));R.ring.material.opacity=.55*clamp(1-b.z/9,.35,1);R.ring.visible=!opts.party&&V.camMode!=='celebrate'&&!b.inNet;
  /* gol: siatka, konfetti, wstrząs */
  var f=V.fx;if(f.banner&&f.banner!==lastBan){lastBan=f.banner;netK=1;netDir=f.banner.team==='P'?1:-1;shake=1;var cl=f.banner.team==='P'?[new T3.Color(pk.c1).getHex(),new T3.Color(pk.c2).getHex()]:[oc1.getHex(),oc2.getHex()];confetti(netDir*(L/2-9),0,cl)}
  nets.forEach(function(n){var gx0=n.dir*L/2,inside=(bx-gx0)*n.dir>.5&&Math.abs(bz)<3.7&&b.z<2.5;if(inside&&!n.in){n.in=1;n.hz=bz;n.hy=b.z+.2;n.t=0}if(!inside&&n.in&&(bx-gx0)*n.dir<0)n.in=0;if(n.t==null)return;n.t+=dt;var a=n.back.geometry.attributes.position,am=.95*Math.exp(-n.t*1.7)*Math.cos(n.t*9),am2=.16*Math.exp(-n.t*1.1);for(var i=0;i<a.count;i++){var lx=a.getX(i),ly=a.getY(i)+1.22,wz=-lx,dd=(wz-n.hz)*(wz-n.hz)+(ly-n.hy)*(ly-n.hy),pin=Math.min(1,ly*1.5)*Math.min(1,(2.44-ly)*2.2);a.setZ(i,n.dir*(am*Math.exp(-dd/1.1)+am2*Math.sin(n.t*11+wz*2+ly*3))*pin)}a.needsUpdate=true;if(n.t>4)n.t=null});
  if(conf.visible&&!f.banner&&(V.gap||f.fade>.7||(V.hl&&!V.hl.scored)))conf.visible=false;if(conf.visible){var alive=0;cp.forEach(function(p,i){p.y+=p.vy*dt;p.x+=p.vx*dt;p.r+=dt*5;if(p.y>0)alive++;dummy.position.set(p.x,Math.max(0,p.y),p.z);dummy.rotation.set(p.r,p.r*.7,0);dummy.updateMatrix();conf.setMatrixAt(i,dummy.matrix)});conf.instanceMatrix.needsUpdate=true;if(!alive)conf.visible=false}
  /* kamera: TV z boku (poziomo) albo zza bramki (pionowo) */
  /* REŻYSER: najpierw ustala, CO jest ważne (piłka, zawodnik, bramka), potem liczy kadr, w którym to wszystko się mieści */
  var mode=V.camMode,H=V.hl,pts=[],aD=H&&(tall||!(H.pre&&H.pre.length))?(H.t==='O'?-1:1):(V.poss==='O'?-1:1),gX=aD*L/2,cs=1,psi,th,minD=19,st=.8,sm;
  function pt(x,y,z,r){r=r||0;pts.push([x-r,y,z],[x+r,y,z]);if(r)pts.push([x,y,z-r],[x,y,z+r])}
  function man(d,r){if(!d)return;var x=d.x-L/2,z=d.y-W/2;pt(x,0,z,r||1.1);pt(x,2.9,z,.5)}
  function goalP(g,d){pt(g,0,-3.9);pt(g,0,3.9);pt(g,2.7,-3.9);pt(g,2.7,3.9);if(d)pt(g-aD*d,0,0)}
  var bY=b.z+BR,far=Math.abs(gX-bx),shotOn=H&&(H.stage==='shot'||H.stage==='after')&&!H.foulCam&&H.stage!=='foul',scn='gra';
  if(mode==='replay'&&V.replay){var rp=V.replay;aD=rp.tm==='O'?-1:1;gX=aD*L/2;scn='powt';psi=.62;th=.15;st=.6;minD=15;goalP(gX);pt(clamp(bx,-L/2-1,L/2+1),Math.min(bY,4),clamp(bz,-W/2,W/2),.8);if(Math.abs(rp.sh.x-L/2-gX)<27)man(rp.sh)}
  else if(H&&H.pair&&(H.foulCam||H.stage==='foul')){scn='faul';psi=.25;th=.24;minD=17;st=.85;if(!H.fp||H.fpc!==H.stage){H.fp=[(H.pair[0].x+H.pair[1].x)/2-L/2+aD*2,(H.pair[0].y+H.pair[1].y)/2-W/2];H.fpc=H.stage}pt(H.fp[0],0,H.fp[1],3.6);pt(H.fp[0],3,H.fp[1],2)}
  else if(mode==='celebrate'&&H&&H.shooter){scn='gol';psi=.3;th=.2;minD=18;st=1.05;man(H.shooter,2.8)}
  else if(H&&H.v==='pen'&&!H.pro){scn='karny';psi=1.02;th=.20;minD=15;goalP(gX);pt(gX-aD*11,0,0,.6);if(H.stage!=='after')man(H.shooter,1.2);if(shotOn)pt(clamp(bx,-L/2-2,L/2+2),Math.min(bY,4),clamp(bz,-9,9))}
  else if(H&&H.crn!=null||H&&H.cornerReady){cs=H.side;var fl=!H.setp;if(!fl){scn='rog1';psi=.30;th=.20;minD=11;man(H.taker,1.1);pt(gX-aD*.5,0,H.side*(W/2-.6),.7);pt(gX-aD*7,1.2,H.side*13,0);pt(bx,0,bz,.8)}else{scn='rog2';psi=.62;th=.33;minD=19;st=.72;goalP(gX);if(!shotOn){pt(clamp(bx,-L/2-1,L/2+1),Math.min(bY,5),bz,.6)}man(H.shooter);if(shotOn)pt(clamp(bx,-L/2-2,L/2+2),Math.min(bY,4.5),clamp(bz,-15,15),.4)}}
  else if(H&&H.v==='fk'&&!H.pro){scn='wolny';psi=.95;th=.25;minD=18;goalP(gX);if(H.stage!=='after')man(H.shooter,1.2);if(H.stage==='build')pt(bx,0,bz,.6);if(shotOn)pt(clamp(bx,-L/2-2,L/2+2),Math.min(bY,4.5),clamp(bz,-14,14))}
  else{
   /* gra: im bliżej bramki, tym bardziej kadr patrzy na bramkę */
   var kx=clamp((40-far)/22,0,1);if(shotOn)kx=1;kx=kx*kx*(3-2*kx);var ks=kx*aD;R.kx=R.kx==null?ks:R.kx+(ks-R.kx)*(1-Math.exp(-dt*1.1));kx=Math.abs(R.kx);psi=.55*R.kx*aD;th=lerp(.36,.27,kx);minD=lerp(33,25,kx);
   if(shotOn){scn='strzal';st=.66;goalP(gX);if(H.stage==='shot'||(H.after>1.2&&!H.scored))man(H.shooter);if(H.blocker)man(H.blocker);pt(clamp(bx,-L/2-2,L/2+2),Math.min(bY,4.5),clamp(bz,-25,25),.5)}
   else{var fb=b.fl,ow=b.owner||V.carrier;pt(clamp(bx,-L/2,L/2),Math.min(bY,5),clamp(bz,-W/2,W/2),2);if(fb&&fb.t<fb.T){pt(fb.x1-L/2,0,fb.y1-W/2,2.6);if(fb.h&&!fb.shot)pt((bx+fb.x1-L/2)/2,Math.min(6,fb.h*.8),(bz+fb.y1-W/2)/2)}if(ow)man(ow,1.5);if(ow&&ow.task&&!fb)pt(clamp(ow.task.x-L/2,-L/2,L/2),0,ow.task.y-W/2,1.5);if(H){var gw=clamp(((tall?46:58)-far)/22,0,1);gw=gw*gw*(3-2*gw);if(gw>0){var gc=clamp(bx,-L/2,L/2),gz=clamp(bz,-W/2,W/2);[-3.9,3.9].forEach(function(zz){pt(lerp(gc,gX,gw),0,lerp(gz,zz,gw));pt(lerp(gc,gX,gw),2.7*gw,lerp(gz,zz,gw))})}}st=1.05}}
  if(tall){psi=scn==='gol'||scn==='faul'?.5:scn==='rog1'?.85:scn==='rog2'?1.02:1.36;th=scn==='karny'?.20:scn==='gol'||scn==='faul'?.2:.36;minD=Math.max(minD*(scn==='gra'?.70:scn==='karny'?.72:.74),12)}
  psi*=aD;
  var ang=R.ang||(R.ang={p:psi,t:th,c:cs,pv:0,tv:0});
  /* cięcie tylko pod ściemnieniem, na początku powtórki i przy przejściu z faulu na stały fragment */
  if(R.lm==='replay'&&mode!=='replay')R.hold=1;
  var jump=R.pbx!=null&&Math.hypot(bx-R.pbx,bz-R.pbz)>7;R.pbx=bx;R.pbz=bz;
  var hard=!R.F||jump||V.fx.fade>.85||(mode==='replay'&&R.lm!=='replay')||(H&&R.cut!==H.cut&&R.ch===H);R.lm=mode;R.ch=H;R.cut=H&&H.cut;
  if(hard){ang.p=psi;ang.t=th;ang.c=cs;ang.pv=ang.tv=0;R.hold=0;R.kx=null}
  if(!R.hold&&!hard){soft1(ang,'p','pv',psi,1.35,dt);soft1(ang,'t','tv',th,1.05,dt)}
  var cps=Math.cos(ang.p),sp=Math.sin(ang.p),ct=Math.cos(ang.t),sn=Math.sin(ang.t),c2=ang.c,fx=sp*ct,fy=-sn,fz=-c2*cps*ct,rx=c2*cps,rz=sp,ux=sp*sn,uy=ct,uz=-c2*cps*sn;
  var tv=Math.tan(cam.fov*Math.PI/360),tw=tv*cam.aspect;
  if(!R.hold||hard){
   var ml=tw*.82,mr=ml,mt=tv*(tall?.68:.74),mb=tv*(tall?.54:.62),a1=-1e9,a2=-1e9,b1=-1e9,b2=-1e9,mid=0;
   for(var q=0;q<pts.length;q++){var p=pts[q],X_=p[0]*rx+p[2]*rz,Y_=p[0]*ux+p[1]*uy+p[2]*uz,Z_=p[0]*fx+p[1]*fy+p[2]*fz;a1=Math.max(a1,X_-mr*Z_);a2=Math.max(a2,-X_-ml*Z_);b1=Math.max(b1,Y_-mt*Z_);b2=Math.max(b2,-Y_-mb*Z_);mid+=Z_}
   mid/=pts.length;var cz=Math.min(-(a1+a2)/(ml+mr),-(b1+b2)/(mt+mb),mid-minD);
   var cx=(a1+mr*cz-a2-ml*cz)/2,cy=(b1+mt*cz-b2-mb*cz)/2,Dt=mid-cz;
   tmp.set(rx*cx+ux*cy+fx*mid,uy*cy+fy*mid,rz*cx+uz*cy+fz*mid);
   if(hard){R.F=tmp.clone();cV.set(0,0,0);R.D={v:Dt,w:0}}else{soft(R.F,tmp,cV,st,dt,34);soft1(R.D,'v','w',Dt,Dt>R.D.v?.75:1.5,dt)}}
  var D_=R.D.v,F_=R.F;tmp.set(F_.x-fx*D_,F_.y-fy*D_,F_.z-fz*D_);
  /* nie wjeżdżaj w trybuny: najazd po osi patrzenia, środek kadru zostaje na miejscu */
  var sl=0;function lim1(v,f,lo,hi){if(v<lo&&f>.05)sl=Math.max(sl,(lo-v)/f);if(v>hi&&f<-.05)sl=Math.max(sl,(hi-v)/f)}
  var up_=Math.max(0,tmp.y-3.2)*1.2;lim1(tmp.x,fx,-L/2-5.6-up_,L/2+5.6+up_);lim1(tmp.z,fz,-W/2-4.6-up_,W/2+22);sl=Math.min(sl,D_*.6);tmp.x+=fx*sl;tmp.y+=fy*sl;tmp.z+=fz*sl;
  /* gwarancja: piłka nigdy nie wychodzi z kadru; przy brzegu kamera płynnie jedzie razem z nią */
  var ex=clamp(bx,-L/2-5,L/2+5)-tmp.x,ey=Math.min(bY,7)-tmp.y,ez=clamp(bz,-W/2-4,W/2+4)-tmp.z,Zb=Math.max(4,ex*fx+ey*fy+ez*fz),nx_=(ex*rx+ez*rz)/(Zb*tw),ny_=(ex*ux+ey*uy+ez*uz)/(Zb*tv);
  function keep(v,a,b){var m=Math.abs(v);return m<=a?0:(v<0?-1:1)*(m-a-(b-a)*Math.tanh((m-a)/(b-a)))}
  var kp_=scn==='gol'?0:1;R.kp=R.kp==null?1:R.kp+(kp_-R.kp)*Math.min(1,dt*2.2);var ox=R.kp*keep(nx_,.50,.80)*Zb*tw,oy=R.kp*(ny_>0?keep(ny_,.42,.70):keep(ny_,.36,.60))*Zb*tv;
  tmp.x+=rx*ox+ux*oy;tmp.y+=uy*oy;tmp.z+=rz*ox+uz*oy;if(tmp.y<1.6)tmp.y=1.6;
  camPos=camPos||new T3.Vector3();camPos.copy(tmp);lk=lk||new T3.Vector3();lk.set(camPos.x+fx*20,camPos.y+fy*20,camPos.z+fz*20);
  R.scene_=scn;
  cam.position.copy(camPos);cam.lookAt(lk);if(R.ib>0){R.ib-=dt/1.1;if(hard&&V.fx.fade>.5)R.ib=0;var ik=clamp(1-R.ib,0,1);ik=ik*ik*(3-2*ik);if(ik<1){cam.position.lerpVectors(R.ip,camPos,ik);var iqq=cam.quaternion.clone();cam.quaternion.copy(R.iq).slerp(iqq,ik)}}cam.updateMatrixWorld();FM.multiplyMatrices(cam.projectionMatrix,tM.copy(cam.matrixWorld).invert());FR.setFromProjectionMatrix(FM);men.forEach(function(m){sS.center.copy(m.g.position);sS.center.y=1.2;sS.radius=3;m.g.visible=FR.intersectsSphere(sS)});BRD.forEach(function(m){var b=m.userData.b;m.visible=b[0]?(b[0]>0?camPos.x<b[0]+.3:camPos.x>b[0]-.3):(b[1]>0?camPos.z<b[1]+.3:camPos.z>b[1]-.3)});
  var sx=clamp(bx,-L/2,L/2),sz2=clamp(bz,-W/2,W/2);R.sx=hard||R.sx==null?sx:R.sx+(sx-R.sx)*Math.min(1,dt*3);R.sz=hard||R.sz==null?sz2:R.sz+(sz2-R.sz)*Math.min(1,dt*3);sun.position.set(R.sx-30,60,R.sz+40);sun.target.position.set(R.sx,0,R.sz);
  /* nakładki */
  eFade.style.opacity=V.fx.fade||0;eFlash.style.opacity=f.flash?f.flash*.5:0;
  if(f.banner){eBan.className='ss3-ban on '+(f.banner.team==='P'?'p':'o');eBan.querySelector('b').textContent=f.banner.team==='P'?'GOOOL!':'GOL RYWALA';eBan.querySelector('span').textContent=(f.banner.name||'')+'  '+f.banner.min+'\''}else eBan.className='ss3-ban';
  if(f.big){eBig.textContent=f.big.txt;eBig.className='ss3-big on'}else eBig.className='ss3-big';
  eRep.className='ss3-rep'+(f.replay?' on':'');
  if(f.card){eCard.className='ss3-card on';eCard.querySelector('b').textContent=f.card.name}else eCard.className='ss3-card';
  if(f.minute){eMin.className='ss3-min on';eMin.textContent=f.minute.end?(V.phase==='h1'?'Koniec 1. połowy':V.phase==='h2'?'Koniec meczu':'Koniec dogrywki'):f.minute.min+'\''}else eMin.className='ss3-min';
  fxTick3(V,dt);if(comp){gradeP.uniforms.time.value+=dt;gradeP.uniforms.rep.value+=((V.fx.replay?1:0)-gradeP.uniforms.rep.value)*Math.min(1,dt*6);gradeP.uniforms.flash.value=V.fx.flash||0;comp.render(dt)}else renderer.render(scene,cam)};
 R.cam=cam;R.ball=ball;R.bsh=bsh;R.scene=scene;R.renderer=renderer;R.men=function(){return men};R.comp=comp;window.__ss3=R;
 R.dispose=function(){if(ro)ro.disconnect();else window.removeEventListener('resize',onResize);renderer.dispose();if(renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);if(ov.parentNode)ov.parentNode.removeChild(ov)};
 return R}
/* efekty obrazu dla innych gier: poświata, kolory, winieta, wygładzanie */
function post(T3,renderer,cam,mob,ex){if(!window.LMPP)return null;try{var PP=window.LMPP,w=8,h=8,rt=new T3.WebGLRenderTarget(w,h,{type:T3.HalfFloatType,samples:mob?0:4}),c=new PP.EffectComposer(renderer,rt),rp=new PP.RenderPass(new T3.Scene(),cam);c.setPixelRatio(renderer.getPixelRatio());c.addPass(rp);var bl=new PP.UnrealBloomPass(new T3.Vector2(4,4),.45,.5,2.2);c.addPass(bl);
 var gr=new PP.ShaderPass({uniforms:{tDiffuse:{value:null},exp:{value:ex||.6},asp:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse;uniform float exp,asp;varying vec2 vUv;vec3 aces(vec3 x){x*=exp;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}void main(){vec3 c=srgb(aces(texture2D(tDiffuse,vUv).rgb));c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.14);c=(c-.5)*1.07+.5;vec2 q=(vUv-.5)*vec2(asp,1.);c*=mix(.76,1.,smoothstep(1.05,.35,length(q)*.95));gl_FragColor=vec4(clamp(c,0.,1.),1.);}'});c.addPass(gr);var fx=null;if(!mob){fx=new PP.ShaderPass(PP.FXAAShader);c.addPass(fx)}
 return{exp:gr.uniforms.exp,bloom:bl,size:function(w,h){c.setSize(w,h);gr.uniforms.asp.value=w/h;if(fx)fx.uniforms.resolution.value.set(1/(w*renderer.getPixelRatio()),1/(h*renderer.getPixelRatio()))},ratio:function(r){c.setPixelRatio(r)},lite:function(){bl.enabled=false;if(fx)fx.enabled=false},render:function(sc,dt){rp.scene=sc;c.render(dt)}}}catch(e){return null}}
window.SS3D={post:post,create:create,SKY:SKY,arena:arena,skyTex:skyTex,ballTex:ballTex,netTex:netTex,pitchDet:detTex,grass:grassTex,lin:lin};
})();
