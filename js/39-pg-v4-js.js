/* ===== pg-v4-js ===== */
try{
(function(){"use strict";
var P=document.getElementById("bpPanel");if(!P)return;
var VW=document.getElementById("view-progres");
var FULL={twk:150,tiu:175,tkp:225},GN={twk:"TWK",tiu:"TIU",tkp:"TKP"},GK=["twk","tiu","tkp"],COL={twk:"#35A7A9",tiu:"#D9892A",tkp:"#7F63C4"},DEF={twk:130,tiu:140,tkp:180};
function ls(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function lset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function p2(n){return n<10?"0"+n:""+n}
function ymd(d){return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function log(){var a=ls("skd-skorlog");return(Array.isArray(a)?a:[]).filter(function(e){return e&&e.t&&e.sc&&e.mx}).sort(function(a,b){return a.t-b.t})}
function sc(e,g){return e.mx[g]>0?Math.round(e.sc[g]/e.mx[g]*FULL[g]):0}
function tot(e){return GK.reduce(function(s,g){return s+sc(e,g)},0)}
function tgt(){var t=ls("skd-target")||{},o={};GK.forEach(function(g){o[g]=+t[g]>0?+t[g]:DEF[g]});return o}
function prof(){try{var p=window.SKD_PROF[window.skdProfGet()];if(p&&p.t)return p}catch(e){}return{t:{twk:65,tiu:80,tkp:166}}}
function todayN(){var d=ls("skd-day");return d&&d.d===ymd(new Date())?(+d.n||0):0}
function goalQ(){var o=ls("skd-onb");return o&&+o.hr>0?Math.round(+o.hr):20}
function plan(){var p=ls("skd-plan");return p&&p.exam?p:null}
function pomo(){var p=ls("skd-pomo"),t=ymd(new Date());return p&&p.d===t?p:{d:t,n:0,m:0}}
function daysLeft(){var p=plan();if(!p)return null;var d=new Date(p.exam+"T00:00:00"),n=new Date();n.setHours(0,0,0,0);var k=Math.round((d-n)/864e5);return k>=0?k:null}

/* ---- XP & level ---- */
var LV=[[0,"Pemula","🌱"],[300,"Pelajar Rajin","📘"],[900,"Pejuang SKD","⚔️"],[2000,"Calon ASN","🎖️"],[4000,"Jawara SKD","🏆"],[8000,"Legenda CPNS","👑"]];
function xpData(){var R=ls("skd-radar-to")||{},q=0;Object.keys(R).forEach(function(id){var v=R[id];if(Array.isArray(v)&&v[1]>0)q+=v[1]/5});q=Math.round(q);
  var L=log().length,best=+((ls("skd-streak")||{}).best)||0,pm=ls("skd-pomo-total")||0;
  var xp=q*10+L*250+best*30+Math.round(pm)*2,i=0;LV.forEach(function(l,k){if(xp>=l[0])i=k});
  var nx=LV[i+1],pct=nx?Math.round((xp-LV[i][0])/(nx[0]-LV[i][0])*100):100;return{xp:xp,i:i,nx:nx,pct:pct,q:q,L:L}}
function xpCard(){var d=xpData(),l=LV[d.i];
  return'<section class="pg4-c"><div class="pg4-h"><h3>Level belajar</h3><span class="pg4-chip">'+d.xp.toLocaleString("id-ID")+' XP</span></div>'
   +'<div class="pg4-lv"><span class="pg4-badge" aria-hidden="true">'+l[2]+'</span><div style="flex:1;min-width:0"><b>'+l[1]+'</b><small>'+(d.nx?(d.nx[0]-d.xp).toLocaleString("id-ID")+' XP lagi menuju '+d.nx[1]:'Level tertinggi tercapai')+'</small><div class="pg4-xp" role="img" aria-label="Kemajuan level '+d.pct+' persen"><i style="width:'+d.pct+'%"></i></div></div></div>'
   +'<p class="pg4-note" style="text-align:left">XP dari soal dijawab ('+d.q+'), tryout ('+d.L+'), rekor streak, dan sesi fokus.</p></section>'}
function missions(){var n=todayN(),g=goalQ(),st=ls("skd-streak")||{},pl=plan(),pm=pomo(),M=[];
  M.push({t:"Kerjakan "+g+" soal",s:"Latihan soal di bab mana pun",ok:n>=g,e:Math.min(n,g)+"/"+g});
  M.push({t:"Jaga streak belajar",s:"Satu soal saja sudah cukup",ok:n>0,e:(+st.n||0)+" hari"});
  if(pl&&pl.snap&&Array.isArray(pl.snap.ids)&&pl.snap.ids.length){var dn=pl.snap.ids.filter(function(id){return pl.done&&pl.done[id]}).length;M.push({t:"Selesaikan tugas rencana",s:"Dari tab Rencana",ok:dn>=pl.snap.ids.length,e:dn+"/"+pl.snap.ids.length})}
  else M.push({t:"Buat rencana belajar",s:"Atur tanggal ujian di tab Rencana",ok:!!pl,e:pl?"Aktif":"Belum"});
  M.push({t:"Satu sesi fokus 25 menit",s:"Pakai timer di tab Rencana",ok:pm.n>=1,e:pm.n+" sesi"});return M}
function missionCard(){var M=missions(),d=M.filter(function(m){return m.ok}).length;
  return'<section class="pg4-c"><div class="pg4-h"><h3>Misi hari ini</h3><span class="pg4-chip">'+d+' dari '+M.length+'</span></div><p class="pg4-sub">'+(d===M.length?"Semua misi tuntas. Mantap, istirahat yang cukup ya.":"Selesaikan semuanya untuk menjaga ritme belajarmu.")+'</p><div class="pg4-ms">'
   +M.map(function(m){return'<div class="pg4-m'+(m.ok?" ok":"")+'"><span class="k" aria-hidden="true">✓</span><div><b>'+esc(m.t)+'</b><small>'+esc(m.s)+'</small></div><em>'+esc(m.e)+'</em></div>'}).join("")+'</div></section>'}

/* ---- insight otomatis ---- */
function insightCard(){var L=log(),a=ls("skd-actlog")||{},T=tgt(),I=[],t0=new Date();
  var wd=[0,0,0,0,0,0,0],wc=[0,0,0,0,0,0,0];Object.keys(a).forEach(function(k){var d=new Date(k+"T12:00:00");if(!isNaN(d)&&a[k]>0){wd[d.getDay()]+=+a[k];wc[d.getDay()]++}});
  var NM=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"],act14=0,q14=0;for(var i=0;i<14;i++){var x=new Date(t0);x.setDate(t0.getDate()-i);var v=+a[ymd(x)]||0;if(v>0){act14++;q14+=v}}
  I.push(["📅","Kamu aktif <b>"+act14+" dari 14 hari</b> terakhir"+(act14?", rata-rata <b>"+Math.round(q14/act14)+" soal</b> per hari aktif.":". Mulai dengan 10 soal hari ini.")]);
  var bi=-1,bv=0;wd.forEach(function(v,k){var av=wc[k]?v/wc[k]:0;if(av>bv){bv=av;bi=k}});if(bi>=0&&Object.keys(a).length>=5)I.push(["⏰","Hari paling produktifmu <b>"+NM[bi]+"</b> (rata-rata "+Math.round(bv)+" soal)."]);
  if(L.length>=2){var d=tot(L[L.length-1])-tot(L[L.length-2]);I.push([d>=0?"📈":"📉","Tryout terakhir "+(d>=0?"naik <b>+":"turun <b>")+d+" poin</b> dari sebelumnya."])}
  if(L.length){var last=L[L.length-1],w=null;GK.forEach(function(g){var r=sc(last,g)/T[g];if(!w||r<w.r)w={g:g,r:r,gap:T[g]-sc(last,g)}});
    if(w)I.push(["🎯",w.gap>0?"Selisih terbesar ke target ada di <b>"+GN[w.g]+"</b>, kurang <b>"+w.gap+" poin</b>.":"Semua subtes sudah mencapai target. Naikkan targetmu."])}
  else I.push(["📝","Belum ada tryout lengkap. Kerjakan satu untuk membuka analisis skor."]);
  return'<section class="pg4-c"><div class="pg4-h"><h3>Insight untukmu</h3><span class="pg4-chip">otomatis</span></div><div class="pg4-ins">'+I.map(function(x){return'<div class="pg4-in"><span aria-hidden="true">'+x[0]+'</span><p>'+x[1]+'</p></div>'}).join("")+'</div></section>'}

/* ---- simulator skenario ---- */
var SC=null;
function scInit(){var L=log(),T=tgt();SC={};GK.forEach(function(g){SC[g]=L.length?sc(L[L.length-1],g):T[g]})}
function scRes(){var pf=prof(),h="",all=true,sum=0;
  GK.forEach(function(g){var v=SC[g],th=pf.t[g];sum+=v;if(!th){h+='<div class="pg4-r"><span>'+GN[g]+' · '+v+'</span><i class="mid">tanpa ambang</i></div>';return}
    var gp=v-th,c=gp<0?"lo":gp<=Math.round(FULL[g]*.05)?"mid":"ok";if(gp<0)all=false;
    h+='<div class="pg4-r"><span>'+GN[g]+' · '+v+' <small style="color:var(--ink-soft)">/ ambang '+th+'</small></span><i class="'+c+'">'+(gp<0?"Kurang "+(-gp):gp<=Math.round(FULL[g]*.05)?"Tipis +"+gp:"Aman +"+gp)+'</i></div>'});
  if(pf.cum){var cg=sum-pf.cum;if(cg<0)all=false;h+='<div class="pg4-r"><span>Total · '+sum+' <small style="color:var(--ink-soft)">/ '+pf.cum+'</small></span><i class="'+(cg<0?"lo":"ok")+'">'+(cg<0?"Kurang "+(-cg):"Aman +"+cg)+'</i></div>'}
  return h+'<div class="pg4-tot"><b>'+sum+'</b><span>'+(all?"Skenario ini melewati ambang":"Skenario ini belum melewati ambang")+' · dari 550</span></div>'}
function scCard(){if(!SC)scInit();
  return'<section class="pg4-c" id="pg4sc"><div class="pg4-h"><h3>Simulator skenario</h3><span class="pg4-chip">what-if</span></div><p class="pg4-sub">Geser skor per subtes untuk melihat total dan apakah lolos ambang. Berguna untuk menentukan subtes yang paling efisien dikejar.</p><div class="pg4-sl">'
   +GK.map(function(g){return'<label style="--c:'+COL[g]+'"><span>'+GN[g]+'<output id="pg4o-'+g+'">'+SC[g]+'</output></span><input type="range" min="0" max="'+FULL[g]+'" step="1" value="'+SC[g]+'" data-pg4sc="'+g+'" aria-label="Skor '+GN[g]+'"></label>'}).join("")
   +'</div><div class="pg4-res" id="pg4scr">'+scRes()+'</div><div class="pg4-row"><button type="button" class="pg4-b" data-pg4="screset">Reset ke skor terakhir</button></div></section>'}

/* ---- perbandingan tryout ---- */
function cmpCard(){var L=log();if(!L.length)return'<section class="pg4-c"><div class="pg4-h"><h3>Perbandingan tryout</h3></div><p class="pg4-sub">Muncul setelah tryout lengkap pertamamu.</p></section>';
  var T=tgt(),rows=GK.map(function(g){var v=L.map(function(e){return sc(e,g)}),b=Math.max.apply(null,v),av=Math.round(v.reduce(function(a,c){return a+c},0)/v.length),la=v[v.length-1],F=FULL[g];
    return'<div class="pg4-cr" style="--c:'+COL[g]+'"><b><span>'+GN[g]+'</span><em>terakhir '+la+' · rata-rata '+av+' · terbaik '+b+'</em></b><div class="pg4-tr" role="img" aria-label="'+GN[g]+' terakhir '+la+', terbaik '+b+', target '+T[g]+'"><i style="width:'+(b/F*100)+'%"></i><u style="width:'+(la/F*100)+'%"></u><s style="left:calc('+clamp(T[g]/F*100,0,100)+'% - 1px)"></s></div></div>'}).join("");
  var tb=Math.max.apply(null,L.map(tot));
  return'<section class="pg4-c"><div class="pg4-h"><h3>Perbandingan tryout</h3><span class="pg4-chip">'+L.length+' tryout</span></div><p class="pg4-sub">Rekor total terbaikmu <b>'+tb+'</b> dari 550.</p><div class="pg4-cmp">'+rows+'</div><div class="pg4-lg"><span>▬ terakhir</span><span style="opacity:.6">▬ terbaik</span><span>| target</span></div></section>'}

/* ---- countdown + fokus ---- */
var PM={cfg:25,mode:"f",left:25*60,end:0,run:false};
function dur(){return(PM.mode==="f"?PM.cfg:(PM.cfg>=45?10:5))*60}
function tmTxt(){return p2(Math.floor(PM.left/60))+":"+p2(PM.left%60)}
function ringOff(){var C=2*Math.PI*78;return(C*(1-(PM.left/dur()))).toFixed(1)}
function focusCard(){var k=daysLeft(),pm=pomo(),C=(2*Math.PI*78).toFixed(1);
  var cd=k==null?'<div class="pg4-cd"><b>–</b><div><strong>Countdown ujian</strong><small>Atur tanggal ujian di bagian rencana belajar</small></div></div>'
   :'<div class="pg4-cd"><b>H-'+k+'</b><div><strong>menuju hari ujian</strong><small>'+(k>60?"Waktu masih lega. Bangun fondasi materi.":k>14?"Fase latihan intensif dan tryout rutin.":k>0?"Fase akhir. Fokus ulang titik lemah.":"Hari ini ujianmu. Percaya pada persiapanmu!")+'</small></div></div>';
  return'<section class="pg4-c"><div class="pg4-h"><h3>Mode fokus</h3><span class="pg4-chip">'+pm.n+' sesi · '+pm.m+' menit hari ini</span></div>'+cd
   +'<div class="pg4-tm" style="--tc:'+(PM.mode==="f"?"#35A7A9":"#D9892A")+'"><div class="pg4-ring"><svg viewBox="0 0 176 176" aria-hidden="true"><circle class="t" cx="88" cy="88" r="78"/><circle class="v" id="pg4rv" cx="88" cy="88" r="78" stroke-dasharray="'+C+'" stroke-dashoffset="'+ringOff()+'"/></svg><div><b id="pg4t" role="timer">'+tmTxt()+'</b><small>'+(PM.mode==="f"?"Fokus":"Istirahat")+'</small></div></div></div>'
   +'<div class="pg4-row"><button type="button" class="pg4-b pri" data-pg4="'+(PM.run?"pause":"start")+'">'+(PM.run?"Jeda":"Mulai")+'</button><button type="button" class="pg4-b" data-pg4="reset">Ulang</button><button type="button" class="pg4-b'+(PM.cfg===25?" on":"")+'" data-pg4="c25">25 / 5</button><button type="button" class="pg4-b'+(PM.cfg===45?" on":"")+'" data-pg4="c45">45 / 10</button></div>'
   +'<p class="pg4-note">Sesi fokus yang selesai tercatat dan menambah XP.</p></section>'}
function tickUI(){var t=document.getElementById("pg4t"),r=document.getElementById("pg4rv");if(t)t.textContent=tmTxt();if(r)r.setAttribute("stroke-dashoffset",ringOff())}
var iv=0;
function finish(){PM.run=false;clearInterval(iv);iv=0;
  if(PM.mode==="f"){var p=pomo();p.n++;p.m+=PM.cfg;lset("skd-pomo",p);lset("skd-pomo-total",(+ls("skd-pomo-total")||0)+PM.cfg)}
  try{if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}
  PM.mode=PM.mode==="f"?"b":"f";PM.left=dur();redraw()}
function loop(){if(!PM.run)return;PM.left=Math.max(0,Math.round((PM.end-Date.now())/1000));tickUI();if(PM.left<=0)finish()}
function pm(a){
  if(a==="start"){PM.run=true;PM.end=Date.now()+PM.left*1000;if(!iv)iv=setInterval(loop,500)}
  else if(a==="pause"){PM.run=false;clearInterval(iv);iv=0}
  else if(a==="reset"){PM.run=false;clearInterval(iv);iv=0;PM.mode="f";PM.left=dur()}
  else if(a==="c25"||a==="c45"){PM.cfg=a==="c25"?25:45;PM.run=false;clearInterval(iv);iv=0;PM.mode="f";PM.left=dur()}
  redraw()}

/* ---- ekspor / cadangan ---- */
function exportCard(){return'<section class="pg4-c"><div class="pg4-h"><h3>Cadangan data</h3><span class="pg4-chip">offline</span></div><p class="pg4-sub">Simpan salinan progresmu di perangkat ini, atau pulihkan dari file cadangan.</p><div class="pg4-exp"><button type="button" class="pg4-b pri" data-pg4="bak">Unduh cadangan (.json)</button><button type="button" class="pg4-b" data-pg4="csv">Unduh riwayat (.csv)</button><button type="button" class="pg4-b" data-pg4="rest">Pulihkan cadangan</button></div><input type="file" id="pg4f" accept="application/json,.json" hidden><p class="pg4-note" id="pg4m" role="status" aria-live="polite"></p></section>'}
function okKey(k){return/^(skd-|arena-|rk-nama$|wrong-book$)/.test(k)&&k!=="skd-pd-token"}
function dl(name,text,type){var b=new Blob([text],{type:type}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4e3)}
function msg(t){var m=document.getElementById("pg4m");if(m)m.textContent=t}
function backup(){var o={app:"saku-cpns",v:1,at:Date.now(),data:{}};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(okKey(k))o.data[k]=localStorage.getItem(k)}}catch(e){}
  dl("cadangan-saku-cpns-"+ymd(new Date())+".json",JSON.stringify(o),"application/json");msg("Cadangan diunduh. Simpan di tempat aman.")}
function csv(){var L=log();if(!L.length){msg("Belum ada riwayat tryout.");return}
  var r=["Tanggal,TWK,TIU,TKP,Total"];L.forEach(function(e){r.push([ymd(new Date(e.t)),sc(e,"twk"),sc(e,"tiu"),sc(e,"tkp"),tot(e)].join(","))});dl("riwayat-tryout-"+ymd(new Date())+".csv",r.join("\n"),"text/csv");msg("Riwayat tryout diunduh.")}
function restore(f){if(!f)return;var rd=new FileReader();rd.onload=function(){try{var o=JSON.parse(rd.result);if(!o||o.app!=="saku-cpns"||!o.data||typeof o.data!=="object")throw 0;
  var ks=Object.keys(o.data).filter(okKey);if(!ks.length)throw 0;if(!window.confirm("Pulihkan "+ks.length+" data dari cadangan? Data yang sama di perangkat ini akan ditimpa."))return;
  ks.forEach(function(k){if(typeof o.data[k]==="string")localStorage.setItem(k,o.data[k])});msg("Berhasil dipulihkan. Memuat ulang...");setTimeout(function(){location.reload()},700)}catch(e){msg("File tidak valid. Pakai file cadangan dari Saku CPNS.")}};rd.readAsText(f)}

/* ---- pasang ke panel ---- */
function tabNow(){var on=P.querySelector(".pg-tab.is-on");return on?on.dataset.pgtab:null}
function build(t){return t==="peta"?xpCard()+missionCard()+insightCard():t==="target"?scCard():t==="rencana"?focusCard():t==="analisis"?cmpCard()+exportCard():""}
var busy=false;
function draw(){var pane=P.querySelector(".pg-pane"),t=tabNow(),o=document.getElementById("pg4");
  if(VW)VW.classList.toggle("pg4-on",!!pane);
  if(!pane||!t){if(o)o.remove();return}
  var h=t+"|"+build(t),front=t==="peta";
  if(!o){o=document.createElement("div");o.id="pg4"}
  o.className=front?"":"end";
  if(front){if(pane.firstChild!==o)pane.insertBefore(o,pane.firstChild)}else if(pane.lastChild!==o)pane.appendChild(o);
  if(o.__h!==h){o.innerHTML=build(t);o.__h=h;if(t==="rencana")tickUI()}}
function redraw(){var o=document.getElementById("pg4");if(o)o.__h=null;safe()}
function safe(){if(busy)return;busy=true;try{draw()}catch(e){}busy=false}
P.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-pg4]");if(!b)return;var a=b.dataset.pg4;
  if(a==="bak")backup();else if(a==="csv")csv();else if(a==="rest"){var f=document.getElementById("pg4f");if(f)f.click()}
  else if(a==="screset"){scInit();redraw()}else pm(a)});
P.addEventListener("change",function(e){if(e.target&&e.target.id==="pg4f")restore(e.target.files[0])});
P.addEventListener("input",function(e){var r=e.target;if(!r||!r.dataset||!r.dataset.pg4sc||!SC)return;var g=r.dataset.pg4sc;SC[g]=+r.value;
  var o=document.getElementById("pg4o-"+g);if(o)o.textContent=r.value;var rs=document.getElementById("pg4scr");if(rs)rs.innerHTML=scRes();
  var h=document.getElementById("pg4");if(h)h.__h="target|"+scCard()});
new MutationObserver(safe).observe(P,{childList:true,subtree:true});
window.addEventListener("storage",function(){SC=null});
safe();
})();
}catch(e){setTimeout(function(){throw e})}
