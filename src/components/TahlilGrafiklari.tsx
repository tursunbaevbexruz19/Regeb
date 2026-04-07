import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface BosqichGrafik {
  nom: string;
  soni: number;
  qiymat: number;
}

interface ManbaGrafik {
  nom: string;
  qiymat: number;
  soni: number;
}

interface MijozHolatGrafik {
  nom: string;
  soni: number;
}

interface Props {
  bosqichChartData: BosqichGrafik[];
  manbaChartData: ManbaGrafik[];
  mijozHolatChartData: MijozHolatGrafik[];
  chartRanglar: string[];
  mijozlarSoni: number;
}

export default function TahlilGrafiklari({
  bosqichChartData,
  manbaChartData,
  mijozHolatChartData,
  chartRanglar,
  mijozlarSoni,
}: Props) {
  return (
    <section className="chart-grid reveal delay-1">
      <article className="soft-panel chart-panel">
        <header className="panel-headline">
          <h3>Bosqich bo'yicha lidlar</h3>
          <span className="pill soft">Soni va qiymati</span>
        </header>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bosqichChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="nom" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="soni" fill="#0ca46f" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="soft-panel chart-panel">
        <header className="panel-headline">
          <h3>Manba ulushi</h3>
          <span className="pill soft">Qiymat (mln UZS)</span>
        </header>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={manbaChartData} dataKey="qiymat" nameKey="nom" innerRadius={55} outerRadius={96}>
                {manbaChartData.map((entry, index) => (
                  <Cell key={`${entry.nom}-${index}`} fill={chartRanglar[index % chartRanglar.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="soft-panel chart-panel">
        <header className="panel-headline">
          <h3>Mijoz holati tarqalishi</h3>
          <span className="pill soft">{mijozlarSoni} mijoz</span>
        </header>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mijozHolatChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="nom" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="soni" fill="#0f78bb" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </section>
  );
}

