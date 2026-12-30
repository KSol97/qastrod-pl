/* Qastrod: piłkarze 3D (jedna rzeźbiona sylwetka, fryzury, zarost, dowolne stroje) | qastrod.pl */
(function(){
'use strict';
var me=document.currentScript||document.querySelector('script[src*="pro_char.js"]');var BASE=(me?me.src.replace(/pro_char\.js.*$/,''):'assets/')+'pro/',VER='?v=pro2';
var A=.617,BN=['root','hips','spine','chest','neck','head','uarmL','farmL','handL','uarmR','farmR','handR','thighL','shinL','footL','thighR','shinR','footR'];
var SH=[.195,1.44],LU=.2708,LF=.2300;
/* kość: rodzic, położenie względem rodzica w pozie spoczynkowej; ręce opuszczone = obrót 0 */
var BP={root:[null,0,0,0],hips:['root',0,.96,0],spine:['hips',0,.14,0],chest:['spine',0,.2,0],neck:['chest',0,.2,0],head:['neck',0,.1,0],
 uarmL:['chest',.195,.14,0],farmL:['uarmL',0,-LU,0],handL:['farmL',0,-LF,0],uarmR:['chest',-.195,.14,0],farmR:['uarmR',0,-LU,0],handR:['farmR',0,-LF,0],
 thighL:['hips',.1,-.03,0],shinL:['thighL',0,-.42,0],footL:['shinL',0,-.42,0],thighR:['hips',-.1,-.03,0],shinR:['thighR',0,-.42,0],footR:['shinR',0,-.42,0]};
var HAIRS=['none','buzz','short','fringe','curly','under','bun','moh','spike','afro','long','dread','quiff'];
var RAW=null,GEO={},MAPS={},CROWD=null,wait=null;
function img(u,cb){var i=new Image();i.onload=function(){cb(i)};i.onerror=function(){cb(null)};i.src=BASE+u+VER}
function load(cb,crowd){if(RAW&&(CROWD||!crowd)){cb(true);return}if(wait){wait.push(cb);return}wait=[cb];var r={},L=['body_a','body_n','body_m','body_r','coach_a','coach_n','coach_m','coach_r','hair_a','hair_n','grass','crowd'],n=L.length+1;
 function ok(){if(--n)return;var g=r.bin&&r.body_a&&r.body_m;if(g){RAW=r;CROWD=r.crowd;try{parse()}catch(e){g=false;RAW=null}}var w=wait;wait=null;w.forEach(function(f){f(!!g)})}
 L.forEach(function(k){img(k+'.webp',function(i){r[k]=i;ok()})});
 fetch(BASE+'hum.bin'+VER).then(function(x){if(!x.ok)throw 0;return x.arrayBuffer()}).then(function(b){r.bin=b;ok()}).catch(ok)}
var PT={};
function parse(){var b=RAW.bin,h=new Uint32Array(b,0,1)[0],J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)));J.forEach(function(p){var o=4+h+p.o,n=p.v,m=p.i;function sl(C,len,sz){var a=new C(b.slice(o,o+len*sz));o+=len*sz;return a}
 PT[p.k]={pos:sl(Int16Array,n*3,2),uv:sl(Uint16Array,n*2,2),ix:sl(Uint16Array,m,2),nor:sl(Int8Array,n*3,1),si:sl(Uint8Array,n*4,1),sw:sl(Uint8Array,n*4,1)}})}
function sst(a,b,x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
/* budowa ciała i rysy: L={w tęgość, jaw szczęka, nose, ear, face wydłużenie twarzy, belly} */
function shape(q,L){var w=(L.w||1)-1,jw=(L.jaw||1)-1,ns=(L.nose||1)-1,er=(L.ear||1)-1,fc=(L.face||1)-1;if(!w&&!jw&&!ns&&!er&&!fc)return q;
 for(var i=0;i<q.length;i+=3){var x=q[i],y=q[i+1],z=q[i+2],ax=Math.abs(x);
  if(w){var k=w*sst(.12,.3,y)*(1-sst(1.40,1.52,y));if(ax<.26&&y>.6){x*=1+k;z*=1+k*1.15}else if(y<=.62){var s=x<0?-1:1;x=s*.1+(x-s*.1)*(1+k);z*=1+k}else{z*=1+k}}
  if(y>1.55){if(jw){var j=jw*(1-sst(1.63,1.72,y))*sst(1.555,1.60,y);x*=1+j}if(ns&&z>.082&&ax<.024&&y>1.672&&y<1.74)z+=(z-.082)*ns*.6*(1-sst(.012,.024,ax));if(er&&ax>.080&&y>1.68&&y<1.76)x+=(x<0?-1:1)*(ax-.080)*er;if(fc){y=1.7255+(y-1.7255)*(1+fc)}}
  q[i]=x;q[i+1]=y;q[i+2]=z}return q}
function geo(k,L){var id=k+(L?[L.w,L.jaw,L.nose,L.ear,L.face].join():'');if(GEO[id])return GEO[id];var T3=window.THREE,p=PT[k],n=p.pos.length,q=new Float32Array(n);for(var i=0;i<n;i++)q[i]=p.pos[i]/1e4;shape(q,L||{});
 var g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(q,3));g.setAttribute('uv',new T3.BufferAttribute(p.uv,2,true));g.setAttribute('normal',new T3.BufferAttribute(p.nor,3,true));
 if(k==='body'||k==='bodylo'||k==='coach'){g.setAttribute('skinIndex',new T3.BufferAttribute(p.si,4));g.setAttribute('skinWeight',new T3.BufferAttribute(p.sw,4,true))}g.setIndex(new T3.BufferAttribute(p.ix,1));g.computeBoundingSphere();return GEO[id]=g}
function tex(k,srgb){if(MAPS[k])return MAPS[k];var T3=window.THREE,t=new T3.Texture(RAW[k]);if(srgb)t.encoding=T3.sRGBEncoding;t.anisotropy=4;t.needsUpdate=true;return MAPS[k]=t}
function lin(c){var T3=window.THREE;return (c&&c.isColor?c.clone():new T3.Color(c==null?'#fff':c)).convertSRGBToLinear()}
var RIM='float lmR=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=lmR*(diffuseColor.rgb*.55+vec3(.03,.04,.06))*vec3(.85,.95,1.15)*uRim;\n#include <output_fragment>';
/* o: skin,hair,beard 0..1,shirt,trim,shorts,socks,boot,gk,glove,pat(0 gładka,1 pasy,2 poziome,3 połówki,4 szarfa),pc,rim */
function bodyMat(o){var T3=window.THREE,BB=o.coach?'coach_':'body_',m=new T3.MeshStandardMaterial({map:tex(BB+'a',1),normalMap:tex(BB+'n'),normalScale:new T3.Vector2(1,1),roughness:1,metalness:0,envMapIntensity:o.env==null?.6:o.env});
 var U=m.userData.U={uM:{value:tex(BB+'m')},uR:{value:tex(BB+'r')},uSk:{value:lin(o.skin||'#e9bd9b')},uHr:{value:lin(o.hair||'#2b1b0e')},uS1:{value:lin(o.shirt||'#fff')},uS2:{value:lin(o.trim||'#dc143c')},uS3:{value:lin(o.shorts||'#fff')},uS4:{value:lin(o.socks||'#fff')},uBt:{value:lin(o.boot||'#ff5a1e')},uGl:{value:lin(o.glove||'#f2f2f2')},uPc:{value:lin(o.pc||o.trim||'#fff')},uP:{value:new T3.Vector4(o.beard||0,o.gk?1:0,o.pat||0,o.band?1:0)},uRim:{value:o.rim==null?.55:o.rim},uBand:{value:lin(o.band||'#ffd02e')},uBare:{value:o.bare?1:0},uFd:{value:new T3.Vector2(0,0)},uEye:{value:lin(o.eye||'#5a3d24')},uBw:{value:o.eye?[.0032,.0048,.0020][o.brow||0]:0}};
 m.onBeforeCompile=function(s){for(var k in U)s.uniforms[k]=U[k];s.vertexShader='varying vec3 vBP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBP=position;');
  s.fragmentShader='uniform sampler2D uM,uR;uniform vec3 uSk,uHr,uS1,uS2,uS3,uS4,uBt,uGl,uPc,uBand;uniform vec4 uP;uniform vec2 uFd;uniform float uRim,uBare,uBw;uniform vec3 uEye;varying vec3 vBP;float gSk;\n'+s.fragmentShader
  .replace('#include <map_fragment>',['vec3 tx=texture2D(map,vUv).rgb,km=texture2D(uM,vUv).rgb,rm=texture2D(uR,vUv).rgb;float ax=abs(vBP.x),ks0=clamp(km.r+km.g+km.b,0.,1.);',
   'float sk=smoothstep(.35,.65,rm.r),ks=ks0*(1.-sk)*step(rm.b,.2),bt=smoothstep(.62,.82,rm.b),br=smoothstep(.25,.4,rm.b)*(1.-smoothstep(.5,.62,rm.b));vec3 s1=uS1;float pt=0.;',
   'if(uP.z>.5&&uP.z<1.5)pt=smoothstep(-.12,.12,sin((vBP.x+.0)*62.));else if(uP.z>1.5&&uP.z<2.5)pt=smoothstep(-.12,.12,sin(vBP.y*48.));else if(uP.z>2.5&&uP.z<3.5)pt=smoothstep(-.003,.003,vBP.x);else if(uP.z>3.5&&uP.z<4.5)pt=1.-smoothstep(.040,.046,abs(vBP.x*.72+vBP.y-1.24));else if(uP.z>4.5)pt=1.-smoothstep(.052,.058,ax);',
   's1=mix(s1,uPc,pt);float lo=1.-step(.56,vBP.y);vec3 kc=mix((s1*km.r+uS2*km.g+uS3*km.b)/max(ks,.001),(uS4*(km.r+km.b)+uS2*km.g)/max(ks,.001),lo);',
   'float ao=dot(tx,vec3(.333));vec3 skn=tx*uSk*mix(vec3(1.),vec3(1.06,.96,.92),.35);',
   /* zarost */
   'float hs=sk*km.r*uFd.x*mix(1.,smoothstep(.10,.75,km.r),uFd.y);skn=mix(skn,uHr*(.55+.9*ao),clamp(hs,0.,.94));skn=mix(skn,uHr*tx*.9,clamp(sk*km.g*uP.x*.72,0.,.9));',
   /* bramkarz: długi rękaw i rękawice; opaska kapitana */
   'float arm=step(.19,ax)*step(.95,vBP.y)*step(vBP.y,1.42);float al=(ax-.195)*.5786+(1.44-vBP.y)*.8156;float gl=uP.y*arm*smoothstep(.462,.468,al);skn=mix(skn,mix(uS1*tx,uGl*ao,gl),uP.y*arm*step(.12,al));',
   'if(uBare>.5&&vBP.y>.93){kc=uSk*vec3(1.02,.94,.9);}',
   'vec3 c=tx;c=mix(c,skn,sk);c=mix(c,tx*uBt*1.15,bt*smoothstep(.22,.4,ao));if(uBw>0.){c=mix(c,tx*uSk*2.1,br);float yb=1.7441+.17*(ax-.012)-3.0*pow(max(ax-.038,0.),1.3);float bm=(1.-smoothstep(uBw*.70,uBw,abs(vBP.y-yb)))*smoothstep(.0100,.0150,ax)*(1.-smoothstep(.046,.056,ax))*step(.04,vBP.z);c=mix(c,uHr*(.75+.4*fract(sin(dot(floor(vBP.xy*vec2(1600.,420.)),vec2(12.98,78.2)))*43758.5)),bm*.92);float ed=length(vec2(ax-.0321,vBP.y-1.7259));c=mix(c,uEye*(tx.g*3.4),step(.2,1.-sk)*step(rm.g,.2)*smoothstep(.0040,.0044,ed)*(1.-smoothstep(.0078,.0084,ed))*step(.05,vBP.z)*(1.-step(.75,tx.b)));}else c=mix(c,uHr*1.6*ao,br);c=mix(c,tx*kc,ks);if(uP.w>.5)c=mix(c,uBand*tx,step(0.,vBP.x)*arm*ks*smoothstep(.105,.107,al)*(1.-smoothstep(.150,.152,al)));gSk=sk*(1.-uP.y*arm*step(.12,al));diffuseColor.rgb=c;'].join('\n'))
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rm.g,.05,1.);')
  .replace('#include <output_fragment>','outgoingLight+=gSk*diffuseColor.rgb*vec3(.10,.028,.012);'+RIM)};
 m.customProgramCacheKey=function(){return 'prob4'};return m}
var HM={};function hairMat(col,rim){var k=col+(rim||'');if(HM[k])return HM[k];var T3=window.THREE,m=new T3.MeshStandardMaterial({map:tex('hair_a',1),normalMap:tex('hair_n'),color:lin(col).multiplyScalar(1.9),roughness:.62,metalness:0,envMapIntensity:.45}),U={uRim:{value:rim==null?.55:rim}};
 m.onBeforeCompile=function(s){s.uniforms.uRim=U.uRim;s.fragmentShader='uniform float uRim;\n'+s.fragmentShader.replace('#include <output_fragment>',RIM)};m.customProgramCacheKey=function(){return 'proh1'};return HM[k]=m}
function mkBones(rest){var T3=window.THREE,map={},arr=[];BN.forEach(function(n){var d=BP[n],b=new T3.Bone();b.name=n;b.position.set(d[1],d[2],d[3]);if(rest&&n==='uarmL')b.rotation.z=A;if(rest&&n==='uarmR')b.rotation.z=-A;if(d[0])map[d[0]].add(b);map[n]=b;arr.push(b)});return{map:map,arr:arr}}
/* pełna postać: {mesh,B,setHair,mat} */
function make(o){var T3=window.THREE,mat=bodyMat(o),mesh=new T3.SkinnedMesh(geo(o.coach?'coach':o.lo?'bodylo':'body',o.L),mat),bs=mkBones(1);mesh.add(bs.arr[0]);mesh.updateMatrixWorld(true);mesh.bind(new T3.Skeleton(bs.arr));if(!mesh.geometry.userData.bs){mesh.geometry.boundingSphere=new T3.Sphere(new T3.Vector3(0,.9,0),2.3);mesh.geometry.userData.bs=1}mesh.frustumCulled=true;mesh.castShadow=true;bs.map.head.scale.setScalar(1.24);bs.map.uarmL.rotation.z=.08;bs.map.uarmR.rotation.z=-.08;bs.map.head.position.y-=.050;bs.map.head.position.z+=.006;
 var FD={buzz:[1,0],short:[1,.35],fringe:[1,0],curly:[1,.2],under:[1,.8],bun:[1,0],moh:[.9,1],spike:[1,.5],afro:[1,0],long:[1,0],dread:[1,.3],quiff:[1,.7]};var h=null,R={lo:o.lo,mesh:mesh,B:bs.map,mat:mat,hair:null,setHair:function(k,c){if(R.hair){bs.map.head.remove(R.hair);R.hair=null}var fd=FD[k]||[0,0];mat.userData.U.uFd.value.set(fd[0],fd[1]);if(!k||k==='none')return;var m=new T3.Mesh(geo(k,o.L&&o.L.face?{face:o.L.face}:null),hairMat(c||'#2b1b0e',o.rim));m.position.y=-1.6;m.castShadow=!o.lo;bs.map.head.add(m);R.hair=m},
  set:function(q){var U=mat.userData.U,M={skin:'uSk',hair:'uHr',shirt:'uS1',trim:'uS2',shorts:'uS3',socks:'uS4',boot:'uBt',eye:'uEye',pc:'uPc',glove:'uGl'};for(var k in q){if(M[k])U[M[k]].value.copy(lin(q[k]));if(k==='beard')U.uP.value.x=q[k];if(k==='pat')U.uP.value.z=q[k]}}};
 R.setHair(o.hs,o.hair);return R}
/* naszywka na klatce: herb + sponsor, dopasowana do ciała */
var BG={};function badgeGeo(L,back,lo){var id='bg'+(L?L.w:'')+(back?'b':'')+(lo?'l':'');if(BG[id])return BG[id];var T3=window.THREE,g0=geo(lo?'bodylo':'body',L),p=g0.attributes.position,nr=g0.attributes.normal,ix=g0.index.array,uv=new Float32Array(p.count*2),out=[],s=back?-1:1;for(var i=0;i<p.count;i++){uv[i*2]=p.getX(i)*s/.30+.5;uv[i*2+1]=(p.getY(i)-(back?1.12:1.13))/.30}
 function ok(q){return Math.abs(p.getX(q))<.19&&p.getY(q)>1.06&&p.getY(q)<1.47&&p.getZ(q)*s>.02&&nr.getZ(q)*s>.02}
 for(i=0;i<ix.length;i+=3)if(ok(ix[i])&&ok(ix[i+1])&&ok(ix[i+2]))out.push(ix[i],ix[i+1],ix[i+2]);var g=new T3.BufferGeometry();['position','normal','skinIndex','skinWeight'].forEach(function(n){g.setAttribute(n,g0.attributes[n])});g.setAttribute('uv',new T3.BufferAttribute(uv,2));g.setIndex(out);return BG[id]=g}
function decal(ch,texture,L,back){var T3=window.THREE,m=new T3.SkinnedMesh(badgeGeo(L,back,ch.lo),new T3.MeshStandardMaterial({map:texture,transparent:true,depthWrite:false,roughness:.75,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,envMapIntensity:.5}));m.frustumCulled=false;m.bind(ch.mesh.skeleton,new T3.Matrix4());ch.mesh.add(m);return m}
function rng(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function hash(t){t=String(t);for(var h=2166136261,i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
var SK_PL=['#f0cdb2','#ecc4a4','#e6b896','#f3d6c0','#e9bfa2'],SK_W=['#f0cdb2','#e6b48f','#d29c70','#ad744c','#7f5134','#5c3a25','#ecc4a4'],HC=['#2b1b0e','#17110b','#4e3219','#b98a4c','#33220f','#6b4826','#1a1410'],HP=['#4e3219','#b98a4c','#6b4826','#2b1b0e','#8a6534','#33220f','#d2a864'],BT=['#ff5a1e','#f4f4f4','#24d07a','#1e90ff','#ffd200','#ff2d6f','#16181d','#a7ff2e'];
/* wygląd z nazwiska: ten sam zawodnik zawsze wygląda tak samo */
function look(seed,pl){var r=rng(hash(seed)),s=(pl?SK_PL:SK_W),i=Math.floor(r()*s.length),dark=!pl&&i>=3&&i<=5,H=dark?['buzz','buzz','curly','afro','dread','bun','moh','short','none']:['short','short','fringe','quiff','under','buzz','curly','spike','bun','long','moh','none'];
 return{skin:s[i],hair:dark?HC[r()<.8?1:6]:(pl?HP:HC)[Math.floor(r()*7)],hs:H[Math.floor(Math.pow(r(),1.15)*H.length)],beard:r()<.45?0:r()<.6?.35+r()*.2:.8+r()*.2,boot:BT[Math.floor(r()*BT.length)],L:{w:[.95,1,1.05][Math.floor(r()*3)],jaw:[.93,1,1.07][Math.floor(r()*3)],nose:[.55,.7,.85][Math.floor(r()*3)],ear:[1,1.4][Math.floor(r()*2)],face:[.97,1,1.04][Math.floor(r()*3)]}}}
window.PROCH={load:load,ready:function(){return !!RAW},make:make,geo:geo,bodyMat:bodyMat,hairMat:hairMat,decal:decal,look:look,hash:hash,rng:rng,lin:lin,HAIRS:HAIRS,grass:function(){return RAW&&RAW.grass},crowd:function(){return CROWD},BN:BN,BP:BP,SK_PL:SK_PL,SK_W:SK_W,BASE:BASE,VER:VER};
})();
