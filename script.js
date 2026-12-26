
 // MEMORY EXPRESS — FIXED SILENT VERSION — 94 MEDIA FILES
// MEDIA: exact filenames from your original ZIP.
// The folder MATUSMOTO is intentionally spelled as in your archive.
const photos = (folder, ids) =>
  ids.map(id => `photo/${folder}/587072293258416${id}.jpg`);
const videos = (folder, ids) =>
  ids.map(id => `photo/${folder}/video587072293212416${id}.mp4`);
const range = (a,b) => Array.from({length:b-a+1},(_,i)=>a+i);

const stations = [
  {
    name:"Izu-Nagaoka", jp:"伊豆長岡", short:"Izu",
    date:"27–28 novembre 2026",
    message:"Tra onsen, paesaggi e le prime avventure insieme.",
    media:photos("IZU",[1461,1453,1454,...range(1456,1460),...range(1462,1468),1540])
  },
  {
    name:"Matsumoto", jp:"松本", short:"Matsumoto",
    date:"28 novembre 2026",
    message:"Tra le montagne giapponesi e il castello illuminato.",
    media:[...photos("MATUSMOTO",[1538,...range(1531,1537),1539,1541,1544]),
           ...videos("MATUSMOTO",[4802,...range(4804,4808)])]
  },
  {
    name:"Narai-juku", jp:"奈良井宿", short:"Narai",
    date:"29 novembre 2026",
    message:"Un piccolo viaggio indietro nel tempo, tra le strade di Narai.",
    media:[...photos("NARAI",[1581,1583,1587,...range(1589,1597)]),
           ...videos("NARAI",[4812,4813])]
  },
  {
    name:"Kanazawa", jp:"金沢", short:"Kanazawa",
    date:"30 novembre – 1 dicembre 2026",
    message:"I colori dell'autunno, le nostre passeggiate e il kintsugi.",
    media:[...photos("KANAZAWA",[1687,1686,...range(1688,1697),
           ...range(1699,1710),...range(1712,1714)]),
           ...videos("KANAZAWA",[4817,4818,...range(4820,4828)]),
           // Kintsugi — new photos and videos (1 December)
           "photo/KANAZAWA/5870722932584163990.jpg",
           "photo/KANAZAWA/5870722932584163989.jpg",
           "photo/KANAZAWA/5870722932584163988.jpg",
           "photo/KANAZAWA/5870722932584163987.jpg",
           ...videos("KANAZAWA",[4909,4910,4911]),
           "photo/KANAZAWA/5870722932584163991.jpg",
           "photo/KANAZAWA/5870722932584163992.jpg"]
  }
];

// Wait until the HTML is fully available, including on GitHub Pages.
function initJourney() {
const $ = id => document.getElementById(id);
const photo=$("photo"), clip=$("clip"), travel=$("travelClip");
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const travelDuration=reduced?650:2600;
const photoDuration=3500;
const travelSource=videos("KANAZAWA",[4828])[0];
let station=-1, item=0, moving=false, auto=false, timer;

travel.src=travelSource;
travel.muted=true;
clip.muted=true;


function showScreen(id) {
  ["intro","journey","birthday"].forEach(s=>$(s).
