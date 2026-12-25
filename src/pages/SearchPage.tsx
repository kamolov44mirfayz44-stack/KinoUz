import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { MovieCard } from '../components/MovieCard';
import { useCatalog } from '../contexts/CatalogContext';
import { formatGenreLabel, GENRES, type Genre } from '../types/movie';

interface SearchPageProps {
  navigate: (path: string) => void;
  initialGenre?: string;
}

type SortOption = 'popularity' | 'rating' | 'newest';

export function SearchPage({ navigate, initialGenre = '' }: SearchPageProps) {
  const { movies, loading } = useCatalog();
  const urlParams = new URLSearchParams(window.location.search);
  const urlGenre = initialGenre || urlParams.get('genre') || '';
  const urlQuery = urlParams.get('q') || '';
  const urlYear = urlParams.get('year') || 'all';
  const validInitialGenre = GENRES.includes(urlGenre as Genre) ? urlGenre : 'all';

  const [queryText, setQueryText] = useState(urlQuery);
  const [selectedGenre, setSelectedGenre] = useState<string>(validInitialGenre);
  const [selectedYear, setSelectedYear] = useState<string>(urlYear);
  const [sortBy, setSortBy] = useState<SortOption>('popularity');

  useEffect(() => {
    if (queryText.trim().toLowerCase() === '/adminpanel') {
      navigate('/adminpanel');
    }
  }, [queryText, navigate]);

  const years = useMemo(() => {
    const unique = Array.from(new Set(movies.map((m) => m.year))).sort((a, b) => b - a);
    return unique;
  }, [movies]);

  const filteredMovies = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const list = movies.filter((m) => {
      if (selectedGenre !== 'all' && m.genre !== selectedGenre) return false;
      if (selectedYear !== 'all' && String(m.year) !== selectedYear) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.uzTitle.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.genre.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => b.year - a.year);
    }
    return [...list].sort((a, b) => b.popularity - a.popularity);
  }, [movies, queryText, selectedGenre, selectedYear, sortBy]);

  const hasActiveFilters =
    queryText.trim() !== '' || selectedGenre !== 'all' || selectedYear !== 'all' || sortBy !== 'popularity';

  const resetFilters = () => {
    setQueryText('');
    setSelectedGenre('all');
    setSelectedYear('all');
    setSortBy('popularity');
  };

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Kino qidirish
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Kino nomi, o‘zbekcha nomi, janr yoki chiqqan yili bo‘yicha tezda toping.
        </p>
      </div>

      {/* Search & Controls Bar */}
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Kino yoki o‘zbekcha nomini yozing..."
            className="h-12 w-full rounded-xl border border-white/12 bg-[#0E0F1A] pl-12 pr-4 text-sm text-white placeholder:text-slate-500 transition focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            aria-label="Yil bo‘yicha filtrlash"
            className="h-12 rounded-xl border border-white/12 bg-[#0E0F1A] px-4 text-sm text-slate-200 focus:border-violet-500 focus:outline-none cursor-pointer"
          >
            <option value="all">Barcha yillar</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>
                {y}-yil
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Saralash"
            className="h-12 rounded-xl border border-white/12 bg-[#0E0F1A] px-4 text-sm text-slate-200 focus:border-violet-500 focus:outline-none cursor-pointer"
          >
            <option value="popularity">Mashhurligi bo‘yicha</option>
            <option value="rating">Reytingi bo‘yicha</option>
            <option value="newest">Eng yangilari</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              Tozalash
            </button>
          )}
        </div>
      </div>

      {/* Interactive Genre Filter Buttons */}
      <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Janr filtrlari">
        <button
          type="button"
          onClick={() => setSelectedGenre('all')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
            selectedGenre === 'all'
              ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/25'
              : 'border border-white/10 bg-[#0E0F1A] text-slate-300 hover:border-white/25 hover:text-white'
          }`}
        >
          Barchasi
        </button>
        {GENRES.map((genre) => (
          <button
            key={genre}
            type="button"
            onClick={() => setSelectedGenre(genre)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
              selectedGenre === genre
                ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/25'
                : 'border border-white/10 bg-[#0E0F1A] text-slate-300 hover:border-white/25 hover:text-white'
            }`}
          >
            {formatGenreLabel(genre)}
          </button>
        ))}
      </div>

      {/* Results count */}
      <div className="mt-8 mb-6 flex items-center justify-between border-b border-white/10 pb-3 text-xs text-slate-400">
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-violet-400" />
          <span className="tabular-nums">{filteredMovies.length} ta kino topildi</span>
        </span>
      </div>

      {loading && movies.length === 0 ? (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-[#121422]" />
          ))}
        </div>
      ) : filteredMovies.length > 0 ? (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {filteredMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onSelect={(id) => navigate(`/movie/${id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-[#0E0F1A] px-6 py-16 text-center">
          <Search className="mx-auto mb-3 h-10 w-10 text-slate-500" />
          <h3 className="font-display text-lg font-bold text-white">Kino topilmadi</h3>
          <p className="mt-1.5 text-sm text-slate-400">
            Qidiruv so‘zini o‘zgartiring yoki filtrlarni tozalab qayta ko‘rib chiqing.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 cursor-pointer"
          >
            Filtrlarni tozalash
          </button>
        </div>
      )}
    </div>
  );
}
