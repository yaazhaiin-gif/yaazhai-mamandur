/* YAAZHAI — inscription slider gesture hint (Cave 1 + Cave 2).
   Shows a hand dragging a glowing handle along the slider so visitors learn they can slide it.
   It only draws an overlay; it never changes the slider value or any existing behaviour. */
(function(){
  'use strict';
  var HAND='<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true"><path d="M27 8c2.4 0 4 1.8 4 4v17l2-.6c2-.6 4 .4 4.6 2.2l.4 1.1 2.4-.7c1.9-.5 3.8.5 4.4 2.3l.3.9 2-.4c2-.4 3.8.9 4.1 2.8.8 5.1.2 9.4-1.7 13.3-1.7 3.4-4.6 5.9-8.4 7.3l-.5.2H27c-3.6-1.4-6.3-3.9-8.3-7.4l-6.4-11.3c-1-1.8-.4-3.9 1.3-4.9 1.6-1-.1-1.2 3.7.6l3.2 1.8V12c0-2.2 1.6-4 4-4z" fill="#fffaf6" stroke="#6d472e" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  var CAP='<span class="yz-eg-en">Slide to move through the record</span><span class="yz-eg-ta">பதிவில் நகர ஸ்லைடரை இழுக்கவும்</span>';
  var THUMB=16, CYCLE=3800, CYCLES=3;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setup(controls){
    var range=controls.querySelector('input[type="range"]');
    if(!range||controls.__yzEg) return; controls.__yzEg=true;

    var layer=document.createElement('div'); layer.className='yz-eg-layer'; layer.setAttribute('aria-hidden','true'); layer.setAttribute('data-lang-ignore','1');
    var trail=document.createElement('div'); trail.className='yz-eg-trail';
    var halo=document.createElement('div'); halo.className='yz-eg-halo-pos';
    var h1=document.createElement('i'); h1.className='yz-eg-halo'; var h2=document.createElement('i'); h2.className='yz-eg-halo b'; halo.appendChild(h1); halo.appendChild(h2);
    var halo2=halo;
    var knob=document.createElement('div'); knob.className='yz-eg-knob';
    var ghost=document.createElement('div'); ghost.className='yz-eg-ghost';
    var hand=document.createElement('div'); hand.className='yz-eg-hand'; hand.innerHTML=HAND;
    var cap=document.createElement('div'); cap.className='yz-eg-cap'; cap.innerHTML='<i>&#9664;</i>'+CAP+'<i>&#9654;</i>';
    layer.appendChild(trail); layer.appendChild(ghost); layer.appendChild(halo); layer.appendChild(knob); layer.appendChild(hand); layer.appendChild(cap);
    controls.appendChild(layer);

    var stopped=false, running=false, raf=0, cyc=0;

    function geom(){
      var cr=controls.getBoundingClientRect(), rr=range.getBoundingClientRect();
      return {x0:rr.left-cr.left+THUMB/2, x1:rr.left-cr.left+rr.width-THUMB/2, y:rr.top-cr.top+rr.height/2};
    }
    function thumbX(g){
      var min=Number(range.min||0), max=Number(range.max||100), v=Number(range.value||0);
      var f=max>min?(v-min)/(max-min):0; return g.x0+f*(g.x1-g.x0);
    }
    function placeHalo(){
      var g=geom(), x=thumbX(g);
      halo.style.transform='translate3d('+x+'px,'+g.y+'px,0)';
    }
    function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}

    function frame(now){
      if(stopped){return;}
      var t=(now-t0)/CYCLE;
      if(t>=1){ cyc++; if(cyc>=CYCLES){ finishDemo(); return; } t0=now; t=0; G=null; }
      if(!G||t<.01){ G=geom(); SX=thumbX(G); var mx=Number(range.max||100); EX=(Number(range.value||0)>=mx)?G.x0:G.x1; }
      var g=G, startX=SX, endX=EX;             // always slide toward the unexplored side
      var x;
      if(t<.14){ x=startX; hand.style.opacity=Math.min(1,t/.1); hand.classList.toggle('is-press',t>.08); trail.style.opacity=0; }
      else if(t<.84){ var p=ease((t-.14)/.7); x=startX+(endX-startX)*p; hand.classList.add('is-press'); trail.style.opacity=1; }
      else { x=endX; hand.classList.remove('is-press'); hand.style.opacity=Math.max(0,1-(t-.84)/.12); trail.style.opacity=0; }   // trail ends the instant the drag ends
      var left=Math.min(startX,x), w=Math.abs(x-startX);
      trail.style.transform='translate3d('+left+'px,'+g.y+'px,0)'; trail.style.width=w+'px';   // real width (no scaling) so the glow can never stretch past the handle
      trail.style.background=(endX>=startX)?'linear-gradient(90deg,rgba(188,140,104,0),#bc8c68 55%,#f2d3b4)':'linear-gradient(270deg,rgba(188,140,104,0),#bc8c68 55%,#f2d3b4)';
      var hw=hand.offsetWidth||46; hand.style.transform='translate3d('+(x-hw*27/64)+'px,'+(g.y-hw*8/64+3)+'px,0)';
      knob.style.transform='translate3d('+x+'px,'+g.y+'px,0) scale('+(hand.classList.contains('is-press')?1.12:1)+')'; knob.style.opacity=hand.style.opacity;
      raf=requestAnimationFrame(frame);
    }
    var t0=0, G=null, SX=0, EX=0;
    function finishDemo(){ cancelAnimationFrame(raf); running=false; trail.style.width='0px'; hand.style.opacity=0; ghost.style.opacity=0; knob.style.opacity=0; trail.style.opacity=0; cap.classList.remove('is-on'); }
    function start(){
      if(running||stopped) return; running=true; placeHalo();
      cap.classList.add('is-on');
      if(reduce){ setTimeout(function(){cap.classList.remove('is-on');},6000); return; }
      cyc=0; t0=performance.now(); raf=requestAnimationFrame(function(n){t0=n;frame(n);});
    }
    function stop(){
      if(stopped) return; stopped=true; cancelAnimationFrame(raf);
      layer.classList.add('is-off'); setTimeout(function(){ if(layer.parentNode) layer.parentNode.removeChild(layer); },600);
    }
    ['pointerdown','touchstart','mousedown','keydown','input','change'].forEach(function(ev){ range.addEventListener(ev,stop,{passive:true,once:true}); });
    controls.querySelectorAll('button').forEach(function(b){ b.addEventListener('click',stop,{once:true}); });

    range.addEventListener('input',placeHalo);
    window.addEventListener('resize',placeHalo);
    window.addEventListener('load',placeHalo);
    placeHalo();
    // re-measure once images/fonts settle (layout can shift after load)
    setTimeout(placeHalo,600); setTimeout(placeHalo,1800);

    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ start(); io.disconnect(); } }); },{threshold:.7});
      io.observe(controls);
    } else start();
  }

  function init(){ document.querySelectorAll('.epigraphy-controls').forEach(setup); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
