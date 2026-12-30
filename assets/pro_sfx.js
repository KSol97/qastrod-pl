/* Qastrod: dźwięki gier (syntezowane, bez plików) | qastrod.pl */
(function(){
'use strict';
var A=null,M=null,NB=null,CR=null,on=true;try{on=localStorage.getItem('qastrod_sfx')!=='0'}catch(e){}
function init(){if(A||!on)return A;try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;A=new C();M=A.createDynamicsCompressor();M.threshold.value=-16;var g=A.createGain();g.gain.value=.55;M.connect(g);g.connect(A.destination);NB=A.createBuffer(1,A.sampleRate*2,A.sampleRate);var d=NB.getChannelData(0),b=0;for(var i=0;i<d.length;i++){var w=Math.random()*2-1;b=.97*b+.03*w;d[i]=w*.35+b*4}}catch(e){A=null}return A}
function ok(){if(!on)return false;init();if(!A)return false;if(A.state==='suspended')A.resume();return true}
function env(v,a,d,t){var g=A.createGain(),n=t||A.currentTime;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+a);g.gain.exponentialRampToValueAtTime(.0001,n+a+d);g.connect(M);return g}
function osc(ty,f0,f1,v,a,d,del){var n=A.currentTime+(del||0),o=A.createOscillator();o.type=ty;o.frequency.setValueAtTime(f0,n);if(f1)o.frequency.exponentialRampToValueAtTime(f1,n+a+d);o.connect(env(v,a,d,n));o.start(n);o.stop(n+a+d+.05)}
function noise(ft,f0,f1,q,v,a,d,del){var n=A.currentTime+(del||0),s=A.createBufferSource(),f=A.createBiquadFilter();s.buffer=NB;s.loop=true;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f0,n);if(f1)f.frequency.exponentialRampToValueAtTime(f1,n+a+d);s.connect(f);f.connect(env(v,a,d,n));s.start(n,Math.random());s.stop(n+a+d+.1)}
var last={};function gap(k,ms){var n=performance.now();if(last[k]&&n-last[k]<ms)return false;last[k]=n;return true}
var S={
 kick:function(p){if(!gap('k',70)||!ok())return;p=p==null?.5:p;osc('sine',150+p*50,46,.35+.45*p,.002,.10+.05*p);noise('lowpass',1500+1500*p,300,.7,.18+.3*p,.001,.05)},
 whistle:function(n){if(!ok())return;n=n||1;for(var i=0;i<n;i++){var t=A.currentTime+i*.34,d=i===n-1?.55:.2;[2280,2350].forEach(function(f){var o=A.createOscillator(),l=A.createOscillator(),lg=A.createGain(),g=env(.055,.01,d,t);o.type='square';o.frequency.value=f;l.frequency.value=38;lg.gain.value=70;l.connect(lg);lg.connect(o.frequency);o.connect(g);o.start(t);l.start(t);o.stop(t+d+.1);l.stop(t+d+.1)})}},
 goal:function(){if(!gap('g',900)||!ok())return;noise('bandpass',620,900,.6,.75,.18,3.4);noise('bandpass',1300,1000,.9,.34,.25,2.8);noise('bandpass',2600,1900,1.2,.12,.3,2.2);[196,247,294,392].forEach(function(f,i){osc('sawtooth',f,f*1.02,.022,.15,1.6,i*.03)})},
 bad:function(){if(!gap('g',900)||!ok())return;noise('bandpass',520,260,.8,.42,.12,1.6)},
 ooh:function(){if(!gap('o',600)||!ok())return;noise('bandpass',480,760,1.1,.42,.12,.35);noise('bandpass',760,380,1.1,.34,.1,.9,.3)},
 post:function(){if(!ok())return;osc('triangle',880,820,.3,.001,.5);osc('sine',1760,1650,.12,.001,.35)},
 click:function(){if(!gap('c',45)||!ok())return;osc('triangle',720,480,.10,.001,.045)},
 coin:function(){if(!gap('n',90)||!ok())return;osc('sine',988,0,.13,.002,.09);osc('sine',1319,0,.13,.002,.22,.07)},
 good:function(n){if(!ok())return;var b=[523,587,659,784,880,1047][Math.min(5,n||0)];osc('triangle',b,b*1.01,.17,.004,.16);osc('sine',b*1.5,0,.07,.004,.2,.03)},
 up:function(){if(!ok())return;[523,659,784,1047].forEach(function(f,i){osc('triangle',f,0,.18,.005,.26,i*.09);osc('sine',f*2,0,.05,.005,.3,i*.09)})},
 dash:function(){if(!ok())return;noise('bandpass',500,2400,1.2,.22,.02,.17)},
 warn:function(){if(!gap('w',220)||!ok())return;osc('square',620,560,.05,.002,.09)},
 crowd:function(v){if(!on||!A){if(v)S.want=v;if(!on)return}if(!ok())return;S.want=v;if(!CR){CR=A.createGain();CR.gain.value=0;var s=A.createBufferSource(),f=A.createBiquadFilter(),l=A.createOscillator(),lg=A.createGain();s.buffer=NB;s.loop=true;f.type='bandpass';f.frequency.value=560;f.Q.value=.6;l.frequency.value=.13;lg.gain.value=110;l.connect(lg);lg.connect(f.frequency);s.connect(f);f.connect(CR);CR.connect(M);s.start();l.start()}CR.gain.setTargetAtTime((v||0)*.10,A.currentTime,.7)},
 isOn:function(){return on},
 btn:function(){return '<button class="sfx-b" data-sfx="1" aria-label="Dźwięk" title="Dźwięk">'+ico()+'</button>'},
 toggle:function(){on=!on;try{localStorage.setItem('qastrod_sfx',on?'1':'0')}catch(e){}if(!on){if(CR&&A)CR.gain.setTargetAtTime(0,A.currentTime,.05)}else{ok();S.crowd(S.want||0);S.click()}document.querySelectorAll('[data-sfx]').forEach(function(b){b.innerHTML=ico()})}};
function ico(){return '<svg class="pi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor"/>'+(on?'<path d="M15.500 9a4.200 4.200 0 010 6M18 6.500a8 8 0 010 11"/>':'<path d="M16 9.500l5 5M21 9.500l-5 5"/>')+'</svg>'}
document.addEventListener('pointerdown',function(){if(on&&!A){init();if(A&&S.want)S.crowd(S.want)}else if(A&&A.state==='suspended'&&on)A.resume()},true);
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-sfx]');if(t){e.preventDefault();e.stopPropagation();S.toggle();return}if(e.target.closest&&e.target.closest('#ss button,#kp button'))S.click()},true);
document.addEventListener('visibilitychange',function(){if(!A)return;if(document.hidden)A.suspend();else if(on)A.resume()});
window.SFX=S;
})();
