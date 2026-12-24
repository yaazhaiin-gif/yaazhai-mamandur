(function(){
  'use strict';
  const KEY='yaazhai_a11y';
  const defaults={text:'normal',contrast:'normal',brightness:'normal'};
  let state=defaults;
  try{state=Object.assign({},defaults,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
  const root=document.documentElement;
  let baseStyles=new WeakMap();
  const textTargets='p,li,label,small,figcaption,dd,dt,blockquote,h1,h2,h3,h4,h5,h6';
  function keepLanguageControlViewportFixed(){
    const btn=document.getElementById('languageToggle');
    if(btn && btn.parentElement!==document.documentElement) document.documentElement.appendChild(btn);
  }
  const languageObserver=new MutationObserver(keepLanguageControlViewportFixed);
  languageObserver.observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',keepLanguageControlViewportFixed);


  /* Accessibility controls follow the page language (English / Tamil). */
  const UI={
    en:{toggle:'Accessibility',title:'Accessibility',text:'Text size',contrast:'Page contrast',brightness:'Page brightness',
        textOpts:['Normal','Large','Extra Large','Maximum'],contrastOpts:['Normal','High','Extra High'],brightOpts:['Normal','Brighter','Maximum'],
        reset:'Reset all settings',hide:'Hide controls',show:'Show controls',hideAria:'Hide language and accessibility buttons',showAria:'Show language and accessibility buttons',dialog:'Accessibility settings'},
    ta:{toggle:'அணுகல் வசதிகள்',title:'அணுகல் வசதிகள்',text:'எழுத்து அளவு',contrast:'பக்க மாறுபாடு',brightness:'பக்க பிரகாசம்',
        textOpts:['இயல்பு','பெரியது','மிகப் பெரியது','அதிகபட்சம்'],contrastOpts:['இயல்பு','அதிகம்','மிக அதிகம்'],brightOpts:['இயல்பு','கூடுதல் பிரகாசம்','அதிகபட்சம்'],
        reset:'அனைத்து அமைப்புகளையும் மீட்டமை',hide:'கட்டுப்பாடுகளை மறை',show:'கட்டுப்பாடுகளைக் காட்டு',hideAria:'மொழி மற்றும் அணுகல் பொத்தான்களை மறை',showAria:'மொழி மற்றும் அணுகல் பொத்தான்களைக் காட்டு',dialog:'அணுகல் அமைப்புகள்'}
  };
  function currentLang(){
    try{ if(document.body&&document.body.classList.contains('tamil-mode')) return 'ta'; return localStorage.getItem('yaazhai_lang')==='ta'?'ta':'en'; }catch(e){return 'en';}
  }
  function localizeUi(){
    const w=document.getElementById('a11y-widget'); if(!w) return;
    const t=UI[currentLang()], d=document.getElementById('yaazhai-controls-dock');
    const set=(sel,txt,root)=>{const n=(root||document).querySelector(sel); if(n&&n.textContent!==txt) n.textContent=txt;};
    set('#a11y-toggle',t.toggle,w); set('#a11y-panel h2',t.title,w);
    const titles=w.querySelectorAll('.a11y-group-title'); [t.text,t.contrast,t.brightness].forEach((x,i)=>{if(titles[i]&&titles[i].textContent!==x) titles[i].textContent=x;});
    [['text',t.textOpts],['contrast',t.contrastOpts],['brightness',t.brightOpts]].forEach(([k,arr])=>{
      w.querySelectorAll('.a11y-options[data-type="'+k+'"] button').forEach((b,i)=>{if(arr[i]&&b.textContent!==arr[i]) b.textContent=arr[i];});});
    set('#a11y-reset',t.reset,w);
    w.querySelector('#a11y-panel').setAttribute('aria-label',t.dialog);
    if(d){set('.hide',t.hide,d); set('.restore',t.show,d); d.querySelector('.hide').setAttribute('aria-label',t.hideAria); d.querySelector('.restore').setAttribute('aria-label',t.showAria);}
    document.documentElement.setAttribute('data-a11y-lang',currentLang());
  }
  ['yaazhai-language-change','yaazhai:language-changed'].forEach(ev=>window.addEventListener(ev,()=>setTimeout(localizeUi,0)));

  function build(){
    if(document.getElementById('a11y-widget')) return;
    const wrap=document.createElement('div'); wrap.id='a11y-widget'; wrap.setAttribute('data-lang-ignore','1');
    wrap.innerHTML=`
      <div id="a11y-panel" role="dialog" aria-label="Accessibility settings">
        <h2>Accessibility</h2>
        <div class="a11y-group"><span class="a11y-group-title">Text size</span><div class="a11y-options" data-type="text">
          <button data-value="normal">Normal</button><button data-value="large">Large</button><button data-value="xlarge">Extra Large</button><button data-value="max">Maximum</button>
        </div></div>
        <div class="a11y-group"><span class="a11y-group-title">Page contrast</span><div class="a11y-options" data-type="contrast">
          <button data-value="normal">Normal</button><button data-value="high">High</button><button data-value="extra">Extra High</button>
        </div></div>
        <div class="a11y-group"><span class="a11y-group-title">Page brightness</span><div class="a11y-options" data-type="brightness">
          <button data-value="normal">Normal</button><button data-value="bright">Brighter</button><button data-value="max">Maximum</button>
        </div></div>
        <button class="a11y-reset" id="a11y-reset">Reset all settings</button>
      </div>
      <button id="a11y-toggle" type="button" aria-expanded="false" aria-controls="a11y-panel">Accessibility</button>
      <div id="a11y-brightness-overlay" aria-hidden="true"></div>`;
    document.documentElement.appendChild(wrap);
    const dock=document.createElement('div'); dock.id='yaazhai-controls-dock'; dock.setAttribute('data-lang-ignore','1');
    dock.innerHTML='<button type="button" class="hide" aria-label="Hide language and accessibility buttons">Hide controls</button><button type="button" class="restore" aria-label="Show language and accessibility buttons">Show controls</button>';
    document.documentElement.appendChild(dock);
    dock.querySelector('.hide').addEventListener('click',()=>{wrap.classList.add('controls-hidden');document.body.classList.add('yaazhai-controls-hidden');root.classList.add('yaazhai-controls-hidden');dock.classList.add('is-hidden');});
    dock.querySelector('.restore').addEventListener('click',()=>{wrap.classList.remove('controls-hidden');document.body.classList.remove('yaazhai-controls-hidden');root.classList.remove('yaazhai-controls-hidden');dock.classList.remove('is-hidden');});
    const toggle=wrap.querySelector('#a11y-toggle'),panel=wrap.querySelector('#a11y-panel');
    toggle.addEventListener('click',()=>{const open=panel.classList.toggle('open');toggle.setAttribute('aria-expanded',open?'true':'false');dock.classList.toggle('panel-open',open);});
    document.addEventListener('pointerdown',event=>{if(panel.classList.contains('open')&&!wrap.contains(event.target)){panel.classList.remove('open');toggle.setAttribute('aria-expanded','false');dock.classList.remove('panel-open');}});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&panel.classList.contains('open')){panel.classList.remove('open');toggle.setAttribute('aria-expanded','false');dock.classList.remove('panel-open');toggle.focus();}});
    wrap.querySelectorAll('.a11y-options button').forEach(btn=>btn.addEventListener('click',()=>{state[btn.parentElement.dataset.type]=btn.dataset.value;save();apply();announce();}));
    wrap.querySelector('#a11y-reset').addEventListener('click',()=>{state=Object.assign({},defaults);save();apply();announce();});
  }
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
  function rememberBase(el){
    if(baseStyles.has(el)) return baseStyles.get(el);
    const base={fontSize:el.style.getPropertyValue('font-size'),priority:el.style.getPropertyPriority('font-size'),computed:parseFloat(getComputedStyle(el).fontSize)};
    if(!Number.isFinite(base.computed)||base.computed<=0)base.computed=16;
    baseStyles.set(el,base);return base;
  }
  function applyTextScale(scale){
    document.querySelectorAll(textTargets).forEach(el=>{
      if(el.closest('#a11y-widget,#yaazhai-controls-dock'))return;
      const base=rememberBase(el);
      if(scale===1){if(base.fontSize)el.style.setProperty('font-size',base.fontSize,base.priority);else el.style.removeProperty('font-size');}
      else el.style.setProperty('font-size',(base.computed*scale).toFixed(2)+'px','important');
    });
  }
  function apply(){
    root.classList.remove('a11y-text-large','a11y-text-xlarge','a11y-text-max','a11y-high-contrast','a11y-extra-contrast');
    const scale=state.text==='large'?1.12:state.text==='xlarge'?1.22:state.text==='max'?1.32:1;
    applyTextScale(scale);
    if(scale>1)root.classList.add(state.text==='large'?'a11y-text-large':state.text==='xlarge'?'a11y-text-xlarge':'a11y-text-max');
    if(state.contrast==='high')root.classList.add('a11y-high-contrast');
    if(state.contrast==='extra')root.classList.add('a11y-extra-contrast');
    const overlay=document.getElementById('a11y-brightness-overlay');
    if(overlay)overlay.style.opacity=state.brightness==='bright'?'.12':state.brightness==='max'?'.24':'0';
    document.querySelectorAll('.a11y-options button').forEach(btn=>btn.classList.toggle('active',state[btn.parentElement.dataset.type]===btn.dataset.value));
  }
  function announce(){let live=document.getElementById('a11y-live');if(!live){live=document.createElement('div');live.id='a11y-live';live.setAttribute('aria-live','polite');live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';document.body.appendChild(live);}live.textContent='Accessibility settings updated.';}
  /* Source fix: the cached base font sizes belonged to the previous language. Whenever the page switches
     English <-> Tamil, drop the stale sizes and re-measure so Tamil text is scaled from its own base size. */
  function resetForLanguage(){
    document.querySelectorAll(textTargets).forEach(el=>{
      if(el.closest('#a11y-widget,#yaazhai-controls-dock'))return;
      const b=baseStyles.get(el);
      if(b){ if(b.fontSize)el.style.setProperty('font-size',b.fontSize,b.priority); else el.style.removeProperty('font-size'); }
    });
    baseStyles=new WeakMap();
    requestAnimationFrame(()=>requestAnimationFrame(apply));
  }
  function watchLanguage(){
    if(!document.body)return;
    let was=document.body.classList.contains('tamil-mode');
    new MutationObserver(()=>{const now=document.body.classList.contains('tamil-mode');if(now!==was){was=now;localizeUi();resetForLanguage();}})
      .observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  function init(){build();localizeUi();apply();watchLanguage();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
