(function(){
  var HAND='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M13 3.5a2.2 2.2 0 0 1 4.4 0V14l1.2-.3a2 2 0 0 1 2.4 1.4l.2.6 1.1-.2a2 2 0 0 1 2.3 1.6l.1.5 1-.1a2 2 0 0 1 2.2 2V22c0 4.6-3.4 8.5-8.6 8.5h-2.2c-3 0-4.8-1.2-6.6-3.8L5 21.9a2 2 0 0 1 3-2.6l3 2.8V3.5z" fill="#fffaf6" stroke="#6d472e" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  function run(){
    var a=document.querySelector('#enter-vr a.btn.primary'); if(!a||a.__yzEnter) return; a.__yzEnter=true;
    a.setAttribute('data-cta-hint','1'); a.classList.remove('cta-hint','cta-seen','cta-paused'); a.classList.add('yz-enter-hint');
    var r1=document.createElement('span'); r1.className='yz-enter-ring'; var r2=document.createElement('span'); r2.className='yz-enter-ring b';
    var h=document.createElement('span'); h.className='yz-enter-hand'; h.innerHTML=HAND;
    [r1,r2,h].forEach(function(n){ n.setAttribute('aria-hidden','true'); n.setAttribute('data-lang-ignore','1'); a.appendChild(n); });
    a.addEventListener('click',function(){ a.classList.add('is-done'); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
  window.addEventListener('load',run);
})();
