/* ===== (tanpa id) ===== */
try{
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".sbt button");if(!b)return;setTimeout(function(){try{b.scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"})}catch(x){}},30)});
}catch(e){setTimeout(function(){throw e})}
