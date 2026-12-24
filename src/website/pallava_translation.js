(function(){
  'use strict';
  var panel=document.getElementById('pallavaPanel');
  if(!panel)return;

  var T={
    launchCopy:'பல்லவர் வரலாற்றில் தோற்றம், மன்னர்கள், ஆதாரங்கள், சமயம், இலக்கியம் மற்றும் கட்டிடக்கலை ஆகியவற்றை ஆராயுங்கள்.',
    open:'🏛️ பல்லவர் வரலாற்றைத் திறக்கவும்', close:'← பல்லவர் வரலாற்றை மூடுக',
    audio:'ஆடியோ:', english:'🇬🇧 English', tamil:'🇮🇳 தமிழ்', englishSelected:'ஆங்கில ஆடியோ தேர்ந்தெடுக்கப்பட்டுள்ளது', tamilSelected:'தமிழ் ஆடியோ தேர்ந்தெடுக்கப்பட்டுள்ளது',
    topics:[
      ['01 — அறிமுகம்','காஞ்சியின் பல்லவர்கள்','இந்த ஆதாரம் பல்லவர் வம்சத்தை ஒரு இந்திய வம்சமாகவும், அதன் மரபுவழியும் காலவரிசையும் குறித்து பல கருத்து வேறுபாடுகள் உள்ளதாகவும் விவரிக்கிறது. காஞ்சிபுரத்துடன் பல்லவர்களின் தொடர்பு, பின்னர் இம்பீரியல் பல்லவர்களாக அவர்களின் எழுச்சி, சாளுக்கியர், சோழர் மற்றும் பாண்டியர்களுடனான மோதல்கள், கட்டிடக்கலை, இலக்கியம், இசை மற்றும் கலைகளுக்கான ஆதரவு ஆகியவற்றையும் இது விவரிக்கிறது.'],
      ['02 — தொடக்ககால பல்லவர்கள்','தோற்றமும் அடையாளமும்','பல்லவர்களின் தோற்றம் தெளிவாக இல்லை என்று ஆதாரம் கூறுகிறது. பிராகிருதப் பதிவுகளையும், காஞ்சி பகுதியில் அவர்களின் தோற்றம் தொடர்பான பல விளக்கங்களையும் இது விவாதிக்கிறது — உள்ளூர் தோற்றம், பார்த்தியர்களுடனான முன்மொழியப்பட்ட தொடர்புகள், மற்றும் சாதவாகனர்களுடன் முன்னர் இருந்திருக்கக்கூடிய தொடர்பு ஆகியவை உட்பட. ஆதாரங்களின் நிச்சயமற்ற தன்மையை ஆதாரம் வலியுறுத்துகிறது.'],
      ['03 — பின்னர் / இம்பீரியல் பல்லவர்கள்','மன்னர்களின் காலவரிசை',''],
      ['04 — ஆதாரங்கள்','பல்லவர்கள் எவ்வாறு ஆய்வு செய்யப்படுகின்றனர்?','பல்லவர் வரலாற்றுக்கான ஆதாரங்களை உள்நாட்டு மற்றும் வெளிநாட்டு ஆதாரங்களாக வகைப்படுத்துகிறது. உள்நாட்டு ஆதாரங்களில் தமிழ் மற்றும் சமஸ்கிருத இலக்கியங்கள், கல்வெட்டுகள், செப்பேடுகள், நினைவுச்சின்னங்கள் மற்றும் நாணயங்கள் அடங்கும். அலகாபாத் தூண் கல்வெட்டு, ஐஹோளே கல்வெட்டு, குரம் செப்பேடுகள் மற்றும் வேலூர்பாளையம் செப்பேடுகளும் குறிப்பிடப்படுகின்றன. வெளிநாட்டு ஆதாரங்களில் இலங்கையின் தீபவம்சம், மகாவம்சம் மற்றும் காஞ்சிபுரம் குறித்த சீனப் பயணி ஹியுவென் சாங் பதிவுகள் அடங்கும்.'],
      ['05 — சமயம்','சைவம், வைணவம் மற்றும் பக்தி','பல்லவர் ஆட்சி நிறுவப்பட்ட பின்னர் சைவமும் வைணவமும் மீண்டும் வளர்ந்ததை ஆதாரம் விவரிக்கிறது. பக்தி இயக்கம், நாயன்மார்கள் மற்றும் ஆழ்வார்கள் பற்றி இது விவாதிக்கிறது, மேலும் பக்திப் பாடல்களின் மூலம் தமிழ் இலக்கியத்திற்கு அவர்கள் அளித்த பங்களிப்பையும் குறிப்பிடுகிறது.'],
      ['06 — இலக்கியம்','கல்வி மையமாக காஞ்சி','பல்லவர்களின் அதிகாரப்பூர்வ மொழியாக சமஸ்கிருதம் இருந்ததாகவும், காஞ்சி சமஸ்கிருதக் கல்வியின் முக்கிய மையமாக இருந்ததாகவும் ஆதாரம் கூறுகிறது. பல்லவர் அரசவையில் பாரவி மற்றும் தண்டி குறிப்பிடப்படுகின்றனர். முதலாம் மகேந்திரவர்மன் மத்தவிலாச பிரஹசனத்தை இயற்றியவராக குறிப்பிடப்படுகிறார்.'],
      ['07 — கட்டிடக்கலை','பல்லவர் கட்டிடக்கலையின் நான்கு கட்டங்கள்',''],
      ['08 — அரச அடையாளம்','பல்லவர் கொடி',''],
      ['09 — ஆய்வுச் சுருக்கம்','ஆய்வுச் சுருக்கம்','பல்லவர்கள் கலை, இசை, கட்டிடக்கலை மற்றும் இலக்கியத்தில் ஆற்றிய பங்களிப்புகளை வலியுறுத்தி ஆதாரம் முடிவுறுத்துகிறது, அதே நேரத்தில் அவர்களின் காலவரிசை மற்றும் தோற்றத்தில் சில பகுதிகளில் நிச்சயமின்மை இருப்பதையும் குறிப்பிடுகிறது. வம்சத்தின் முடிவை ஒன்பதாம் நூற்றாண்டின் பிற்பகுதியில், தமிழ்நாட்டில் மற்றொரு முக்கிய அரசியல் சக்தியின் தோற்றத்துடன் இது தொடர்புபடுத்துகிறது.']
    ],
    architecture:[
      ['கட்டம் I — மகேந்திரர் காலம்','பல்லவாரம், மாமண்டூர், மகேந்திரவாடி, வல்லம் மற்றும் தளவானூர் உள்ளிட்ட குடைவரைக் கோயில்கள்.'],
      ['கட்டம் II — மகாபலிபுரம் காலம்','மகாபலிபுரத்தில் உள்ள ஒற்றைக்கல் ரதங்கள் மற்றும் மண்டபங்கள்.'],
      ['கட்டம் III — இராஜசிம்மர் காலம்','காஞ்சியில் உள்ள கைலாசநாதர் கோயில் மற்றும் கடற்கரை கோயில் உள்ளிட்ட கட்டமைப்புக் கோயில்கள்.'],
      ['கட்டம் IV — நந்திவர்மன் காலம்','ஆதாரத்தில் விவரிக்கப்படும் பிந்தைய கட்டமைப்புக் கோயில் வளர்ச்சி.']
    ],
    flag:'வழங்கப்பட்ட சிங்கக் கொடி காட்சியை இங்கு பல்லவர் அரச அடையாளத்தின் காட்சியாகக் காணலாம்.',
    flagSource:'வழங்கப்பட்ட பல்லவர் கொடி குறிப்பு படம்.',
    source:'ஆதாரம்:',
    sourceText:'The Pallavas of Kanchi — The Great Rulers and Patron of Architecture, N. N. Sahu, supplied by the YAAZHAI team.'
  };

  function setText(el,en,ta){
    if(!el)return;
    if(!el.dataset.enText)el.dataset.enText=en;
    if(!el.dataset.taText)el.dataset.taText=ta;
  }
  function setHtml(el,enHtml,taHtml){
    if(!el)return;
    el.dataset.enHtml=enHtml;
    el.dataset.taHtml=taHtml;
  }
  function install(){
    var launch=document.querySelector('.pallava-launch-copy');
    setText(launch,'Explore Pallava history, including origins, rulers, sources, religion, literature and architecture.',T.launchCopy);
    var open=document.getElementById('openPallavaHistory'); setText(open,'🏛️ OPEN PALLAVA HISTORY',T.open);
    var close=document.getElementById('closePallavaHistory'); setText(close,'← CLOSE PALLAVA HISTORY',T.close);
    var audioLabel=panel.querySelector('.pallava-audio-language > span:first-child'); setText(audioLabel,'Audio:',T.audio);
    var en=document.getElementById('pallavaAudioEN'); setText(en,'🇬🇧 English',T.english);
    var ta=document.getElementById('pallavaAudioTA'); setText(ta,'🇮🇳 தமிழ்',T.tamil);
    var status=document.getElementById('pallavaAudioStatus'); setText(status,'English audio selected',T.englishSelected);

    var blocks=panel.querySelectorAll('.topic-block');
    blocks.forEach(function(block,i){
      var d=T.topics[i]; if(!d)return;
      var label=block.querySelector('.topic-head .label');
      var h=block.querySelector('.topic-head h3');
      if(label)setText(label,label.textContent,d[0]);
      if(h)setText(h,h.textContent,d[1]);
      var p=block.querySelector(':scope > p');
      if(p && d[2])setHtml(p,p.innerHTML,d[2]);
    });

    // Timeline controls
    var slider=document.getElementById('pallavaSlider'); if(slider)slider.setAttribute('aria-label','பல்லவர் மன்னர்களின் காலவரிசை');
    var dots=document.getElementById('timelineDots'); if(dots)dots.setAttribute('aria-label','பல்லவர் மன்னர்கள்');
    var prev=document.getElementById('kingPrev'); setText(prev,'← Previous','← முந்தைய');
    var next=document.getElementById('kingNext'); setText(next,'Next →','அடுத்து →');
    var kl=document.getElementById('kingAudioLanguage'); setText(kl,'English audio','ஆங்கில ஆடியோ');

    // Flag card
    var fh=blocks[7]&&blocks[7].querySelector('.flag-card h4'); if(fh)setText(fh,'Pallava Flag','பல்லவர் கொடி');
    var fp=blocks[7]&&blocks[7].querySelector('.flag-card p:not(.flag-source-line)'); if(fp)setText(fp,fp.textContent,T.flag);
    var fs=blocks[7]&&blocks[7].querySelector('.flag-source-line'); if(fs){fs.dataset.enHtml='<strong>Source:</strong> Supplied Pallava flag reference image.';fs.dataset.taHtml='<strong>ஆதாரம்:</strong> வழங்கப்பட்ட பல்லவர் கொடி குறிப்பு படம்.';}
    var img=blocks[7]&&blocks[7].querySelector('img.pallava-flag-image'); if(img){img.dataset.enAlt=img.alt;img.dataset.taAlt='சிவப்பு பின்னணியில் தங்க நிற சிங்கமும் வெள்ளை முக்கோண முனைப்பகுதியும் கொண்ட பல்லவர் கொடி';}

    // Architecture cards
    var cards=panel.querySelectorAll('.architecture-stages article');
    cards.forEach(function(card,i){var d=T.architecture[i];if(!d)return;var b=card.querySelector('b');var p=card.querySelector('p');if(b)setText(b,b.textContent,d[0]);if(p)setText(p,p.textContent,d[1]);});

    // Research source note
    var rs=blocks[8]&&blocks[8].querySelector('.research-source-note');
    if(rs){rs.dataset.enHtml='<strong>Source:</strong> <em>The Pallavas of Kanchi — The Great Rulers and Patron of Architecture</em>, N. N. Sahu, supplied by the YAAZHAI team.';rs.dataset.taHtml='<strong>ஆதாரம்:</strong> <em>The Pallavas of Kanchi — The Great Rulers and Patron of Architecture</em>, N. N. Sahu, YAAZHAI குழுவால் வழங்கப்பட்டது.';}
  }
  function apply(){
    var ta=(localStorage.getItem('yaazhai_lang')||'en')==='ta';
    var els=panel.querySelectorAll('[data-en-text],[data-ta-text],[data-en-html],[data-ta-html]');
    els.forEach(function(el){if(el.dataset.enHtml || el.dataset.taHtml){el.innerHTML=ta?(el.dataset.taHtml||el.dataset.taText||''):(el.dataset.enHtml||el.dataset.enText||'');}else{el.textContent=ta?el.dataset.taText:el.dataset.enText;}});
    var fs=panel.querySelector('.flag-source-line');if(fs)fs.innerHTML=ta?fs.dataset.taHtml:fs.dataset.enHtml;
    var rs=panel.querySelector('.research-source-note');if(rs)rs.innerHTML=ta?rs.dataset.taHtml:rs.dataset.enHtml;
    var img=panel.querySelector('img.pallava-flag-image');if(img)img.alt=ta?img.dataset.taAlt:img.dataset.enAlt;
    var status=document.getElementById('pallavaAudioStatus');if(status)status.textContent=localStorage.getItem('yaazhai_audio_lang')==='ta'?T.tamilSelected:T.englishSelected;
    var open=document.getElementById('openPallavaHistory');if(open)open.textContent=ta?T.open:open.dataset.enText;
    var close=document.getElementById('closePallavaHistory');if(close)close.textContent=ta?T.close:close.dataset.enText;
    var prev=document.getElementById('kingPrev');if(prev)prev.textContent=ta?'← முந்தைய':prev.dataset.enText;
    var next=document.getElementById('kingNext');if(next)next.textContent=ta?'அடுத்து →':next.dataset.enText;
    var kl=document.getElementById('kingAudioLanguage');if(kl)kl.textContent=ta?'தமிழ் ஆடியோ':'English audio';
  }
  function refresh(){install();apply();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh);else refresh();
  var langBtn=document.getElementById('languageToggle');
  if(langBtn)langBtn.addEventListener('click',function(){setTimeout(refresh,20);setTimeout(refresh,250);});
  window.__yaazhaiPallavaTranslationRefresh=refresh;
})();
