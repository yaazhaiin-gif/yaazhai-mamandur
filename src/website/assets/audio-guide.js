/* YAAZHAI — Audio Guide for blind and low-vision visitors.
   One fixed button on the Mamandur experience page. It reads the whole page aloud, top to bottom,
   in English or Tamil (following the site's existing Tamil/English button), and scrolls the page
   along with the voice, highlighting the passage being read.
   Independent of the existing "Listen" buttons: it only borrows the browser's speech engine. */
(function(){
  'use strict';
  var RATE_KEY='yaazhai_ag_rate';
  var RATES=[{v:.75,en:'Slow',ta:'மெதுவாக'},{v:.9,en:'Normal',ta:'இயல்பு'},{v:1.1,en:'Fast',ta:'வேகமாக'}];
  var STR={
    en:{
      title:'Audio Guide', sub:'For blind & low-vision visitors',
      aria:'Audio guide for blind and low-vision visitors. Reads the whole Mamandur experience aloud and scrolls the page along. Press to start.',
      region:'Audio guide for blind and low-vision visitors',
      reading:'Reading aloud', paused:'Paused', starting:'Starting',
      intro:'Audio guide started. This guide reads the whole Mamandur experience aloud, from the top, and scrolls the page as it reads. Press the Stop button, or the Escape key, at any time.',
      end:'This is the end of the Mamandur experience. Thank you for listening.',
      prev:'Previous section', next:'Next section', pause:'Pause', resume:'Resume', stop:'Stop reading',
      speed:function(r){return 'Speed: '+r;}, image:'Image: ',
      noVoice:'A Tamil voice is not installed on this device, so audio may not play in Tamil.',
      unsupported:'Audio is not supported in this browser. Please use Chrome, Edge or Safari.',
      failed:'The voice could not be played on this device. Please try another browser.',
      sectionOf:function(a,b){return 'Part '+a+' of '+b;}
    },
    ta:{
      title:'ஒலி வழிகாட்டி', sub:'பார்வையற்றோர் மற்றும் குறைபார்வை உடையோருக்காக',
      aria:'பார்வையற்றோர் மற்றும் குறைபார்வை உடையோருக்கான ஒலி வழிகாட்டி. முழு மாமண்டூர் அனுபவத்தையும் சத்தமாக வாசித்து, பக்கத்தையும் உடன் உருட்டும். தொடங்க அழுத்தவும்.',
      region:'பார்வையற்றோர் மற்றும் குறைபார்வை உடையோருக்கான ஒலி வழிகாட்டி',
      reading:'வாசிக்கிறது', paused:'இடைநிறுத்தப்பட்டது', starting:'தொடங்குகிறது',
      intro:'ஒலி வழிகாட்டி தொடங்குகிறது. இது முழு மாமண்டூர் அனுபவத்தையும் தொடக்கத்திலிருந்து சத்தமாக வாசித்து, வாசிக்கும்போதே பக்கத்தையும் உருட்டும். எப்போது வேண்டுமானாலும் நிறுத்து பொத்தானை அல்லது எஸ்கேப் விசையை அழுத்தலாம்.',
      end:'மாமண்டூர் அனுபவம் நிறைவடைந்தது. கேட்டதற்கு நன்றி.',
      prev:'முந்தைய பகுதி', next:'அடுத்த பகுதி', pause:'இடைநிறுத்து', resume:'தொடர்', stop:'வாசிப்பை நிறுத்து',
      speed:function(r){return 'வேகம்: '+r;}, image:'படம்: ',
      noVoice:'இந்தச் சாதனத்தில் தமிழ்க் குரல் நிறுவப்படவில்லை; தமிழில் ஒலி இயங்காமல் போகலாம்.',
      unsupported:'இந்த உலாவியில் ஒலி வசதி ஆதரிக்கப்படவில்லை. Chrome, Edge அல்லது Safari-ஐப் பயன்படுத்தவும்.',
      failed:'இந்தச் சாதனத்தில் குரலை இயக்க முடியவில்லை. வேறு உலாவியை முயற்சிக்கவும்.',
      sectionOf:function(a,b){return 'பகுதி '+a+' / '+b;}
    }
  };
  var ICON={
    head:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4.2" height="7" rx="1.6" fill="currentColor" stroke="none"/><rect x="16.8" y="13" width="4.2" height="7" rx="1.6" fill="currentColor" stroke="none"/></svg>',
    prev:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9.5 12z"/></svg>',
    next:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5l10.5 7L4 19z"/></svg>',
    play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/></svg>',
    stop:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5.5" y="5.5" width="13" height="13" rx="2.2"/></svg>'
  };

  var SEL='h1,h2,h3,h4,p,li,blockquote,figcaption,.quote,.inscription,.epigraphic-note,#epigraphyText,#c2EpigraphyText,.label,.eyebrow,.year,figure img,.field-photo img';
  var SKIP='script,style,noscript,nav,header,footer,button,select,input,textarea,model-viewer,svg,canvas,#ym-map,.recon-slider,.epigraphy-controls,.topic-audio-row,.narration-row,.yz-ag,.story-intro,#a11y-widget,#yaazhai-controls-dock,#yaazhai-ai-launcher,#yaazhai-ai-panel,[aria-hidden="true"],[data-ag-skip]';
  var SKIP_IMG=SKIP.replace('button,','').replace('svg,','');

  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var synth=('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window)?window.speechSynthesis:null;

  var blocks=[], idx=0, chunks=[], ci=0, active=false, paused=false, gen=0, errCount=0, rateIx=1, started=false;
  var el={};   // ui refs

  try{ var sv=parseInt(localStorage.getItem(RATE_KEY),10); if(sv>=0&&sv<RATES.length) rateIx=sv; }catch(e){}

  function lang(){ try{ if(document.body&&document.body.classList.contains('tamil-mode')) return 'ta'; return localStorage.getItem('yaazhai_lang')==='ta'?'ta':'en'; }catch(e){ return 'en'; } }
  function T(){ return STR[lang()]; }

  /* ---------------- voices ---------------- */
  function voices(){ try{ return synth?synth.getVoices()||[]:[]; }catch(e){ return []; } }
  function pickVoice(l){
    var vs=voices(), want=l==='ta'?['ta-in','ta']:['en-in','en-gb','en-us','en'];
    for(var i=0;i<want.length;i++){ var v=vs.find(function(x){return (x.lang||'').toLowerCase().replace('_','-')===want[i];}); if(v) return v; }
    return vs.find(function(x){return (x.lang||'').toLowerCase().indexOf(l)===0;})||null;
  }
  if(synth&&synth.addEventListener){ try{ synth.addEventListener('voiceschanged',function(){}); }catch(e){} }

  /* ---------------- collecting what to read ---------------- */
  function visible(n){
    if(!n.getClientRects().length) return false;
    var cs=getComputedStyle(n); return cs.visibility!=='hidden'&&cs.display!=='none';
  }
  function textOf(n){
    var t=T();
    if(n.tagName==='IMG'){
      var alt=(n.getAttribute('alt')||'').trim(); if(!alt) return '';
      if(lang()==='ta'&&!/[\u0B80-\u0BFF]/.test(alt)) return '';      // don't read English alt text with a Tamil voice
      return t.image+alt;
    }
    return (n.innerText||'').replace(/\s+/g,' ').trim();
  }
  function collect(){
    var root=document.querySelector('main')||document.body, end=document.getElementById('enter-vr');
    var all=[].slice.call(root.querySelectorAll(SEL)).filter(function(n){
      if(end&&!end.contains(n)&&(end.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING)) return false;   // stop after the "enter the 360° experience" call-to-action
      if(n.closest(n.tagName==='IMG'?SKIP_IMG:SKIP)) return false;
      return visible(n);
    });
    all=all.filter(function(n){ return !all.some(function(o){ return o!==n&&n.contains(o); }); });   // leaf blocks only
    var out=[], last='';
    all.forEach(function(n){
      var tx=textOf(n); if(tx.length<2||!/[A-Za-z0-9\u0B80-\u0BFF]/.test(tx)) return;
      if(tx===last) return; last=tx; out.push(n);
    });
    return out;
  }
  function isHeading(n){ return /^H[1-4]$/.test(n.tagName)||n.classList.contains('label'); }
  function split(text){
    var max=lang()==='ta'?150:210, parts=text.match(/[^.!?।;:]+[.!?।;:]*\s*/g)||[text], out=[], cur='';
    parts.forEach(function(p){
      p=p.trim(); if(!p) return;
      if(p.length>max){ if(cur){out.push(cur);cur='';} var words=p.split(' '), seg=''; words.forEach(function(w){ if((seg+' '+w).length>max){ out.push(seg.trim()); seg=w; } else seg+=' '+w; }); if(seg.trim()) out.push(seg.trim()); return; }
      if((cur+' '+p).length>max){ out.push(cur); cur=p; } else cur=cur?cur+' '+p:p;
    });
    if(cur) out.push(cur); return out;
  }

  /* ---------------- speaking ---------------- */
  function say(text,done,fail){
    var l=lang(), u=new SpeechSynthesisUtterance(text);
    u.lang=l==='ta'?'ta-IN':'en-IN'; u.rate=RATES[rateIx].v; u.pitch=1; u.volume=1;
    var v=pickVoice(l); if(v) u.voice=v;
    u.onend=function(){ done&&done(); };
    u.onerror=function(e){ fail&&fail(e&&e.error); };
    try{ synth.speak(u); }catch(e){ fail&&fail('exception'); }
  }
  function cancel(){ gen++; try{ if(synth&&(synth.speaking||synth.pending||synth.paused)) synth.cancel(); }catch(e){} }

  /* ---------------- scrolling + highlight ---------------- */
  function topSafe(){
    var h=document.querySelector('header'), hb=h?Math.max(0,h.getBoundingClientRect().bottom):0;
    return hb+16;
  }
  function scrollTo(n,frac){
    var r=n.getBoundingClientRect(), vh=window.innerHeight, top=topSafe(), bot=(active&&el.root)?Math.max(70,vh-el.root.getBoundingClientRect().top+14):70, avail=Math.max(120,vh-top-bot), h=r.height, y;
    if(h<=avail) y=window.scrollY+r.top-(top+(avail-h)/2);
    else y=window.scrollY+r.top+(h-avail)*(frac||0)-top;
    window.scrollTo({top:Math.max(0,y),behavior:reduce?'auto':'smooth'});
  }
  function mark(n){ blocks.forEach(function(b){ b.classList.remove('yz-ag-reading'); }); if(n) n.classList.add('yz-ag-reading'); }

  /* ---------------- playback ---------------- */
  function headingFor(i){ for(var k=i;k>=0;k--){ if(isHeading(blocks[k])){ var t=textOf(blocks[k]); if(t) return t; } } return ''; }
  function setNow(){
    var n=blocks[idx]; if(!n||!el.now) return;
    var head=headingFor(idx); el.now.textContent=head||textOf(n).slice(0,90);
    el.prog.style.width=(blocks.length>1?Math.round(idx/(blocks.length-1)*100):0)+'%';
  }
  function playBlock(i){
    if(!active) return;
    if(i>=blocks.length){ finish(true); return; }
    if(i<0) i=0;
    idx=i; var n=blocks[i], tx=textOf(n);
    if(!tx){ playBlock(i+1); return; }
    chunks=split(tx); ci=0; mark(n); setNow(); scrollTo(n,0); playChunk();
  }
  function playChunk(){
    if(!active||paused) return;
    if(ci>=chunks.length){ playBlock(idx+1); return; }
    var my=gen, n=blocks[idx];
    if(chunks.length>1) scrollTo(n,ci/(chunks.length-1));
    el.root.classList.add('is-speaking');
    say(chunks[ci],function(){ if(my!==gen) return; errCount=0; ci++; playChunk(); },function(err){
      if(my!==gen) return;
      if(err==='canceled'||err==='interrupted'){ finish(false); return; }   // something else took over the speech engine (e.g. a "Listen" button)
      errCount++;
      if(errCount>=3){ note(T().failed); finish(false); return; }
      ci++; setTimeout(playChunk,150);
    });
  }
  function begin(){
    if(!synth){ note(T().unsupported); render(); return; }
    var conflict=document.querySelector('.topic-audio-btn.is-speaking,.listen-btn.is-speaking');
    if(conflict){ try{ conflict.click(); }catch(e){} }
    var busy=synth.speaking||synth.pending||!!conflict;
    started=true; active=true; paused=false; errCount=0; gen++;
    el.root.classList.add('is-active'); note('');
    var tg=document.getElementById('a11y-toggle'),pn=document.getElementById('a11y-panel'); if(tg&&pn&&pn.classList.contains('open')) tg.click();   // close the Accessibility panel; the player takes over
    if(lang()==='ta'&&voices().length&&!pickVoice('ta')) note(T().noVoice);
    render();
    var go=function(){
      if(!active) return;
      blocks=collect(); idx=0;
      var my=gen;
      window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});
      el.now.textContent=T().starting+'…';
      el.root.classList.add('is-speaking');
      say(T().intro,function(){ if(my!==gen) return; playBlock(0); },function(err){ if(my!==gen) return; if(err==='canceled'||err==='interrupted'){ finish(false); return; } playBlock(0); });
    };
    if(busy){ try{ synth.cancel(); }catch(e){} setTimeout(go,300); } else go();      // speak straight away inside the tap whenever possible (mobile browsers require it)
  }
  function finish(spokenEnd){
    var my=gen;
    var close=function(){
      active=false; paused=false; started=false; gen++; mark(null);
      el.root.classList.remove('is-active','is-speaking'); el.prog.style.width='0%'; render();
      try{ el.main.focus({preventScroll:true}); }catch(e){}
    };
    if(spokenEnd&&synth){ el.now.textContent=T().end; el.prog.style.width='100%'; say(T().end,function(){ if(my===gen) close(); },function(){ if(my===gen) close(); }); }
    else{ cancel(); close(); }
  }
  function stop(){ if(!active) return; cancel(); finish(false); }
  function togglePause(){
    if(!active) return;
    if(!paused){ paused=true; cancel(); el.root.classList.remove('is-speaking'); }
    else{ paused=false; el.root.classList.add('is-speaking'); playChunk(); }
    render();
  }
  function jump(dir){
    if(!active||!blocks.length) return;
    var i=idx;
    if(dir>0){ i++; while(i<blocks.length&&!isHeading(blocks[i])) i++; }
    else{ i--; while(i>0&&!isHeading(blocks[i])) i--; if(i<0) i=0; }
    paused=false; cancel(); render();
    var target=i; setTimeout(function(){ if(active) playBlock(target); },90);
  }
  function cycleRate(){
    rateIx=(rateIx+1)%RATES.length; try{ localStorage.setItem(RATE_KEY,String(rateIx)); }catch(e){}
    render();
    if(active&&!paused){ cancel(); setTimeout(function(){ if(active&&!paused) playChunk(); },90); }
  }
  function onLanguage(){
    render();
    if(!active) return;
    var cur=blocks[idx]; cancel(); el.root.classList.remove('is-speaking');
    setTimeout(function(){                      // let the page finish translating, then continue from the same place in the new language
      if(!active) return;
      blocks=collect(); var i=cur?blocks.indexOf(cur):-1;
      if(i<0&&cur){ for(var k=0;k<blocks.length;k++){ if(cur.compareDocumentPosition(blocks[k])&Node.DOCUMENT_POSITION_FOLLOWING){ i=k; break; } } }
      if(i<0) i=0; paused=false; render(); playBlock(i);
    },550);
  }

  /* ---------------- UI ---------------- */
  function note(t){ if(el.note) el.note.textContent=t||''; }
  function render(){
    var t=T(), r=RATES[rateIx];
    if(!el.root) return;
    el.root.classList.toggle('is-ta',lang()==='ta'); el.main.classList.toggle('is-ta',lang()==='ta');
    el.root.setAttribute('aria-label',t.region);
    el.main.setAttribute('aria-label',t.aria);
    el.title.textContent=t.title; el.sub.textContent=t.sub; el.htitle.textContent=t.title;
    el.state.textContent=paused?t.paused:(active?t.reading:'');
    el.prev.setAttribute('aria-label',t.prev); el.prev.title=t.prev;
    el.next.setAttribute('aria-label',t.next); el.next.title=t.next;
    el.stop.setAttribute('aria-label',t.stop); el.stop.title=t.stop;
    var pl=paused?t.resume:t.pause;
    el.play.setAttribute('aria-label',pl); el.play.title=pl; el.play.innerHTML=paused?ICON.play:ICON.pause;
    var sp=t.speed(lang()==='ta'?r.ta:r.en);
    el.rate.setAttribute('aria-label',sp); el.rate.title=sp; el.rate.textContent=(r.v===.75?'0.75×':r.v===.9?'1×':'1.25×');
    el.root.classList.toggle('is-paused',paused);
  }
  function build(){
    var root=document.createElement('div'); root.className='yz-ag'; root.id='yzAudioGuide'; root.setAttribute('data-lang-ignore','1'); root.setAttribute('role','region');
    root.innerHTML=
      '<button type="button" class="yz-ag-main" aria-pressed="false"><span class="yz-ag-ico">'+ICON.head+'</span><span class="yz-ag-txt"><b class="yz-ag-t"></b><small class="yz-ag-s"></small></span></button>'+
      '<div class="yz-ag-bar"><div class="yz-ag-head"><span class="yz-ag-ico">'+ICON.head+'</span><div class="yz-ag-ht"><b></b><span class="yz-ag-state" aria-live="polite"></span></div></div>'+
      '<div class="yz-ag-now" aria-live="polite"></div><div class="yz-ag-prog" aria-hidden="true"><i></i></div>'+
      '<div class="yz-ag-ctl"><button type="button" class="yz-ag-prev">'+ICON.prev+'</button><button type="button" class="yz-ag-play">'+ICON.pause+'</button><button type="button" class="yz-ag-next">'+ICON.next+'</button><button type="button" class="yz-ag-rate"></button><button type="button" class="yz-ag-stop">'+ICON.stop+'</button></div>'+
      '<p class="yz-ag-note" aria-live="polite"></p></div>';
    var mainBtn=root.querySelector('.yz-ag-main'); mainBtn.parentNode.removeChild(mainBtn);
    mainBtn.setAttribute('data-lang-ignore','1');
    document.body.appendChild(root);
    // The Audio Guide button lives inside the Accessibility panel: it only appears when the visitor opens Accessibility.
    function dock(){
      var panel=document.getElementById('a11y-panel'); if(!panel) return false;
      if(!mainBtn.parentNode||mainBtn.parentNode.id!=='yz-ag-slot'){
        var slot=document.createElement('div'); slot.id='yz-ag-slot'; slot.setAttribute('data-lang-ignore','1'); slot.appendChild(mainBtn);
        var h=panel.querySelector('h2'); if(h&&h.nextSibling) panel.insertBefore(slot,h.nextSibling); else panel.appendChild(slot);
      }
      return true;
    }
    if(!dock()){
      var mo=new MutationObserver(function(){ if(dock()) mo.disconnect(); });
      mo.observe(document.documentElement,{childList:true,subtree:true});
    }
    el={root:root,main:mainBtn,title:mainBtn.querySelector('.yz-ag-t'),sub:mainBtn.querySelector('.yz-ag-s'),htitle:root.querySelector('.yz-ag-ht b'),state:root.querySelector('.yz-ag-state'),
        now:root.querySelector('.yz-ag-now'),prog:root.querySelector('.yz-ag-prog i'),note:root.querySelector('.yz-ag-note'),
        prev:root.querySelector('.yz-ag-prev'),play:root.querySelector('.yz-ag-play'),next:root.querySelector('.yz-ag-next'),rate:root.querySelector('.yz-ag-rate'),stop:root.querySelector('.yz-ag-stop')};
    el.main.addEventListener('click',begin);
    el.prev.addEventListener('click',function(){ jump(-1); });
    el.next.addEventListener('click',function(){ jump(1); });
    el.play.addEventListener('click',togglePause);
    el.rate.addEventListener('click',cycleRate);
    el.stop.addEventListener('click',stop);
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&active) stop(); });
    ['yaazhai-language-change','yaazhai:language-changed'].forEach(function(ev){ window.addEventListener(ev,function(){ setTimeout(onLanguage,0); }); });
    if(window.MutationObserver){
      var was=document.body.classList.contains('tamil-mode');
      new MutationObserver(function(){ var now=document.body.classList.contains('tamil-mode'); if(now!==was){ was=now; onLanguage(); } }).observe(document.body,{attributes:true,attributeFilter:['class']});
    }
    window.addEventListener('pagehide',function(){ try{ synth&&synth.cancel(); }catch(e){} });
    render();
    window.__yaazhaiAudioGuide={start:begin,stop:stop,get active(){return active;},get blocks(){return blocks;}};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build,{once:true}); else build();
})();
