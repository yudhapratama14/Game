/* ===== dbo-bawah-js ===== */
try{
(function(){try{
var L=document.getElementById("lesson"),S=document.getElementById("dboBtn");
if(!L||!S)return;
function put(){
  if(L.hidden||!L.children.length)return;
  var w=L.querySelector(":scope > .dbo-end");
  if(w&&L.lastElementChild===w)return;
  if(!w){w=document.createElement("div");w.className="dbo-end";var b=S.cloneNode(true);b.removeAttribute("id");w.appendChild(b)}
  L.appendChild(w)
}
new MutationObserver(put).observe(L,{childList:true,attributes:true,attributeFilter:["hidden"]});
put()
}catch(e){console.error(e)}})();
}catch(e){setTimeout(function(){throw e})}
