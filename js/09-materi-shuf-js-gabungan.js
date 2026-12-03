/* ===== (tanpa id) ===== */
try{
document.addEventListener("click",function(e){if(e.target.closest(".nav-btn,.sg-bar,.l-search,.sg-quick button")){try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}}});
}catch(e){setTimeout(function(){throw e})}

/* ===== materi-shuf-js ===== */
try{
(function(){if(typeof QZ==="undefined")return;var skip=/^(Pernyataan|Semua (jawaban )?(benar|salah)|Tidak ada (jawaban|kesimpulan)|[A-E] dan [A-E] )/i,let_=/\b(opsi|pilihan|jawaban)\s+[A-E]\b/i;function h(s){var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)>>>0}return x}Object.keys(QZ).forEach(function(k){if(!Array.isArray(QZ[k]))return;QZ[k].forEach(function(it){if(!it||typeof it!=="object"||!Array.isArray(it.o)||it._sh||typeof it.q!=="string")return;it._sh=1;var a=+it.a;if(!(a>=0&&a<it.o.length)||it.o.length<4)return;if(it.o.some(function(t){return typeof t!=="string"||skip.test(t)||/^[\d.,%\s\/÷×x+\-=]{1,14}$/.test(t)})||let_.test(it.q+" "+(it.e||""))||/(?:^|\s)[A-E]\.\s|(?:^|\s)[A-E]\s+[✓✗]|\(\s*[A-E]\s+benar\s*\)|[Jj]awaban(?:nya)?\s*:?\s*[A-E]\b|[Oo]psi\s+[A-E]\b|(?:^|[\s(;,])[A-E]\s+[a-z]/.test(String(it.e||"").replace(/<[^>]+>/g," ").replace(/\s+/g," ")))return;var seed=h(it.q),ix=it.o.map(function(_,i){return i});for(var i=ix.length-1;i>0;i--){seed=Math.imul(seed^seed>>>15,2246822507)+1013904223>>>0;var j=seed%(i+1);var t=ix[i];ix[i]=ix[j];ix[j]=t}it.o=ix.map(function(i){return it.o[i]});it.a=ix.indexOf(a)})})})();
}catch(e){setTimeout(function(){throw e})}

/* ===== ux-prog ===== */
try{
(function(){var b=document.createElement("div");b.id="uxProg";b.setAttribute("aria-hidden","true");document.body.appendChild(b);var t=0;function u(){t=0;var d=document.documentElement,m=d.scrollHeight-innerHeight;b.style.width=(m>0?Math.min(100,scrollY/m*100):0)+"%"}addEventListener("scroll",function(){if(!t)t=requestAnimationFrame(u)},{passive:true});u()})();
}catch(e){setTimeout(function(){throw e})}

/* ===== (tanpa id) ===== */
try{
(function(){var b=document.querySelector(".brand");if(!b)return;b.style.cursor="pointer";b.setAttribute("role","link");b.setAttribute("tabindex","0");b.setAttribute("aria-label","Saku CPNS, kembali ke beranda");function home(){try{var l=document.getElementById("lesson");if(l&&!l.hidden&&typeof closeLessonNow==="function")closeLessonNow()}catch(e){}var n=document.querySelector('.nav-btn[data-view="belajar"]');if(n)n.click();window.scrollTo({top:0,behavior:"smooth"})}b.addEventListener("click",home);b.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();home()}})})();
}catch(e){setTimeout(function(){throw e})}
