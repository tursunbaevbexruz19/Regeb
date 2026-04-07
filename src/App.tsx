import { Suspense, lazy, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, ComponentType, FormEvent, ReactNode } from 'react';
import {
  Activity,
  ArrowDownToLine,
  ArrowRightLeft,
  ArrowUpFromLine,
  BarChart3,
  CheckCircle2,
  CircleAlert,
  CircleDashed,
  GripVertical,
  KanbanSquare,
  LayoutDashboard,
  PencilLine,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  Users2,
  X,
} from 'lucide-react';
import {
  boshlangichFaoliyat,
  boshlangichLeadlar,
  boshlangichMijozlar,
  boshlangichSozlamalar,
  boshlangichVazifalar,
  bosqichlar,
  bugunIso as bugungiSana,
  manbalar,
  menejerlar,
  mijozHolatlari,
  ustuvorliklar,
  vazifaHolatlari,
} from './data/seed';
import { useLocalStorage } from './hooks/useLocalStorage';
import type {
  Faoliyat,
  FaoliyatTuri,
  Lead,
  LeadBosqich,
  Mijoz,
  MijozHolati,
  RangMavzusi,
  Sahifa,
  Sozlamalar,
  Ustuvorlik,
  Vazifa,
  VazifaHolati,
} from './types/crm';
import {
  bugunIso,
  foiz,
  formatPul,
  formatSana,
  idYarat,
  sanitizeFaoliyatlar,
  sanitizeLeadlar,
  sanitizeMijozlar,
  sanitizeSozlamalar,
  sanitizeVazifalar,
} from './utils/crm';

const logo = '/rageb-optimized.png';
const logoOriginal = '/rageb.png';
const TahlilGrafiklari = lazy(() => import('./components/TahlilGrafiklari'));

const sahifalar: Array<{ id: Sahifa; label: string; icon: ComponentType<{ size?: number }> }> = [
  { id: 'Panel', label: 'Bosh sahifa', icon: LayoutDashboard },
  { id: 'Pipeline', label: 'Lid oqimi', icon: ArrowRightLeft },
  { id: 'Vazifalar', label: 'Topshiriqlar', icon: KanbanSquare },
  { id: 'Mijozlar', label: 'Mijozlar', icon: Users2 },
  { id: 'Tahlil', label: 'Tahlil', icon: BarChart3 },
  { id: 'Sozlamalar', label: 'Sozlamalar', icon: Settings2 },
];

const hashToSahifa: Record<string, Sahifa> = {
  panel: 'Panel',
  pipeline: 'Pipeline',
  vazifalar: 'Vazifalar',
  mijozlar: 'Mijozlar',
  tahlil: 'Tahlil',
  sozlamalar: 'Sozlamalar',
};

const sahifaToHash: Record<Sahifa, string> = {
  Panel: 'panel',
  Pipeline: 'pipeline',
  Vazifalar: 'vazifalar',
  Mijozlar: 'mijozlar',
  Tahlil: 'tahlil',
  Sozlamalar: 'sozlamalar',
};

const hashdanSahifa = (): Sahifa => {
  if (typeof window === 'undefined') {
    return 'Panel';
  }
  const hash = window.location.hash.replace('#', '').toLowerCase();
  return hashToSahifa[hash] ?? 'Panel';
};

const bosqichToifa: Record<LeadBosqich, string> = {
  Yangi: 'bosqich-yangi',
  Malakali: 'bosqich-malakali',
  Taklif: 'bosqich-taklif',
  Muzokara: 'bosqich-muzokara',
  Yutildi: 'bosqich-yutildi',
  "Yo'qotildi": "bosqich-yoqotildi",
};

const vazifaToifa: Record<VazifaHolati, string> = {
  Reja: 'vazifa-reja',
  Jarayonda: 'vazifa-jarayonda',
  Bajarildi: 'vazifa-bajarildi',
};

const ustuvorlikToifa: Record<Ustuvorlik, string> = {
  Past: 'past',
  "O'rta": 'orta',
  Yuqori: 'yuqori',
};

const faoliyatToifa: Record<FaoliyatTuri, string> = {
  info: 'info',
  muvaffaqiyat: 'muvaffaqiyat',
  xavf: 'xavf',
};

const defaultLeadQoralama = (): Omit<Lead, 'id' | 'yangilangan'> => ({
  kompaniya: '',
  kontakt: '',
  telefon: '',
  email: '',
  manba: manbalar[0],
  bosqich: 'Yangi',
  ustuvorlik: "O'rta",
  qiymat: 100000000,
  ehtimol: 25,
  menejer: menejerlar[0],
  keyingiQadam: '',
});

const defaultVazifaQoralama = (): Omit<Vazifa, 'id'> => ({
  nomi: '',
  menejer: menejerlar[0],
  muddat: bugunIso(),
  holat: 'Reja',
  ustuvorlik: "O'rta",
  leadId: undefined,
});

const defaultMijozQoralama = (): Omit<Mijoz, 'id'> => ({
  kompaniya: '',
  menejer: menejerlar[0],
  oyQiymati: 15000000,
  holat: 'Faol',
  oxirgiAloqa: bugunIso(),
  izoh: '',
});

const ehtimolRang = (ehtimol: number): string => {
  if (ehtimol >= 70) {
    return 'yuqori';
  }
  if (ehtimol >= 40) {
    return 'orta';
  }
  return 'past';
};

const pulgaAylantir = (qiymat: string): number => {
  const parsed = Number(qiymat.replace(/[^\d]/g, ''));
  return Number.isNaN(parsed) ? 0 : parsed;
};

interface MiniKpiProps {
  sarlavha: string;
  qiymat: string;
  yordamchi: string;
}

function MiniKpi({ sarlavha, qiymat, yordamchi }: MiniKpiProps) {
  return (
    <article className="kpi-card">
      <span className="kpi-title">{sarlavha}</span>
      <strong className="kpi-value">{qiymat}</strong>
      <span className="kpi-help">{yordamchi}</span>
    </article>
  );
}

interface OynaProps {
  ochiq: boolean;
  sarlavha: string;
  yopish: () => void;
  children: ReactNode;
}

function Oyna({ ochiq, sarlavha, yopish, children }: OynaProps) {
  if (!ochiq) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={yopish}>
      <section
        className="modal-card reveal"
        role="dialog"
        aria-modal="true"
        aria-label={sarlavha}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-head">
          <h3>{sarlavha}</h3>
          <button type="button" className="icon-btn" onClick={yopish} aria-label="Yopish">
            <X size={16} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

export default function App() {
  const [sahifa, setSahifa] = useState<Sahifa>(hashdanSahifa);
  const [qidiruv, setQidiruv] = useState<string>('');
  const [menejerFilter, setMenejerFilter] = useState<string>('Barchasi');
  const [manbaFilter, setManbaFilter] = useState<string>('Barchasi');
  const [mijozFilter, setMijozFilter] = useState<string>('Barchasi');
  const [toast, setToast] = useState<{ id: string; matn: string; turi: FaoliyatTuri } | null>(null);
  const [pdfYuklanmoqda, setPdfYuklanmoqda] = useState<boolean>(false);
  const [logoDataUrl, setLogoDataUrl] = useState<string>('');

  const [leadlar, setLeadlar] = useLocalStorage<Lead[]>('rageb-v4-leadlar', []);
  const [vazifalar, setVazifalar] = useLocalStorage<Vazifa[]>('rageb-v4-vazifalar', []);
  const [mijozlar, setMijozlar] = useLocalStorage<Mijoz[]>('rageb-v4-mijozlar', []);
  const [faoliyatlar, setFaoliyatlar] = useLocalStorage<Faoliyat[]>('rageb-v4-faoliyatlar', []);
  const [sozlamalar, setSozlamalar] = useLocalStorage<Sozlamalar>('rageb-v4-sozlamalar', boshlangichSozlamalar);

  const [leadOyna, setLeadOyna] = useState<boolean>(false);
  const [leadTahrirId, setLeadTahrirId] = useState<string | null>(null);
  const [leadQoralama, setLeadQoralama] = useState<Omit<Lead, 'id' | 'yangilangan'>>(defaultLeadQoralama);

  const [vazifaOyna, setVazifaOyna] = useState<boolean>(false);
  const [vazifaTahrirId, setVazifaTahrirId] = useState<string | null>(null);
  const [vazifaQoralama, setVazifaQoralama] = useState<Omit<Vazifa, 'id'>>(defaultVazifaQoralama);

  const [mijozOyna, setMijozOyna] = useState<boolean>(false);
  const [mijozTahrirId, setMijozTahrirId] = useState<string | null>(null);
  const [mijozQoralama, setMijozQoralama] = useState<Omit<Mijoz, 'id'>>(defaultMijozQoralama);

  const [dragLeadId, setDragLeadId] = useState<string | null>(null);
  const [dragVazifaId, setDragVazifaId] = useState<string | null>(null);
  const [tanlanganLeadId, setTanlanganLeadId] = useState<string | null>(null);

  const importRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const kerakli = `#${sahifaToHash[sahifa]}`;
    if (window.location.hash !== kerakli) {
      window.history.replaceState(null, '', kerakli);
    }
  }, [sahifa]);

  useEffect(() => {
    setLeadlar((oldin) => sanitizeLeadlar(oldin));
    setVazifalar((oldin) => sanitizeVazifalar(oldin));
    setMijozlar((oldin) => sanitizeMijozlar(oldin));
    setFaoliyatlar((oldin) => sanitizeFaoliyatlar(oldin).slice(0, 40));
    setSozlamalar((oldin) => sanitizeSozlamalar(oldin, boshlangichSozlamalar));
  }, [setFaoliyatlar, setLeadlar, setMijozlar, setSozlamalar, setVazifalar]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const handleHashChange = () => setSahifa(hashdanSahifa());
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const yozFaoliyat = (matn: string, turi: FaoliyatTuri) => {
    const id = idYarat('faoliyat');
    const yangi: Faoliyat = {
      id,
      matn,
      vaqt: new Date().toISOString(),
      turi,
    };
    setFaoliyatlar((oldin) => [yangi, ...oldin].slice(0, 40));
    setToast({ id, matn, turi });
  };

  const leadniMijozgaAylantirish = (lead: Lead) => {
    setMijozlar((oldin) => {
      const bor = oldin.some(
        (mijoz) => mijoz.kompaniya.trim().toLowerCase() === lead.kompaniya.trim().toLowerCase(),
      );
      if (bor) {
        return oldin;
      }
      const yangiMijoz: Mijoz = {
        id: idYarat('mijoz'),
        kompaniya: lead.kompaniya,
        menejer: lead.menejer,
        oyQiymati: Math.round(lead.qiymat / 12),
        holat: 'Faol',
        oxirgiAloqa: bugunIso(),
        izoh: `Lid oqimi orqali avtomatik qo'shildi (${lead.bosqich}).`,
      };
      yozFaoliyat(`${lead.kompaniya} avtomatik mijozga qo'shildi.`, 'muvaffaqiyat');
      return [yangiMijoz, ...oldin];
    });
  };

  const qidiruvDeferred = useDeferredValue(qidiruv);
  const qidiruvPast = qidiruvDeferred.trim().toLowerCase();

  const filtrlanganLeadlar = useMemo(() => {
    return leadlar
      .filter((lead) =>
        menejerFilter === 'Barchasi' ? true : lead.menejer.toLowerCase() === menejerFilter.toLowerCase(),
      )
      .filter((lead) =>
        manbaFilter === 'Barchasi' ? true : lead.manba.toLowerCase() === manbaFilter.toLowerCase(),
      )
      .filter((lead) => {
        if (!qidiruvPast) {
          return true;
        }
        return [lead.kompaniya, lead.kontakt, lead.email, lead.telefon, lead.keyingiQadam]
          .join(' ')
          .toLowerCase()
          .includes(qidiruvPast);
      });
  }, [leadlar, manbaFilter, menejerFilter, qidiruvPast]);

  const filtrlanganVazifalar = useMemo(() => {
    return vazifalar.filter((vazifa) => {
      if (!qidiruvPast) {
        return true;
      }
      return [vazifa.nomi, vazifa.menejer].join(' ').toLowerCase().includes(qidiruvPast);
    });
  }, [qidiruvPast, vazifalar]);

  const filtrlanganMijozlar = useMemo(() => {
    return mijozlar
      .filter((mijoz) => (mijozFilter === 'Barchasi' ? true : mijoz.holat === mijozFilter))
      .filter((mijoz) => {
        if (!qidiruvPast) {
          return true;
        }
        return [mijoz.kompaniya, mijoz.menejer, mijoz.izoh].join(' ').toLowerCase().includes(qidiruvPast);
      });
  }, [mijozFilter, mijozlar, qidiruvPast]);

  const leadBosqichMap = useMemo(() => {
    const map = Object.fromEntries(bosqichlar.map((bosqich) => [bosqich, [] as Lead[]])) as Record<
      LeadBosqich,
      Lead[]
    >;
    filtrlanganLeadlar.forEach((lead) => {
      map[lead.bosqich].push(lead);
    });
    return map;
  }, [filtrlanganLeadlar]);

  const vazifaHolatMap = useMemo(() => {
    const map = Object.fromEntries(vazifaHolatlari.map((holat) => [holat, [] as Vazifa[]])) as Record<
      VazifaHolati,
      Vazifa[]
    >;
    filtrlanganVazifalar.forEach((vazifa) => {
      map[vazifa.holat].push(vazifa);
    });
    return map;
  }, [filtrlanganVazifalar]);

  const leadById = useMemo(() => {
    return new Map(leadlar.map((lead) => [lead.id, lead]));
  }, [leadlar]);

  const bosqichStatMap = useMemo(() => {
    const map = Object.fromEntries(
      bosqichlar.map((bosqich) => [bosqich, { soni: 0, qiymat: 0 }]),
    ) as Record<LeadBosqich, { soni: number; qiymat: number }>;

    leadlar.forEach((lead) => {
      map[lead.bosqich].soni += 1;
      map[lead.bosqich].qiymat += lead.qiymat;
    });

    return map;
  }, [leadlar]);

  const faolLeadlar = useMemo(
    () => leadlar.filter((lead) => !['Yutildi', "Yo'qotildi"].includes(lead.bosqich)).length,
    [leadlar],
  );

  const pipelineQiymat = useMemo(
    () => leadlar.filter((lead) => lead.bosqich !== "Yo'qotildi").reduce((acc, lead) => acc + lead.qiymat, 0),
    [leadlar],
  );

  const yutilganQiymat = useMemo(
    () => leadlar.filter((lead) => lead.bosqich === 'Yutildi').reduce((acc, lead) => acc + lead.qiymat, 0),
    [leadlar],
  );

  const yutilganSoni = useMemo(() => leadlar.filter((lead) => lead.bosqich === 'Yutildi').length, [leadlar]);
  const yoqotilganSoni = useMemo(
    () => leadlar.filter((lead) => lead.bosqich === "Yo'qotildi").length,
    [leadlar],
  );
  const konversiya = foiz(yutilganSoni, yutilganSoni + yoqotilganSoni);

  const bugungiVazifalar = useMemo(
    () => vazifalar.filter((vazifa) => vazifa.muddat === bugungiSana() && vazifa.holat !== 'Bajarildi').length,
    [vazifalar],
  );

  const bajarilganVazifalarSoni = useMemo(
    () => vazifalar.filter((vazifa) => vazifa.holat === 'Bajarildi').length,
    [vazifalar],
  );

  const kechikkanVazifalar = useMemo(
    () => vazifalar.filter((vazifa) => vazifa.holat !== 'Bajarildi' && vazifa.muddat < bugungiSana()).length,
    [vazifalar],
  );

  const panelFokusVazifalar = useMemo(
    () => vazifalar.filter((vazifa) => vazifa.holat !== 'Bajarildi').slice(0, 5),
    [vazifalar],
  );

  const tanlanganLead = useMemo(
    () => leadlar.find((lead) => lead.id === tanlanganLeadId) ?? filtrlanganLeadlar[0] ?? null,
    [filtrlanganLeadlar, leadlar, tanlanganLeadId],
  );

  const menejerStat = useMemo(() => {
    return menejerlar.map((menejer) => {
      const mLeadlar = leadlar.filter((lead) => lead.menejer === menejer);
      const mVazifalar = vazifalar.filter((vazifa) => vazifa.menejer === menejer);
      const yutildi = mLeadlar.filter((lead) => lead.bosqich === 'Yutildi').length;
      const yoqotildi = mLeadlar.filter((lead) => lead.bosqich === "Yo'qotildi").length;
      return {
        menejer,
        pipeline: mLeadlar.reduce((acc, lead) => acc + lead.qiymat, 0),
        faol: mLeadlar.filter((lead) => !['Yutildi', "Yo'qotildi"].includes(lead.bosqich)).length,
        konversiya: foiz(yutildi, yutildi + yoqotildi),
        bajarilgan: mVazifalar.filter((vazifa) => vazifa.holat === 'Bajarildi').length,
      };
    });
  }, [leadlar, vazifalar]);

  const manbaStat = useMemo(() => {
    const map = new Map<string, { nom: string; soni: number; qiymat: number }>();
    leadlar.forEach((lead) => {
      const oldin = map.get(lead.manba);
      if (!oldin) {
        map.set(lead.manba, { nom: lead.manba, soni: 1, qiymat: lead.qiymat });
        return;
      }
      map.set(lead.manba, { nom: lead.manba, soni: oldin.soni + 1, qiymat: oldin.qiymat + lead.qiymat });
    });
    return Array.from(map.values()).sort((a, b) => b.qiymat - a.qiymat);
  }, [leadlar]);

  const prognozQiymat = useMemo(() => {
    return leadlar.reduce((sum, lead) => {
      if (lead.bosqich === "Yo'qotildi") {
        return sum;
      }
      return sum + Math.round((lead.qiymat * lead.ehtimol) / 100);
    }, 0);
  }, [leadlar]);

  const faoliyatFeed = useMemo(() => {
    return [...faoliyatlar]
      .sort((a, b) => new Date(b.vaqt).getTime() - new Date(a.vaqt).getTime())
      .slice(0, 10);
  }, [faoliyatlar]);

  const bosqichChartData = useMemo(
    () =>
      bosqichlar.map((bosqich) => {
        const list = leadlar.filter((lead) => lead.bosqich === bosqich);
        return {
          nom: bosqich,
          soni: list.length,
          qiymat: Math.round(list.reduce((sum, lead) => sum + lead.qiymat, 0) / 1000000),
        };
      }),
    [leadlar],
  );

  const manbaChartData = useMemo(
    () =>
      manbaStat.map((item) => ({
        nom: item.nom,
        qiymat: Math.round(item.qiymat / 1000000),
        soni: item.soni,
      })),
    [manbaStat],
  );

  const mijozHolatChartData = useMemo(() => {
    return mijozHolatlari.map((holat) => ({
      nom: holat,
      soni: mijozlar.filter((mijoz) => mijoz.holat === holat).length,
    }));
  }, [mijozlar]);

  const chartRanglar = ['#0ca46f', '#0f78bb', '#d56d24', '#9554c2', '#d7517b', '#6b7280'];

  const leadOynaniOchish = (lead?: Lead) => {
    if (lead) {
      setLeadTahrirId(lead.id);
      setLeadQoralama({
        kompaniya: lead.kompaniya,
        kontakt: lead.kontakt,
        telefon: lead.telefon,
        email: lead.email,
        manba: lead.manba,
        bosqich: lead.bosqich,
        ustuvorlik: lead.ustuvorlik,
        qiymat: lead.qiymat,
        ehtimol: lead.ehtimol,
        menejer: lead.menejer,
        keyingiQadam: lead.keyingiQadam,
      });
    } else {
      setLeadTahrirId(null);
      setLeadQoralama(defaultLeadQoralama());
    }
    setLeadOyna(true);
  };

  const vazifaOynaniOchish = (vazifa?: Vazifa) => {
    if (vazifa) {
      setVazifaTahrirId(vazifa.id);
      setVazifaQoralama({
        nomi: vazifa.nomi,
        menejer: vazifa.menejer,
        muddat: vazifa.muddat,
        holat: vazifa.holat,
        ustuvorlik: vazifa.ustuvorlik,
        leadId: vazifa.leadId,
      });
    } else {
      setVazifaTahrirId(null);
      setVazifaQoralama(defaultVazifaQoralama());
    }
    setVazifaOyna(true);
  };

  const mijozOynaniOchish = (mijoz?: Mijoz) => {
    if (mijoz) {
      setMijozTahrirId(mijoz.id);
      setMijozQoralama({
        kompaniya: mijoz.kompaniya,
        menejer: mijoz.menejer,
        oyQiymati: mijoz.oyQiymati,
        holat: mijoz.holat,
        oxirgiAloqa: mijoz.oxirgiAloqa,
        izoh: mijoz.izoh,
      });
    } else {
      setMijozTahrirId(null);
      setMijozQoralama(defaultMijozQoralama());
    }
    setMijozOyna(true);
  };

  const leadSaqlash = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!leadQoralama.kompaniya.trim() || !leadQoralama.kontakt.trim() || !leadQoralama.email.trim()) {
      return;
    }

    const tozaLead: Omit<Lead, 'id' | 'yangilangan'> = {
      ...leadQoralama,
      kompaniya: leadQoralama.kompaniya.trim(),
      kontakt: leadQoralama.kontakt.trim(),
      telefon: leadQoralama.telefon.trim(),
      email: leadQoralama.email.trim(),
      keyingiQadam: leadQoralama.keyingiQadam.trim() || "Bog'lanish rejalashtirish",
      qiymat: Math.max(0, leadQoralama.qiymat),
      ehtimol: Math.max(0, Math.min(100, leadQoralama.ehtimol)),
    };
    if (tozaLead.qiymat <= 0) {
      yozFaoliyat("Lid qiymati 0 dan katta bo'lishi kerak.", 'xavf');
      return;
    }

    if (leadTahrirId) {
      setLeadlar((oldin) =>
        oldin.map((lead) =>
          lead.id === leadTahrirId
            ? {
                ...lead,
                ...tozaLead,
                yangilangan: bugunIso(),
              }
            : lead,
        ),
      );
      yozFaoliyat(`${tozaLead.kompaniya} lidi tahrirlandi.`, 'info');
    } else {
      const yangiLead: Lead = {
        id: idYarat('lead'),
        ...tozaLead,
        yangilangan: bugunIso(),
      };
      setLeadlar((oldin) => [yangiLead, ...oldin]);
      setTanlanganLeadId(yangiLead.id);
      yozFaoliyat(`${yangiLead.kompaniya} yangi lid qo'shildi.`, 'muvaffaqiyat');
    }

    if (tozaLead.bosqich === 'Yutildi') {
      leadniMijozgaAylantirish({
        id: leadTahrirId ?? idYarat('virtual'),
        ...tozaLead,
        yangilangan: bugunIso(),
      });
    }

    setLeadOyna(false);
  };

  const leadOchirish = (id: string) => {
    const lead = leadlar.find((item) => item.id === id);
    setLeadlar((oldin) => oldin.filter((item) => item.id !== id));
    if (tanlanganLeadId === id) {
      setTanlanganLeadId(null);
    }
    if (lead) {
      yozFaoliyat(`${lead.kompaniya} leadi o'chirildi.`, 'xavf');
    }
  };

  const leadBosqichYangilash = (id: string, bosqich: LeadBosqich) => {
    const lead = leadlar.find((item) => item.id === id);
    if (!lead || lead.bosqich === bosqich) {
      return;
    }
    setLeadlar((oldin) =>
      oldin.map((item) => (item.id === id ? { ...item, bosqich, yangilangan: bugunIso() } : item)),
    );
    yozFaoliyat(`${lead.kompaniya} leadi "${bosqich}" bosqichiga ko'chdi.`, bosqich === "Yo'qotildi" ? 'xavf' : 'info');
    if (bosqich === 'Yutildi') {
      leadniMijozgaAylantirish({ ...lead, bosqich, yangilangan: bugunIso() });
    }
  };

  const vazifaSaqlash = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!vazifaQoralama.nomi.trim()) {
      return;
    }
    const tozaVazifa: Omit<Vazifa, 'id'> = {
      ...vazifaQoralama,
      nomi: vazifaQoralama.nomi.trim(),
      muddat: vazifaQoralama.muddat || bugunIso(),
    };

    if (vazifaTahrirId) {
      setVazifalar((oldin) =>
        oldin.map((vazifa) => (vazifa.id === vazifaTahrirId ? { ...vazifa, ...tozaVazifa } : vazifa)),
      );
      yozFaoliyat(`${tozaVazifa.nomi} vazifasi tahrirlandi.`, 'info');
    } else {
      const yangi: Vazifa = {
        id: idYarat('vazifa'),
        ...tozaVazifa,
      };
      setVazifalar((oldin) => [yangi, ...oldin]);
      yozFaoliyat(`${yangi.nomi} vazifasi qo'shildi.`, 'muvaffaqiyat');
    }
    setVazifaOyna(false);
  };

  const vazifaHolatYangilash = (id: string, holat: VazifaHolati) => {
    const vazifa = vazifalar.find((item) => item.id === id);
    if (!vazifa || vazifa.holat === holat) {
      return;
    }
    setVazifalar((oldin) => oldin.map((item) => (item.id === id ? { ...item, holat } : item)));
    yozFaoliyat(
      `${vazifa.nomi} vazifasi "${holat}" holatiga o'tkazildi.`,
      holat === 'Bajarildi' ? 'muvaffaqiyat' : 'info',
    );
  };

  const vazifaOchirish = (id: string) => {
    const vazifa = vazifalar.find((item) => item.id === id);
    setVazifalar((oldin) => oldin.filter((item) => item.id !== id));
    if (vazifa) {
      yozFaoliyat(`${vazifa.nomi} vazifasi o'chirildi.`, 'xavf');
    }
  };

  const mijozSaqlash = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!mijozQoralama.kompaniya.trim()) {
      return;
    }
    const tozaMijoz: Omit<Mijoz, 'id'> = {
      ...mijozQoralama,
      kompaniya: mijozQoralama.kompaniya.trim(),
      oyQiymati: Math.max(0, mijozQoralama.oyQiymati),
      izoh: mijozQoralama.izoh.trim(),
      oxirgiAloqa: mijozQoralama.oxirgiAloqa || bugunIso(),
    };
    if (tozaMijoz.oyQiymati <= 0) {
      yozFaoliyat("Mijoz oy qiymati 0 dan katta bo'lishi kerak.", 'xavf');
      return;
    }
    if (mijozTahrirId) {
      setMijozlar((oldin) =>
        oldin.map((mijoz) => (mijoz.id === mijozTahrirId ? { ...mijoz, ...tozaMijoz } : mijoz)),
      );
      yozFaoliyat(`${tozaMijoz.kompaniya} mijozi yangilandi.`, 'info');
    } else {
      const yangi: Mijoz = { id: idYarat('mijoz'), ...tozaMijoz };
      setMijozlar((oldin) => [yangi, ...oldin]);
      yozFaoliyat(`${yangi.kompaniya} yangi mijoz sifatida qo'shildi.`, 'muvaffaqiyat');
    }
    setMijozOyna(false);
  };

  const mijozHolatYangilash = (id: string, holat: MijozHolati) => {
    setMijozlar((oldin) => oldin.map((mijoz) => (mijoz.id === id ? { ...mijoz, holat } : mijoz)));
  };

  const mijozOchirish = (id: string) => {
    const mijoz = mijozlar.find((item) => item.id === id);
    setMijozlar((oldin) => oldin.filter((item) => item.id !== id));
    if (mijoz) {
      yozFaoliyat(`${mijoz.kompaniya} mijozi o'chirildi.`, 'xavf');
    }
  };

  const logoDataYuklash = async (): Promise<string> => {
    if (logoDataUrl) {
      return logoDataUrl;
    }

    return new Promise((resolve) => {
      const rasm = new Image();
      rasm.src = logoOriginal;

      rasm.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 320;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(rasm, 0, 0, size, size);
        const data = canvas.toDataURL('image/png');
        setLogoDataUrl(data);
        resolve(data);
      };

      rasm.onerror = () => resolve('');
    });
  };

  const pdfEksport = async () => {
    if (pdfYuklanmoqda) {
      return;
    }
    setPdfYuklanmoqda(true);
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
      ]);

      const doc = new jsPDF();
      const bugun = formatSana(new Date().toISOString());
      const pdfLogo = await logoDataYuklash();

      if (pdfLogo) {
        doc.addImage(pdfLogo, 'PNG', 166, 10, 28, 28);
      }

      doc.setFontSize(18);
      doc.text('Rageb CRM - Hisobot', 14, 18);
      doc.setFontSize(11);
      doc.text(`Sana: ${bugun}`, 14, 27);
      doc.text(`Faol lidlar: ${faolLeadlar}`, 14, 34);
      doc.text(`Konversiya: ${konversiya}%`, 14, 40);
      doc.text(`Lid oqimi: ${formatPul(pipelineQiymat, sozlamalar.valyuta)}`, 14, 46);
      doc.text(`Prognoz: ${formatPul(prognozQiymat, sozlamalar.valyuta)}`, 14, 52);

      autoTable(doc, {
        startY: 58,
        head: [["Lid oqimi bo'limi", 'Soni', 'Qiymat']],
        body: bosqichChartData.map((item) => [item.nom, String(item.soni), `${item.qiymat} mln UZS`]),
        theme: 'grid',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [12, 164, 111] },
      });

      const y1 = ((doc as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 60) + 8;
      autoTable(doc, {
        startY: y1,
        head: [['Lid', 'Menejer', 'Bosqich', 'Qiymat']],
        body: leadlar.slice(0, 12).map((item) => [
          item.kompaniya,
          item.menejer,
          item.bosqich,
          formatPul(item.qiymat, sozlamalar.valyuta),
        ]),
        theme: 'striped',
        styles: { fontSize: 8.5 },
        headStyles: { fillColor: [15, 120, 187] },
      });

      const y2 = ((doc as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 120) + 8;
      autoTable(doc, {
        startY: y2,
        head: [['Vazifa', 'Menejer', 'Holat', 'Muddat']],
        body: vazifalar
          .slice(0, 12)
          .map((item) => [item.nomi, item.menejer, item.holat, formatSana(item.muddat)]),
        theme: 'striped',
        styles: { fontSize: 8.5 },
        headStyles: { fillColor: [213, 109, 36] },
      });

      const y3 = ((doc as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 168) + 8;
      autoTable(doc, {
        startY: y3,
        head: [['Mijoz', 'Menejer', 'Holat', 'Oy qiymati']],
        body: mijozlar.slice(0, 12).map((item) => [
          item.kompaniya,
          item.menejer,
          item.holat,
          formatPul(item.oyQiymati, sozlamalar.valyuta),
        ]),
        theme: 'striped',
        styles: { fontSize: 8.5 },
        headStyles: { fillColor: [124, 93, 212] },
      });

      doc.save(`rageb-hisobot-${bugunIso()}.pdf`);
      yozFaoliyat('PDF hisobot eksport qilindi.', 'muvaffaqiyat');
    } catch {
      yozFaoliyat("PDF eksportda xatolik yuz berdi. Qayta urinib ko'ring.", 'xavf');
    } finally {
      setPdfYuklanmoqda(false);
    }
  };

  const backupEksport = () => {
    const payload = {
      versiya: '4.0',
      vaqt: new Date().toISOString(),
      leadlar,
      vazifalar,
      mijozlar,
      faoliyatlar,
      sozlamalar,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rageb-backup-${bugunIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    yozFaoliyat('Zaxira eksport qilindi.', 'info');
  };

  const backupImport = async (fayl: File) => {
    try {
      const text = await fayl.text();
      const parsed = JSON.parse(text) as Partial<{
        leadlar: Lead[];
        vazifalar: Vazifa[];
        mijozlar: Mijoz[];
        faoliyatlar: Faoliyat[];
        sozlamalar: Sozlamalar;
      }>;

      let yangilandi = false;

      if (Array.isArray(parsed.leadlar)) {
        const tozaLeadlar = sanitizeLeadlar(parsed.leadlar);
        setLeadlar(tozaLeadlar);
        setTanlanganLeadId(tozaLeadlar[0]?.id ?? null);
        yangilandi = true;
      }
      if (Array.isArray(parsed.vazifalar)) {
        setVazifalar(sanitizeVazifalar(parsed.vazifalar));
        yangilandi = true;
      }
      if (Array.isArray(parsed.mijozlar)) {
        setMijozlar(sanitizeMijozlar(parsed.mijozlar));
        yangilandi = true;
      }
      if (Array.isArray(parsed.faoliyatlar)) {
        setFaoliyatlar(sanitizeFaoliyatlar(parsed.faoliyatlar).slice(0, 40));
        yangilandi = true;
      }
      if (parsed.sozlamalar) {
        setSozlamalar((oldin) => sanitizeSozlamalar(parsed.sozlamalar, oldin));
        yangilandi = true;
      }

      if (!yangilandi) {
        throw new Error('No valid sections');
      }
      yozFaoliyat("Zaxira muvaffaqiyatli import qilindi.", 'muvaffaqiyat');
    } catch {
      yozFaoliyat("Importda xatolik: fayl formati noto'g'ri.", 'xavf');
    }
  };

  const importChange = (event: ChangeEvent<HTMLInputElement>) => {
    const fayl = event.target.files?.[0];
    if (fayl) {
      void backupImport(fayl);
    }
    event.target.value = '';
  };

  const hammasiniTozalash = () => {
    if (!window.confirm("Hamma ma'lumotlarni tozalab, noldan boshlashni xohlaysizmi?")) {
      return;
    }
    setLeadlar([]);
    setVazifalar([]);
    setMijozlar([]);
    setTanlanganLeadId(null);
    setQidiruv('');
    setMenejerFilter('Barchasi');
    setManbaFilter('Barchasi');
    setMijozFilter('Barchasi');
    setSahifa('Panel');
    setFaoliyatlar([
      {
        id: idYarat('faoliyat'),
        matn: "Tizim noldan boshlandi. Endi barcha kuzatuvlar sizning real ma'lumotlaringiz bilan yuradi.",
        vaqt: new Date().toISOString(),
        turi: 'info',
      },
    ]);
  };

  const demoYuklash = () => {
    if (!window.confirm("Demo ma'lumotlarni yuklashni xohlaysizmi?")) {
      return;
    }
    const demoLeadlar = sanitizeLeadlar(boshlangichLeadlar);
    setLeadlar(demoLeadlar);
    setVazifalar(sanitizeVazifalar(boshlangichVazifalar));
    setMijozlar(sanitizeMijozlar(boshlangichMijozlar));
    setFaoliyatlar(sanitizeFaoliyatlar(boshlangichFaoliyat).slice(0, 40));
    setTanlanganLeadId(demoLeadlar[0]?.id ?? null);
    setQidiruv('');
    setMenejerFilter('Barchasi');
    setManbaFilter('Barchasi');
    setMijozFilter('Barchasi');
    yozFaoliyat("Demo ma'lumotlari yuklandi.", 'muvaffaqiyat');
  };

  const rangMavzusiOzgartirish = (rang: RangMavzusi) => {
    setSozlamalar((oldin) => ({ ...oldin, rangMavzusi: rang }));
  };

  const engKattaMenejerPipeline = Math.max(1, ...menejerStat.map((item) => item.pipeline));

  const renderPanel = () => (
    <div className="stack gap-l">
      <section className="hero-zone reveal delay-1">
        <div>
          <span className="eyebrow">Rageb CRM Platforma</span>
          <h2>Sotuv boshqaruvi uchun haqiqiy operatsion markaz</h2>
          <p>
            Lid oqimi, vazifalar, mijozlar va tahlil bitta oqimda. Harakatlar jonli yoziladi va
            ma&apos;lumotlar boshqariladi.
          </p>
        </div>
        <div className="hero-pulse">
          <span>Jonli ritm</span>
          <strong>{faolLeadlar} faol lid</strong>
          <small>{faoliyatFeed.length} oxirgi faoliyat</small>
        </div>
      </section>

      <section className="kpi-grid reveal delay-2">
        <MiniKpi
          sarlavha="Lid oqimi qiymati"
          qiymat={formatPul(pipelineQiymat, sozlamalar.valyuta)}
          yordamchi={`${leadlar.length} lid ichida`}
        />
        <MiniKpi
          sarlavha="Yutilgan daromad"
          qiymat={formatPul(yutilganQiymat, sozlamalar.valyuta)}
          yordamchi={`${yutilganSoni} bitim yutilgan`}
        />
        <MiniKpi
          sarlavha="Konversiya"
          qiymat={`${konversiya}%`}
          yordamchi={`${yutilganSoni} yutildi / ${yoqotilganSoni} yo'qotildi`}
        />
        <MiniKpi
          sarlavha="Bugungi vazifalar"
          qiymat={`${bugungiVazifalar}`}
          yordamchi={`${kechikkanVazifalar} kechikkan vazifa`}
        />
      </section>

      {leadlar.length === 0 ? (
        <section className="empty-onboard reveal delay-2">
          <h3>Tizim hozir toza holatda</h3>
          <p>
            Juda yaxshi qaror: universitet taqdimoti uchun real jarayonni noldan ko'rsatish oson bo'ladi.
            Istasangiz demo ma'lumotni bir tugma bilan yuklashingiz mumkin.
          </p>
          <div className="empty-onboard-actions">
            <button type="button" className="primary-btn" onClick={() => leadOynaniOchish()}>
              <Plus size={16} />
              Birinchi lidni qo'shish
            </button>
            <button type="button" className="secondary-btn" onClick={demoYuklash}>
              Demo ma'lumot yuklash
            </button>
          </div>
        </section>
      ) : null}

      <section className="panel-grid reveal delay-3">
        <article className="soft-panel">
          <header className="panel-headline">
            <h3>Lid oqimi harorati</h3>
            <span className="pill">{formatPul(prognozQiymat, sozlamalar.valyuta)} prognoz</span>
          </header>
          <div className="stage-meter">
            {bosqichlar.map((bosqich) => {
              const stat = bosqichStatMap[bosqich];
              const qiymat = stat.qiymat;
              const ulush = pipelineQiymat > 0 ? (qiymat / pipelineQiymat) * 100 : 0;
              return (
                <article key={bosqich} className="stage-meter-item">
                  <div className="stage-line-top">
                    <span className={`stage-chip ${bosqichToifa[bosqich]}`}>{bosqich}</span>
                    <strong>{stat.soni}</strong>
                  </div>
                  <div className="meter-track">
                    <div className="meter-fill" style={{ width: `${ulush > 0 ? Math.max(ulush, 4) : 0}%` }} />
                  </div>
                  <small>{formatPul(qiymat, sozlamalar.valyuta)}</small>
                </article>
              );
            })}
          </div>
        </article>

        <article className="soft-panel">
          <header className="panel-headline">
            <h3>Bugungi fokus</h3>
            <button type="button" className="text-link" onClick={() => vazifaOynaniOchish()}>
              + Vazifa qo&apos;shish
            </button>
          </header>
          <div className="task-strip">
            {panelFokusVazifalar.map((vazifa) => (
                <article key={vazifa.id} className="task-tile">
                  <div>
                    <h4>{vazifa.nomi}</h4>
                    <p>{vazifa.menejer}</p>
                  </div>
                  <div className="task-tile-meta">
                    <span className={`status-chip ${vazifaToifa[vazifa.holat]}`}>{vazifa.holat}</span>
                    <small>{formatSana(vazifa.muddat)}</small>
                  </div>
                </article>
              ))}
          </div>
        </article>

        <article className="soft-panel">
          <header className="panel-headline">
            <h3>Faoliyat feed</h3>
            <span className="pill soft">{faoliyatFeed.length} yozuv</span>
          </header>
          <div className="feed-list">
            {faoliyatFeed.slice(0, 7).map((faoliyat) => (
              <article key={faoliyat.id} className="feed-item">
                <span className={`feed-dot ${faoliyatToifa[faoliyat.turi]}`} />
                <div>
                  <p>{faoliyat.matn}</p>
                  <small>{formatSana(faoliyat.vaqt)}</small>
                </div>
              </article>
            ))}
          </div>
        </article>
      </section>
    </div>
  );

  const renderPipeline = () => (
    <div className="stack gap-m">
      <section className="toolbar reveal">
        <div className="toolbar-left">
          <label className="inline-field">
            Menejer
            <select value={menejerFilter} onChange={(event) => setMenejerFilter(event.target.value)}>
              <option>Barchasi</option>
              {menejerlar.map((menejer) => (
                <option key={menejer}>{menejer}</option>
              ))}
            </select>
          </label>
          <label className="inline-field">
            Manba
            <select value={manbaFilter} onChange={(event) => setManbaFilter(event.target.value)}>
              <option>Barchasi</option>
              {manbalar.map((manba) => (
                <option key={manba}>{manba}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              setMenejerFilter('Barchasi');
              setManbaFilter('Barchasi');
            }}
          >
            Filtrni tozalash
          </button>
        </div>
        <button className="primary-btn" type="button" onClick={() => leadOynaniOchish()}>
          <Plus size={16} />
          Yangi lid
        </button>
      </section>

      <section className="pipeline-board reveal delay-1">
        {bosqichlar.map((bosqich) => {
          const list = leadBosqichMap[bosqich];
          const summa = list.reduce((sum, lead) => sum + lead.qiymat, 0);
          return (
            <article
              key={bosqich}
              className="pipeline-col"
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (dragLeadId) {
                  leadBosqichYangilash(dragLeadId, bosqich);
                }
                setDragLeadId(null);
              }}
            >
              <header>
                <div>
                  <span className={`stage-chip ${bosqichToifa[bosqich]}`}>{bosqich}</span>
                  <strong>{list.length}</strong>
                </div>
                <small>{formatPul(summa, sozlamalar.valyuta)}</small>
              </header>

              <div className="pipeline-cards">
                {list.map((lead) => (
                  <article
                    key={lead.id}
                    className="lead-card"
                    draggable
                    onDragStart={() => setDragLeadId(lead.id)}
                    onClick={() => setTanlanganLeadId(lead.id)}
                  >
                    <div className="lead-card-head">
                      <GripVertical size={14} />
                      <h4>{lead.kompaniya}</h4>
                    </div>
                    <p>{lead.kontakt}</p>
                    <div className="lead-mini-row">
                      <span className={`priority-chip ${ustuvorlikToifa[lead.ustuvorlik]}`}>{lead.ustuvorlik}</span>
                      <small>{formatPul(lead.qiymat, sozlamalar.valyuta)}</small>
                    </div>
                    <div className="chance">
                      <span>Ehtimol {lead.ehtimol}%</span>
                      <div className="chance-track">
                        <div
                          className={`chance-fill ${ehtimolRang(lead.ehtimol)}`}
                          style={{ width: `${lead.ehtimol}%` }}
                        />
                      </div>
                    </div>
                    <div className="card-actions">
                      <button type="button" className="icon-btn" onClick={() => leadOynaniOchish(lead)}>
                        <PencilLine size={14} />
                      </button>
                      <button type="button" className="icon-btn danger" onClick={() => leadOchirish(lead.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </article>
          );
        })}
      </section>

      <section className="inspector-panel reveal delay-2">
        <header className="panel-headline">
          <h3>Lid inspektori</h3>
          <span className="pill soft">1 ta lid tanlanadi</span>
        </header>
        {tanlanganLead ? (
          <div className="inspector-grid">
            <div>
              <h4>{tanlanganLead.kompaniya}</h4>
              <p>{tanlanganLead.kontakt}</p>
              <small>{tanlanganLead.email}</small>
            </div>
            <div>
              <span>Menejer</span>
              <strong>{tanlanganLead.menejer}</strong>
            </div>
            <div>
              <span>Keyingi qadam</span>
              <strong>{tanlanganLead.keyingiQadam}</strong>
            </div>
            <div>
              <span>Yangilangan sana</span>
              <strong>{formatSana(tanlanganLead.yangilangan)}</strong>
            </div>
          </div>
        ) : (
          <p className="empty">Lid tanlang va kontekstni ko&apos;ring.</p>
        )}
      </section>
    </div>
  );

  const renderVazifalar = () => (
    <div className="stack gap-m">
      <section className="toolbar reveal">
        <div className="toolbar-left">
          <span className="hint">Vazifani holatlar o&apos;rtasida sudrab ko&apos;chiring.</span>
        </div>
        <button className="primary-btn" type="button" onClick={() => vazifaOynaniOchish()}>
          <Plus size={16} />
          Vazifa qo&apos;shish
        </button>
      </section>

      <section className="tasks-board reveal delay-1">
        {vazifaHolatlari.map((holat) => {
          const list = vazifaHolatMap[holat];
          return (
            <article
              key={holat}
              className="task-col"
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (dragVazifaId) {
                  vazifaHolatYangilash(dragVazifaId, holat);
                }
                setDragVazifaId(null);
              }}
            >
              <header>
                <span className={`status-chip ${vazifaToifa[holat]}`}>{holat}</span>
                <strong>{list.length}</strong>
              </header>
              <div className="task-col-list">
                {list.map((vazifa) => {
                  const lead = vazifa.leadId ? leadById.get(vazifa.leadId) : undefined;
                  return (
                    <article
                      key={vazifa.id}
                      className="task-card"
                      draggable
                      onDragStart={() => setDragVazifaId(vazifa.id)}
                    >
                      <div className="task-card-head">
                        <h4>{vazifa.nomi}</h4>
                        <span className={`priority-chip ${ustuvorlikToifa[vazifa.ustuvorlik]}`}>
                          {vazifa.ustuvorlik}
                        </span>
                      </div>
                      <p>{vazifa.menejer}</p>
                      <small>Muddat: {formatSana(vazifa.muddat)}</small>
                      {lead ? <small>Lid: {lead.kompaniya}</small> : null}
                      <div className="card-actions">
                        <button type="button" className="icon-btn" onClick={() => vazifaOynaniOchish(vazifa)}>
                          <PencilLine size={14} />
                        </button>
                        <button type="button" className="icon-btn danger" onClick={() => vazifaOchirish(vazifa.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );

  const renderMijozlar = () => (
    <div className="stack gap-m">
      <section className="toolbar reveal">
        <div className="toolbar-left">
          <label className="inline-field">
            Holat
            <select value={mijozFilter} onChange={(event) => setMijozFilter(event.target.value)}>
              <option>Barchasi</option>
              {mijozHolatlari.map((holat) => (
                <option key={holat}>{holat}</option>
              ))}
            </select>
          </label>
          <button type="button" className="secondary-btn" onClick={() => setMijozFilter('Barchasi')}>
            Filtrni tozalash
          </button>
        </div>
        <button className="primary-btn" type="button" onClick={() => mijozOynaniOchish()}>
          <Plus size={16} />
          Yangi mijoz
        </button>
      </section>

      <section className="clients-grid reveal delay-1">
        {filtrlanganMijozlar.map((mijoz) => (
          <article key={mijoz.id} className="client-card">
            <header>
              <h4>{mijoz.kompaniya}</h4>
              <span className="money">{formatPul(mijoz.oyQiymati, sozlamalar.valyuta)}/oy</span>
            </header>
            <p>{mijoz.menejer}</p>
            <small>Oxirgi aloqa: {formatSana(mijoz.oxirgiAloqa)}</small>
            <label className="field">
              Holat
              <select
                value={mijoz.holat}
                onChange={(event) =>
                  mijozHolatYangilash(mijoz.id, event.target.value as MijozHolati)
                }
              >
                {mijozHolatlari.map((holat) => (
                  <option key={holat} value={holat}>
                    {holat}
                  </option>
                ))}
              </select>
            </label>
            <p className="note">{mijoz.izoh}</p>
            <div className="card-actions">
              <button type="button" className="icon-btn" onClick={() => mijozOynaniOchish(mijoz)}>
                <PencilLine size={14} />
              </button>
              <button type="button" className="icon-btn danger" onClick={() => mijozOchirish(mijoz.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );

  const renderTahlil = () => (
    <div className="stack gap-m">
      <section className="analytics-grid reveal">
        <article className="soft-panel">
          <header className="panel-headline">
            <h3>Menejer reytingi</h3>
            <span className="pill">{menejerStat.length} menejer</span>
          </header>
          <div className="rank-list">
            {menejerStat.map((item) => (
              <article key={item.menejer} className="rank-item">
                <div className="rank-row">
                  <h4>{item.menejer}</h4>
                  <span>{item.konversiya}% konversiya</span>
                </div>
                <div className="meter-track">
                  <div
                    className="meter-fill"
                    style={{
                      width: `${Math.max((item.pipeline / engKattaMenejerPipeline) * 100, 6)}%`,
                    }}
                  />
                </div>
                <div className="rank-meta">
                  <small>Lid oqimi: {formatPul(item.pipeline, sozlamalar.valyuta)}</small>
                  <small>{item.faol} faol lid</small>
                  <small>{item.bajarilgan} bajarilgan vazifa</small>
                </div>
              </article>
            ))}
          </div>
        </article>

        <article className="soft-panel">
          <header className="panel-headline">
            <h3>Manba samaradorligi</h3>
            <span className="pill soft">Lid kanallari</span>
          </header>
          <div className="source-list">
            {manbaStat.map((manba) => (
              <article key={manba.nom} className="source-item">
                <div>
                  <h4>{manba.nom}</h4>
                  <small>{manba.soni} ta lid</small>
                </div>
                <strong>{formatPul(manba.qiymat, sozlamalar.valyuta)}</strong>
              </article>
            ))}
          </div>
        </article>
      </section>

      <Suspense
        fallback={
          <section className="chart-grid reveal delay-1">
            <article className="soft-panel chart-panel">
              <header className="panel-headline">
                <h3>Grafiklar yuklanmoqda...</h3>
              </header>
              <div className="chart-wrap loading-chart">Grafik moduli yuklanmoqda</div>
            </article>
          </section>
        }
      >
        <TahlilGrafiklari
          bosqichChartData={bosqichChartData}
          manbaChartData={manbaChartData}
          mijozHolatChartData={mijozHolatChartData}
          chartRanglar={chartRanglar}
          mijozlarSoni={mijozlar.length}
        />
      </Suspense>
    </div>
  );

  const renderSozlamalar = () => (
    <div className="stack gap-m">
      <section className="settings-grid reveal">
        <article className="soft-panel">
          <header className="panel-headline">
            <h3>Interfeys mavzusi</h3>
            <Sparkles size={16} />
          </header>
          <div className="theme-list">
            <button
              type="button"
              className={`theme-btn emerald ${sozlamalar.rangMavzusi === 'emerald' ? 'active' : ''}`}
              onClick={() => rangMavzusiOzgartirish('emerald')}
            >
              Yashil
            </button>
            <button
              type="button"
              className={`theme-btn ocean ${sozlamalar.rangMavzusi === 'ocean' ? 'active' : ''}`}
              onClick={() => rangMavzusiOzgartirish('ocean')}
            >
              Moviy
            </button>
            <button
              type="button"
              className={`theme-btn sunset ${sozlamalar.rangMavzusi === 'sunset' ? 'active' : ''}`}
              onClick={() => rangMavzusiOzgartirish('sunset')}
            >
              Quyosh
            </button>
          </div>

          <label className="field">
            Fon
            <select
              value={sozlamalar.fonMavzusi}
              onChange={(event) =>
                setSozlamalar((oldin) => ({
                  ...oldin,
                  fonMavzusi: event.target.value as Sozlamalar['fonMavzusi'],
                }))
              }
            >
              <option value="mesh">To'qima fon</option>
              <option value="minimal">Minimal fon</option>
            </select>
          </label>

          <label className="field toggle-field">
            <span>Zich joylashuv</span>
            <input
              type="checkbox"
              checked={sozlamalar.compact}
              onChange={(event) =>
                setSozlamalar((oldin) => ({ ...oldin, compact: event.target.checked }))
              }
            />
          </label>
        </article>

        <article className="soft-panel">
          <header className="panel-headline">
            <h3>Moliyaviy ko'rinish</h3>
            <CircleDashed size={16} />
          </header>
          <label className="field">
            Valyuta
            <select
              value={sozlamalar.valyuta}
              onChange={(event) =>
                setSozlamalar((oldin) => ({
                  ...oldin,
                  valyuta: event.target.value as Sozlamalar['valyuta'],
                }))
              }
            >
              <option value="UZS">UZS (asosiy)</option>
              <option value="USD">USD (taqdimot)</option>
            </select>
          </label>

          <div className="backup-actions">
            <button type="button" className="secondary-btn" onClick={backupEksport}>
              <ArrowDownToLine size={15} />
              Zaxira eksport
            </button>
            <button type="button" className="secondary-btn" onClick={() => importRef.current?.click()}>
              <ArrowUpFromLine size={15} />
              Zaxira import
            </button>
            <button type="button" className="secondary-btn" onClick={demoYuklash}>
              <ArrowUpFromLine size={15} />
              Demo yuklash
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => void pdfEksport()}
              disabled={pdfYuklanmoqda}
            >
              <ArrowDownToLine size={15} />
              {pdfYuklanmoqda ? 'PDF tayyorlanmoqda...' : 'PDF eksport'}
            </button>
            <button type="button" className="secondary-btn danger" onClick={hammasiniTozalash}>
              <Trash2 size={15} />
              Noldan boshlash
            </button>
            <input ref={importRef} type="file" accept=".json" onChange={importChange} hidden />
          </div>
        </article>
      </section>
    </div>
  );

  const sahifaSarlavha: Record<Sahifa, string> = {
    Panel: 'Rageb boshqaruv paneli',
    Pipeline: 'Lid oqimi boshqaruvi',
    Vazifalar: 'Topshiriqlar kanban boshqaruvi',
    Mijozlar: 'Mijozlar bilan ishlash markazi',
    Tahlil: 'Sotuv tahlili va samaradorlik',
    Sozlamalar: 'Tizim sozlamalari va zaxira',
  };

  const sahifaIzoh: Record<Sahifa, string> = {
    Panel: 'Bir ekranda KPI, faoliyatlar va fokus vazifalar.',
    Pipeline: "Lidlarni bosqichlar bo'yicha sudrab ko'chiring va tezkor boshqaring.",
    Vazifalar: "Topshiriqlar holatini jonli nazorat qiling.",
    Mijozlar: "Yutilgan bitimlarni mijoz oqimida ushlab boring.",
    Tahlil: "Menejer, manba va prognozlar bo'yicha qaror qabul qiling.",
    Sozlamalar: "Brend ko'rinishi, valyuta va ma'lumot xavfsizligi.",
  };

  return (
    <div
      className={`app-shell theme-${sozlamalar.rangMavzusi} bg-${sozlamalar.fonMavzusi} density-${
        sozlamalar.compact ? 'compact' : 'normal'
      }`}
    >
      <aside className="sidebar reveal">
        <div className="brand">
          <img src={logo} alt="Rageb logotipi" />
          <div>
            <h1>Rageb CRM</h1>
            <p>Sotuv menejerlari uchun ergonomik startap platforma</p>
          </div>
        </div>

        <nav className="nav-list">
          {sahifalar.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${sahifa === item.id ? 'active' : ''}`}
                onClick={() => setSahifa(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <section className="side-summary">
          <article>
            <span className="side-label">
              <CheckCircle2 size={14} />
              Bajarilgan
            </span>
            <strong>{bajarilganVazifalarSoni}</strong>
          </article>
          <article>
            <span className="side-label">
              <CircleAlert size={14} />
              Kechikkan
            </span>
            <strong>{kechikkanVazifalar}</strong>
          </article>
          <article>
            <span className="side-label">
              <Activity size={14} />
              Mijozlar
            </span>
            <strong>{mijozlar.length}</strong>
          </article>
        </section>
      </aside>

      <main className="workspace">
        <header className="topbar reveal delay-1">
          <div>
            <h2>{sahifaSarlavha[sahifa]}</h2>
            <p>{sahifaIzoh[sahifa]}</p>
          </div>
          <div className="topbar-right">
            <label className="search-box">
              <Search size={15} />
              <input
                value={qidiruv}
                onChange={(event) => setQidiruv(event.target.value)}
                placeholder="Lid, vazifa yoki mijoz qidirish..."
              />
            </label>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => void pdfEksport()}
              disabled={pdfYuklanmoqda}
            >
              <ArrowDownToLine size={15} />
              {pdfYuklanmoqda ? 'PDF tayyorlanmoqda...' : 'PDF eksport'}
            </button>
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                if (sahifa === 'Pipeline') {
                  leadOynaniOchish();
                  return;
                }
                if (sahifa === 'Vazifalar') {
                  vazifaOynaniOchish();
                  return;
                }
                if (sahifa === 'Mijozlar') {
                  mijozOynaniOchish();
                  return;
                }
                setSahifa('Pipeline');
                leadOynaniOchish();
              }}
            >
              <Plus size={16} />
              Tezkor qo'shish
            </button>
          </div>
        </header>

        <section className="content">
          {sahifa === 'Panel' ? renderPanel() : null}
          {sahifa === 'Pipeline' ? renderPipeline() : null}
          {sahifa === 'Vazifalar' ? renderVazifalar() : null}
          {sahifa === 'Mijozlar' ? renderMijozlar() : null}
          {sahifa === 'Tahlil' ? renderTahlil() : null}
          {sahifa === 'Sozlamalar' ? renderSozlamalar() : null}
        </section>
      </main>

      <aside className="right-rail reveal delay-2">
        <section className="rail-card">
          <header>
            <h3>Tizim pulsi</h3>
          </header>
          <article>
            <span>Faol lidlar</span>
            <strong>{faolLeadlar}</strong>
          </article>
          <article>
            <span>Prognoz qiymat</span>
            <strong>{formatPul(prognozQiymat, sozlamalar.valyuta)}</strong>
          </article>
          <article>
            <span>Konversiya</span>
            <strong>{konversiya}%</strong>
          </article>
        </section>
      </aside>

      {toast ? <div className={`toast toast-${toast.turi}`}>{toast.matn}</div> : null}

      <Oyna
        ochiq={leadOyna}
        sarlavha={leadTahrirId ? 'Lidni tahrirlash' : "Yangi lid qo'shish"}
        yopish={() => setLeadOyna(false)}
      >
        <form className="modal-form" onSubmit={leadSaqlash}>
          <div className="form-grid">
            <label className="field">
              Kompaniya
              <input
                required
                value={leadQoralama.kompaniya}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({ ...oldin, kompaniya: event.target.value }))
                }
              />
            </label>
            <label className="field">
              Kontakt
              <input
                required
                value={leadQoralama.kontakt}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({ ...oldin, kontakt: event.target.value }))
                }
              />
            </label>
            <label className="field">
              Telefon
              <input
                value={leadQoralama.telefon}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({ ...oldin, telefon: event.target.value }))
                }
              />
            </label>
            <label className="field">
              Email
              <input
                required
                type="email"
                value={leadQoralama.email}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({ ...oldin, email: event.target.value }))
                }
              />
            </label>
            <label className="field">
              Manba
              <select
                value={leadQoralama.manba}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({ ...oldin, manba: event.target.value }))
                }
              >
                {manbalar.map((manba) => (
                  <option key={manba}>{manba}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Menejer
              <select
                value={leadQoralama.menejer}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({ ...oldin, menejer: event.target.value }))
                }
              >
                {menejerlar.map((menejer) => (
                  <option key={menejer}>{menejer}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Bosqich
              <select
                value={leadQoralama.bosqich}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({ ...oldin, bosqich: event.target.value as LeadBosqich }))
                }
              >
                {bosqichlar.map((bosqich) => (
                  <option key={bosqich} value={bosqich}>
                    {bosqich}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Ustuvorlik
              <select
                value={leadQoralama.ustuvorlik}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({ ...oldin, ustuvorlik: event.target.value as Ustuvorlik }))
                }
              >
                {ustuvorliklar.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Qiymat (UZS)
              <input
                value={String(leadQoralama.qiymat)}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({ ...oldin, qiymat: pulgaAylantir(event.target.value) }))
                }
              />
            </label>
            <label className="field">
              Ehtimol (%)
              <input
                type="number"
                min={0}
                max={100}
                value={leadQoralama.ehtimol}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({
                    ...oldin,
                    ehtimol: Math.max(0, Math.min(100, Number(event.target.value) || 0)),
                  }))
                }
              />
            </label>
            <label className="field field-span-2">
              Keyingi qadam
              <input
                value={leadQoralama.keyingiQadam}
                onChange={(event) =>
                  setLeadQoralama((oldin) => ({ ...oldin, keyingiQadam: event.target.value }))
                }
              />
            </label>
          </div>
          <footer className="modal-actions">
            <button type="submit" className="primary-btn">
              Saqlash
            </button>
          </footer>
        </form>
      </Oyna>

      <Oyna
        ochiq={vazifaOyna}
        sarlavha={vazifaTahrirId ? 'Vazifani tahrirlash' : 'Yangi vazifa'}
        yopish={() => setVazifaOyna(false)}
      >
        <form className="modal-form" onSubmit={vazifaSaqlash}>
          <div className="form-grid">
            <label className="field field-span-2">
              Vazifa nomi
              <input
                required
                value={vazifaQoralama.nomi}
                onChange={(event) =>
                  setVazifaQoralama((oldin) => ({ ...oldin, nomi: event.target.value }))
                }
              />
            </label>
            <label className="field">
              Menejer
              <select
                value={vazifaQoralama.menejer}
                onChange={(event) =>
                  setVazifaQoralama((oldin) => ({ ...oldin, menejer: event.target.value }))
                }
              >
                {menejerlar.map((menejer) => (
                  <option key={menejer}>{menejer}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Muddat
              <input
                type="date"
                value={vazifaQoralama.muddat}
                onChange={(event) =>
                  setVazifaQoralama((oldin) => ({ ...oldin, muddat: event.target.value }))
                }
              />
            </label>
            <label className="field">
              Holat
              <select
                value={vazifaQoralama.holat}
                onChange={(event) =>
                  setVazifaQoralama((oldin) => ({ ...oldin, holat: event.target.value as VazifaHolati }))
                }
              >
                {vazifaHolatlari.map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Ustuvorlik
              <select
                value={vazifaQoralama.ustuvorlik}
                onChange={(event) =>
                  setVazifaQoralama((oldin) => ({ ...oldin, ustuvorlik: event.target.value as Ustuvorlik }))
                }
              >
                {ustuvorliklar.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </label>
            <label className="field field-span-2">
              Bog'liq lid
              <select
                value={vazifaQoralama.leadId ?? ''}
                onChange={(event) =>
                  setVazifaQoralama((oldin) => ({
                    ...oldin,
                    leadId: event.target.value === '' ? undefined : event.target.value,
                  }))
                }
              >
                <option value="">Tanlanmagan</option>
                {leadlar.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.kompaniya}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <footer className="modal-actions">
            <button type="submit" className="primary-btn">
              Saqlash
            </button>
          </footer>
        </form>
      </Oyna>

      <Oyna
        ochiq={mijozOyna}
        sarlavha={mijozTahrirId ? 'Mijozni tahrirlash' : 'Yangi mijoz'}
        yopish={() => setMijozOyna(false)}
      >
        <form className="modal-form" onSubmit={mijozSaqlash}>
          <div className="form-grid">
            <label className="field">
              Kompaniya
              <input
                required
                value={mijozQoralama.kompaniya}
                onChange={(event) =>
                  setMijozQoralama((oldin) => ({ ...oldin, kompaniya: event.target.value }))
                }
              />
            </label>
            <label className="field">
              Menejer
              <select
                value={mijozQoralama.menejer}
                onChange={(event) =>
                  setMijozQoralama((oldin) => ({ ...oldin, menejer: event.target.value }))
                }
              >
                {menejerlar.map((menejer) => (
                  <option key={menejer}>{menejer}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Oy qiymati (UZS)
              <input
                value={String(mijozQoralama.oyQiymati)}
                onChange={(event) =>
                  setMijozQoralama((oldin) => ({ ...oldin, oyQiymati: pulgaAylantir(event.target.value) }))
                }
              />
            </label>
            <label className="field">
              Holat
              <select
                value={mijozQoralama.holat}
                onChange={(event) =>
                  setMijozQoralama((oldin) => ({ ...oldin, holat: event.target.value as MijozHolati }))
                }
              >
                {mijozHolatlari.map((holat) => (
                  <option key={holat}>{holat}</option>
                ))}
              </select>
            </label>
            <label className="field field-span-2">
              Izoh
              <textarea
                rows={3}
                value={mijozQoralama.izoh}
                onChange={(event) =>
                  setMijozQoralama((oldin) => ({ ...oldin, izoh: event.target.value }))
                }
              />
            </label>
          </div>
          <footer className="modal-actions">
            <button type="submit" className="primary-btn">
              Saqlash
            </button>
          </footer>
        </form>
      </Oyna>
    </div>
  );
}




