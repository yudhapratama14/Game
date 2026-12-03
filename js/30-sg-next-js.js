/* ===== sg-next-js ===== */
try{
(function(){
function sync(root){try{
 root.querySelectorAll('.lc.materi').forEach(function(m){
  var grp=[].slice.call(m.querySelectorAll(':scope > .sgrp')),bar=m.querySelector(':scope > .sbt');
  if(!grp.length||!bar)return;
  var chips=[].slice.call(bar.querySelectorAll('button[data-sgi]'));
  grp.forEach(function(g,i){
   var old=g.querySelector(':scope > .sg-next');
   if(i>=grp.length-1||!chips[i+1]){if(old)old.remove();return}
   if(old)return;
   var d=document.createElement('div');d.className='sg-next';
   d.innerHTML='<button type="button" data-sgnext="'+(i+1)+'">Lanjut: '+chips[i+1].textContent.trim()+' <i>→</i></button><small>Bagian '+(i+1)+' dari '+grp.length+'</small>';
   g.appendChild(d)});
  var ec=m.nextElementSibling;
  if(ec&&ec.classList.contains('endcard')){var last=grp[grp.length-1];ec.style.display=last.hidden?'none':''}
 })}catch(e){}}
function all(){var l=document.getElementById('lesson');if(l)sync(l)}
document.addEventListener('click',function(e){
 var n=e.target.closest&&e.target.closest('[data-sgnext]');
 if(n){var m=n.closest('.lc.materi'),b=m&&m.querySelector('.sbt button[data-sgi="'+n.dataset.sgnext+'"]');
  if(b){b.click();var gi=m.querySelector('.sgrp[data-sgi="'+n.dataset.sgnext+'"]');var go=function(){try{if(gi)gi.scrollIntoView({block:'start',behavior:'instant'})}catch(x){if(gi)gi.scrollIntoView(true)}};go();requestAnimationFrame(go);setTimeout(go,120);setTimeout(function(){go();b.scrollIntoView({block:'nearest',inline:'center',behavior:'auto'})},400)}
  return}
 if(e.target.closest&&e.target.closest('.sbt button[data-sgi]'))setTimeout(all,0)});
var l=document.getElementById('lesson');
if(l){new MutationObserver(function(){all()}).observe(l,{childList:true,subtree:false});all()}
})();
}catch(e){setTimeout(function(){throw e})}
