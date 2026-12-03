/* ===== theme-init ===== */
try{
(function(){try{var m=localStorage.getItem("saku-theme");if(m!=="dark"&&m!=="auto")m="light";var d=m==="dark"||m==="auto"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches;var r=document.documentElement;r.setAttribute("data-theme",d?"dark":"light");r.setAttribute("data-theme-pref",m);var tc=document.querySelector('meta[name="theme-color"]');if(tc)tc.setAttribute("content",d?"#060914":"#102C52")}catch(e){}})();
}catch(e){setTimeout(function(){throw e})}

/* ===== fs-init ===== */
try{
(function(){var K="skd-fs",L=[.9,1,1.1,1.2,1.3,1.4],R=document.documentElement;function get(){try{var v=parseFloat(localStorage.getItem(K));return L.indexOf(v)>-1?v:1}catch(e){return 1}}function apply(v){R.style.setProperty("--fs",String(v));R.setAttribute("data-fs",String(v))}window.__skdFs={levels:L,get,set:function(v){try{localStorage.setItem(K,String(v))}catch(e){}apply(v);window.__fsT=Date.now();try{window.dispatchEvent(new CustomEvent("skd-fs",{detail:v}))}catch(e){}},step:function(d){var i=Math.max(0,Math.min(L.length-1,L.indexOf(get())+d));this.set(L[i]);return L[i]}};apply(get())})();
}catch(e){setTimeout(function(){throw e})}

/* ===== rm-init ===== */
try{
(function(){var mq=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)");if(!mq)return;function fix(o){if(mq.matches&&o&&typeof o==="object"&&o.behavior==="smooth"){var c={};for(var k in o)c[k]=o[k];c.behavior="auto";return c}return o}["scrollTo","scroll","scrollBy"].forEach(function(n){var f=window[n];if(typeof f!=="function")return;window[n]=function(a){return typeof a==="object"&&a!==null?f.call(window,fix(a)):f.apply(window,arguments)}});["scrollIntoView","scrollTo","scroll","scrollBy"].forEach(function(n){var f=Element.prototype[n];if(typeof f!=="function")return;Element.prototype[n]=function(a){return typeof a==="object"&&a!==null?f.call(this,fix(a)):f.apply(this,arguments)}});var mo=null,t=0;function strip(){t=0;if(!mq.matches)return;document.querySelectorAll("svg animate,svg animateTransform,svg animateMotion,svg set").forEach(function(a){a.remove()})}function watch(){if(mo||!document.body)return;mo=new MutationObserver(function(){if(!t)t=setTimeout(strip,120)});mo.observe(document.body,{childList:true,subtree:true});strip()}function unwatch(){if(mo){mo.disconnect();mo=null}}function sync(){mq.matches?watch():unwatch()}if(mq.addEventListener)mq.addEventListener("change",sync);else if(mq.addListener)mq.addListener(sync);if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",sync);else sync()})();
}catch(e){setTimeout(function(){throw e})}
