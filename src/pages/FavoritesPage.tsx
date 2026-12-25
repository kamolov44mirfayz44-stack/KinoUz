import { useMemo } from 'react';
import { Heart, Search } from 'lucide-react';
import { MovieCard } from '../components/MovieCard';
import { useCatalog } from '../contexts/CatalogContext';

interface FavoritesPageProps {
  navigate: (path: string) => void;
}

export function FavoritesPage({ navigate }: FavoritesPageProps) {
  const { movies, favorites } = useCatalog();

  const favoriteMovies = useMemo(
    () => movies.filter((m) => favorites.includes(m.id)),
    [movies, favorites],
  );

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Sevimlilar
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Yurakcha tugmasi bilan saqlab qo‘ygan kinolaringiz shu yerda ko‘rinadi.
          </p>
        </div>
        {favoriteMovies.length > 0 && (
          <span className="text-sm font-medium text-slate-400 tabular-nums whitespace-nowrap">
            {favoriteMovies.length} ta film
          </span>
        )}
      </div>

      {favoriteMovies.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {favoriteMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onSelect={(id) => navigate(`/movie/${id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-12 rounded-2xl border border-white/10 bg-[#0E0F1A] px-6 py-20 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
            <Heart className="h-7 w-7" />
          </span>
          <h2 className="font-display text-xl font-bold text-white">
            Sevimlilar ro‘yxati hozircha bo‘sh
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            Kinolar kartasidagi yurakcha tugmasini bosib, keyinroq tomosha qilmoqchi bo‘lgan
            filmlaringizni saqlab qo‘ying.
          </p>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-blue-500 cursor-pointer"
          >
            <Search className="h-4 w-4" />
            Kino topish
          </button>
        </div>
      )}
    </div>
  );
}
