/* ===== (tanpa id) ===== */
try{
(function(){var b=document.getElementById("rfBtn");if(!b)return;var row=document.createElement("div");row.className="rf-row";document.body.insertBefore(row,document.body.firstChild);row.appendChild(b);b.addEventListener("click",function(){b.classList.add("is-spin");b.disabled=true;setTimeout(function(){location.reload()},250)})})();
}catch(e){setTimeout(function(){throw e})}
