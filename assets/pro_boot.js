/* Qastrod: ładowanie grafiki 3D (silnik, efekty, zawodnicy) z ekranem wejścia na stadion | qastrod.pl */
(function(){
'use strict';
var me=document.currentScript||document.querySelector('script[src*="pro_boot.js"]');var BASE=me?me.src.replace(/pro_boot\.js.*$/,''):'assets/',VER='?v=pro4';
var st=0,Q=[],el=null;
function js(f,cb){var s=document.createElement('script');s.src=BASE+f+(f==='three.min.js'?'?v=b8a99760':VER);s.onload=function(){cb(1)};s.onerror=function(){cb(0)};document.head.appendChild(s)}
function show(host,txt){if(el)return;el=document.createElement('div');el.className='pro-load';el.innerHTML='<div class="pro-lin"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="t"/><circle cx="60" cy="60" r="52" class="p"/><text x="60" y="80" text-anchor="middle">Q</text></svg><b>'+(txt||'Wchodzimy na stadion')+'</b><small>Kibice już śpiewają...</small></div>';(host||document.body).appendChild(el);set(.06)}
function set(p){if(el){var c=el.querySelector('.p');c.style.strokeDashoffset=(326.7*(1-p)).toFixed(1)}}
function hide(){if(!el)return;var e=el;el=null;e.classList.add('off');setTimeout(function(){e.remove()},380)}
function done(ok){st=ok?2:3;set(1);var w=Q;Q=[];w.forEach(function(f){f(ok)});setTimeout(hide,120)}
/* o: {host,txt,crowd,quiet} */
function load(cb,o){o=o||{};if(st===2){cb(1);return}if(st===3){cb(0);return}Q.push(cb);if(!o.quiet)show(o.host,o.txt);if(st===1)return;st=1;
 var a=function(n){window.THREE?n():js('three.min.js',n)};a(function(){set(.4);if(!window.THREE){done(0);return}
  (window.LMPP?function(n){n()}:function(n){js('lm_pp.js',n)})(function(){set(.55);PROCH.load(function(ok){set(.95);done(ok)},true)})})}
window.PROBOOT={load:load,ready:function(){return st===2},show:show,hide:hide,warm:function(){load(function(){},{quiet:1})}};
})();
