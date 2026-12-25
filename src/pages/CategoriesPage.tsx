import { useMemo } from 'react';
import {
  ArrowRight,
  Compass,
  Heart,
  Laugh,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Theater,
  Users,
  Wand2,
} from 'lucide-react';
import { useCatalog } from '../contexts/CatalogContext';
import { formatGenreLabel, GENRES, type Genre } from '../types/movie';

interface CategoriesPageProps {
  navigate: (path: string) => void;
}

const GENRE_META: Record<Genre, { icon: typeof Swords; desc: string; accent: string }> = {
  Jangari: {
    icon: Swords,
    desc: "Shiddatli sahnalar, qahramonlik va hayajonli voqealar rivoji.",
    accent: 'from-violet-600/25 to-blue-600/10',
  },
  Komediya: {
    icon: Laugh,
    desc: "Yengil hazil, quvnoq holatlar va yaxshi kayfiyat ulashuvchi filmlar.",
    accent: 'from-blue-600/25 to-cyan-600/10',
  },
  Fantastika: {
    icon: Wand2,
    desc: "Kelajak texnologiyalari, sehrli olamlar va g‘ayrioddiy kashfiyotlar.",
    accent: 'from-indigo-600/25 to-violet-600/10',
  },
  Sarguzasht: {
    icon: Compass,
    desc: "Noma’lum hududlar, uzoq safarlar va kutilmagan sinovlar.",
    accent: 'from-sky-600/25 to-blue-600/10',
  },
  Drama: {
    icon: Theater,
    desc: "Chuqur insoniy kechinmalar va esda qolarli hayotiy hikoyalar.",
    accent: 'from-purple-600/25 to-fuchsia-600/10',
  },
  "Qo'rqinchli": {
    icon: Skull,
    desc: "Sirli muhit, keskin syujet va yurakni junbushga keltiruvchi lahzalar.",
    accent: 'from-slate-600/30 to-violet-900/20',
  },
  Multfilm: {
    icon: Sparkles,
    desc: "Bolalar va kattalar uchun rang-barang 2D va 3D animatsion asarlar.",
    accent: 'from-violet-500/25 to-indigo-600/10',
  },
  Oilaviy: {
    icon: Users,
    desc: "Butun oila bilan birga miriqib tomosha qilishga mos filmlar.",
    accent: 'from-blue-500/25 to-violet-600/10',
  },
  Tarixiy: {
    icon: Shield,
    desc: "O‘tmish voqealari, buyuk shaxslar va davrlar nafasini aks ettiruvchi kino.",
    accent: 'from-indigo-700/25 to-slate-700/15',
  },
  Romantik: {
    icon: Heart,
    desc: "Samimiy tuyg‘ular, mehr-muhabbat va iliq taassurot qoldiruvchi qissalar.",
    accent: 'from-fuchsia-600/20 to-violet-600/10',
  },
};

export function CategoriesPage({ navigate }: CategoriesPageProps) {
  const { movies } = useCatalog();

  const counts = useMemo(() => {
    const map = new Map<Genre, number>();
    for (const g of GENRES) map.set(g, 0);
    for (const m of movies) map.set(m.genre, (map.get(m.genre) || 0) + 1);
    return map;
  }, [movies]);

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Kategoriyalar
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          O‘n xil kino janri bo‘yicha filmlarni tanlang va o‘zbek tilida tomosha qiling.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {GENRES.map((genre) => {
          const meta = GENRE_META[genre];
          const Icon = meta.icon;
          const count = counts.get(genre) || 0;
          return (
            <button
              key={genre}
              type="button"
              onClick={() => navigate(`/search?genre=${encodeURIComponent(genre)}`)}
              className={`group flex flex-col justify-between rounded-2xl border border-white/10 bg-gradient-to-br ${meta.accent} bg-[#0E0F1A] p-6 text-left transition hover:border-violet-400/55 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/8 text-violet-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-medium text-slate-300 tabular-nums">
                    {count} ta kino
                  </span>
                </div>
                <h2 className="mt-5 font-display text-xl font-bold text-white">
                  {formatGenreLabel(genre)}
                </h2>
                <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{meta.desc}</p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 transition group-hover:translate-x-1">
                Filmlarni ko‘rish
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
