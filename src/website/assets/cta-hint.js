(function(){
  var SEL=['#agesOpenBtn','#openPallavaHistory','#cave1BuildOpen','#cave2BuildOpen','#cave3BuildOpen','a[href="./vr/index.htm"]','a[href="vr/index.htm"]','#three-d a.btn.primary','.mamandur-pass-teaser a.btn.primary'];
  var HAND='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M13 3.5a2.2 2.2 0 0 1 4.4 0V14l1.2-.3a2 2 0 0 1 2.4 1.4l.2.6 1.1-.2a2 2 0 0 1 2.3 1.6l.1.5 1-.1a2 2 0 0 1 2.2 2V22c0 4.6-3.4 8.5-8.6 8.5h-2.2c-3 0-4.8-1.2-6.6-3.8L5 21.9a2 2 0 0 1 3-2.6l3 2.8V3.5z" fill="#fbf1e9" stroke="#8e6347" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  function add(el){ if(!el||el.getAttribute('data-cta-hint'))return; el.setAttribute('data-cta-hint','1'); el.classList.add('cta-hint');
    el.addEventListener('click',function(){el.classList.add('cta-seen');}); el.addEventListener('pointerenter',function(){el.classList.add('cta-paused');}); el.addEventListener('focus',function(){el.classList.add('cta-paused');}); }
  function run(){ SEL.forEach(function(s){ try{[].slice.call(document.querySelectorAll(s)).forEach(add);}catch(e){} }); }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
  window.addEventListener('load',function(){run();setTimeout(run,1500);});
})();
