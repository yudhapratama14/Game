/* ===== kp-v3-js ===== */
try{
(function(){
function rapih(ov){
  var isi=ov.querySelector("#kp-isi");if(!isi||isi.querySelector(".kp-claim"))return;
  var pc=isi.querySelector(".kp-pdfcek");if(!pc)return;
  var pro=isi.querySelector(".kp-pdfpromo"),hero=isi.querySelector(".kp-hero p");
  if(hero)hero.textContent="Materi dan soal gratis. Kalau kepake, traktir kopi biar gue terus nambah soal baru.";
  if(pro&&!isi.querySelector(".kp-nom3")){
    var t=document.createElement("div");t.className="kp-nom3";
    t.innerHTML='<span class="kt-h">Nominal bebas, nama lo tetap tampil di daftar</span><div class="kt-r"><i>Rp20rb = PDF TKP</i><i>Rp25rb = TKP + TIU</i></div>';
    pro.insertAdjacentElement("beforebegin",t)}
  var d=document.createElement("details");d.className="kp-claim";
  var sdh=false;try{sdh=localStorage.getItem("kopi-done")==="1"||!!localStorage.getItem("kopi-kode")}catch(_){}
  d.open=sdh;
  var sm=document.createElement("summary");sm.textContent="Udah pernah traktir? Ambil PDF-ku";
  var inn=document.createElement("div");inn.className="kp-claim-in";
  var kb=isi.querySelector(".kp-kodebox"),pm=isi.querySelector(".kp-pdfmsg");
  [kb,pc,pm].forEach(function(x){if(x)inn.appendChild(x)});
  d.appendChild(sm);d.appendChild(inn);
  (pro||isi).appendChild(d);
}
function pasang(){
  var ov=document.querySelector(".kp-ov");if(!ov)return setTimeout(pasang,300);
  new MutationObserver(function(){if(ov.classList.contains("is-open"))rapih(ov)}).observe(ov,{attributes:true,attributeFilter:["class"]});
  if(ov.classList.contains("is-open"))rapih(ov);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",pasang);else pasang();
})();
}catch(e){setTimeout(function(){throw e})}
