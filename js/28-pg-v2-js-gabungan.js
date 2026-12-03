/* ===== pg-v2-js ===== */
try{
(function(){"use strict";
var P=document.getElementById("bpPanel");if(!P)return;
var IC={peta:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',rencana:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/>',analisis:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'};
var DN=["Sen","Sel","Rab","Kam","Jum","Sab","Min"];
function num(s){var m=String(s||"").match(/-?\d+/);return m?+m[0]:null}
function ls(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function ymd(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function prof(){try{return window.SKD_PROF[window.skdProfGet()]||null}catch(e){return null}}
function hero(){
  var h=P.querySelector(".bp-hero");if(!h||h.classList.contains("v2"))return;
  var sc=num((h.querySelector(".pg-big b")||{}).textContent),tg=num((h.querySelector(".pg-big small")||{}).textContent)||0;
  var pct=sc==null||!tg?0:Math.max(0,Math.min(100,Math.round(sc/tg*100)));
  var C=2*Math.PI*46,r=document.createElement("div");r.className="pg2-ring";
  r.style.cssText="--c:"+C.toFixed(1)+";--o:"+(C*(1-pct/100)).toFixed(1);
  r.setAttribute("role","img");r.setAttribute("aria-label","Skor "+pct+" persen dari target total");
  r.innerHTML='<svg viewBox="0 0 112 112" aria-hidden="true"><circle class="t" cx="56" cy="56" r="46"/><circle class="v" cx="56" cy="56" r="46"/></svg><b>'+(sc==null?"-":pct+"%")+'<small>target</small></b>';
  h.classList.add("v2");h.insertBefore(r,h.firstChild);
  requestAnimationFrame(function(){requestAnimationFrame(function(){r.classList.add("go")})});
  var pf=prof(),t=pf&&pf.t||{};
  h.querySelectorAll(".pg-mini").forEach(function(m){
    var g=(m.className.match(/pg-m-(twk|tiu|tkp)/)||[])[1],mb=m.querySelector(".pg-mb"),a=g&&t[g]||0,v=num((m.querySelector("b")||{}).firstChild&&m.querySelector("b").firstChild.textContent),tt=num((m.querySelector("small")||{}).textContent)||0;
    if(!g||!mb||!a)return;
    var tk=document.createElement("s");tk.className="pg2-tick";tk.style.left=Math.min(100,a/Math.max(tt,a)*100)+"%";tk.title="Ambang "+a;mb.appendChild(tk);
    var s=document.createElement("em");s.style.fontStyle="normal";
    if(v==null){s.className="pg2-st";s.textContent="Ambang "+a}
    else if(v>=a){s.className="pg2-st ok";s.textContent="Lolos ambang "+a}
    else{s.className="pg2-st no";s.textContent="Kurang "+(a-v)+" dari ambang "+a}
    m.appendChild(s)})}
function week(){
  var st=P.querySelector(".pp-stats");if(!st||P.querySelector(".pg2-week"))return;
  var act=ls("skd-actlog")||{},sk=ls("skd-streak")||{},hr=(ls("skd-onb")||{}).hr||0,now=new Date(),dow=(now.getDay()+6)%7,mon=new Date(now);mon.setDate(now.getDate()-dow);
  var h="",n=0,td=ymd(now);
  for(var i=0;i<7;i++){var d=new Date(mon);d.setDate(mon.getDate()+i);var k=ymd(d),q=+act[k]||0;if(q>0)n++;
    h+='<div class="pg2-d'+(q>0?(hr&&q>=hr?" hit":" on"):"")+(k===td?" now":"")+'"><i title="'+q+' soal">'+(q>0?q:"")+'</i>'+DN[i]+'</div>'}
  var w=document.createElement("div");w.className="pg2-week";w.setAttribute("aria-label","Aktivitas belajar minggu ini");
  w.innerHTML='<div class="pg2-wh"><span>Minggu ini</span><small>'+n+' dari 7 hari aktif'+(sk.best?" · streak terbaik "+sk.best+" hari":"")+'</small></div>'+h;
  st.parentNode.insertBefore(w,st.nextSibling)}
function tabs(){P.querySelectorAll(".pg-tab").forEach(function(b){if(b.querySelector("svg"))return;var i=IC[b.dataset.pgtab];if(i)b.insertAdjacentHTML("afterbegin",'<svg viewBox="0 0 24 24" aria-hidden="true">'+i+'</svg>')})}
function peta(){var G=["twk","tiu","tkp"];P.querySelectorAll(".pm-g").forEach(function(g,i){if(G[i])g.dataset.g=G[i]});
  P.querySelectorAll(".pm-t").forEach(function(t){var b=t.querySelector("b"),v=num(b&&b.textContent);if(v!=null&&/%/.test(b.textContent))t.style.setProperty("--p",v)})}
var busy=false;
function run(){if(busy)return;busy=true;try{hero();week();tabs();peta()}catch(e){}busy=false}
new MutationObserver(run).observe(P,{childList:true,subtree:true});run();
})();
}catch(e){setTimeout(function(){throw e})}

/* ===== qt-js ===== */
try{
(function(){
function acc(S){try{var n=Date.now();if(!S.qt)S.qt={};if(S.__li!=null&&S.__lt){var d=Math.min(600,(n-S.__lt)/1000);S.qt[S.__li]=(S.qt[S.__li]||0)+d}S.__li=S.i;S.__lt=n}catch(e){}}
window.__qt=function(S){if(S&&!S.done)acc(S)};
window.__qtFin=function(S){try{acc(S);var G={twk:{n:0,s:0},tiu:{n:0,s:0},tkp:{n:0,s:0}},E={buru:0,jebak:0,konsep:0,kosong:0},ts=[];
 S.items.forEach(function(x,k){var t=S.qt[k]||0;G[x.g].n++;G[x.g].s+=t;if(x.g!=="tkp"&&S.ans[k]!==undefined&&t>0)ts.push(t)});
 ts.sort(function(a,b){return a-b});var m=ts.length>=5?ts[Math.floor(ts.length/2)]:45;
 S.items.forEach(function(x,k){if(x.g==="tkp")return;var a=S.ans[k],t=S.qt[k]||0;if(a===x.a)return;
  if(a===undefined)E.kosong++;else if(t<Math.max(8,.4*m))E.buru++;else if(t>=1.6*m)E.konsep++;else E.jebak++});
 Object.keys(G).forEach(function(g){G[g].s=Math.round(G[g].s)});
 var L=[];try{L=JSON.parse(localStorage.getItem("skd-qerr")||"[]")}catch(e){}if(!Array.isArray(L))L=[];
 L.push({t:Date.now(),pk:S.pk,g:G,e:E});localStorage.setItem("skd-qerr",JSON.stringify(L.slice(-12)))}catch(e){}};
})();
}catch(e){setTimeout(function(){throw e})}

/* ===== pg-v3-js ===== */
try{
(function(){"use strict";
var P=document.getElementById("bpPanel");if(!P)return;
var FULL={twk:150,tiu:175,tkp:225},GN={twk:"TWK",tiu:"TIU",tkp:"TKP"},GK=["twk","tiu","tkp"],COL={twk:"#35A7A9",tiu:"#D9892A",tkp:"#7F63C4"},DEF={twk:130,tiu:140,tkp:180};
var RK="https://script.google.com/macros/s/AKfycbw8SKcG2Ian7RSR7uLAM-ZiOycwEjajdWQIdV_4citklG-0vGBUAPoPnnppaQ9Qcs5qtA/exec";
var st={rk:null,busy:false};
function ls(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function raw(k){try{return localStorage.getItem(k)||""}catch(e){return""}}
function ymd(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function log(){var a=ls("skd-skorlog");return(Array.isArray(a)?a:[]).filter(function(e){return e&&e.t&&e.sc&&e.mx}).sort(function(a,b){return a.t-b.t})}
function sc(e,g){return e.mx[g]>0?Math.round(e.sc[g]/e.mx[g]*FULL[g]):null}
function prof(){try{return window.SKD_PROF[window.skdProfGet()]||{t:{}}}catch(e){return{t:{}}}}
function tgt(){var t=ls("skd-target")||{};var o={};GK.forEach(function(g){o[g]=+t[g]>0?+t[g]:DEF[g]});return o}
function phi(z){var t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p}
function exam(){var p=ls("skd-plan");if(!p||!p.exam)return null;var d=new Date(p.exam+"T00:00:00"),n=new Date();n.setHours(0,0,0,0);var k=Math.round((d-n)/864e5);return k>=0?{d:p.exam,k:k}:null}
function fc(g,H){var L=log(),pts=[];L.slice(-8).forEach(function(e){var y=sc(e,g);if(y!=null)pts.push({x:e.t/864e5,y:y})});
  if(pts.length<3)return null;var n=pts.length,mx=0,my=0;pts.forEach(function(p){mx+=p.x;my+=p.y});mx/=n;my/=n;
  var sxx=0,sxy=0;pts.forEach(function(p){sxx+=(p.x-mx)*(p.x-mx);sxy+=(p.x-mx)*(p.y-my)});var b=sxx>1e-6?sxy/sxx:0,xl=pts[n-1].x,fit=my+b*(xl-mx),ss=0;
  pts.forEach(function(p){var r=p.y-(my+b*(p.x-mx));ss+=r*r});var s=Math.max(Math.sqrt(ss/Math.max(1,n-2)),.04*FULL[g]);
  var pred=Math.max(0,Math.min(FULL[g],fit+.6*b*H)),sp=s*Math.sqrt(1+H/60);return{pred:pred,s:sp,last:pts[n-1].y}}
function model(){var ex=exam(),H=ex?ex.k:14,pf=prof(),R={},tot=0,v=0,all=true,pp=1;
  GK.forEach(function(g){var f=fc(g,H);if(!f){all=false;return}R[g]=f;tot+=f.pred;v+=f.s*f.s;var th=pf.t[g];if(th){f.p=phi((f.pred-th)/f.s);pp*=f.p}});
  if(!all)return{need:true,n:log().length};
  var sd=Math.sqrt(v);if(pf.cum){var pc=phi((tot-pf.cum)/sd);pp*=pc}
  return{R:R,tot:Math.round(tot),lo:Math.round(tot-1.28*sd),hi:Math.round(tot+1.28*sd),p:pp,ex:ex,H:H,pf:pf}}
function lab(p){return p>=.8?["ok","Berpeluang lolos"]:p>=.5?["mid","Tipis"]:["lo","Berisiko"]}
function predCard(){var M=model(),h='<div class="bp-card"><div class="bp-top"><h3 class="bp-t">Prediksi hari H</h3><span class="bp-chip">dari tren tryout</span></div>';
  if(M.need)return h+'<p class="bp-empty">Butuh minimal 3 tryout lengkap untuk memprediksi. Baru ada '+M.n+'. Setelah itu estimasi skor dan peluang lolos muncul di sini.</p></div>';
  var rows="";GK.forEach(function(g){var f=M.R[g],th=M.pf.t[g];if(!th){rows+='<div class="pgx-r"><b>'+GN[g]+'</b><span>~'+Math.round(f.pred)+'</span><i class="pgx-b na">tanpa ambang</i></div>';return}
    var l=lab(f.p);rows+='<div class="pgx-r"><b>'+GN[g]+'</b><span>~'+Math.round(f.pred)+' / '+th+'</span><i class="pgx-b '+l[0]+'">'+l[1]+'</i></div>'});
  var pr=Math.round(M.p*100),pl=M.p>=.8?"Jalurmu sudah benar. Jaga ritme sampai hari H.":M.p>=.5?"Masih tipis. Fokuskan latihan ke subtes yang berstatus Tipis atau Berisiko.":"Perlu dikejar. Tren sekarang belum cukup untuk melewati semua ambang.";
  return h+'<p class="bp-sub">Estimasi skor '+(M.ex?"pada hari ujian ("+M.ex.k+" hari lagi)":"2 minggu ke depan jika ritmemu sama")+'.</p><div class="pg3-est"><b>'+M.tot+'</b><small>rentang '+M.lo+' sampai '+M.hi+' dari 550</small></div><div class="pgx-rows">'+rows+'</div><div class="pg3-prob"><b>'+pr+'%</b><span>perkiraan peluang melewati semua ambang. '+pl+'</span></div><p class="bp-note">Estimasi statistik sederhana dari tren tryoutmu, bukan jaminan. Makin banyak tryout, makin akurat.</p></div>'}
function chart(g,L,th,tg){var ys=[];L.slice(-8).forEach(function(e){var y=sc(e,g);if(y!=null)ys.push(y)});var W=320,H=96,px=26,F=FULL[g];
  var Y=function(v){return(H-8-v/F*(H-16)).toFixed(1)},X=function(i){return(ys.length<2?W/2:px+i*(W-px-10)/(ys.length-1)).toFixed(1)};
  var s='<svg class="pg3-s" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Tren '+GN[g]+'"><line x1="'+px+'" x2="'+(W-4)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="currentColor" opacity=".25"/>';
  if(th)s+='<line x1="'+px+'" x2="'+(W-4)+'" y1="'+Y(th)+'" y2="'+Y(th)+'" stroke="currentColor" stroke-dasharray="4 3" stroke-width="1.6"/><text x="2" y="'+(+Y(th)+3)+'" font-size="8" fill="currentColor">'+th+'</text>';
  s+='<line x1="'+px+'" x2="'+(W-4)+'" y1="'+Y(tg)+'" y2="'+Y(tg)+'" stroke="#E69725" stroke-dasharray="2 3" stroke-width="1.8"/><text x="2" y="'+(+Y(tg)+3)+'" font-size="8" fill="#E69725">'+tg+'</text>';
  if(ys.length){s+='<polyline fill="none" stroke="'+COL[g]+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="'+ys.map(function(y,i){return X(i)+","+Y(y)}).join(" ")+'"/>'+ys.map(function(y,i){return'<circle cx="'+X(i)+'" cy="'+Y(y)+'" r="3.6" fill="'+COL[g]+'" stroke="#fff" stroke-width="1.5"/>'+(i===ys.length-1?'<text x="'+X(i)+'" y="'+(+Y(y)-8)+'" font-size="10" font-weight="800" text-anchor="end" fill="currentColor">'+y+'</text>':"")}).join("")}
  return{svg:s+'</svg>',n:ys.length,last:ys[ys.length-1]}}
function trendCard(){var L=log(),pf=prof(),T=tgt(),h='<div class="bp-card"><div class="bp-top"><h3 class="bp-t">Tren per subtes</h3><span class="bp-chip">'+Math.min(8,L.length)+' tryout terakhir</span></div>';
  if(L.length<2)return h+'<p class="bp-empty">Selesaikan minimal 2 tryout lengkap untuk melihat tren.</p></div>';
  h+='<p class="bp-sub">Garis putus gelap = ambang lulus, garis amber = target kamu.</p><div class="pg3-row">';
  GK.forEach(function(g){var c=chart(g,L,pf.t[g],T[g]);h+='<div class="pg3-ch"><h4><span style="color:'+COL[g]+'">'+GN[g]+'</span><small>'+(c.last!=null?"terakhir "+c.last+" dari "+FULL[g]:"")+'</small></h4>'+c.svg+'</div>'});
  return h+'</div><div class="pg3-lg"><span><i style="border-color:currentColor;border-top-style:dashed"></i>Ambang</span><span><i style="border-color:#E69725;border-top-style:dotted"></i>Target</span></div></div>'}
function rkCard(){var h='<div class="bp-card"><div class="bp-top"><h3 class="bp-t">Posisi di antara peserta</h3><span class="bp-chip">ranking Arena</span></div>';
  if(!st.rk)return h+'<p class="bp-sub">Lihat kamu unggul dari berapa persen peserta di paket yang sudah kamu kerjakan.</p><div class="pg3-btns"><button type="button" class="bp-btn pri sm" data-pg3="rk">'+(st.busy?"Memuat...":"Lihat posisiku")+'</button></div></div>';
  if(!st.rk.length)return h+'<p class="bp-empty">Belum ada skormu di ranking. Kirim skor setelah tryout selesai supaya posisimu muncul di sini.</p><div class="pg3-btns"><button type="button" class="bp-btn sm" data-pg3="rk">Muat ulang</button></div></div>';
  var rows="",best=0;st.rk.forEach(function(r){best=Math.max(best,r.pct);var l=r.pct>=70?"ok":r.pct>=40?"mid":"lo";rows+='<div class="pgx-r"><b>'+r.nm+'</b><span>#'+r.r+' dari '+r.n+'</span><i class="pgx-b '+l+'">Lebih tinggi dari '+r.pct+'%</i></div>'});
  return h+'<div class="pg3-prob"><b>'+best+'%</b><span>posisi terbaikmu: lebih tinggi dari '+best+'% peserta lain di satu paket.</span></div><div class="pgx-rows">'+rows+'</div><div class="pg3-btns"><button type="button" class="bp-btn sm" data-pg3="rk">Muat ulang</button></div></div>'}
function loadRk(){if(st.busy)return;st.busy=true;draw();var b=ls("arena-best")||{},pk=Object.keys(b).slice(0,5),dev=encodeURIComponent(raw("rk-dev")),out=[];
  Promise.all(pk.map(function(p){var c=new AbortController(),t=setTimeout(function(){c.abort()},15000);return fetch(RK+"?a=rank&p="+encodeURIComponent(p)+"&dev="+dev+"&_="+Date.now(),{cache:"no-store",signal:c.signal}).then(function(r){return r.json()}).then(function(j){clearTimeout(t);if(j&&j.ok&&j.me&&j.jumlah){var o=j.jumlah-1;out.push({nm:p==="acak"?"Paket Acak":"Paket "+p,r:j.me.r,n:j.jumlah,pct:o>0?Math.round((j.jumlah-j.me.r)/o*100):100})}}).catch(function(){clearTimeout(t)})})).then(function(){st.rk=out;st.busy=false;draw()})}
function shareCard(){return'<div class="bp-card"><div class="bp-top"><h3 class="bp-t">Bagikan dan ekspor</h3></div><p class="bp-sub">Kartu rekap mingguan untuk story atau WhatsApp, dan laporan progres untuk disimpan sebagai PDF.</p><div class="pg3-btns"><button type="button" class="bp-btn pri sm" data-pg3="img">Bagikan rekap mingguan</button><button type="button" class="bp-btn sm" data-pg3="pdf">Simpan laporan PDF</button></div><p class="bp-note" id="pg3Msg" aria-live="polite"></p></div>'}
var COLE={buru:"#F59E0B",jebak:"#7F63C4",konsep:"#E5484D",kosong:"#8D96A3"},NE={buru:"Terburu-buru",jebak:"Kena jebakan",konsep:"Konsep atau bingung",kosong:"Tidak terjawab"},TIP={buru:"Banyak salah karena terlalu cepat. Tahan beberapa detik, baca ulang opsi sebelum menjawab.",jebak:"Banyak salah padahal waktunya wajar. Pelajari pola pengecoh di pembahasan soal yang salah.",konsep:"Banyak salah setelah berpikir lama. Konsepnya belum kuat, buka materi topik yang lemah di Peta.",kosong:"Banyak soal tidak terjawab. Latih manajemen waktu: lompati soal yang lebih dari 90 detik dan kembali nanti."};
function errCard(){var a0=ls("skd-qerr"),A=Array.isArray(a0)?a0.slice(-3):[],h='<div class="bp-card"><div class="bp-top"><h3 class="bp-t">Kecepatan dan jenis kesalahan</h3><span class="bp-chip">'+A.length+' tryout</span></div>';
  if(!A.length)return h+'<p class="bp-empty">Datanya muncul setelah kamu menyelesaikan tryout berikutnya. Mesin tryout sekarang mencatat waktu tiap soal.</p></div>';
  var G={},E={buru:0,jebak:0,konsep:0,kosong:0};GK.forEach(function(g){G[g]={n:0,s:0}});
  A.forEach(function(r){GK.forEach(function(g){var q=r.g&&r.g[g];if(q){G[g].n+=q.n;G[g].s+=q.s}});Object.keys(E).forEach(function(k){E[k]+=(r.e&&+r.e[k])||0})});
  var rows="";GK.forEach(function(g){if(!G[g].n)return;var v=Math.round(G[g].s/G[g].n),l=v<=55?["ok","Aman"]:v<=75?["mid","Pas-pasan"]:["lo","Lambat"];rows+='<div class="pgx-r"><b>'+GN[g]+'</b><span>'+v+' detik per soal</span><i class="pgx-b '+l[0]+'">'+l[1]+'</i></div>'});
  var T=0;Object.keys(E).forEach(function(k){T+=E[k]});h+='<p class="bp-sub">Rata-rata '+A.length+' tryout terakhir. Patokan: sekitar 55 detik per soal supaya waktu 100 menit cukup.</p><div class="pgx-rows">'+rows+'</div>';
  if(!T)return h+'<p class="bp-note">Tidak ada soal TWK atau TIU yang salah di tryout ini. Mantap.</p></div>';
  var top="buru";Object.keys(E).forEach(function(k){if(E[k]>E[top])top=k});
  h+='<h4 style="margin:14px 0 8px;font-size:14px">Kenapa soal TWK dan TIU salah</h4><div class="pg3-stk" role="img" aria-label="Sebaran jenis kesalahan">'+Object.keys(E).map(function(k){return E[k]?'<i style="flex:'+E[k]+';background:'+COLE[k]+'"></i>':""}).join("")+'</div><div class="pg3-lg">'+Object.keys(E).map(function(k){return'<span><i style="border-color:'+COLE[k]+'"></i>'+NE[k]+' '+E[k]+'</span>'}).join("")+'</div><div class="pp-say" style="margin-top:12px"><span class="pp-ic" aria-hidden="true">\ud83d\udca1</span><div><b>Yang paling sering: '+NE[top]+'</b><p>'+TIP[top]+'</p></div></div><p class="bp-note">Jenis kesalahan diperkirakan dari lama pengerjaan tiap soal, jadi bersifat indikasi.</p></div>'}
var SUBS=[["prediksi","Prediksi"],["tren","Tren"],["salah","Kesalahan"],["posisi","Posisi"],["lain","Riwayat"],["bagi","Bagikan"]];
function sub(){var v=raw("skd-pg3-sub");return SUBS.some(function(s){return s[0]===v})?v:"prediksi"}
function chips(c){return'<div class="pg3-subs" role="tablist" aria-label="Bagian analisis">'+SUBS.map(function(s){return'<button type="button" role="tab" class="pg3-sb'+(s[0]===c?" on":"")+'" data-pg3sub="'+s[0]+'" aria-selected="'+(s[0]===c)+'">'+s[1]+'</button>'}).join("")+'</div>'}
function draw(){var pane=P.querySelector(".pg-pane"),on=P.querySelector('.pg-tab.is-on[data-pgtab="analisis"]');var o=document.getElementById("pg3");
  if(!pane||!on){if(o)o.remove();return}
  var h=predCard()+trendCard()+errCard()+rkCard()+shareCard();if(!o){o=document.createElement("div");o.id="pg3";pane.insertBefore(o,pane.firstChild)}else if(o.parentNode!==pane||pane.firstChild!==o)pane.insertBefore(o,pane.firstChild);if(o.__h!==h){o.innerHTML=h;o.__h=h}}
function nm(){return(raw("rk-nama")||"Pejuang CPNS").slice(0,20)}
function week(){var a=ls("skd-actlog")||{},n=new Date(),q=0,d=0,w=0;for(var i=0;i<7;i++){var x=new Date(n);x.setDate(n.getDate()-i);var v=+a[ymd(x)]||0;q+=v;if(v>0)d++}
  var L=log().filter(function(e){return e.t>Date.now()-6048e5});return{q:q,d:d,t:L.length,last:log().slice(-1)[0],sk:(ls("skd-streak")||{}).n||0}}
function img(){var W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d"),F='"Figtree","DM Sans",system-ui,sans-serif',k=week(),M=model();
  x.fillStyle="#FBF5EA";x.fillRect(0,0,W,H);x.fillStyle="#102C52";x.fillRect(0,0,W,300);
  x.fillStyle="#F6D77A";x.font="800 30px "+F;x.fillText("REKAP MINGGUAN",70,110);x.fillStyle="#fff";x.font="800 70px "+F;x.fillText("Saku CPNS",70,195);x.font="600 34px "+F;x.fillStyle="#CFE0FF";x.fillText(nm()+" · "+new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}),70,255);
  var T=[["Soal dikerjakan",k.q,"#FFF0C9"],["Hari aktif",k.d+" / 7","#E6ECF5"],["Tryout",k.t,"#FDE0DC"],["Streak",k.sk+" hari","#E3F6EE"]];
  T.forEach(function(t,i){var X=70+(i%2)*480,Y=350+Math.floor(i/2)*190;x.fillStyle=t[2];rr(x,X,Y,450,165,36);x.fill();x.strokeStyle="#14161C22";x.lineWidth=3;x.stroke();x.fillStyle="#14161C";x.font="800 28px "+F;x.fillText(t[0].toUpperCase(),X+34,Y+58);x.font="800 76px "+F;x.fillText(String(t[1]),X+34,Y+135)});
  x.fillStyle="#fff";rr(x,70,750,940,330,36);x.fill();x.strokeStyle="#E3E6EB";x.lineWidth=4;x.stroke();x.fillStyle="#E69725";x.font="800 28px "+F;x.fillText("SKOR TRYOUT TERAKHIR",104,810);
  if(k.last){GK.forEach(function(g,i){var v=sc(k.last,g);x.fillStyle=COL[g];x.font="800 30px "+F;x.fillText(GN[g],104+i*300,880);x.fillStyle="#111418";x.font="800 90px "+F;x.fillText(v==null?"-":String(v),104+i*300,975);x.font="600 28px "+F;x.fillStyle="#4A5058";x.fillText("dari "+FULL[g],104+i*300,1020)})}else{x.fillStyle="#4A5058";x.font="600 36px "+F;x.fillText("Belum ada tryout lengkap.",104,900)}
  x.fillStyle="#102C52";x.font="800 40px "+F;x.fillText(M.need?"Terus kumpulkan tryout!":"Estimasi hari H: "+M.tot+" (rentang "+M.lo+"-"+M.hi+")",70,1160);
  x.fillStyle="#4A5058";x.font="600 30px "+F;x.fillText("Belajar dan tryout SKD CPNS 2026 gratis di Saku CPNS",70,1270);return c}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+r,b,r);x.closePath()}
function msg(t){var m=document.getElementById("pg3Msg");if(m)m.textContent=t}
function shareImg(){try{img().toBlob(function(b){if(!b){msg("Gagal membuat gambar.");return}var f=new File([b],"rekap-saku-cpns.png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],text:"Rekap belajar mingguanku di Saku CPNS"}).catch(function(){});
  else{var u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="rekap-saku-cpns.png";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4e3);msg("Gambar rekap diunduh, tinggal kirim ke WhatsApp atau IG.")}},"image/png")}catch(e){msg("Gagal membuat gambar.")}}
function pdf(){var L=log(),pf=prof(),T=tgt(),M=model(),h="<h1>Laporan Progres SKD CPNS</h1><p class=\"m\">"+nm()+" · "+new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})+" · Saku CPNS</p>";
  h+="<h2>Riwayat tryout</h2>"+(L.length?"<table><tr><th>Tanggal</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th></tr>"+L.slice(-12).map(function(e){var s=GK.map(function(g){return sc(e,g)}),t=s.reduce(function(a,b){return a+(b||0)},0);return"<tr><td>"+new Date(e.t).toLocaleDateString("id-ID")+"</td><td>"+(s[0]==null?"-":s[0])+"</td><td>"+(s[1]==null?"-":s[1])+"</td><td>"+(s[2]==null?"-":s[2])+"</td><td><b>"+t+"</b></td></tr>"}).join("")+"</table>":"<p>Belum ada tryout lengkap.</p>");
  h+="<h2>Ambang dan target</h2><table><tr><th>Subtes</th><th>Ambang</th><th>Target</th><th>Skor terakhir</th></tr>"+GK.map(function(g){var l=L.length?sc(L[L.length-1],g):null;return"<tr><td>"+GN[g]+"</td><td>"+(pf.t[g]||"-")+"</td><td>"+T[g]+"</td><td>"+(l==null?"-":l)+"</td></tr>"}).join("")+"</table>";
  h+="<h2>Prediksi</h2>"+(M.need?"<p>Butuh minimal 3 tryout lengkap.</p>":"<p>Estimasi skor: <b>"+M.tot+"</b> (rentang "+M.lo+" sampai "+M.hi+"). Perkiraan peluang melewati semua ambang: <b>"+Math.round(M.p*100)+"%</b>.</p>");
  if(L.length>=2)h+="<h2>Tren per subtes</h2>"+GK.map(function(g){return'<p class="m">'+GN[g]+"</p>"+chart(g,L,pf.t[g],T[g]).svg}).join("");
  h+='<p class="m">Estimasi dihitung dari tren tryout dan bukan jaminan. Ambang: Kepmenpan RB 674/2026.</p>';
  var o=document.getElementById("pg3print");if(!o){o=document.createElement("div");o.id="pg3print";document.body.appendChild(o)}o.innerHTML=h;document.body.classList.add("pg3-printing");
  var done=function(){document.body.classList.remove("pg3-printing");window.removeEventListener("afterprint",done)};window.addEventListener("afterprint",done);setTimeout(function(){window.print()},50)}
P.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-pg3]"),sb=e.target.closest&&e.target.closest("[data-pg3sub]");if(sb){try{localStorage.setItem("skd-pg3-sub",sb.dataset.pg3sub)}catch(x){}draw();return}if(!b)return;var a=b.dataset.pg3;if(a==="rk")loadRk();else if(a==="img")shareImg();else if(a==="pdf")pdf()});
var busy=false;new MutationObserver(function(){if(busy)return;busy=true;try{draw()}catch(e){}busy=false}).observe(P,{childList:true,subtree:true});draw();
})();
}catch(e){setTimeout(function(){throw e})}
