import type {
  Faoliyat,
  Lead,
  LeadBosqich,
  Mijoz,
  Sozlamalar,
  Ustuvorlik,
  Vazifa,
  VazifaHolati,
} from '../types/crm';

const sana = (siljitish: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + siljitish);
  return d.toISOString().slice(0, 10);
};

export const bugunIso = (): string => new Date().toISOString().slice(0, 10);

export const bosqichlar: LeadBosqich[] = [
  'Yangi',
  'Malakali',
  'Taklif',
  'Muzokara',
  'Yutildi',
  "Yo'qotildi",
];

export const vazifaHolatlari: VazifaHolati[] = ['Reja', 'Jarayonda', 'Bajarildi'];

export const ustuvorliklar: Ustuvorlik[] = ['Past', "O'rta", 'Yuqori'];

export const mijozHolatlari = ['Faol', "To'lov kutilmoqda", 'Risk', 'Arxiv'] as const;

export const menejerlar = [
  'Aziza Rahmonova',
  'Sardor Ismoilov',
  'Madina Qodirova',
  'Shaxzod Karimov',
];

export const manbalar = ['Tavsiyanoma', 'Telegram', 'Instagram', 'Sayt', "Sovuq qo'ng'iroq"];

export const boshlangichLeadlar: Lead[] = [
  {
    id: 'l-1',
    kompaniya: 'Zarafshon Retail',
    kontakt: 'Diyor Xasanov',
    telefon: '+998 90 115 22 33',
    email: 'diyor@zarafshon.uz',
    manba: 'Tavsiyanoma',
    bosqich: 'Muzokara',
    ustuvorlik: 'Yuqori',
    qiymat: 420000000,
    ehtimol: 75,
    menejer: 'Aziza Rahmonova',
    keyingiQadam: 'Shartnoma bandlarini yakunlash',
    yangilangan: sana(-1),
  },
  {
    id: 'l-2',
    kompaniya: 'Samarqand Tekstil',
    kontakt: 'Malika Yoqubova',
    telefon: '+998 97 244 14 99',
    email: 'malika@samtextile.uz',
    manba: 'Instagram',
    bosqich: 'Taklif',
    ustuvorlik: "O'rta",
    qiymat: 260000000,
    ehtimol: 55,
    menejer: 'Sardor Ismoilov',
    keyingiQadam: "Texnik savollarga javob jo'natish",
    yangilangan: sana(-2),
  },
  {
    id: 'l-3',
    kompaniya: 'Tashkent Logistics Hub',
    kontakt: 'Bekzod Soliyev',
    telefon: '+998 93 444 30 30',
    email: 'bekzod@tlh.uz',
    manba: 'Sayt',
    bosqich: 'Malakali',
    ustuvorlik: 'Yuqori',
    qiymat: 510000000,
    ehtimol: 42,
    menejer: 'Madina Qodirova',
    keyingiQadam: "Jonli demo va ROI hisobini ko'rsatish",
    yangilangan: sana(0),
  },
  {
    id: 'l-4',
    kompaniya: 'Xumo Med',
    kontakt: 'Shahlo Nematova',
    telefon: '+998 99 799 81 13',
    email: 'shahlo@xumomed.uz',
    manba: 'Telegram',
    bosqich: 'Yangi',
    ustuvorlik: "O'rta",
    qiymat: 140000000,
    ehtimol: 20,
    menejer: 'Shaxzod Karimov',
    keyingiQadam: "Kirish qo'ng'irog'ini belgilash",
    yangilangan: sana(-1),
  },
  {
    id: 'l-5',
    kompaniya: 'Registon Foods',
    kontakt: 'Farrux Mamatqulov',
    telefon: '+998 88 301 40 77',
    email: 'farrux@registonfoods.uz',
    manba: 'Tavsiyanoma',
    bosqich: 'Yutildi',
    ustuvorlik: 'Yuqori',
    qiymat: 380000000,
    ehtimol: 100,
    menejer: 'Aziza Rahmonova',
    keyingiQadam: 'Onboardingga topshirish',
    yangilangan: sana(-5),
  },
  {
    id: 'l-6',
    kompaniya: 'Orient Build',
    kontakt: 'Jasur Tojiyev',
    telefon: '+998 95 711 65 65',
    email: 'jasur@orientbuild.uz',
    manba: "Sovuq qo'ng'iroq",
    bosqich: "Yo'qotildi",
    ustuvorlik: 'Past',
    qiymat: 210000000,
    ehtimol: 0,
    menejer: 'Sardor Ismoilov',
    keyingiQadam: "Q3 da qayta aloqaga chiqish",
    yangilangan: sana(-9),
  },
];

export const boshlangichVazifalar: Vazifa[] = [
  {
    id: 't-1',
    nomi: 'Zarafshon uchun huquqiy tekshiruv',
    menejer: 'Aziza Rahmonova',
    muddat: sana(1),
    holat: 'Jarayonda',
    ustuvorlik: 'Yuqori',
    leadId: 'l-1',
  },
  {
    id: 't-2',
    nomi: 'TLH uchun demo ssenariy yozish',
    menejer: 'Madina Qodirova',
    muddat: sana(0),
    holat: 'Reja',
    ustuvorlik: 'Yuqori',
    leadId: 'l-3',
  },
  {
    id: 't-3',
    nomi: 'Samarqand Tekstilga tijorat taklifini yuborish',
    menejer: 'Sardor Ismoilov',
    muddat: sana(2),
    holat: 'Reja',
    ustuvorlik: "O'rta",
    leadId: 'l-2',
  },
  {
    id: 't-4',
    nomi: 'Q2 prognoz slaydlarini tayyorlash',
    menejer: 'Shaxzod Karimov',
    muddat: sana(3),
    holat: 'Jarayonda',
    ustuvorlik: "O'rta",
  },
  {
    id: 't-5',
    nomi: "Registon onboarding topshirig'i",
    menejer: 'Aziza Rahmonova',
    muddat: sana(-1),
    holat: 'Bajarildi',
    ustuvorlik: 'Past',
    leadId: 'l-5',
  },
];

export const boshlangichMijozlar: Mijoz[] = [
  {
    id: 'c-1',
    kompaniya: 'Registon Foods',
    menejer: 'Aziza Rahmonova',
    oyQiymati: 48000000,
    holat: 'Faol',
    oxirgiAloqa: sana(-2),
    izoh: "Onboarding muvaffaqiyatli tugagan, kengaytirish imkoniyati bor.",
  },
  {
    id: 'c-2',
    kompaniya: 'Atlas Med Group',
    menejer: 'Madina Qodirova',
    oyQiymati: 29000000,
    holat: "To'lov kutilmoqda",
    oxirgiAloqa: sana(-4),
    izoh: "Hisob-faktura yuborilgan, buxgalteriya bilan qayta bog'lanish kerak.",
  },
];

export const boshlangichFaoliyat: Faoliyat[] = [
  {
    id: 'a-1',
    matn: 'Zarafshon Retail lidi "Muzokara" bosqichiga o\'tdi.',
    vaqt: `${sana(-1)}T11:34:00.000Z`,
    turi: 'muvaffaqiyat',
  },
  {
    id: 'a-2',
    matn: 'TLH uchun demo uchrashuvi ertaga 10:00 ga belgilandi.',
    vaqt: `${sana(0)}T09:10:00.000Z`,
    turi: 'info',
  },
  {
    id: 'a-3',
    matn: 'Orient Build budjet cheklovi sabab "Yo\'qotildi"ga o\'tdi.',
    vaqt: `${sana(-3)}T15:02:00.000Z`,
    turi: 'xavf',
  },
];

export const boshlangichSozlamalar: Sozlamalar = {
  rangMavzusi: 'emerald',
  fonMavzusi: 'minimal',
  valyuta: 'UZS',
  compact: false,
};
