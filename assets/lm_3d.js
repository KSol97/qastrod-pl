/* Symulator selekcjonera: mecz 3D v4 (Three.js) - transmisja TV, gładkie modele z twarzami */
(function(){
'use strict';
var L=105,W=68,BR=.24,HY=.56;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function hexLum(h){h=String(h).replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];var r=parseInt(h.substr(0,2),16),g=parseInt(h.substr(2,2),16),b=parseInt(h.substr(4,2),16);return (r*.3+g*.59+b*.11)/255}
function lin(c){var T3=window.THREE;return (c&&c.isColor?c.clone():new T3.Color(c)).convertSRGBToLinear()}
function cvs(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function shade(hex,k){var c=hex.clone?hex.clone():hex;return c.multiplyScalar(k)}

/* ---------- tekstury ---------- */
/* murawa: trawa + śnieg mieszane w shaderze z drobnym detalem (ostre z bliska) */
function pitchCtl(T3,mob){var S=mob?9:14,M=4,c=cvs((L+2*M)*S,(W+2*M)*S),x=c.getContext('2d'),w=c.width,h=c.height;x.fillStyle='#000';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';
 function bl(px,py,r,a){var g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,0,0,'+a+')');g.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}
 for(var i=0;i<150;i++){var px=Math.random()*w,py=Math.random()*h;bl(px,py,S*(2+Math.random()*7),.10+Math.random()*.22)}
 for(i=0;i<360;i++){var e=Math.random()*(w*2+h*2),qx,qy;if(e<w){qx=e;qy=0}else if(e<2*w){qx=e-w;qy=h}else if(e<2*w+h){qx=0;qy=e-2*w}else{qx=w;qy=e-2*w-h}bl(qx+(Math.random()-.5)*S*3,qy+(Math.random()-.5)*S*3,S*(2.5+Math.random()*3.5),.45)}
 for(i=0;i<18;i+=2){x.fillStyle='rgba(0,0,255,1)';x.fillRect(M*S+i*L*S/18,0,L*S/18,h)}
 var o=M*S;x.strokeStyle=x.fillStyle='rgb(0,255,0)';x.lineWidth=S*.16;function R(a,b,ww,hh){x.strokeRect(o+a*S,o+b*S,ww*S,hh*S)}function A(cx,cy,r,a,b){x.beginPath();x.arc(o+cx*S,o+cy*S,r*S,a,b);x.stroke()}function D(cx,cy){x.beginPath();x.arc(o+cx*S,o+cy*S,S*.24,0,7);x.fill()}
 R(0,0,L,W);x.beginPath();x.moveTo(o+L/2*S,o);x.lineTo(o+L/2*S,o+W*S);x.stroke();A(L/2,W/2,9.15,0,7);R(0,W/2-20.16,16.5,40.32);R(L-16.5,W/2-20.16,16.5,40.32);R(0,W/2-9.16,5.5,18.32);R(L-5.5,W/2-9.16,5.5,18.32);A(11,W/2,9.15,-.93,.93);A(L-11,W/2,9.15,Math.PI-.93,Math.PI+.93);D(11,W/2);D(L-11,W/2);D(L/2,W/2);
 A(0,0,1,0,1.571);A(L,0,1,1.571,3.142);A(0,W,1,4.712,6.283);A(L,W,1,3.142,4.712);var t=new T3.CanvasTexture(c);t.anisotropy=8;return t}
function detTex(T3){var n=512,c=cvs(n,n),x=c.getContext('2d');x.fillStyle='rgb(110,128,128)';x.fillRect(0,0,n,n);
 for(var i=0;i<26000;i++){var a=Math.random()*n,b=Math.random()*n,l=4+Math.random()*9,v=50+Math.random()*170|0;x.strokeStyle='rgba('+v+',128,128,.55)';x.lineWidth=1+Math.random();x.beginPath();x.moveTo(a,b);x.lineTo(a+(Math.random()-.5)*5,b-l);x.stroke()}
 var d=x.getImageData(0,0,n,n),q=d.data;function layer(ch,k,am){var g=[];for(var i=0;i<k*k;i++)g.push(Math.random());for(var y=0;y<n;y++)for(var z=0;z<n;z++){var u=z/n*k,v=y/n*k,i0=u|0,j0=v|0,f=u-i0,e=v-j0;f=f*f*(3-2*f);e=e*e*(3-2*e);var i1=(i0+1)%k,j1=(j0+1)%k;var r=(g[j0*k+i0]*(1-f)+g[j0*k+i1]*f)*(1-e)+(g[j1*k+i0]*(1-f)+g[j1*k+i1]*f)*e;q[(y*n+z)*4+ch]+=(r-.5)*am}}
 [[5,150],[11,90],[27,60],[64,40]].forEach(function(p){layer(1,p[0],p[1])});[[90,120],[180,90]].forEach(function(p){layer(2,p[0],p[1])});x.putImageData(d,0,0);var t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8;return t}
function pitchMat(T3,mob){var ct=pitchCtl(T3,mob),dt=detTex(T3);var m=new T3.MeshStandardMaterial({map:ct,roughness:.92,metalness:0,envMapIntensity:.25});
 m.onBeforeCompile=function(s){s.uniforms.dt={value:dt};s.fragmentShader='uniform sampler2D dt;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 ct=texture2D(map,vUv);vec2 wp=vUv*vec2(113.,76.);vec3 d1=texture2D(dt,wp/5.).rgb,d2=texture2D(dt,wp/17.+.3).rgb;float n1=d1.g*.6+d2.g*.7-.65;'+
  'float sn=smoothstep(.40,.56,ct.r+n1*.62);float edge=smoothstep(.30,.46,ct.r+n1*.62)-sn;float bl=d1.r;vec3 gr=mix(vec3(.018,.085,.028),vec3(.075,.25,.055),bl)*mix(.80,1.16,ct.b)*(.82+.4*d2.g);gr*=1.-.45*edge;gr=mix(gr,vec3(.62,.74,.86),smoothstep(.62,.8,d1.b)*.45*smoothstep(.02,.3,ct.r+.12));'+
  'vec3 so=mix(vec3(.50,.62,.82),vec3(.80,.87,.96),clamp(.35+d1.g*.5+d1.b*.35,0.,1.));so+=step(.93,d1.b)*.25;vec3 c=mix(gr,so,sn);float li=smoothstep(.35,.6,ct.g)*(.80+.2*bl);c=mix(c,mix(vec3(.88,.92,.95),vec3(.75,.05,.09),sn),li);diffuseColor.rgb=c;')};return m}
function crowdTex(T3,cols){var c=cvs(1024,512),x=c.getContext('2d');x.fillStyle='#0d1428';x.fillRect(0,0,1024,512);
 for(var r=0;r<32;r++){x.fillStyle=r%2?'#151d38':'#111831';x.fillRect(0,r*16,1024,16);for(var i=0;i<150;i++){var px=i*6.8+Math.random()*2,py=r*16+4+Math.random()*2;
  x.fillStyle=Math.random()<.75?cols[Math.floor(Math.random()*cols.length)]:['#2a2a2a','#555','#ddd','#8d5524'][Math.floor(Math.random()*4)];x.fillRect(px,py,5,8);
  x.fillStyle=['#f1c27d','#e0ac69','#c68642','#ffdbac'][Math.floor(Math.random()*4)];x.beginPath();x.arc(px+2.5,py-1.5,2.2,0,7);x.fill();if(Math.random()<.3){x.fillStyle='#d6202f';x.beginPath();x.moveTo(px,py-2.5);x.lineTo(px+5,py-2.5);x.lineTo(px+4,py-7);x.closePath();x.fill();x.fillStyle='#fff';x.fillRect(px-.3,py-3,5.6,1.4);x.fillRect(px+3.4,py-8,1.6,1.6)}}}
 for(var sf=0;sf<500;sf++){x.fillStyle='rgba(255,255,255,'+(Math.random()*.5+.3).toFixed(2)+')';x.fillRect(Math.random()*1024,Math.random()*512,2,2)}
 var t=new T3.CanvasTexture(c);t.wrapS=T3.RepeatWrapping;t.encoding=T3.sRGBEncoding;return t}
function adTex(T3,k){var c=cvs(2048,64),x=c.getContext('2d');var g=x.createLinearGradient(0,0,2048,0);g.addColorStop(0,k?'#0f4a24':'#8e1020');g.addColorStop(.5,k?'#0b3a1a':'#b5172b');g.addColorStop(1,k?'#0f4a24':'#8e1020');x.fillStyle=g;x.fillRect(0,0,2048,64);
 x.font='400 40px Anton,Impact,Arial';x.textBaseline='middle';var T=['QASTROD.PL','*','LIGA MIKOŁAJA','*','WESOŁYCH ŚWIĄT','*'],w=T.map(function(t){return t==='*'?40:x.measureText(t).width}),sum=w.concat(w).reduce(function(a,b){return a+b},0),gap=(2048-sum)/12,p=gap/2;
 for(var i=0;i<12;i++){var t=T[i%6],q=w[i%6];if(t==='*'){x.strokeStyle='#dff0ff';x.lineWidth=3.5;x.lineCap='round';for(var a=0;a<3;a++){var A=a*Math.PI/3+.52,cx=p+20,cy=32;x.beginPath();x.moveTo(cx-Math.cos(A)*18,cy-Math.sin(A)*18);x.lineTo(cx+Math.cos(A)*18,cy+Math.sin(A)*18);x.stroke();[-1,1].forEach(function(s){[-.6,.6].forEach(function(o){x.beginPath();x.moveTo(cx+s*Math.cos(A)*11,cy+s*Math.sin(A)*11);x.lineTo(cx+s*Math.cos(A)*11+s*Math.cos(A+o)*7,cy+s*Math.sin(A)*11+s*Math.sin(A+o)*7);x.stroke()})})}}else{x.fillStyle=(i%6)===2?'#ffffff':'#ffd54a';x.fillText(t,p,34)}p+=q+gap}
 var t=new T3.CanvasTexture(c);t.wrapS=T3.RepeatWrapping;t.anisotropy=8;t.encoding=T3.sRGBEncoding;return t}
function netTex(T3){var c=cvs(128,128),x=c.getContext('2d');x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=2;for(var i=0;i<=128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,128);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(128,i);x.stroke()}
 var t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;return t}
function ballTex(T3){var w=1024,h=512,c=cvs(w,h),x=c.getContext('2d'),d=x.createImageData(w,h),q=d.data,f=1.618034,V=[];[-1,1].forEach(function(a){[-f,f].forEach(function(b){V.push([0,a,b],[a,b,0],[b,0,a])})});V=V.map(function(v){var l=Math.hypot(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l]});
 var gc=cvs(128,128),g=gc.getContext('2d');g.font='400 104px Anton,Impact,Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('Q',64,68);var gd=g.getImageData(0,0,128,128).data;
 var AX=V.map(function(n){var a=[n[2],0,-n[0]],l=Math.hypot(a[0],a[2])||1;a=[a[0]/l,0,a[2]/l];if(Math.abs(n[1])>.99)a=[1,0,0];var b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]];return[a,b]});
 for(var y=0;y<h;y++)for(var i=0;i<w;i++){var th=(y+.5)/h*Math.PI,ph=(i+.5)/w*6.28319,px=-Math.cos(ph)*Math.sin(th),py=Math.cos(th),pz=Math.sin(ph)*Math.sin(th),m=-9,m2=-9,k0=0;for(var k=0;k<12;k++){var v=V[k],t=px*v[0]+py*v[1]+pz*v[2];if(t>m){m2=m;m=t;k0=k}else if(t>m2)m2=t}
  var s=m-m2<.013?.70:1,A=AX[k0],u=(px*A[0][0]+pz*A[0][2])/.62+.5,z=.5-(px*A[1][0]+py*A[1][1]+pz*A[1][2])/.62,al=u>0&&u<1&&z>0&&z<1?gd[(((z*128)|0)*128+((u*128)|0))*4+3]/255:0,o=(y*w+i)*4;q[o]=(248*(1-al)+210*al)*s;q[o+1]=(249*(1-al)+16*al)*s;q[o+2]=(252*(1-al)+44*al)*s;q[o+3]=255}
 x.putImageData(d,0,0);var t2=new T3.CanvasTexture(c);t2.encoding=T3.sRGBEncoding;t2.anisotropy=8;return t2}
function skyTex(T3){var c=cvs(2048,1024),x=c.getContext('2d');var g=x.createLinearGradient(0,0,0,1024);g.addColorStop(0,'#02040d');g.addColorStop(.35,'#06102a');g.addColorStop(.5,'#0f1f4a');g.addColorStop(.52,'#1a2350');g.addColorStop(1,'#0a0f24');x.fillStyle=g;x.fillRect(0,0,2048,1024);
 for(var k=0;k<1600;k++){var y=Math.random()*500,a=Math.random()*.9+.1;x.fillStyle='rgba(255,255,255,'+(a*(1-y/600)).toFixed(2)+')';var r=Math.random()<.06?1.8:.9;x.beginPath();x.arc(Math.random()*2048,y,r,0,7);x.fill()}
 [[200,'rgba(60,255,170,'],[900,'rgba(140,90,255,'],[1500,'rgba(60,230,190,']].forEach(function(a){for(var i=0;i<60;i++){var cx=a[0]+i*9+Math.sin(i*.3)*60,cy=260+Math.sin(i*.17+a[0])*60;var gr=x.createLinearGradient(cx,cy-160,cx,cy+60);gr.addColorStop(0,a[1]+'0)');gr.addColorStop(.7,a[1]+'.10)');gr.addColorStop(1,a[1]+'0)');x.fillStyle=gr;x.fillRect(cx,cy-160,14,220)}});
 var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return t}
function beamTex(T3){var c=cvs(64,256),x=c.getContext('2d');var g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,250,230,1)');g.addColorStop(.6,'rgba(255,250,230,.35)');g.addColorStop(1,'rgba(255,250,230,0)');x.fillStyle=g;x.fillRect(0,0,64,256);var t=new T3.CanvasTexture(c);return t}
function puffTex(T3){var c=cvs(64,64),x=c.getContext('2d');var g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(240,246,255,.5)');g.addColorStop(1,'rgba(240,246,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T3.CanvasTexture(c)}
function moonTex(T3){var c=cvs(256,256),x=c.getContext('2d');var g=x.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'rgba(255,250,225,1)');g.addColorStop(.38,'rgba(255,246,215,1)');g.addColorStop(.42,'rgba(255,240,200,.35)');g.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=g;x.fillRect(0,0,256,256);
 x.fillStyle='rgba(200,190,160,.35)';[[110,110,12],[150,140,9],[120,155,7]].forEach(function(p){x.beginPath();x.arc(p[0],p[1],p[2],0,7);x.fill()});var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return t}
function sleighTex(T3){var c=cvs(1024,256),x=c.getContext('2d');
 for(var k=0;k<90;k++){var tx=Math.random()*420,ty=150+Math.sin(tx/60)*20+(Math.random()-.5)*30;x.fillStyle='rgba(255,'+(200+Math.random()*55|0)+',120,'+(Math.random()*.7*(tx/420)).toFixed(2)+')';x.beginPath();x.arc(tx,ty,1+Math.random()*3,0,7);x.fill()}
 x.fillStyle='#0b1024';x.strokeStyle='#0b1024';x.lineWidth=4;
 x.beginPath();x.moveTo(430,120);x.lineTo(560,120);x.quadraticCurveTo(575,160,540,175);x.lineTo(450,175);x.quadraticCurveTo(425,150,430,120);x.fill();
 x.beginPath();x.moveTo(420,190);x.lineTo(575,190);x.quadraticCurveTo(595,190,590,175);x.stroke();x.beginPath();x.moveTo(470,175);x.lineTo(470,190);x.moveTo(540,175);x.lineTo(540,190);x.stroke();
 x.beginPath();x.arc(470,108,16,0,7);x.fill();x.beginPath();x.moveTo(455,104);x.lineTo(470,70);x.lineTo(486,104);x.fill();x.beginPath();x.ellipse(515,108,26,20,0,0,7);x.fill();
 x.beginPath();x.moveTo(560,140);x.lineTo(990,110);x.stroke();
 for(var r=0;r<4;r++){var rx=640+r*92,ry=132-r*6;x.beginPath();x.ellipse(rx,ry,30,12,0,0,7);x.fill();x.beginPath();x.moveTo(rx+22,ry-6);x.lineTo(rx+34,ry-26);x.lineTo(rx+44,ry-22);x.lineTo(rx+34,ry-4);x.fill();
  x.lineWidth=3;[[-18,1],[-8,-1],[14,1],[24,-1]].forEach(function(l){x.beginPath();x.moveTo(rx+l[0],ry+8);x.lineTo(rx+l[0]+l[1]*8,ry+26);x.stroke()});
  x.beginPath();x.moveTo(rx+36,ry-24);x.lineTo(rx+30,ry-42);x.moveTo(rx+33,ry-33);x.lineTo(rx+24,ry-38);x.moveTo(rx+38,ry-26);x.lineTo(rx+46,ry-42);x.stroke();x.lineWidth=4}
 x.fillStyle='#ff2030';x.beginPath();x.arc(640+3*92+46,132-18-22,5,0,7);x.fill();
 var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return t}
function flakeTex(T3){var c=cvs(32,32),x=c.getContext('2d');var g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new T3.CanvasTexture(c)}
function blobTex(T3){var c=cvs(64,64),x=c.getContext('2d');var g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T3.CanvasTexture(c)}
function faceTex(T3,skin,brow,beard){var c=cvs(256,128),x=c.getContext('2d');var col='#'+skin.getHexString();x.fillStyle=col;x.fillRect(0,0,256,128);
 var sd='rgba(0,0,0,.18)';
 /* oczy, brwi, nos, usta: środek twarzy u=0.25 -> x=64 */
 x.fillStyle=brow;x.fillRect(46,49,14,3.5);x.fillRect(68,49,14,3.5);
 x.fillStyle='#fff';x.beginPath();x.ellipse(53,58,5.5,3.2,0,0,7);x.fill();x.beginPath();x.ellipse(75,58,5.5,3.2,0,0,7);x.fill();
 x.fillStyle='#2b1d10';x.beginPath();x.arc(54,58,2.6,0,7);x.fill();x.beginPath();x.arc(74,58,2.6,0,7);x.fill();
 x.fillStyle=sd;x.fillRect(62,60,4,13);x.beginPath();x.ellipse(64,74,6,2.4,0,0,7);x.fill();
 x.fillStyle='rgba(120,30,30,.55)';x.beginPath();x.ellipse(64,84,8,2.2,0,0,7);x.fill();
 x.fillStyle='rgba(255,120,110,.10)';x.beginPath();x.arc(46,72,7,0,7);x.fill();x.beginPath();x.arc(82,72,7,0,7);x.fill();
 if(beard){x.fillStyle=brow;x.globalAlpha=.55;x.beginPath();x.ellipse(64,92,22,12,0,0,Math.PI);x.fill();x.fillRect(42,80,6,14);x.fillRect(80,80,6,14);x.globalAlpha=1}
 var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return t}
function labelTex(T3,name,bg,num){var c=cvs(512,112),x=c.getContext('2d');x.font='800 60px Barlow,Arial';var txt=(num?num+'  ':'')+name;var w=Math.min(500,x.measureText(txt).width+56);
 x.fillStyle=bg;x.beginPath();if(x.roundRect)x.roundRect((512-w)/2,10,w,88,20);else x.rect((512-w)/2,10,w,88);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,256,56);
 var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return t}

/* kąty stawów w cyklu kroku [faza, stopnie]: biodro (+ przód), kolano (+ zgięte), kostka (+ palce w dół) */
var GAIT=(function(){function lut(K){var o=new Float32Array(65),n=K.length;for(var i=0;i<=64;i++){var x=i/64,j=0;while(j<n-1&&K[j+1][0]<=x)j++;var a=K[j],b=K[(j+1)%n],p=K[(j+n-1)%n],q=K[(j+2)%n],x0=a[0],x1=b[0]<=x0?b[0]+1:b[0],t=(x-x0)/(x1-x0),t2=t*t,t3=t2*t;o[i]=.5*(2*a[1]+(-p[1]+b[1])*t+(2*p[1]-5*a[1]+4*b[1]-q[1])*t2+(-p[1]+3*a[1]-3*b[1]+q[1])*t3)*Math.PI/180}return o}
 return{rh:lut([[0,34],[.12,22],[.25,0],[.38,-20],[.5,-12],[.65,20],[.8,50],[.9,46]]),rk:lut([[0,16],[.12,38],[.25,27],[.38,12],[.5,62],[.65,108],[.8,78],[.92,26]]),ra:lut([[0,-4],[.12,-14],[.25,-6],[.38,26],[.5,20],[.65,8],[.8,-4],[.92,-8]]),
  wh:lut([[0,26],[.15,19],[.3,5],[.5,-13],[.62,-4],[.75,17],[.88,29]]),wk:lut([[0,4],[.15,17],[.4,5],[.5,12],[.62,48],[.72,58],[.85,24]]),wa:lut([[0,-4],[.12,4],[.35,-8],[.5,18],[.62,14],[.8,-3]])}})();
function gait(T,c){c=c-Math.floor(c);var x=c*64,i=x|0,f=x-i;return T[i]+(T[i+1]-T[i])*f}
/* kibice wbiegają na murawę i odpalają fajerwerki: 10 sekund radości */
function party(wrap,code,done){var M={opp:code,home:true,stage:'',kP:window.SS.TEAMS[code]},mob=Math.min(window.innerWidth,window.innerHeight)<700,r=create(wrap,M,{noIntro:1,party:1,noPP:0});if(!r){done&&done();return null}
 var n=mob?20:34,D=[],V={dots:D,ball:{x:L/2+4,y:W+30,z:0,vx:0,vy:0,vz:0},fx:{},camMode:'tv',poss:'P',focus:[],hl:null,ts:1,pt:0,M:M};
 for(var i=0;i<n;i++){var ring=i<6?0:i<17?1:2,a=i*2.399,R0=[2.6,5.6,9][ring]+Math.random()*.8,sd=i%2?1:-1;D.push({t:'P',slot:'CM',id:null,num:1+i%30,name:null,x:L/2+(Math.random()-.5)*46,y:sd>0?W+5+Math.random()*13:-5-Math.random()*13,vx:0,vy:0,gx:L/2+Math.cos(a)*R0,gy:W/2+Math.sin(a)*R0,s:7.4+Math.random()*2.6,w:Math.random()*.7});
  var q0=D[i],dA=a%6.283-.975;if(i!==1&&ring&&Math.abs(Math.atan2(Math.sin(dA),Math.cos(dA)))<.5){a+=1.15;q0.gx=L/2+Math.cos(a)*R0;q0.gy=W/2+Math.sin(a)*R0}
  if(i===1){q0.bare=1;q0.gx=L/2+4.1;q0.gy=W/2+6.0;q0.x=L/2-7;q0.y=W+1;q0.s=8;q0.w=0}}
 var run=true,go=false,last=0,fire=.9;function loop(t){if(!run)return;if(!go){last=t;requestAnimationFrame(loop);return}var rd=last?Math.max(0,(t-last)/1000):0,dt=Math.min(.07,rd);last=t;V.pt+=Math.min(rd,.5);
  D.forEach(function(d){d.w-=dt;if(d.w>0)return;var dx=d.gx-d.x,dy=d.gy-d.y,q=Math.hypot(dx,dy),v=Math.min(d.s,q*2.2);if(q<.5){d.cele=1;v=0}var tx=q>.01?dx/q*v:0,ty=q>.01?dy/q*v:0,k=Math.min(1,dt*6);d.vx+=(tx-d.vx)*k;d.vy+=(ty-d.vy)*k;d.x+=d.vx*dt;d.y+=d.vy*dt});
  if(!V.hl&&V.pt>3.2)V.hl={shooter:D[0],stage:'party',t:'P'};fire-=dt;if(fire<=0&&V.pt<9.4){fire=.62+Math.random()*.3;r.fire()}
  r.frame(V,dt);if(V.pt>=10.4){end();return}requestAnimationFrame(loop)}
 function end(){if(!run)return;run=false;done&&done();setTimeout(function(){r.dispose()},450)}
 r.frame(V,0);requestAnimationFrame(loop);return{stop:end,go:function(){go=true}}}
function create(wrap,M,opts){var T3=window.THREE;if(!T3||!window.LMCH)return null;try{if(!LMCH.has(window.SS.S().me)||!LMCH.has(M.opp))return null}catch(e){return null}LMCH.reset();opts=opts||{};
 var renderer;try{renderer=new T3.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){return null}
 if(!renderer.getContext())return null;
 var mob=Math.min(window.innerWidth,window.innerHeight)<700||/Mobi|Android/i.test(navigator.userAgent);
 function size(){return[Math.max(200,wrap.clientWidth||800),Math.max(200,wrap.clientHeight||500)]}
 var sz=size(),tall=sz[1]>sz[0]*1.05;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mob?1.5:1.6));renderer.setSize(sz[0],sz[1],false);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T3.PCFSoftShadowMap;renderer.outputEncoding=T3.sRGBEncoding;renderer.toneMapping=T3.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;
 renderer.domElement.className='ss3-cv';wrap.insertBefore(renderer.domElement,wrap.firstChild);
 var scene=new T3.Scene();scene.background=lin(0x050a1e);scene.fog=new T3.Fog(lin(0x0d1838),120,330);
 var sky=new T3.Mesh(new T3.SphereGeometry(420,32,16),new T3.MeshBasicMaterial({map:skyTex(T3),side:T3.BackSide,fog:false,depthWrite:false}));scene.add(sky);
 var cam=new T3.PerspectiveCamera(30,sz[0]/sz[1],.8,700);
 var comp=null,gradeP=null,bloomP=null,fxP=null;if(window.LMPP&&!opts.noPP){try{var PP=window.LMPP;renderer.toneMapping=T3.NoToneMapping;var rt=new T3.WebGLRenderTarget(sz[0],sz[1],{type:T3.HalfFloatType,samples:mob?0:4});comp=new PP.EffectComposer(renderer,rt);comp.setPixelRatio(renderer.getPixelRatio());comp.setSize(sz[0],sz[1]);comp.addPass(new PP.RenderPass(scene,cam));
  bloomP=new PP.UnrealBloomPass(new T3.Vector2(sz[0]/2,sz[1]/2),.5,.5,2.3);comp.addPass(bloomP);
  gradeP=new PP.ShaderPass({uniforms:{tDiffuse:{value:null},exp:{value:.57},rep:{value:0},flash:{value:0},time:{value:0},asp:{value:sz[0]/sz[1]}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D tDiffuse;uniform float exp,rep,flash,time,asp;varying vec2 vUv;vec3 aces(vec3 x){x*=exp;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
   'void main(){vec4 t=texture2D(tDiffuse,vUv);vec3 c=aces(t.rgb);c=srgb(c);c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.12);c=(c-.5)*1.06+.5;c*=vec3(1.,.99,1.03);vec2 q=(vUv-.5)*vec2(asp,1.);float v=smoothstep(1.05,.35,length(q)*.95);c*=mix(.72,1.,v);'+
   'if(rep>0.){float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g)*vec3(1.05,1.,.92),0.18*rep);float bar=step(vUv.y,0.05*rep)+step(1.-0.05*rep,vUv.y);c=mix(c,vec3(0.),bar);}c+=flash*.12;gl_FragColor=vec4(clamp(c,0.,1.),1.);}'});comp.addPass(gradeP);
  if(!mob){var fx=new PP.ShaderPass(PP.FXAAShader);fx.uniforms.resolution.value.set(1/(sz[0]*renderer.getPixelRatio()),1/(sz[1]*renderer.getPixelRatio()));comp.addPass(fx);fxP=fx}}catch(e){comp=null;renderer.toneMapping=T3.ACESFilmicToneMapping}}
 scene.add(new T3.HemisphereLight(0x9db8ff,0x47627a,.42));
 (function(){var es=new T3.Scene();es.add(new T3.Mesh(new T3.SphereGeometry(50,16,12),new T3.MeshBasicMaterial({color:0x16244f,side:T3.BackSide})));[[-20,22,14,9],[20,22,14,9],[0,24,-22,6]].forEach(function(p){var b=new T3.Mesh(new T3.BoxGeometry(13,6,1),new T3.MeshBasicMaterial({color:new T3.Color(1,.95,.85).multiplyScalar(p[3])}));b.position.set(p[0],p[1],p[2]);b.lookAt(0,0,0);es.add(b)});var fl=new T3.Mesh(new T3.CircleGeometry(50,16),new T3.MeshBasicMaterial({color:0x5d7a80}));fl.rotation.x=-Math.PI/2;fl.position.y=-6;es.add(fl);var pg=new T3.PMREMGenerator(renderer);scene.environment=pg.fromScene(es,.03).texture})();
 var amb=new T3.AmbientLight(0xffffff,.08);scene.add(amb);
 var sun=new T3.DirectionalLight(0xffefd2,1.7);sun.position.set(-30,60,40);sun.castShadow=true;var sc=sun.shadow.camera;sc.left=-24;sc.right=24;sc.top=24;sc.bottom=-24;sc.near=10;sc.far=160;sun.shadow.mapSize.set(mob?1024:2048,mob?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun);scene.add(sun.target);
 var fill=new T3.DirectionalLight(0xffc98a,.45);var rim=new T3.DirectionalLight(0x8fb8ff,.5);rim.position.set(-40,25,-60);scene.add(rim);fill.position.set(30,30,-40);scene.add(fill);
 /* boisko */
 var pm=new T3.Mesh(new T3.PlaneGeometry(L+8,W+8),pitchMat(T3,mob));pm.rotation.x=-Math.PI/2;pm.receiveShadow=true;scene.add(pm);
 var gr=new T3.Mesh(new T3.PlaneGeometry(300,220),new T3.MeshLambertMaterial({color:lin(0xb9cbe6)}));gr.rotation.x=-Math.PI/2;gr.position.y=-.3;scene.add(gr);
 var BRD=[];
 /* bandy */
 [[0,W/2+3.4,0,L+8,0],[0,-W/2-3.4,Math.PI,L+8,1],[L/2+5,0,-Math.PI/2,W+8,1],[-L/2-5,0,Math.PI/2,W+8,0]].forEach(function(b){var t=adTex(T3,b[4]);t.repeat.set(Math.round(b[3]/36),1);var m=new T3.Mesh(new T3.BoxGeometry(b[3],1,.15),new T3.MeshBasicMaterial({map:t}));if(Math.abs(b[2])===Math.PI/2){m.position.set(b[0],.5,b[1]);m.rotation.y=b[2]}else{m.position.set(b[0],.5,b[1]);m.rotation.y=b[2]}m.userData.b=b;BRD.push(m);scene.add(m)});
 /* trybuny */
 var bulbG=new T3.SphereGeometry(.32,8,6);var bulbM=[0xff3045,0xffd54a,0x2fe07a,0x4aa8ff,0xff8a1e].map(function(c){return new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(3.2)})});
 var beamM=new T3.MeshBasicMaterial({map:beamTex(T3),transparent:true,opacity:.07,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide,fog:false});
 var oc=M.kO||(window.SS&&window.SS.TEAMS[M.opp])||{c1:'#333',c2:'#fff'};var pk=M.kP||{c1:'#f6f7fb',c2:'#dc143c'};
 var crowdU={value:0},crowdT={value:0},ORD=['REN','ELF','PIN','BAL','PIE','NIE','SOW','ZRZ'];var cim=LMCH.crowd(),cM=null;if(cim){var ctx=new T3.Texture(cim);ctx.needsUpdate=true;ctx.encoding=T3.sRGBEncoding;ctx.anisotropy=4;
  cM=new T3.MeshLambertMaterial({map:ctx,alphaTest:.5,side:T3.DoubleSide});cM.onBeforeCompile=function(s){s.uniforms.cu=crowdU;s.uniforms.ctm=crowdT;s.vertexShader='attribute vec3 cinf;uniform float cu,ctm;\n'+s.vertexShader.replace('#include <uv_vertex>','vUv=vec2((uv.x+cinf.x)/8.,uv.y);').replace('#include <begin_vertex>','vec3 transformed=vec3(position);float cp=ctm*(6.+cinf.z*3.)+cinf.y*6.283;transformed.y+=abs(sin(cp))*(.05+cu*.55);transformed.x+=sin(cp*.5)*(.03+.09*cu);')}}
 var BL=[],IC=[];
 function stand(w,x,z,ry,nc){var g=new T3.Group(),RW=mob?9:13,mt=new T3.MeshLambertMaterial({color:lin(0x182750)}),mt2=new T3.MeshLambertMaterial({color:lin(0x121d40)});
  for(var r=0;r<RW;r++){var b=new T3.Mesh(new T3.BoxGeometry(w,1.15,1.7),r%2?mt:mt2);b.position.set(0,1.2+r*1.12,7-r*1.55);g.add(b)}
  var lip=new T3.Mesh(new T3.BoxGeometry(w,2,.5),new T3.MeshStandardMaterial({color:lin(0x9c1226),roughness:.5}));lip.position.set(0,1,8.1);g.add(lip);var ls=new T3.Mesh(new T3.BoxGeometry(w,.3,.8),new T3.MeshLambertMaterial({color:lin(0xdfe9fb)}));ls.position.set(0,2.1,8.1);g.add(ls);
  if(cM&&!nc){var sp=mob?1.9:1.45,n=Math.floor((w-2)/sp),N=n*RW,pg=new T3.PlaneGeometry(1.75,2.19);pg.translate(0,.95,0);var im=new T3.InstancedMesh(pg,cM,N),inf=new Float32Array(N*3),q=new T3.Object3D(),mc=ORD.indexOf(myCode()),op=ORD.indexOf(M.opp),c=new T3.Color(),t=0;
   for(r=0;r<RW;r++)for(var i=0;i<n;i++){q.position.set(-w/2+1.4+i*sp+(r%2)*.7+(Math.random()-.5)*.35,1.75+r*1.12,7.1-r*1.55);var sc=.92+Math.random()*.2;q.scale.set(Math.random()<.5?sc:-sc,sc,sc);if(Math.random()<.05)q.scale.setScalar(.001);q.updateMatrix();im.setMatrixAt(t,q.matrix);var zone=(i/n+Math.sin(r*.6)*.04)>.5;inf[t*3]=Math.random()<.14?Math.floor(Math.random()*8):(zone===(M.home!==false)?op:mc);inf[t*3+1]=Math.random();inf[t*3+2]=Math.random();var br=(.62+Math.random()*.38)*(1-r/RW*.3);c.setRGB(br,br,br*1.06);im.setColorAt(t,c);t++}
   pg.setAttribute('cinf',new T3.InstancedBufferAttribute(inf,3));im.frustumCulled=false;g.add(im)}
  var roof=new T3.Mesh(new T3.BoxGeometry(w+4,.8,17),new T3.MeshLambertMaterial({color:lin(0x141f45)}));roof.position.set(0,22,-7);roof.rotation.x=.08;g.add(roof);
  var snw=new T3.Mesh(new T3.BoxGeometry(w+4.4,.9,17.4),new T3.MeshLambertMaterial({color:lin(0xc9d8f2)}));snw.position.set(0,22.8,-7);snw.rotation.x=.08;g.add(snw);
  for(var ic=0;ic<w/1.6;ic++){var il=.5+Math.random()*1.3,_=IC.push([-w/2+ic*1.6+Math.random(),21.6-il/2,1.6,il,g])}
  var nb=Math.round(w/2.2);for(var bi=0;bi<nb;bi++){BL.push([-w/2-1+bi*(w+2)/(nb-1),20.4-Math.abs(Math.sin(bi*.45))*.9,1.9,1,bi,g])}
  g.position.set(x,0,z);g.rotation.y=ry;scene.add(g)}
 var icG=new T3.ConeGeometry(.14,1,5);icG.rotateX(Math.PI);var icM=new T3.MeshStandardMaterial({color:0xbfe0ff,roughness:.1,transparent:true,opacity:.75});
 stand(140,0,-(W/2+14),0);stand(140,0,(W/2+30),Math.PI,mob);stand(90,-(L/2+15),0,Math.PI/2);stand(90,(L/2+15),0,-Math.PI/2);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){var pole=new T3.Mesh(new T3.CylinderGeometry(.4,.6,38,8),new T3.MeshLambertMaterial({color:lin(0x8899aa)}));pole.position.set(p[0]*(L/2+22),19,p[1]*(W/2+24));scene.add(pole);
  var lamp=new T3.Mesh(new T3.BoxGeometry(7,3.5,1),new T3.MeshBasicMaterial({color:new T3.Color(0xfff6d8).multiplyScalar(6)}));lamp.position.set(p[0]*(L/2+22),39,p[1]*(W/2+24));lamp.lookAt(0,0,0);scene.add(lamp);
  for(var lb=0;lb<6;lb++){var lbm=new T3.Mesh(new T3.SphereGeometry(.42,8,6),new T3.MeshBasicMaterial({color:new T3.Color(0xffffff).multiplyScalar(9)}));lbm.position.set(-2.4+(lb%3)*2.4,(lb<3?.8:-.8),.6);lamp.add(lbm)}
  var top=new T3.Vector3(p[0]*(L/2+22),38,p[1]*(W/2+24)),aim=new T3.Vector3(p[0]*L*.12,0,p[1]*W*.1),len=top.distanceTo(aim);var cg=new T3.CylinderGeometry(1.6,15,len,24,1,true);cg.translate(0,-len/2,0);var cone=new T3.Mesh(cg,beamM);cone.position.copy(top);cone.lookAt(aim);cone.rotateX(-Math.PI/2);scene.add(cone)});
 function tree(x,z,h){if(!LMCH.has('TREE'))return;var m=new T3.Mesh(LMCH.geo('TREE'),LMCH.material('TREE','',null,mob));m.scale.setScalar(h/2);m.position.set(x,0,z);m.rotation.y=x>0?-.5:.5;m.castShadow=!mob;scene.add(m);
  var st=new T3.Mesh(new T3.OctahedronGeometry(h*.026,0),new T3.MeshBasicMaterial({color:new T3.Color(0xffd54a).multiplyScalar(5)}));st.position.set(x,h*.93,z);scene.add(st);for(var j=0;j<26;j++){var u=(j+.5)/26,a=j*2.4,r=h*.27*(1-u)*(1+.05*Math.sin(j));BL.push([x+Math.cos(a)*r,h*(.14+u*.72),z+Math.sin(a)*r,h*.018,j,null])}}
 [[-1,-1],[1,-1]].forEach(function(p){tree(p[0]*(L/2+8),p[1]*(W/2+7.5),11)});[[-1,1],[1,1]].forEach(function(p){tree(p[0]*(L/2+9),p[1]*(W/2+9),11)});tree(-20,-(W/2+6.4),6.5);tree(20,-(W/2+6.4),6.5);
 (function(){var im=new T3.InstancedMesh(bulbG,new T3.MeshBasicMaterial({color:0xffffff}),BL.length),q=new T3.Object3D(),v=new T3.Vector3();BL.forEach(function(b,i){v.set(b[0],b[1],b[2]);if(b[5]){b[5].updateMatrixWorld(true);v.applyMatrix4(b[5].matrixWorld)}q.position.copy(v);q.scale.setScalar(b[3]);q.updateMatrix();im.setMatrixAt(i,q.matrix);im.setColorAt(i,bulbM[b[4]%bulbM.length].color)});im.frustumCulled=false;scene.add(im);
  var ii=new T3.InstancedMesh(icG,icM,IC.length);IC.forEach(function(b,i){v.set(b[0],b[1],b[2]).applyMatrix4(b[4].matrixWorld);q.position.copy(v);q.scale.set(1,b[3],1);q.updateMatrix();ii.setMatrixAt(i,q.matrix)});ii.frustumCulled=false;scene.add(ii)})();
 /* księżyc i sanie Mikołaja na niebie */
 var moon=new T3.Sprite(new T3.SpriteMaterial({map:moonTex(T3),depthWrite:false,fog:false}));moon.scale.set(26,26,1);moon.position.set(55,70,-(W/2+90));scene.add(moon);
 var sled=new T3.Sprite(new T3.SpriteMaterial({map:sleighTex(T3),depthWrite:false,fog:false,transparent:true}));sled.scale.set(44,11,1);sled.position.set(-200,52,-(W/2+60));scene.add(sled);var sledT=8;
 var SN=mob?900:2200,snG=new T3.BufferGeometry(),snP=new Float32Array(SN*3),snV=[];for(var si=0;si<SN;si++){snP[si*3]=(Math.random()-.5)*150;snP[si*3+1]=Math.random()*40;snP[si*3+2]=(Math.random()-.5)*110;snV.push(.9+Math.random()*1.4)}
 snG.setAttribute('position',new T3.BufferAttribute(snP,3));var snM=new T3.PointsMaterial({color:0xffffff,size:mob?.6:.5,transparent:true,opacity:.95,depthWrite:false,alphaTest:.02,map:flakeTex(T3)});var snow=new T3.Points(snG,snM);snow.frustumCulled=false;scene.add(snow);var snT=0;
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
 var KIT={P:{sh:new T3.Color(pk.c1),tr:new T3.Color(pk.c2),sp:pkL>.8?new T3.Color(pk.c2):new T3.Color(pk.c1).multiplyScalar(.85),so:new T3.Color(pk.c1),num:pkL>.6?(hexLum(pk.c2)<.5?pk.c2:'#111111'):'#ffffff',gk:new T3.Color(0x18c47a)},
  O:{sh:oc1,tr:oc2,sp:hexLum(oc.c1)>.8?oc2:oc1.clone().multiplyScalar(.85),so:oc1,num:oppNum,gk:new T3.Color(0x333844)}};
 var SKIN_PL=[0xf3d3bb,0xefc9ab,0xe9c0a0,0xf6dcc8,0xecc6a6];
 var SKIN_W=[0xf3d3bb,0xe8bc98,0xd8a47a,0xb57a52,0x8a5a3a,0x6b4329,0xefc9ab];
 var HAIR=[0x2b1b0e,0x141008,0x5a3a1e,0xc9a060,0x3a2614,0x7a5530,0x1a1410];
 var EYES=['#3b6fa8','#4a3420','#5b7f4a','#2d2018','#6a8fb5'];
 var BOOTS=[0x111111,0xf2f2f2,0xff6a00,0x1e90ff,0xffd200,0xe11d48];
 var BN=['root','hips','spine','chest','neck','head','uarmL','farmL','handL','uarmR','farmR','handR','thighL','shinL','footL','thighR','shinR','footR'];
 var BP={root:[null,0,0,0],hips:['root',0,.56,0],spine:['hips',0,.68,0],chest:['spine',0,.86,0],neck:['chest',0,1,0],head:['neck',0,1.07,0],
  uarmL:['chest',.185,.945,0],farmL:['uarmL',.30,.79,.01],handL:['farmL',.385,.655,.03],uarmR:['chest',-.185,.945,0],farmR:['uarmR',-.30,.79,.01],handR:['farmR',-.385,.655,.03],
  thighL:['hips',.1,.54,0],shinL:['thighL',.11,.31,0],footL:['shinL',.115,.09,0],thighR:['hips',-.1,.54,0],shinR:['thighR',-.11,.31,0],footR:['shinR',-.115,.09,0]};
 var BI={};BN.forEach(function(n,i){BI[n]=i});
 function mkBones(){var map={},arr=[];BN.forEach(function(n){var d=BP[n];var b=new T3.Bone();b.name=n;if(d[0]){var pp=BP[d[0]];b.position.set(d[1]-pp[1],d[2]-pp[2],d[3]-pp[3]);map[d[0]].add(b)}else b.position.set(d[1],d[2],d[3]);map[n]=b;arr.push(b)});return{map:map,arr:arr}}
 function GB(){this.pos=[];this.col=[];this.uv=[];this.si=[];this.sw=[];this.idx=[]}
 GB.prototype.v=function(x,y,z,c,w,u,v){this.pos.push(x,y,z);this.col.push(c.r,c.g,c.b);this.uv.push(u||0,v||0);var ks=Object.keys(w),a=[0,0,0,0],ww=[0,0,0,0],s=0;ks.slice(0,4).forEach(function(k,i){a[i]=BI[k];ww[i]=w[k];s+=w[k]});this.si.push(a[0],a[1],a[2],a[3]);this.sw.push(ww[0]/s,ww[1]/s,ww[2]/s,ww[3]/s);return this.pos.length/3-1};
 /* rura z pierścieni (od góry do dołu), domknięta czapeczkami */
 function cr(p0,p1,p2,p3,t){var t2=t*t,t3=t2*t;return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)}
 function smoothR(K,sub){if(K.length<3)return K;var out=[];for(var i=0;i<K.length-1;i++){var a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)];
   for(var j=0;j<sub;j++){var t=j/sub;if(j===0){out.push(b);continue}var w={},kk;for(kk in b.w)w[kk]=(w[kk]||0)+b.w[kk]*(1-t);for(kk in c.w)w[kk]=(w[kk]||0)+c.w[kk]*t;
    out.push({x:cr(a.x,b.x,c.x,d.x,t),y:cr(a.y,b.y,c.y,d.y,t),z:cr(a.z,b.z,c.z,d.z,t),rx:Math.max(.005,cr(a.rx,b.rx,c.rx,d.rx,t)),rz:Math.max(.005,cr(a.rz,b.rz,c.rz,d.rz,t)),c:t<.5?b.c:c.c,w:w})}}
  out.push(K[K.length-1]);return out}
 GB.prototype.tube=function(R,N){N=N||14;R=smoothR(R,3);var B=this,top=R[0],bot=R[R.length-1];var ct=B.v(top.x,top.y+(top.cap||0),top.z,top.c,top.w);var R0=ct+1;
  R.forEach(function(r){for(var i=0;i<N;i++){var a=i/N*Math.PI*2;B.v(r.x+r.rx*Math.cos(a),r.y,r.z+r.rz*Math.sin(a),r.c,r.w)}});
  var cb=B.v(bot.x,bot.y-(bot.cap||0),bot.z,bot.c,bot.w),i;
  for(i=0;i<N;i++)B.idx.push(ct,R0+(i+1)%N,R0+i);
  for(var r=0;r<R.length-1;r++){var a0=R0+r*N,a1=R0+(r+1)*N;for(i=0;i<N;i++){var i1=(i+1)%N;B.idx.push(a0+i,a0+i1,a1+i,a0+i1,a1+i1,a1+i)}}
  var RL=R0+(R.length-1)*N;for(i=0;i<N;i++)B.idx.push(cb,RL+i,RL+(i+1)%N)};
 /* elipsoida z UV (twarz na u=0.25, czyli z przodu +z) */
 GB.prototype.ell=function(cx,cy,cz,rx,ry,rz,c,w,rows,N,tmax){rows=rows||10;N=N||14;tmax=tmax||Math.PI;var B=this,st=B.pos.length/3;
  for(var j=0;j<=rows;j++){var th=j/rows*tmax;for(var i=0;i<=N;i++){var a=i/N*Math.PI*2;B.v(cx+rx*Math.sin(th)*Math.cos(a),cy+ry*Math.cos(th),cz+rz*Math.sin(th)*Math.sin(a),c,w,i/N,1-th/Math.PI)}}
  for(j=0;j<rows;j++)for(i=0;i<N;i++){var a0=st+j*(N+1)+i,a1=a0+N+1;B.idx.push(a0,a0+1,a1,a0+1,a1+1,a1)}};
 function W1(b){var o={};o[b]=1;return o}
 function W2(a,b,k){var o={};o[a]=1-k;o[b]=k;return o}
 var gcache={};
 function bodyGeo(key,o){if(gcache[key])return gcache[key];var B=new GB();
  var sk=lin(o.skin),sh=lin(o.shirt),sp=lin(o.shorts),so=lin(o.sock),tr=lin(o.trim),bt=lin(o.boot),hc=lin(o.hair),gl=lin(o.glove||o.skin);
  function R(x,y,z,rx,rz,c,w,cap){return{x:x,y:y,z:z,rx:rx,rz:rz,c:c,w:w,cap:cap}}
  /* tułów */
  B.tube([R(0,1.54,0,.064,.06,tr,W2('chest','neck',.5),.01),R(0,1.525,0,.085,.07,tr,W1('chest')),R(0,1.515,0,.105,.08,sh,W1('chest')),R(0,1.485,0,.2,.105,sh,W1('chest')),R(0,1.445,-.004,.24,.122,sh,W1('chest')),R(0,1.4,-.002,.238,.127,sh,W1('chest')),R(0,1.34,.005,.22,.13,sh,W1('chest')),
   R(0,1.24,.008,.19,.122,sh,W2('spine','chest',.4)),R(0,1.13,.005,.17,.112,sh,W1('spine')),R(0,1.05,0,.165,.108,sh,W2('hips','spine',.5)),R(0,1.035,0,.168,.11,sp,W2('hips','spine',.3)),
   R(0,.97,-.005,.172,.115,sp,W1('hips')),R(0,.9,-.005,.15,.105,sp,W1('hips'),.03)],16);
  /* szyja */
  B.tube([R(0,1.66,.005,.05,.05,sk,W1('head')),R(0,1.6,.005,.054,.052,sk,W2('neck','head',.3)),R(0,1.52,0,.058,.056,sk,W1('neck'),.02)],10);
  /* nogi */
  [1,-1].forEach(function(s){var S=s>0?'L':'R';var th='thigh'+S,sn='shin'+S,ft='foot'+S;var x=s*.1;
   B.tube([R(x*.9,1.0,0,.1,.1,sp,W2('hips',th,.5),.02),R(x,.92,0,.108,.106,sp,W1(th)),R(x*1.03,.8,.006,.105,.103,sp,W1(th)),R(x*1.03,.79,.006,.096,.096,sk,W1(th)),
    R(x*1.01,.66,.008,.086,.088,sk,W1(th)),R(x,.53,.01,.066,.07,sk,W2(th,sn,.5)),R(x,.47,.004,.066,.07,so,W2(th,sn,.85)),R(x,.37,-.012,.072,.08,so,W1(sn)),R(x,.24,0,.05,.054,so,W1(sn)),R(x,.12,0,.042,.044,so,W2(sn,ft,.35),.02)],14);
   B.ell(x,.055,.045,.052,.05,.135,bt,W1(ft),6,12);
   B.ell(x,.1,0,.045,.04,.05,bt,W2(sn,ft,.6),4,10)});
  /* ręce: rękaw, przedramię, dłoń */
  [1,-1].forEach(function(s){var S=s>0?'L':'R';var ua='uarm'+S,fa='farm'+S,hd='hand'+S;var x=s*.215;var sl=o.gk?sh:sk;
   var gw=o.gk?1.25:1;
   B.tube([R(x*.86,1.47,0,.056,.054,sh,W2('chest',ua,.6),.02),R(x*.98,1.43,0,.068,.064,sh,W2('chest',ua,.85)),R(x*1.05,1.34,0,.064,.06,sh,W1(ua)),R(x*1.07,1.3,0,.062,.058,o.gk?sh:tr,W1(ua)),R(x*1.07,1.288,0,.053,.052,sl,W1(ua)),
    R(x*1.08,1.17,.005,.048,.047,sl,W2(ua,fa,.5)),R(x*1.1,1.06,.01,.045,.042,sl,W1(fa)),R(x*1.12,.975,.012,.032,.029,sl,W2(fa,hd,.3)),R(x*1.125,.94,.014,.036*gw,.024*gw,gl,W1(hd)),R(x*1.13,.89,.016,.04*gw,.022*gw,gl,W1(hd)),R(x*1.13,.845,.016,.03*gw,.018*gw,gl,W1(hd),.015)],14)});
  /* włosy i uszy (kolor), nos */
  if(o.hs!==0){var tm=o.hs===1?.95:o.hs===2?1.25:1.55;B.ell(0,1.725,-.012,.1,.128,.114,hc,W1('head'),7,18,tm)}
  [1,-1].forEach(function(s){B.ell(s*.093,1.71,-.002,.016,.03,.022,sk,W1('head'),4,8)});
  B.ell(0,1.7,.1,.011,.02,.014,sk,W1('head'),4,8);
  var n0=B.idx.length;
  /* głowa z twarzą (osobny materiał) */
  B.ell(0,1.715,.008,.093,.12,.105,new T3.Color(1,1,1),W1('head'),14,20);
  var g=new T3.BufferGeometry();g.setIndex(B.idx);g.setAttribute('position',new T3.Float32BufferAttribute(B.pos,3));g.setAttribute('color',new T3.Float32BufferAttribute(B.col,3));g.setAttribute('uv',new T3.Float32BufferAttribute(B.uv,2));
  g.setAttribute('skinIndex',new T3.Uint16BufferAttribute(B.si,4));g.setAttribute('skinWeight',new T3.Float32BufferAttribute(B.sw,4));g.computeVertexNormals();
  g.addGroup(0,n0,0);g.addGroup(n0,B.idx.length-n0,1);gcache[key]=g;return g}
 function faceTex2(skin,hair,eye,beard,hs){var c=cvs(512,256),x=c.getContext('2d');var sc='#'+skin.getHexString(),hcol='#'+hair.getHexString();
  x.fillStyle=sc;x.fillRect(0,0,512,256);
  /* cień na policzkach i pod brodą */
  var g=x.createLinearGradient(0,150,0,256);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(90,40,20,.25)');x.fillStyle=g;x.fillRect(0,150,512,106);
  /* włosy z tyłu i na górze (u 0.5-1.0 to tył głowy) */
  if(hs!==0){x.fillStyle=hcol;x.fillRect(0,0,512,hs===3?70:48);x.beginPath();x.ellipse(384,60,150,hs>=2?120:80,0,0,7);x.fill()}
  else{x.fillStyle='rgba(40,25,15,.35)';x.fillRect(0,0,512,40);x.beginPath();x.ellipse(384,50,140,70,0,0,7);x.fill()}
  var cx=128;
  /* brwi */
  x.strokeStyle=hcol;x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(cx-38,98);x.quadraticCurveTo(cx-24,90,cx-10,96);x.stroke();x.beginPath();x.moveTo(cx+10,96);x.quadraticCurveTo(cx+24,90,cx+38,98);x.stroke();
  /* oczy */
  [-1,1].forEach(function(s){var ex=cx+s*22,ey=113;x.fillStyle='rgba(90,50,30,.18)';x.beginPath();x.ellipse(ex,ey-3,14,8,0,0,7);x.fill();x.fillStyle='#f6f4ef';x.beginPath();x.ellipse(ex,ey,10,5.5,0,0,7);x.fill();x.fillStyle=eye;x.beginPath();x.arc(ex+s*.5,ey,4.8,0,7);x.fill();x.fillStyle='#111';x.beginPath();x.arc(ex+s*.5,ey,2.3,0,7);x.fill();x.fillStyle='#fff';x.fillRect(ex-1,ey-4,2,2);
   x.strokeStyle='rgba(40,20,10,.85)';x.lineWidth=2.5;x.beginPath();x.ellipse(ex,ey,10,5.5,0,Math.PI*1.05,Math.PI*1.95);x.stroke()});
  /* nos i usta */
  x.fillStyle='rgba(120,60,40,.25)';x.beginPath();x.ellipse(cx,146,10,5,0,0,7);x.fill();x.fillStyle='rgba(120,60,40,.18)';x.fillRect(cx-3,112,6,30);
  x.fillStyle='#b5645a';x.beginPath();x.ellipse(cx,172,17,5.5,0,0,7);x.fill();x.strokeStyle='rgba(80,20,20,.7)';x.lineWidth=2;x.beginPath();x.moveTo(cx-17,172);x.quadraticCurveTo(cx,175,cx+17,172);x.stroke();
  x.fillStyle='rgba(255,140,120,.12)';x.beginPath();x.arc(cx-40,150,14,0,7);x.fill();x.beginPath();x.arc(cx+40,150,14,0,7);x.fill();
  if(beard){x.fillStyle=hcol;x.globalAlpha=.5;x.beginPath();x.ellipse(cx,188,46,30,0,0,Math.PI);x.fill();x.fillRect(cx-50,150,12,40);x.fillRect(cx+38,150,12,40);x.globalAlpha=1}
  var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.anisotropy=4;return t}
 var bodyM=new T3.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:0});
 var numMats={};function numMat(n,col){var k=n+col;if(!numMats[k]){var cc=cvs(128,128),x=cc.getContext('2d');x.font='400 118px Anton,Impact,Arial';x.lineWidth=6;x.strokeStyle=col==='#ffffff'?'rgba(0,0,0,.35)':'rgba(255,255,255,.35)';x.textAlign='center';x.textBaseline='middle';x.strokeText(String(n),64,70);x.fillStyle=col;x.fillText(String(n),64,70);var tt=new T3.CanvasTexture(cc);tt.encoding=T3.sRGBEncoding;numMats[k]=new T3.MeshStandardMaterial({map:tt,transparent:true,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,side:T3.DoubleSide})}return numMats[k]}
 var numG=new T3.PlaneGeometry(.3,.3),blobG=new T3.PlaneGeometry(1.1,1.1);
 var men=[];var SC=1.42;
 function myCode(){try{return window.SS.S().me}catch(e){return ''}}
 var HC={};function hm(c){return HC[c]||(HC[c]=new T3.MeshStandardMaterial({color:lin(c),roughness:.7}))}
 var NG={};function numGeo(code,lv){var ck=code+(lv||0);if(NG[ck])return NG[ck];var g=new T3.PlaneGeometry(.24,.24,6,6),p=g.attributes.position,q=LMCH.geoV(code,lv||0).attributes.position;
  for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i)+.80,z=0,bd=9;for(var k=0;k<q.count;k++){if(q.getZ(k)>0)continue;var dx=q.getX(k)+x,dy=q.getY(k)-y,d=dx*dx+dy*dy;if(d<bd){bd=d;z=q.getZ(k)}}p.setXYZ(i,-x,y-.86,z)}
  for(var it=0;it<3;it++){var zs=[];for(i=0;i<p.count;i++){var c=i%7,r=(i/7)|0,s=0,n=0;for(var a=-1;a<2;a++)for(var b=-1;b<2;b++){var cc=c+a,rr=r+b;if(cc<0||cc>6||rr<0||rr>6)continue;s+=p.getZ(rr*7+cc);n++}zs.push(s/n)}for(i=0;i<p.count;i++)p.setZ(i,zs[i])}for(i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-.014);return NG[ck]=g}
 function myCode(){try{return window.SS.S().me}catch(e){return ''}}
 function raceD(d,team){var r=team;try{if(d.t==='P'){var p=window.SS.P(d.id);if(p)r=window.SS.raceOf(p)}else if(d.rc)r=d.rc}catch(e){}return LMCH.has(r)?r:team}
 function mkPlayer(d,i){var k=KIT[d.t],gk=d.slot==='GK';var g=new T3.Group();var team=d.t==='P'?myCode():M.opp,code=raceD(d,team),alien=code!==team;
  var hx=function(c){return '#'+c.getHexString()};var kit=gk?(d.t==='P'?{s:'#ff8a1e',t:'#1d1d24',h:'#1d1d24'}:{s:'#f4d21f',t:'#1d1d24',h:'#1d1d24'}):{s:hx(k.sh),t:hx(k.tr),h:hx(k.tr)};
  var lv=alien||d.bare?0:d.id!=null&&d.t==='P'?LMCH.lookOf(d.id):(i*3+2+(i/5|0))%LMCH.nLook(code);var mesh=new T3.SkinnedMesh(LMCH.geoV(code,lv),d.bare?LMCH.bare(code,JSON.stringify(kit),kit,mob):alien&&LMCH.suit?LMCH.suit(code,team,JSON.stringify(kit),kit,mob):LMCH.material(code,JSON.stringify(kit),kit,mob,lv));var bs=mkBones();mesh.add(bs.arr[0]);mesh.bind(new T3.Skeleton(bs.arr));mesh.castShadow=true;mesh.receiveShadow=!mob;mesh.frustumCulled=false;LMCH.extras(code,lv,bs.map,kit,i%11===2);if(alien)LMCH.costume(code,team,bs.map,mob);
  var ncol=gk?'#1d1d24':k.num;var nb=new T3.Mesh(numGeo(code,lv),numMat(d.num||i%11+1,ncol));bs.map.chest.add(nb);if(d.bare){nb.visible=false;mesh.add(LMCH.badge(code,lv,'Q'+team,k.c1||'#d3202e',mesh.skeleton));var fl=new T3.Group(),st_=new T3.Mesh(new T3.CylinderGeometry(.034,.034,.44,10),new T3.MeshStandardMaterial({color:0xd01824,roughness:.6})),tp_=new T3.Mesh(new T3.SphereGeometry(.075,12,10),new T3.MeshBasicMaterial({color:new T3.Color(5,.55,.35),toneMapped:false}));st_.position.y=-.16;tp_.position.y=-.40;fl.add(st_);fl.add(tp_);fl.position.set(-.02,-.06,.02);bs.map.handR.add(fl);R.fl={tip:tp_,li:new T3.PointLight(0xff2a18,6,12,1.6),sm:[],t:0,w:new T3.Vector3()};scene.add(R.fl.li);for(var sq=0;sq<(mob?26:46);sq++){var sp_1=new T3.Sprite(new T3.SpriteMaterial({map:ptx,color:0xff5546,transparent:true,opacity:0,depthWrite:false}));sp_1.userData={t:9,vx:0,vz:0};scene.add(sp_1);R.fl.sm.push(sp_1)}}else if(LMCH.badge)mesh.add(LMCH.badge(code,lv,team,gk?'#1d1d24':k.num,mesh.skeleton));
  g.add(mesh);var blob=new T3.Mesh(blobG,blobM);blob.rotation.x=-Math.PI/2;blob.position.y=.02;g.add(blob);
  var vs=.94+((i*37)%13)/100;g.scale.setScalar(SC*vs);scene.add(g);
  return {g:g,B:bs.map,nb:nb,ncol:ncol,num:d.num,id:d.id,ph:Math.random()*6,yaw:d.t==='P'?Math.PI/2:-Math.PI/2,lab:null,labName:null,lsp:0}}
 function label(m,d,show){if(!show||!d.name){if(m.lab)m.lab.visible=false;return}
  if(m.labName!==d.name){if(m.lab){scene.remove(m.lab);m.lab.material.map.dispose()}var sp=new T3.Sprite(new T3.SpriteMaterial({map:labelTex(T3,d.name,d.t==='P'?'rgba(220,20,60,.95)':'rgba(6,12,30,.9)',d.num),depthTest:false,sizeAttenuation:false}));var ls=tall?.16:.11;sp.scale.set(ls,ls*.22,1);sp.renderOrder=10;scene.add(sp);m.lab=sp;m.labName=d.name}
  m.lab.visible=true;m.lab.position.set(m.g.position.x,2.15*SC,m.g.position.z)}
 /* konfetti */
 var CN=mob?120:240,conf=new T3.InstancedMesh(new T3.PlaneGeometry(.22,.13),new T3.MeshBasicMaterial({side:T3.DoubleSide}),CN);conf.visible=false;scene.add(conf);
 var cp=[];var dummy=new T3.Object3D();
 function confetti(x,z,cols){cp=[];for(var i=0;i<CN;i++){cp.push({x:x+(Math.random()-.5)*14,y:6+Math.random()*10,z:z+(Math.random()-.5)*14,vy:-(1.6+Math.random()*2),vx:(Math.random()-.5)*2,r:Math.random()*6});conf.setColorAt(i,new T3.Color(cols[i%cols.length]))}conf.instanceColor.needsUpdate=true;conf.visible=true}
 /* efekty kinowe */
 var PN=mob?60:120,puffs=[],ptx=puffTex(T3);for(var pi=0;pi<PN;pi++){var spm=new T3.Sprite(new T3.SpriteMaterial({map:ptx,transparent:true,depthWrite:false,opacity:0,color:0xf4f8ff}));spm.visible=false;scene.add(spm);puffs.push({s:spm,t:9,life:1,vx:0,vy:0,vz:0,sc:1})}var pIdx=0;
 function puff(x,z,n,pow,y0){for(var k=0;k<n;k++){var p=puffs[pIdx++%PN];p.t=0;p.life=.5+Math.random()*.6;p.vx=(Math.random()-.5)*pow;p.vz=(Math.random()-.5)*pow;p.vy=Math.random()*pow*.6+.4;p.sc=.16+Math.random()*.26;p.s.position.set(x+(Math.random()-.5)*.4,(y0||.1),z+(Math.random()-.5)*.4);p.s.visible=true}}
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
  /* śnieg spod butów i przy wślizgach/paradach */
  V.dots.forEach(function(d,i){var m=men[i];if(!m)return;var kk=d.kick>0&&!(m.pk>0);if(kk)puff(m.g.position.x,m.g.position.z,6,3);m.pk=d.kick;
   if((d.slide||d.dv)&&Math.random()<.5)puff(m.g.position.x,m.g.position.z,2,2.4);if(d.fall&&d.fall<.4&&Math.random()<.5)puff(m.g.position.x,m.g.position.z,2,2);
   if(m.lsp>6&&Math.random()<dt*7)puff(m.g.position.x,m.g.position.z,1,.9)});
  puffs.forEach(function(p){if(p.t>=p.life){if(p.s.visible){p.s.visible=false}return}p.t+=dt;var k=p.t/p.life;p.s.position.x+=p.vx*dt;p.s.position.z+=p.vz*dt;p.s.position.y+=p.vy*dt;p.vy-=2.5*dt;if(p.s.position.y<.05)p.s.position.y=.05;var sc=p.sc*(1+k*2.2);p.s.scale.set(sc,sc,sc);p.s.material.opacity=.6*(1-k)});
  /* smuga piłki */
  var bp=ball.position,spd=Math.hypot(b.vx||0,b.vy||0,b.vz||0);thist.unshift([bp.x,bp.y,bp.z]);if(thist.length>TN)thist.pop();
  trail.forEach(function(t,k){var h=thist[k];if(!h||spd<11){t.material.opacity*=.8;return}t.position.set(h[0],h[1],h[2]);var f=1-k/TN;t.scale.set(.55*f+.1,.55*f+.1,1);t.material.opacity=.55*f*Math.min(1,(spd-11)/8)});
  crowdT.value+=dt;crowdU.value+=((V.fx.banner?1:V.camMode==='shot'?.45:0)-crowdU.value)*Math.min(1,dt*3);
  rockets(dt);
  if(R.fl&&dt){var F2=R.fl;F2.tip.getWorldPosition(F2.w);F2.li.position.copy(F2.w);F2.li.intensity=4.4+Math.random()*2.2;F2.tip.scale.setScalar(.85+Math.random()*.5);for(var fj=0;fj<(mob?2:4);fj++)spark(F2.w.x,F2.w.y,F2.w.z,(Math.random()-.5)*2.6,Math.random()*2.4,(Math.random()-.5)*2.6,fj%2?'#ff2010':'#ff6a3a',2,.28+Math.random()*.25);
   F2.t-=dt;var bn_=F2.t<=0;if(bn_)F2.t=mob?.09:.055;F2.sm.forEach(function(q){var u=q.userData;if(u.t>2.4){if(!bn_){q.material.opacity=0;return}bn_=false;u.t=0;u.vx=.5+Math.random()*.5;u.vz=(Math.random()-.5)*.5;q.position.copy(F2.w)}u.t+=dt;var k=u.t/2.4;q.position.x+=u.vx*dt;q.position.y+=(1.5-k*.6)*dt;q.position.z+=u.vz*dt;var z_=.3+k*2.1;q.scale.set(z_,z_,1);q.material.opacity=.42*Math.sin(Math.min(1,k*1.05)*Math.PI)})}
  /* fajerwerki po golu */
  var bn=V.fx.banner;if(bn&&bn!==lastFwBan){lastFwBan=bn;fwOn=6.5;var gx=(bn.team==='P'?1:-1)*(L/2+12);var cl=bn.team==='P'?[pk.c1,pk.c2,'#ffd54a','#ffffff']:[oc.c1,oc.c2,'#ffd54a','#ffffff'];for(var q=0;q<6;q++)fwQ.push({t:.25+q*.38,x:gx+(Math.random()-.5)*10,y:30+Math.random()*16,z:(Math.random()-.5)*60,c:cl})}
  for(var qi=fwQ.length-1;qi>=0;qi--){fwQ[qi].t-=dt;if(fwQ[qi].t<=0){var f=fwQ[qi];firework(f.x,f.y,f.z,f.c);fwQ.splice(qi,1)}}
  if(fwOn>0)fwOn-=dt;if(fwOn>0||opts.party){for(var fi=0;fi<FWN;fi++){var p=fw[fi];if(p.t>2.2){if(fwP[fi*3+1]>-90){fwP[fi*3+1]=-99}continue}p.t+=dt;p.vx*=.985;p.vz*=.985;p.vy=p.vy*.985-4.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;fwP[fi*3]=p.x;fwP[fi*3+1]=p.y;fwP[fi*3+2]=p.z;var a=Math.max(0,Math.min(1,(2.2-p.t)/(p.L||2.2)));fwC[fi*3]=p.c.r*a;fwC[fi*3+1]=p.c.g*a;fwC[fi*3+2]=p.c.b*a}
  fwG.attributes.position.needsUpdate=true;fwG.attributes.color.needsUpdate=true}fwPts.visible=fwOn>0||!!opts.party;
  /* intro w stylu TV */
  if(introT>0){introT-=dt;var k2=1-introT/2.8;var ke=k2*k2*(3-2*k2);cam.position.set(lerp(-9,0,ke),lerp(16,12.5,ke),lerp(38,30,ke));cam.lookAt(lerp(-4,0,ke),lerp(3.5,.9,ke),lerp(-9,-1.5,ke));if(tall){cam.position.set(lerp(-27,-15,ke),lerp(19,13,ke),0);cam.lookAt(4,.4,0)}eIn.style.opacity=introT<.6?introT/.6:Math.min(1,k2*4);if(introT<=0){eIn.style.display='none';if(!opts.party){R.ib=1;R.ip=cam.position.clone();R.iq=cam.quaternion.clone()}camPos=cam.position.clone();lk=tall?new T3.Vector3(4,.4,0):new T3.Vector3(0,.9,-1.5)}}}
 /* nakładka DOM */
 var ov=document.createElement('div');ov.className='ss3-ov';ov.innerHTML='<div class="ss3-fade"></div><div class="ss3-flash"></div><div class="ss3-ban"><b></b><span></span></div><div class="ss3-big"></div><div class="ss3-card"><i></i><b></b><span>ŻÓŁTA KARTKA</span></div><div class="ss3-min"></div><button class="ss3-rep" data-a="skipRep">POWTÓRKA · pomiń ⏭</button><div class="ss3-intro"><small>LIGA MIKOŁAJA</small><b></b><i>vs</i><b></b><span></span></div>';wrap.appendChild(ov);
 var eFade=ov.querySelector('.ss3-fade'),eFlash=ov.querySelector('.ss3-flash'),eBan=ov.querySelector('.ss3-ban'),eBig=ov.querySelector('.ss3-big'),eRep=ov.querySelector('.ss3-rep');var eCard=ov.querySelector('.ss3-card'),eMin=ov.querySelector('.ss3-min');var eIn=ov.querySelector('.ss3-intro'),introT=0;try{var SSx=window.SS,me0=SSx.S().me,hm0=M.home||M.neutral;var bb=eIn.querySelectorAll('b');bb[0].textContent=SSx.tn(hm0?me0:M.opp);bb[1].textContent=SSx.tn(hm0?M.opp:me0);eIn.querySelector('span').textContent=M.stage||'';}catch(e){}introT=opts.noIntro?0:2.8;
 var shake=0,netK=0,netDir=1,lastBan=null,orb=0;
 function onResize(){var s2=size();renderer.setSize(s2[0],s2[1],false);if(comp){comp.setSize(s2[0],s2[1]);gradeP.uniforms.asp.value=s2[0]/s2[1];if(fxP)fxP.uniforms.resolution.value.set(1/(s2[0]*renderer.getPixelRatio()),1/(s2[1]*renderer.getPixelRatio()))}cam.aspect=s2[0]/s2[1];tall=s2[1]>s2[0]*1.05;cam.fov=tall?52:30;cam.updateProjectionMatrix()}
 onResize();var ro=window.ResizeObserver?new ResizeObserver(onResize):null;if(ro)ro.observe(wrap);else window.addEventListener('resize',onResize);
 var R={ok:true},camPos=null,tmp=new T3.Vector3(),tmp2=new T3.Vector3(),lk=null;
 var FM=new T3.Matrix4(),tM=new T3.Matrix4(),FR=new T3.Frustum(),sS=new T3.Sphere();var cV=new T3.Vector3(),lV=new T3.Vector3(),sT=new T3.Vector3(),sC=new T3.Vector3();
 function soft(c,t,v,st,dt,mx){if(!dt)return;var o=2/st,x=o*dt,e=1/(1+x+.48*x*x+.235*x*x*x);sC.copy(c).sub(t);var m=mx*st,l=sC.length();if(l>m)sC.multiplyScalar(m/l);sT.copy(sC).multiplyScalar(o).add(v).multiplyScalar(dt);var gx=c.x-sC.x,gy=c.y-sC.y,gz=c.z-sC.z;v.addScaledVector(sT,-o).multiplyScalar(e);c.set(gx+(sC.x+sT.x)*e,gy+(sC.y+sT.y)*e,gz+(sC.z+sT.z)*e)}
 function soft1(o,k,vk,t,st,dt){if(!dt)return;var w=2/st,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=o[k]-t,q=(o[vk]+w*c)*dt;o[vk]=(o[vk]-w*q)*e;o[k]=t+(c+q)*e}
 function ease(v){return v<0?0:v>1?1:v}
 /* automatyczna jakość: gdy telefon nie wyrabia, gra sama schodzi z efektów */
 var qT=0,qN=0,qL=0,qS=0;function autoQ(){var n=performance.now(),d=n-qL;qL=n;if(d>400||introT>0)return;qT+=d;qN++;if(qN<45)return;var fps=1000*qN/qT;qT=qN=0;if(fps>=(qS<2?51:36)||qS>=3)return;qS++;
  if(qS===1){renderer.setPixelRatio(1);if(comp)comp.setPixelRatio(1);onResize()}else if(qS===2){if(bloomP)bloomP.enabled=false;if(fxP)fxP.enabled=false}else{renderer.shadowMap.autoUpdate=false;sun.castShadow=false;renderer.setPixelRatio(.8);if(comp)comp.setPixelRatio(.8);onResize()}}
 R.fire=fire;R.intro=function(){return introT>0};R.frame=function(V,dt){dt=dt||0;if(opts.party)fwOn=1;autoQ();
  if(!men.length)V.dots.forEach(function(d,i){men.push(mkPlayer(d,i))});
  var b=V.ball,bx=b.x-L/2,bz=b.y-W/2;
  V.dots.forEach(function(d,i){var m=men[i];if(m.id!==d.id){scene.remove(m.g);if(m.lab)scene.remove(m.lab);var om=m;m=men[i]=mkPlayer(d,i);m.yaw=om.yaw;m.ph=om.ph}var B=m.B;if(d.tackle>(m.ltk||0)+.01)m.tk0=d.tackle;m.ltk=d.tackle||0;if(m.num!==d.num){m.num=d.num;m.nb.material=numMat(d.num,m.ncol)}var x=d.x-L/2,z=d.y-W/2;var sp=Math.hypot(d.vx,d.vy);m.lsp+=(sp-m.lsp)*Math.min(1,dt*8);sp=m.lsp;
   m.g.position.set(x,0,z);var faceBall=(d.slot==='GK'&&b.owner!==d)||(d.t!==V.poss&&sp<4.5&&!d.task);var ty=(sp>.8&&!faceBall)?Math.atan2(d.vx,d.vy):Math.atan2(bx-x,bz-z);var dy=ty-m.yaw;while(dy>Math.PI)dy-=6.283;while(dy<-Math.PI)dy+=6.283;if(!d.fall&&!d.slide){m.yv=(m.yv||0)+(clamp(dy*(sp>3?8:5.5),-9,9)-(m.yv||0))*Math.min(1,dt*12);m.yaw+=m.yv*dt}m.g.rotation.y=m.yaw;
   var busy=d.fall||d.slide,amp=busy?0:clamp(sp/7,0,1),spr=busy?0:clamp((sp-5)/3,0,1),an=dt*(V.replay?.5:(V.ts||1)),ac=dt?(sp-(m.osp||0))/dt:0;m.osp=sp;m.acc=(m.acc||0)+(clamp(ac,-14,14)-(m.acc||0))*Math.min(1,dt*5);m.trn=(m.trn||0)+(clamp(dy*5,-1,1)-(m.trn||0))*Math.min(1,dt*5);
   /* kierunek ruchu względem tułowia: krok odstawny i cofanie zamiast ślizgania */
   var rel=sp>.4?Math.atan2(d.vx,d.vy)-m.yaw:0;while(rel>Math.PI)rel-=6.283;while(rel<-Math.PI)rel+=6.283;var back=Math.abs(rel)>1.9?-1:1;if(back<0)rel+=rel>0?-Math.PI:Math.PI;m.rel=(m.rel||0)+(clamp(rel,-.95,.95)-(m.rel||0))*Math.min(1,dt*7);m.bk=(m.bk==null?1:m.bk)+(back-(m.bk==null?1:m.bk))*Math.min(1,dt*7);
   var go=busy?0:clamp(sp/1.6,0,1),w=clamp((sp-2.1)/2.6,0,1),str=lerp(clamp(sp/2.2,.35,1),clamp(.66+sp*.066,.75,1.2),w);
   m.ph+=an*6.283*(sp<.4?.5:(lerp(.62+.42*sp,.95+.205*sp,w)))*(m.bk<0?-1:1);var c1=m.ph/6.283,sw=Math.sin(m.ph),cw=Math.cos(m.ph);
   function leg(c){return[lerp(gait(GAIT.wh,c),gait(GAIT.rh,c),w)*str*go,lerp(gait(GAIT.wk,c),gait(GAIT.rk,c),w)*lerp(1,str,.6)*go+.05,lerp(gait(GAIT.wa,c),gait(GAIT.ra,c),w)*go]}
   var lL=leg(c1),lR=leg(c1+.5),LN=clamp(m.acc*.020*m.bk+(.05*w+.11*spr)*go,-.24,.34);
   /* wysokość bioder wynika z ustawienia nóg: noga podporowa dotyka murawy, w biegu dochodzi faza lotu */
   var fL=.54-.23*Math.cos(lL[0])-.22*Math.cos(lL[0]-lL[1]),fR=.54-.23*Math.cos(lR[0])-.22*Math.cos(lR[0]-lR[1]),air=Math.max(0,Math.sin((c1*2-.76)*6.283));
   B.root.position.set(sw*.018*go,-(Math.min(fL,fR)-.09)*.92+air*.055*w*go,0);B.root.scale.set(1,1,1);B.root.rotation.set(LN*.62,0,-m.trn*.20*amp);
   B.hips.rotation.set(0,m.rel*go*.75-sw*.10*go*(1+w),sw*.05*go);B.spine.rotation.set(LN*.35,-m.rel*go*.45+sw*.12*go*(1+.6*w),-sw*.04*go);B.chest.rotation.set(.03*go,-m.rel*go*.3+sw*.10*go*(1+.6*w),-sw*.02*go);
   B.neck.rotation.set(-LN*.45,0,0);B.head.rotation.set(-LN*.4+Math.sin(m.ph*2-1.1)*.035*go,0,Math.sin(m.ph-.6)*.035*go);
   B.thighL.rotation.set(-lL[0],0,-.035);B.thighR.rotation.set(-lR[0],0,.035);B.shinL.rotation.set(lL[1],0,0);B.shinR.rotation.set(lR[1],0,0);B.footL.rotation.set(lL[2],0,0);B.footR.rotation.set(lR[2],0,0);
   var aa=lerp(.62,1.02,w)*go;B.uarmL.rotation.set(-(lR[0]-.14*go)*aa+.08*w*go,.10*w*go,.10+.08*go);B.uarmR.rotation.set(-(lL[0]-.14*go)*aa+.08*w*go,-.10*w*go,-.10-.08*go);
   B.farmL.rotation.set(-.26-lerp(.22,1.22,w)*go-lR[0]*.32*go,0,0);B.farmR.rotation.set(-.26-lerp(.22,1.22,w)*go-lL[0]*.32*go,0,0);
   /* głowa śledzi piłkę */
   var hy0=Math.atan2(bx-x,bz-z)-m.yaw;while(hy0>Math.PI)hy0-=6.283;while(hy0<-Math.PI)hy0+=6.283;m.hy=(m.hy||0)+(clamp(hy0,-1.05,1.05)*.75-(m.hy||0))*Math.min(1,dt*6);B.head.rotation.y=m.hy;B.neck.rotation.y=m.hy*.25;B.head.rotation.x-=clamp((b.z-1.5)*.10,0,.4);
   if(sp<.7&&!busy){var br=Math.sin(m.ph*.45)*.03,ws=Math.sin(m.ph*.31+i*2);B.hips.rotation.z=ws*.05;B.spine.rotation.z=-ws*.05;B.root.position.x=ws*.03;B.root.position.y=Math.abs(Math.sin(m.ph*.45))*.025;B.spine.rotation.x=.03+br;B.uarmL.rotation.z=.14;B.uarmR.rotation.z=-.14;B.farmL.rotation.x=-.25;B.farmR.rotation.x=-.25;B.thighL.rotation.z=-.06;B.thighR.rotation.z=.06}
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
   if(d.cele){var cc=d.t==='P'?myCode():M.opp,ph=m.ph,lead=V.hl&&V.hl.shooter===d,cs=lead?9:i%3;B.farmL.rotation.x=-.2;B.farmR.rotation.x=-.2;
    if(lead&&cc==='REN'){var gp=Math.sin(ph*1.6);B.root.position.y=Math.abs(gp)*.55;B.thighL.rotation.x=-.9*Math.max(0,gp);B.thighR.rotation.x=-.9*Math.max(0,gp);B.shinL.rotation.x=1.2*Math.abs(gp);B.shinR.rotation.x=1.2*Math.abs(gp);B.uarmL.rotation.set(-1.5,0,.2);B.uarmR.rotation.set(-1.5,0,-.2);B.farmL.rotation.x=-1.2;B.farmR.rotation.x=-1.2;B.spine.rotation.x=.25}
    else if(lead&&cc==='PIN'){var sl=Math.min(1,(m.ct=(m.ct||0)+.016)*2.5);B.root.rotation.x=1.35*sl;B.root.position.y=.18-HY*Math.cos(1.35*sl)*.0;B.root.position.z=-.75*sl;B.uarmL.rotation.set(.3,0,.5);B.uarmR.rotation.set(.3,0,-.5);B.neck.rotation.x=-.6*sl;B.head.rotation.x=-.3*sl;B.thighL.rotation.x=.1;B.thighR.rotation.x=.1}
    else if(lead&&cc==='SOW'){var fl=Math.sin(ph*3.2);B.uarmL.rotation.set(0,0,1.3+fl*.6);B.uarmR.rotation.set(0,0,-1.3-fl*.6);B.farmL.rotation.x=0;B.farmR.rotation.x=0;B.root.position.y=.35+Math.sin(ph*1.6)*.15;B.thighL.rotation.x=-.3;B.thighR.rotation.x=-.3;B.shinL.rotation.x=.6;B.shinR.rotation.x=.6}
    else if(lead&&cc==='NIE'){var bt=Math.sin(ph*2.4);B.uarmL.rotation.set(-1.1,0,.9+.3*Math.max(0,bt));B.uarmR.rotation.set(-1.1,0,-.9-.3*Math.max(0,-bt));B.farmL.rotation.x=-1.9;B.farmR.rotation.x=-1.9;B.spine.rotation.x=-.25;B.neck.rotation.x=-.5;B.head.rotation.x=-.4}
    else if(lead&&(cc==='PIE'||cc==='ELF')){m.g.rotation.y+=.11;B.uarmL.rotation.set(0,0,2.5);B.uarmR.rotation.set(0,0,-2.5);B.root.position.y=Math.abs(Math.sin(ph*1.3))*.45;B.thighR.rotation.x=-.5;B.shinR.rotation.x=1.1}
    else if(lead&&cc==='BAL'){B.uarmL.rotation.set(0,0,1.8+Math.sin(ph*4)*.8);B.uarmR.rotation.set(0,0,-1.8+Math.sin(ph*4+1)*.8);B.head.rotation.z=Math.sin(ph*2.2)*.5;B.neck.rotation.z=Math.sin(ph*2.2)*.25;B.root.position.y=Math.abs(Math.sin(ph*1.1))*.3}
    else if(lead&&cc==='ZRZ'){B.uarmL.rotation.set(-1.25,0,-.5);B.uarmR.rotation.set(-1.25,0,.5);B.farmL.rotation.set(-1.7,0,0);B.farmR.rotation.set(-1.7,0,0);B.head.rotation.y=Math.sin(ph*1.4)*.45;B.spine.rotation.x=-.08}
    else if(cs===0){B.uarmL.rotation.set(0,0,2.75);B.uarmR.rotation.set(0,0,-2.75);B.root.position.y=Math.abs(Math.sin(ph*1.2))*.4}else if(cs===1){B.uarmL.rotation.set(0,0,1.45);B.uarmR.rotation.set(0,0,-1.45);B.spine.rotation.z=Math.sin(ph*.6)*.25}else{B.uarmL.rotation.set(-2.6,0,.3);B.uarmR.rotation.set(-2.6,0,-.3);B.root.position.y=Math.abs(Math.sin(ph))*.25}}
   else m.ct=0;
   B.uarmL.rotation.z=B.uarmL.rotation.z*.80-.16;B.uarmR.rotation.z=B.uarmR.rotation.z*.80+.16;
   if(d.touch>0&&!d.kick){var tq=Math.sin((1-d.touch/.22)*Math.PI);B.thighR.rotation.x=-.5*tq;B.shinR.rotation.x=.25+.35*tq}
   if(d.bare){var wv=Math.sin(m.ph*.9);B.uarmR.rotation.set(.12*wv,0,-2.35+.22*wv);B.farmR.rotation.set(-.1,0,-.12*wv);if(d.cele){B.uarmL.rotation.set(-1.9+.5*wv,0,.5);B.farmL.rotation.x=-1.3;B.root.position.y=Math.abs(wv)*.22;B.head.rotation.x=-.18}}
   if(d.slot==='GK'&&!d.dv&&!d.hold&&V.hl&&V.hl.stage==='shot'&&V.hl.gk===d){B.root.position.y=-.09+Math.abs(Math.sin(m.ph*1.5))*.03;B.thighL.rotation.set(-.4,0,-.12);B.thighR.rotation.set(-.4,0,.12);B.shinL.rotation.x=.75;B.shinR.rotation.x=.75;B.spine.rotation.x=.35;B.uarmL.rotation.set(-.5,0,.55);B.uarmR.rotation.set(-.5,0,-.55);B.farmL.rotation.x=-.5;B.farmR.rotation.x=-.5}
   if(d.hold&&!d.dv){B.uarmL.rotation.set(-1.25,0,-.15);B.uarmR.rotation.set(-1.25,0,.15);B.farmL.rotation.x=-.6;B.farmR.rotation.x=-.6}
   /* bramkarz: parada */
   if(d.dv){var v=d.dv,p=v.p||{ox:0,oy:0,th:0,ar:0,cr:0,fw:0},sd=d.t==='P'?1:-1,fy=sd*Math.PI/2,gs=m.g.scale.x;m.yaw=fy;m.g.rotation.y=fy;m.lsp=0;var cr=p.cr||0;
    B.root.scale.set(1,1,1);B.root.rotation.set(0,0,p.th*sd);B.root.position.set(-sd*p.ox/gs,p.oy/gs-.16*cr*Math.cos(p.th),0);
    B.hips.rotation.set(0,0,0);B.chest.rotation.set(0,0,0);B.spine.rotation.set(.45*cr*(1-p.ar),0,-p.th*sd*.10*p.ar);B.neck.rotation.set(-.1,0,0);B.head.rotation.set(-.12,0,-p.th*sd*.25*p.ar);
    var ld=p.th*sd>0?1:-1;B.thighL.rotation.set(-.75*cr-.15*p.ar,0,.12+(ld<0?.35:0)*p.ar);B.thighR.rotation.set(-.75*cr-.15*p.ar,0,-.12-(ld>0?.35:0)*p.ar);B.shinL.rotation.set(1.3*cr+.35*p.ar,0,0);B.shinR.rotation.set(1.3*cr+.2*p.ar,0,0);B.footL.rotation.set(.5*p.ar,0,0);B.footR.rotation.set(.5*p.ar,0,0);
    var az=lerp(.75,3.38,p.ar);B.uarmL.rotation.set(-.5*(1-p.ar),0,az);B.uarmR.rotation.set(-.5*(1-p.ar),0,-az);B.farmL.rotation.set(-.3*(1-p.ar),0,.18*p.ar);B.farmR.rotation.set(-.3*(1-p.ar),0,-.18*p.ar);
    if(p.fw){var fh=clamp(((p.fh||1)/gs-.95+.16*cr)/.42,-1,1),ax=-(Math.PI/2+Math.asin(fh))*p.fw;B.uarmL.rotation.set(ax,0,-.42*p.fw+.2);B.uarmR.rotation.set(ax,0,.42*p.fw-.2);B.farmL.rotation.set(-.15,0,-.3*p.fw);B.farmR.rotation.set(-.15,0,.3*p.fw)}}
   if(V.hl&&V.hl.scored&&!d.cele&&d.t!==V.hl.t&&!d.dv){B.head.rotation.x=.42;B.neck.rotation.x=.2;B.spine.rotation.x=.22;B.uarmL.rotation.z=.12;B.uarmR.rotation.z=-.12}
   var sk1=dt&&m.pr?1-Math.exp(-dt*(d.dv?34:d.kick>0||d.head>0?30:sp>.7&&!busy&&!d.cele&&!(d.tackle>0)?34:13)):1;m.pr=m.pr||{};for(var bn in B){var rr2=B[bn].rotation,o3=m.pr[bn];if(!o3){m.pr[bn]=[rr2.x,rr2.y,rr2.z];continue}if(sk1<1&&!(d.dv&&bn==='root')){o3[0]+=(rr2.x-o3[0])*sk1;o3[1]+=(rr2.y-o3[1])*sk1;o3[2]+=(rr2.z-o3[2])*sk1;rr2.set(o3[0],o3[1],o3[2])}else{o3[0]=rr2.x;o3[1]=rr2.y;o3[2]=rr2.z}}
   label(m,d,V.focus.indexOf(d)>=0)});
  ball.position.set(bx,BR+b.z,bz);var bv=dt?Math.hypot(b.x-(R.lbx||b.x),b.y-(R.lby||b.y))/dt:0;if(bv>.01&&bv<60&&dt&&R.lbx!=null){var ang=Math.atan2(b.y-R.lby,b.x-R.lbx);ball.rotateOnWorldAxis(tmp.set(Math.sin(ang),0,-Math.cos(ang)).normalize(),-bv*dt/BR)}R.lbx=b.x;R.lby=b.y;
  bsh.position.set(bx,.012,bz);var hs=clamp(1-b.z/6,.3,1);bsh.scale.set(hs,hs,hs);bsh.material.opacity=.38*hs;
  if(!R.ring){R.ring=new T3.Mesh(new T3.RingGeometry(.50,.68,40),new T3.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.8,depthWrite:false,fog:false,toneMapped:false}));R.ring.rotation.x=-Math.PI/2;R.ring.renderOrder=3;scene.add(R.ring)}var bd_=camPos?camPos.distanceTo(ball.position):30,bk=clamp(bd_*(tall?1.35:1)/38,1,tall?1.7:1.45);ball.scale.setScalar(bk);ball.position.y=BR*bk+b.z;R.ring.position.set(bx,.03,bz);R.ring.scale.setScalar(bk*(1+Math.min(b.z,6)*.07));R.ring.material.opacity=.75*clamp(1-b.z/9,.35,1);R.ring.visible=!opts.party&&V.camMode!=='celebrate'&&!b.inNet;
  /* gol: siatka, konfetti, wstrząs */
  var f=V.fx;if(f.banner&&f.banner!==lastBan){lastBan=f.banner;netK=1;netDir=f.banner.team==='P'?1:-1;shake=1;var cl=f.banner.team==='P'?[new T3.Color(pk.c1).getHex(),new T3.Color(pk.c2).getHex()]:[oc1.getHex(),oc2.getHex()];confetti(netDir*(L/2-9),0,cl)}
  nets.forEach(function(n){var gx0=n.dir*L/2,inside=(bx-gx0)*n.dir>.5&&Math.abs(bz)<3.7&&b.z<2.5;if(inside&&!n.in){n.in=1;n.hz=bz;n.hy=b.z+.2;n.t=0}if(!inside&&n.in&&(bx-gx0)*n.dir<0)n.in=0;if(n.t==null)return;n.t+=dt;var a=n.back.geometry.attributes.position,am=.95*Math.exp(-n.t*1.7)*Math.cos(n.t*9),am2=.16*Math.exp(-n.t*1.1);for(var i=0;i<a.count;i++){var lx=a.getX(i),ly=a.getY(i)+1.22,wz=-lx,dd=(wz-n.hz)*(wz-n.hz)+(ly-n.hy)*(ly-n.hy),pin=Math.min(1,ly*1.5)*Math.min(1,(2.44-ly)*2.2);a.setZ(i,n.dir*(am*Math.exp(-dd/1.1)+am2*Math.sin(n.t*11+wz*2+ly*3))*pin)}a.needsUpdate=true;if(n.t>4)n.t=null});
  sledT+=dt;var sp2x=-200+((sledT%26)/26)*400;sled.position.x=sp2x;sled.position.y=52+Math.sin(sledT*.7)*3;sled.visible=(sledT%26)<20;
  snT+=dt;var sp_=snG.attributes.position.array;for(var si2=0;si2<SN;si2++){var iy=si2*3+1;sp_[iy]-=snV[si2]*dt*1.6;sp_[si2*3]+=Math.sin(snT*.8+si2)*dt*.35;if(sp_[iy]<0){sp_[iy]=38+Math.random()*4;sp_[si2*3]=(Math.random()-.5)*150;sp_[si2*3+2]=(Math.random()-.5)*110}}snG.attributes.position.needsUpdate=true;
  if(conf.visible){var alive=0;cp.forEach(function(p,i){p.y+=p.vy*dt;p.x+=p.vx*dt;p.r+=dt*5;if(p.y>0)alive++;dummy.position.set(p.x,Math.max(0,p.y),p.z);dummy.rotation.set(p.r,p.r*.7,0);dummy.updateMatrix();conf.setMatrixAt(i,dummy.matrix)});conf.instanceMatrix.needsUpdate=true;if(!alive)conf.visible=false}
  /* kamera: TV z boku (poziomo) albo zza bramki (pionowo) */
  /* REŻYSER: najpierw ustala, CO jest ważne (piłka, zawodnik, bramka), potem liczy kadr, w którym to wszystko się mieści */
  var mode=V.camMode,H=V.hl,pts=[],aD=H&&(tall||!(H.pre&&H.pre.length))?(H.t==='O'?-1:1):(V.poss==='O'?-1:1),gX=aD*L/2,cs=1,psi,th,minD=19,st=.8,sm;
  function pt(x,y,z,r){r=r||0;pts.push([x-r,y,z],[x+r,y,z]);if(r)pts.push([x,y,z-r],[x,y,z+r])}
  function man(d,r){if(!d)return;var x=d.x-L/2,z=d.y-W/2;pt(x,0,z,r||1.1);pt(x,2.9,z,.5)}
  function goalP(g,d){pt(g,0,-3.9);pt(g,0,3.9);pt(g,2.7,-3.9);pt(g,2.7,3.9);if(d)pt(g-aD*d,0,0)}
  var bY=b.z+BR,far=Math.abs(gX-bx),shotOn=H&&(H.stage==='shot'||H.stage==='after')&&!H.foulCam&&H.stage!=='foul',scn='gra';
  if(mode==='replay'&&V.replay){var rp=V.replay;aD=rp.tm==='O'?-1:1;gX=aD*L/2;scn='powt';psi=.62;th=.15;st=.6;minD=15;goalP(gX);pt(clamp(bx,-L/2-1,L/2+1),Math.min(bY,4),clamp(bz,-W/2,W/2),.8);if(Math.abs(rp.sh.x-L/2-gX)<27)man(rp.sh)}
  else if(H&&H.pair&&(H.foulCam||H.stage==='foul')){scn='faul';psi=.25;th=.24;minD=17;st=.85;if(!H.fp||H.fpc!==H.stage){H.fp=[(H.pair[0].x+H.pair[1].x)/2-L/2+aD*2,(H.pair[0].y+H.pair[1].y)/2-W/2];H.fpc=H.stage}pt(H.fp[0],0,H.fp[1],3.6);pt(H.fp[0],3,H.fp[1],2)}
  else if(mode==='celebrate'&&H&&H.shooter){scn='gol';psi=.3;th=.2;minD=18;st=1.05;man(H.shooter,2.6);pt(clamp(bx,-L/2-2,L/2+2),Math.min(bY,3),clamp(bz,-W/2,W/2),1)}
  else if(H&&H.v==='pen'&&!H.pro){scn='karny';psi=1.02;th=.20;minD=15;goalP(gX);pt(gX-aD*11,0,0,.6);if(H.stage!=='after')man(H.shooter,1.2);if(shotOn)pt(clamp(bx,-L/2-2,L/2+2),Math.min(bY,4),clamp(bz,-9,9))}
  else if(H&&H.crn!=null||H&&H.cornerReady){cs=H.side;var fl=!H.setp;if(!fl){scn='rog1';psi=.30;th=.20;minD=11;man(H.taker,1.1);pt(gX-aD*.5,0,H.side*(W/2-.6),.7);pt(gX-aD*7,1.2,H.side*13,0);pt(bx,0,bz,.8)}else{scn='rog2';psi=.62;th=.33;minD=19;st=.72;goalP(gX);if(!shotOn){pt(clamp(bx,-L/2-1,L/2+1),Math.min(bY,5),bz,.6)}man(H.shooter);if(shotOn)pt(clamp(bx,-L/2-2,L/2+2),Math.min(bY,4.5),clamp(bz,-15,15),.4)}}
  else if(H&&H.v==='fk'&&!H.pro){scn='wolny';psi=.95;th=.25;minD=18;goalP(gX);if(H.stage!=='after')man(H.shooter,1.2);if(H.stage==='build')pt(bx,0,bz,.6);if(shotOn)pt(clamp(bx,-L/2-2,L/2+2),Math.min(bY,4.5),clamp(bz,-14,14))}
  else{
   /* gra: im bliżej bramki, tym bardziej kadr patrzy na bramkę */
   var kx=clamp((40-far)/22,0,1);if(shotOn)kx=1;kx=kx*kx*(3-2*kx);var ks=kx*aD;R.kx=R.kx==null?ks:R.kx+(ks-R.kx)*(1-Math.exp(-dt*1.1));kx=Math.abs(R.kx);psi=.55*R.kx*aD;th=lerp(.36,.27,kx);minD=lerp(41,29,kx);
   if(shotOn){scn='strzal';st=.66;goalP(gX);if(H.stage==='shot'||(H.after>1.2&&!H.scored))man(H.shooter);if(H.blocker)man(H.blocker);pt(clamp(bx,-L/2-2,L/2+2),Math.min(bY,4.5),clamp(bz,-25,25),.5)}
   else{var fb=b.fl,ow=b.owner||V.carrier;pt(clamp(bx,-L/2,L/2),Math.min(bY,5),clamp(bz,-W/2,W/2),2.6);if(fb&&fb.t<fb.T){pt(fb.x1-L/2,0,fb.y1-W/2,2.6);if(fb.h&&!fb.shot)pt((bx+fb.x1-L/2)/2,Math.min(6,fb.h*.8),(bz+fb.y1-W/2)/2)}if(ow)man(ow,2);if(ow&&ow.task&&!fb)pt(clamp(ow.task.x-L/2,-L/2,L/2),0,ow.task.y-W/2,1.5);if(H){var gw=clamp(((tall?46:58)-far)/22,0,1);gw=gw*gw*(3-2*gw);if(gw>0){var gc=clamp(bx,-L/2,L/2),gz=clamp(bz,-W/2,W/2);[-3.9,3.9].forEach(function(zz){pt(lerp(gc,gX,gw),0,lerp(gz,zz,gw));pt(lerp(gc,gX,gw),2.7*gw,lerp(gz,zz,gw))})}}st=1.05}}
  if(tall){psi=scn==='gol'||scn==='faul'?.5:scn==='rog1'?.85:scn==='rog2'?1.02:1.36;th=scn==='karny'?.20:scn==='gol'||scn==='faul'?.2:.36;minD=Math.max(minD*(scn==='gra'?.92:.95),15)}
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
   var ml=tw*.80,mr=ml,mt=tv*(tall?.68:.70),mb=tv*(tall?.54:.60),a1=-1e9,a2=-1e9,b1=-1e9,b2=-1e9,mid=0;
   for(var q=0;q<pts.length;q++){var p=pts[q],X_=p[0]*rx+p[2]*rz,Y_=p[0]*ux+p[1]*uy+p[2]*uz,Z_=p[0]*fx+p[1]*fy+p[2]*fz;a1=Math.max(a1,X_-mr*Z_);a2=Math.max(a2,-X_-ml*Z_);b1=Math.max(b1,Y_-mt*Z_);b2=Math.max(b2,-Y_-mb*Z_);mid+=Z_}
   mid/=pts.length;var cz=Math.min(-(a1+a2)/(ml+mr),-(b1+b2)/(mt+mb),mid-minD);
   var cx=(a1+mr*cz-a2-ml*cz)/2,cy=(b1+mt*cz-b2-mb*cz)/2,Dt=mid-cz;
   tmp.set(rx*cx+ux*cy+fx*mid,uy*cy+fy*mid,rz*cx+uz*cy+fz*mid);
   if(hard){R.F=tmp.clone();cV.set(0,0,0);R.D={v:Dt,w:0}}else{soft(R.F,tmp,cV,st,dt,34);soft1(R.D,'v','w',Dt,Dt>R.D.v?.75:1.5,dt)}}
  var D_=R.D.v,F_=R.F;tmp.set(F_.x-fx*D_,F_.y-fy*D_,F_.z-fz*D_);
  /* nie wjeżdżaj w trybuny: najazd po osi patrzenia, środek kadru zostaje na miejscu */
  var sl=0;function lim1(v,f,lo,hi){if(v<lo&&f>.05)sl=Math.max(sl,(lo-v)/f);if(v>hi&&f<-.05)sl=Math.max(sl,(hi-v)/f)}
  lim1(tmp.x,fx,-L/2-13,L/2+13);lim1(tmp.z,fz,-W/2-12,W/2+27);sl=Math.min(sl,D_*.6);tmp.x+=fx*sl;tmp.y+=fy*sl;tmp.z+=fz*sl;
  /* gwarancja: piłka nigdy nie wychodzi z kadru; przy brzegu kamera płynnie jedzie razem z nią */
  var ex=clamp(bx,-L/2-5,L/2+5)-tmp.x,ey=Math.min(bY,7)-tmp.y,ez=clamp(bz,-W/2-4,W/2+4)-tmp.z,Zb=Math.max(4,ex*fx+ey*fy+ez*fz),nx_=(ex*rx+ez*rz)/(Zb*tw),ny_=(ex*ux+ey*uy+ez*uz)/(Zb*tv);
  function keep(v,a,b){var m=Math.abs(v);return m<=a?0:(v<0?-1:1)*(m-a-(b-a)*Math.tanh((m-a)/(b-a)))}
  var ox=keep(nx_,.50,.80)*Zb*tw,oy=(ny_>0?keep(ny_,.42,.70):keep(ny_,.36,.60))*Zb*tv;
  tmp.x+=rx*ox+ux*oy;tmp.y+=uy*oy;tmp.z+=rz*ox+uz*oy;if(tmp.y<1.6)tmp.y=1.6;
  camPos=camPos||new T3.Vector3();camPos.copy(tmp);lk=lk||new T3.Vector3();lk.set(camPos.x+fx*20,camPos.y+fy*20,camPos.z+fz*20);
  R.scene_=scn;
  cam.position.copy(camPos);cam.lookAt(lk);if(R.ib>0){R.ib-=dt/1.1;if(hard&&V.fx.fade>.5)R.ib=0;var ik=clamp(1-R.ib,0,1);ik=ik*ik*(3-2*ik);if(ik<1){cam.position.lerpVectors(R.ip,camPos,ik);var iqq=cam.quaternion.clone();cam.quaternion.copy(R.iq).slerp(iqq,ik)}}if(opts.party){var pt0=V.pt||0,pk0=clamp(pt0/10,0,1),pe=pk0*pk0*(3-2*pk0),pa=-.75+pe*1.35,pr=lerp(31,19,pe)*(tall?1.35:1);cam.position.set(Math.sin(pa)*pr,lerp(5.6,3.6,pe),Math.cos(pa)*pr);cam.lookAt(0,lerp(3.6,4.4,pe),0);camPos.copy(cam.position)}cam.updateMatrixWorld();FM.multiplyMatrices(cam.projectionMatrix,tM.copy(cam.matrixWorld).invert());FR.setFromProjectionMatrix(FM);men.forEach(function(m){sS.center.copy(m.g.position);sS.center.y=1.4;sS.radius=3.4;m.g.visible=FR.intersectsSphere(sS)});BRD.forEach(function(m){var b=m.userData.b;m.visible=b[0]?(b[0]>0?camPos.x<b[0]+.3:camPos.x>b[0]-.3):(b[1]>0?camPos.z<b[1]+.3:camPos.z>b[1]-.3)});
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
window.SS3D={create:create,party:party};
})();
