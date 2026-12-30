/* Qastrod: silnik akcji meczowych v7 (wspólny dla Trenera i Selekcjonera) | qastrod.pl
   Każda akcja to zamknięta całość: ustawienie, rozegranie (podania, drybling, pressing), wykończenie (strzał albo faul).
   Między akcjami zegar przeskakuje do kolejnej minuty. Piłka porusza się tylko fizycznie, bez teleportów. */
(function(){
'use strict';
var X=window.SS;if(!X)return;var NAT=!window.KMD,NASI=NAT?'Polska':'Nasza drużyna';
var L=105,W=68,P=X.P,T=X.TEAMS,sur=X.sur;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function rnd(a,b){return a+Math.random()*(b-a)}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
var OPPF=[['GK',.04,.5],['RB',.24,.85],['CB',.18,.62],['CB',.18,.38],['LB',.24,.15],['RW',.48,.86],['CM',.42,.62],['CM',.42,.38],['LW',.48,.14],['ST',.7,.62],['ST',.7,.38]];

function create(o){
 var M=o.M,s=X.S(),cv=o.cv;var oc=M.kO?{c1:M.kO.c1,c2:M.kO.c2,stars:(T[M.opp]||{}).stars||[]}:(T[M.opp]||{c1:'#333',c2:'#fff',stars:[]});var pk=M.kP||{c1:'#fff',c2:'#dc143c'};
 var V={M:M,clock:0,phase:'h1',run:false,hl:null,dots:[],ball:{x:L/2,y:W/2,z:0,vx:0,vy:0,vz:0,fl:null,owner:null},shown:{P:0,O:0},
  fx:{flash:0,shake:0,banner:null,big:null,replay:0,fade:0,card:null,minute:null},tsT:1,poss:'P',carrier:null,focus:[],camMode:'tv',replay:null,cut:null,posNow:50,ts:1,rt:0,gap:null};
 /* ---------- zawodnicy ---------- */
 function numOf(id){return (X.shirtNo&&X.shirtNo(id))||1}
 function buildDots(){V.dots=[];var F=X.FORM[s.tac.f];var stn=(oc.stars||[]);
  M.xi.forEach(function(e){var f=F[e.i];V.dots.push({t:'P',slot:e.slot,id:e.id,name:sur(P(e.id).n),full:P(e.id).n,num:0,bx:f[1]*L,by:f[2]*W,x:0,y:0,vx:0,vy:0,task:null})});
  OPPF.forEach(function(f,i){var nm=i===9?stn[0]:i===10?stn[1]:i===8?stn[2]:null;if(!nm){var G={GK:'BR',CB:'OBR',LB:'OBR',RB:'OBR',DM:'POM',CM:'POM',AM:'POM',LW:'NAP',RW:'NAP',ST:'NAP'};var pool=(X.squadOf?X.squadOf(M.opp):[]).filter(function(p){return !p.inj&&X.POSG[p.pos]===G[f[0]]&&stn.indexOf(p.n)<0&&!p._u}).sort(function(a,z){return z.ovr-a.ovr});if(pool[0]){pool[0]._u=1;nm=pool[0].n}}V.dots.push({t:'O',slot:f[0],id:null,name:nm?sur(nm):null,full:nm||null,bx:(1-f[1])*L,by:f[2]*W,x:0,y:0,vx:0,vy:0,task:null})});
  V.dots.forEach(function(d,i){d.num=d.t==='P'?numOf(d.id):d.slot==='GK'?1:[0,2,4,5,3,6,8,7,11,9,10][i%11]||i%11+1;d.spd=d.t==='P'&&d.id?7.5+clamp((P(d.id).ovr-70)*.05,-1,1):7.5})}
 buildDots();(X.squadOf?X.squadOf(M.opp):[]).forEach(function(p){delete p._u});
 V.syncXI=function(){var F=X.FORM[s.tac.f];M.xi.forEach(function(e,k){var d=V.dots[k];var f=F[e.i];d.id=e.id;d.name=sur(P(e.id).n);d.full=P(e.id).n;d.slot=e.slot;d.num=numOf(e.id);d.bx=f[1]*L;d.by=f[2]*W})};
 function team(t){return V.dots.filter(function(d){return d.t===t})}
 function field(t){return V.dots.filter(function(d){return d.t===t&&d.slot!=='GK'})}
 function gkOf(t){return V.dots.filter(function(d){return d.t===t&&d.slot==='GK'})[0]}
 function byId(id){return V.dots.filter(function(d){return d.id===id})[0]}
 function dirOf(t){return t==='P'?1:-1}
 function oth(t){return t==='P'?'O':'P'}
 function uOf(t,x){return t==='P'?x/L:1-x/L}
 function xOf(t,u){return t==='P'?u*L:(1-u)*L}
 function goalX(t){return t==='P'?L:0}
 function nm(d){return d&&d.name?d.name:(d&&d.t==='O'?'rywal':NAT?'Polak':'nasz zawodnik')}
 var sayT=-9;function say(t,cls){if(t.indexOf('➜')>=0||/prowadzi piłkę/.test(t))return;if(!cls&&V.rt-sayT<2.6)return;sayT=V.rt;t=t.charAt(0).toUpperCase()+t.slice(1);if(!V.replay&&o.onText)o.onText(t,cls||'')}
 function resetFlags(d){d.task=null;d.cele=0;d.dv=null;d.hold=0;d.kick=0;d.head=0;d.tackle=0;d.slide=0;d.fall=0;d.follow=0;d.fd=0;d.aer=0;d.wall=0;d.trip=0;d.beat=0;d.du=0;d.brst=0;d.cele=0;d.vx=d.vy=0}
 /* ---------- ustawienie drużyn ---------- */
 function shapeTarget(d){var b=V.ball,dir=dirOf(d.t),att=d.t===V.poss;
  var sh=(b.x-L/2)*.45,push=(att?7:-3)*dir;var tx=d.bx+sh+push,ty=d.by+(b.y-W/2)*.28;
  if(d.slot==='GK'){tx=d.t==='P'?clamp(1.5+Math.max(0,(b.x-20)*.04),1.2,4.5):clamp(L-1.5-Math.max(0,(L-20-b.x)*.04),L-4.5,L-1.2);ty=W/2+(b.y-W/2)*.12;return[tx,ty]}
  if(!att){ty=W/2+(d.by-W/2)*.72+(b.y-W/2)*.38;var gO=d.t==='P'?0:L,dB=Math.abs(b.x-gO),lw={D:1,DM:1.25,M:1.5,A:2.2}[X.LINE[d.slot]]||1.3,minD=clamp(dB*.5,6,38)*lw;if(d.t==='P')tx=Math.max(tx,minD);else tx=Math.min(tx,L-minD);if(d.t==='P')tx=Math.min(tx,b.x-2);else tx=Math.max(tx,b.x+2)}
  else{tx=d.t==='P'?Math.min(tx,L-7):Math.max(tx,7);/* bez spalonego: nie dalej niż ostatni obrońca rywala */var dl=field(oth(d.t)).map(function(q){return q.x});if(d.t==='P')tx=Math.min(tx,Math.max.apply(null,dl)-.5);else tx=Math.max(tx,Math.min.apply(null,dl)+.5)}
  return[clamp(tx,2,L-2),clamp(ty,2.5,W-2.5)]}
 function placeShape(){for(var k=0;k<2;k++)V.dots.forEach(function(d){var t=shapeTarget(d);d.x=t[0]+(k?rnd(-1.5,1.5):0);d.y=clamp(t[1]+(k?rnd(-1.5,1.5):0),2,W-2)})}
 function steer(d,tx,ty,maxs,dt){var dx=tx-d.x,dy=ty-d.y,dd=Math.hypot(dx,dy);var ds=Math.min(maxs,dd*1.55);var dvx=dd>.05?dx/dd*ds:0,dvy=dd>.05?dy/dd*ds:0;
  var ax=dvx-d.vx,ay=dvy-d.vy,am=Math.hypot(ax,ay),amax=(8.5+4*Math.min(1,dd/6))*dt;if(am>amax){ax*=amax/am;ay*=amax/am}d.vx+=ax;d.vy+=ay;d.x+=d.vx*dt;d.y+=d.vy*dt}
 function movePlayers(dt){var b=V.ball,H=V.hl,car=b.owner||V.carrier;
  var presser=null,press2=null;if(car&&H&&H.stage==='build'&&!car.hold&&!H.frozen&&!H.setp){var ds=field(oth(car.t)).filter(function(d){return !d.task&&!d.tackle&&!(d.beat>0)&&d!==H.fouler}).sort(function(a,z){return dist(a,car)-dist(z,car)});presser=ds[0]&&dist(ds[0],car)<40?ds[0]:null;press2=ds[1]&&dist(ds[1],car)<20&&Math.hypot(car.vx,car.vy)>3?ds[1]:null}
  var mark=new Map();if(car&&H&&H.stage==='build'&&!H.frozen&&!H.setp){var att=field(car.t).filter(function(q){return q!==car}).sort(function(a,z){return uOf(car.t,z.x)-uOf(car.t,a.x)});var free=field(oth(car.t)).filter(function(q){return q!==presser&&q!==press2&&!q.task&&!q.tackle&&!q.fall&&q!==H.fouler});
   att.forEach(function(a){var best=null,bd=20;free.forEach(function(q){if(mark.has(q))return;var dd=dist(q,a);if(dd<bd){bd=dd;best=q}});if(best)mark.set(best,a)})}
  V.dots.forEach(function(d){if(d.tcd>0)d.tcd-=dt;if(d.beat>0)d.beat-=dt;if(d.brst>0)d.brst-=dt;if(d.trip>0)d.trip=Math.max(0,d.trip-dt);
   if(d.dv){var v=d.dv;v.t+=dt;v.p=diveAt(v,v.t);if(v.from&&v.t<.2){var bk=v.t/.2;for(var pk in v.p)v.p[pk]=lerp(v.from[pk]||0,v.p[pk],bk)}d.vx=d.vy=0;if(v.t>v.T+1.85){d.y+=v.p.ox;d.dv=null}return}
   if(H&&H.run&&d===H.run.p)return;
   if(d.follow&&!d.cele){var fs=Math.hypot(d.vx,d.vy);if(!d.fd){d.fd=1;d.vx=dirOf(d.t)*Math.max(3.4,Math.min(fs,5));d.vy=(W/2-d.y)*.05}d.vx*=Math.exp(-1.5*dt);d.vy*=Math.exp(-1.5*dt);d.x+=d.vx*dt;d.y+=d.vy*dt;return}
   if(H&&H.setp&&!d.task&&!d.fall&&!(d.tackle>0)){d.vx*=Math.exp(-5*dt);d.vy*=Math.exp(-5*dt);d.x+=d.vx*dt;d.y+=d.vy*dt;return}
   if(H&&H.stage!=='build'&&!d.task&&!d.fall&&!(d.tackle>0)){if(d.slot==='GK'||d.wall||d.head>0||H.stage==='foul'){d.vx*=Math.exp(-4*dt);d.vy*=Math.exp(-4*dt);d.x+=d.vx*dt;d.y+=d.vy*dt;return}
    var gz=goalX(H.t),dg=dirOf(H.t),near=Math.abs(gz-d.x),stop=d.t===H.t?11:8.5,run=H.stage==='shot'?.62:.34;if(near<46&&near>stop&&!H.scored)steer(d,gz-dg*stop,d.y+(W/2-d.y)*.12,d.spd*run,dt);else{d.vx*=Math.exp(-2.2*dt);d.vy*=Math.exp(-2.2*dt);d.x+=d.vx*dt;d.y+=d.vy*dt}return}
   if(d.fall){d.fall+=dt;d.vx*=Math.exp(-3*dt);d.vy*=Math.exp(-3*dt);d.x+=d.vx*dt;d.y+=d.vy*dt;return}
   if(d.tackle>0){d.tackle=Math.max(0,d.tackle-dt);if(d.slide){d.vx*=Math.exp(-2.4*dt);d.vy*=Math.exp(-2.4*dt);d.x+=d.vx*dt;d.y+=d.vy*dt;return}d.vx*=.9;d.vy*=.9;d.x+=d.vx*dt;d.y+=d.vy*dt;return}
   if(d.task){var tx3=d.task.x;if(d.t===V.poss&&d!==b.owner&&!(b.fl&&V.carrier===d)&&H&&H.stage==='build'){var dl3=field(oth(d.t)).map(function(q){return q.x});if(d.t==='P')tx3=Math.min(tx3,Math.max.apply(null,dl3)-.5);else tx3=Math.max(tx3,Math.min.apply(null,dl3)+.5)}steer(d,tx3,d.task.y,d.task.s||d.spd,dt);return}
   if(d===b.owner){steer(d,d.x+dirOf(d.t)*3,d.y,d.hold?0:2.2,dt);return}
   if(d.beat>.9){d.vx*=Math.exp(-2.6*dt);d.vy*=Math.exp(-2.6*dt);d.x+=d.vx*dt;d.y+=d.vy*dt;return}
   if(d===presser&&dist(d,car)<2.5&&car===b.owner&&!car.hold){d.du=(d.du||0)+dt;if(d.du>.28){d.du=0;var sd_=((car.x-d.x)*car.vy-(car.y-d.y)*car.vx)>0?1:-1,cs_=Math.max(1,Math.hypot(car.vx,car.vy)),nx_=-car.vy/cs_*sd_,ny_=car.vx/cs_*sd_,lo=Math.hypot(b.x-d.x,b.y-d.y)||1;d.tackle=.5;d.beat=2.6;d.tcd=2.2;d.vx=(b.x-nx_*1.1-d.x)/lo*6.2;d.vy=(b.y-ny_*1.1-d.y)/lo*6.2;if(Math.random()<.35){d.slide=1;d.tackle=1.1}car.brst=.55;car.vx+=nx_*3.6+dirOf(car.t)*1.2;car.vy+=ny_*3.6;sx('dash');if(Math.random()<.5)say(pick([nm(car)+' mija rywala!',nm(car)+' ucieka obrońcy!',nm(d)+' nie sięga piłki.']));return}}else if(d===presser)d.du=0;
   if(d===presser||d===press2){var lead=d===presser?1.7:6.5;var cs=Math.hypot(car.vx,car.vy);steer(d,car.x+car.vx*.35+dirOf(car.t)*lead,car.y+car.vy*.35+(d===press2?(car.y<W/2?4.5:-4.5):0),d.spd*(cs>3?.98:.85),dt);return}
   var t=shapeTarget(d);var mk=mark.get(d);if(mk){var gx2=goalX(car.t),mx=mk.x+(gx2-mk.x)*Math.min(1,1.8/Math.max(1,Math.abs(gx2-mk.x)));mx=gx2===0?Math.max(mx,4):Math.min(mx,L-4);var my=mk.y+(W/2-mk.y)*.06;t=[lerp(t[0],mx,.7),lerp(t[1],my,.7)];steer(d,t[0],t[1],d.spd*.92,dt);return}
   steer(d,t[0],t[1],d.spd*(d.t===V.poss?.75:.85),dt)});
  for(var i=0;i<V.dots.length;i++)for(var j=i+1;j<V.dots.length;j++){var a=V.dots[i],c=V.dots[j],dx=c.x-a.x,dy=c.y-a.y,dd=Math.hypot(dx,dy);if(dd<(a.t!==c.t?1.35:1.1)&&dd>.001){var mn=a.t!==c.t?1.35:1.1,pp=(mn-dd)/2;dx/=dd;dy/=dd;if(a!==b.owner&&!a.dv&&!a.fall&&!a.slide){a.x-=dx*pp;a.y-=dy*pp}if(c!==b.owner&&!c.dv&&!c.fall&&!c.slide){c.x+=dx*pp;c.y+=dy*pp}}}
  V.dots.forEach(function(d){d.x=clamp(d.x,-1.6,L+1.6);d.y=clamp(d.y,-2.9,W+2.9)})}
 /* ---------- piłka ---------- */
 function sx(k,a){if(window.SFX)SFX[k](a)}
 function kick(to,T_,h,cb,shot,delay){var b=V.ball;setTimeout(function(){sx('kick',shot?1:h?.6:.3)},(near0(b,delay)?200:0)/((o.speed&&o.speed())||1));var kr=b.owner||V.carrier;var near=kr&&dist(kr,b)<2.2;
  if(near&&!(kr.head>0)){if(b.z>.9&&!kr.hold)kr.head=.7;else kr.kick=.5}
  if(b.owner)b.owner.hold=0;b.owner=null;b.vx=b.vy=b.vz=0;
  b.fl={x1:to[0],y1:to[1],t:-(delay!=null?delay:(near&&(b.z<.9||(kr&&kr.hold))?.2:0)),T:T_,h:h||0,cb:cb,shot:shot,curve:shot?rnd(-.8,.8):(h?0:rnd(-.3,.3)),endZ:0,started:0}}
 function near0(b,d){return d==null&&b.owner}
 function eas(f,k){var a=f.shot?.45:f.h?.7:1.7;return (1-Math.exp(-a*k))/(1-Math.exp(-a))}
 function moveBall(dt){var b=V.ball;if(!dt)return;
  if(b.fl){var f=b.fl;f.t+=dt;if(f.t<0)return;
   if(!f.started){f.started=1;f.x0=b.x;f.y0=b.y;f.z0=b.z}
   var k=clamp(f.t/f.T,0,1),e=eas(f,k);var px=b.x,py=b.y,pz=b.z;
   b.x=lerp(f.x0,f.x1,e);b.y=lerp(f.y0,f.y1,e)+Math.sin(Math.PI*k)*f.curve;
   if(f.shot)b.z=Math.max(0,lerp(f.z0,f.h,k)+Math.sin(Math.PI*k)*Math.min(1,f.T)*(f.h>1.5?.25:.5)+(f.arc||0)*Math.sin(Math.PI*k));
   else if(f.h)b.z=lerp(f.z0,f.endZ,k)+4*f.h*k*(1-k);else b.z=lerp(f.z0,0,Math.min(1,k*3))+(f.T>.45?Math.abs(Math.sin(k*Math.PI*Math.max(2,Math.round(f.T*4))))*.20*(1-k):0);
   b.vx=(b.x-px)/dt;b.vy=(b.y-py)/dt;b.vz=(b.z-pz)/dt;
   if(k>=1){b.fl=null;if(f.cb)f.cb()}return}
  if(b.owner){var d=b.owner;
   if(d.hold){var hp=handsOf(d),hk=Math.min(1,dt*30);b.x=lerp(b.x,hp.x,hk);b.y=lerp(b.y,hp.y,hk);b.z=lerp(b.z,hp.z,hk);b.vx=b.vy=b.vz=0;return}
   var D=V.dst;if(!D||D.o!==d){D=V.dst={o:d,c:.55,h:Math.hypot(d.vx,d.vy)>.4?Math.atan2(d.vx,d.vy):dirOf(d.t)*Math.PI/2,k:0}}D.k=Math.min(1,D.k+dt*4);PROCH.AN.drib(D,d.vx,d.vy,dt,V.hl&&V.hl.kontra);if(D.hit)sx('kick',.10);var fx=Math.sin(D.h),fy=Math.cos(D.h),tx=d.x+fx*D.f-fy*D.s,ty=d.y+fy*D.f+fx*D.s,kk=1-Math.pow(1-(.18+.62*D.k),dt*60);b.vx=(tx-b.x)*kk/Math.max(dt,1e-3);b.vy=(ty-b.y)*kk/Math.max(dt,1e-3);b.x=lerp(b.x,tx,kk);b.y=lerp(b.y,ty,kk);b.z=Math.max(0,b.z-dt*6);return}
  /* swobodna piłka */
  var ox=b.x,oy=b.y-W/2,oz=b.z;b.vz-=8.6*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
  /* bramka jest materialna: piłka nie wpada przez dach ani boczną siatkę */
  if(!b.inNet){var sG=b.x>L/2?1:-1,gG=sG>0?L:0,dp=(b.x-gG)*sG,od=(ox-gG)*sG,ny=b.y-W/2;if(dp>0&&dp<2.1&&Math.abs(ny)<3.8&&b.z<2.5){if(oz>=2.45){b.z=2.5;b.vz=Math.abs(b.vz)*.2;b.vx+=sG*1.4;b.vx*=.75}else if(Math.abs(oy)>=3.75){b.y=oy+W/2;b.vy*=-.2}else if(od>=2.05){b.x=ox;b.vx*=-.2}else if(od<=0){b.x=ox;b.vx=-sG*Math.abs(b.vx)*.3}}}
  if(b.z<=0){b.z=0;if(b.vz<-.9){b.vz=-b.vz*.66;b.vx*=.90;b.vy*=.90}else b.vz=0}
  if(b.z===0){var fr=Math.exp(-.8*dt);b.vx*=fr;b.vy*=fr}
  if(b.inNet){var gx=b.inNet>0?L:0;if(Math.abs(b.x-gx)>1.85){b.x=gx+b.inNet*1.85;b.vx*=-.1;b.vy*=.4;b.vz*=.3}b.y=clamp(b.y,W/2-3.5,W/2+3.5);b.z=Math.min(b.z,2.3)}
  if(b.x<-6||b.x>L+6){b.x=clamp(b.x,-6,L+6);b.vx=0;b.vy*=.3}
  if(b.y<-4||b.y>W+4){b.y=clamp(b.y,-4,W+4);b.vy=0;b.vx*=.3}
  if(b.z===0&&Math.hypot(b.vx,b.vy)<.05){b.vx=b.vy=0}}
 /* ---------- akcje ---------- */
 function passTo(c,r,opt){opt=opt||{};var b=V.ball,dir=dirOf(c.t);
  var aim=opt.to||{x:clamp(r.x+dir*rnd(3,6),3,L-3),y:clamp(r.y+rnd(-2,2),3,W-3)};var lofted=!!opt.lofted;
  /* odbiorca musi zdążyć: skracamy zagranie, jeśli ma za daleko */
  for(var it=0;it<3&&!opt.cb;it++){var dd=Math.hypot(aim.x-b.x,aim.y-b.y);var Tb=lofted?dd/19+.42:dd/22+.12;var run=Math.hypot(aim.x-r.x,aim.y-r.y);var can=r.spd*.92*(Tb+.1);
   if(run>can){var k=can/Math.max(.1,run);aim={x:lerp(r.x,aim.x,k),y:lerp(r.y,aim.y,k)}}}
  var dd2=Math.hypot(aim.x-b.x,aim.y-b.y);var T_=lofted?dd2/19+.42:dd2/22+.12;if(opt.cb)T_=Math.max(T_,Math.hypot(aim.x-r.x,aim.y-r.y)/(r.spd*.92)+.1);
  r.task={x:aim.x,y:aim.y,s:r.spd*.95};
  kick([aim.x,aim.y],T_,lofted?clamp(dd2*.12,2,7):0,function(){r.task=null;V.carrier=r;if(opt.cb){opt.cb();return}b.owner=r;V.poss=r.t},false);if(lofted&&opt.cb){b.fl.endZ=rnd(2.38,2.5);r.task={x:aim.x-dir*.62,y:aim.y,s:r.spd};r.aer=1;tm(function(){r.head=.7},Math.max(0,T_-b.fl.t-.37))}
  V.carrier=r;if(opt.txt)say(opt.txt)}
 function startAction(h){var t=h.t,dir=dirOf(t),opp=oth(t);V.dots.forEach(resetFlags);timers.length=0;var b=V.ball;b.fl=null;b.inNet=0;b.vx=b.vy=b.vz=0;b.owner=null;V.tsT=1;V.ts=1;
  var H={h:h,t:t,stage:'build',steps:0,next:.4,frames:[],gk:gkOf(opp),pat:h.pat||'build',frozen:1};V.hl=H;V.poss=t;V.camMode='tv';
  if(h.kind==='foul'||h.kind==='foulInj')H.pat='foul';
  var u0={build:rnd(.36,.46),wing:rnd(.4,.5),counter:rnd(.24,.32),long:rnd(.22,.3),solo:rnd(.45,.55),corner:.5,foul:rnd(.42,.55)}[H.pat]||.4;
  var by=clamp(W/2+rnd(-14,14),10,W-10);
  b.x=xOf(t,u0);b.y=by;b.z=0;placeShape();
  var sh=null;if(t==='P'){sh=byId(h.sid);if(!sh||h.kind==='foul'||h.kind==='foulInj')sh=field('P').filter(function(d){return d.slot==='ST'})[0]||field('P')[9]}
  else{sh=field('O').filter(function(d){return d.slot==='ST'})[Math.random()<.5?0:1]||field('O')[9];if(h.name&&h.kind!=='foul')sh.name=sur(h.name)}
  H.shooter=sh;var su=H.pat==='long'?rnd(.8,.84):H.pat==='wing'||H.pat==='corner'?rnd(.88,.92):rnd(.8,.87);
  H.spot={x:xOf(t,su),y:clamp(W/2+rnd(-8,8),22,46)};H.maxSteps=H.pat==='counter'?2:H.pat==='long'?1:H.pat==='solo'?1:3+(Math.random()*3|0);
  var c;if(h.kind==='foulInj'){c=byId(h.sid)||field('P')[6]}else{var cand=field(t).filter(function(d){return d!==sh});cand.sort(function(a,z){return Math.hypot(a.x-b.x,a.y-by)-Math.hypot(z.x-b.x,z.y-by)});c=cand[0]}
  c.x=b.x-dir*.6;c.y=by;c.vx=0;c.vy=0;b.owner=c;V.carrier=c;
  if(h.kind==='foul'){var fo=byId(h.sid);if(fo){H.fouler=fo;fo.x=clamp(c.x+dir*rnd(6,9),3,L-3);fo.y=clamp(c.y+rnd(-3,3),3,W-3)}}
  if(h.kind==='foulInj'){H.victim=c;var df=field('O').slice().sort(function(a,z){return dist(a,c)-dist(z,c)})[0];H.fouler=df;df.x=clamp(c.x+dir*rnd(6,9),3,L-3);df.y=clamp(c.y+rnd(-3,3),3,W-3)}
  H.v=h.v||'';H.own=!!h.own;
  if((H.v==='pen'||H.v==='fk')&&!H.fouler)proFoul(H);
  else if(H.pat==='corner')setCorner(H);
  else if(H.v==='screamer'&&!H.fouler){H.spot={x:xOf(t,rnd(.69,.73)),y:clamp(W/2+rnd(-9,9),18,50)};say(pick([nm(c)+' rozgląda się przed polem karnym...','Piłka krąży przed szesnastką.']))}
  else if(H.pat==='counter'&&!H.fouler)say(pick(['Odbiór w środku pola! '+nm(c)+' rusza z kontrą.','Przechwyt! '+(t==='P'?'Nasi':'Rywale')+' wyprowadzają kontrę.']));
  else if(!H.fouler)say(t==='P'?pick(['Spokojne rozegranie piłki.',NASI+' przy piłce. '+nm(c)+' szuka podania.']):pick(['Rywale atakują.','Akcja rywali. Uwaga!']));
  else say(nm(c)+' z piłką.');
  if(!H.fouler&&H.v!=='pen'&&H.v!=='fk'&&H.pat!=='corner'&&H.pat!=='foul')setPre(H);
  H.frames.push(snap())}
 /* zanim padnie strzał, piłka potrafi zmienić właściciela raz, dwa, a czasem trzy razy */
 function setPre(H){var r=Math.random(),t=H.t,o2=oth(t),b=V.ball;H.pre=r<.14?[]:r<.66?[{t:o2,n:rnd(1,4)|0}]:r<.90?[{t:t,n:rnd(1,3)|0},{t:o2,n:rnd(1,4)|0}]:[{t:o2,n:rnd(1,3)|0},{t:t,n:1},{t:o2,n:rnd(1,3)|0}];
  if(!H.pre.length)return;var q=H.pre[0];V.poss=q.t;b.x=xOf(q.t,rnd(.34,.52));b.y=clamp(W/2+rnd(-16,16),9,W-9);placeShape();var c=field(q.t).slice().sort(function(a,z){return dist(a,b)-dist(z,b)})[0];c.x=b.x-dirOf(q.t)*.6;c.y=b.y;c.vx=c.vy=0;b.owner=c;V.carrier=c;
  say(q.t==='P'?pick(['Nasi przy piłce.','Spokojnie, budujemy akcję.',nm(c)+' szuka podania.']):pick(['Rywale rozgrywają.','Piłkę mają rywale.',nm(c)+' prowadzi grę rywali.']))}
 function preTick(H){var q=H.pre[0],b=V.ball,c=b.owner;if(!c)return;if(c.t!==q.t){H.pre.shift();return}var t=q.t,dir=dirOf(t),u=uOf(t,c.x),mates=field(t).filter(function(d){return d!==c}),en=field(oth(t));
  if(q.tk){var d=q.tk;q.tt+=.05;d.task={x:c.x+c.vx*.25,y:c.y+c.vy*.25,s:d.spd*1.12};if(dist(d,c)<1.7||q.tt>1.5){d.task=null;c.task=null;d.tackle=.5;d.tcd=1.2;c.tcd=1;if(dist(d,c)>3){d.x=lerp(d.x,c.x,.5);d.y=lerp(d.y,c.y,.5)}c.vx*=.25;c.vy*=.25;c.trip=.5;b.owner=null;V.carrier=d;var dd=dirOf(d.t);kick([clamp(d.x+dd*2.6,2,L-2),clamp(d.y+rnd(-1.6,1.6),2,W-2)],.34,0,function(){gain(H,d,1)},false,0);H.next=.05;return}H.next=.05;return}
  if(q.n<=0||u>.80){
   var fwd=mates.filter(function(m){var du=uOf(t,m.x)-u;return du>-.02&&du<.34&&dist(m,c)>8}).sort(function(){return Math.random()-.5});
   for(var i=0;i<fwd.length;i++){var m=fwd[i],best=null;for(var j=0;j<en.length;j++){var e=en[j],vx=m.x-c.x,vy=m.y-c.y,LL=vx*vx+vy*vy,k=clamp(((e.x-c.x)*vx+(e.y-c.y)*vy)/LL,.38,.86),px=c.x+vx*k,py=c.y+vy*k,ds=Math.hypot(e.x-px,e.y-py),tt=Math.sqrt(LL)*k/22+.32;if(ds<e.spd*tt*.85&&(!best||ds<best.ds))best={e:e,x:px,y:py,ds:ds,T:Math.max(tt-.15,ds/(e.spd*.9))}}
    if(best){var z=best.e;m.task={x:m.x,y:m.y,s:m.spd};z.task={x:best.x,y:best.y,s:z.spd*1.05};say(nm(c)+' ➜ '+nm(m)+'...');V.carrier=c;kick([best.x,best.y],best.T,0,function(){m.task=null;z.task=null;gain(H,z,0)},false);H.next=.05;return}}
   q.tk=en.slice().sort(function(a,z){return dist(a,c)-dist(z,c)})[0];q.tt=0;c.task={x:clamp(c.x+dir*7,3,L-3),y:c.y,s:c.spd*.7};H.next=.05;return}
  q.n--;var nx=mates.filter(function(m){var du=uOf(t,m.x)-u;return du>.02&&du<.30&&dist(m,c)<32}).sort(function(a,z){return dist(a,c)-dist(z,c)});
  if(nx.length&&Math.random()<.72){var r=nx[Math.min(nx.length-1,Math.random()*2|0)];passTo(c,r,{txt:nm(c)+' ➜ '+nm(r)});H.next=.12;return}
  c.task={x:clamp(c.x+dir*rnd(7,11),3,L-3),y:clamp(c.y+rnd(-4,4),4,W-4),s:c.spd*.9};say(nm(c)+' prowadzi piłkę...');tm(function(){if(V.ball.owner===c)c.task=null},.95);H.next=.95}
 function gain(H,d,tk){var b=V.ball;V.dots.forEach(function(x){if(x!==d)x.task=null});d.task=null;b.owner=d;V.carrier=d;V.poss=d.t;H.pre.shift();H.steps=0;H.next=.18;H.kontra=1;d.vx+=dirOf(d.t)*2.5;
  say((tk?pick(['Odbiór! ','Czysty wślizg! ','Zabiera piłkę! ']):pick(['PRZECHWYT! ','Przecięte podanie! ','Strata! ']))+nm(d)+pick([' rusza w drugą stronę!',' i jest kontra!',' odwraca akcję!']),d.t==='P'?'sh':'');
  if(!H.pre.length){H.pat=Math.random()<.6?'counter':'build';H.maxSteps=H.pat==='counter'?1+(Math.random()*2|0):2+(Math.random()*2|0);if(H.v!=='screamer')H.spot={x:xOf(H.t,rnd(.81,.87)),y:clamp(W/2+rnd(-8,8),22,46)}}}

 /* prolog: najpierw widać faul, dopiero potem jest karny albo wolny */
 function proFoul(H){var t=H.t,dir=dirOf(t),b=V.ball,pen=H.v==='pen',c=H.shooter,u=pen?rnd(.79,.815):rnd(.685,.71);b.x=xOf(t,u);b.y=clamp(W/2+rnd(-9,9),23,45);placeShape();c.x=b.x-dir*.6;c.y=b.y;c.vx=dir*5;b.owner=c;V.carrier=c;
  var df=field(oth(t)).slice().sort(function(a,z){return dist(a,c)-dist(z,c)})[0];df.x=pen?goalX(t)-dir*rnd(9,10.5):c.x+dir*9.5;df.y=c.y+rnd(2,3.4)*(Math.random()<.5?-1:1);H.pro={f:df,c:c,t:0};
  field(oth(t)).forEach(function(d){if(d!==df&&dist(d,c)<5)d.y+=(d.y>=c.y?1:-1)*5});H.next=.05;say(pen?nm(c)+' wpada w pole karne!':nm(c)+' szarżuje środkiem!')}
 function proTick(H,dt){var Q=H.pro,c=Q.c,f=Q.f,dir=dirOf(H.t);H.frozen=0;Q.t+=dt;if(Q.d)return;c.task={x:c.x+dir*8,y:c.y+(W/2-c.y)*.1,s:c.spd*.9};var pn=H.v==='pen',dz=Math.abs(goalX(H.t)-c.x);f.task=pn&&dz>15.2?{x:goalX(H.t)-dir*10.5,y:c.y+(f.y>c.y?1.6:-1.6),s:f.spd*.6}:{x:c.x+c.vx*.25,y:c.y+c.vy*.25,s:f.spd*.95};
  if(pn?dz<14.6&&(dist(f,c)<2.7||dz<9.5):(dist(f,c)<2.6||Q.t>1.8)){Q.d=1;H.fsp={x:c.x,y:c.y};if(dist(f,c)>2.8){f.x=c.x+dir*1.9;f.y=c.y+(f.y>c.y?1.5:-1.5)}foulHit(H,f,c);var pen=H.v==='pen';say(pen?'Faul w polu karnym! Sędzia wskazuje na wapno!':'Faul tuż przed polem karnym! Będzie rzut wolny.','sh');V.fx.big={t:0,txt:pen?'KARNY!':'RZUT WOLNY!'};
   tm(function(){cutTo(function(){V.dots.forEach(resetFlags);timers.length=0;H.pro=null;H.stage='build';H.frames=[];H.frozen=1;H.cut=(H.cut||0)+1;V.poss=H.t;if(pen)setPen(H);else setFK(H)})},1.7)}}
 function foulHit(H,fo,c){var b=V.ball,dir=dirOf(c.t);H.stage='foul';H.pair=[c,fo];fo.task=null;fo.tackle=1.8;fo.slide=1;fo.vx=(c.x-fo.x)*2.4;fo.vy=(c.y-fo.y)*2.4;c.task=null;c.fall=.001;c.vx=dir*3.2;c.vy=0;b.owner=null;b.vx=dir*rnd(2,3);b.vy=rnd(-1,1)}
 function setCorner(H){var t=H.t,dir=dirOf(t),gx=goalX(t),side=Math.random()<.5?0:W;var tk=field(t).filter(function(d){return d!==H.shooter&&(d.slot==='LW'||d.slot==='RW'||d.slot==='AM'||d.slot==='CM')})[0]||field(t)[6];
  V.dots.forEach(function(d){d.vx=d.vy=0;if(d.slot==='GK'){d.x=d.t===t?xOf(t,.25):gx-dir*.8;d.y=W/2;return}
   var u2=d.t===t?rnd(.83,.93):rnd(.86,.97);d.x=xOf(t,u2);d.y=W/2+rnd(-11,11);if(d.t===t&&(d.slot==='CB'||d.slot==='LB'||d.slot==='RB')&&Math.random()<.6)d.x=xOf(t,.55)});
  var b=V.ball;b.x=gx-dir*.5;b.y=side?W-.6:.6;b.z=0;b.owner=null;tk.x=b.x+dir*.9;tk.y=b.y+(side?2.7:-2.7);V.carrier=tk;H.taker=tk;H.side=side?1:-1;H.setp=1;H.next=1.15;H.cornerReady=1;
  H.spot={x:gx-dir*rnd(7,10),y:W/2+rnd(-4,4)};H.shooter.x=H.spot.x-dir*6;H.shooter.y=W/2+rnd(-5,5);say('Rzut rożny dla '+(t==='P'?'nas':'rywala')+'. Do piłki podchodzi '+nm(tk)+'.')}

 function clearBox(H,keep){var t=H.t,dir=dirOf(t),gx=goalX(t);V.dots.forEach(function(d){if(keep.indexOf(d)>=0)return;d.vx=d.vy=0;d.task=null;
   if(d.slot==='GK'){d.x=d.t===t?xOf(t,.2):gx-dir*.6;d.y=W/2;return}var u2=d.t===t?rnd(.62,.79):rnd(.66,.8);d.x=xOf(t,u2);d.y=clamp(W/2+rnd(-22,22),4,W-4)})}
 function setPen(H){var t=H.t,dir=dirOf(t),gx=goalX(t),sh=H.shooter,b=V.ball;clearBox(H,[sh]);
  b.x=gx-dir*11;b.y=W/2;b.z=0;b.owner=null;sh.x=b.x-dir*3.6;sh.y=W/2-1.5;H.setp=1;sh.vx=sh.vy=0;V.carrier=sh;H.gk.x=gx-dir*.4;H.gk.y=W/2;
  H.penReady=1;H.next=1.9;V.camMode='shot';V.fx.big={t:0,txt:'RZUT KARNY!'};
  say(pick(['Rzut karny! Sędzia wskazuje na wapno!','Jest jedenastka! Do piłki podchodzi '+nm(sh)+'.','Karny dla '+(t==='P'?'nas':'rywali')+'! Cały stadion wstrzymuje oddech.']),'sh')}
 function setFK(H){var t=H.t,dir=dirOf(t),gx=goalX(t),sh=H.shooter,b=V.ball;clearBox(H,[sh]);
  if(H.fsp){b.x=gx-dir*clamp(Math.abs(gx-H.fsp.x),18.5,28);b.y=clamp(H.fsp.y,18,50)}else{b.x=gx-dir*rnd(20,24);b.y=clamp(W/2+rnd(-9,9),20,48)}b.z=0;b.owner=null;sh.x=b.x-dir*3.2;sh.y=b.y-1.4;H.setp=1;V.carrier=sh;
  var gy0=W/2,dx=gx-b.x,dy=gy0-b.y,dd=Math.hypot(dx,dy),ux=dx/dd,uy=dy/dd;var wall=field(oth(t)).slice(0,4);
  wall.forEach(function(d,i){d.x=b.x+ux*9.15+(-uy)*(i-1.5)*.75;d.y=b.y+uy*9.15+ux*(i-1.5)*.75;d.task=null;d.wall=1});H.wall=wall;
  H.fkReady=1;H.next=2.1;V.camMode='shot';say(pick(['Rzut wolny w świetnym miejscu! Mur ustawiony.','Faul przed polem karnym. '+nm(sh)+' stoi nad piłką.']),'sh')}
 function ditch(H){var t=H.t,dir=dirOf(t),c=V.ball.owner||H.shooter,b=V.ball;var df=field(oth(t)).sort(function(a,z){return dist(a,c)-dist(z,c)})[0];if(!df){shoot(H,false);return}
  H.stage='after';df.x=c.x-dir*1.8;df.y=c.y+rnd(-1.2,1.2);df.task=null;df.tackle=1.6;df.slide=1;df.vx=(c.x-df.x)*3+dir*2;df.vy=(c.y-df.y)*2;
  c.task=null;tm(function(){b.owner=null;b.vx=-dir*rnd(1,3);b.vy=(Math.random()<.5?-1:1)*rnd(7,11);b.vz=rnd(1,2.5);c.fall=.001;c.vx=dir*2.5;V.fx.big={t:0,txt:'WŚLIZG ŻYCIA!'};V.tsT=.6;say(pick([nm(df)+' ratuje w ostatniej chwili!','Wślizg życia! '+nm(df)+' zabiera piłkę spod nóg!']),'sh');tm(function(){V.tsT=1},.9)},.25);
  V.camMode='close';H.after=2.6;H.special=1}
 function runHL(dt){var H=V.hl,b=V.ball,t=H.t,dir=dirOf(t);H.frames.push(snap());
  if(H.stage==='after'){H.after-=dt;if(H.after<=0)endHL(H);return}
  if(H.stage!=='build')return;
  if(H.pro){proTick(H,dt);return}
  if(H.pre&&H.pre.length){if(b.fl)return;H.frozen=0;H.next-=dt;if(H.next>0)return;preTick(H);return}
  if(b.fl)return;H.next-=dt;if(H.next>0)return;H.frozen=0;
  if(H.penReady||H.fkReady||H.cornerReady){H.crn=H.cornerReady;H.penReady=H.fkReady=H.cornerReady=0;var rn=H.crn?H.taker:H.shooter;H.run={t:0,p:rn,x0:rn.x,y0:rn.y};if(!H.crn)say(nm(rn)+' bierze rozbieg...');H.next=.001;return}
  if(H.run){var ru=H.run,rs=ru.p,rd=dirOf(t),TR=H.crn?.8:1.05;ru.t+=dt;var rk=clamp(ru.t/TR,0,1),re=rk*rk*(2-rk),ex=H.crn?b.x+rd*.12:b.x-rd*.55,ey=H.crn?b.y+H.side*.55:b.y-.22,ox=rs.x,oy=rs.y;rs.x=lerp(ru.x0,ex,re);rs.y=lerp(ru.y0,ey,re);rs.vx=(rs.x-ox)/Math.max(dt,.001);rs.vy=(rs.y-oy)/Math.max(dt,.001);if(rk>=1){H.run=null;V.carrier=rs;if(H.crn){H.setp=0;H.crossed=1;var sh0=H.shooter;passTo(rs,sh0,{lofted:true,to:{x:H.spot.x,y:H.spot.y},txt:'Dośrodkowanie w pole karne!',cb:function(){shoot(H,true)}})}else shoot(H,false)}H.next=0;return}
  var c=b.owner;if(!c)return;var u=uOf(t,c.x),sh=H.shooter;
  /* faul: obrońca dochodzi do posiadacza i wchodzi wślizgiem */
  if(H.fouler&&(H.steps>=1||H.h.kind==='foulInj')){var fo=H.fouler;if(dist(fo,c)>2.3&&(H.wait||0)<3){fo.task={x:c.x+c.vx*.3,y:c.y+c.vy*.3,s:fo.spd*1.15};if(!c.task)c.task={x:clamp(c.x+dir*6,3,L-3),y:c.y,s:c.spd*.8};H.next=.1;H.wait=(H.wait||0)+.1;return}
   foul(H,fo,c);return}
  if(sh!==c&&!H.fouler&&(u>=.5||H.steps>=H.maxSteps)){var dl=field(oth(t)).map(function(q){return q.x});var line=t==='P'?Math.max.apply(null,dl)-.6:Math.min.apply(null,dl)+.6;var sx=t==='P'?Math.min(H.spot.x,line):Math.max(H.spot.x,line);sh.task={x:sx,y:H.spot.y,s:sh.spd*.85}}
  var dG=Math.hypot(goalX(t)-c.x,W/2-c.y);
  if(c===sh&&H.v==='screamer'&&dG<=36&&u>=uOf(t,H.spot.x)-.03){shoot(H,false);return}
  if(c===sh&&dG<=24&&(u>=uOf(t,H.spot.x)-.04||H.dribbled>=2||dG<17)){if(H.v==='lastditch'){ditch(H);return}shoot(H,false);return}
  if(c===sh){var tx=H.spot.x,ty=H.spot.y;if(dG>24&&uOf(t,tx)-u<.03){tx=xOf(t,.84);ty=clamp(c.y+(W/2-c.y)*.5,22,46)}c.task={x:tx,y:ty,s:c.spd*.95};H.dribbled=(H.dribbled||0)+1;
   var df=field(oth(t)).sort(function(a,z){return dist(a,c)-dist(z,c)})[0];
   if(df&&dist(df,c)<9){df.task={x:c.x+dir*2,y:c.y,s:df.spd};tm(function(){df.task=null;if(dist(df,c)<2.8&&V.ball.owner===c){df.tackle=.55;df.vx=(c.x-df.x)*1.5;df.vy=(c.y-df.y)*1.5;say(pick([nm(c)+' mija obrońcę!',nm(c)+' gubi obrońcę!',nm(df)+' nie trafia w piłkę!']))}},.55)}
   else say(pick([nm(c)+' wchodzi w pole karne!',nm(c)+' przyspiesza z piłką!']));
   H.next=Math.min(1.4,Math.hypot(tx-c.x,ty-c.y)/(c.spd*.95)+.05);return}
  H.steps++;
  if(H.pat==='wing'&&!H.wide&&!H.fouler){var side=c.y<W/2?4:W-4;var wi=field(t).filter(function(d){return d!==c&&d!==sh&&Math.abs(d.y-side)<18}).sort(function(a,z){return uOf(t,z.x)-uOf(t,a.x)})[0];
   if(wi){H.wide=wi;passTo(c,wi,{to:{x:clamp(wi.x+dir*10,3,L-3),y:side},txt:nm(c)+' ➜ '+nm(wi)+' na skrzydło'});H.next=.15;return}}
  if(H.wide&&c===H.wide&&!H.crossed){if(u<.83){c.task={x:goalX(t)-dir*rnd(10,14),y:c.y<W/2?3:W-3,s:c.spd};say(nm(c)+' gna skrzydłem!');H.next=Math.min(2,Math.abs(c.task.x-c.x)/c.spd+.1);return}
   H.crossed=1;c.task=null;sh.task={x:H.spot.x,y:H.spot.y,s:sh.spd*1.1};if(Math.random()<.4){passTo(c,sh,{lofted:true,to:{x:H.spot.x,y:H.spot.y},txt:nm(c)+' dośrodkowuje!',cb:function(){shoot(H,true)}})}else{passTo(c,sh,{to:{x:H.spot.x,y:H.spot.y},txt:nm(c)+' wycofuje piłkę ➜ '+nm(sh)+'!'});H.dribbled=2;H.next=.05}return}
  if(!H.fouler&&(u>=.62||H.steps>H.maxSteps)){var lof=(H.pat==='counter'||H.pat==='long')&&u<.5;passTo(c,sh,{lofted:lof,to:{x:lerp(sh.x,H.spot.x,.5),y:lerp(sh.y,H.spot.y,.5)},txt:lof?pick(['Długie podanie ➜ '+nm(sh)+'!','Piłka za plecy obrońców!']):pick([nm(c)+' ➜ '+nm(sh)+'!',nm(c)+' zagrywa prostopadle!'])});H.next=.1;return}
  var mates=field(t).filter(function(d){return d!==c&&d!==sh&&d!==H.fouler});var fw=mates.filter(function(d){var du=uOf(t,d.x);return du>u+.03&&du<u+.28}).sort(function(a,z){return dist(a,c)-dist(z,c)});
  if(Math.random()<.24||!fw.length){c.task={x:clamp(c.x+dir*rnd(7,11),3,L-3),y:clamp(c.y+rnd(-4,4),4,W-4),s:c.spd*.88};say(pick([nm(c)+' prowadzi piłkę...',nm(c)+' rusza do przodu.']));
   var df2=field(oth(t)).filter(function(d){return d!==H.fouler}).sort(function(a,z){return dist(a,c)-dist(z,c)})[0];if(df2&&dist(df2,c)<10)tm(function(){if(dist(df2,c)<2.6&&V.ball.owner===c){df2.tackle=.5;df2.vx=(c.x-df2.x)*1.2;df2.vy=(c.y-df2.y)*1.2;say(pick([nm(c)+' wygrywa pojedynek.',nm(df2)+' spóźniony, '+nm(c)+' ucieka.']))}},.6);
   tm(function(){if(V.ball.owner===c)c.task=null},1.1);H.next=1.1;return}
  var far=mates.filter(function(d){var du=uOf(t,d.x);return du>u-.05&&dist(d,c)>22&&dist(d,c)<42});
  if(far.length&&Math.random()<.3){var rf=pick(far);passTo(c,rf,{lofted:true,txt:pick(['Długa piłka ➜ '+nm(rf)+'!','Zmiana strony! '+nm(c)+' ➜ '+nm(rf)])});H.next=.2;return}
  var r=fw[0];passTo(c,r,{txt:nm(c)+' ➜ '+nm(r)});H.next=.15}
 function foul(H,fo,c){var b=V.ball,dir=dirOf(c.t);
  foulHit(H,fo,c);H.stage='after';H.foulCam=1;
  if(H.h.kind==='foul'){say('Faul! Sędzia gwiżdże. Faulował: '+nm(fo)+'.','sh');tm(function(){V.fx.card={t:0,name:P(H.h.sid)?P(H.h.sid).n:nm(fo),c:'y'};say('🟨 Żółta kartka: '+(P(H.h.sid)?P(H.h.sid).n:nm(fo))+' za faul','yc')},1.1)}
  else{say('Faul! '+nm(c)+' zostaje na murawie...','go');H.inj=1}
  H.after=H.h.kind==='foul'?3.6:2.8}
 var timers=[];function tm(f,t){timers.push({f:f,t:t})}
 function timersTick(dt){for(var i=timers.length-1;i>=0;i--){timers[i].t-=dt;if(timers[i].t<=0){var f=timers[i].f;timers.splice(i,1);f()}}}
 /* bramkarz: ręce trafiają dokładnie tam, gdzie liczy logika. Pozycja: ox przesunięcie stóp, oy wysokość, th przechył, ar ręce, cr ugięcie */
 var RE=2.16,BRr=.24;
 function mkDive(gk,ty,h,T,o){o=o||{};var u=ty-gk.y,s=u>=0?1:-1,m={t:0,T:T,s:s,y0:gk.y,u:u,h:h,sure:!!o.sure,p:{ox:0,oy:0,th:0,ar:0,cr:0,fw:0}};
  if(o.frozen){m.mode='frozen';m.u=0;return m}
  if(Math.abs(u)<.6&&h<1.45){m.mode='stand';m.oxT=u;m.thT=0;m.oyT=0}
  else if(Math.abs(u)<.6){m.mode='jump';m.oxT=u;m.thT=0;m.oyT=Math.max(0,h-RE)}
  else{m.mode='dive';var c=clamp((h-.24)/RE,.03,.80);m.thT=s*Math.acos(c);m.oyT=h-RE*c;m.oxT=u-RE*Math.sin(m.thT)}return m}
 function diveAt(v,t){var p={ox:0,oy:0,th:0,ar:0,cr:0,fw:0},k=clamp(t/v.T,0,1),e=1-Math.pow(1-k,2.2),a=t-v.T;
  if(v.mode==='frozen'){p.cr=.7*clamp(t/.15,0,1)*(1-clamp((a-.5)/.4,0,1));return p}
  if(v.mode==='stand'){var dn=1-clamp((a-.9)/.4,0,1);p.ox=v.oxT*e;p.cr=e*dn*clamp(1.25-v.h*.75,.15,1);p.fw=e;p.fh=v.h;return p}
  if(v.mode==='jump'){p.ox=v.oxT*e;p.ar=e*(1-clamp((a-.5)/.35,0,1));p.oy=a<0?v.oyT*Math.sin(e*1.571):Math.max(0,v.oyT-4.9*a*a);p.cr=a<0?.6*(1-e)*k*2:.5*clamp(a/.2,0,1)*(1-clamp((a-.35)/.3,0,1));return p}
  var up=clamp((a-1.15)/.65,0,1),ue=up*up*(3-2*up);
  if(a<0){p.th=v.thT*Math.pow(e,1.15);p.ox=v.oxT*e;p.oy=v.oyT*e+.22*Math.sin(Math.PI*k)*(v.h>.9?1:.35);p.ar=clamp(k*1.7,0,1);p.cr=.55*Math.sin(Math.PI*clamp(k*2.2,0,1))}
  else{var f=clamp(a/.34,0,1),L1=v.s*1.47;p.th=lerp(v.thT,L1,f*f)*(1-ue);p.oy=Math.max(.24*Math.abs(Math.sin(p.th))*1,v.oyT-4.9*a*a);p.ox=v.oxT+v.s*.55*(1-Math.exp(-3*a));p.ar=1-ue;p.cr=.35*f*(1-ue)+.8*Math.sin(Math.PI*up)}return p}
 function handsOf(gk){var v=gk.dv,o=dirOf(gk.t);if(!v)return{x:gk.x+o*.45,y:gk.y,z:1.0};var p=v.p;if(v.mode==='stand'||v.mode==='frozen')return{x:gk.x+o*.5,y:gk.y+p.ox,z:lerp(1.0,Math.max(.05,v.h-BRr),clamp(1.6-Math.max(0,v.t-v.T)*1.4,0,1))};return{x:gk.x+o*.3,y:gk.y+p.ox+Math.sin(p.th)*RE*p.ar+(1-p.ar)*0,z:Math.max(.02,p.oy+Math.cos(p.th)*lerp(1.15,RE,p.ar)-BRr)}}
 /* odległość piłki od ciała bramkarza w chwili mijania (stopy -> dłonie) */
 function gkGap(v,u,h,t){var p=diveAt(v,t),ax=p.ox,ay=p.oy+.1,ln=v.mode==='frozen'||v.mode==='stand'?1.75:RE+.1,bx=ax+Math.sin(p.th)*ln,by=ay+Math.cos(p.th)*ln,dx=bx-ax,dy=by-ay,k=clamp(((u-ax)*dx+(h-ay)*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(u-ax-dx*k,h-ay-dy*k)}
 function shotPos(f,k){var e=eas(f,k);return{x:lerp(f.x0,f.x1,e),y:lerp(f.y0,f.y1,e)+Math.sin(Math.PI*k)*f.curve,z:Math.max(0,lerp(f.z0,f.h,k)+Math.sin(Math.PI*k)*Math.min(1,f.T)*(f.h>1.5?.25:.5)+(f.arc||0)*Math.sin(Math.PI*k))}}
 function atPlane(f,px){for(var i=1;i<=80;i++){var q=shotPos(f,i/80);if((f.x1>f.x0?q.x>=px:q.x<=px)){q.k=i/80;q.t=q.k*f.T;return q}}var z=shotPos(f,1);z.k=1;z.t=f.T;return z}
 function shoot(H,header){var t=H.t,dir=dirOf(t),gx=goalX(t),b=V.ball,sh=H.shooter,gk=H.gk,v=H.v,first=v==='reb'&&!H.reb2,k=first?'save':(H.h.vk||H.h.kind),C=W/2;
  H.stage='shot';H.setp=0;V.camMode='shot';H.cam={x:b.x,y:b.y};V.tsT=(v==='pen'||v==='fk'||v==='screamer'||v==='oneone')&&!H.reb2?.80:.90;if(!H.shotT)H.shotT=V.rt;sh.task=null;
  if(H.wall&&!H.reb2)H.wall.forEach(function(d){d.head=.7});
  var sgn=Math.random()<.5?-1:1,gy,hz,tgx,down=H.reb2&&gk.dv;if(down&&k!=='save')sgn=-(gk.dv.s||1);
  if(k==='goal'){gy=C+sgn*rnd(1.9,3.15);hz=header?rnd(.1,1.7):Math.random()<.45?rnd(.02,.35):rnd(.9,1.85);tgx=gx+dir*1.7}
  else if(k==='save'){gy=C+sgn*(Math.random()<.2?rnd(0,.5):rnd(1.3,3.1));hz=header?rnd(.2,1.7):Math.random()<.4?rnd(.03,.4):rnd(.7,1.9);tgx=gx-dir*.8}
  else if(k==='post'){gy=C+sgn*3.66;tgx=gx-dir*.2;hz=rnd(.3,1.7)}
  else if(k==='bar'){gy=C+rnd(-2.5,2.5);tgx=gx-dir*.2;hz=2.22}
  else if(k==='block'){var bl=field(oth(t)).sort(function(a,z){return dist(a,sh)-dist(z,sh)})[0];var bx=sh.x+dir*2.8,by=sh.y+(C-sh.y)*.15;if(bl){bl.x=bx+dir*.7;bl.y=by+.5;bl.task=null;bl.tackle=1.6;bl.slide=1;bl.vx=-dir*1.5;bl.vy=0;H.blocker=bl}tgx=bx;gy=by;hz=.3}
  else if(k==='clear'){gy=C+sgn*rnd(1.4,2.6);tgx=gx-dir*.35;hz=rnd(.1,.6);var cl=field(oth(t)).sort(function(a,z){return dist(a,{x:gx,y:gy})-dist(z,{x:gx,y:gy})})[0];if(cl){cl.x=gx-dir*.3;cl.y=gy+sgn*2;cl.task={x:gx-dir*.3,y:gy+sgn*.35,s:cl.spd*1.2};H.clearer=cl}}
  else{if(Math.random()<.5){gy=C+sgn*rnd(4.7,6.6);hz=rnd(.2,1.6)}else{gy=C+rnd(-3,3);hz=rnd(3.2,4.2)}tgx=gx+dir*4}
  if(v==='fk'&&!H.reb2&&k==='goal')hz=rnd(1.3,1.95);
  if(H.own&&k==='goal'){var od=field(oth(t)).sort(function(a,z){return dist(a,{x:gx,y:C})-dist(z,{x:gx,y:C})})[0];if(od){od.x=gx-dir*4.5;od.y=lerp(b.y,gy,.8)+sgn*.5;od.task=null;H.ownD=od;tm(function(){od.tackle=.5;od.vx=-dir;say('Rykoszet od '+nm(od)+'!','sh')},Math.max(.1,(Math.hypot(gx-b.x,C-b.y)/25)*.7))}}
  var dd=Math.hypot(tgx-b.x,gy-b.y),T_=dd/(header?20:31)+.09,delay=header?0:.2;if(v==='screamer'&&!H.reb2)T_*=.82;
  if(header&&!(sh.head>0))sh.head=.35;
  var stx=H.reb2?pick(['DOBITKA! '+nm(sh)+'!',nm(sh)+' dopada do piłki!','Z bliska '+nm(sh)+'!']):v==='pen'?nm(sh)+' strzela!':v==='fk'?nm(sh)+' nad murem!':v==='screamer'?pick([nm(sh)+' z dystansu! BOMBA!',nm(sh)+' huknął z 30 metrów!']):v==='oneone'?'Sam na sam! '+nm(sh)+'...':header?nm(sh)+' główkuje!':pick([nm(sh)+' strzela!',nm(sh)+' uderza!',nm(sh)+' próbuje!']);
  if(k!=='clear'||!H.reb2)say(stx,'sh');
  /* bramkarz ustawia się na linii strzału */
  gk.hold=0;gk.task=null;gk.vx=gk.vy=0;if(!down)gk.dv=null;var out=v==='oneone'&&!H.reb2?Math.min(5.5,Math.abs(gx-b.x)*.42):v==='pen'&&!H.reb2?.25:.75;if(!down)gk.x=gx-dir*out;if(!down)gk.y=v==='pen'&&!H.reb2?C:clamp(C+(b.y-C)*(v==='oneone'?lerp(.55,.6,.5):.16),C-3,C+3);
  if(v==='oneone'&&!H.reb2){var ll=(gk.x-b.x)/((gx-b.x)||1);gk.y=lerp(b.y,C,ll)}
  if(k==='save')tgx=gk.x-dir*.32;
  if(v==='oneone'&&!H.reb2&&k==='save'){var fr=(gk.x-b.x)/((gx-b.x)||1);gy=lerp(b.y,gy,fr);gy=clamp(gy,gk.y-1.6,gk.y+1.6);hz=rnd(.05,.8)}
  sh.follow=header?0:1;kick([tgx,gy],T_,hz,function(){afterShot(H)},true,delay);var f=b.fl;f.curve*=k==='save'?.8:1;if(v==='fk'&&!H.reb2&&k!=='block'){f.arc=1.35;f.curve=(gy>C?-1:1)*rnd(.6,1.6)}
  f.x0=b.x;f.y0=b.y;f.z0=b.z;var q=atPlane(f,gk.x-dir*.3),D=.46,u=q.y-gk.y,hb=q.z+BRr,cand=[],vd=null,late=0;
  if(down&&k!=='save'){}
  else if(k==='save'){D=Math.min(D,q.t+delay-.02);vd=mkDive(gk,q.y,hb,D,{sure:1})}
  else if(k==='goal'||k==='post'||k==='bar'||k==='clear'){
   var s1=u>=0?1:-1,shortY=gk.y+u-s1*rnd(.95,1.25),opts=[
    {v:mkDive(gk,shortY,Math.max(.35,hb*.8-.15),D),l:.06},{v:mkDive(gk,shortY-s1*.3,clamp(hb+.7,.4,2.1),D),l:.1},{v:mkDive(gk,gk.y-s1*rnd(1.8,2.8),rnd(.4,1.3),D),l:-.06},{v:mkDive(gk,gk.y,1,D,{frozen:1}),l:0}];
   var w=v==='pen'?[2,3,0,1,3]:Math.random()<.68?[0,1,2,3]:Math.random()<.6?[1,0,2,3]:[2,3];
   for(var i=0;i<w.length;i++){var o=opts[w[i]];if(o&&gkGap(o.v,u,hb,D-o.l)>.66){vd=o.v;late=o.l;break}}
   if(!vd){vd=opts[2].v;gk.y-=s1*.9;vd.y0=gk.y}}
  else if(k==='miss'){if(Math.random()<.6)vd=mkDive(gk,gk.y+clamp(u,-2.9,2.9)*.8,clamp(hb,.4,2.3),D);else vd=mkDive(gk,gk.y,1,D,{frozen:1})}
  if(vd){H.dv=vd;tm(function(){if(H.stage==='shot'){if(gk.dv&&gk.dv.p)vd.from=gk.dv.p;gk.dv=vd}},Math.max(.02,delay+q.t-D+late))}
  /* nikt nie stoi na torze lotu */
  V.dots.forEach(function(d){if(d===sh||d===gk||d===H.blocker||d===H.clearer||d===H.ownD||(H.wall&&H.wall.indexOf(d)>=0))return;var k0=(d.x-b.x)/((tgx-b.x)||1);if(k0<=0||k0>1)return;var ly=lerp(b.y,gy,k0),df=d.y-ly;if(Math.abs(df)<1.15)d.task={x:d.x,y:ly+(df>=0?1:-1)*1.5,s:6}});
  H.frames.push(snap())}
 function rebound(H){var t=H.t,dir=dirOf(t),gx=goalX(t),b=V.ball;H.reb2=1;
  var spot={x:gx-dir*rnd(6,8.5),y:W/2+rnd(-5,5)};var mates=field(t).filter(function(d){return d!==H.shooter});mates.sort(function(a,z){return dist(a,spot)-dist(z,spot)});var r=Math.random()<.45?H.shooter:(mates[0]||H.shooter);
  r.x=lerp(r.x,spot.x,.5);r.y=lerp(r.y,spot.y,.5);r.task={x:spot.x,y:spot.y,s:r.spd*1.25};var df=field(oth(t)).sort(function(a,z){return dist(a,spot)-dist(z,spot)})[0];if(df)df.task={x:spot.x+dir*1.5,y:spot.y,s:df.spd};
  b.owner=null;kick([spot.x,spot.y],.55,.9,function(){H.shooter=r;r.task=null;b.owner=r;V.carrier=r;tm(function(){shoot(H,false)},.12)},false,0);
  V.fx.big={t:0,txt:'ODBITA!'};say(pick(['Bramkarz odbija przed siebie! Zamieszanie w polu karnym!','Piłka odbija się od bramkarza... kto pierwszy?!','Parada, ale piłka spada pod nogi!']),'sh');H.stage='shot'}
 V.diveAt=diveAt;V.handsOf=handsOf;V.gkGap=gkGap;
 function afterShot(H){var k0=H.h.vk||H.h.kind;if(k0==='goal')sx(H.t==='P'?'goal':'bad');else{if(k0==='post'||k0==='bar')sx('post');sx('ooh')}var t=H.t,dir=dirOf(t),gx=goalX(t),k=H.h.vk||H.h.kind,b=V.ball,gk=H.gk;
  if(H.v==='reb'&&!H.reb2){V.fx.big={t:0,txt:'PARADA!'};gk.hold=0;rebound(H);return}
  V.tsT=1;H.stage='after';V.camMode='shot';tm(function(){if(V.hl===H&&H.stage==='after')V.camMode=k==='goal'?'celebrate':'close'},k==='goal'?1.15:1.2);
  if(k==='bar'){V.fx.big={t:0,txt:'POPRZECZKA!'};V.fx.shake=.5;say(pick(['POPRZECZKA! Cała bramka się trzęsie!','W poprzeczkę! Ależ huk!']),'sh');b.vx=-dir*rnd(3,6);b.vy=rnd(-2,2);b.vz=-rnd(1,2);b.z=2.3;H.after=2.1;H.special=1;H.frames.push(snap());return}
  if(k==='block'){V.fx.big={t:0,txt:'ZABLOKOWANY!'};say(pick([(H.blocker?nm(H.blocker):'Obrońca')+' rzuca się pod strzał!','Zablokowany! Obrońca zasłonił bramkę całym sobą!']),'sh');b.vx=-dir*rnd(2,5);b.vy=(Math.random()<.5?-1:1)*rnd(4,8);b.vz=rnd(2,4);H.after=1.9;H.frames.push(snap());return}
  if(k==='clear'){V.fx.big={t:0,txt:'Z LINII!'};var cl=H.clearer;if(cl){cl.kick=.3}say(pick(['WYBITA Z LINII! '+(cl?nm(cl):'Obrońca')+' ratuje!','Już była w bramce! '+(cl?nm(cl):'Obrońca')+' wybija z linii!']),'sh');b.vx=-dir*rnd(10,14);b.vy=rnd(-6,6);b.vz=rnd(4,7);H.after=2.4;H.special=1;H.frames.push(snap());return}
  if(k==='goal'&&H.v==='pen')V.fx.big={t:0,txt:'PEWNIE!'};if(k==='goal'&&H.v==='screamer')V.fx.big={t:0,txt:'ALE BOMBA!'};if(k==='goal'&&H.reb2)V.fx.big={t:0,txt:'DOBITKA!'};if(k==='goal'&&H.own)V.fx.big={t:0,txt:'SAMOBÓJ!'};
  if(k==='goal'){b.inNet=dir;b.vx=dir*Math.max(3,Math.abs(b.vx)*.5);b.vy*=.3;V.fx.flash=.05;V.fx.shake=0;V.fx.banner={t:0,team:t,name:H.own?'samobój':t==='P'?(P(H.h.sid)?P(H.h.sid).n:''):H.h.name,min:H.h.min};V.shown[t]++;o.onScore&&o.onScore(V.shown.P,V.shown.O);
   say('GOOOL! '+(t==='P'?nm(H.shooter)+'!':'Bramka dla rywala. '+nm(H.shooter)+'.'),t==='P'?'gp':'go');var sc=H.shooter;sc.cele=1;H.scored=1;sc.follow=0;sc.task={x:gx-dir*rnd(6,10),y:sc.y<W/2?4:W-4,s:sc.spd};
   field(t).forEach(function(d){if(d!==sc&&dist(d,sc)<30)d.task={x:sc.task.x-dir*rnd(1,3),y:sc.task.y+(sc.task.y<W/2?rnd(1,4):-rnd(1,4)),s:d.spd*.8}});H.after=4.1}
  else if(k==='save'){var dv=gk.dv||H.dv,md=dv?dv.mode:'stand',hh=b.z,catchIt=md==='stand'?Math.random()<.9:md==='jump'?hh<1.75&&Math.random()<.6:hh<1.2&&Math.random()<.35;
   if(H.v==='pen'||H.reb2||H.v==='oneone'||md==='dive')H.special=1;var sd=dv&&dv.s||1;V.fx.shake=.35;V.tsT=.62;tm(function(){V.tsT=1},.3);
   if(catchIt){b.owner=gk;gk.hold=1;V.fx.big={t:0,txt:H.v==='pen'?'OBRONIŁ KARNEGO!':H.reb2?'PODWÓJNA OBRONA!':'ZŁAPANA!'};say(pick(['Bramkarz łapie pewnie!','Pewne ręce bramkarza!','Ma ją! Piłka przyklejona do rękawic.']))}
   else{var over=hh>1.45&&Math.random()<.5;V.fx.big={t:0,txt:H.v==='pen'?'OBRONIŁ KARNEGO!':H.reb2?'PODWÓJNA OBRONA!':'PARADA!'};say(over?'Końcami palców nad poprzeczkę! Co za parada!':pick(['Fantastyczna parada! Odbita na bok!','Wyciągnął się jak struna i odbija piłkę!','Co za interwencja!']));
    if(over){b.vx=dir*3.4;b.vy=sd*rnd(.5,2);b.vz=rnd(6.8,7.6)}else{b.vx=-dir*rnd(4,8);b.vy=sd*rnd(6,11);b.vz=rnd(2.5,5)}}
   H.after=2.5}
  else if(k==='post'){V.fx.big={t:0,txt:'SŁUPEK!'};say('SŁUPEK! Co za pech!');V.fx.shake=.6;H.special=1;b.vx=-dir*rnd(8,13);b.vy=(b.y>W/2?1:-1)*rnd(-1,5);b.vz=rnd(1.5,3.5);H.after=2.2}
  else{V.fx.big={t:0,txt:b.z>2.4?'NAD BRAMKĄ!':'OBOK!'};say(b.z>2.4?'Nad poprzeczką!':'Minimalnie obok słupka!');H.after=1.7}
  H.frames.push(snap())}
 function endHL(H){V.hl=null;timers.length=0;
  if(H.h.kind==='goal'){var fr=H.frames,st=H.shotT||fr[0].t;cutTo(function(){var t0=Math.max(fr[0].t,st-3.4),t1=Math.min(fr[fr.length-1].t,st+1.7);var i=0;while(i<fr.length-2&&fr[i+1].t<=t0)i++;V.replay={fr:fr,i:i,t:t0,end:t1,tm:H.t,sh:H.shooter,side:H.side,crn:H.crn};V.camMode='replay';V.fx.replay=1;o.onReplay&&o.onReplay(true)});return}
  nextGap();if(H.inj&&o.onInjury)o.onInjury(H.h.ev)}
 function snap(){var b=V.ball;return{t:V.rt,d:V.dots.map(function(d){var v=d.dv;return[d.x,d.y,d.vx,d.vy,d.cele||0,d.kick||0,d.head||0,v?{t:v.t,T:v.T,s:v.s,mode:v.mode,h:v.h,oxT:v.oxT,oyT:v.oyT,thT:v.thT,p:v.p}:null,d.hold||0,d.tackle||0,d.fall||0,d.slide||0,d.aer||0]}),b:[b.x,b.y,b.z]}}
 function playReplay(dt){var R=V.replay,fr=R.fr;R.t+=dt*.62;while(R.i<fr.length-2&&fr[R.i+1].t<=R.t)R.i++;
  if(R.t>=R.end||R.i>=fr.length-1){V.replay=null;V.fx.replay=0;o.onReplay&&o.onReplay(false);V.camMode='tv';nextGap();return}
  var a=fr[R.i],c=fr[R.i+1]||a;var k=c.t>a.t?clamp((R.t-a.t)/(c.t-a.t),0,1):0;
  V.dots.forEach(function(d,j){var A=a.d[j],B=c.d[j];d.x=lerp(A[0],B[0],k);d.y=lerp(A[1],B[1],k);d.vx=A[2];d.vy=A[3];d.cele=A[4];d.kick=A[5];d.head=A[6];if(A[7]){var q7=A[7],r7=B[7]||q7,p7={};for(var pq in q7.p)p7[pq]=lerp(q7.p[pq]||0,(r7.p&&r7.p[pq])||0,k);d.dv={t:q7.t,T:q7.T,s:q7.s,mode:q7.mode,h:q7.h,p:p7}}else d.dv=null;d.hold=A[8];d.tackle=A[9];d.fall=A[10];d.slide=A[11];d.aer=A[12]});
  V.ball.x=lerp(a.b[0],c.b[0],k);V.ball.y=lerp(a.b[1],c.b[1],k);V.ball.z=lerp(a.b[2],c.b[2],k)}
 V.skipReplay=function(){if(V.replay)V.replay.t=V.replay.end};
 /* ---------- przejścia między akcjami ---------- */
 function cutTo(fn){V.cut={fn:fn,t:0,done:0}}
 function cutTick(dt){var c=V.cut;if(!c)return false;c.t+=dt;if(!c.done&&c.t>=.35){c.done=1;c.fn()}V.fx.fade=c.t<.35?c.t/.35:Math.max(0,1-(c.t-.35)/.35);if(c.t>=.7){V.cut=null;V.fx.fade=0}return !c.done}
 function lim(){return V.phase==='h1'?45:V.phase==='h2'?90:120}
 function lo(){return V.phase==='h1'?1:V.phase==='h2'?46:91}
 function nextHL(){var a=lo(),b=lim(),best=null;M.hl.forEach(function(h){if(h._done||h.min<a||h.min>b)return;if(!best||h.min<best.min)best=h});return best}
 function validHL(h){if(h.kind==='foul'||h.kind==='foulInj')return !!byId(h.sid);return true}
 function nextGap(){var h=nextHL();while(h&&!validHL(h)){h._done=1;h=nextHL()}
  V.gap={from:V.clock,to:h?Math.max(h.min,V.clock):lim(),t:0,dur:h?1.05:1.3,h:h};V.camMode='tv'}
 function gapTick(dt){var g=V.gap;g.t+=dt;var k=clamp(g.t/g.dur,0,1);
  V.fx.fade=.92*Math.min(1,g.t/.32)*(k>.68?1-(k-.68)/.32:1);V.clock=lerp(g.from,g.to,clamp((g.t-.2)/(g.dur-.4),0,1));V.fx.minute={min:Math.min(lim(),Math.floor(g.to)),end:!g.h};o.tick&&o.tick(V.clock);
  if(g.h&&g.t>=.36&&!g.started){g.started=1;g.h._done=1;startAction(g.h);V.hl.next=.02+(g.dur-.36)*.8}
  if(k>=1){V.gap=null;V.fx.minute=null;V.fx.fade=0;V.clock=g.to;if(!g.h){V.run=false;render(0);o.onPeriodEnd&&o.onPeriodEnd(V.phase);return 'stop'}}}
 /* ---------- pętla ---------- */
 var raf=0,last=0;
 function step(dt){
  V.ts+=((V.tsT||1)-V.ts)*(1-Math.exp(-dt*6));var pdt=dt*V.ts;timersTick(pdt);if(!V.replay){V.rt+=pdt;V.dots.forEach(function(d){if(d.kick>0)d.kick=Math.max(0,d.kick-pdt);if(d.head>0)d.head=Math.max(0,d.head-pdt);})}
  var ct=cutTick(dt);
  if(V.replay){if(!ct)playReplay(dt);return}
  if(ct)return;
  if(V.gap){var r=gapTick(dt);if(r)return r;if(!V.hl)return}
  if(!V.hl){nextGap();return}
  if(!V.gap)runHL(pdt);if(V.hl&&!V.hl.frozen){movePlayers(pdt);moveBall(pdt)}o.tick&&!V.gap&&o.tick(V.clock);
  V.focus=[V.ball.owner||V.carrier];if(V.hl){V.focus.push(V.hl.shooter);if(V.hl.fouler)V.focus.push(V.hl.fouler)}}
 function loop(ts){if(!V.run)return;var raw=(ts-last)/1000;last=ts;if(!(raw>0))raw=0;/* równy krok czasu: pojedyncze szarpnięcia nie przenoszą się na ruch */V.sd=V.sd==null||raw>.09?Math.min(raw,.034):V.sd+(Math.min(raw,.06)-V.sd)*.22;V.lag=clamp((V.lag||0)+raw-V.sd,-.03,.03);var dt=V.sd+V.lag*.15;V.lag*=.85;if(o.r3d&&o.r3d.intro&&o.r3d.intro()){render(dt);raf=requestAnimationFrame(loop);return}var spd=o.speed()*1.12;
  var n=spd>2?3:spd>1?2:1,sd=dt*spd/n;for(var i=0;i<n;i++){if(step(sd)==='stop')return}
  fxTick(dt*spd);render(dt);raf=requestAnimationFrame(loop)}
 function fxTick(dt){var f=V.fx;f.flash=Math.max(0,f.flash-dt*1.6);f.shake=Math.max(0,f.shake-dt*1.2);if(f.banner){f.banner.t+=dt;if(f.banner.t>2.6)f.banner=null}if(f.big){f.big.t+=dt;if(f.big.t>1.3)f.big=null}if(f.card){f.card.t+=dt;if(f.card.t>2.6)f.card=null}}
 /* ---------- widok 2D (zapasowy) ---------- */
 var c=cv.getContext('2d'),CH=cv.height;
 function draw2d(){var z=7.4,ox=(800-L*z)/2,oy=(CH-W*z)/2;function sx(x){return ox+x*z}function sy(y){return oy+y*z}
  c.fillStyle='#14532d';c.fillRect(0,0,800,CH);for(var i=0;i<12;i++){c.fillStyle=i%2?'#1f8a45':'#1b7c3d';c.fillRect(sx(i*L/12),sy(0),L/12*z+1,W*z)}
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;c.strokeRect(sx(0),sy(0),L*z,W*z);c.beginPath();c.moveTo(sx(L/2),sy(0));c.lineTo(sx(L/2),sy(W));c.stroke();c.beginPath();c.arc(sx(L/2),sy(W/2),9.15*z,0,7);c.stroke();
  c.strokeRect(sx(0),sy(W/2-20.16),16.5*z,40.32*z);c.strokeRect(sx(L-16.5),sy(W/2-20.16),16.5*z,40.32*z);
  V.dots.forEach(function(d){c.beginPath();c.arc(sx(d.x),sy(d.y),8,0,7);c.fillStyle=d.t==='P'?pk.c1:oc.c1;c.fill();c.lineWidth=3;c.strokeStyle=d.t==='P'?pk.c2:oc.c2;c.stroke();
   if(V.focus.indexOf(d)>=0&&d.name){c.font='700 14px Barlow,sans-serif';c.fillStyle='#fff';c.textAlign='center';c.fillText(d.name,sx(d.x),sy(d.y)-13);c.textAlign='left'}});
  c.beginPath();c.arc(sx(V.ball.x),sy(V.ball.y)-V.ball.z*3,5,0,7);c.fillStyle='#fff';c.fill();c.strokeStyle='#111';c.lineWidth=1.5;c.stroke();
  if(V.fx.fade){c.fillStyle='rgba(0,0,0,'+V.fx.fade+')';c.fillRect(0,0,800,CH)}
  if(V.fx.minute){c.fillStyle='#fff';c.font='400 64px Anton,Impact,sans-serif';c.textAlign='center';c.fillText(V.fx.minute.min+'\'',400,CH/2+20);c.textAlign='left'}}
 function render(dt){if(o.r3d)o.r3d.frame(V,dt);else draw2d()}
 V.start=function(phase){if(phase&&phase!==V.phase){V.phase=phase;V.hl=null;V.gap=null;V.clock=Math.max(V.clock,lo()-1)}V.run=true;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)};
 V.stop=function(){V.run=false;cancelAnimationFrame(raf)};
 V.draw=function(){render(0)};V.dbgStep=function(dt,n){for(var i=0;i<(n||1);i++){if(step(dt)==='stop')return 'stop';fxTick(dt)}render(dt)};
 V.setPos=function(v){V.posNow=v};V.buildDots=buildDots;
 /* ustawienie początkowe: środek boiska */
 placeShape();var ks=field('P').filter(function(d){return d.slot==='ST'})[0]||field('P')[9];ks.x=L/2-.6;ks.y=W/2;V.ball.owner=ks;V.carrier=ks;
 if(!o.r3d)draw2d();return V}
window.SSV={create:create};
})();
