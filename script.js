
// ==========================================
// MEDIA AND DESTINATIONS
// ==========================================

const photos = (folder, ids) =>
  ids.map(id => `photo/${folder}/587072293258416${id}.jpg`);

const videos = (folder, ids) =>
  ids.map(id => `photo/${folder}/video587072293212416${id}.mp4`);

const range = (a, b) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);


const stations = [

  // ========================================
  // IZU
  // ========================================

  {
    name: "Izu-Nagaoka",
    jp: "伊豆長岡",
    short: "Izu",
    date: "27–28 novembre 2026",

    message:
      "Tra onsen, paesaggi e le prime avventure insieme.",

    media: photos("IZU", [
      1461,
      1453,
      1454,
      ...range(1456, 1460),
      ...range(1462, 1468),
      1540
    ])
  },


  // ========================================
  // MATSUMOTO
  // ========================================

  {
    name: "Matsumoto",
    jp: "松本",
    short: "Matsumoto",
    date: "28 novembre 2026",

    message:
      "Tra le montagne giapponesi e il castello illuminato.",

    media: [
      ...photos("MATUSMOTO", [
        1538,
        ...range(1531, 1537),
        1539,
        1541,
        1544
      ]),

      ...videos("MATUSMOTO", [
        4802,
        ...range(4804, 4808)
      ])
    ]
  },


  // ========================================
  // NARAI
  // ========================================

  {
    name: "Narai-juku",
    jp: "奈良井宿",
    short: "Narai",
    date: "29 novembre 2026",

    message:
      "Un piccolo viaggio indietro nel tempo, tra le strade di Narai.",

    media: [
      ...photos("NARAI", [
        1581,
        1583,
        1587,
        ...range(1589, 1597)
      ]),

      ...videos("NARAI", [
        4812,
        4813
      ])
    ]
  },


  // ========================================
  // KANAZAWA + KINTSUGI
  // ========================================

  {
    name: "Kanazawa",
    jp: "金沢",
    short: "Kanazawa",
    date: "30 novembre – 1 dicembre 2026",

    message:
      "I colori dell'autunno, le nostre passeggiate e il kintsugi.",

    media: [

      // Original Kanazawa photographs

      ...photos("KANAZAWA", [
        1687,
        1686,
        ...range(1688, 1697),
        ...range(1699, 1710),
        ...range(1712, 1714)
      ]),

      // Original Kanazawa videos

      ...videos("KANAZAWA", [
        4817,
        4818,
        ...range(4820, 4828)
      ]),

      // NEW KINTSUGI MEMORIES

      "photo/KANAZAWA/5870722932584163990.webp",

      "photo/KANAZAWA/5870722932584163989.webp",

      "photo/KANAZAWA/5870722932584163988.webp",

      "photo/KANAZAWA/5870722932584163987.webp",

      ...videos("KANAZAWA", [
        4909,
        4910,
        4911
      ]),

      "photo/KANAZAWA/5870722932584163991.webp",

      "photo/KANAZAWA/5870722932584163992.webp"

    ]
  }

];


// ==========================================
// SETTINGS
// ==========================================

const $ = id => document.getElementById(id);

const photo = $("photo");
const clip = $("clip");
const travel = $("travelClip");

const reduced = matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const travelDuration = reduced ? 650 : 2600;

const announcementTravelDuration = 5000;

const photoDuration = 3500;

const travelSource = videos("KANAZAWA", [4828])[0];

let station = -1;
let item = 0;
let moving = false;
let auto = false;
let timer;

travel.src = travelSource;
travel.muted = true;
clip.muted = true;


// ==========================================
// JAPANESE TRAIN ANNOUNCEMENTS
// ==========================================

// Set this to true when all five MP3 files
// are present inside the audio folder.

const USE_RECORDED_ANNOUNCEMENTS = true;

const announcements = [

  {
    text: "つぎは、いずながおかです。",
    file: "audio/izu.mp3"
  },

  {
    text: "つぎは、まつもとです。",
    file: "audio/matsumoto.mp3"
  },

  {
    text: "つぎは、ならいです。",
    file: "audio/narai.mp3"
  },

  {
    text: "つぎは、かなざわです。",
    file: "audio/kanazawa.mp3"
  },

  {
    text: "つぎのていしゃえきは、ひみつです。",
    file: "audio/surprise.mp3"
  }

];

let announcementsEnabled = true;

const speech = window.speechSynthesis;

let japaneseVoice = null;
let announcementAudio = null;
let currentUtterance = null;
let audioToken = 0;


// ==========================================
// JAPANESE BROWSER VOICE
// ==========================================

function loadJapaneseVoice() {

  if (!speech) return;

  const voices = speech.getVoices().filter(
    v => /^ja(?:[-_]|$)/i.test(v.lang)
  );

  japaneseVoice =
    voices.find(
      v => /Kyoko|Haruka|Nanami|Google|O-Ren/i.test(v.name)
    ) || voices[0] || null;

}

loadJapaneseVoice();

if (speech) {

  speech.addEventListener(
    "voiceschanged",
    loadJapaneseVoice
  );

}


// ==========================================
// AUDIO STATUS
// ==========================================

function soundStatus(message = "") {

  $("soundStatus").textContent = message;

  $("soundStatus").hidden = !message;

}


// ==========================================
// STOP ANNOUNCEMENT
// ==========================================

function stopAnnouncement() {

  audioToken++;

  if (announcementAudio) {

    announcementAudio.pause();

    announcementAudio = null;

  }

  if (speech) {

    speech.cancel();

  }

  currentUtterance = null;

}


// ==========================================
// SPEECH SYNTHESIS
// ==========================================

function speakJapanese(text) {

  if (!speech || !window.SpeechSynthesisUtterance) {

    soundStatus(
      "Voce giapponese non disponibile su questo browser."
    );

    return false;

  }

  loadJapaneseVoice();

  if (!japaneseVoice && speech.getVoices().length > 0) {

    soundStatus(
      "Voce giapponese non installata sul dispositivo."
    );

    return false;

  }

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = "ja-JP";

  if (japaneseVoice) {

    utterance.voice = japaneseVoice;

  }

  utterance.rate = 0.85;
  utterance.pitch = 1;
  utterance.volume = 0.9;

  const token = audioToken;

  utterance.onerror = event => {

    if (
      token === audioToken &&
      event.error !== "canceled" &&
      event.error !== "interrupted"
    ) {

      soundStatus(
        "Annuncio audio non disponibile."
      );

    }

  };

  currentUtterance = utterance;

  speech.speak(utterance);

  return true;

}


// ==========================================
// PLAY STATION ANNOUNCEMENT
// ==========================================

function announceStation(index) {

  stopAnnouncement();

  soundStatus();

  if (!announcementsEnabled) {

    return false;

  }

  const line = announcements[index];

  if (!line) {

    return false;

  }

  if (USE_RECORDED_ANNOUNCEMENTS) {

    const token = audioToken;

    announcementAudio = new Audio(line.file);

    announcementAudio.volume = 0.9;

    announcementAudio.play().catch(() => {

      if (
        token === audioToken &&
        announcementsEnabled
      ) {

        speakJapanese(line.text);

      }

    });

    return true;

  }

  return speakJapanese(line.text);

}


// ==========================================
// SOUND TOGGLE
// ==========================================

$("soundToggle").onclick = () => {

  announcementsEnabled = !announcementsEnabled;

  $("soundToggle").setAttribute(
    "aria-pressed",
    String(announcementsEnabled)
  );

  $("soundToggle").textContent =
    announcementsEnabled
      ? "🔊 Annunci attivi"
      : "🔇 Annunci disattivati";

  if (!announcementsEnabled) {

    stopAnnouncement();

  }

  soundStatus();

};


// ==========================================
// SCREEN MANAGEMENT
// ==========================================

function showScreen(id) {

  ["intro", "journey", "birthday"].forEach(s => {

    $(s).hidden = s !== id;

  });

}


// ==========================================
// MEDIA MANAGEMENT
// ==========================================

function stopMedia() {

  clearTimeout(timer);

  clip.pause();

  clip.removeAttribute("src");

  clip.load();

  clip.hidden = true;

  photo.hidden = true;

}


// ==========================================
// AUTOMATIC SLIDESHOW
// ==========================================

function setAuto(value) {

  auto = value;

  $("auto").textContent =
    auto
      ? "⏸ Pausa"
      : "▶ Scorri automaticamente";

  $("auto").setAttribute(
    "aria-pressed",
    String(auto)
  );

  clearTimeout(timer);

  if (auto && !moving && station >= 0) {

    schedule();

  }

}


function schedule() {

  clearTimeout(timer);

  if (!auto || moving) return;

  if (item === stations[station].media.length - 1) {

    if (clip.hidden || clip.ended) {

      setAuto(false);

    }

    return;

  }

  if (clip.hidden) {

    timer = setTimeout(
      () => changeItem(1),
      photoDuration
    );

  } else if (clip.ended) {

    changeItem(1);

  } else {

    clip.play().catch(
      () => setAuto(false)
    );

  }

}


// ==========================================
// DISPLAY PHOTOS AND VIDEOS
// ==========================================

function showMedia() {

  stopMedia();

  $("error").hidden = true;

  const list = stations[station].media;

  const src = list[item];

  const isVideo = src.endsWith(".mp4");

  $("counter").textContent =
    `${item + 1} / ${list.length}`;

  $("prevPhoto").disabled = item === 0;

  $("nextPhoto").disabled =
    item === list.length - 1;

  $("backdrop").style.backgroundImage =
    `url("${isVideo ? list[0] : src}")`;

  if (isVideo) {

    clip.hidden = false;

    clip.src = src;

    clip.muted = true;

    clip.play().catch(() => {});

  } else {

    photo.alt =
      "Ricordo a " + stations[station].name;

    photo.src = src;

    photo.hidden = false;

  }

  schedule();

}


// ==========================================
// CHANGE GALLERY ITEM
// ==========================================

function changeItem(delta) {

  if (moving || station < 0) return;

  const target = item + delta;

  if (
    target >= 0 &&
    target < stations[station].media.length
  ) {

    item = target;

    showMedia();

  }

}


// ==========================================
// VIDEO END EVENT
// ==========================================

clip.addEventListener("ended", () => {

  if (auto) {

    if (item < stations[station].media.length - 1) {

      changeItem(1);

    } else {

      setAuto(false);

    }

  }

});


// ==========================================
// MEDIA ERROR HANDLING
// ==========================================

photo.addEventListener("error", () => {

  if (!photo.hidden) {

    $("error").hidden = false;

  }

});


clip.addEventListener("error", () => {

  if (!clip.hidden) {

    $("error").hidden = false;

    setAuto(false);

  }

});


// ==========================================
// RAILWAY ROUTE INDICATOR
// ==========================================

function route() {

  $("route").replaceChildren();

  stations.forEach((s, i) => {

    const dot = document.createElement("div");

    dot.className =
      "stop" +
      (i <= station ? " done" : "") +
      (i === station ? " current" : "");

    const circle = document.createElement("i");

    dot.append(
      circle,
      document.createTextNode(s.short)
    );

    $("route").append(dot);

  });

}


// ==========================================
// TRAIN JOURNEY
// ==========================================

function travelTo(index) {

  if (moving) return;

  moving = true;

  setAuto(false);

  stopMedia();

  $("error").hidden = true;

  const secret = index === stations.length;

  const target = stations[index];

  $("boardLabel").textContent =
    "次は · PROSSIMA FERMATA";

  $("boardName").textContent =
    secret ? "Sorpresa" : target.name;

  $("boardJP").textContent =
    secret ? "ひみつです" : target.jp;

  $("date").textContent = "";

  $("name").textContent =
    "In viaggio…";

  $("message").textContent =
    "まもなく到着します";

  $("counter").textContent = "—";

  $("prevPhoto").disabled = true;

  $("nextPhoto").disabled = true;

  $("auto").disabled = true;

  $("nextStation").disabled = true;

  $("nextStation").textContent =
    "In viaggio…";

  $("glass").classList.add("moving");

  $("travelText").hidden = false;

  travel.hidden = false;

  if (travel.readyState >= 1) {

    travel.currentTime = 0;

  }

  travel.play().catch(() => {});

  const hasAnnouncement = announceStation(index);


  // ========================================
  // ARRIVAL AT DESTINATION
  // ========================================

  setTimeout(() => {

    travel.pause();

    travel.hidden = true;

    $("travelText").hidden = true;

    $("glass").classList.remove("moving");

    moving = false;


    // FINAL BIRTHDAY SURPRISE

    if (secret) {

      showScreen("birthday");

      return;

    }


    // STATION ARRIVAL

    station = index;

    item = 0;

    $("boardLabel").textContent =
      "到着 · ARRIVATI A";

    $("date").textContent =
      target.date;

    $("name").textContent =
      target.jp + " — " + target.name;

    $("message").textContent =
      target.message;

    $("nextStation").textContent =
      station === stations.length - 1
        ? "Un'ultima sorpresa →"
        : "Prossima fermata →";

    $("nextStation").disabled = false;

    $("auto").disabled = false;

    route();

    showMedia();

  }, hasAnnouncement
    ? announcementTravelDuration
    : travelDuration
  );

}


// ==========================================
// START JOURNEY
// ==========================================

$("start").onclick = () => {

  station = -1;

  item = 0;

  showScreen("journey");

  route();

  travelTo(0);

};


// ==========================================
// PREVIOUS PHOTO
// ==========================================

$("prevPhoto").onclick = () => {

  changeItem(-1);

};


// ==========================================
// NEXT PHOTO
// ==========================================

$("nextPhoto").onclick = () => {

  changeItem(1);

};


// ==========================================
// AUTOMATIC SLIDESHOW BUTTON
// ==========================================

$("auto").onclick = () => {

  setAuto(!auto);

};


// ==========================================
// NEXT STATION
// ==========================================

$("nextStation").onclick = () => {

  travelTo(station + 1);

};


// ==========================================
// REPLAY JOURNEY
// ==========================================

$("replay").onclick = () => {

  setAuto(false);

  stopAnnouncement();

  stopMedia();

  station = -1;

  showScreen("intro");

};
