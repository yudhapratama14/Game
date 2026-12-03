/* ===== bp-js ===== */
try{
(function(){"use strict";
if(window.SKD_PLAN)return;
var $=function(q,r){return(r||document).querySelector(q)};
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
var K_PLAN="skd-plan",K_TGT="skd-target",K_LOG="skd-skorlog",K_RADAR="skd-radar-to";
var FULL={twk:150,tiu:175,tkp:225},GN={twk:"TWK",tiu:"TIU",tkp:"TKP"},DEF={twk:130,tiu:140,tkp:180},GK=["twk","tiu","tkp"];
var AX={twk:[["nas","Nasionalisme"],["int","Integritas"],["bela","Bela Negara"],["pancasila","Pancasila"],["uud","UUD 1945"],["nkri","NKRI"],["bti","Bhinneka"],["bhs","B. Indonesia"]],tiu:[["silo","Silogisme"],["induktif","Induktif"],["analitis","Analitis"],["hitung","Berhitung"],["deret","Deret"],["banding","Perbandingan"],["cerita","Soal Cerita"],["ctabel","Cerita Tabel"],["figserial","Serial"],["figanalogi","Analogi"],["figmatriks","Matriks"]],tkp:[["pel","Pelayanan"],["jej","Jejaring"],["sos","Sosbud"],["tik","TIK"],["prof","Profesional"],["anti","Anti Radikal"]]};
var ANAME={},AGRP={};GK.forEach(function(g){AX[g].forEach(function(a){ANAME[a[0]]=a[1];AGRP[a[0]]=g})});
var MINDATA=15,TRY_MIN=100,REV_MIN=30,WEAK_MIN=20,PACKS=14;
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var r5=function(v){return Math.round(v/5)*5};
function pad(n){return n<10?"0"+n:""+n}
function ds(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function pd(s){var p=String(s).split("-");return new Date(+p[0],+p[1]-1,+p[2],12)}
function today(){return ds(new Date())}
function addDays(s,n){var d=pd(s);d.setDate(d.getDate()+n);return ds(d)}
function diffDays(a,b){return Math.round((pd(b)-pd(a))/864e5)}
function fmt(s,o){try{return pd(s).toLocaleDateString("id-ID",o||{weekday:"short",day:"numeric",month:"short"})}catch(e){return s}}
function validDate(s){return typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(pd(s))}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

/* ============ data tryout: log skor per subtes ============ */
function readLog(){var a=LS.get(K_LOG,[]);return Array.isArray(a)?a.filter(function(e){return e&&e.t&&e.sc&&e.mx}):[]}
function backfill(){
  var hist=LS.get("arena-hist",[]);if(!Array.isArray(hist)||!hist.length)return;
  var log=readLog(),ch=false;
  hist.forEach(function(r){
    if(!r||!r.t||r.tmax!==550||!Array.isArray(r.rev))return;
    var dup=log.some(function(e){return e.t===r.t||(String(e.pk)===String(r.pk)&&Math.abs(e.t-r.t)<60000)});
    if(dup)return;
    var sc={twk:FULL.twk,tiu:FULL.tiu,tkp:FULL.tkp};
    r.rev.forEach(function(v){var x=v&&v.x;if(!x||!(x.g in sc))return;var pt=0;if(x.g==="tkp"&&v.a!==undefined&&x.s&&x.s[v.a]!=null)pt=+x.s[v.a]||0;sc[x.g]-=Math.max(0,5-pt)});
    GK.forEach(function(g){sc[g]=clamp(sc[g],0,FULL[g])});
    log.push({t:r.t,pk:r.pk,sc:sc,mx:{twk:FULL.twk,tiu:FULL.tiu,tkp:FULL.tkp}});ch=true});
  if(ch){log.sort(function(a,b){return a.t-b.t});LS.set(K_LOG,log.slice(-30))}
}
function logTryout(e){
  try{if(!e||!e.sc||!e.mx)return;var log=readLog();
    log.push({t:e.t||Date.now(),pk:e.pk,sc:{twk:+e.sc.twk||0,tiu:+e.sc.tiu||0,tkp:+e.sc.tkp||0},mx:{twk:+e.mx.twk||0,tiu:+e.mx.tiu||0,tkp:+e.mx.tkp||0}});
    log.sort(function(a,b){return a.t-b.t});LS.set(K_LOG,log.slice(-30));queue()}catch(er){}
}
function series(g){var out=[];readLog().slice(-5).forEach(function(e){if(e.mx[g]>0)out.push(Math.round(e.sc[g]/e.mx[g]*FULL[g]))});return out}
function predict(ys){
  var n=ys.length;if(n<3)return null;var sx=0,sy=0,sxy=0,sxx=0;
  ys.forEach(function(y,i){sx+=i;sy+=y;sxy+=i*y;sxx+=i*i});
  var den=n*sxx-sx*sx,b=den?(n*sxy-sx*sy)/den:0,a=(sy-b*sx)/n;
  return{slope:b,next:a+b*n};
}
function ambang(g){var el=$('[data-amb="'+g+'"]');var v=el?parseInt(el.textContent,10):NaN;return isNaN(v)?null:v}
function targets(){var t=LS.get(K_TGT,null),o={};GK.forEach(function(g){var v=t&&typeof t[g]==="number"?t[g]:null;o[g]=v!==null&&v>=0&&v<=FULL[g]?Math.round(v):DEF[g]});return o}
function setTarget(g,v){var t=targets();t[g]=clamp(Math.round(+v)||0,0,FULL[g]);LS.set(K_TGT,t)}

/* ============ radar: titik lemah ============ */
function radar(){var R=LS.get(K_RADAR,{});return R&&typeof R==="object"&&!Array.isArray(R)?R:{}}
function pool(id){
  var out=[];if(typeof QZ==="undefined"||!Array.isArray(QZ[id]))return out;
  QZ[id].forEach(function(x){
    if(!x||!x.q||!Array.isArray(x.o)||!x.o.length)return;
    var a=x.a;if(typeof a!=="number"&&Array.isArray(x.s))a=x.s.indexOf(Math.max.apply(null,x.s));
    if(typeof a!=="number"||a<0||a>=x.o.length)return;
    out.push({k:id+"|"+x.q,g:AGRP[id]||"",id:id,q:x.q,o:x.o,a:a,e:x.e||""})});
  return out}
function analyze(){
  var R=radar(),gs=[];
  GK.forEach(function(g){
    var pts=0,mx=0,axes=[];
    AX[g].forEach(function(a){var v=R[a[0]],reliable=!!v&&v[1]>=MINDATA;
      if(v&&v[1]>0){pts+=v[0];mx+=v[1]}
      axes.push({id:a[0],name:a[1],p:v&&v[1]>0?v[0]/v[1]:null,rel:reliable})});
    if(mx>0)gs.push({g:g,p:pts/mx,mx:mx,axes:axes})});
  var wb=[];try{wb=window.WB?window.WB.all():[]}catch(e){}
  var weak=null;
  if(gs.length){
    var rel=gs.filter(function(x){return x.mx>=MINDATA});var base=rel.length?rel:gs;
    weak=base.slice().sort(function(a,b){return a.p-b.p})[0];
    weak.axes=weak.axes.slice().sort(function(a,b){return(a.p==null?.55:a.p)-(b.p==null?.55:b.p)}).filter(function(a){return pool(a.id).length})}
  return{weak:weak,wb:wb}}
function pickSet(){
  var A=analyze(),items=[],used={};
  var wb=A.wb.filter(function(r){return r&&r.q&&Array.isArray(r.o)&&typeof r.a==="number"});
  var wg=A.weak?A.weak.g:null;
  var mine=wb.filter(function(r){return r.g===wg}).sort(function(a,b){return(b.w||1)-(a.w||1)}).slice(0,8);
  var other=wb.filter(function(r){return r.g!==wg}).sort(function(a,b){return(b.w||1)-(a.w||1)}).slice(0,wg?3:12);
  mine.concat(other).forEach(function(r){if(used[r.k])return;used[r.k]=1;items.push({k:r.k,g:r.g,id:r.id,q:r.q,o:r.o,a:r.a,e:r.e||"",wb:true})});
  var nWB=items.length,target=clamp(12+nWB,10,20),axes=A.weak?A.weak.axes.slice(0,3):[];
  var pools=axes.map(function(a){return shuf(pool(a.id).filter(function(x){return!used[x.k]}))});
  var guard=0;
  while(items.length<target&&guard++<200&&pools.some(function(p){return p.length})){
    pools.forEach(function(p){if(items.length>=target||!p.length)return;var x=p.shift();used[x.k]=1;items.push(x)})}
  return{g:wg,axes:axes,nWB:nWB,items:shuf(items),pct:A.weak?A.weak.p:null}}

/* ============ rencana belajar ============ */
function readPlan(){var p=LS.get(K_PLAN,null);if(!p||!validDate(p.exam)||!Array.isArray(p.days))return null;p.hrs=clamp(+p.hrs||2,.5,8);p.done=p.done&&typeof p.done==="object"?p.done:{};return p}
function savePlan(p){LS.set(K_PLAN,p)}
function lessonStat(id){try{var s=stat(lessonById(id));return{d:s[0],n:s[1]}}catch(e){return null}}
function packDone(k){var B=LS.get("arena-best",{}),H=LS.get("arena-hist",[]);return!!(B&&B[k])||(Array.isArray(H)&&H.some(function(r){return r&&String(r.pk)===String(k)}))}
function isDone(plan,t){return!!(t.auto||plan.done[t.id])}
function activeDates(plan,t0){var out=[],n=diffDays(t0,plan.exam);for(var i=0;i<n;i++){var d=addDays(t0,i);if(plan.days[pd(d).getDay()])out.push(d)}return out}
function buildTasks(plan,dates){
  var seq={},len={},cnt={},order=[];
  GK.forEach(function(g){seq[g]=AX[g].filter(function(a){try{return!!lessonById(a[0])}catch(e){return false}});len[g]=seq[g].length;cnt[g]=0});
  var total=len.twk+len.tiu+len.tkp;
  while(order.length<total){
    var best=null;GK.forEach(function(g){if(cnt[g]<len[g]&&(best===null||cnt[g]/len[g]<cnt[best]/len[best]))best=g});
    order.push([best,seq[best][cnt[best]]]);cnt[best]++}
  var tasks=[],mi=0;
  order.forEach(function(o){
    var a=o[1],s=lessonStat(a[0]),d=s?s.d:0,n=s?s.n:0,done=!!s&&n>0&&d>=n;
    tasks.push({id:"m:"+a[0],kind:"materi",g:o[0],lid:a[0],title:a[1],min:n?clamp(r5(25+(n-d)*1.5),25,90):40,auto:done});
    mi++;if(mi%6===0)tasks.push({id:"w:"+a[0],kind:"weak",title:"Latihan Titik Lemah",min:WEAK_MIN})});
  var M=tasks.filter(function(t){return!isDone(plan,t)}).reduce(function(s,t){return s+t.min},0);
  var cap=Math.round(plan.hrs*60),A=dates.length*cap,open=[];
  for(var k=1;k<=PACKS;k++)if(!packDone(k))open.push(k);
  var tn=Math.min(open.length,Math.max(0,Math.floor((A*.9-M)/(TRY_MIN+REV_MIN))));
  open.slice(0,tn).forEach(function(k){
    tasks.push({id:"t:"+k,kind:"tryout",pk:k,title:"Tryout Paket "+k,min:TRY_MIN});
    tasks.push({id:"r:"+k,kind:"review",pk:k,title:"Bahas Paket "+k+" dan Titik Lemah",min:REV_MIN})});
  tasks.forEach(function(t){if(t.kind==="tryout")t.auto=packDone(t.pk)});
  return tasks}
function place(rem,dates,quota){
  var days=[],qi=0;
  dates.forEach(function(date){var day={date:date,items:[],used:0};
    while(qi<rem.length){var t=rem[qi];if(day.used>0&&day.used+t.min>quota+10)break;day.items.push(t);day.used+=t.min;qi++;if(day.used>=quota)break}
    days.push(day)});
  return{days:days,over:rem.slice(qi)}}
function quotaFor(rem,dates,cap){var W=rem.reduce(function(s,t){return s+t.min},0);return dates.length?Math.min(cap,Math.max(30,Math.ceil(W/dates.length/5)*5)):0}
function fit(rem,dates,cap){
  var q=quotaFor(rem,dates,cap),r=place(rem,dates,q);
  while(r.over.length&&q<cap){q=Math.min(cap,q+5);r=place(rem,dates,q)}
  return r}
function needHours(rem,dates,hrs){
  for(var h=hrs+.5;h<=12;h+=.5){if(!fit(rem,dates,Math.round(h*60)).over.length)return h}
  return null}
function compute(plan){
  var t0=today(),left=diffDays(t0,plan.exam),res={t0:t0,left:left,expired:left<=0};
  if(res.expired)return res;
  var dates=activeDates(plan,t0),cap=Math.round(plan.hrs*60),tasks=buildTasks(plan,dates);
  var rem=tasks.filter(function(t){return!isDone(plan,t)}),byId={};tasks.forEach(function(t){byId[t.id]=t});
  var snap=plan.snap,fresh=!snap||snap.d!==t0,shift=null;
  if(fresh){
    if(snap&&snap.d<t0){var missed=(snap.ids||[]).filter(function(id){return byId[id]&&!isDone(plan,byId[id])});if(missed.length)shift={d:t0,n:missed.length,from:snap.d}}
    var first=place(rem,dates,quotaFor(rem,dates,cap)),todayIds=[];
    if(dates[0]===t0&&first.days[0])todayIds=first.days[0].items.map(function(t){return t.id});
    plan.snap={d:t0,ids:todayIds};if(shift)plan.shift=shift;else if(plan.shift&&plan.shift.d!==t0)plan.shift=null;
    savePlan(plan)}
  var tIds=plan.snap.ids,todayTasks=tIds.map(function(id){return byId[id]}).filter(Boolean);
  var remF=rem.filter(function(t){return tIds.indexOf(t.id)<0}),datesF=dates.filter(function(d){return d>t0});
  var fut=fit(remF,datesF,cap),need=null;
  if(fut.over.length)need=needHours(remF,datesF,plan.hrs);
  res.tasks=tasks;res.today=todayTasks;res.todayActive=dates[0]===t0;res.future=fut.days.filter(function(d){return d.items.length});res.over=fut.over;res.need=need;res.shift=plan.shift&&plan.shift.d===t0?plan.shift:null;res.done=tasks.filter(function(t){return isDone(plan,t)}).length;
  return res}
function markWeakDone(){
  var p=readPlan();if(!p)return;var c=compute(p);if(c.expired||!c.tasks)return;
  var ids=(p.snap&&p.snap.ids)||[],t=null;
  for(var i=0;i<c.tasks.length;i++){var x=c.tasks[i];if((x.kind==="weak"||x.kind==="review")&&!isDone(p,x)&&ids.indexOf(x.id)>=0){t=x;break}}
  if(t){p.done[t.id]=1;savePlan(p)}}

/* ============ halaman progres: peta kelemahan ============ */
var K_TAB="skd-pg-tab";
function curTab(){var t=LS.get(K_TAB,"peta");return t==="target"||t==="rencana"||t==="analisis"?t:"peta"}
function pc(p){return Math.round(p*100)}
function lvl(p){return p==null?"na":p<.6?"lo":p<.8?"mid":"ok"}
function hasLesson(id){try{return!!lessonById(id)}catch(e){return false}}
function openAxis(id){var b=$('.nav-btn[data-view="belajar"]');if(b)b.click();setTimeout(function(){try{if(typeof window.__openLesson==="function")window.__openLesson(id)}catch(e){}},90)}
function logTotal(e){var t=0;GK.forEach(function(g){if(e.mx[g]>0)t+=Math.round(e.sc[g]/e.mx[g]*FULL[g])});return t}
function heroCard(){
  var T=targets(),sumT=0,sumL=0,all=true,rows="",log=readLog();
  GK.forEach(function(g){var ys=series(g),l=ys.length?ys[ys.length-1]:null;sumT+=T[g];if(l==null)all=false;else sumL+=l;
    var d="";if(l!=null&&log.length>=2&&log[0].mx[g]>0){var f0=Math.round(log[0].sc[g]/log[0].mx[g]*FULL[g]),df=l-f0;if(df)d='<em class="pg-dl '+(df>0?"up":"dn")+'">'+(df>0?"+":"")+df+'</em>'}
    var pg=l==null?0:clamp(Math.round(l/Math.max(T[g],1)*100),0,100);
    rows+='<div class="pg-mini pg-m-'+g+'"><span>'+GN[g]+'</span><b>'+(l==null?"-":l)+d+'</b><small>target '+T[g]+'</small><i class="pg-mb" aria-hidden="true"><u style="width:'+pg+'%"></u></i></div>'});
  var plan=readPlan(),left=null;
  if(plan){try{var c=compute(plan);if(!c.expired)left=c.left}catch(e){}}
  var p=all?clamp(Math.round(sumL/Math.max(sumT,1)*100),0,100):0;
  var gain="";if(all&&log.length>=2){var dd=logTotal(log[log.length-1])-logTotal(log[0]);if(dd)gain='<p class="pg-gain '+(dd>0?"up":"dn")+'">'+(dd>0?"Naik ":"Turun ")+Math.abs(dd)+" poin sejak tryout pertamamu</p>"}
  return'<div class="bp-hero"><div class="pg-hl"><div><span class="pg-k">Skor tryout terakhir</span><div class="pg-big"><b>'+(all?sumL:"-")+'</b><small>dari target '+sumT+'</small></div></div>'+(left!=null?'<span class="bp-chip pg-hc">H-'+left+' ujian</span>':"")+'</div>'
   +'<div class="pg-bar" role="img" aria-label="Skor '+p+' persen dari target total"><i style="width:'+p+'%"></i></div>'+gain+'<div class="pg-minis">'+rows+'</div>'
   +(all?"":'<p class="pg-hint">Skor total muncul setelah tryout lengkap pertamamu.</p>')+'</div>'}
function segHtml(t){
  var tabs=[["peta","Peta"],["target","Target"],["rencana","Rencana"],["analisis","Analisis"]];
  return'<div class="pg-seg" role="tablist" aria-label="Bagian progres">'+tabs.map(function(x){return'<button type="button" role="tab" class="pg-tab'+(x[0]===t?" is-on":"")+'" data-pgtab="'+x[0]+'" aria-selected="'+(x[0]===t?"true":"false")+'">'+x[1]+'</button>'}).join("")+'</div>'}
function mapCard(){
  var R=radar(),any=false,h="",foc=[];
  GK.forEach(function(g){
    var pts=0,mx=0,tiles="";
    AX[g].forEach(function(a){
      var v=R[a[0]],has=!!v&&v[1]>0,p=has?v[0]/v[1]:null,rel=!!v&&v[1]>=MINDATA;
      if(has){pts+=v[0];mx+=v[1];any=true}
      if(rel&&p<.8)foc.push({id:a[0],name:a[1],p:p});
      tiles+='<button type="button" class="pm-t '+lvl(p)+(has&&!rel?" thin":"")+'" data-pm="'+a[0]+'"'+(hasLesson(a[0])?"":" disabled")+' aria-label="'+esc(a[1])+', '+(has?pc(p)+" persen benar"+(rel?"":", data masih sedikit"):"belum ada data")+'. Buka materi"><b>'+(has?pc(p)+"%":"-")+'</b><span>'+esc(a[1])+'</span><small>'+(has?v[1]+" soal":"belum ada")+'</small></button>'});
    var gp=mx?pts/mx:null;
    h+='<div class="pm-g"><div class="pm-gh"><h4>'+GN[g]+'</h4><span class="bp-gap '+lvl(gp)+'">'+(gp==null?"Belum ada data":pc(gp)+"%")+'</span></div><div class="pm-grid">'+tiles+'</div></div>'});
  foc.sort(function(a,b){return a.p-b.p});foc=foc.slice(0,3);
  var fh=foc.length?'<div class="pm-foc"><span>Fokus dulu</span>'+foc.map(function(f){return'<button type="button" class="pm-chip" data-pm="'+f.id+'">'+esc(f.name)+" "+pc(f.p)+"%</button>"}).join("")+'</div>':"";
  var sub=any?"Warna menunjukkan persen jawaban benar per topik. Ketuk satu kotak untuk membuka materinya.":"Belum ada data. Kerjakan tryout atau latihan soal, lalu peta ini terisi otomatis.";
  return'<div class="bp-card pm-card"><div class="bp-top"><h3 class="bp-t">Peta kelemahan</h3></div><p class="bp-sub">'+sub+'</p>'+fh+h
   +'<div class="pm-leg" aria-hidden="true"><span><i class="lo"></i>Di bawah 60%</span><span><i class="mid"></i>60 sampai 79%</span><span><i class="ok"></i>80% ke atas</span><span><i class="thin"></i>Data sedikit</span></div></div>'}
function paneHtml(t){return t==="target"?targetCard():t==="rencana"?planCard():t==="analisis"?analisisHtml():'<div id="pgRadar"></div>'+weakCard()}

/* ============ render ============ */
var panel=null,ui={edit:false,err:""},tmr=0;
function queue(){clearTimeout(tmr);tmr=setTimeout(render,80)}
function mount(){
  if(panel&&document.body.contains(panel))return true;
  var p=document.getElementById("bpPanel");if(!p)return false;
  panel=p;return true}
function spark(ys){
  if(ys.length<2)return"";var w=64,h=22,mn=Math.min.apply(null,ys),mx=Math.max.apply(null,ys),sp=Math.max(1,mx-mn);
  var pts=ys.map(function(y,i){return(i*(w-4)/(ys.length-1)+2).toFixed(1)+","+(h-3-(y-mn)/sp*(h-6)).toFixed(1)}).join(" ");
  return'<svg class="bp-spark" viewBox="0 0 '+w+" "+h+'" role="img" aria-label="Tren '+ys.length+' tryout terakhir"><polyline points="'+pts+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
function weakCard(){
  var A=analyze(),S=null,h="";
  if(A.weak||A.wb.length)S=pickSet();
  if(A.weak){
    var nm=GN[A.weak.g],pc=Math.round(A.weak.p*100),ax=S.axes.map(function(a){return a.name}).slice(0,3),cls=pc<60?"lo":pc<80?"mid":"ok";
    h='<div class="bp-top"><h3 class="bp-t">Titik lemah: '+nm+'</h3><span class="bp-chip">'+S.items.length+' soal</span></div>'
     +'<p class="bp-sub">Skor radar '+nm+' paling rendah. Latihan ini memuat '+(S.items.length-S.nWB)+' soal baru'+(ax.length?' dari '+esc(ax.length>1?ax.slice(0,-1).join(", ")+" dan "+ax[ax.length-1]:ax[0]):"")+(S.nWB?', ditambah '+S.nWB+' soal dari Buku Salah.':".")+'</p>'
     +'<div class="bp-gauge"><b>'+pc+'%</b><div class="bp-bar" role="img" aria-label="Skor radar '+nm+' '+pc+' persen"><i class="'+cls+'" style="width:'+pc+'%"></i></div></div>'
     +'<button type="button" class="bp-btn pri wide" id="bpWeak">Latih titik lemah</button>'}
  else if(A.wb.length&&S&&S.items.length){
    h='<div class="bp-top"><h3 class="bp-t">Titik lemah</h3><span class="bp-chip">'+S.items.length+' soal</span></div><p class="bp-sub">Radar belum punya cukup data, jadi latihan ini diambil dari Buku Salah. Kerjakan satu tryout untuk mengisi radar.</p><button type="button" class="bp-btn pri wide" id="bpWeak">Latih dari Buku Salah</button>'}
  else h='<div class="bp-top"><h3 class="bp-t">Titik lemah</h3></div><p class="bp-sub">Belum ada data. Kerjakan satu tryout atau beberapa latihan soal, lalu tombol ini menyusun latihan dari subtes dengan skor radar terendah.</p><button type="button" class="bp-btn wide" id="bpWeak" disabled>Latih titik lemah</button>';
  return'<div class="bp-card bp-weak">'+h+'<p class="bp-note" id="bpWeakMsg" role="status" aria-live="polite"></p></div>'}
function targetCard(){
  var T=targets(),rows="",sumT=0,sumP=0,allData=true,log=readLog();
  GK.forEach(function(g){
    var ys=series(g),last=ys.length?ys[ys.length-1]:null,pr=predict(ys),pn=pr?clamp(Math.round(pr.next),0,FULL[g]):null,tg=T[g],am=ambang(g);
    sumT+=tg;var ref=pn!=null?pn:last;if(ref==null)allData=false;else sumP+=ref;
    var gap=last==null?null:tg-last,cls="na",gtxt="Belum ada data";
    if(gap!=null){if(gap<=0){cls="ok";gtxt="Tercapai"}else{cls=gap<=Math.round(FULL[g]*.08)?"mid":"lo";gtxt="Kurang "+gap}}
    var msg="";
    if(last==null)msg="Kerjakan tryout lengkap (110 soal) agar skor per subtes tercatat.";
    else if(!pr)msg="Prediksi muncul setelah 3 tryout lengkap. Baru "+ys.length+" tercatat.";
    else{
      var sl=pr.slope,verdict=pn>=tg?"<b>Prediksi tercapai</b>":"<b>Prediksi belum tercapai</b>";
      var trend=Math.abs(sl)<.5?"tren datar":sl>0?"naik sekitar "+sl.toFixed(1)+" poin per tryout":"turun sekitar "+Math.abs(sl).toFixed(1)+" poin per tryout";
      var eta=sl>=.5&&last<tg?", perkiraan "+Math.min(20,Math.ceil((tg-last)/sl))+" tryout lagi":"";
      msg=verdict+": tryout berikutnya sekitar "+pn+", "+trend+eta+"."}
    if(am!=null&&last!=null&&last<am)msg+=" <b>Di bawah ambang "+am+".</b>";
    else if(am!=null)msg+=(msg?" ":"")+"Ambang "+am+".";
    var pct=last==null?0:clamp(Math.round(last/Math.max(tg,1)*100),0,100);
    rows+='<div class="bp-row"><span class="bp-g">'+GN[g]+'</span><div class="bp-mid"><div class="bp-now"><b>'+(last==null?"-":last)+'</b><span>skor terakhir</span><span class="bp-gap '+cls+'">'+gtxt+'</span></div><div class="bp-bar" role="img" aria-label="'+GN[g]+' '+pct+' persen dari target"><i class="'+(cls==="na"?"":cls)+'" style="width:'+pct+'%"></i></div>'+spark(ys)+'</div>'
      +'<div class="bp-tin"><input class="bp-in" type="number" inputmode="numeric" min="0" max="'+FULL[g]+'" step="5" value="'+tg+'" data-tg="'+g+'" aria-label="Target '+GN[g]+', maksimal '+FULL[g]+'"><small>target</small></div><p class="bp-msg">'+msg+'</p></div>'});
  var sum=allData?'<div class="bp-sum"><span>Prediksi total <b>'+sumP+'</b> dari target <b>'+sumT+'</b></span><span class="bp-gap '+(sumP>=sumT?"ok":sumT-sumP<=40?"mid":"lo")+'">'+(sumP>=sumT?"Di jalur":"Kurang "+(sumT-sumP))+'</span></div>':'<div class="bp-sum"><span>Total target <b>'+sumT+'</b> dari 550</span></div>';
  return'<div class="bp-card"><div class="bp-top"><h3 class="bp-t">Target skor per subtes</h3><span class="bp-chip">'+(log.length?"Dari "+Math.min(5,log.length)+" tryout":"Belum ada tryout")+'</span></div><p class="bp-sub">Isi target tiap subtes. Selisih dihitung dari skor tryout terakhir, prediksi dari tren 5 tryout terakhir.</p><div class="bp-rows">'+rows+'</div>'+sum+'<p class="bp-note">Skor dinormalkan ke skala penuh (TWK 150, TIU 175, TKP 225).</p></div>'}
function taskRow(plan,t,showGo){
  var d=isDone(plan,t),meta=t.kind==="materi"?GN[t.g]+" · "+t.min+" menit":t.kind==="tryout"?"110 soal · 100 menit":t.min+" menit";
  var ttl=t.kind==="materi"?"Materi: "+t.title:t.title;
  return'<li class="bp-task'+(d?" done":"")+'"><label class="bp-ck"><input type="checkbox" data-done="'+esc(t.id)+'"'+(d?" checked":"")+(t.auto?" disabled":"")+' aria-label="Tandai selesai: '+esc(ttl)+'"><span aria-hidden="true"></span></label><div class="bp-tx"><b>'+esc(ttl)+'</b><small>'+esc(meta)+(t.auto?" · otomatis selesai":"")+'</small></div>'+(showGo&&!d?'<button type="button" class="bp-btn sm" data-go="'+esc(t.id)+'">Mulai</button>':"")+'</li>'}
function formHtml(plan){
  var t0=today(),min=addDays(t0,1),ex=plan?plan.exam:"",hrs=plan?plan.hrs:2,days=plan?plan.days:[1,1,1,1,1,1,1];
  var names=[["Sen",1],["Sel",2],["Rab",3],["Kam",4],["Jum",5],["Sab",6],["Min",0]];
  return'<div class="bp-form"><label class="bp-l">Tanggal ujian<input type="date" class="bp-in" id="bpExam" min="'+min+'" value="'+esc(ex)+'"></label>'
   +'<div class="bp-l"><span id="bpHrL">Jam belajar per hari</span><div class="bp-step" role="group" aria-labelledby="bpHrL"><button type="button" data-hr="-.5" aria-label="Kurangi 30 menit">&minus;</button><output id="bpHr" data-v="'+hrs+'" aria-live="polite">'+hrs+' jam</output><button type="button" data-hr=".5" aria-label="Tambah 30 menit">+</button></div></div>'
   +'<div class="bp-l"><span id="bpDayL">Hari belajar</span><div class="bp-days" role="group" aria-labelledby="bpDayL">'+names.map(function(n){return'<button type="button" data-wd="'+n[1]+'" aria-pressed="'+(days[n[1]]?"true":"false")+'">'+n[0]+'</button>'}).join("")+'</div></div>'
   +(ui.err?'<p class="bp-err" role="alert">'+esc(ui.err)+'</p>':"")
   +'<div class="bp-foot"><button type="button" class="bp-btn pri" id="bpSave">'+(plan?"Simpan perubahan":"Buat rencana")+'</button>'+(plan?'<button type="button" class="bp-btn" id="bpCancel">Batal</button>':"")+'</div></div>'}
function planCard(){
  var plan=readPlan(),h="";
  if(!plan||ui.edit){
    h='<div class="bp-top"><h3 class="bp-t">Rencana belajar harian</h3></div><p class="bp-sub">Isi tanggal ujian dan jam belajarmu. Materi dan tryout dibagi otomatis ke tiap hari, dan jadwal bergeser sendiri kalau ada hari yang terlewat.</p>'+formHtml(plan)}
  else{
    var c=compute(plan);
    if(c.expired){h='<div class="bp-top"><h3 class="bp-t">Rencana belajar harian</h3></div><p class="bp-empty">Tanggal ujian ('+esc(fmt(plan.exam,{day:"numeric",month:"long",year:"numeric"}))+') sudah lewat. Atur tanggal ujian yang baru untuk membuat rencana lagi.</p><div class="bp-foot"><button type="button" class="bp-btn pri" id="bpEdit">Atur ulang</button><button type="button" class="bp-btn" id="bpDel">Hapus rencana</button></div>'}
    else{
      var tot=c.tasks.length,pc=tot?Math.round(c.done/tot*100):0,nd=plan.days.filter(Boolean).length;
      h='<div class="bp-top"><h3 class="bp-t">Rencana belajar harian</h3><span class="bp-chip">H-'+c.left+'</span></div>'
       +'<p class="bp-sub">Ujian '+esc(fmt(plan.exam,{weekday:"long",day:"numeric",month:"long",year:"numeric"}))+' · '+plan.hrs+' jam per hari · '+nd+' hari per minggu</p>'
       +'<div class="bp-gauge"><b>'+pc+'%</b><div class="bp-bar" role="img" aria-label="Kemajuan rencana '+pc+' persen"><i style="width:'+pc+'%"></i></div></div><p class="bp-note">'+c.done+' dari '+tot+' tugas selesai</p>';
      if(c.shift)h+='<p class="bp-ban">Ada <b>'+c.shift.n+' tugas</b> dari '+esc(fmt(c.shift.from))+' yang belum selesai. Jadwal sudah digeser otomatis ke hari-hari berikutnya.</p>';
      if(c.over.length)h+='<p class="bp-ban warn">Waktu belum cukup untuk '+c.over.length+' tugas terakhir sebelum ujian. '+(c.need?'Naikkan jam belajar jadi sekitar <b>'+c.need+' jam per hari</b> atau tambah hari belajar.':'Tambah hari belajar atau majukan target materi, karena jam per hari saja tidak cukup.')+'</p>';
      h+='<h4 class="bp-day">Hari ini · '+esc(fmt(c.t0))+'</h4>';
      if(!c.todayActive)h+='<p class="bp-empty">Hari ini hari istirahat di jadwalmu. Kalau mau tetap belajar, buka tab Peta lalu pilih Latih titik lemah.</p>';
      else if(!c.today.length)h+='<p class="bp-empty">Semua tugas dalam rencana sudah selesai. Pertahankan dengan Titik Lemah dan ulangi tryout.</p>';
      else{var dn=c.today.filter(function(t){return isDone(plan,t)}).length;h+='<ul class="bp-list">'+c.today.map(function(t){return taskRow(plan,t,true)}).join("")+'</ul><p class="bp-note">'+(dn===c.today.length?"Semua tugas hari ini beres.":dn+" dari "+c.today.length+" tugas hari ini selesai.")+'</p>'}
      if(c.future.length)h+='<details class="bp-more"><summary>Jadwal hari-hari berikutnya</summary><div class="bp-up">'+c.future.slice(0,7).map(function(d){return'<div><b>'+esc(fmt(d.date))+'</b><span>'+d.items.map(function(t){return esc(t.title)}).join(", ")+' ('+d.used+' menit)</span></div>'}).join("")+(c.future.length>7?'<div><b>...</b><span>'+(c.future.length-7)+' hari lagi di jadwal</span></div>':"")+'</div></details>';
      h+='<div class="bp-foot"><button type="button" class="bp-btn sm" id="bpEdit">Ubah rencana</button><button type="button" class="bp-btn sm" id="bpDel">Hapus</button></div>'}}
  return'<div class="bp-card bp-plan">'+h+'</div>'}
function unlocked(){try{return typeof window.__pdKode==="function"&&!!window.__pdKode()}catch(e){return false}}
var PGN=null,PGBUSY=false;function fillCount(){var e=document.getElementById("pgCount");if(!e||PGN===null||PGN<10)return;e.textContent="Gabung "+PGN.toLocaleString("id-ID")+" pejuang yang pantau kemajuannya lewat Progres";e.hidden=false}function loadCount(){if(PGN!==null){fillCount();return}if(PGBUSY)return;PGBUSY=true;try{var c=JSON.parse(sessionStorage.getItem("pg-n")||"null");if(c&&Date.now()-c.t<6e5&&typeof c.n==="number"){PGN=c.n;PGBUSY=false;fillCount();return}}catch(e){}var ac=typeof AbortController==="function"?new AbortController():null;if(ac)setTimeout(function(){ac.abort()},6000);fetch("https://script.google.com/macros/s/AKfycbw8SKcG2Ian7RSR7uLAM-ZiOycwEjajdWQIdV_4citklG-0vGBUAPoPnnppaQ9Qcs5qtA/exec?a=jumlah",{cache:"no-store",signal:ac?ac.signal:undefined}).then(function(r){return r.json()}).then(function(j){PGBUSY=false;if(j&&j.ok&&typeof j.jumlah==="number"){PGN=j.jumlah;try{sessionStorage.setItem("pg-n",JSON.stringify({n:PGN,t:Date.now()}))}catch(e){}fillCount()}}).catch(function(){PGBUSY=false})}
function lockHtml(){
  var wait=false;try{wait=typeof window.__pdPending==="function"&&window.__pdPending()}catch(e){}
  var ic='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  if(wait)return'<div class="bp-card pg-lock"><span class="pg-lic">'+ic+'</span><h3 class="bp-t">Menunggu verifikasi</h3><p class="bp-sub">Bukti pembayaranmu sedang dicek. Begitu kode keluar, Progres langsung aktif di perangkat ini.</p><button type="button" class="bp-btn pri wide" data-pd>Cek status</button></div>';
  return'<div class="bp-card pg-lock"><span class="pg-lic">'+ic+'</span><h3 class="bp-t">Aktifkan Progres</h3><p class="bp-sub">Pantau kemajuanmu dengan jelas, lalu bawa ke perangkat mana pun.</p>'
   +'<ul class="pg-perk"><li>Peta kelemahan per subtes dan titik lemah</li><li>Target skor per subtes dengan prediksi dari tren tryout</li><li>Rencana belajar harian yang bergeser otomatis</li><li>Prediksi skor hari H dan peluang lolos, plus grafik tren per subtes</li><li>Analisis kecepatan dan jenis kesalahan, serta posisimu di antara peserta lain</li><li>Rekap mingguan untuk dibagikan dan laporan progres PDF</li><li>Simulator lolos ambang SKD, riwayat tryout, lencana, dan kalender aktivitas</li><li>Profil belajar yang bisa kamu personalisasi</li><li>Kode permanen untuk pindah progres antara HP dan komputer</li></ul>'
   +'<div class="pg-why"><b>Ini bukan bayaran belajar.</b> Semua materi, soal, tryout, dan pembahasan tetap gratis. Rp5.000 adalah sumbangan kecil untuk membantu biaya sewa cloud dan server yang menyimpan progresmu, supaya bisa dipindah antar HP dan komputer.</div><div class="pg-price"><b>Rp5.000</b><span>sekali bayar, tanpa langganan</span></div><p class="pg-count" id="pgCount" hidden></p>'
   +'<button type="button" class="bp-btn pri wide" data-pd>Aktifkan Progres</button><button type="button" class="pg-link" data-pd data-pdtab="terima">Sudah punya kode? Pulihkan</button></div>'+previewHtml()+predPreviewHtml()+trendPreviewHtml()+errPreviewHtml()+rankPreviewHtml()+sharePreviewHtml()+simPreviewHtml()+histPreviewHtml()+badgePreviewHtml()+kodePreviewHtml()}
function sampleRadar(){
  var D=[["Nasionalisme",.72],["Integritas",.45],["Bela Negara",.58],["Pancasila",.9],["UUD 1945",.66],["NKRI",.84],["Bhinneka",.78],["B. Indonesia",.52]],N=D.length,cx=200,cy=150,R=100;
  function pt(i,r){var a=-Math.PI/2+i*2*Math.PI/N;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]}
  var h='<svg viewBox="0 0 400 310" role="img" aria-label="Contoh radar chart kelemahan TWK">';
  [.25,.5,.75,1].forEach(function(f){h+='<polygon points="'+D.map(function(d,i){return pt(i,R*f).map(function(v){return v.toFixed(1)}).join(",")}).join(" ")+'" fill="none" stroke="currentColor" stroke-opacity=".18"/>'});
  D.forEach(function(d,i){var q=pt(i,R);h+='<line x1="'+cx+'" y1="'+cy+'" x2="'+q[0].toFixed(1)+'" y2="'+q[1].toFixed(1)+'" stroke="currentColor" stroke-opacity=".14"/>'});
  h+='<polygon points="'+D.map(function(d,i){return pt(i,R*d[1]).map(function(v){return v.toFixed(1)}).join(",")}).join(" ")+'" fill="#35A7A9" fill-opacity=".22" stroke="#1F7F82" stroke-width="2" stroke-linejoin="round"/>';
  D.forEach(function(d,i){var q=pt(i,R*d[1]);h+='<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="3.5" fill="#1F7F82"/>';
    var l=pt(i,R+22),c=d[1]<.6?"#A32A22":d[1]<.8?"#7A5200":"#0F6B3A",anc=l[0]<cx-8?"end":l[0]>cx+8?"start":"middle";
    h+='<text x="'+l[0].toFixed(1)+'" y="'+(l[1]-2).toFixed(1)+'" text-anchor="'+anc+'" font-size="11" font-weight="700" fill="currentColor">'+D[i][0]+'</text><text x="'+l[0].toFixed(1)+'" y="'+(l[1]+11).toFixed(1)+'" text-anchor="'+anc+'" font-size="11" font-weight="800" fill="'+c+'">'+Math.round(d[1]*100)+'%</text>'});
  return h+'</svg>'}
function previewHtml(){
  return'<div class="bp-card pg-prev"><div class="bp-top"><h3 class="bp-t">Contoh peta kelemahan</h3><span class="bp-chip">Contoh</span></div><p class="bp-sub">Seperti ini tampilan petamu setelah Progres aktif. Makin jauh titik dari tengah, makin kuat topiknya.</p>'
   +'<div class="pg-pt" aria-hidden="true"><span class="on">TWK</span><span>TIU</span><span>TKP</span></div><div class="pg-pfig">'+sampleRadar()+'</div>'
   +'<p class="bp-note">Angka di atas hanya contoh. Peta aslimu terisi dari tryout dan latihan soal yang kamu kerjakan, lengkap dengan prioritas topik yang perlu dilatih.</p></div>'}
function pvCard(t,sub,body,note){return'<div class="bp-card pg-prev"><div class="bp-top"><h3 class="bp-t">'+t+'</h3><span class="bp-chip">Contoh</span></div><p class="bp-sub">'+sub+'</p><div aria-hidden="true">'+body+'</div><p class="bp-note">'+note+'</p></div>'}
function simPreviewHtml(){
  var R=[["TWK","98 / 65","ok","Aman +33"],["TIU","82 / 80","mid","Tipis +2"],["TKP","150 / 166","lo","Kurang 16"]];
  return pvCard("Contoh simulator kelulusan","Skor tryoutmu dibandingkan ambang SKD per subtes, jadi kamu tahu persis mana yang masih kurang.",'<div class="pgx-rows">'+R.map(function(r){return'<div class="pgx-r"><b>'+r[0]+'</b><span>'+r[1]+'</span><i class="pgx-b '+r[2]+'">'+r[3]+'</i></div>'}).join("")+'</div>',"Angka hanya contoh. Simulator aslimu memakai skor tryout terakhir dan bisa dipilih untuk formasi Umum, Cum laude, atau Disabilitas/Papua.")}
function histPreviewHtml(){
  var V=[318,342,335,371,390],W=320,H=120,st=(W-12)/V.length,bw=30,b=V.map(function(v,i){var h=Math.round(v/550*(H-34)),x=6+i*st+(st-bw)/2;return'<rect class="pgx-bar'+(i===V.length-1?" now":"")+'" x="'+x.toFixed(1)+'" y="'+(H-16-h)+'" width="'+bw+'" height="'+h+'" rx="6"/><text class="pgx-bv" x="'+(x+bw/2)+'" y="'+(H-20-h)+'" text-anchor="middle">'+v+'</text><text class="pgx-bl" x="'+(x+bw/2)+'" y="'+(H-3)+'" text-anchor="middle">P'+(i+1)+'</text>'}).join("");
  return pvCard("Contoh riwayat tryout","Lihat skor naik dari paket ke paket, lengkap dengan skor terbaik dan rata-ratamu.",'<svg class="pgx-hist" viewBox="0 0 '+W+' '+H+'">'+b+'</svg>',"Angka hanya contoh. Grafik aslimu terisi dari tryout yang kamu selesaikan.")}
function badgePreviewHtml(){
  var c="",i,l=[0,1,2,3,1,0,0,2,3,1,0,0,1,3,2,1,0,0,2,1,3,1,0,1,2,3,1,0,0,1,2,3,3,1,2];
  for(i=0;i<l.length;i++)c+='<i class="pgx-c l'+l[i]+'"></i>';
  var B=[["\ud83d\udd25","Streak 7 hari",1],["\ud83c\udfaf","Tryout pertama",1],["\ud83d\udcaa","500 soal",0],["\ud83d\ude80","Skor 400+",0]];
  return pvCard("Contoh kalender aktivitas dan lencana","Konsistensi belajarmu tampak jelas, dan tiap pencapaian membuka lencana baru.",'<div class="pgx-heat">'+c+'</div><div class="pgx-bdg">'+B.map(function(b){return'<div class="pgx-bd'+(b[2]?" on":"")+'"><span>'+b[0]+'</span><b>'+b[1]+'</b><small>'+(b[2]?"Didapat":"Terkunci")+'</small></div>'}).join("")+'</div>',"Hanya contoh. Kalender dan lencanamu terisi dari aktivitas belajar aslimu.")}
function pgRows(R){return'<div class="pgx-rows">'+R.map(function(r){return'<div class="pgx-r"><b>'+r[0]+'</b><span>'+r[1]+'</span><i class="pgx-b '+r[2]+'">'+r[3]+'</i></div>'}).join("")+'</div>'}
function predPreviewHtml(){
  var b='<div class="pg3p-est"><b>412</b><small>rentang 389 sampai 435 dari 550</small></div>'+pgRows([["TWK","~118 / 65","ok","Berpeluang lolos"],["TIU","~104 / 80","ok","Berpeluang lolos"],["TKP","~190 / 166","mid","Tipis"]])+'<div class="pg3p-prob"><b>78%</b><span>perkiraan peluang melewati semua ambang. Masih tipis, fokuskan latihan ke TKP.</span></div>';
  return pvCard("Contoh prediksi hari H","Estimasi skor di hari ujian dan peluang lolos, dihitung dari tren tryoutmu.",b,"Angka hanya contoh. Prediksi aslimu muncul setelah minimal 3 tryout lengkap dan makin akurat seiring bertambahnya tryout.")}
function trendPreviewHtml(){
  var V=[96,101,99,108,112,118],W=320,H=96,px=26,F=150,th=65,tg=130;
  var Y=function(v){return(H-8-v/F*(H-16)).toFixed(1)},X=function(i){return(px+i*(W-px-10)/(V.length-1)).toFixed(1)};
  var sv='<svg viewBox="0 0 '+W+' '+H+'" class="pg3p-s"><line x1="'+px+'" x2="'+(W-4)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="currentColor" opacity=".25"/><line x1="'+px+'" x2="'+(W-4)+'" y1="'+Y(th)+'" y2="'+Y(th)+'" stroke="currentColor" stroke-dasharray="4 3" stroke-width="1.6"/><text x="2" y="'+(+Y(th)+3)+'" font-size="8" fill="currentColor">'+th+'</text><line x1="'+px+'" x2="'+(W-4)+'" y1="'+Y(tg)+'" y2="'+Y(tg)+'" stroke="#E69725" stroke-dasharray="2 3" stroke-width="1.8"/><text x="2" y="'+(+Y(tg)+3)+'" font-size="8" fill="#E69725">'+tg+'</text><polyline fill="none" stroke="#35A7A9" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="'+V.map(function(v,i){return X(i)+","+Y(v)}).join(" ")+'"/>'+V.map(function(v,i){return'<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="3.6" fill="#35A7A9" stroke="#fff" stroke-width="1.5"/>'}).join("")+'</svg>';
  var b='<div class="pg3p-ch"><h4><span style="color:#35A7A9">TWK</span><small>terakhir 118 dari 150</small></h4>'+sv+'</div><div class="pg3p-lg"><span><i style="border-top-style:dashed"></i>Ambang</span><span><i style="border-color:#E69725;border-top-style:dotted"></i>Target</span></div>';
  return pvCard("Contoh tren per subtes","Grafik skor TWK, TIU, dan TKP dari tryout ke tryout, lengkap dengan garis ambang dan targetmu.",b,"Angka hanya contoh. Grafik aslimu terisi dari 8 tryout terakhir yang kamu selesaikan.")}
function errPreviewHtml(){
  var E=[["Terburu-buru",6,"#F59E0B"],["Kena jebakan",9,"#7F63C4"],["Konsep atau bingung",14,"#E5484D"],["Tidak terjawab",3,"#8D96A3"]];
  var b=pgRows([["TWK","48 detik per soal","ok","Aman"],["TIU","71 detik per soal","mid","Pas-pasan"],["TKP","39 detik per soal","ok","Aman"]])+'<div class="pg3p-stk">'+E.map(function(e){return'<i style="flex:'+e[1]+';background:'+e[2]+'"></i>'}).join("")+'</div><div class="pg3p-lg">'+E.map(function(e){return'<span><i style="border-color:'+e[2]+'"></i>'+e[0]+' '+e[1]+'</span>'}).join("")+'</div><div class="pg3p-tip"><b>Yang paling sering: Konsep atau bingung</b><p>Banyak salah setelah berpikir lama. Konsepnya belum kuat, buka materi topik yang lemah di Peta.</p></div>';
  return pvCard("Contoh kecepatan dan jenis kesalahan","Kamu tahu salahnya karena terburu-buru, kena jebakan, atau memang belum paham, dan berapa detik rata-rata per soal.",b,"Angka hanya contoh. Datanya diambil dari waktu pengerjaan tiap soal di tryoutmu.")}
function rankPreviewHtml(){
  var b='<div class="pg3p-prob"><b>82%</b><span>posisi terbaikmu: lebih tinggi dari 82% peserta lain di satu paket.</span></div>'+pgRows([["Paket 1","#9 dari 52","ok","Lebih tinggi dari 85%"],["Paket 3","#21 dari 64","mid","Lebih tinggi dari 68%"],["Paket Acak","#7 dari 40","ok","Lebih tinggi dari 85%"]]);
  return pvCard("Contoh posisi di antara peserta","Lihat kamu unggul dari berapa persen peserta lain di tiap paket tryout yang sudah kamu kerjakan.",b,"Angka hanya contoh. Posisi aslimu diambil dari ranking Arena.")}
function sharePreviewHtml(){
  var b='<div class="pg3p-share"><div class="pg3p-card"><small>REKAP MINGGUAN</small><b>Saku CPNS</b><div class="pg3p-grid"><span><small>Soal</small><b>126</b></span><span><small>Hari aktif</small><b>5 / 7</b></span><span><small>Tryout</small><b>2</b></span><span><small>Streak</small><b>6 hari</b></span></div></div><div class="pg3p-btns"><span class="pri">Bagikan rekap mingguan</span><span>Simpan laporan PDF</span></div></div>';
  return pvCard("Contoh rekap mingguan dan laporan PDF","Kartu rekap untuk story atau WhatsApp, dan laporan progres lengkap yang bisa disimpan sebagai PDF.",b,"Hanya contoh. Rekapmu terisi dari aktivitas dan skor tryout aslimu.")}
function kodePreviewHtml(){
  var ph='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
      pc='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8 20h8M12 16.5V20"/></svg>';
  return'<div class="bp-card pg-prev pg-kp"><div class="bp-top"><h3 class="bp-t">Contoh kode pindah progres</h3><span class="bp-chip">Contoh</span></div><p class="bp-sub">Setelah aktif kamu dapat satu kode permanen. Pakai kode yang sama untuk memindahkan progres ke perangkat mana pun, kapan pun.</p>'
   +'<div class="pg-flow" aria-hidden="true"><div class="pg-dev">'+ph+'<span>HP</span></div><div class="pg-arr"><i></i><small>kode</small></div><div class="pg-dev">'+pc+'<span>Komputer</span></div></div>'
   +'<div class="pg-code" aria-label="Contoh kode: K7M2 9QXA"><small>Kode permanenmu</small><b>K7M2 9QXA</b></div>'
   +'<div class="pg-tabs2"><div><span class="pg-t2">1 · Simpan dari sini</span><p>Dipakai di perangkat yang progresnya mau dibawa. Progresmu dikirim ke server dan disimpan dengan kodemu.</p></div><div><span class="pg-t2">2 · Pulihkan di sini</span><p>Dipakai di perangkat tujuan. Masukkan kodemu, tekan Pulihkan, dan progres dari server digabung ke perangkat ini.</p></div></div><ol class="pg-st"><li>Di perangkat lama, buka tab <b>Simpan dari sini</b>, lalu tekan Simpan progres sekarang.</li><li>Di perangkat baru, buka tab <b>Pulihkan di sini</b>, masukkan kode, lalu tekan Pulihkan.</li><li>Progres tiba utuh. Data lama di perangkat itu tidak dihapus, hanya digabung.</li></ol>'
   +'<p class="bp-note">Kode di atas hanya contoh. Kodemu sendiri muncul setelah Progres aktif, tidak kedaluwarsa, dan bisa dipakai berulang kali. Simpan baik-baik, karena siapa pun yang punya kode bisa memulihkan progresmu.</p></div>'}
function syncBar(){
  var k="";try{k=window.__pdKode()}catch(e){}k=k?k.slice(0,4)+" "+k.slice(4):"";
  var sv="";try{var t=+localStorage.getItem("pd-saved-at")||0;if(t)sv='<small class="pg-sv">Terakhir disimpan '+esc(new Date(t).toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))+'</small>'}catch(e){}
  return'<div class="pg-sync"><div class="pg-sc"><span class="pg-k2"><i aria-hidden="true"></i>Progres aktif</span><b>'+esc(k)+'</b>'+sv+'</div><div class="pg-sb"><button type="button" class="bp-btn sm" data-pd data-pdtab="kirim">Simpan dari sini</button><button type="button" class="bp-btn sm" data-pd data-pdtab="terima">Pulihkan di sini</button></div></div>'}
function hideAbout(on){try{document.querySelectorAll("aside.ab").forEach(function(e){e.style.display=on?"none":""})}catch(x){}}
function render(){
  try{var ae=document.activeElement;if(ui.pp&&panel&&document.body.contains(panel)&&ae&&panel.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName))return}catch(e){}
  hideAbout(unlocked());
  if(!mount())return;
  if(!unlocked()){panel.innerHTML=lockHtml();loadCount();return}
  try{var t=curTab();panel.innerHTML=personCard()+heroCard()+syncBar()+segHtml(t)+'<div class="pg-pane" role="tabpanel">'+paneHtml(t)+'</div>'}catch(e){panel.innerHTML="";return}
  bind();try{bindPers();bindAn()}catch(e){}try{if(window.__rdrMount)window.__rdrMount()}catch(e){}}

/* ============ event ============ */
function bind(){
  panel.querySelectorAll("[data-pgtab]").forEach(function(b){b.onclick=function(){LS.set(K_TAB,b.dataset.pgtab);render()}});
  panel.querySelectorAll("[data-pm]").forEach(function(b){b.onclick=function(){openAxis(b.dataset.pm)}});
  var w=$("#bpWeak",panel);if(w)w.onclick=startWeak;
  panel.querySelectorAll("[data-tg]").forEach(function(i){i.onchange=function(){setTarget(i.dataset.tg,i.value);queue()}});
  var ex=$("#bpExam",panel);
  if(ex){
    panel.querySelectorAll("[data-hr]").forEach(function(b){b.onclick=function(){var o=$("#bpHr",panel),v=clamp((+o.dataset.v||2)+parseFloat(b.dataset.hr),.5,8);o.dataset.v=v;o.textContent=v+" jam"}});
    panel.querySelectorAll("[data-wd]").forEach(function(b){b.onclick=function(){b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true")}});
    $("#bpSave",panel).onclick=savePlanForm;var cn=$("#bpCancel",panel);if(cn)cn.onclick=function(){ui.edit=false;ui.err="";render()}}
  var ed=$("#bpEdit",panel);if(ed)ed.onclick=function(){ui.edit=true;ui.err="";render()};
  var dl=$("#bpDel",panel);if(dl)dl.onclick=function(){if(window.confirm("Hapus rencana belajar ini? Progres materi dan tryout tidak ikut terhapus.")){try{localStorage.removeItem(K_PLAN)}catch(e){}ui.edit=false;render()}};
  panel.querySelectorAll("[data-done]").forEach(function(c){c.onchange=function(){var p=readPlan();if(!p)return;if(c.checked)p.done[c.dataset.done]=1;else delete p.done[c.dataset.done];savePlan(p);render()}});
  panel.querySelectorAll("[data-go]").forEach(function(b){b.onclick=function(){goTask(b.dataset.go)}})}
function savePlanForm(){
  var exam=$("#bpExam",panel).value,t0=today(),hrs=+$("#bpHr",panel).dataset.v||2,days=[0,0,0,0,0,0,0];
  panel.querySelectorAll("[data-wd]").forEach(function(b){days[+b.dataset.wd]=b.getAttribute("aria-pressed")==="true"?1:0});
  var err="";
  if(!validDate(exam))err="Isi tanggal ujian dulu.";
  else if(diffDays(t0,exam)<1)err="Tanggal ujian harus setelah hari ini.";
  else if(!days.some(Boolean))err="Pilih minimal satu hari belajar.";
  else if(!activeDates({exam:exam,days:days},t0).length)err="Tidak ada hari belajar sebelum tanggal ujian. Tambah hari belajar atau majukan tanggal ujian.";
  if(err){ui.err=err;render();return}
  var old=readPlan(),p={v:1,exam:exam,hrs:hrs,days:days,done:old?old.done:{},snap:null,shift:null,made:t0};
  savePlan(p);ui.edit=false;ui.err="";render()}
function goTask(id){
  var k=id.split(":")[0];
  if(k==="m"){var l=id.slice(2);openAxis(l)}
  else if(k==="w")startWeak();
  else{var b=$('.nav-btn[data-view="tryout"]');if(b)b.click()}}

/* ============ latihan titik lemah (overlay) ============ */
var ov=null,Z=null,lastFocus=null;
function say(t){var m=$("#bpWeakMsg");if(m)m.textContent=t||""}
function startWeak(){
  var S=pickSet();
  if(!S.items.length){say("Belum ada soal yang bisa disusun. Kerjakan tryout atau latihan soal dulu.");return}
  Z={items:S.items,i:0,ok:0,g:S.g,per:{},picked:false};
  if(!ov){
    ov=document.createElement("div");ov.id="tlOv";ov.hidden=true;ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Latihan titik lemah");
    ov.addEventListener("click",function(e){if(e.target===ov)closeQ()});
    document.body.appendChild(ov)}
  lastFocus=document.activeElement;ov.hidden=false;document.body.style.overflow="hidden";renderQ()}
function closeQ(){if(!ov)return;ov.hidden=true;document.body.style.overflow="";Z=null;if(lastFocus&&lastFocus.focus){try{lastFocus.focus()}catch(e){}}queue()}
function renderQ(){
  if(!Z)return;
  if(Z.i>=Z.items.length)return renderEnd();
  var x=Z.items[Z.i],n=Z.items.length,L="ABCDE";Z.picked=false;
  ov.innerHTML='<div class="tl-box"><div class="tl-hd"><b>Titik lemah'+(Z.g?" · "+GN[Z.g]:"")+'</b><span>'+(Z.i+1)+' dari '+n+'</span><button type="button" class="tl-x" id="tlX">Keluar</button></div>'
   +'<div class="tl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+Z.i+'"><i style="width:'+Math.round(Z.i/n*100)+'%"></i></div>'
   +'<span class="tl-tag">'+esc(ANAME[x.id]||GN[x.g]||"Soal")+(x.wb?" · dari Buku Salah":"")+'</span><div class="tl-q">'+x.q+'</div>'
   +'<div class="tl-opts">'+x.o.map(function(o,j){return'<button type="button" class="tl-o" data-j="'+j+'"><span class="l">'+L.charAt(j)+'</span><span class="t">'+o+'</span></button>'}).join("")+'</div><div id="tlFx"></div></div>';
  $("#tlX",ov).onclick=closeQ;
  ov.querySelectorAll(".tl-o").forEach(function(b){b.onclick=function(){pick(+b.dataset.j)}});
  var bx=$(".tl-box",ov);if(bx)bx.scrollTop=0;
  var f=$(".tl-o",ov);if(f)f.focus()}
function pick(j){
  if(!Z||Z.picked)return;Z.picked=true;
  var x=Z.items[Z.i],good=j===x.a,btns=ov.querySelectorAll(".tl-o"),L="ABCDE";
  btns.forEach(function(b,k){b.disabled=true;if(k===x.a)b.classList.add("ok");else if(k===j)b.classList.add("no")});
  if(good)Z.ok++;
  var P=Z.per[x.id]=Z.per[x.id]||[0,0];P[1]++;if(good)P[0]++;
  try{if(window.SKD_RADAR&&x.id)window.SKD_RADAR.feed([[x.id,good?5:0]])}catch(e){}
  try{if(window.WB){if(x.wb){if(good)window.WB.ok(x.k);else window.WB.bad(x.k)}else if(good)window.WB.ok(x.k);else window.WB.add({q:x.q,o:x.o,a:x.a,e:x.e,g:x.g},x.id)}}catch(e){}
  var last=Z.i+1>=Z.items.length;
  $("#tlFx",ov).innerHTML='<div class="tl-exp" role="status"><b>'+(good?"Benar.":"Belum tepat. Jawaban: "+L.charAt(x.a)+".")+'</b> '+(x.e||"")+'</div><div class="tl-foot"><button type="button" class="tl-btn pri" id="tlN">'+(last?"Lihat hasil":"Soal berikutnya")+'</button></div>';
  var nb=$("#tlN",ov);nb.onclick=function(){Z.i++;renderQ()};nb.focus()}
function renderEnd(){
  var n=Z.items.length,pc=Math.round(Z.ok/n*100),rows=Object.keys(Z.per).map(function(id){return[id,Z.per[id]]}).sort(function(a,b){return a[1][0]/a[1][1]-b[1][0]/b[1][1]});
  markWeakDone();
  var left=0;try{left=window.WB?window.WB.all().length:0}catch(e){}
  ov.innerHTML='<div class="tl-box"><div class="tl-hd"><b>Hasil latihan</b><button type="button" class="tl-x" id="tlX">Tutup</button></div><div class="tl-res"><h3>'+Z.ok+' dari '+n+' benar ('+pc+'%)</h3><p>'+(pc>=80?"Kuat. Titik lemah ini mulai tertutup.":pc>=60?"Cukup baik. Ulangi lagi untuk menaikkan skor radar.":"Masih perlu dilatih. Soal yang salah masuk ke Buku Salah.")+' Sisa Buku Salah: '+left+' soal.</p></div>'
   +'<ul class="tl-ax">'+rows.map(function(r){return'<li><span>'+esc(ANAME[r[0]]||r[0])+'</span><b>'+r[1][0]+'/'+r[1][1]+'</b></li>'}).join("")+'</ul>'
   +'<div class="tl-foot"><button type="button" class="tl-btn" id="tlAgain">Latih lagi</button><button type="button" class="tl-btn pri" id="tlDone">Selesai</button></div></div>';
  $("#tlX",ov).onclick=closeQ;$("#tlDone",ov).onclick=closeQ;
  $("#tlAgain",ov).onclick=function(){var keep=lastFocus;var S=pickSet();if(!S.items.length){closeQ();return}Z={items:S.items,i:0,ok:0,g:S.g,per:{},picked:false};lastFocus=keep;renderQ()};
  $("#tlDone",ov).focus()}
document.addEventListener("keydown",function(e){
  if(!ov||ov.hidden||!Z)return;
  if(e.key==="Escape"){closeQ();return}
  var k=e.key.toUpperCase(),i="ABCDE".indexOf(k);
  if(k.length===1&&i>=0&&Z.i<Z.items.length&&!Z.picked&&i<Z.items[Z.i].o.length){e.preventDefault();pick(i)}
  else if(e.key==="Enter"&&Z.picked){var nb=$("#tlN",ov);if(nb&&document.activeElement!==nb){e.preventDefault();nb.click()}}});

/* ============ personalisasi ============ */
var K_PERS="skd-pers",K_STK="skd-streak",K_NAMA="rk-nama";
function cleanTxt(v,n){return String(v||"").replace(/[\u0000-\u001f<>]/g," ").replace(/\s+/g," ").trim().slice(0,n)}
function userName(){try{var n=cleanTxt(localStorage.getItem(K_NAMA),20);return n.length>=2?n:""}catch(e){return""}}
function persGet(){var p=LS.get(K_PERS,null);p=p&&typeof p==="object"&&!Array.isArray(p)?p:{};return{goal:cleanTxt(p.goal,60),why:cleanTxt(p.why,120),av:cleanTxt(p.av,4),col:/^#[0-9A-Fa-f]{6}$/.test(p.col||"")?p.col:""}}
function stk(){var s=LS.get(K_STK,null);s=s&&typeof s==="object"&&!Array.isArray(s)?s:{};return{last:validDate(s.last)?s.last:"",n:+s.n||0,best:+s.best||0}}
function touchStreak(){try{var s=stk(),t=today();if(s.last===t)return;var d=s.last?diffDays(s.last,t):0;s.n=(s.last&&d===1)?s.n+1:1;s.last=t;s.best=Math.max(s.best,s.n);LS.set(K_STK,s)}catch(e){}}
function streakNow(){var s=stk();if(!s.last)return 0;var d=diffDays(s.last,today());return d>=0&&d<=1?s.n:0}
function todayN(){var d=LS.get("skd-day",null);return d&&d.d===today()?(+d.n||0):0}
function hrTarget(){var o=LS.get("skd-onb",null);return o&&o.hr>0?Math.round(+o.hr):0}
function sapa(){var h=new Date().getHours();return h<4?"Masih melek":h<11?"Selamat pagi":h<15?"Selamat siang":h<18?"Selamat sore":"Selamat malam"}
function accAll(){var R=radar(),pts=0,mx=0;Object.keys(R).forEach(function(id){var v=R[id];if(AGRP[id]&&v&&v[1]>0){pts+=v[0];mx+=v[1]}});return mx>=MINDATA?pts/mx:null}
function personSub(){var plan=readPlan(),bits=[];if(plan){try{var c=compute(plan);if(!c.expired&&c.left!=null)bits.push("H-"+c.left+" menuju ujian")}catch(e){}}var T=targets();bits.push("target total "+(T.twk+T.tiu+T.tkp));return bits.join(" \u00b7 ")}
function coach(nm){
  var who=nm||"Pejuang",R=radar(),have=[],lg=readLog(),t=todayN(),hr=hrTarget(),s=streakNow();
  GK.forEach(function(g){AX[g].forEach(function(a){var v=R[a[0]];if(v&&v[1]>=MINDATA)have.push({name:a[1],p:v[0]/v[1]})})});
  if(!have.length&&!lg.length&&!t)return"Belum ada data nih, "+who+". Kerjain satu tryout atau 10 soal dulu, nanti peta dan target lo terisi sendiri.";
  if(hr&&t<hr)return"Tinggal "+(hr-t)+" soal lagi buat nutup target hari ini, "+who+". Dikit lagi.";
  if(hr&&t>=hr&&s>=2)return"Target hari ini kelar dan streak lo "+s+" hari. Konsisten banget, "+who+".";
  if(lg.length>=2){var d=logTotal(lg[lg.length-1])-logTotal(lg[lg.length-2]);if(d>0)return"Skor tryout terakhir naik "+d+" poin dari sebelumnya. Pertahankan ritmenya, "+who+".";if(d<0)return"Skor tryout terakhir turun "+(-d)+" poin. Wajar kok, cek Buku Salah dulu baru ulang lagi."}
  if(have.length){have.sort(function(a,b){return a.p-b.p});var w=have[0];if(w.p<.8)return"Yang paling perlu dikejar sekarang "+w.name+" ("+pc(w.p)+"%). Satu sesi pendek hari ini udah ngebantu, "+who+"."}
  if(s>=3)return"Streak "+s+" hari, "+who+". Jangan sampai putus ya.";
  return"Topik yang udah dicoba aman di atas 80%. Lanjut perluas ke topik yang belum disentuh, "+who+"."}
function personCard(){
  var nm=userName(),P=persGet(),s=streakNow(),t=todayN(),hr=hrTarget(),lg=readLog(),acc=accAll();
  var dr=ui.dr||{nama:nm,goal:P.goal,why:P.why};
  var h='<section class="pp-card" aria-label="Profil belajarmu"><div class="pp-top"><span class="pp-av" aria-hidden="true"'+(P.col?' style="background:'+P.col+'"':'')+'>'+esc(P.av||(nm||"P").charAt(0).toUpperCase())+'</span><div class="pp-who"><span class="pp-eye">Ringkasan belajarmu</span><h2 class="pp-h">'+sapa()+", <em>"+esc(nm||"Pejuang CPNS")+'</em>!</h2><p class="pp-sub">'+esc(personSub())+'</p></div><button type="button" class="pp-edit" id="ppEdit" aria-expanded="'+(ui.pp?"true":"false")+'">'+(ui.pp?"Tutup":"Ubah")+'</button></div>';
  if(ui.pp){
    h+='<div class="pp-form"><label class="pp-lb">Nama panggilan<input class="pp-in" id="ppNama" maxlength="20" autocomplete="off" value="'+esc(dr.nama)+'" placeholder="Misalnya: jo"><small>Dipakai juga di ranking tryout. Kosongkan kalau mau anonim.</small></label>'
     +'<label class="pp-lb">Formasi atau instansi impian<input class="pp-in" id="ppGoal" maxlength="60" autocomplete="off" value="'+esc(dr.goal)+'" placeholder="Contoh: Analis Kebijakan, Kemendikdasmen"></label>'
     +'<label class="pp-lb">Alasan kamu belajar<input class="pp-in" id="ppWhy" maxlength="120" autocomplete="off" value="'+esc(dr.why)+'" placeholder="Contoh: Biar bisa bantu keluarga"><small>Muncul sebagai pengingat di kartu ini.</small></label>'
     +persExtra(dr,P)+'<p class="pp-err" id="ppErr" role="alert"></p><div class="pp-row"><button type="button" class="bp-btn pri sm" id="ppSave">Simpan</button><button type="button" class="bp-btn sm" id="ppCancel">Batal</button></div></div>'}
  h+='<div class="pp-stats"><div class="pp-st pp-s1"><span>Streak</span><b>'+s+'<small>hari</small></b></div><div class="pp-st pp-s2"><span>Hari ini</span><b>'+t+'<small>'+(hr?"/ "+hr+" soal":"soal")+'</small></b></div><div class="pp-st pp-s3"><span>Tryout</span><b>'+lg.length+'<small>selesai</small></b></div><div class="pp-st pp-s4"><span>Akurasi</span><b>'+(acc==null?"-":pc(acc)+"%")+'</b></div></div>';
  h+='<div class="pp-say"><span class="pp-ic" aria-hidden="true">\ud83d\udcac</span><div><b>'+(nm?"Buat "+esc(nm):"Buat kamu")+'</b><p>'+esc(coach(nm))+'</p>'+chipsHtml()+'</div></div>';
  if(P.goal||P.why){h+='<div class="pp-goal">'+(P.goal?'<p><span>Impian</span><b>'+esc(P.goal)+'</b></p>':"")+(P.why?'<blockquote>\u201c'+esc(P.why)+'\u201d</blockquote>':"")+'</div>'}
  else if(!ui.pp)h+='<button type="button" class="pp-link" id="ppSet">Tulis impian dan alasan belajarmu</button>';
  return h+"</section>"}
function savePers(){
  var g=function(id){var e=$(id,panel);return e?e.value:""},n=cleanTxt(g("#ppNama"),20),gl=cleanTxt(g("#ppGoal"),60),w=cleanTxt(g("#ppWhy"),120),er=$("#ppErr",panel);
  if(n&&n.length<2){if(er)er.textContent="Nama minimal 2 huruf.";return}
  try{if(n)localStorage.setItem(K_NAMA,n);else localStorage.removeItem(K_NAMA)}catch(e){}
  var d2=ui.dr||{},o0=persGet();LS.set(K_PERS,{goal:gl,why:w,av:cleanTxt(d2.av!=null?d2.av:o0.av,4),col:d2.col!=null?d2.col:o0.col});saveHr(g("#ppHr"));ui.pp=false;ui.dr=null;render()}
function bindPers(){
  var e=$("#ppEdit",panel);if(e)e.onclick=function(){ui.pp=!ui.pp;ui.dr=null;ui.ppf=ui.pp;render()};
  var st=$("#ppSet",panel);if(st)st.onclick=function(){ui.pp=true;ui.dr=null;ui.ppf=true;render()};
  var c=$("#ppCancel",panel);if(c)c.onclick=function(){ui.pp=false;ui.dr=null;render()};
  var sv=$("#ppSave",panel);if(sv)sv.onclick=savePers;
  panel.querySelectorAll(".pp-in").forEach(function(i){
    i.addEventListener("input",function(){ui.dr=grabDr()});
    i.addEventListener("keydown",function(ev){if(ev.key==="Enter"){ev.preventDefault();savePers()}})});
  if(ui.pp&&ui.ppf){ui.ppf=false;var f=$("#ppNama",panel);if(f){try{f.focus()}catch(x){}}}}
window.addEventListener("skd-radar",function(){touchStreak();logAct()});
if(todayN()>0){touchStreak();logAct()}


/* ============ analisis + personalisasi lanjutan ============ */
var K_ACT="skd-actlog",K_PROF="skd-pg-prof";
var PROFS=[["cpns","Umum"],["cumlaude","Cum laude / diaspora"],["disabilitas","Disabilitas / Papua"]];
var AVS=["","\ud83c\udfaf","\ud83d\ude80","\ud83d\udcda","\ud83e\udd89","\ud83d\udd25","\u2b50"],COLS=["#F6D77A","#BFE3F5","#FDE0DC","#CDEFDD","#E1D7F7"];
function actLog(){var a=LS.get(K_ACT,{});return a&&typeof a==="object"&&!Array.isArray(a)?a:{}}
function logAct(){try{var n=todayN();if(n<=0)return;var a=actLog(),t=today();if(a[t]===n)return;a[t]=n;var ks=Object.keys(a).sort();while(ks.length>70)delete a[ks.shift()];LS.set(K_ACT,a)}catch(e){}}
function profPick(){var p=LS.get(K_PROF,"cpns");return PROFS.some(function(x){return x[0]===p})?p:"cpns"}
function profData(){var P=window.SKD_PROF||{},k=profPick(),d=P[k]||P.cpns||{},t=d.t||{twk:65,tiu:80,tkp:166},o={};GK.forEach(function(g){var v=+t[g];if(k==="cpns"){var am=ambang(g);if(am!=null)v=am}o[g]=isNaN(v)?0:v});return{k:k,t:o,cum:+d.cum||0}}
function saveHr(v){var n=Math.round(+v);if(v===""||!(n>=0&&n<=300))return;var o=LS.get("skd-onb",null);if(!o||typeof o!=="object"||Array.isArray(o))return;o.hr=n;LS.set("skd-onb",o)}
function grabDr(){var o=ui.dr||{},v=function(id){var e=$(id,panel);return e?e.value:""};return{nama:v("#ppNama"),goal:v("#ppGoal"),why:v("#ppWhy"),hr:v("#ppHr"),av:o.av,col:o.col}}
function persExtra(dr,P){
  var av=dr.av!=null?dr.av:P.av,col=dr.col!=null?dr.col:P.col,hr=dr.hr!=null?dr.hr:(hrTarget()||"");
  return'<div class="pp-lb"><span>Avatar</span><div class="pgx-chips">'+AVS.map(function(x){return'<button type="button" class="pgx-av'+(x===av?" on":"")+'" data-av="'+x+'" aria-label="Avatar '+(x||"huruf")+'">'+(x||"Aa")+'</button>'}).join("")+'</div><div class="pgx-chips">'+COLS.map(function(c){return'<button type="button" class="pgx-col'+(c===col?" on":"")+'" data-col="'+c+'" style="background:'+c+'" aria-label="Warna avatar"></button>'}).join("")+'</div></div>'
   +'<label class="pp-lb">Target soal per hari<input class="pp-in" id="ppHr" type="number" min="0" max="300" step="5" inputmode="numeric" value="'+esc(hr)+'" placeholder="Contoh: 30"><small>Dipakai untuk bar target harian dan pesan penyemangat.</small></label>'}
function chipsHtml(){
  var R=radar(),w=null;
  GK.forEach(function(g){AX[g].forEach(function(a){var v=R[a[0]];if(v&&v[1]>=MINDATA&&hasLesson(a[0])){var p=v[0]/v[1];if(p<.8&&(!w||p<w.p))w={id:a[0],name:a[1],p:p}}})});
  return'<div class="pgx-chips pgx-act">'+(w?'<button type="button" class="pm-chip" data-pm="'+w.id+'">Buka materi '+esc(w.name)+'</button>':"")+'<button type="button" class="pm-chip" data-act="weak">Latih titik lemah</button><button type="button" class="pm-chip" data-act="share">Bagikan ringkasan</button></div><p class="bp-note" id="pgxMsg" role="status" aria-live="polite"></p>'}
function summaryTxt(){var lg=readLog(),a=accAll();return"Progres belajar SKD "+(userName()||"aku")+": streak "+streakNow()+" hari, "+lg.length+" tryout"+(lg.length?", skor terakhir "+logTotal(lg[lg.length-1])+"/550":"")+(a!=null?", akurasi "+pc(a)+"%":"")+". Belajar bareng di Saku CPNS."}
function shareSum(){
  var m=$("#pgxMsg",panel),x=summaryTxt(),f=function(t){if(m)m.textContent=t};
  if(navigator.share){navigator.share({text:x}).catch(function(){})}
  else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(x).then(function(){f("Ringkasan disalin, tinggal tempel ke WhatsApp.")},function(){f(x)})}else f(x)}
function simCard(){
  var pf=profData(),log=readLog(),chips='<div class="pgx-chips">'+PROFS.map(function(x){return'<button type="button" class="pm-chip pgx-pf'+(x[0]===pf.k?" on":"")+'" data-pf="'+x[0]+'" aria-pressed="'+(x[0]===pf.k)+'">'+x[1]+'</button>'}).join("")+'</div>';
  var head='<div class="bp-top"><h3 class="bp-t">Simulator kelulusan</h3><span class="bp-chip">vs ambang SKD</span></div><p class="bp-sub">Skor tryout terakhirmu dibandingkan ambang batas. Pilih jenis formasimu.</p>'+chips;
  if(!log.length)return'<div class="bp-card">'+head+'<p class="bp-empty">Selesaikan satu tryout lengkap, lalu simulator ini langsung menghitung posisimu.</p></div>';
  var rows="",ok=true,tot=0,short=null;
  GK.forEach(function(g){var ys=series(g),l=ys.length?ys[ys.length-1]:0,th=pf.t[g];tot+=l;
    if(!th){rows+='<div class="pgx-r"><b>'+GN[g]+'</b><span>'+l+'</span><i class="pgx-b na">tanpa ambang</i></div>';return}
    var gp=l-th,tip=gp>=0&&gp<=Math.round(FULL[g]*.05);if(gp<0){ok=false;if(!short||gp<short.gp)short={g:g,gp:gp}}
    rows+='<div class="pgx-r"><b>'+GN[g]+'</b><span>'+l+' / '+th+'</span><i class="pgx-b '+(gp<0?"lo":tip?"mid":"ok")+'">'+(gp<0?"Kurang "+(-gp):tip?"Tipis +"+gp:"Aman +"+gp)+'</i></div>'});
  if(pf.cum){var cg=tot-pf.cum;if(cg<0)ok=false;rows+='<div class="pgx-r"><b>Total</b><span>'+tot+' / '+pf.cum+'</span><i class="pgx-b '+(cg<0?"lo":"ok")+'">'+(cg<0?"Kurang "+(-cg):"Aman +"+cg)+'</i></div>'}
  var avg=0,l3=log.slice(-3);l3.forEach(function(e){avg+=logTotal(e)});avg=Math.round(avg/l3.length);
  var tx=ok?"Skor tryout terakhirmu sudah di atas semua ambang. Jaga konsistensi, jangan tipis-tipis."+(short?"":""):"Belum lolos ambang. Paling jauh di "+GN[short.g]+", kurang "+(-short.gp)+" poin.";
  return'<div class="bp-card">'+head+'<div class="pgx-rows">'+rows+'</div><div class="pp-say"><span class="pp-ic" aria-hidden="true">'+(ok?"\u2705":"\ud83d\udea7")+'</span><div><b>'+(ok?"Di jalur lolos":"Masih ada yang dikejar")+'</b><p>'+tx+' Rata-rata '+l3.length+' tryout terakhir: '+avg+' dari 550.</p></div></div><p class="bp-note">Ambang dari Kepmenpan RB 674/2026. Selalu cek pengumuman resmi MenPANRB dan BKN.</p></div>'}
function histCard(){
  var log=readLog().slice(-8);if(!log.length)return"";
  var W=320,H=120,n=log.length,st=(W-12)/n,bw=Math.min(30,st-8),tot=log.map(logTotal),best=Math.max.apply(null,tot),av=Math.round(tot.reduce(function(a,b){return a+b},0)/n);
  var bars=tot.map(function(v,i){var bh=Math.max(3,Math.round(v/550*(H-34))),x=6+i*st+(st-bw)/2;return'<rect class="pgx-bar'+(i===n-1?" now":"")+'" x="'+x.toFixed(1)+'" y="'+(H-16-bh)+'" width="'+bw.toFixed(1)+'" height="'+bh+'" rx="6"/><text class="pgx-bv" x="'+(x+bw/2).toFixed(1)+'" y="'+(H-20-bh)+'" text-anchor="middle">'+v+'</text><text class="pgx-bl" x="'+(x+bw/2).toFixed(1)+'" y="'+(H-3)+'" text-anchor="middle">P'+esc(log[i].pk||"?")+'</text>'}).join("");
  return'<div class="bp-card"><div class="bp-top"><h3 class="bp-t">Riwayat tryout</h3><span class="bp-chip">'+n+' terakhir</span></div><div class="pp-stats"><div class="pp-st pp-s1"><span>Terbaik</span><b>'+best+'</b></div><div class="pp-st pp-s2"><span>Rata-rata</span><b>'+av+'</b></div></div><svg class="pgx-hist" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Grafik skor total '+n+' tryout terakhir">'+bars+'</svg><p class="bp-note">Skor total dari 550. P menunjukkan nomor paket.</p></div>'}
function actCard(){
  var a=actLog(),t=today(),cells="",tot=0,dy=0;
  for(var i=34;i>=0;i--){var d=addDays(t,-i),n=+a[d]||0;tot+=n;if(n)dy++;cells+='<i class="pgx-c l'+(n>=30?3:n>=10?2:n>0?1:0)+'" title="'+esc(fmt(d))+": "+n+' soal"></i>'}
  return'<div class="bp-card"><div class="bp-top"><h3 class="bp-t">Kalender aktivitas</h3><span class="bp-chip">5 minggu</span></div><p class="bp-sub">'+(dy?dy+" hari aktif, "+tot+" soal dikerjakan.":"Kotak ini terisi tiap hari kamu mengerjakan soal, mulai dari sekarang.")+'</p><div class="pgx-heat" aria-hidden="true">'+cells+'</div><div class="pm-leg" aria-hidden="true"><span><i class="pgx-c l0"></i>0</span><span><i class="pgx-c l1"></i>1+</span><span><i class="pgx-c l2"></i>10+</span><span><i class="pgx-c l3"></i>30+</span></div></div>'}
function badgeCard(){
  var R=radar(),tot=0;Object.keys(R).forEach(function(id){if(AGRP[id]&&R[id])tot+=R[id][1]||0});
  var s=stk(),lg=readLog(),bt=0,ac=accAll();lg.forEach(function(e){bt=Math.max(bt,logTotal(e))});
  var B=[["\ud83d\udd25","Streak 3 hari",s.best>=3],["\ud83c\udf1f","Streak 7 hari",s.best>=7],["\ud83c\udfc5","Streak 14 hari",s.best>=14],["\u270f\ufe0f","100 soal",tot>=100],["\ud83d\udcaa","500 soal",tot>=500],["\ud83c\udfaf","Tryout pertama",lg.length>=1],["\ud83c\udfc6","5 tryout",lg.length>=5],["\ud83d\udcc8","Akurasi 80%",ac!=null&&ac>=.8],["\ud83d\ude80","Skor 400+",bt>=400],["\ud83d\uddd3\ufe0f","Punya rencana",!!readPlan()]],c=B.filter(function(b){return b[2]}).length;
  return'<div class="bp-card"><div class="bp-top"><h3 class="bp-t">Lencana</h3><span class="bp-chip">'+c+" dari "+B.length+'</span></div><div class="pgx-bdg">'+B.map(function(b){return'<div class="pgx-bd'+(b[2]?" on":"")+'"><span aria-hidden="true">'+b[0]+'</span><b>'+b[1]+'</b><small>'+(b[2]?"Didapat":"Terkunci")+'</small></div>'}).join("")+'</div></div>'}
function analisisHtml(){return simCard()+histCard()+actCard()+badgeCard()}
function bindAn(){
  panel.querySelectorAll("[data-act]").forEach(function(b){b.onclick=function(){if(b.dataset.act==="share")shareSum();else startWeak()}});
  panel.querySelectorAll("[data-pf]").forEach(function(b){b.onclick=function(){LS.set(K_PROF,b.dataset.pf);render()}});
  panel.querySelectorAll("[data-av]").forEach(function(b){b.onclick=function(){ui.dr=grabDr();ui.dr.av=b.dataset.av;render()}});
  panel.querySelectorAll("[data-col]").forEach(function(b){b.onclick=function(){ui.dr=grabDr();ui.dr.col=b.dataset.col;render()}})}

/* ============ pemicu render ============ */
window.SKD_PLAN={log:logTryout,markWeakDone:markWeakDone,openWeak:startWeak,refresh:queue};
window.addEventListener("skd-radar",queue);window.addEventListener("skd-pd-change",queue);
window.addEventListener("focus",queue);
window.addEventListener("pageshow",queue);
window.addEventListener("storage",queue);
document.addEventListener("visibilitychange",function(){if(!document.hidden)queue()});
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest('.nav-btn[data-view="progres"],.nav-btn[data-view="belajar"],.brand'))queue()});
try{backfill()}catch(e){}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render);else render();
setTimeout(render,600);
})();
}catch(e){setTimeout(function(){throw e})}
