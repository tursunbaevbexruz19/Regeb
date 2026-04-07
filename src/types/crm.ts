export type Sahifa = 'Panel' | 'Pipeline' | 'Vazifalar' | 'Mijozlar' | 'Tahlil' | 'Sozlamalar';

export type LeadBosqich =
  | 'Yangi'
  | 'Malakali'
  | 'Taklif'
  | 'Muzokara'
  | 'Yutildi'
  | "Yo'qotildi";

export type Ustuvorlik = 'Past' | "O'rta" | 'Yuqori';

export type VazifaHolati = 'Reja' | 'Jarayonda' | 'Bajarildi';

export type MijozHolati = 'Faol' | "To'lov kutilmoqda" | 'Risk' | 'Arxiv';

export type FaoliyatTuri = 'info' | 'muvaffaqiyat' | 'xavf';

export type RangMavzusi = 'emerald' | 'ocean' | 'sunset';

export type FonMavzusi = 'mesh' | 'minimal';

export type Valyuta = 'UZS' | 'USD';

export interface Lead {
  id: string;
  kompaniya: string;
  kontakt: string;
  telefon: string;
  email: string;
  manba: string;
  bosqich: LeadBosqich;
  ustuvorlik: Ustuvorlik;
  qiymat: number;
  ehtimol: number;
  menejer: string;
  keyingiQadam: string;
  yangilangan: string;
}

export interface Vazifa {
  id: string;
  nomi: string;
  menejer: string;
  muddat: string;
  holat: VazifaHolati;
  ustuvorlik: Ustuvorlik;
  leadId?: string;
}

export interface Mijoz {
  id: string;
  kompaniya: string;
  menejer: string;
  oyQiymati: number;
  holat: MijozHolati;
  oxirgiAloqa: string;
  izoh: string;
}

export interface Faoliyat {
  id: string;
  matn: string;
  vaqt: string;
  turi: FaoliyatTuri;
}

export interface Sozlamalar {
  rangMavzusi: RangMavzusi;
  fonMavzusi: FonMavzusi;
  valyuta: Valyuta;
  compact: boolean;
}

