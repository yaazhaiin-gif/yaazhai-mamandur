/* YAAZHAI VR loader — keeps the hotspot hint in the visitor's language (English / Tamil).
   Uses the same switch as the rest of the site (localStorage "yaazhai_lang" + the Tamil/English button). */
(function(){
  'use strict';
  var root=document.documentElement;
  function isTa(){
    try{ if(document.body&&document.body.classList.contains('tamil-mode')) return true; return localStorage.getItem('yaazhai_lang')==='ta'; }catch(e){ return false; }
  }
  function apply(){ root.classList.toggle('yz-ta',isTa()); }
  apply();
  ['yaazhai-language-change','yaazhai:language-changed','storage'].forEach(function(ev){ window.addEventListener(ev,function(){ setTimeout(apply,0); setTimeout(apply,120); }); });
  document.addEventListener('DOMContentLoaded',function(){
    apply();
    if(window.MutationObserver&&document.body) new MutationObserver(apply).observe(document.body,{attributes:true,attributeFilter:['class']});
  });
  window.addEventListener('load',apply);
})();
