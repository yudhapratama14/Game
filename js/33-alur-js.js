/* ===== alur-js ===== */
try{
(function(){try{if(typeof LESSONS==="undefined"||typeof stat!=="function")return;
var PD=function(){try{return typeof window.__pdKode==="function"&&!!window.__pdKode()}catch(e){return false}};var ST=function(l){if(!PD())return[0,0];try{var r=stat(l);return[r[0],r[1]]}catch(e){return[0,0]}};
var tun=function(s){return s[1]>0&&s[0]/s[1]>=0.8};
var vis=function(){return LESSONS.filter(function(l){return!l.hid})};
var lastId=function(){try{return localStorage.getItem("last-lesson")}catch(e){return null}};
var nextOf=function(){var a=vis();if(!PD())return a[0];var li=lastId(),l=li&&a.filter(function(x){return x.id===li})[0];if(l&&!tun(ST(l)))return l;return a.filter(function(x){return!tun(ST(x))})[0]||a[0]};
function renderMap(){var d=document.getElementById("petaMap");if(!d)return;var all=vis(),done=all.filter(function(l){return tun(ST(l))}).length,n=nextOf(),sn=ST(n);
var C={twk:"var(--twk,#35A7A9)",tiu:"var(--tiu,#F8B461)",tkp:"var(--tkp,#8B6FD6)"};
var h='<h2>Peta belajar Kepmen PANRB 674/2026</h2><p class="pm-sub">110 soal, 100 menit. Ambang 65, 80, 166 (kumulatif 311).</p>';
h+='<button type="button" class="pm-go" data-id="'+n.id+'"><span><small>'+(sn[0]?"Lanjutkan belajar · "+sn[0]+"/"+sn[1]+" soal paham":"Mulai dari sini")+'</small>'+n.t+'</span><span aria-hidden="true">&rsaquo;</span></button>';
if(PD())h+='<p class="pm-ov">'+done+' dari '+all.length+' bab tuntas (80% soal latihan ditandai paham).</p>';
GROUPS.forEach(function(g){var ls=all.filter(function(l){return l.g===g.k});if(!ls.length)return;h+='<div class="pm-g" style="--c:'+C[g.k]+'"><div class="pm-gh"><div><i></i>'+g.n+' · '+g.s+'</div><span>'+g.i+'</span></div><div class="pm-c">'+ls.map(function(l){var s=ST(l),p=s[1]?Math.round(s[0]/s[1]*100):0;return'<button type="button" data-id="'+l.id+'" class="'+(tun(s)?"done":"")+'" style="--p:'+p+'%">'+l.t+(s[1]?"<em>"+s[0]+"/"+s[1]+"</em>":"")+"</button>"}).join("")+"</div></div>"});
d.innerHTML=h}
function strip(){var L=document.getElementById("lesson");if(!L||L.hidden||typeof cur==="undefined"||!cur.l)return;var old=document.getElementById("flowStrip");if(old&&old.dataset.k===cur.l.id+"|"+cur.t+(PD()?"p":"f"))return;if(old)old.remove();
var l=cur.l,s=ST(l),lat=cur.t!=="materi",all=vis(),ix=all.indexOf(l),nx=all.filter(function(x,i){return i>ix&&x.g===l.g})[0]||all[ix+1];
var msg=!PD()?(lat?"Kerjakan soalnya, lalu baca pembahasan sampai paham.":"Baca konsep dulu sampai paham, lalu uji diri lewat contoh soal."):!s[1]?"Baca konsep dulu sampai paham, lalu uji diri lewat contoh soal.":tun(s)?"Bab ini tuntas ("+s[0]+"/"+s[1]+" soal paham). Lanjut ke bab berikutnya supaya ritme belajar terjaga.":s[0]?"Tinggal "+(s[1]-s[0])+" soal yang belum ditandai paham. Ulangi bagian itu sebelum pindah bab.":"Sudah baca? Kerjakan latihan soal, lalu tandai yang sudah paham.";
var el=document.createElement("section");el.id="flowStrip";el.dataset.k=l.id+"|"+cur.t+(PD()?"p":"f");el.setAttribute("aria-label","Alur belajar bab ini");
el.innerHTML='<ol><li class="'+(lat?"ok":"on")+'">Baca konsep</li><li class="'+(lat?"on":"")+'">Latihan soal</li><li class="'+(tun(s)?"ok":"")+'">Ulangi yang belum paham</li><li>Lanjut bab</li></ol><p>'+msg+'</p><div class="flw-act">'+(lat?"":'<button type="button" class="fl-pri" data-a="lat">Kerjakan latihan</button>')+(nx&&(PD()?tun(s):lat)?'<button type="button" class="fl-pri" data-a="nx" data-id="'+nx.id+'">Bab berikutnya: '+nx.t+'</button>':"")+"</div>";
var h=L.querySelector("h1,h2");if(h&&h.parentNode)h.parentNode.insertBefore(el,h.nextSibling);else L.prepend(el);
el.addEventListener("click",function(e){var b=e.target.closest("button[data-a]");if(!b)return;if(b.dataset.a==="nx"){window.openLesson(b.dataset.id);return}var t=[].slice.call(L.querySelectorAll("button,[role=tab]")).filter(function(x){return/^Latihan soal/.test(x.textContent.trim())})[0];if(t)t.click()})}
var L=document.getElementById("lesson"),P=document.getElementById("peta");
if(L)new MutationObserver(function(){strip()}).observe(L,{childList:true});
document.addEventListener("click",function(){setTimeout(function(){var o=document.getElementById("flowStrip");if(o)o.remove();strip()},250)},true);
if(P)new MutationObserver(function(){if(!P.hidden)renderMap()}).observe(P,{attributes:true,attributeFilter:["hidden"]});
renderMap();strip()}catch(e){console.error(e)}})();
}catch(e){setTimeout(function(){throw e})}
