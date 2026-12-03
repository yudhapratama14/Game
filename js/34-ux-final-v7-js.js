/* ===== ux-final-v7-js ===== */
try{
(function(){try{var R=document.documentElement;var PD=function(){try{return typeof window.__pdKode==="function"&&!!window.__pdKode()}catch(e){return false}};
var mark=function(){R.classList.toggle("free-user",!PD())};mark();
var P=document.getElementById("peta");if(P&&!document.getElementById("promoEnd")){var w=document.createElement("div");w.id="promoEnd";var t=[].slice.call(P.querySelectorAll(".card")).filter(function(c){return/Target 450/.test(c.textContent)})[0];
["#kopiHome","#kopiThanks","a.bk-line"].forEach(function(s){var e=P.querySelector(s);if(e)w.appendChild(e)});
if(w.children.length){var mk=P.querySelector(".mk-row");if(mk&&mk.parentNode)mk.parentNode.insertBefore(w,mk.nextSibling);else if(t&&t.parentNode)t.parentNode.insertBefore(w,t.nextSibling);else P.appendChild(w)}}
var autoMin=function(){if(innerWidth>=900)return;var m=document.querySelector(".mkm"),L=document.getElementById("lesson");if(!m||!L||L.hidden)return;try{if(sessionStorage.getItem("mkm-auto"))return;sessionStorage.setItem("mkm-auto","1")}catch(e){return}var b=m.querySelector(".mkm-min");if(b)b.click()};
document.addEventListener("click",function(){setTimeout(function(){mark();autoMin()},600)},true)}catch(e){console.error(e)}})();
}catch(e){setTimeout(function(){throw e})}
