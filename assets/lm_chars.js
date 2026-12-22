/* Liga Mikołaja: rzeźbione postacie (siatka + tekstury z wypalonymi detalami), ładowane tylko dla drużyn z meczu | qastrod.pl */
(function(){
'use strict';
var me=document.currentScript||document.querySelector('script[src*="lm_chars.js"]');var BASE=(me?me.src.replace(/lm_chars\.js.*$/,''):'assets/')+'lm/',VER='?v=lm4';
var RAW={},GEO={},MATS={},CROWD=null;
function img(u,cb){var i=new Image();i.onload=function(){cb(i)};i.onerror=function(){cb(null)};i.src=BASE+u+VER}
function one(code,cb){if(RAW[code]){cb();return}var r={},n=5;function ok(){if(--n===0){if(r.bin&&r.a)RAW[code]=r;cb()}}
 ['a','n','m','r'].forEach(function(k){img(code+'_'+k+'.webp',function(i){r[k]=i;ok()})});
 fetch(BASE+code+'.bin'+VER).then(function(x){if(!x.ok)throw 0;return x.arrayBuffer()}).then(function(b){r.bin=b;ok()}).catch(ok)}
function load(codes,cb){var L=codes.concat(['TREE']).filter(function(c,i,a){return a.indexOf(c)===i}),n=L.length+1,t0=Date.now();function d(){if(--n===0)cb()}L.forEach(function(c){one(c,d)});if(CROWD)d();else img('crowd.webp',function(i){CROWD=i;d()})}
function geo(code){if(GEO[code])return GEO[code];var T3=window.THREE,b=RAW[code].bin,h=new Uint32Array(b,0,2),n=h[0],m=h[1],o=8;
 function sl(C,len,sz){var a=new C(b.slice(o,o+len*sz));o+=len*sz;return a}
 var p=sl(Int16Array,n*3,2),u=sl(Uint16Array,n*2,2),ix=sl(Uint16Array,m,2),nr=sl(Int8Array,n*3,1),si=sl(Uint8Array,n*4,1),sw=sl(Uint8Array,n*4,1);var P=new Float32Array(n*3),N=new Float32Array(n*3),W=new Float32Array(n*4);
 for(var i=0;i<n*3;i++){P[i]=p[i]/1e4;N[i]=nr[i]/127}for(i=0;i<n;i++){var s=sw[i*4]+sw[i*4+1]+sw[i*4+2]+sw[i*4+3]||1;for(var k=0;k<4;k++)W[i*4+k]=sw[i*4+k]/s}
 var g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('normal',new T3.BufferAttribute(N,3));g.setAttribute('uv',new T3.BufferAttribute(u,2,true));g.setAttribute('skinIndex',new T3.BufferAttribute(new Uint16Array(si),4));g.setAttribute('skinWeight',new T3.BufferAttribute(W,4));g.setIndex(new T3.BufferAttribute(ix,1));g.computeBoundingSphere();return GEO[code]=g}
function tex(im,srgb,mob){var T3=window.THREE,t=im.getContext?new T3.CanvasTexture(im):new T3.Texture(im);t.needsUpdate=true;t.anisotropy=mob?2:8;if(srgb)t.encoding=T3.sRGBEncoding;return t}
function px(im,s){var c=document.createElement('canvas');c.width=c.height=s;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,s,s);return{c:c,x:x,d:x.getImageData(0,0,s,s)}}
/* świetlna obwódka jak w filmach animowanych */
function toon(mat,rim){mat.onBeforeCompile=function(s){s.fragmentShader=s.fragmentShader.replace('#include <output_fragment>','float lmR=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=lmR*(diffuseColor.rgb*.75+vec3(.05,.07,.12))*vec3(.75,.9,1.25)*'+rim.toFixed(2)+';\n#include <output_fragment>')};return mat}
function material(code,key,kit,mob){var k=code+key+(mob?'m':'');if(MATS[k])return MATS[k];var T3=window.THREE,r=RAW[code],s=mob?512:1024;var map;
 if(kit&&r.m){var A=px(r.a,s),M=px(r.m,s),a=A.d.data,m=M.d.data,c=[kit.s,kit.t,kit.h].map(function(h){var q=new T3.Color(h);return[q.r,q.g,q.b]});
  for(var i=0;i<a.length;i+=4){var x=m[i]/255,y=m[i+1]/255,z=m[i+2]/255,sum=x+y+z;if(sum<.04)continue;var w=Math.min(1,sum),q=1/Math.max(sum,.001);for(var j=0;j<3;j++){var col=(x*c[0][j]+y*c[1][j]+z*c[2][j])*q;a[i+j]=a[i+j]*(1-w)+a[i+j]*(.06+.94*col)*w}}
  A.x.putImageData(A.d,0,0);map=tex(A.c,1,mob)}else map=tex(r.a,1,mob);
 if(!r.nt){r.nt=tex(r.n,0,mob);r.rt=tex(r.r,0,mob)}
 return MATS[k]=toon(new T3.MeshStandardMaterial({map:map,normalMap:r.nt,normalScale:new T3.Vector2(1.15,1.15),roughnessMap:r.rt,roughness:1,metalness:0,envMapIntensity:.55}),code==='TREE'?.25:.62)}
window.LMCH={load:load,has:function(c){return !!RAW[c]},geo:geo,material:material,crowd:function(){return CROWD},reset:function(){GEO={};MATS={};for(var c in RAW){RAW[c].nt=null}}};
})();
