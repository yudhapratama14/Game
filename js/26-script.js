/* ===== (tanpa id) ===== */
try{
(function(){var M={belajar:"Belajar",tryout:"Tryout",progres:"Progres"};function run(){document.querySelectorAll("#nav .nav-btn").forEach(function(b){var s=b.querySelector("span");if(!s||s.dataset.short)return;var full=s.textContent.trim();s.dataset.short=(b.dataset.view&&M[b.dataset.view])||(b.hasAttribute("data-kopi")?"Traktir":b.hasAttribute("data-pd")?"Pindah":full);if(!b.hasAttribute("aria-label"))b.setAttribute("aria-label",full)})}run();var l=document.querySelector("#nav .nav-list");if(l)new MutationObserver(run).observe(l,{childList:true})})();
}catch(e){setTimeout(function(){throw e})}
