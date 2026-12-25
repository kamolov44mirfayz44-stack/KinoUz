import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Flame,
  Heart,
  Laugh,
  Play,
  Search,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Theater,
  Users,
  Wand2,
} from 'lucide-react';
import { MovieCard } from '../components/MovieCard';
import { useCatalog } from '../contexts/CatalogContext';
import {
  formatDuration,
  formatGenreLabel,
  formatLanguageLabel,
  GENRES,
  HERO_DEFAULT_BACKDROP,
  type Genre,
} from '../types/movie';

interface HomePageProps {
  navigate: (path: string) => void;
}

const GENRE_ICON: Record<Genre, typeof Swords> = {
  Jangari: Swords,
  Komediya: Laugh,
  Fantastika: Wand2,
  Sarguzasht: Compass,
  Drama: Theater,
  "Qo'rqinchli": Skull,
  Multfilm: Sparkles,
  Oilaviy: Users,
  Tarixiy: Shield,
  Romantik: Heart,
};

export function HomePage({ navigate }: HomePageProps) {
  const { movies, loading } = useCatalog();
  const catalogRef = useRef<HTMLElement | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [quickQuery, setQuickQuery] = useState('');
  const [quickGenre, setQuickGenre] = useState<string>('');
  const [quickYear, setQuickYear] = useState<string>('');

  const featuredMovies = useMemo(() => {
    const featured = movies.filter((m) => m.isFeatured);
    return featured.length > 0 ? featured : movies.slice(0, 4);
  }, [movies]);

  const activeIndex = heroIndex % Math.max(1, featuredMovies.length);
  const activeHero = featuredMovies[activeIndex] || null;

  const fullLengthMovies = useMemo(
    () => movies.filter((m) => m.durationMinutes >= 60).slice(0, 12),
    [movies],
  );

  const shortAndAnimatedMovies = useMemo(
    () => movies.filter((m) => m.durationMinutes < 60).slice(0, 8),
    [movies],
  );

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(movies.map((m) => m.year)));
    return years.sort((a, b) => b - a);
  }, [movies]);

  const genreCounts = useMemo(() => {
    const map = new Map<Genre, number>();
    for (const g of GENRES) map.set(g, 0);
    for (const m of movies) map.set(m.genre, (map.get(m.genre) || 0) + 1);
    return map;
  }, [movies]);

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    if (trimmed.toLowerCase() === '/adminpanel') {
      navigate('/adminpanel');
      return;
    }
    const params = new URLSearchParams();
    if (trimmed) params.set('q', trimmed);
    if (quickGenre) params.set('genre', quickGenre);
    if (quickYear) params.set('year', quickYear);
    const qs = params.toString();
    navigate(qs ? `/search?${qs}` : '/search');
  };

  const stepHero = (delta: number) => {
    if (featuredMovies.length === 0) return;
    setHeroIndex((prev) => (prev + delta + featuredMovies.length) % featuredMovies.length);
  };

  return (
    <div className="min-h-screen bg-[#07070D]">
      {/* Hero Slider Section */}
      <section className="relative flex min-h-[82vh] w-full items-center overflow-hidden pt-20 pb-12">
        <div className="absolute inset-0">
          <img
            src={activeHero?.backdropUrl || HERO_DEFAULT_BACKDROP}
            alt="KinoUz kino sahnasi"
            referrerPolicy="no-referrer"
            className="animate-hero-drift h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07070D] via-[#07070D]/82 to-[#07070D]/32" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07070D] via-transparent to-[#07070D]/65" />
          <div
            className="animate-glow-breathe pointer-events-none absolute -top-24 left-1/4 h-[500px] w-[500px] rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(139, 92, 246, 0.25), rgba(59, 130, 246, 0.08) 55%, transparent 75%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl animate-fade-up">
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl [text-wrap:balance]">
              BOOM! 💥 Siz bu saytda eng sara kinolarni topishingiz mumkin!
            </h1>

            <p className="mt-4 max-w-xl text-base text-slate-300 leading-relaxed sm:text-lg">
              Qonuniy va tezkor ochiladigan to‘liq metrajli filmlar, multfilmlar va qulay onlayn
              pleyer — hammasi bir joyda.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/search')}
                className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-7 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:from-violet-500 hover:to-blue-500 whitespace-nowrap cursor-pointer"
              >
                <Search className="h-4 w-4" />
                Kino topish
              </button>

              <button
                type="button"
                onClick={scrollToCatalog}
                className="inline-flex h-12 items-center gap-2.5 rounded-xl border border-white/20 bg-white/8 px-7 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/15 whitespace-nowrap cursor-pointer"
              >
                <Flame className="h-4 w-4 text-violet-300" />
                Mashhur kinolar
              </button>
            </div>

            {activeHero && (
              <div className="mt-9 border-t border-white/12 pt-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-300">
                  <span className="text-violet-300">Tavsiya etiladi</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeHero.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatGenreLabel(activeHero.genre)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatDuration(activeHero.durationMinutes)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatLanguageLabel(activeHero.language)}</span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => navigate(`/movie/${activeHero.id}`)}
                    className="inline-flex items-center gap-2 font-display text-xl font-bold text-white transition hover:text-violet-300 cursor-pointer"
                  >
                    <Play className="h-5 w-5 fill-violet-400 text-violet-400" />
                    <span>{activeHero.uzTitle}</span>
                  </button>

                  {featuredMovies.length > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepHero(-1)}
                        aria-label="Oldingi film"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition hover:bg-white/15 cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepHero(1)}
                        aria-label="Keyingi film"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition hover:bg-white/15 cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Portal Quick Filter & Genre Bar (okay.uz / freekino.net style) */}
      <section className="mx-auto -mt-4 max-w-7xl px-4 sm:px-6 lg:px-8 relative z-20">
        <form
          onSubmit={handleQuickSearch}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-white/12 bg-[#0E0F1A]/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_0.8fr_auto]"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Kino nomi bo‘yicha qidirish..."
              aria-label="Kino nomi"
              className="h-11 w-full rounded-xl border border-white/10 bg-[#07070D] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <select
            value={quickGenre}
            onChange={(e) => setQuickGenre(e.target.value)}
            aria-label="Janr tanlash"
            className="h-11 rounded-xl border border-white/10 bg-[#07070D] px-3.5 text-sm text-slate-200 focus:border-violet-500 focus:outline-none cursor-pointer"
          >
            <option value="">Barcha janrlar</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {formatGenreLabel(g)}
              </option>
            ))}
          </select>

          <select
            value={quickYear}
            onChange={(e) => setQuickYear(e.target.value)}
            aria-label="Yil tanlash"
            className="h-11 rounded-xl border border-white/10 bg-[#07070D] px-3.5 text-sm text-slate-200 focus:border-violet-500 focus:outline-none cursor-pointer"
          >
            <option value="">Barcha yillar</option>
            {availableYears.map((yr) => (
              <option key={yr} value={String(yr)}>
                {yr}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="h-11 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-blue-500 whitespace-nowrap cursor-pointer"
          >
            Topish
          </button>
        </form>

        <div
          className="mt-5 flex items-center gap-2 overflow-x-auto pb-2"
          role="navigation"
          aria-label="Tezkor janrlar"
        >
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Barchasi ({movies.length})
          </button>
          {GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => navigate(`/search?genre=${encodeURIComponent(genre)}`)}
              className="rounded-xl border border-white/10 bg-[#0E0F1A] px-4 py-2 text-xs font-medium text-slate-300 transition hover:border-violet-400/50 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {formatGenreLabel(genre)} ({genreCounts.get(genre) || 0})
            </button>
          ))}
        </div>
      </section>

      {/* Section 1: Full-length Feature Films (1 hour+) */}
      <section ref={catalogRef} id="mashhur" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              To‘liq metrajli kinolar (1 soat+)
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Boshidan oxirigacha to‘liq filmlar — onlayn pleyer va UZ/EN syujet jadvali bilan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="inline-flex items-center gap-1 text-sm font-medium text-violet-300 transition hover:text-violet-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Barchasi
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {loading && movies.length === 0 ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-[#121422]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {fullLengthMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onSelect={(id) => navigate(`/movie/${id}`)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Complete Animated & Sci-Fi Films */}
      {shortAndAnimatedMovies.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Premyera treylerlari, multfilm va fantastika
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Rasmiy kinotreylerlar va ochiq litsenziyali to‘liq 3D animatsion hamda ilmiy-fantastik filmlar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/search?genre=Multfilm')}
              className="inline-flex items-center gap-1 text-sm font-medium text-violet-300 transition hover:text-violet-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Multfilmlar
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {shortAndAnimatedMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onSelect={(id) => navigate(`/movie/${id}`)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Kino kategoriyalari
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Sevimli janringizni tanlang va darhol filmlarni saralang.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="inline-flex items-center gap-1 text-sm font-medium text-violet-300 transition hover:text-violet-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Barcha janrlar
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
          {GENRES.map((genre) => {
            const Icon = GENRE_ICON[genre];
            const count = genreCounts.get(genre) || 0;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => navigate(`/search?genre=${encodeURIComponent(genre)}`)}
                className="group flex flex-col items-start justify-between rounded-2xl border border-white/10 bg-[#0E0F1A] p-5 text-left transition hover:border-violet-500/50 hover:bg-[#141625] cursor-pointer"
              >
                <Icon className="h-5 w-5 text-violet-400 transition-transform duration-200 group-hover:scale-110" />
                <div className="mt-4">
                  <div className="font-display text-base font-semibold text-white">
                    {formatGenreLabel(genre)}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400 tabular-nums">{count} ta film</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
