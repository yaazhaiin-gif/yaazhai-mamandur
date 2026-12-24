/* u = horizontal position of an arrow (0..1 across the panorama), d = metres from the camera. Open tour.html?cave=1&scene=2&edit=1 and click the image to read u / d. */
window.TOUR = {
 "camH": 1.6,
 "caves": [
  {
   "id": 1,
   "name": {
    "en": "Cave 1",
    "ta": "குகை 1"
   },
   "blurb": {
    "en": "A Mahendra-style Pallava cave facing east, with an ardha mandapa, two massive pillars carrying lotus medallions, and a shrine with a Vishnu attribution.",
    "ta": "கிழக்கு நோக்கிய மகேந்திர பாணிப் பல்லவக் குகை. தாமரைப் பதக்கங்களுடன் கூடிய இரண்டு பெரிய தூண்களுடன் அர்த்த மண்டபமும், விஷ்ணுவுடன் இணைத்துக் கூறப்படும் கருவறையும் உள்ளன."
   },
   "cover": "../assets/mamandur/field_photos/cave1/facade.webp",
   "scenes": [
    {
     "id": "c1s0",
     "title": {
      "en": "Approach",
      "ta": "அணுகுபாதை"
     },
     "heading": 0.603,
     "thumb": "img/thumbs/c1s0.jpg",
     "tiers": {
      "ultra": {
       "path": "tiles/c1s0/16k",
       "cols": 8,
       "rows": 4
      },
      "high": {
       "path": "tiles/c1s0/8k",
       "cols": 4,
       "rows": 2
      }
     },
     "arrows": {
      "next": {
       "u": 0.603,
       "d": 3.8
      },
      "back": null
     }
    },
    {
     "id": "c1s1",
     "title": {
      "en": "Facade",
      "ta": "முகப்பு"
     },
     "heading": 0.475,
     "thumb": "img/thumbs/c1s1.jpg",
     "tiers": {
      "ultra": {
       "path": "tiles/c1s1/16k",
       "cols": 8,
       "rows": 4
      },
      "high": {
       "path": "tiles/c1s1/8k",
       "cols": 4,
       "rows": 2
      }
     },
     "arrows": {
      "next": {
       "u": 0.475,
       "d": 3.4
      },
      "back": {
       "u": 0.975,
       "d": 3.4
      }
     }
    },
    {
     "id": "c1s2",
     "title": {
      "en": "Inside the cave",
      "ta": "குகையின் உள்ளே"
     },
     "heading": 0.25,
     "thumb": "img/thumbs/c1s2.jpg",
     "tiers": {
      "ultra": {
       "path": "tiles/c1s2/8k",
       "cols": 4,
       "rows": 2
      },
      "high": {
       "path": "tiles/c1s2/8k",
       "cols": 4,
       "rows": 2
      }
     },
     "arrows": {
      "next": null,
      "back": {
       "u": 0.727,
       "d": 3.0
      }
     }
    }
   ]
  },
  {
   "id": 2,
   "name": {
    "en": "Cave 2",
    "ta": "குகை 2"
   },
   "blurb": {
    "en": "The Rudravalisvaram Temple: a three-shrine cave attributed to Mahendravarman I, with two later Chola inscriptions inside.",
    "ta": "ருத்ரவாலீஸ்வரம் கோயில்: மகேந்திரவர்மனுடன் இணைத்துக் கூறப்படும் மூன்று சன்னதிக் குகை. உள்ளே பிற்காலச் சோழர் கல்வெட்டுகள் இரண்டு உள்ளன."
   },
   "cover": "../assets/mamandur/field_photos/cave2/facade.webp",
   "scenes": [
    {
     "id": "c2s0",
     "title": {
      "en": "Approach",
      "ta": "அணுகுபாதை"
     },
     "heading": 0.44,
     "thumb": "img/thumbs/c2s0.jpg",
     "tiers": {
      "ultra": {
       "path": "tiles/c1s0/16k",
       "cols": 8,
       "rows": 4
      },
      "high": {
       "path": "tiles/c1s0/8k",
       "cols": 4,
       "rows": 2
      }
     },
     "arrows": {
      "next": {
       "u": 0.44,
       "d": 3.8
      },
      "back": null
     }
    },
    {
     "id": "c2s1",
     "title": {
      "en": "Grilled facade",
      "ta": "இரும்புக் கிராதி முகப்பு"
     },
     "heading": 0.485,
     "thumb": "img/thumbs/c2s1.jpg",
     "tiers": {
      "ultra": {
       "path": "tiles/c2s1/16k",
       "cols": 8,
       "rows": 4
      },
      "high": {
       "path": "tiles/c2s1/8k",
       "cols": 4,
       "rows": 2
      }
     },
     "arrows": {
      "next": null,
      "back": {
       "u": 0.985,
       "d": 3.2
      }
     }
    }
   ]
  },
  {
   "id": 3,
   "name": {
    "en": "Cave 3",
    "ta": "குகை 3"
   },
   "blurb": {
    "en": "The larger unfinished cave, from the time of Narasimhavarman I: seven pillars on the eastern facade and five shrine cells on the back wall.",
    "ta": "முதலாம் நரசிம்மவர்மன் காலத்தைச் சேர்ந்த பெரிய முடிக்கப்படாத குகை. கிழக்கு முகப்பில் ஏழு தூண்களும், பின்சுவரில் ஐந்து சன்னதி அறைகளும் உள்ளன."
   },
   "cover": "../assets/mamandur/field_photos/cave3/facade.webp",
   "scenes": [
    {
     "id": "c3s0",
     "title": {
      "en": "Approach path",
      "ta": "அணுகுபாதை"
     },
     "heading": 0.6,
     "thumb": "img/thumbs/c3s0.jpg",
     "tiers": {
      "ultra": {
       "path": "tiles/c3s0/16k",
       "cols": 8,
       "rows": 4
      },
      "high": {
       "path": "tiles/c3s0/8k",
       "cols": 4,
       "rows": 2
      }
     },
     "arrows": {
      "next": {
       "u": 0.74,
       "d": 3.4
      },
      "back": null
     }
    },
    {
     "id": "c3s1",
     "title": {
      "en": "Platform and facade",
      "ta": "மேடையும் முகப்பும்"
     },
     "heading": 0.83,
     "thumb": "img/thumbs/c3s1.jpg",
     "tiers": {
      "ultra": {
       "path": "tiles/c3s1/16k",
       "cols": 8,
       "rows": 4
      },
      "high": {
       "path": "tiles/c3s1/8k",
       "cols": 4,
       "rows": 2
      }
     },
     "arrows": {
      "next": {
       "u": 0.83,
       "d": 3.4
      },
      "back": {
       "u": 0.37,
       "d": 3.4
      }
     }
    },
    {
     "id": "c3s2",
     "title": {
      "en": "Pillared corridor",
      "ta": "தூண்கள் கொண்ட நடைபாதை"
     },
     "heading": 0.469,
     "thumb": "img/thumbs/c3s2.jpg",
     "tiers": {
      "ultra": {
       "path": "tiles/c3s2/16k",
       "cols": 8,
       "rows": 4
      },
      "high": {
       "path": "tiles/c3s2/8k",
       "cols": 4,
       "rows": 2
      }
     },
     "arrows": {
      "next": {
       "u": 0.469,
       "d": 3.0
      },
      "back": {
       "u": 0.223,
       "d": 3.0
      }
     }
    },
    {
     "id": "c3s3",
     "title": {
      "en": "Inner hall",
      "ta": "உள் மண்டபம்"
     },
     "heading": 0.475,
     "thumb": "img/thumbs/c3s3.jpg",
     "tiers": {
      "ultra": {
       "path": "tiles/c3s3/8k",
       "cols": 4,
       "rows": 2
      },
      "high": {
       "path": "tiles/c3s3/8k",
       "cols": 4,
       "rows": 2
      }
     },
     "arrows": {
      "next": null,
      "back": {
       "u": 0.97,
       "d": 3.0
      }
     }
    }
   ]
  },
  {
   "id": 4,
   "name": {
    "en": "Cave 4",
    "ta": "குகை 4"
   },
   "blurb": {
    "en": "The smaller unfinished cave, southernmost of the four, with two pillars, two pilasters and three intended shrine cells. A natural rock fault likely stopped the work.",
    "ta": "நான்கு குகைகளில் தெற்கே உள்ள சிறிய முடிக்கப்படாத குகை. இரண்டு தூண்கள், இரண்டு சுவர்த்தூண்கள், மூன்று திட்டமிட்ட சன்னதி அறைகள் உள்ளன. இயற்கைப் பாறைப் பிளவே பணியை நிறுத்தியிருக்கலாம்."
   },
   "cover": "../assets/mamandur/field_photos/cave4/facade.webp",
   "scenes": [
    {
     "id": "c4s0",
     "title": {
      "en": "Facade",
      "ta": "முகப்பு"
     },
     "heading": 0.49,
     "thumb": "img/thumbs/c4s0.jpg",
     "tiers": {
      "ultra": {
       "path": "tiles/c4s0/16k",
       "cols": 8,
       "rows": 4
      },
      "high": {
       "path": "tiles/c4s0/8k",
       "cols": 4,
       "rows": 2
      }
     },
     "arrows": {
      "next": null,
      "back": null
     }
    }
   ]
  }
 ]
};

/* Where the panorama tiles are hosted (set in js/config.js). */
(function(){var b=window.YAAZHAI_VR_TILES_BASE||'tiles/';if(b.slice(-1)!=='/')b+='/';
window.TOUR.caves.forEach(function(c){c.scenes.forEach(function(s){['ultra','high'].forEach(function(k){s.tiers[k].path=s.tiers[k].path.replace(/^tiles\//,b);});});});})();
