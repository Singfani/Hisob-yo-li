import type { AchievementDef, Station } from "../types";

export const DESERT_MAP_IMAGE = "/src/assets/images/khwarazm_desert_map_bg_1798182623125.jpg";
export const PARCHMENT_SCROLL_IMAGE = "/src/assets/images/parchment_scroll_bg_1798183134615.jpg";
export const CERTIFICATE_BG_IMAGE = "/src/assets/images/certificate_ornate_bg_1798182624885.jpg";
export const LESSON_STUDY_IMAGE = "/src/assets/images/lesson_study_bg_1798182626302.jpg";
export const AL_KHWARIZMI_VIDEO = "/assets/aistudio/gemini_generated_video_56ccafb4_4d95ad9f.mp4";

export const BLDG_GATE = "/src/assets/images/bldg_minaret_gate_1798183131797.jpg";
export const BLDG_CARAVANSERAI = "/src/assets/images/bldg_caravanserai_1798183132851.jpg";
export const BLDG_BRIDGE = "/src/assets/images/bldg_bridge_pavilion_1798183133681.jpg";
export const BLDG_MADRASA = "/src/assets/images/bldg_madrasa_1798183134068.jpg";
export const BLDG_OBSERVATORY = "/src/assets/images/bldg_observatory_1798183133709.jpg";

export const STATIONS: Station[] = [
  {
    id: "bekat-1",
    order: 1,
    name: "Kasrlar",
    region: "1-bekat",
    tagline: "Butun va bo'lak sirlari",
    description:
      "Birinchi bekatda biz Al-Xorazmiy bilan kasrlarni qo'shish, ayirish va qisqartirishni oson misollar bilan o'rganamiz.",
    x: 21,
    y: 66,
    image: BLDG_GATE,
    graph: "fraction",
    steps: [
      { id: "lesson", kind: "lesson", title: "Dars: Kasrlar dunyosi", subtitle: "Al-Xorazmiy tushuntirishi", coins: 25 },
      { id: "concept", kind: "concept", title: "Tushuncha varag'i", subtitle: "Qoidalar va namunalar", coins: 10 },
      { id: "test", kind: "test", title: "Sinov testi", subtitle: "3 ta tezkor savol", coins: 30 },
      { id: "homework", kind: "homework", title: "Uy vazifasi", subtitle: "Mustahkamlash mashqlari", coins: 35 },
    ],
    lesson: [
      {
        id: "x1",
        phase: "1 / 4 · Kirish",
        narration:
          "Assalomu alaykum, aziz shogird! Men Muhammad al-Xorazmiyman. Birinchi bekatga xush kelibsiz. Bugun biz kasrlar olamining ilk sirini ochamiz. Kasr — bu butun bir narsaning teng bo'laklarga bo'lingan qismidir.",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Kasr — butunning teng bo'lagi" }] },
          {
            graph: "fraction",
            tokens: [
              { t: "fr", n: "1", d: "4" },
              { t: "txt", v: " + " },
              { t: "fr", n: "2", d: "4" },
              { t: "txt", v: " = " },
              { t: "hl", v: "3/4" },
            ],
          },
          { kind: "ai", tokens: [{ t: "txt", v: "Maxraj bir xil bo'lsa, faqat suratlar qo'shiladi." }] },
        ],
      },
      {
        id: "x2",
        phase: "2 / 4 · Misol",
        narration:
          "Keling, tasavvur qilaylik: bir nonni besh teng bo'lakka bo'ldik. Avval ikki bo'lagini, keyin yana bir bo'lagini oldik. Jami nechta bo'lak bo'ladi? To'g'ri, ikki qo'shish bir — uch bo'lak, ya'ni beshdan uch!",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Misol: bir xil maxrajli kasrlar" }] },
          {
            tokens: [
              { t: "fr", n: "2", d: "5" },
              { t: "txt", v: " + " },
              { t: "fr", n: "1", d: "5" },
              { t: "txt", v: " = " },
              { t: "fr", n: "2 + 1", d: "5" },
              { t: "txt", v: " = " },
              { t: "hl", v: "3/5" },
            ],
          },
          { kind: "ai", tokens: [{ t: "txt", v: "Maxraj o'zgarmaydi — 5 bo'lib qolaveradi." }] },
        ],
      },
      {
        id: "x3",
        phase: "3 / 4 · Mashq",
        narration:
          "Endi o'zingiz urinib ko'ring! Sakkizdan uchga sakkizdan ikkini qo'shsak, qanday kasr hosil bo'ladi? Javobni variantlar orasidan tanlang.",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Hisoblang:" }] },
          {
            tokens: [
              { t: "fr", n: "3", d: "8" },
              { t: "txt", v: " + " },
              { t: "fr", n: "2", d: "8" },
              { t: "txt", v: " = ?" },
            ],
          },
        ],
        interactive: {
          type: "mcq",
          prompt: "To'g'ri javobni tanlang:",
          answer: "5/8",
          options: ["5/16", "5/8", "6/8", "1/8"],
          hint: "Maxraj 8 o'zgarmaydi, faqat 3 bilan 2 ni qo'shing.",
          correctNarration: "Barakalla, dono shogird! Uchga ikkini qo'shsak besh bo'ladi, javob sakkizdan besh.",
          wrongNarration: "Xavotir olmang, yana bir qarang: maxrajni qo'shmaymiz, faqat suratlarni qo'shamiz.",
          rewardCoins: 15,
        },
      },
      {
        id: "x4",
        phase: "4 / 4 · Qisqartirish",
        narration:
          "Ofarin! Kasrning surati va maxraji bitta songa bo'linsa, uni qisqartirish mumkin. Masalan, oltidan to'rt kasrini ikkiga qisqartirsak, uchdan ikki chiqadi. Endi sinov testiga o'tishingiz mumkin.",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Kasrni qisqartirish" }] },
          {
            tokens: [
              { t: "fr", n: "4", d: "6" },
              { t: "txt", v: " = " },
              { t: "fr", n: "4 ÷ 2", d: "6 ÷ 2" },
              { t: "txt", v: " = " },
              { t: "hl", v: "2/3" },
            ],
          },
          { kind: "ai", tokens: [{ t: "txt", v: "Sodda kasr bilan hisoblash har doim osonroq!" }] },
        ],
      },
    ],
    concept: {
      title: "Kasrlar qoidasi",
      summary: "Bir xil maxrajli kasrlarni qo'shish va ayirish hamda qisqartirish asoslari.",
      formula: [
        { t: "fr", n: "a", d: "c" },
        { t: "txt", v: " + " },
        { t: "fr", n: "b", d: "c" },
        { t: "txt", v: " = " },
        { t: "fr", n: "a + b", d: "c" },
      ],
      sections: [
        {
          id: "c1",
          title: "Surat va maxraj nima?",
          body: "Kasr chizig'idan yuqoridagi son — surat (nechta bo'lak olinganini bildiradi). Pastdagi son — maxraj (butun nechta teng bo'lakka bo'linganini ko'rsatadi).",
          highlight: true,
        },
        {
          id: "c2",
          title: "Qo'shish va ayirish",
          body: "Agar maxrajlar bir xil bo'lsa, maxraj o'sha-o'sha qoladi, faqat suratlar qo'shiladi yoki ayiriladi.",
        },
        {
          id: "c3",
          title: "Kasrni qisqartirish",
          body: "Surat va maxrajni ularning umumiy bo'luvchisiga bo'lsak, kasrning qiymati o'zgarmaydi, ammo yozuvi soddalashadi.",
        },
      ],
    },
    test: [
      {
        id: "xt1",
        question: [{ t: "fr", n: "2", d: "7" }, { t: "txt", v: " + " }, { t: "fr", n: "3", d: "7" }, { t: "txt", v: " = ?" }],
        options: ["5/14", "5/7", "6/7", "1/7"],
        answerIndex: 1,
        solution: [{ t: "txt", v: "Maxraj bir xil (7): " }, { t: "hl", v: "(2 + 3) / 7 = 5/7" }],
      },
      {
        id: "xt2",
        question: [{ t: "fr", n: "7", d: "9" }, { t: "txt", v: " − " }, { t: "fr", n: "4", d: "9" }, { t: "txt", v: " ni qisqartirib toping:" }],
        options: ["3/18", "1/3", "2/3", "3/5"],
        answerIndex: 1,
        solution: [{ t: "txt", v: "3/9 ni 3 ga qisqartiramiz: " }, { t: "hl", v: "1/3" }],
      },
      {
        id: "xt3",
        question: [{ t: "fr", n: "6", d: "10" }, { t: "txt", v: " kasrining eng qisqa ko'rinishi qaysi?" }],
        options: ["3/5", "2/5", "3/10", "6/5"],
        answerIndex: 0,
        solution: [{ t: "txt", v: "6 va 10 ni 2 ga bo'lamiz: " }, { t: "hl", v: "3/5" }],
      },
    ],
    homework: [
      {
        id: "xh1",
        question: [{ t: "txt", v: "Omborda " }, { t: "fr", n: "3", d: "8" }, { t: "txt", v: " qop bug'doy va " }, { t: "fr", n: "4", d: "8" }, { t: "txt", v: " qop arpa bor. Jami qancha?" }],
        options: ["7/16", "7/8", "1/8", "6/8"],
        answerIndex: 1,
        solution: [{ t: "txt", v: "3/8 + 4/8 = " }, { t: "hl", v: "7/8 qop" }],
      },
      {
        id: "xh2",
        question: [{ t: "txt", v: "1 − " }, { t: "fr", n: "2", d: "5" }, { t: "txt", v: " = ?" }],
        options: ["2/5", "3/5", "4/5", "1/5"],
        answerIndex: 1,
        solution: [{ t: "txt", v: "1 = 5/5. Demak 5/5 − 2/5 = " }, { t: "hl", v: "3/5" }],
      },
    ],
    exam: [],
  },
  {
    id: "bekat-2",
    order: 2,
    name: "Tenglamalar",
    region: "2-bekat",
    tagline: "Al-Jabr tarozisi",
    description:
      "Bu bekatda biz 'Al-Jabr val-Muqobala' usulini — ya'ni tenglamalarni tarozidek muvozanatda ushlab yechishni o'rganamiz.",
    x: 39,
    y: 42,
    image: BLDG_CARAVANSERAI,
    graph: "balance",
    steps: [
      { id: "lesson", kind: "lesson", title: "Dars: Al-Jabr va tarozi", subtitle: "Noma'lumni topish", coins: 30 },
      { id: "concept", kind: "concept", title: "Tushuncha varag'i", subtitle: "Tenglama qoidalari", coins: 10 },
      { id: "test", kind: "test", title: "Sinov testi", subtitle: "3 ta tenglama", coins: 35 },
      { id: "homework", kind: "homework", title: "Uy vazifasi", subtitle: "Hayotiy masalalar", coins: 35 },
    ],
    lesson: [
      {
        id: "u1",
        phase: "1 / 4 · G'oya",
        narration:
          "Ikkinchi bekatga xush kelibsiz! Algebra so'zi mening 'Al-Jabr' kitobim nomidan kelib chiqqan. Tenglamani ikki pallali taroziga o'xshating: bir pallasidan nimani olsak, ikkinchisidan ham xuddi shuni olamiz.",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Al-Jabr — tenglama muvozanati" }] },
          { graph: "balance", tokens: [{ t: "txt", v: "x + 5 = 12" }] },
          { kind: "ai", tokens: [{ t: "txt", v: "Ikkala tomondan 5 ni ayiramiz." }] },
        ],
      },
      {
        id: "u2",
        phase: "2 / 4 · Yechim",
        narration:
          "Qarang: x qo'shish besh teng o'n ikki. Ikkala tomondan beshni ayirsak, chapda faqat x qoladi, o'ngda esa yetti! Tekshirib ko'ramiz: yetti qo'shish besh chindan ham o'n ikki.",
        lines: [
          { tokens: [{ t: "txt", v: "x + 5 = 12" }] },
          { tokens: [{ t: "txt", v: "x = 12 − 5" }] },
          { tokens: [{ t: "hl", v: "x = 7" }] },
          { kind: "ai", tokens: [{ t: "txt", v: "Tekshiruv: 7 + 5 = 12 ✓" }] },
        ],
      },
      {
        id: "u3",
        phase: "3 / 4 · Mashq",
        narration:
          "Endi navbat sizga! Uch ko'paytirish x teng yigirma bir bo'lsa, x nechaga teng? Javobni son ko'rinishida kiriting.",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Tenglamani yeching:" }] },
          { tokens: [{ t: "txt", v: "3x = 21" }] },
        ],
        interactive: {
          type: "input",
          prompt: "x = ?",
          answer: "7",
          hint: "21 ni 3 ga bo'ling.",
          correctNarration: "Ajoyib! Yigirma birni uchga bo'lsak, yetti chiqadi. Haqiqiy al-jabrchi ekansiz!",
          wrongNarration: "Yana bir o'ylab ko'ring: uchga qaysi sonni ko'paytirsak yigirma bir bo'ladi?",
          rewardCoins: 20,
        },
      },
      {
        id: "u4",
        phase: "4 / 4 · Xulosa",
        narration:
          "Juda yaxshi! Hadni tenglikning bir tomonidan ikkinchisiga o'tkazganda uning ishorasi qarama-qarshisiga o'zgaradi: qo'shish ayirishga, ko'paytirish bo'lishga aylanadi.",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Qoida: ishora o'zgaradi" }] },
          { tokens: [{ t: "txt", v: "2x − 4 = 10  →  2x = 14" }] },
          { tokens: [{ t: "hl", v: "x = 7" }] },
        ],
      },
    ],
    concept: {
      title: "Al-Jabr qoidalari",
      summary: "Tenglamani muvozanatda saqlab, noma'lumni tez va xatosiz topish usuli.",
      formula: [{ t: "txt", v: "ax + b = c  ⇒  x = " }, { t: "fr", n: "c − b", d: "a" }],
      sections: [
        { id: "uc1", title: "Tarozi qonuni", body: "Tenglikning ikkala tomoniga bir xil sonni qo'shsak yoki ayirsak, tenglik buzilmaydi.", highlight: true },
        { id: "uc2", title: "Ishora almashishi", body: "Qo'shiluvchi narigi tomonga minus bo'lib, ayiriluvchi esa plyus bo'lib o'tadi." },
        { id: "uc3", title: "Har doim tekshiring", body: "Topilgan x qiymatini dastlabki tenglamaga qo'yib, chap va o'ng tomon tengligini tekshiring." },
      ],
    },
    test: [
      {
        id: "ut1",
        question: [{ t: "txt", v: "x − 8 = 15 bo'lsa, x = ?" }],
        options: ["7", "23", "21", "17"],
        answerIndex: 1,
        solution: [{ t: "txt", v: "x = 15 + 8 = " }, { t: "hl", v: "23" }],
      },
      {
        id: "ut2",
        question: [{ t: "txt", v: "2x + 3 = 13 bo'lsa, x = ?" }],
        options: ["4", "5", "6", "8"],
        answerIndex: 1,
        solution: [{ t: "txt", v: "2x = 10 → x = " }, { t: "hl", v: "5" }],
      },
      {
        id: "ut3",
        question: [{ t: "txt", v: "4x = 36 bo'lsa, x = ?" }],
        options: ["6", "8", "9", "12"],
        answerIndex: 2,
        solution: [{ t: "txt", v: "x = 36 ÷ 4 = " }, { t: "hl", v: "9" }],
      },
    ],
    homework: [
      {
        id: "uh1",
        question: [{ t: "txt", v: "Uchta bir xil kitob va 5 tanga jami 35 tanga. Bitta kitob necha tanga?" }],
        options: ["8", "10", "12", "15"],
        answerIndex: 1,
        solution: [{ t: "txt", v: "3x + 5 = 35 → 3x = 30 → " }, { t: "hl", v: "x = 10 tanga" }],
      },
    ],
    exam: [],
  },
  {
    id: "bekat-3",
    order: 3,
    name: "Nisbat va foiz",
    region: "3-bekat",
    tagline: "Proporsiya qonuni",
    description:
      "Savdoda va kundalik hayotda og'irlik, narx hamda masofani tez hisoblash uchun eng zarur vosita — proporsiya va foizlar.",
    x: 56,
    y: 63,
    image: BLDG_BRIDGE,
    graph: "proportion",
    steps: [
      { id: "lesson", kind: "lesson", title: "Dars: Proporsiya siri", subtitle: "Ko'paytma qoidasi", coins: 30 },
      { id: "concept", kind: "concept", title: "Tushuncha varag'i", subtitle: "Chetki va o'rta hadlar", coins: 10 },
      { id: "test", kind: "test", title: "Sinov testi", subtitle: "3 ta masala", coins: 40 },
    ],
    lesson: [
      {
        id: "a1",
        phase: "1 / 3 · Nisbat",
        narration:
          "Uchinchi bekatga yetib keldik! Ikki nisbatning tengligi proporsiya deyiladi. Proporsiyada chetki hadlar ko'paytmasi o'rta hadlar ko'paytmasiga teng bo'ladi!",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Proporsiyaning asosiy xossasi" }] },
          {
            graph: "proportion",
            tokens: [
              { t: "fr", n: "a", d: "b" },
              { t: "txt", v: " = " },
              { t: "fr", n: "c", d: "d" },
              { t: "txt", v: "  ⇒  " },
              { t: "hl", v: "a · d = b · c" },
            ],
          },
        ],
      },
      {
        id: "a2",
        phase: "2 / 3 · Mashq",
        narration:
          "Keling, birgalikda hisoblaymiz: to'rtdan ikki teng o'ndan x bo'lsa, x nechaga teng?",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Toping:" }] },
          {
            tokens: [
              { t: "fr", n: "2", d: "4" },
              { t: "txt", v: " = " },
              { t: "fr", n: "x", d: "10" },
            ],
          },
        ],
        interactive: {
          type: "mcq",
          prompt: "x ning qiymati nechaga teng?",
          answer: "5",
          options: ["4", "5", "6", "8"],
          hint: "2 · 10 = 4 · x → 20 = 4x.",
          correctNarration: "Zo'r! Ikki ko'paytirish o'n yigirma bo'ladi, to'rtga bo'lsak besh chiqadi.",
          wrongNarration: "Yana urinib ko'ring: o'nni ikkiga ko'paytirib, to'rtga bo'ling.",
          rewardCoins: 20,
        },
      },
      {
        id: "a3",
        phase: "3 / 3 · Foiz",
        narration:
          "Foiz — yuzdan bir qism demakdir. Demak yigirma besh foiz bu to'rtdan bir qism. Bu qoidani bilsangiz, kundalik hisoblarda ham adashmaysiz.",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "1% = 1/100" }] },
          { tokens: [{ t: "txt", v: "25% = " }, { t: "fr", n: "25", d: "100" }, { t: "txt", v: " = " }, { t: "hl", v: "1/4" }] },
          { kind: "ai", tokens: [{ t: "txt", v: "200 ning 25% i = 50." }] },
        ],
      },
    ],
    concept: {
      title: "Proporsiya va foizlar",
      summary: "Miqdorlarni tez taqqoslash va foiz ulushini topish formulalari.",
      formula: [{ t: "txt", v: "a · d = b · c" }],
      sections: [
        { id: "ac1", title: "Krest qoidasi", body: "a/b = c/d proporsiyasida qarama-qarshi turgan hadlar ko'paytmasi o'zaro teng bo'ladi.", highlight: true },
        { id: "ac2", title: "Foiz nima?", body: "Biror sonning 1% i uning 100 ga bo'linganiga teng. Masalan 500 ning 1% i — 5." },
      ],
    },
    test: [
      {
        id: "at1",
        question: [{ t: "txt", v: "300 ning 20% i nechaga teng?" }],
        options: ["30", "50", "60", "80"],
        answerIndex: 2,
        solution: [{ t: "txt", v: "300 · 0.20 = " }, { t: "hl", v: "60" }],
      },
      {
        id: "at2",
        question: [{ t: "fr", n: "3", d: "5" }, { t: "txt", v: " = " }, { t: "fr", n: "x", d: "20" }, { t: "txt", v: " bo'lsa, x = ?" }],
        options: ["8", "10", "12", "15"],
        answerIndex: 2,
        solution: [{ t: "txt", v: "x = (3 · 20) ÷ 5 = " }, { t: "hl", v: "12" }],
      },
      {
        id: "at3",
        question: [{ t: "txt", v: "50% qaysi kasrga teng?" }],
        options: ["1/4", "1/2", "1/5", "2/3"],
        answerIndex: 1,
        solution: [{ t: "txt", v: "50/100 = " }, { t: "hl", v: "1/2" }],
      },
    ],
    homework: [],
    exam: [],
  },
  {
    id: "bekat-4",
    order: 4,
    name: "Daraja va ildiz",
    region: "4-bekat",
    tagline: "Kvadrat va ildiz qonuni",
    description:
      "Geometriya va me'morchilikda kvadrat maydonlar, darajalar hamda kvadrat ildizlarning ahamiyatini o'rganing.",
    x: 72,
    y: 41,
    image: BLDG_MADRASA,
    graph: "root",
    steps: [
      { id: "lesson", kind: "lesson", title: "Dars: Ildiz va daraja", subtitle: "Kvadratning tomoni", coins: 35 },
      { id: "concept", kind: "concept", title: "Tushuncha varag'i", subtitle: "Kvadrat ildiz jadvali", coins: 15 },
      { id: "test", kind: "test", title: "Sinov testi", subtitle: "3 ta savol", coins: 40 },
    ],
    lesson: [
      {
        id: "b1",
        phase: "1 / 3 · Tushuncha",
        narration:
          "To'rtinchi bekatga xush kelibsiz! Sonni o'ziga ko'paytirish — uni kvadratga oshirishdir. Uning teskari amali esa kvadrat ildiz chiqarish deyiladi.",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Kvadrat va kvadrat ildiz" }] },
          { graph: "root", tokens: [{ t: "sup", b: "5", e: "2" }, { t: "txt", v: " = 25   ⇔   " }, { t: "rt", v: "25" }, { t: "txt", v: " = " }, { t: "hl", v: "5" }] },
        ],
      },
      {
        id: "b2",
        phase: "2 / 3 · Mashq",
        narration:
          "Hovlimiz kvadrat shaklida va maydoni oltmish to'rt kvadrat metr. Uning bitta tomoni necha metr bo'ladi?",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Hisoblang:" }] },
          { tokens: [{ t: "rt", v: "64" }, { t: "txt", v: " = ?" }] },
        ],
        interactive: {
          type: "input",
          prompt: "√64 = ?",
          answer: "8",
          hint: "Qaysi sonni o'ziga ko'paytirsak 64 chiqadi?",
          correctNarration: "Ofarin! Sakkiz ko'paytirish sakkiz — oltmish to'rt. Demak hovli tomoni sakkiz metr.",
          wrongNarration: "Yana o'ylab ko'ring: 7×7 = 49, undan keyingi son nechaga teng?",
          rewardCoins: 20,
        },
      },
      {
        id: "b3",
        phase: "3 / 3 · Yakun",
        narration:
          "Barakalla! Endi faqat bitta — beshinchi bekat qoldi. Tayyor bo'lsangiz, sinov testidan o'ting.",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Esda saqlang:" }] },
          { tokens: [{ t: "rt", v: "36" }, { t: "txt", v: " = 6,  " }, { t: "rt", v: "49" }, { t: "txt", v: " = 7,  " }, { t: "rt", v: "81" }, { t: "txt", v: " = 9" }] },
        ],
      },
    ],
    concept: {
      title: "Daraja va kvadrat ildiz",
      summary: "Sonning kvadrati va musbat kvadrat ildizini tez aniqlash.",
      formula: [{ t: "rt", v: "a²" }, { t: "txt", v: " = a  (a ≥ 0)" }],
      sections: [
        { id: "bc1", title: "Kvadrat ildiz", body: "√a deb kvadrati a ga teng bo'lgan nomanfiy songa aytiladi.", highlight: true },
        { id: "bc2", title: "Teskari amal", body: "Ildiz va kvadrat bir-birini bekor qiladi: masalan (√9)² = 9." },
      ],
    },
    test: [
      {
        id: "bt1",
        question: [{ t: "rt", v: "81" }, { t: "txt", v: " = ?" }],
        options: ["7", "8", "9", "11"],
        answerIndex: 2,
        solution: [{ t: "txt", v: "9 × 9 = 81 → " }, { t: "hl", v: "9" }],
      },
      {
        id: "bt2",
        question: [{ t: "sup", b: "4", e: "2" }, { t: "txt", v: " + " }, { t: "rt", v: "16" }, { t: "txt", v: " = ?" }],
        options: ["12", "18", "20", "24"],
        answerIndex: 2,
        solution: [{ t: "txt", v: "16 + 4 = " }, { t: "hl", v: "20" }],
      },
      {
        id: "bt3",
        question: [{ t: "rt", v: "100" }, { t: "txt", v: " − " }, { t: "rt", v: "25" }, { t: "txt", v: " = ?" }],
        options: ["3", "5", "7", "15"],
        answerIndex: 1,
        solution: [{ t: "txt", v: "10 − 5 = " }, { t: "hl", v: "5" }],
      },
    ],
    homework: [],
    exam: [],
  },
  {
    id: "bekat-5",
    order: 5,
    name: "Funksiyalar",
    region: "5-bekat",
    tagline: "Yakuniy imtihon va grafiklar",
    description:
      "Buyuk sayohatning cho'qqisi! Funksiyalar, parabola grafiklari va barcha bilimlaringizni sinovdan o'tkazadigan yakuniy imtihon.",
    x: 86,
    y: 58,
    image: BLDG_OBSERVATORY,
    graph: "parabola",
    steps: [
      { id: "lesson", kind: "lesson", title: "Dars: Funksiya va grafik", subtitle: "Parabola chizish", coins: 40 },
      { id: "exam", kind: "exam", title: "Yakuniy imtihon", subtitle: "Vaqtli 5 ta savol", coins: 80 },
    ],
    lesson: [
      {
        id: "s1",
        phase: "1 / 2 · Grafik",
        narration:
          "Tabriklayman, shogird! Beshinchi, yakuniy bekatga yetib keldik. Yulduzlar harakatini tushunish uchun biz funksiyalardan foydalanamiz. y teng x kvadrat funksiyasining grafigi parabola deb ataladi.",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "y = x²  —  parabola" }] },
          { graph: "parabola", tokens: [{ t: "txt", v: "x = 2  ⇒  y = " }, { t: "hl", v: "4" }] },
          { kind: "ai", tokens: [{ t: "txt", v: "x = −2 bo'lsa ham y = 4!" }] },
        ],
      },
      {
        id: "s2",
        phase: "2 / 2 · Imtihonga tayyor",
        narration:
          "Siz barcha asosiy bilimlarni egalladingiz. Endi yakuniy imtihondan muvaffaqiyatli o'tib, Al-Xorazmiy sertifikatini qo'lga kiriting!",
        lines: [
          { kind: "q", tokens: [{ t: "txt", v: "Tizim misoli:" }] },
          {
            tokens: [
              { t: "sys", lines: ["x + y = 10", "x − y = 4"] },
              { t: "txt", v: "  ⇒  " },
              { t: "hl", v: "x = 7, y = 3" },
            ],
          },
          { kind: "ai", tokens: [{ t: "txt", v: "Omad yor bo'lsin, aziz shogird!" }] },
        ],
      },
    ],
    concept: {
      title: "Kvadrat funksiya",
      summary: "y = x² grafigi koordinata boshidan o'tuvchi simmetrik parabola.",
      formula: [{ t: "txt", v: "y = a" }, { t: "sup", b: "x", e: "2" }],
      sections: [
        { id: "sc1", title: "Simmetriya", body: "Parabola y o'qiga nisbatan simmetrik, chunki manfiy sonning kvadrati ham musbat.", highlight: true },
      ],
    },
    test: [],
    homework: [],
    exam: [
      {
        id: "se1",
        question: [{ t: "fr", n: "3", d: "7" }, { t: "txt", v: " + " }, { t: "fr", n: "2", d: "7" }, { t: "txt", v: " = ?" }],
        options: ["5/7", "5/14", "6/7", "1/7"],
        answerIndex: 0,
        solution: [{ t: "hl", v: "(3 + 2)/7 = 5/7" }],
      },
      {
        id: "se2",
        question: [{ t: "txt", v: "5x − 5 = 20 bo'lsa, x = ?" }],
        options: ["3", "4", "5", "6"],
        answerIndex: 2,
        solution: [{ t: "txt", v: "5x = 25 → " }, { t: "hl", v: "x = 5" }],
      },
      {
        id: "se3",
        question: [{ t: "txt", v: "400 ning 15% i nechaga teng?" }],
        options: ["45", "50", "60", "75"],
        answerIndex: 2,
        solution: [{ t: "txt", v: "400 · 0.15 = " }, { t: "hl", v: "60" }],
      },
      {
        id: "se4",
        question: [{ t: "rt", v: "144" }, { t: "txt", v: " = ?" }],
        options: ["11", "12", "13", "14"],
        answerIndex: 1,
        solution: [{ t: "txt", v: "12 × 12 = 144 → " }, { t: "hl", v: "12" }],
      },
      {
        id: "se5",
        question: [{ t: "txt", v: "y = x² funksiyada x = −3 bo'lsa, y = ?" }],
        options: ["-9", "-6", "6", "9"],
        answerIndex: 3,
        solution: [{ t: "txt", v: "(−3)² = " }, { t: "hl", v: "9" }],
      },
    ],
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first_step",
    title: "Ilk qadam",
    description: "Birinchi darsni yoki mashqni muvaffaqiyatli yakunladingiz.",
    coins: 20,
    conditionLabel: "1 ta bosqich",
  },
  {
    id: "coin_100",
    title: "Oltin xazina",
    description: "Hisob yo'lida 100 dan ortiq oltin tanga to'pladingiz.",
    coins: 30,
    conditionLabel: "100+ tanga",
  },
  {
    id: "algebra_master",
    title: "Al-Jabr bilimdoni",
    description: "2-bekat darsini yakunlab, tenglamalar sirini ochdingiz.",
    coins: 40,
    conditionLabel: "2-bekat darsi",
  },
  {
    id: "scholar_star",
    title: "Buyuk kashfiyotchi",
    description: "Yakuniy imtihonni topshirib, sertifikat olishga erishdingiz.",
    coins: 60,
    conditionLabel: "Yakuniy imtihon",
  },
];

export const VOICE_OPTIONS = [
  {
    id: "scholar" as const,
    label: "Donishmand",
    subtitle: "Al-Xorazmiyga xos vazmin va chuqur erkak ovozi",
  },
  {
    id: "crisp" as const,
    label: "Vazmin ustoz",
    subtitle: "Dona-dona, aniq va tushunarli dars ohanggi",
  },
  {
    id: "warm" as const,
    label: "Jo'shqin ustoz",
    subtitle: "Iliq, ruhlantiruvchi va quvnoq erkak ovozi",
  },
];
