/* ===== nav-tip-js ===== */
try{
(function(){var e=document.getElementById("navTip");if(!e)return;var T=["Sehari satu bab tapi konsisten, lebih ampuh daripada maraton semalam.","Habis baca materi, langsung kerjakan 5 soal biar nempel di kepala.","Pelajari soal yang salah, bukan cuma yang benar.","Ketemu soal yang bikin macet? Lompati dulu, balik lagi kalau waktu sisa.","Belajar 25 menit, istirahat 5 menit. Otak juga butuh napas.","Cek ulang satuan dan yang ditanya sebelum pilih jawaban."];var d=new Date,n=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);e.textContent=T[n%T.length]})();
}catch(e){setTimeout(function(){throw e})}
