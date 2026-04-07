import type {
  Faoliyat,
  FaoliyatTuri,
  FonMavzusi,
  Lead,
  LeadBosqich,
  Mijoz,
  MijozHolati,
  RangMavzusi,
  Sozlamalar,
  Ustuvorlik,
  Valyuta,
  Vazifa,
  VazifaHolati,
} from '../types/crm';

const leadBosqichlari: LeadBosqich[] = ['Yangi', 'Malakali', 'Taklif', 'Muzokara', 'Yutildi', "Yo'qotildi"];
const vazifaHolatlari: VazifaHolati[] = ['Reja', 'Jarayonda', 'Bajarildi'];
const ustuvorliklar: Ustuvorlik[] = ['Past', "O'rta", 'Yuqori'];
const mijozHolatlari: MijozHolati[] = ['Faol', "To'lov kutilmoqda", 'Risk', 'Arxiv'];
const faoliyatTurlari: FaoliyatTuri[] = ['info', 'muvaffaqiyat', 'xavf'];
const rangMavzulari: RangMavzusi[] = ['emerald', 'ocean', 'sunset'];
const fonMavzulari: FonMavzusi[] = ['mesh', 'minimal'];
const valyutalar: Valyuta[] = ['UZS', 'USD'];

export const bugunIso = (): string => new Date().toISOString().slice(0, 10);

export const formatPul = (qiymat: number, valyuta: Valyuta): string => {
  if (valyuta === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(Math.round(qiymat / 12750));
  }

  return new Intl.NumberFormat('uz-UZ', {
    style: 'currency',
    currency: 'UZS',
    maximumFractionDigits: 0,
  }).format(qiymat);
};

export const formatSana = (sana: string): string =>
  new Intl.DateTimeFormat('uz-UZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(sana));

export const idYarat = (prefix: string): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
};

export const foiz = (qator: number, jami: number): number => {
  if (jami <= 0) {
    return 0;
  }
  return Math.round((qator / jami) * 100);
};

const obyektgaOtish = (qiymat: unknown): Record<string, unknown> | null =>
  typeof qiymat === 'object' && qiymat !== null && !Array.isArray(qiymat)
    ? (qiymat as Record<string, unknown>)
    : null;

const matngaOtish = (qiymat: unknown): string => (typeof qiymat === 'string' ? qiymat.trim() : '');

const raqamgaOtish = (qiymat: unknown, fallback = 0): number => {
  const parsed = typeof qiymat === 'number' ? qiymat : Number(qiymat);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const diapazongaQisish = (qiymat: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, qiymat));

const sananiTekshirish = (qiymat: unknown, fallback = bugunIso()): string => {
  if (typeof qiymat !== 'string') {
    return fallback;
  }
  const parsed = new Date(qiymat);
  if (Number.isNaN(parsed.getTime())) {
    return fallback;
  }
  return parsed.toISOString().slice(0, 10);
};

const vaqtniTekshirish = (qiymat: unknown): string => {
  if (typeof qiymat !== 'string') {
    return new Date().toISOString();
  }
  const parsed = new Date(qiymat);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
};

const royxatdaBor = <T extends string>(qiymat: unknown, royxat: readonly T[]): qiymat is T =>
  typeof qiymat === 'string' && royxat.includes(qiymat as T);

const noyobId = (xomId: unknown, prefix: string, mavjud: Set<string>): string => {
  let id = matngaOtish(xomId);
  if (!id || mavjud.has(id)) {
    id = idYarat(prefix);
  }
  mavjud.add(id);
  return id;
};

export const sanitizeLeadlar = (qiymat: unknown): Lead[] => {
  if (!Array.isArray(qiymat)) {
    return [];
  }

  const mavjudIdlar = new Set<string>();
  return qiymat.flatMap((qator) => {
    const rec = obyektgaOtish(qator);
    if (!rec) {
      return [];
    }

    const kompaniya = matngaOtish(rec.kompaniya);
    const kontakt = matngaOtish(rec.kontakt);
    const email = matngaOtish(rec.email);
    if (!kompaniya || !kontakt || !email) {
      return [];
    }

    const lead: Lead = {
      id: noyobId(rec.id, 'lead', mavjudIdlar),
      kompaniya,
      kontakt,
      telefon: matngaOtish(rec.telefon),
      email,
      manba: matngaOtish(rec.manba) || "Noma'lum",
      bosqich: royxatdaBor(rec.bosqich, leadBosqichlari) ? rec.bosqich : 'Yangi',
      ustuvorlik: royxatdaBor(rec.ustuvorlik, ustuvorliklar) ? rec.ustuvorlik : "O'rta",
      qiymat: Math.max(0, Math.round(raqamgaOtish(rec.qiymat, 0))),
      ehtimol: diapazongaQisish(Math.round(raqamgaOtish(rec.ehtimol, 0)), 0, 100),
      menejer: matngaOtish(rec.menejer) || 'Menejer tayinlanmagan',
      keyingiQadam: matngaOtish(rec.keyingiQadam) || "Bog'lanish rejalashtirish",
      yangilangan: sananiTekshirish(rec.yangilangan),
    };
    return [lead];
  });
};

export const sanitizeVazifalar = (qiymat: unknown): Vazifa[] => {
  if (!Array.isArray(qiymat)) {
    return [];
  }

  const mavjudIdlar = new Set<string>();
  return qiymat.flatMap((qator) => {
    const rec = obyektgaOtish(qator);
    if (!rec) {
      return [];
    }

    const nomi = matngaOtish(rec.nomi);
    if (!nomi) {
      return [];
    }

    const leadId = matngaOtish(rec.leadId);
    const vazifa: Vazifa = {
      id: noyobId(rec.id, 'vazifa', mavjudIdlar),
      nomi,
      menejer: matngaOtish(rec.menejer) || 'Menejer tayinlanmagan',
      muddat: sananiTekshirish(rec.muddat),
      holat: royxatdaBor(rec.holat, vazifaHolatlari) ? rec.holat : 'Reja',
      ustuvorlik: royxatdaBor(rec.ustuvorlik, ustuvorliklar) ? rec.ustuvorlik : "O'rta",
      leadId: leadId || undefined,
    };
    return [vazifa];
  });
};

export const sanitizeMijozlar = (qiymat: unknown): Mijoz[] => {
  if (!Array.isArray(qiymat)) {
    return [];
  }

  const mavjudIdlar = new Set<string>();
  return qiymat.flatMap((qator) => {
    const rec = obyektgaOtish(qator);
    if (!rec) {
      return [];
    }

    const kompaniya = matngaOtish(rec.kompaniya);
    if (!kompaniya) {
      return [];
    }

    const mijoz: Mijoz = {
      id: noyobId(rec.id, 'mijoz', mavjudIdlar),
      kompaniya,
      menejer: matngaOtish(rec.menejer) || 'Menejer tayinlanmagan',
      oyQiymati: Math.max(0, Math.round(raqamgaOtish(rec.oyQiymati, 0))),
      holat: royxatdaBor(rec.holat, mijozHolatlari) ? rec.holat : 'Faol',
      oxirgiAloqa: sananiTekshirish(rec.oxirgiAloqa),
      izoh: matngaOtish(rec.izoh),
    };
    return [mijoz];
  });
};

export const sanitizeFaoliyatlar = (qiymat: unknown): Faoliyat[] => {
  if (!Array.isArray(qiymat)) {
    return [];
  }

  const mavjudIdlar = new Set<string>();
  return qiymat.flatMap((qator) => {
    const rec = obyektgaOtish(qator);
    if (!rec) {
      return [];
    }

    const matn = matngaOtish(rec.matn);
    if (!matn) {
      return [];
    }

    const faoliyat: Faoliyat = {
      id: noyobId(rec.id, 'faoliyat', mavjudIdlar),
      matn,
      vaqt: vaqtniTekshirish(rec.vaqt),
      turi: royxatdaBor(rec.turi, faoliyatTurlari) ? rec.turi : 'info',
    };
    return [faoliyat];
  });
};

export const sanitizeSozlamalar = (qiymat: unknown, fallback: Sozlamalar): Sozlamalar => {
  const rec = obyektgaOtish(qiymat);
  if (!rec) {
    return fallback;
  }

  return {
    rangMavzusi: royxatdaBor(rec.rangMavzusi, rangMavzulari) ? rec.rangMavzusi : fallback.rangMavzusi,
    fonMavzusi: royxatdaBor(rec.fonMavzusi, fonMavzulari) ? rec.fonMavzusi : fallback.fonMavzusi,
    valyuta: royxatdaBor(rec.valyuta, valyutalar) ? rec.valyuta : fallback.valyuta,
    compact: typeof rec.compact === 'boolean' ? rec.compact : fallback.compact,
  };
};
