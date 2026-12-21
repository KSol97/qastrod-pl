/* Liga Mikołaja: świąteczne herby drużyn w SVG (autorskie, proste kształty) | qastrod.pl */
(function(){
'use strict';
function flake(cx,cy,r,c,w){var g='<g stroke="'+c+'" stroke-width="'+(w||1.6)+'" stroke-linecap="round" fill="none">';
 for(var i=0;i<3;i++){var a=i*Math.PI/3,dx=Math.cos(a)*r,dy=Math.sin(a)*r;g+='<path d="M'+(cx-dx).toFixed(1)+' '+(cy-dy).toFixed(1)+'L'+(cx+dx).toFixed(1)+' '+(cy+dy).toFixed(1)+'"/>'}
 return g+'</g>'}
var EM={
 antlers:function(c,a){return '<g fill="none" stroke="'+a+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M40 52C34 44 30 36 31 24M33 38L24 32M32 30L26 20M60 52C66 44 70 36 69 24M67 38L76 32M68 30L74 20"/></g>'+
  '<ellipse cx="50" cy="66" rx="15" ry="18" fill="'+c+'" stroke="'+a+'" stroke-width="2.5"/><ellipse cx="36" cy="54" rx="6" ry="3.5" fill="'+c+'" stroke="'+a+'" stroke-width="2" transform="rotate(-25 36 54)"/><ellipse cx="64" cy="54" rx="6" ry="3.5" fill="'+c+'" stroke="'+a+'" stroke-width="2" transform="rotate(25 64 54)"/>'+
  '<circle cx="44" cy="62" r="2.4" fill="#1a1a1a"/><circle cx="56" cy="62" r="2.4" fill="#1a1a1a"/><circle cx="50" cy="78" r="6" fill="#e0262f"/><circle cx="48" cy="76" r="1.8" fill="#ffffffaa"/>'},
 elfhat:function(c,a){return '<path d="M28 74C34 52 48 34 74 26C66 40 62 56 66 74Z" fill="'+c+'" stroke="'+a+'" stroke-width="2"/><rect x="24" y="70" width="48" height="12" rx="6" fill="#ffffff"/><circle cx="76" cy="25" r="6" fill="#ffd54a" stroke="#b8860b" stroke-width="1.5"/>'+
  '<path d="M40 60L46 54L52 60L58 54" stroke="#ffd54a" stroke-width="3" fill="none"/>'},
 penguin:function(c,a){return '<ellipse cx="50" cy="60" rx="20" ry="27" fill="#1b1f2a" stroke="#ffffff" stroke-width="2"/><ellipse cx="50" cy="66" rx="13" ry="19" fill="#ffffff"/><circle cx="44" cy="46" r="3" fill="#ffffff"/><circle cx="56" cy="46" r="3" fill="#ffffff"/><circle cx="44" cy="46" r="1.5" fill="#111"/><circle cx="56" cy="46" r="1.5" fill="#111"/>'+
  '<path d="M45 53L55 53L50 60Z" fill="#f28c28"/><path d="M40 86L46 82L44 88ZM60 86L54 82L56 88Z" fill="#f28c28"/><path d="M34 40Q50 26 66 40L64 34Q50 22 36 34Z" fill="#d62839"/><circle cx="50" cy="26" r="4.5" fill="#ffffff"/>'},
 snowman:function(c,a){return '<circle cx="50" cy="74" r="17" fill="#ffffff" stroke="#9fb7d9" stroke-width="2"/><circle cx="50" cy="48" r="12" fill="#ffffff" stroke="#9fb7d9" stroke-width="2"/><rect x="38" y="28" width="24" height="5" rx="1" fill="#1d2a44"/><rect x="42" y="14" width="16" height="16" rx="1" fill="#1d2a44"/><rect x="42" y="25" width="16" height="3" fill="#d62839"/>'+
  '<circle cx="46" cy="46" r="1.8" fill="#111"/><circle cx="54" cy="46" r="1.8" fill="#111"/><path d="M50 50L62 53L50 53Z" fill="#f07c1c"/><path d="M38 59Q50 65 62 59L62 63Q50 69 38 63Z" fill="#d62839"/><circle cx="50" cy="70" r="2" fill="#1d2a44"/><circle cx="50" cy="78" r="2" fill="#1d2a44"/>'},
 ginger:function(c,a){return '<g fill="#b86a35" stroke="#fff6e6" stroke-width="2.5" stroke-linejoin="round"><circle cx="50" cy="36" r="12"/><path d="M38 50H62L76 58L72 66L62 62L64 90H54L50 76L46 90H36L38 62L28 66L24 58Z"/></g>'+
  '<circle cx="46" cy="34" r="1.8" fill="#fff6e6"/><circle cx="54" cy="34" r="1.8" fill="#fff6e6"/><path d="M45 40Q50 44 55 40" stroke="#fff6e6" stroke-width="2" fill="none"/><circle cx="50" cy="58" r="2.5" fill="#e23d4b"/><circle cx="50" cy="67" r="2.5" fill="#1f8a4c"/><path d="M27 61L31 59M73 61L69 59M38 84L44 84M56 84L62 84" stroke="#fff6e6" stroke-width="2"/>'},
 bear:function(c,a){return '<circle cx="33" cy="38" r="8" fill="#ffffff" stroke="#cfeaf7" stroke-width="2"/><circle cx="67" cy="38" r="8" fill="#ffffff" stroke="#cfeaf7" stroke-width="2"/><circle cx="33" cy="38" r="3.5" fill="#a9c9dd"/><circle cx="67" cy="38" r="3.5" fill="#a9c9dd"/>'+
  '<ellipse cx="50" cy="58" rx="23" ry="21" fill="#ffffff" stroke="#cfeaf7" stroke-width="2"/><ellipse cx="50" cy="67" rx="11" ry="8" fill="#eaf4fb"/><ellipse cx="50" cy="63" rx="5" ry="3.5" fill="#12325a"/><circle cx="41" cy="53" r="2.4" fill="#12325a"/><circle cx="59" cy="53" r="2.4" fill="#12325a"/><path d="M46 70Q50 73 54 70" stroke="#12325a" stroke-width="1.8" fill="none"/>'},
 owl:function(c,a){return '<path d="M30 34L38 44L62 44L70 34L68 76Q50 92 32 76Z" fill="#f2f4fa" stroke="#c8cfe0" stroke-width="2"/><circle cx="41" cy="54" r="9" fill="#ffffff" stroke="#ffd54a" stroke-width="3"/><circle cx="59" cy="54" r="9" fill="#ffffff" stroke="#ffd54a" stroke-width="3"/><circle cx="41" cy="54" r="4" fill="#1a1a2a"/><circle cx="59" cy="54" r="4" fill="#1a1a2a"/>'+
  '<path d="M46 62L54 62L50 69Z" fill="#f2a62b"/><path d="M40 74l3 3l3-3M47 78l3 3l3-3M54 74l3 3l3-3" stroke="#9aa5c0" stroke-width="1.6" fill="none"/>'},
 grump:function(c,a){return '<circle cx="50" cy="58" r="22" fill="#7fb53a" stroke="#2d5a1e" stroke-width="2"/><path d="M36 48L46 52M64 48L54 52" stroke="#1a2a10" stroke-width="3" stroke-linecap="round"/><circle cx="43" cy="56" r="2.6" fill="#f5e663"/><circle cx="57" cy="56" r="2.6" fill="#f5e663"/>'+
  '<path d="M40 70Q50 64 60 70" stroke="#1a2a10" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30 42Q44 18 72 30L66 40Q50 34 30 42Z" fill="#c8102e"/><rect x="28" y="38" width="44" height="7" rx="3.5" fill="#ffffff" transform="rotate(-6 50 41)"/><circle cx="74" cy="28" r="5" fill="#ffffff"/>'}
};
var cache={};
function svg(code,t){if(cache[code])return cache[code];
 var cr=t.cr,cols=cr.cols,c0=cols[0],c1=cols[1]||'#ffffff',c2=cols[2]||'#ffd54a',id='lm'+code;
 var ring='';for(var i=0;i<12;i++){var ang=i/12*Math.PI*2-Math.PI/2;ring+=flake(50+Math.cos(ang)*39,55+Math.sin(ang)*39,3.2,c1,1.3)}
 var em=(EM[cr.m]||EM.antlers)(c1,c2);
 var s='<svg viewBox="-2 -2 104 112" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="g'+id+'" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#000000" stop-opacity=".18"/></radialGradient><clipPath id="'+id+'"><circle cx="50" cy="55" r="46"/></clipPath></defs>'+
  '<circle cx="50" cy="55" r="48" fill="'+c2+'"/><g clip-path="url(#'+id+')"><circle cx="50" cy="55" r="46" fill="'+c0+'"/>'+ring+'<circle cx="50" cy="55" r="33" fill="'+c0+'" stroke="'+c1+'" stroke-width="1.5" stroke-opacity=".6"/>'+em+'<circle cx="50" cy="55" r="46" fill="url(#g'+id+')"/></g>'+
  '<circle cx="50" cy="55" r="46.5" fill="none" stroke="'+c2+'" stroke-width="3"/><circle cx="50" cy="55" r="49.5" fill="none" stroke="#0b1430" stroke-width="1.5"/></svg>';
 cache[code]=s;return s}
window.KMCREST=svg;
})();
