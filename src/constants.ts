/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuizData } from './types';

export const QUIZ_DATA: QuizData = {
  "konstitutsiya": { 
    title: "⚖️ Konstitutsiya va Qonunchilik", 
    keywords: [
      "DAVLAT", "QONUN", "HUQUQ", "PREZIDENT", "TIL", "GERB", "MADHIYA", "BAYROQ", "SUD", "INSON", 
      "OZODLIK", "DEMOKRATIYA", "SAYLOV", "PARLAMENT", "SENAT", "DEPUTAT", "MODDA", "BOB", "TIZIM", "HOKIMIYAT", 
      "MAJLIS", "VAZIR", "ADLIYA", "PROKUROR", "HIMOYACHI", "VAZIFA", "JAVOBGARLIK", "MAJBURIYAT", "IJROYA", "QONUNCHILIK", 
      "REFERENDUM", "SUVERENITET", "MUSTAQILLIK", "HUDUD", "VILOYAT", "TUMAN", "SHAHR", "QISHLOQ", "MAHALLA", "OILABOSHI", 
      "TA'LIM", "SOG'LIQ", "MEHNAT", "DAM", "MULK", "MEROS", "SHAXS", "FUQARO", "JAMIYAT", "KONSTITUTSIYA"
    ],
    data: [
      { q: "O'zbekiston qanday davlat?", a: ["Huquqiy, ijtimoiy", "Monarxiya", "Diniy", "Sotsialistik"], c: 0 },
      { q: "Konstitutsiya qachon qabul qilingan?", a: ["1991", "1992", "1993", "1994"], c: 1 },
      { q: "O'zbekiston Respublikasining yangi tahrirdagi Konstitutsiyasi qachon qabul qilindi?", a: ["2023-yil 30-aprel", "2022-yil 8-dekabr", "1992-yil 8-dekabr", "2021-yil 1-sentyabr"], c: 0 },
      { q: "Konstitutsiyaga ko'ra, O'zbekiston Respublikasining davlat tili qaysi?", a: ["Rus tili", "O'zbek tili", "Qoraqalpoq tili", "Ingliz tili"], c: 1 },
      { q: "O'zbekiston Respublikasi Prezidentining vakolat muddati necha yil?", a: ["5 yil", "7 yil", "4 yil", "6 yil"], c: 1 }
    ]
  },
  "akt": { 
    title: "💻 AKT va Kiberxavfsizlik", 
    keywords: [
      "INTERNET", "KIBER", "EXCEL", "PROTOKOL", "VIRUS", "SERVER", "DASTUR", "KOMPYUTER", "MONITOR", "KLAVIATURA", 
      "SICHQONCHA", "PROTESSOR", "XOTIRA", "DISK", "BUG", "KOD", "ALGORITM", "BAZA", "SQL", "JAVA", 
      "PYTHON", "HTML", "CSS", "JAVASCRIPT", "REACT", "VITE", "NODE", "API", "BULUT", "WIFI", 
      "MODEM", "TARMOQ", "FIREWALL", "ANTIVIRUS", "LOGIN", "PAROL", "SHIFRLASH", "TO'LOV", "ILOVA", "SAYT", 
      "PORTAL", "TEXNOLOGIYA", "ROBOT", "INTELLEKT", "AVTOMAT", "SMARTFON", "GADJET", "CHIP", "ELEKTRON", "RAQAMLI"
    ],
    data: [
      { q: "Excelda yig'indi hisoblovchi formula?", a: ["=SUM", "=MIN", "=COUNT", "=MAX"], c: 0 },
      { q: "Kiberxavfsizlikda 'Phishing' nima?", a: ["Ma'lumotlarni o'g'irlash uchun soxta xabarlar", "Kompyuterni tezlashtirish", "O'yin turi", "Internetga ulanish usuli"], c: 0 },
      { q: "URL kengaytmasi nimani anglatadi?", a: ["Uniform Resource Locator", "Universal Radio Link", "United Road Line", "Under Real Light"], c: 0 },
      { q: "OSI modelida necha qatlam mavjud?", a: ["5", "6", "7", "8"], c: 2 },
      { q: "Protsessorning tezligi nima bilan o'lchanadi?", a: ["Gers (Hz)", "Bayt (B)", "Vat (W)", "Volt (V)"], c: 0 }
    ]
  },
  "mantiq": { 
    title: "🧠 Mantiqiy Savollar (IQ)", 
    keywords: [
      "MANTIQ", "SONLAR", "FIGURA", "BURCHAK", "SAVOL", "TAHLIL", "DIQQAT", "XOTIRA", "JAVOB", "TEZLIK", 
      "REAKSIYA", "KO'Z", "QULOQ", "MIYA", "FIKR", "MULOHAZA", "XULOSA", "TAQQOSLASH", "SINTEZ", "INDUKSIYA", 
      "DEDUKSIYA", "ABSTRAKT", "KONKRET", "OB'EKT", "SUB'EKT", "ELEMENT", "SHAKL", "O'LCHAM", "OG'IRLIK", "MASOFA", 
      "VAQT", "SIKL", "JARAYON", "NATIJA", "XATO", "TO'G'RI", "YOLG'ON", "HAQIQAT", "TASNIF", "TARTIB", 
      "DARAXT", "LABIRINT", "JUMBOQ", "REBUS", "MATEMATIKA", "GEOMETRIYA", "LOGIKA", "INTELLIGENT", "KOEFFITSIYENT", "BILIM"
    ],
    data: [
      { q: "2, 6, 12, 20... keyingi son?", a: ["24", "30", "32", "36"], c: 1 },
      { q: "Agar kecha dushanba bo'lsa, ertadan keyingi kun qaysi?", a: ["Payshanba", "Juma", "Chorshanba", "Shanba"], c: 0 },
      { q: "Qaysi so'z ortiqcha: Olma, Nok, Baqlajon, Shaftoli?", a: ["Olma", "Nok", "Baqlajon", "Shaftoli"], c: 2 },
      { q: "Soat 3:15 da soat va minut tillari orasidagi burchak necha gradus?", a: ["0", "7.5", "90", "15"], c: 1 },
      { q: "Uchta burchagi bor figuraning nomi nima?", a: ["Kvadrat", "Uchburchak", "Aylana", "To'rtburchak"], c: 1 }
    ]
  },
  "strategiya": { 
    title: "🚩 Strategiya va Siyosat", 
    keywords: [
      "MAQSAD", "RIVOJLANISH", "STRATEGIYA", "SIYOSAT", "BARQAROR", "VAKOLAT", "ISLOHOT", "REJA", "LOYIHA", "INVESTITSIYA", 
      "IQTISODIYOT", "EKSPORT", "IMPORT", "SANOAT", "QISHLOQ", "XIZMAT", "INFRASTRUKTURA", "TRANSPORT", "ENERGIYA", "EKOLOGIYA", 
      "TURIZM", "INNOVATSIYA", "ILM", "FAN", "MADANIYAT", "SPORT", "YOSHLAR", "AYOL", "OILA", "IJTIMOIY", 
      "XAVFSIZLIK", "TASHQI", "ICHKI", "HAMKORLIK", "SHARTNOMA", "BITIM", "DEKLARATSIYA", "REZOLYUTSIYA", "SAMMIT", "FORUM", 
      "KONFERENSIYA", "SEMINAR", "TRENING", "MONITORING", "BAHOLASH", "NAZORAT", "HISOBOT", "TARAQQIYOT", "MODERNIZATSIYA", "TRANSFORMASIYA"
    ],
    data: [
      { q: "O'zbekiston 2030 strategiyasi necha yo'nalishli?", a: ["3", "4", "5", "6"], c: 2 },
      { q: "Barqaror rivojlanish maqsadlari (BRM) soni nechta?", a: ["12", "15", "17", "20"], c: 2 },
      { q: "O'zbekiston qachon SHHTga a'zo bo'lgan?", a: ["2001", "1996", "2005", "2010"], c: 0 }
    ]
  },
  "til": { 
    title: "✍️ O'zbek tili va Nutq", 
    keywords: [
      "ALIFBO", "NUTQ", "IMLO", "UNLI", "UNDOSH", "LUG'AT", "TALAFFUZ", "MA'NO", "SO'Z", "JUMBI", 
      "GAP", "MATN", "SHE'R", "G'AZAL", "DOSTON", "HIKOYA", "ASAR", "KITOB", "QALAM", "QOG'OZ", 
      "SINONIM", "ANTONIM", "OMONIM", "PARONIM", "FRAZEOLOGIYA", "MORFOLOGIYA", "SINTAKSIS", "FONETIKA", "LEKSIKOLOGIYA", "USLUB", 
      "ADABIYOT", "MUNOSABAT", "IFODA", "TASHBEH", "SIFATLASH", "O'XSHATISH", "MUBOLAG'A", "KINOYA", "KESATIQ", "HAYAJON", 
      "TO'XTAM", "NUQTA", "VERGUL", "SO'ROQ", "UNDOV", "QAVS", "TIRIK", "O'LIK", "MUALLIF", "ADIB"
    ],
    data: [
      { q: "Davlat tili haqidagi qonun qachon qabul qilingan?", a: ["1989-yil 21-oktyabr", "1991-yil 1-sentyabr", "1992-yil 8-dekabr", "1995-yil 21-dekabr"], c: 0 },
      { q: "Qaysi gapda tinish belgisi to'g'ri qo'yilgan?", a: ["U keldi, lekin, ko'rmadi.", "U keldi, lekin ko'rmadi.", "U keldi lekin ko'rmadi.", "U keldi lekin, ko'rmadi."], c: 1 },
      { q: "O'zbek alifbosida nechta unli harf bor?", a: ["5ta", "6ta", "7ta", "8ta"], c: 1 }
    ]
  }
};

export const PRAISES = ["Barakalla!", "Ajoyib!", "Zukko!", "To'g'ri!"];
export const TIPS = ["Diqqatli bo'ling!", "Xato javob!", "Afsus...", "Yana bir urinib ko'ring."];
export const LOGIN_PASSWORD = "2026";

export const INITIAL_ACHIEVEMENTS = [
  { id: 'first_quiz', title: 'Ilk Qadam', description: 'Birinchi testni yakunladingiz', icon: '🎯' },
  { id: 'perfect_score', title: 'Mukammallik', description: 'Barcha savollarga to\'g\'ri javob berdingiz', icon: '🔥' },
  { id: 'fast_thinker', title: 'Tezkor Zukko', description: 'Testni juda tez yakunladingiz', icon: '⚡' },
  { id: 'loyal_user', title: 'Sodiq Foydalanuvchi', description: 'Ilovadan 5 marta foydalandingiz', icon: '👑' }
];
