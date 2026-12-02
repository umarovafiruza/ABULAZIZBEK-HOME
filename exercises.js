/* ==========================================================
   exercises.js
   - SETTINGS: umumiy sozlamalar
   - EXERCISES: mashqlar kutubxonasi (gifUrl maydoni bilan)
   - PLAN: 7 kunlik reja
   - FIGURES: ichki odamcha animatsiyalari (SVG kadrlari)

   GIF qo‘shish: mashqning gifUrl maydoniga fayl yo‘lini yozing,
   masalan:  gifUrl: 'gifs/squat.gif'
   Bo‘sh qoldirilsa (yoki fayl topilmasa), ichki animatsiya ko‘rsatiladi.
   ========================================================== */
'use strict';

const SETTINGS = {
  restSeconds: 10,  // mashqlar orasidagi dam olish vaqti
  readySeconds: 5   // birinchi mashqdan oldingi tayyorgarlik vaqti
};

/* ----------------------------------------------------------
   MASHQLAR KUTUBXONASI
   figure  - FIGURES ichidagi animatsiya kaliti
   seconds - mashq davomiyligi (soniya)
   ---------------------------------------------------------- */
const EXERCISES = {
  'jumping-jacks': {
    name: 'Sakrab ochilish (Jumping Jack)',
    seconds: 40,
    figure: 'jumping-jacks',
    gifUrl: '',
    steps: [
      'Oyoqlarni birlashtirib, qo‘llarni tana bo‘ylab tushirib tik turing.',
      'Sakrab, oyoqlarni yelkadan kengroq oching va qo‘llarni tepada birlashtiring.',
      'Xuddi shunday sakrab boshlang‘ich holatga qayting va ritmni to‘xtatmay davom eting.'
    ]
  },

  'squat': {
    name: 'Cho‘kkalash (Squat)',
    seconds: 40,
    figure: 'squat',
    gifUrl: '',
    steps: [
      'Oyoqlarni yelka kengligida qo‘ying, oyoq uchlari biroz tashqariga qarasin.',
      'Dumbani orqaga tortib, stulga o‘tirgandek sonlar polga parallel bo‘lguncha pasaying. Qo‘llar oldinga cho‘zilsin.',
      'Tovonlar bilan itarilib, sekin tik holatga qayting. Orqa doim tekis bo‘lsin.'
    ]
  },

  'squat-jump': {
    name: 'Sakrab cho‘kkalash',
    seconds: 40,
    figure: 'squat-jump',
    gifUrl: '',
    steps: [
      'Oyoqlarni yelka kengligida qo‘yib, sonlar parallel bo‘lguncha cho‘kkalang.',
      'Kuch bilan yuqoriga sakrang va qo‘llarni tepaga cho‘zing.',
      'Tizzalarni bukib yumshoq qo‘ning va darhol keyingi takrorga o‘ting.'
    ]
  },

  'crunch': {
    name: 'Qorin bukish (Crunch)',
    seconds: 35,
    figure: 'crunch',
    gifUrl: '',
    steps: [
      'Orqangiz bilan yoting, tizzalarni bukib, tovonlarni polga qo‘ying.',
      'Qo‘llarni ensa ostiga yengil qo‘ying, tirsaklar yon tomonga qarasin.',
      'Qorinni tarang qilib yelkalarni polidan ko‘taring, so‘ng sekin tushiring. Bo‘yinni qo‘llar bilan tortmang.'
    ]
  },

  'plank': {
    name: 'Planka',
    seconds: 40,
    figure: 'plank',
    gifUrl: '',
    steps: [
      'Tirsaklarni yelka ostiga qo‘ying va oyoq uchlariga tayanib turing.',
      'Tanani boshdan tovongacha tekis chiziqda tuting. Dumba ko‘tarilib ham, pastga osilib ham qolmasin.',
      'Qorin mushaklarini tarang tuting va nafasni bir tekis oling.'
    ]
  },

  'high-knees': {
    name: 'Tizzani baland ko‘tarish',
    seconds: 40,
    figure: 'high-knees',
    gifUrl: '',
    steps: [
      'Tik turing va qo‘llarni tirsakdan bukib ko‘krak oldida ushlang.',
      'Tizzalarni navbat bilan bel balandligigacha ko‘tarib, joyingizda yuguring.',
      'Oyoq uchida yengil qo‘ning va tanani tik tuting.'
    ]
  },

  'lunge': {
    name: 'Oldinga qadam tashlash (Lunge)',
    seconds: 40,
    figure: 'lunge',
    gifUrl: '',
    steps: [
      'Tik turing, qo‘llarni tana yonida tuting.',
      'Bir oyoq bilan katta qadam tashlab, ikkala tizza taxminan 90 gradus bo‘lguncha pasaying.',
      'Old oyoq bilan itarilib qayting va keyingi takrorda oyoqni almashtiring.'
    ]
  },

  'pushup': {
    name: 'Yerdan turib itarilish',
    seconds: 30,
    figure: 'pushup',
    gifUrl: '',
    steps: [
      'Qo‘llarni yelkadan biroz kengroq qo‘yib, tanani boshdan tovongacha tekis tuting.',
      'Tirsaklarni bukib, ko‘krakni polga yaqinlashtiring.',
      'Polni itarib, qo‘llarni yozing. Qiyin bo‘lsa, tizzalarga tayanib bajaring.'
    ]
  },

  'mountain-climber': {
    name: 'Tog‘ chiquvchi (Mountain Climber)',
    seconds: 40,
    figure: 'mountain-climber',
    gifUrl: '',
    steps: [
      'Qo‘llarni yelka ostiga qo‘yib, baland planka holatiga keling.',
      'Tizzalarni navbat bilan ko‘krak tomon tez tortib, oyoqlarni almashtiring.',
      'Dumbani past tuting, qorinni tarang qiling va nafasni bir tekis oling.'
    ]
  },

  'glute-bridge': {
    name: 'Dumba ko‘tarish (Ko‘prik)',
    seconds: 35,
    figure: 'glute-bridge',
    gifUrl: '',
    steps: [
      'Orqangiz bilan yoting, tizzalarni bukib, tovonlarni dumbaga yaqin qo‘ying.',
      'Tovonlardan itarilib, tizza, son va yelka bir chiziqqa kelguncha dumbani ko‘taring.',
      'Yuqorida 1-2 soniya ushlang va sekin tushiring.'
    ]
  },

  'leg-raise': {
    name: 'Oyoq ko‘tarish',
    seconds: 30,
    figure: 'leg-raise',
    gifUrl: '',
    steps: [
      'Orqangiz bilan yoting, oyoqlarni tekis cho‘zing, qo‘llar tana yonida bo‘lsin.',
      'Oyoqlarni tekis holda polga nisbatan 90 gradusgacha ko‘taring.',
      'Sekin tushiring, lekin polga tekkizmang. Bel polga yopishib tursin.'
    ]
  },

  'superman': {
    name: 'Superman (bel mushaklari)',
    seconds: 30,
    figure: 'superman',
    gifUrl: '',
    steps: [
      'Qorningiz bilan yoting, qo‘llar tana yonida, yuzingiz polga qaragan bo‘lsin.',
      'Ko‘krak va oyoqlarni bir vaqtda polidan ko‘taring.',
      'Yuqorida 2 soniya ushlang va sekin tushiring. Bo‘yinni ortiqcha ko‘tarmang.'
    ]
  },

  'side-bend': {
    name: 'Yon tomonga egilish',
    seconds: 40,
    figure: 'side-bend',
    gifUrl: '',
    steps: [
      'Oyoqlarni yelka kengligida qo‘ying va bir qo‘lingizni tepaga ko‘taring.',
      'Nafas chiqarib, tanani sekin yon tomonga egib, yon qovurg‘alardagi tortilishni his qiling.',
      'Nafas olib tik holatga qayting va tomonni almashtiring.'
    ]
  },

  'forward-fold': {
    name: 'Oldinga egilib cho‘zilish',
    seconds: 40,
    figure: 'forward-fold',
    gifUrl: '',
    steps: [
      'Tik turib, qo‘llarni tepaga cho‘zing va chuqur nafas oling.',
      'Nafas chiqarib, oldinga egiling va qo‘llarni polga qarab tushiring.',
      'Tizzalar biroz bukilgan bo‘lishi mumkin. Boshni bo‘shashtirib, orqa va oyoq orqasidagi tortilishni his qiling.'
    ]
  },

  'balance': {
    name: 'Bir oyoqda muvozanat',
    seconds: 30,
    figure: 'balance',
    gifUrl: '',
    steps: [
      'Tik turing va qo‘llarni yon tomonga ko‘tarib yuboring.',
      'Bir oyoqni tizzadan bukib ko‘taring va nigohni bir nuqtaga qadang.',
      'Tanani qimirlatmay ushlang. Vaqtning yarmidan keyin oyoqni almashtiring.'
    ]
  }
};

/* ----------------------------------------------------------
   7 KUNLIK REJA
   ---------------------------------------------------------- */
const PLAN = [
  {
    id: 1,
    title: 'Butun tana faolligi',
    description: 'Tanani isitadigan va umumiy chidamlilikni oshiradigan boshlang‘ich mashqlar.',
    exercises: ['jumping-jacks', 'squat', 'crunch', 'plank']
  },
  {
    id: 2,
    title: 'Qorin va bel mushaklari',
    description: 'Tananing markaziy mushaklarini mustahkamlaydigan tinch, lekin samarali mashqlar.',
    exercises: ['crunch', 'leg-raise', 'superman', 'plank']
  },
  {
    id: 3,
    title: 'Oyoq va muvozanat',
    description: 'Son, dumba va boldir mushaklari hamda tana muvozanati uchun mashqlar.',
    exercises: ['squat', 'lunge', 'glute-bridge', 'balance']
  },
  {
    id: 4,
    title: 'Yengil tiklanish',
    description: 'Mushaklarni bo‘shashtiradigan va harakatchanlikni oshiradigan yengil cho‘zilishlar.',
    exercises: ['side-bend', 'forward-fold', 'glute-bridge', 'balance']
  },
  {
    id: 5,
    title: 'Intensiv butun tana',
    description: 'Yurak urishini tezlashtiradigan va butun tanaga yuklama beradigan faol kun.',
    exercises: ['jumping-jacks', 'squat-jump', 'pushup', 'mountain-climber']
  },
  {
    id: 6,
    title: 'Qorin va chidamlilik',
    description: 'Qorin mushaklari va umumiy chidamlilikni oshirishga qaratilgan mashqlar.',
    exercises: ['high-knees', 'mountain-climber', 'crunch', 'plank']
  },
  {
    id: 7,
    title: 'Yakuniy sinov',
    description: 'Haftalik natijangizni sinab ko‘rish uchun eng kuchli mashqlar to‘plami.',
    exercises: ['jumping-jacks', 'pushup', 'squat-jump', 'plank']
  }
];

/* ----------------------------------------------------------
   ODAMCHA ANIMATSIYALARI
   Har bir kadr 11 ta bo‘g‘indan iborat (viewBox 300x300):
   h - bosh, n - bo‘yin/yelka, p - son (tos),
   le/lh - chap tirsak/kaft,  re/rh - o‘ng tirsak/kaft,
   lk/lf - chap tizza/oyoq,   rk/rf - o‘ng tizza/oyoq.
   side: true bo‘lsa, yon tomondan ko‘rinish (uzoqdagi
   a‘zolar och rangda chiziladi).
   period - to‘liq sikl (ms), kadrlar orasi silliq o‘tadi.
   ---------------------------------------------------------- */
const FIGURES = (() => {
  const KEYS = ['h', 'n', 'p', 'le', 'lh', 're', 'rh', 'lk', 'lf', 'rk', 'rf'];

  const P = (h, n, p, le, lh, re, rh, lk, lf, rk, rf) => ({ h, n, p, le, lh, re, rh, lk, lf, rk, rf });

  const shift = (pose, dx, dy) => {
    const out = {};
    KEYS.forEach((k) => { out[k] = [pose[k][0] + dx, pose[k][1] + dy]; });
    return out;
  };

  const mirror = (pose) => {
    const m = (pt) => [300 - pt[0], pt[1]];
    return {
      h: m(pose.h), n: m(pose.n), p: m(pose.p),
      le: m(pose.re), lh: m(pose.rh), re: m(pose.le), rh: m(pose.lh),
      lk: m(pose.rk), lf: m(pose.rf), rk: m(pose.lk), rf: m(pose.lf)
    };
  };

  const patch = (pose, changes) => Object.assign({}, pose, changes);

  /* --- Old tomondan ko‘rinish: tik turish --- */
  const standFront = P(
    [150, 68], [150, 93], [150, 168],
    [134, 122], [128, 155], [166, 122], [172, 155],
    [143, 216], [141, 266], [157, 216], [159, 266]
  );

  /* --- Yon tomondan ko‘rinish: tik turish --- */
  const standSide = P(
    [150, 68], [150, 93], [150, 168],
    [148, 125], [149, 158], [154, 125], [157, 158],
    [148, 218], [150, 266], [152, 218], [158, 266]
  );

  /* Jumping jack */
  const jjOpen = shift(P(
    [150, 68], [150, 93], [150, 168],
    [123, 72], [105, 44], [177, 72], [195, 44],
    [128, 215], [108, 262], [172, 215], [192, 262]
  ), 0, -10);

  /* Squat */
  const squatDown = P(
    [183, 128], [171, 151], [128, 212],
    [203, 150], [235, 150], [205, 152], [238, 152],
    [172, 222], [150, 266], [178, 222], [158, 266]
  );

  /* Sakrab cho‘kkalash */
  const squatJumpUp = shift(P(
    [150, 68], [150, 93], [150, 168],
    [166, 64], [178, 36], [170, 66], [184, 38],
    [148, 218], [150, 266], [152, 218], [158, 266]
  ), 0, -26);

  /* Crunch */
  const crunchDown = P(
    [62, 256], [86, 262], [156, 264],
    [100, 236], [74, 246], [96, 232], [70, 244],
    [190, 236], [228, 264], [194, 232], [232, 264]
  );
  const crunchUp = P(
    [84, 200], [102, 219], [156, 264],
    [122, 200], [96, 208], [118, 196], [92, 204],
    [190, 236], [228, 264], [194, 232], [232, 264]
  );

  /* Planka */
  const plankA = P(
    [60, 220], [86, 228], [158, 240],
    [80, 262], [112, 262], [86, 262], [118, 262],
    [203, 251], [250, 262], [205, 251], [252, 262]
  );
  const plankB = P(
    [60, 218], [86, 226], [158, 233],
    [80, 262], [112, 262], [86, 262], [118, 262],
    [203, 246], [250, 262], [205, 246], [252, 262]
  );

  /* Tizzani baland ko‘tarish */
  const hkA = P(
    [150, 68], [150, 93], [150, 168],
    [128, 126], [134, 152], [172, 118], [166, 92],
    [138, 134], [140, 176], [158, 216], [159, 266]
  );
  const hkB = mirror(hkA);

  /* Lunge */
  const lungeDown = P(
    [150, 118], [150, 143], [150, 218],
    [146, 176], [146, 208], [154, 176], [154, 208],
    [110, 250], [62, 264], [200, 218], [200, 266]
  );

  /* Yerdan turib itarilish */
  const puUp = P(
    [76, 188], [100, 196], [169, 225],
    [97, 230], [97, 264], [103, 230], [103, 264],
    [211, 243], [258, 262], [213, 244], [258, 262]
  );
  const puDown = P(
    [68, 238], [92, 244], [163, 252],
    [124, 243], [98, 264], [126, 243], [102, 264],
    [208, 257], [258, 262], [210, 257], [258, 262]
  );

  /* Tog‘ chiquvchi */
  const mcA = patch(puUp, { lk: [132, 216], lf: [152, 260], rk: [213, 244], rf: [258, 262] });
  const mcB = patch(puUp, { lk: [211, 243], lf: [256, 262], rk: [134, 214], rf: [154, 260] });

  /* Dumba ko‘tarish (ko‘prik) */
  const gbDown = P(
    [62, 256], [86, 262], [156, 264],
    [116, 264], [148, 264], [118, 265], [150, 265],
    [190, 236], [228, 264], [194, 232], [232, 264]
  );
  const gbUp = P(
    [80, 256], [104, 258], [164, 212],
    [136, 264], [168, 266], [136, 265], [168, 266],
    [208, 223], [228, 264], [212, 222], [232, 264]
  );

  /* Oyoq ko‘tarish */
  const lrDown = P(
    [62, 256], [86, 262], [156, 264],
    [116, 264], [148, 264], [118, 265], [150, 265],
    [204, 264], [252, 264], [204, 266], [252, 266]
  );
  const lrUp = patch(lrDown, { lk: [158, 214], lf: [160, 166], rk: [160, 214], rf: [162, 166] });

  /* Superman */
  const spDown = P(
    [68, 256], [92, 262], [166, 264],
    [124, 264], [156, 264], [126, 265], [158, 265],
    [214, 264], [262, 264], [216, 265], [264, 265]
  );
  const spUp = P(
    [74, 224], [98, 232], [166, 264],
    [130, 236], [164, 240], [132, 238], [166, 242],
    [214, 252], [262, 240], [216, 253], [264, 241]
  );

  /* Yon tomonga egilish */
  const sbA = P(
    [106, 78], [118, 100], [150, 168],
    [104, 130], [128, 158], [136, 66], [110, 42],
    [143, 216], [141, 266], [157, 216], [159, 266]
  );
  const sbB = mirror(sbA);

  /* Oldinga egilib cho‘zilish */
  const ffUp = P(
    [150, 68], [150, 93], [150, 168],
    [166, 64], [178, 36], [170, 66], [184, 38],
    [148, 218], [150, 266], [152, 218], [158, 266]
  );
  const ffDown = P(
    [206, 240], [196, 214], [138, 170],
    [202, 244], [208, 268], [204, 244], [210, 268],
    [144, 220], [150, 266], [146, 220], [158, 266]
  );

  /* Bir oyoqda muvozanat */
  const balA = P(
    [150, 68], [150, 93], [150, 168],
    [116, 96], [82, 100], [184, 96], [218, 100],
    [136, 142], [140, 184], [152, 218], [152, 266]
  );
  const balB = P(
    [153, 68], [152, 93], [151, 168],
    [116, 103], [82, 110], [184, 89], [218, 84],
    [137, 144], [142, 186], [152, 218], [152, 266]
  );

  return {
    'jumping-jacks':    { side: false, period: 1000, frames: [standFront, jjOpen] },
    'squat':            { side: true,  period: 2000, frames: [standSide, squatDown] },
    'squat-jump':       { side: true,  period: 1300, frames: [squatDown, squatJumpUp] },
    'crunch':           { side: true,  period: 1800, frames: [crunchDown, crunchUp] },
    'plank':            { side: true,  period: 2600, frames: [plankA, plankB] },
    'high-knees':       { side: false, period: 700,  frames: [hkA, hkB] },
    'lunge':            { side: true,  period: 2200, frames: [standSide, lungeDown] },
    'pushup':           { side: true,  period: 1800, frames: [puUp, puDown] },
    'mountain-climber': { side: true,  period: 700,  frames: [mcA, mcB] },
    'glute-bridge':     { side: true,  period: 2400, frames: [gbDown, gbUp] },
    'leg-raise':        { side: true,  period: 2400, frames: [lrDown, lrUp] },
    'superman':         { side: true,  period: 2600, frames: [spDown, spUp] },
    'side-bend':        { side: false, period: 3600, frames: [sbA, sbB] },
    'forward-fold':     { side: true,  period: 4000, frames: [ffUp, ffDown] },
    'balance':          { side: false, period: 3000, frames: [balA, balB] }
  };
})();
