/* Zostań piłkarzem: nowy model piłkarza (rzeźbiona sylwetka) pod stary kreator i animacje | qastrod.pl */
(function(){
'use strict';
var OLD=window.KPChar;if(!OLD||!window.PROCH)return;
var HS=['buzz','short','fringe','curly','under','bun','moh','spike','afro','long','dread','quiff'],LOOK=OLD.LOOK,TX={};
function hex(c){return '#'+('000000'+(c>>>0).toString(16)).slice(-6)}
function lum(h){return (parseInt(h.substr(1,2),16)*.3+parseInt(h.substr(3,2),16)*.59+parseInt(h.substr(5,2),16)*.11)/255}
function make(T3){var A=OLD.make(T3);if(!PROCH.ready())return A;
 function front(ink,num){var k='f'+ink+num;if(TX[k])return TX[k];var c=document.createElement('canvas');c.width=c.height=512;var x=c.getContext('2d'),t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.anisotropy=8;x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.font='400 98px Anton,Impact,Arial';x.fillText('QASTROD.PL',256,236);x.font='400 62px Anton,Impact,Arial';x.fillText(String(num),146,122);
  x.beginPath();x.arc(364,118,44,0,7);x.fillStyle='#ffd84a';x.fill();x.beginPath();x.arc(364,118,37,0,7);x.fillStyle='#14224a';x.fill();x.fillStyle='#ffd84a';x.font='400 56px Anton,Impact,Arial';x.fillText('Q',364,122);return TX[k]=t}
 function back(ink,num,nm){var k='b'+ink+num+nm;if(TX[k])return TX[k];var c=document.createElement('canvas');c.width=c.height=512;var x=c.getContext('2d'),t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.anisotropy=8;x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;if(nm){x.font='400 66px Anton,Impact,Arial';x.fillText(nm,256,114,350)}x.font='400 256px Anton,Impact,Arial';x.fillText(String(num),256,306);return TX[k]=t}
 var blobT=(function(){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T3.CanvasTexture(c)})();
 function build(look,kit){var g=new T3.Group(),P={g:g,ph:Math.random()*6,yaw:0,sp:0,lsp:0,ch:null};
  P.set=function(lk,kt){lk=lk||{};P.look=lk;kt=kt||null;P.isGk=!!(kt&&kt.gk);var sh=kt?kt.sh:LOOK.shirt[lk.shirt||0],c=hex(sh.c),t=hex(sh.t),gk=!!(kt&&kt.gk),num=lk.num||10;
   var o={skin:hex(LOOK.skin[lk.skin||0]),hair:hex(LOOK.hairCol[lk.hairCol||0].c),hs:HS[lk.hair||0],shirt:c,trim:t,shorts:kt?hex(kt.sp):'#111827',socks:kt?hex(kt.so):c,boot:hex(LOOK.boots[lk.boots||0].c),gk:gk,eye:LOOK.eyes[lk.eyes||0],brow:lk.brows||0,beard:lk.beard||0,L:lk.L||{w:lk.kid?.94:1,jaw:lk.kid?.94:1,nose:lk.kid?.5:.68,ear:1.1,face:1}};
   if(P.ch){g.remove(P.ch.mesh);P.ch.mat.dispose()}
   o.lo=!!kt&&!lk.me;var ch=PROCH.make(o),ink=lum(c)>.55?(lum(t)<.55?t:'#15171c'):(lum(t)>.6?t:'#ffffff');P.ch=ch;P.mesh=ch.mesh;P.B=ch.B;g.add(ch.mesh);
   PROCH.decal(ch,front(ink,num),o.L);PROCH.decal(ch,back(ink,num,(lk.nm||'').replace(/^.*\s/,'').toUpperCase()),o.L,1);
   var bd=LOOK.band[lk.band||0];if(bd&&bd.c!=null){var m=new T3.Mesh(new T3.TorusGeometry(1,.085,10,48),new T3.MeshStandardMaterial({color:new T3.Color(bd.c).convertSRGBToLinear(),roughness:.7}));m.scale.set(.119,.140,.14);m.rotation.x=Math.PI/2-.10;m.position.set(0,.182,-.010);m.castShadow=true;P.B.head.add(m)}
   var ag=lk.age,s=ag==null||ag>=18?1:Math.max(.8,.8+(ag-12)*.2/6);P.hs=s;ch.mesh.scale.setScalar(s);P.B.head.scale.setScalar(1.33*((lk.kid?1.04:1)+(1-s)*.35))};
  P.set(look,kit);
  var blob=new T3.Mesh(new T3.PlaneGeometry(1.3,1.3),new T3.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,color:0}));blob.rotation.x=-Math.PI/2;blob.position.y=.012;g.add(blob);P.blob=blob;return P}
 return{build:build,animate:A.animate,LOOK:LOOK}}
window.KPChar={make:make,LOOK:LOOK};
})();
