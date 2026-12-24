
(function(){
  var modal=document.getElementById('cave1BuildModal');
  var open=document.getElementById('cave1BuildOpen');
  var close=document.getElementById('cave1BuildClose');
  if(!modal||!open) return;

  var stageNo=document.getElementById('cave1BuildStageNo');
  var stageTag=document.getElementById('cave1BuildStageTag');
  var visual=document.getElementById('cave1BuildVisual');
  var kicker=document.getElementById('cave1BuildKicker');
  var heading=document.getElementById('cave1BuildHeading');
  var description=document.getElementById('cave1BuildDescription');
  var note=document.getElementById('cave1BuildNote');
  var prev=document.getElementById('cave1BuildPrev');
  var next=document.getElementById('cave1BuildNext');
  var voice=document.getElementById('cave1BuildVoice');
  var auto=document.getElementById('cave1BuildAuto');
  var dots=document.getElementById('cave1BuildDots');

  var current=0, autoRunning=false, autoToken=0, speaking=false;
  var lang='en';

  var T={
    en:{
      launchTitle:'How Did Cave 1 Emerge?',
      launchText:'Enter an interactive visualization of how a rock-cut cave can emerge from a natural rock mass.',
      launchButton:'Enter the excavation',
      kicker:'CAVE 1 • INTERACTIVE EXCAVATION',
      title:'How Did the Cave Emerge?',
      subtitle:'Explore the transformation from natural rock to a finished rock-cut architectural space.',
      disclaimer:'Interpretive visualization • documented architecture is separated from reconstructed excavation steps.',
      previous:'Previous', next:'Next', voice:'Voice over', narrated:'Narrated journey',
      close:'Close',
      stages:[
        {title:'The natural rock face',tag:'DOCUMENTED SETTING',desc:'Cave 1 was excavated into a natural rock mass. This opening scene shows the solid rock before the cave space is revealed.',note:'The natural rock face is the starting condition; the exact sequence and tools used at Mamandur are not fully documented.',voice:'We begin with the natural rock face. A rock-cut cave is created by removing material from the rock itself, rather than by assembling separate stone blocks.'},
        {title:'Planning the architectural space',tag:'DOCUMENTED ARCHITECTURE',desc:'The intended spatial arrangement can be represented from the Cave 1 plan and elevation: an east-facing façade, an Ardha mandapa, two pillars, two pilasters and a single shrine space.',note:'The plan and elevation are the documented architectural basis. The animation of the planning process is interpretive.',voice:'Before excavation, the intended architectural arrangement had to be established. Here the Cave One plan is visualized over the rock mass: the façade, hall, pillars, pilasters and shrine.'},
        {title:'Beginning the excavation',tag:'INTERPRETIVE PROCESS',desc:'Material is progressively removed from the front and interior. The cavity grows inward while the areas that will become pillars and other architectural members are left within the rock mass.',note:'This is a conceptual visualization of progressive excavation, not a frame-by-frame record of the historical work.',voice:'The cave emerges by subtraction. Rock is progressively removed from the face and interior, while selected portions of the rock mass are retained to become architectural elements.'},
        {title:'A possible rock-splitting technique',tag:'POSSIBLE TECHNIQUE',desc:'One traditional stone-working method used holes and wooden wedges. Water could cause the wood to swell and exert pressure, helping fracture the stone along a prepared line.',note:'Important: this is an interpretive visualization of a known traditional rock-splitting method. It is not presented as a proven Mamandur construction method.',voice:'This scene shows a possible traditional rock-splitting technique. Holes can receive wooden wedges; when the wedges absorb water and swell, pressure can develop and help fracture the stone. The exact method used at Mamandur is not completely documented.'},
        {title:'Excavating deeper into the rock',tag:'INTERPRETIVE PROCESS',desc:'The excavated chamber becomes deeper and clearer. The ceiling, floor and rear wall are progressively defined as excess rock is removed.',note:'The finished spatial arrangement is based on Cave 1 evidence; the intermediate excavation sequence is an interpretive model.',voice:'As excavation continues inward, the chamber becomes legible. The ceiling, floor and rear wall are progressively shaped by removing unwanted rock.'},
        {title:'The pillars are revealed',tag:'DOCUMENTED FORM + INTERPRETATION',desc:'Two pillars and two pilasters remain as part of the rock-cut architecture. The surrounding material is removed so their form becomes visible.',note:'The pillars and pilasters correspond to the documented Cave 1 arrangement. Their progressive exposure is an interpretive visualization.',voice:'Now the architectural structure becomes clear. Two pillars and two pilasters remain within the excavated façade and hall, showing how architecture can emerge from the surviving rock mass.'},
        {title:'The shrine space emerges',tag:'DOCUMENTED FORM + INTERPRETATION',desc:'At the rear, the single shrine space is revealed as the surrounding rock is carefully removed and the opening is refined.',note:'The single shrine is part of the documented Cave 1 plan. The sequence of carving shown here is interpretive.',voice:'At the rear of the cave, the single shrine space emerges. The animation represents the surrounding rock being removed and the architectural opening being refined.'},
        {title:'From rock to finished cave',tag:'FINISHED ARCHITECTURE',desc:'The excavation is complete. Cave 1 can now be understood as a rock-cut architectural space: façade, hall, pillars, pilasters and shrine carved from the natural rock.',note:'Explore the real site evidence next through YAAZHAI’s Cave 1 3D model, plans, elevation, inscriptions and photographs.',voice:'The transformation is complete. What began as a solid rock mass has become a rock-cut architectural space. Continue below to explore YAAZHAI’s Cave One model and evidence layers.'}
      ]
    },
    ta:{
      launchTitle:'குகை 1 எவ்வாறு உருவானது?',
      launchText:'இயற்கையான பாறையிலிருந்து குடைவரைக் குகை எவ்வாறு உருவாகலாம் என்பதை ஒரு ஊடாடும் காட்சியாக அனுபவிக்கவும்.',
      launchButton:'அகழ்வைத் தொடங்குங்கள்',
      kicker:'குகை 1 • ஊடாடும் அகழ்வு அனுபவம்',
      title:'குகை எவ்வாறு உருவானது?',
      subtitle:'இயற்கைப் பாறையிலிருந்து முடிக்கப்பட்ட குடைவரைக் கட்டிட வடிவமாக மாறும் செயல்முறையைப் பாருங்கள்.',
      disclaimer:'விளக்கக் காட்சிப்படுத்தல் • ஆவணப்படுத்தப்பட்ட கட்டிட அம்சங்களும், விளக்கத்தின் அடிப்படையிலான அகழ்வு நிலைகளும் தனித்தனியாகக் காட்டப்படுகின்றன.',
      previous:'முந்தையது', next:'அடுத்தது', voice:'குரல் விளக்கம்', narrated:'குரலுடன் பயணம்',
      close:'மூடு',
      stages:[
        {title:'இயற்கையான பாறை முகப்பு',tag:'ஆவணப்படுத்தப்பட்ட சூழல்',desc:'குகை 1 இயற்கையான பாறைத் தொகுதிக்குள் குடையப்பட்டுள்ளது. இந்த தொடக்கக் காட்சி, குகை வெளிப்படுவதற்கு முன் இருந்த பாறைத் தொகுதியைக் காட்டுகிறது.',note:'இயற்கையான பாறைதான் தொடக்க நிலை. மாமண்டூரில் பயன்படுத்தப்பட்ட கருவிகளும் சரியான பணிநிலைகளும் முழுமையாக ஆவணப்படுத்தப்படவில்லை.',voice:'முதலில் இயற்கையான பாறை முகப்பைப் பார்க்கிறோம். குடைவரைக் குகை என்பது தனித்தனி கற்களை ஒன்றுசேர்த்து கட்டப்படுவது அல்ல; பாறையிலிருந்து தேவையற்ற பகுதியை அகற்றுவதன் மூலம் உருவாக்கப்படுகிறது.'},
        {title:'கட்டிட அமைப்பைத் திட்டமிடுதல்',tag:'ஆவணப்படுத்தப்பட்ட கட்டிட அமைப்பு',desc:'குகை 1 தளத் திட்டம் மற்றும் முகப்புத் தோற்றத்தின் அடிப்படையில், கிழக்கு நோக்கிய முகப்பு, அர்த்தமண்டபம், இரண்டு தூண்கள், இரண்டு பக்கத் தூண்கள் மற்றும் ஒரு சன்னதி இடம் ஆகியவற்றை இங்கு காட்டுகிறோம்.',note:'தளத் திட்டமும் முகப்புத் தோற்றமும் ஆவணப்படுத்தப்பட்ட கட்டிட அமைப்பின் அடிப்படை. திட்டமிடும் செயல்முறையின் அனிமேஷன் விளக்கக் காட்சியாகும்.',voice:'அகழ்வுக்கு முன் தேவையான கட்டிட அமைப்பு திட்டமிடப்பட்டிருக்க வேண்டும். இங்கு குகை ஒன்றின் தளத் திட்டம் பாறையின் மீது காட்சிப்படுத்தப்படுகிறது: முகப்பு, மண்டபம், தூண்கள், பக்கத் தூண்கள் மற்றும் சன்னதி.'},
        {title:'அகழ்வைத் தொடங்குதல்',tag:'விளக்கத்தின் அடிப்படையிலான செயல்முறை',desc:'முன்புறத்திலும் உட்புறத்திலும் பாறைப் பொருள் படிப்படியாக அகற்றப்படுகிறது. தூண்கள் மற்றும் பிற கட்டிட உறுப்புகளாக அமைய வேண்டிய பகுதிகள் பாறையிலேயே விடப்படுகின்றன.',note:'இது படிப்படியாக நடைபெறும் அகழ்வின் கருத்தாக்கக் காட்சி; வரலாற்றில் நடந்த பணியின் ஒவ்வொரு நிலையையும் பதிவு செய்த காட்சி அல்ல.',voice:'குகை சேர்த்துக் கட்டப்படுவதில்லை; அது பாறையிலிருந்து அகற்றப்படுகிறது. முன்புறம் மற்றும் உட்புறத்திலிருந்து பாறை அகற்றப்படும் போது, சில பகுதிகள் கட்டிட உறுப்புகளாகத் தொடர்ந்து விடப்படுகின்றன.'},
        {title:'சாத்தியமான பாறை பிளக்கும் முறை',tag:'சாத்தியமான தொழில்நுட்பம்',desc:'ஒரு பாரம்பரிய கல் வேலைப்பாட்டு முறையில் துளைகளும் மர ஆப்புகளும் பயன்படுத்தப்பட்டன. மரம் தண்ணீரை உறிஞ்சி வீங்கும்போது அழுத்தம் உருவாகி, முன்கூட்டியே உருவாக்கப்பட்ட கோட்டில் பாறை பிளக்க உதவலாம்.',note:'முக்கியம்: இது அறியப்பட்ட பாரம்பரிய பாறை பிளக்கும் முறையின் விளக்கக் காட்சி. மாமண்டூரில் இதே முறை பயன்படுத்தப்பட்டது என்று உறுதிப்படுத்தப்பட்டதாகக் காட்டப்படவில்லை.',voice:'இங்கு ஒரு சாத்தியமான பாரம்பரிய பாறை பிளக்கும் முறையைப் பார்க்கிறோம். துளைகளில் மர ஆப்புகள் வைக்கப்படலாம். அவை தண்ணீரை உறிஞ்சி வீங்கும்போது அழுத்தம் உருவாகி, பாறை பிளக்க உதவலாம். மாமண்டூரில் பயன்படுத்தப்பட்ட சரியான முறை முழுமையாக ஆவணப்படுத்தப்படவில்லை.'},
        {title:'பாறைக்குள் ஆழமாக அகழ்தல்',tag:'விளக்கத்தின் அடிப்படையிலான செயல்முறை',desc:'அகழப்பட்ட இடம் மேலும் ஆழமாகிறது. தேவையற்ற பாறை அகற்றப்பட்டு, மேற்கூரை, தரை மற்றும் பின்சுவர் படிப்படியாகத் தெளிவாகின்றன.',note:'முடிக்கப்பட்ட இடவமைப்பு குகை 1-ன் ஆதாரங்களை அடிப்படையாகக் கொண்டது; இடைநிலை அகழ்வு வரிசை விளக்கக் காட்சியாகும்.',voice:'அகழ்வு உள்ளே தொடர்ந்து செல்லும்போது, குகையின் இடவமைப்பு தெளிவாகிறது. தேவையற்ற பாறையை அகற்றுவதன் மூலம் மேற்கூரை, தரை மற்றும் பின்சுவர் வடிவமைக்கப்படுகின்றன.'},
        {title:'தூண்கள் வெளிப்படுகின்றன',tag:'ஆவணப்படுத்தப்பட்ட வடிவம் + விளக்கம்',desc:'இரண்டு தூண்களும் இரண்டு பக்கத் தூண்களும் குடைவரைக் கட்டிட அமைப்பின் பகுதிகளாக பாறையில் விடப்படுகின்றன. அவற்றைச் சுற்றியுள்ள பாறை அகற்றப்பட்டதால் அவற்றின் வடிவம் வெளிப்படுகிறது.',note:'தூண்கள் மற்றும் பக்கத் தூண்கள் குகை 1-ன் ஆவணப்படுத்தப்பட்ட அமைப்புடன் தொடர்புடையவை. அவை படிப்படியாக வெளிப்படுவது விளக்கக் காட்சி.',voice:'இப்போது கட்டிட அமைப்பு தெளிவாகத் தெரிகிறது. இரண்டு தூண்களும் இரண்டு பக்கத் தூண்களும் அகழப்பட்ட மண்டபத்தில் பாறையின் ஒரு பகுதியாகத் தொடர்ந்து நிற்கின்றன.'},
        {title:'சன்னதி இடம் வெளிப்படுகிறது',tag:'ஆவணப்படுத்தப்பட்ட வடிவம் + விளக்கம்',desc:'பின்புறத்தில் உள்ள ஒற்றைச் சன்னதி இடம், அதைச் சுற்றியுள்ள பாறை அகற்றப்பட்டு நுழைவுப் பகுதி செம்மைப்படுத்தப்பட்டபோது வெளிப்படுகிறது.',note:'ஒற்றைச் சன்னதி குகை 1-ன் ஆவணப்படுத்தப்பட்ட தளத் திட்டத்தின் ஒரு பகுதியாகும். இங்கு காட்டப்படும் செதுக்கல் வரிசை விளக்கக் காட்சி.',voice:'குகையின் பின்புறத்தில் ஒற்றைச் சன்னதி இடம் வெளிப்படுகிறது. சுற்றியுள்ள பாறை அகற்றப்பட்டு, கட்டிட நுழைவுப் பகுதி செம்மைப்படுத்தப்படுவதை இந்தக் காட்சி விளக்குகிறது.'},
        {title:'பாறையிலிருந்து முடிக்கப்பட்ட குகை',tag:'முடிக்கப்பட்ட கட்டிட அமைப்பு',desc:'அகழ்வு முடிந்துள்ளது. முகப்பு, மண்டபம், தூண்கள், பக்கத் தூண்கள் மற்றும் சன்னதி ஆகியவற்றைக் கொண்ட குடைவரைக் கட்டிடமாக குகை 1-ஐ இப்போது புரிந்துகொள்ளலாம்.',note:'அடுத்ததாக YAAZHAI-யின் குகை 1 முப்பரிமாண மாதிரி, தளத் திட்டம், முகப்புத் தோற்றம், கல்வெட்டுகள் மற்றும் புகைப்பட ஆதாரங்களை ஆராயுங்கள்.',voice:'மாற்றம் நிறைவடைந்தது. திடமான பாறைத் தொகுதியிலிருந்து ஒரு குடைவரைக் கட்டிட இடம் உருவாகியுள்ளது. இப்போது YAAZHAI-யின் குகை ஒன்று மாதிரியையும் ஆதார அடுக்குகளையும் ஆராயலாம்.'}
      ]
    }
  };

  function currentLang(){
    return localStorage.getItem('yaazhai_lang')==='ta' ? 'ta' : 'en';
  }
  function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

  function rockBase(){
    return '<defs><linearGradient id="rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a765c"/><stop offset="1" stop-color="#654b3b"/></linearGradient><linearGradient id="cav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38291f"/><stop offset="1" stop-color="#17110e"/></linearGradient><filter id="shadow"><feDropShadow dx="0" dy="9" stdDeviation="8" flood-opacity=".28"/></filter></defs>';
  }
  function rockShell(){
    return '<path d="M90 45 Q130 22 185 38 L420 38 Q475 22 520 50 L560 95 L560 355 Q540 390 505 405 L95 405 Q60 390 40 355 L40 95Z" fill="url(#rb)" stroke="#b18a6d" stroke-width="3"/><path d="M78 92 Q110 65 150 66 M470 66 Q510 67 532 94 M65 330 Q110 355 145 360 M455 360 Q500 354 535 330" fill="none" stroke="#c09a7b" stroke-opacity=".35" stroke-width="4"/>';
  }
  function svgStage(i){
    var common=rockBase()+rockShell();
    var overlay='';
    if(i===0){
      overlay='<text x="300" y="220" text-anchor="middle" fill="#ead7c7" font-size="21" font-family="Georgia">NATURAL ROCK MASS</text><text x="300" y="248" text-anchor="middle" fill="#d5bba6" font-size="13" font-family="Arial">Before excavation</text>';
    } else if(i===1){
      overlay='<path d="M135 305 L135 145 L465 145 L465 305" fill="none" stroke="#f0d6ad" stroke-width="4" stroke-dasharray="10 8"/><path d="M180 145 L180 305 M420 145 L420 305 M245 145 L245 305 L355 305 L355 145" fill="none" stroke="#f0d6ad" stroke-width="3" opacity=".9"/><rect x="230" y="250" width="140" height="70" fill="none" stroke="#f0d6ad" stroke-width="3" stroke-dasharray="7 6"/><text x="300" y="105" text-anchor="middle" fill="#f6dfb9" font-size="18" font-family="Georgia">CAVE 1 PLAN • OVERLAY</text>';
    } else if(i===2){
      overlay='<path d="M125 110 Q125 85 150 75 L450 75 Q475 85 475 110 L475 330 L125 330Z" fill="url(#cav)" filter="url(#shadow)"/><path d="M155 100 L445 100" stroke="#c19a79" stroke-width="4" opacity=".35"/><path d="M100 330 L500 330" stroke="#d1af91" stroke-width="7" opacity=".5"/><path d="M115 150 L85 175 M130 120 L102 132 M470 145 L510 165" stroke="#d9b69a" stroke-width="3"/><text x="300" y="370" text-anchor="middle" fill="#ead7c7" font-size="15" font-family="Arial">Rock is removed progressively</text>';
    } else if(i===3){
      overlay='<path d="M125 110 Q125 85 150 75 L450 75 Q475 85 475 110 L475 330 L125 330Z" fill="url(#cav)"/><g stroke="#d8b995" stroke-width="2"><circle cx="175" cy="185" r="7" fill="#3a281e"/><circle cx="215" cy="185" r="7" fill="#3a281e"/><circle cx="255" cy="185" r="7" fill="#3a281e"/><circle cx="295" cy="185" r="7" fill="#3a281e"/><circle cx="335" cy="185" r="7" fill="#3a281e"/></g><g fill="#d6a979" stroke="#a77850" stroke-width="2"><path d="M165 170 l20 0 l-5 30 l-15 0z"/><path d="M205 170 l20 0 l-5 30 l-15 0z"/><path d="M245 170 l20 0 l-5 30 l-15 0z"/><path d="M285 170 l20 0 l-5 30 l-15 0z"/><path d="M325 170 l20 0 l-5 30 l-15 0z"/></g><path d="M145 220 Q220 255 300 220 T455 220" fill="none" stroke="#e8c79e" stroke-width="3" stroke-dasharray="9 7"/><text x="300" y="370" text-anchor="middle" fill="#ead7c7" font-size="14" font-family="Arial">Possible wedge-and-water visualization</text>';
    } else if(i===4){
      overlay='<path d="M110 105 Q110 72 145 60 L455 60 Q490 72 490 105 L490 340 L110 340Z" fill="url(#cav)" filter="url(#shadow)"/><path d="M105 340 L495 340" stroke="#d1af91" stroke-width="8" opacity=".5"/><path d="M135 105 L135 315 M465 105 L465 315" stroke="#8d6953" stroke-width="5" opacity=".45"/><text x="300" y="372" text-anchor="middle" fill="#ead7c7" font-size="15" font-family="Arial">The chamber develops inward</text>';
    } else if(i===5){
      overlay='<path d="M110 105 Q110 72 145 60 L455 60 Q490 72 490 105 L490 340 L110 340Z" fill="url(#cav)"/><g filter="url(#shadow)"><rect x="185" y="125" width="42" height="205" rx="3" fill="#9a765c" stroke="#c29b7b" stroke-width="3"/><rect x="373" y="125" width="42" height="205" rx="3" fill="#9a765c" stroke="#c29b7b" stroke-width="3"/><rect x="125" y="112" width="28" height="218" rx="3" fill="#8e6b54"/><rect x="447" y="112" width="28" height="218" rx="3" fill="#8e6b54"/></g><path d="M178 125 h56 M366 125 h56" stroke="#d8b995" stroke-width="7"/><text x="300" y="372" text-anchor="middle" fill="#ead7c7" font-size="15" font-family="Arial">Two pillars + two pilasters remain</text>';
    } else if(i===6){
      overlay='<path d="M110 105 Q110 72 145 60 L455 60 Q490 72 490 105 L490 340 L110 340Z" fill="url(#cav)"/><g><rect x="185" y="125" width="42" height="205" fill="#9a765c"/><rect x="373" y="125" width="42" height="205" fill="#9a765c"/><rect x="125" y="112" width="28" height="218" fill="#8e6b54"/><rect x="447" y="112" width="28" height="218" fill="#8e6b54"/></g><path d="M250 205 L350 205 L350 330 L250 330Z" fill="#1d1511" stroke="#c29b7b" stroke-width="5"/><path d="M260 215 L340 215 L340 330 L260 330Z" fill="#0e0a08"/><path d="M242 202 L358 202" stroke="#d2ad8c" stroke-width="7"/><text x="300" y="372" text-anchor="middle" fill="#ead7c7" font-size="15" font-family="Arial">Single shrine space revealed at the rear</text>';
    } else {
      overlay='<path d="M105 100 Q105 62 145 50 L455 50 Q495 62 495 100 L495 342 L105 342Z" fill="url(#cav)" filter="url(#shadow)"/><path d="M178 118 h56 M366 118 h56" stroke="#d8b995" stroke-width="7"/><rect x="185" y="118" width="42" height="212" fill="#a27b5e"/><rect x="373" y="118" width="42" height="212" fill="#a27b5e"/><rect x="125" y="106" width="28" height="224" fill="#927058"/><rect x="447" y="106" width="28" height="224" fill="#927058"/><path d="M242 198 L358 198 L358 330 L242 330Z" fill="#17100c" stroke="#c9a17e" stroke-width="5"/><path d="M252 208 L348 208 L348 330 L252 330Z" fill="#090706"/><path d="M105 100 Q300 60 495 100" fill="none" stroke="#d0aa88" stroke-width="5" opacity=".7"/><text x="300" y="372" text-anchor="middle" fill="#f0dbc3" font-size="16" font-family="Georgia">FROM ROCK → CAVE 1</text>';
    }
    return '<svg viewBox="0 0 600 420" role="img" aria-label="Cave 1 excavation stage">'+common+overlay+'</svg>';
  }

  function renderDots(){
    dots.innerHTML='';
    for(var i=0;i<8;i++){
      var b=document.createElement('button');
      b.type='button'; b.className='build-dot'+(i===current?' active':'');
      b.setAttribute('aria-label',(i+1)+' / 8');
      b.innerHTML='<i>'+(i+1)+'</i><span>'+T[lang].stages[i].title+'</span>';
      (function(n){b.addEventListener('click',function(){stopNarration();setStage(n,true);});})(i);
      dots.appendChild(b);
    }
  }
  function setStage(n,announce){
    current=Math.max(0,Math.min(7,n));
    var st=T[lang].stages[current];
    stageNo.textContent=String(current+1).padStart(2,'0')+' / 08';
    stageTag.textContent=st.tag;
    kicker.textContent=(lang==='ta'?'நிலை ':'STAGE ')+(current+1);
    heading.textContent=st.title;
    description.textContent=st.desc;
    note.innerHTML='<strong>'+(lang==='ta'?'குறிப்பு: ':'Note: ')+'</strong>'+esc(st.note);
    visual.innerHTML=svgStage(current);
    prev.disabled=current===0; next.disabled=current===7;
    renderDots();
    if(announce && autoRunning) speakStage(true);
  }

  function speakStage(autoMode){
    if(!('speechSynthesis' in window)||!window.SpeechSynthesisUtterance){
      if(autoMode) scheduleAuto(4200);
      return;
    }
    try{window.speechSynthesis.cancel();}catch(e){}
    var st=T[lang].stages[current];
    var u=new SpeechSynthesisUtterance(st.voice);
    u.lang=lang==='ta'?'ta-IN':'en-IN';
    u.rate=.88; u.pitch=1.02; u.volume=1;
    var voices=[];
    try{voices=window.speechSynthesis.getVoices()||[]}catch(e){}
    var wanted=lang==='ta'?['ta-IN','ta']:['en-IN','en-GB','en-US','en'];
    for(var i=0;i<wanted.length;i++){
      var found=voices.find(function(v){return (v.lang||'').toLowerCase()===wanted[i].toLowerCase();});
      if(found){u.voice=found;break;}
    }
    speaking=true;
    voice.classList.add('is-speaking');
    voice.innerHTML='⏹ <span>'+(lang==='ta'?'நிறுத்து':'Stop')+'</span>';
    u.onend=function(){speaking=false;voice.classList.remove('is-speaking');updateVoiceLabel();if(autoRunning) scheduleAuto(650);};
    u.onerror=function(){speaking=false;voice.classList.remove('is-speaking');updateVoiceLabel();if(autoRunning) scheduleAuto(1800);};
    try{window.speechSynthesis.speak(u);}catch(e){if(autoMode)scheduleAuto(4200);}
  }
  function updateVoiceLabel(){
    voice.innerHTML='🔊 <span>'+T[lang].voice+'</span>';
    auto.innerHTML=(autoRunning?'⏹ ':'▶ ')+'<span>'+T[lang].narrated+'</span>';
  }
  function scheduleAuto(ms){
    var token=autoToken;
    setTimeout(function(){
      if(!autoRunning||token!==autoToken)return;
      if(current>=7){autoRunning=false;updateVoiceLabel();return;}
      setStage(current+1,false);
      speakStage(true);
    },ms);
  }
  function stopNarration(){
    autoRunning=false;autoToken++;
    try{window.speechSynthesis.cancel();}catch(e){}
    speaking=false;voice.classList.remove('is-speaking');updateVoiceLabel();
  }
  function startNarration(){
    stopNarration();
    autoRunning=true;autoToken++;
    updateVoiceLabel();
    speakStage(true);
  }

  function refreshLang(){
    lang=currentLang();
    var pack=T[lang];
    document.querySelectorAll('[data-build-i18n]').forEach(function(el){
      var key=el.getAttribute('data-build-i18n');
      if(pack[key]) el.textContent=pack[key];
    });
    open.setAttribute('aria-label',pack.launchButton);
    close.setAttribute('aria-label',pack.close);
    setStage(current,false);
  }

  function show(){
    refreshLang();
    modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('elevation-open');
    current=0;setStage(0,false);
    setTimeout(function(){close.focus();},50);
  }
  function hide(){
    stopNarration();
    modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.classList.remove('elevation-open');
    open.focus();
  }

  open.addEventListener('click',show);
  close.addEventListener('click',hide);
  modal.querySelectorAll('[data-build-close]').forEach(function(el){el.addEventListener('click',hide);});
  prev.addEventListener('click',function(){stopNarration();setStage(current-1,true);});
  next.addEventListener('click',function(){stopNarration();setStage(current+1,true);});
  voice.addEventListener('click',function(){if(speaking){try{window.speechSynthesis.cancel();}catch(e){}speaking=false;voice.classList.remove('is-speaking');updateVoiceLabel();}else speakStage(false);});
  auto.addEventListener('click',function(){if(autoRunning)stopNarration();else startNarration();});
  document.addEventListener('keydown',function(e){
    if(!modal.classList.contains('open'))return;
    if(e.key==='Escape')hide();
    if(e.key==='ArrowRight'&&!next.disabled){stopNarration();setStage(current+1,true);}
    if(e.key==='ArrowLeft'&&!prev.disabled){stopNarration();setStage(current-1,true);}
  });
  window.addEventListener('storage',function(e){if(e.key==='yaazhai_lang')refreshLang();});
  setInterval(function(){var l=currentLang();if(l!==lang&&!modal.classList.contains('open')){lang=l;var pack=T[lang];document.querySelectorAll('[data-build-i18n]').forEach(function(el){var k=el.getAttribute('data-build-i18n');if(pack[k])el.textContent=pack[k];});}},700);
  refreshLang();
})();
