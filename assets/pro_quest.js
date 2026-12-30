/* Qastrod: poziomy, misje i nagrody (Trener, Selekcjoner, Piłkarz) | qastrod.pl */
(function(){
'use strict';
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cl(v,a,b){return Math.max(a,Math.min(b,v))}
var TT={m:[[1,'Nowicjusz'],[3,'Taktyk'],[6,'Strateg'],[10,'Mistrz szatni'],[15,'Profesor futbolu'],[22,'Legenda ławki']],p:[[1,'Talent z podwórka'],[3,'Wielka nadzieja'],[6,'Wschodząca gwiazda'],[10,'Gwiazda'],[15,'Supergwiazda'],[22,'Legenda']]};
/* [id, trudność, tekst, ile, XP, postęp(wynik) → liczba albo 'r' = licznik od nowa] */
var MM=[
['play',0,'Rozegraj 2 mecze',2,30,function(){return 1}],
['gol3',0,'Strzel łącznie 3 gole',3,35,function(c){return c.gf}],
['pkt',0,'Zdobądź 4 punkty',4,35,function(c){return c.w?3:c.d?1:0}],
['live',0,'Obejrzyj mecz na żywo',1,30,function(c){return c.quick?0:1}],
['win1',1,'Wygraj mecz',1,40,function(c){return c.w?1:0}],
['cs1',1,'Nie strać gola w meczu',1,45,function(c){return c.ga===0?1:0}],
['talk',1,'Wygłoś 2 mowy w szatni',2,40,function(c){return c.talk?1:0}],
['subs',1,'Zrób 3 zmiany w jednym meczu',1,35,function(c){return c.subs>=3?1:0}],
['mvp',1,'Miej piłkarza z oceną 8,0',1,45,function(c){return c.mvp>=8?1:0}],
['gol2',1,'Strzel 2 gole w jednym meczu',1,40,function(c){return c.gf>=2?1:0}],
['away',1,'Zdobądź punkt na wyjeździe',1,45,function(c){return c.away&&!c.l?1:0}],
['win2',2,'Wygraj 2 mecze z rzędu',2,80,function(c){return c.w?1:'r'}],
['unb',2,'3 mecze z rzędu bez porażki',3,75,function(c){return c.l?'r':1}],
['big',2,'Wygraj różnicą 2 goli',1,65,function(c){return c.gf-c.ga>=2?1:0}],
['cs2',2,'2 czyste konta',2,75,function(c){return c.ga===0?1:0}],
['str',2,'Nie przegraj z silniejszym rywalem',1,65,function(c){return c.strong&&!c.l?1:0}],
['gol8',2,'Strzel łącznie 8 goli',8,85,function(c){return c.gf}]];
var MP=[
['play',0,'Rozegraj 2 mecze',2,30,function(){return 1}],
['train',0,'Zalicz trening',1,30,function(c){return c.tr?1:0}],
['udz',0,'Miej 2 gole lub asysty',2,35,function(c){return (c.g||0)+(c.a||0)}],
['gol1',1,'Strzel gola',1,40,function(c){return c.g>0?1:0}],
['ast1',1,'Zalicz asystę',1,40,function(c){return c.a>0?1:0}],
['drb',1,'Miń 2 rywali',2,40,function(c){return c.drb||0}],
['oc7',1,'Zagraj na ocenę 7,0',1,40,function(c){return c.r>=7?1:0}],
['med',1,'Zdobądź srebro lub złoto na treningu',1,45,function(c){return c.med>=2?1:0}],
['win1',1,'Wygraj mecz',1,35,function(c){return c.w?1:0}],
['gol2',2,'Strzel 2 gole w jednym meczu',1,70,function(c){return c.g>=2?1:0}],
['oc8',2,'Zostań zawodnikiem meczu',1,65,function(c){return c.r>=8?1:0}],
['win2',2,'Wygraj 2 mecze z rzędu',2,75,function(c){return c.r==null?0:c.w?1:'r'}],
['gol5',2,'Strzel łącznie 5 goli',5,85,function(c){return c.g||0}],
['udz4',2,'Miej 4 gole lub asysty',4,80,function(c){return (c.g||0)+(c.a||0)}]];
var pool=function(k){return k==='p'?MP:MM};
function def(k,id){return pool(k).filter(function(m){return m[0]===id})[0]}
function need(l){return 70+l*30}
function title(k,l){var t='';TT[k].forEach(function(x){if(l>=x[0])t=x[1]});return t}
function next(k,l){return TT[k].filter(function(x){return x[0]>l})[0]}
function draw(q,k,d,not){var o=pool(k).filter(function(m){return m[1]===d&&not.indexOf(m[0])<0&&m[0]!==q.old});return o[Math.floor(Math.random()*o.length)][0]}
function get(s,k){var q=s.pq;if(!q||!q.ms)q=s.pq={xp:0,lv:1,ms:[],pend:0,done:0};for(var i=0;i<3;i++){if(!q.ms[i]||!def(k,q.ms[i].id))q.ms[i]={id:draw(q,k,i,q.ms.filter(Boolean).map(function(m){return m.id})),n:0}}return q}
/* rozliczenie: zawsze coś wpada, także po porażce */
function after(s,k,c,parts){var q=get(s,k),R={lv0:q.lv,x0:q.xp,parts:parts,ms:[],up:0},sum=0;parts.forEach(function(p){sum+=p[1]});
 q.ms.forEach(function(m,i){var d=def(k,m.id),v=d[5](c),a=m.n;if(v==='r')m.n=0;else m.n=Math.min(d[3],m.n+v);var ok=m.n>=d[3];R.ms.push({t:d[2],a:a,n:m.n,of:d[3],xp:d[4],ok:ok});if(ok){sum+=d[4];q.done++;q.old=m.id;q.ms[i]=null}});
 get(s,k);R.sum=sum;q.xp+=sum;while(q.xp>=need(q.lv)){q.xp-=need(q.lv);q.lv++;q.pend++;R.up++}R.lv=q.lv;R.x=q.xp;R.need=need(q.lv);return R}
function bar(a,b){return '<i class="pq-b"><u style="--a:'+cl(a,0,1)+';--b:'+cl(b,0,1)+'"></u></i>'}
function badge(l){return '<span class="pq-l"><b>'+l+'</b><small>poziom</small></span>'}
function head(k,l,x,x0){var n=need(l),nx=next(k,l);return '<div class="pq-h">'+badge(l)+'<div><p><b>'+title(k,l)+'</b><em>'+x+' / '+n+' XP</em></p>'+bar((x0==null?x:x0)/n,x/n)+(nx?'<small>Od poziomu '+nx[0]+': '+nx[1]+'</small>':'')+'</div></div>'}
function row(t,a,n,of,xp,ok){return '<li class="'+(ok?'ok':'')+'"><span class="pq-c">'+(ok?'✓':n+'/'+of)+'</span><div><b>'+t+'</b>'+bar(a/of,n/of)+'</div><em>+'+xp+' XP</em></li>'}
function panel(s,k){var q=get(s,k);return '<section class="pq">'+head(k,q.lv,q.xp)+'<p class="pq-t">Twoje misje</p><ul>'+q.ms.map(function(m){var d=def(k,m.id);return row(d[2],m.n,m.n,d[3],d[4])}).join('')+'</ul></section>'}
function report(R,k,tip){return '<section class="pq pq-r"><div class="pq-sum"><b>+'+R.sum+' XP</b><span>'+R.parts.map(function(p){return p[0]+' +'+p[1]}).join(' · ')+'</span></div>'+head(k,R.lv,R.x,R.up?0:R.x0)+'<ul>'+R.ms.map(function(m){return row(m.t,m.a,m.n,m.of,m.xp,m.ok)}).join('')+'</ul>'+(tip?'<p class="pq-tip">💡 '+tip+'</p>':'')+'</section>'}
function hint(s,k){var q=get(s,k);return 'Do poziomu '+(q.lv+1)+' brakuje '+(need(q.lv)-q.xp)+' XP'}
/* awans: jedna nagroda z trzech */
function level(s,k,RW){var q=get(s,k);if(!q.pend)return '';var av=RW.filter(function(r){return !r.ok||r.ok()});if(!q.ch||q.ch.some(function(i){return !av.some(function(r){return r.id===i})})){var o=av.slice().sort(function(){return Math.random()-.5});q.ch=o.slice(0,3).map(function(r){return r.id})}var lv=q.lv-q.pend+1;
 return '<div class="pq-ov" data-a="noop"><div class="pq-up"><div class="pq-big">'+badge(lv)+'</div><h3>Awans na poziom '+lv+'!</h3><p>'+title(k,lv)+' · wybierz jedną nagrodę</p><div class="pq-g">'+q.ch.map(function(i){var r=av.filter(function(x){return x.id===i})[0];return '<button data-a="pqr" data-v="'+i+'"><i>'+r.i+'</i><b>'+r.t+'</b><small>'+esc(typeof r.d==='function'?r.d():r.d)+'</small></button>'}).join('')+'</div></div></div>'}
function take(s,k,RW,id){var q=get(s,k),r=RW.filter(function(x){return x.id===id})[0];if(!q.pend||!r||(q.ch||[]).indexOf(id)<0)return '';var d=typeof r.d==='function'?r.d():r.d;r.f();q.pend--;q.ch=null;return r.t+': '+d}
/* mecz trenera i selekcjonera */
function xpM(M,quick){var p=[[M.res==='W'?'Wygrana':M.res==='D'?'Remis':'Za walkę',M.res==='W'?50:M.res==='D'?30:18]];if(M.gP)p.push(['Gole',Math.min(5,M.gP)*6]);if(!M.gO)p.push(['Czyste konto',12]);if(!quick)p.push(['Mecz na żywo',15]);return p}
function tipM(M,gap,tac){if(M.res==='W')return '';if(M.res==='D')return gap>=3?'Punkt z silniejszym rywalem to dobry wynik.':'Było blisko. Przy remisie w 70. minucie wrzuć styl Atak.';
 if(gap>=5)return 'Rywal był wyraźnie mocniejszy. Na takich graj z Kontry albo Autobusem.';if(!M.subs)return 'Nie zrobiłeś żadnej zmiany. Świeży zawodnik po przerwie potrafi odwrócić mecz.';if(M.gO>=3)return 'Za dużo straconych goli. Sprawdź obronę i bramkarza albo wybierz spokojniejszy styl.';return 'Odegracie się! Zajrzyj w skład: zielona strzałka oznacza zawodnika w formie.'}
/* mowa w szatni */
var TK=[['fire','🔥','Zmotywuj','Najlepsza, gdy gonicie wynik'],['calm','🧱','Uspokój','Najlepsza, gdy prowadzicie'],['rage','⚡','Ostra reprymenda','Ryzyko: podziała albo zaszkodzi']];
function talkHTML(M){if(M.tkid)return '<div class="pq-tk done"><p><b>Mowa w szatni</b><span>'+esc(M.tkt)+'</span></p></div>';return '<div class="pq-tk"><p><b>Mowa w szatni</b><span>Co powiesz drużynie?</span></p><div>'+TK.map(function(t){return '<button data-a="talk" data-v="'+t[0]+'"><i>'+t[1]+'</i><b>'+t[2]+'</b><small>'+t[3]+'</small></button>'}).join('')+'</div></div>'}
function talk(M,id){if(M.tkid)return;var d=M.gP-M.gO,a=0,b=0,t='';M.tkid=id;
 if(id==='fire'){if(d>=2){a=.3;b=-.8;t='Drużyna już i tak jest rozpędzona. Uwaga z tyłu!'}else{a=2.2;b=-.3;t='Szatnia ryknęła: idziemy po gola! Atak w górę.'}}
 else if(id==='calm'){if(d>0){a=.2;b=2.4;t='Pełen spokój. Obrona gra pewniej.'}else{a=.6;b=.8;t='Głowy ochłonęły. Lekko lepsza gra w całym zespole.'}}
 else{if(Math.random()<(d<0?.68:d===0?.5:.25)){a=2.8;b=1.2;t='Zabolało, ale podziałało! Wychodzą wściekli.'}else{a=-1;b=-1;t='Część szatni się obraziła. Będzie trudniej.'}}
 M.tk=[a,b];M.tkt=t}
window.PROQ={get:get,after:after,panel:panel,report:report,hint:hint,level:level,take:take,xpM:xpM,tipM:tipM,talkHTML:talkHTML,talk:talk,need:need};
})();
