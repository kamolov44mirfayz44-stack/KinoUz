import { useState } from 'react';
import { Film, Heart, Play, Star } from 'lucide-react';
import { useCatalog } from '../contexts/CatalogContext';
import { formatDuration, formatGenreLabel, type Movie } from '../types/movie';

interface MovieCardProps {
  movie: Movie;
  onSelect: (movieId: string) => void;
}

export function MovieCard({ movie, onSelect }: MovieCardProps) {
  const { isFavorite, toggleFavorite } = useCatalog();
  const [imgFailed, setImgFailed] = useState(false);
  const fav = isFavorite(movie.id);

  return (
    <article className="group relative flex flex-col">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(movie.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(movie.id);
          }
        }}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#111320] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        {!imgFailed ? (
          <img
            src={movie.posterUrl}
            alt={movie.uzTitle}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-violet-950/80 via-[#0E0F1A] to-blue-950/70 p-6 text-center">
            <Film className="mb-3 h-10 w-10 text-violet-400/70" />
            <span className="font-display text-base font-semibold text-white">
              {movie.uzTitle}
            </span>
          </div>
        )}

        {/* Measured contrast scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-95" />

        {/* Subtle neon hover ring */}
        <div className="pointer-events-none absolute inset-0 rounded-2xl border border-white/10 transition-colors duration-200 group-hover:border-violet-400/60" />

        {/* Hover center play icon */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-600/95 text-white shadow-xl shadow-violet-600/45 transition-transform duration-200 group-hover:scale-105">
            <Play className="h-6 w-6 translate-x-0.5 fill-white" />
          </span>
        </div>

        {/* Bottom rating text inside poster (unboxed) */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-medium text-slate-100">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {movie.rating.toFixed(1)}
          </span>
          <span className="text-slate-200 tabular-nums">{movie.year}</span>
        </div>
      </div>

      {/* Favorite toggle button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          void toggleFavorite(movie.id);
        }}
        aria-label={fav ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo‘shish"}
        className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
          fav
            ? 'bg-rose-500/90 text-white shadow-lg shadow-rose-500/35'
            : 'bg-black/45 text-white/90 hover:bg-black/70 hover:text-white'
        }`}
      >
        <Heart className={`h-4 w-4 ${fav ? 'fill-white' : ''}`} />
      </button>

      {/* Clean unboxed metadata below poster (Zero-Pill) */}
      <div className="mt-3 px-0.5">
        <button
          type="button"
          onClick={() => onSelect(movie.id)}
          className="block w-full truncate text-left font-display text-base font-semibold text-white transition-colors hover:text-violet-300 cursor-pointer"
        >
          {movie.uzTitle}
        </button>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 truncate">
          <span>{formatGenreLabel(movie.genre)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatDuration(movie.durationMinutes)}</span>
        </div>
        {movie.description ? (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400/90">
            {movie.description}
          </p>
        ) : null}
      </div>
    </article>
  );
}
