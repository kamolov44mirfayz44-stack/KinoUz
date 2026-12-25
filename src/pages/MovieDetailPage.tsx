import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Film,
  Heart,
  Play,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { MovieCard } from '../components/MovieCard';
import { VideoPlayer } from '../components/VideoPlayer';
import { useCatalog } from '../contexts/CatalogContext';
import {
  formatDuration,
  formatGenreLabel,
  formatLanguageLabel,
  getMovieChapters,
  getSubtitleTracks,
  resolvePlayableSources,
} from '../types/movie';

interface MovieDetailPageProps {
  movieId: string;
  navigate: (path: string) => void;
}

export function MovieDetailPage({ movieId, navigate }: MovieDetailPageProps) {
  const { movies, loading, isFavorite, toggleFavorite } = useCatalog();
  const [posterFailed, setPosterFailed] = useState(false);
  const [seekToRequest, setSeekToRequest] = useState<{ seconds: number; nonce: number } | null>(
    null,
  );
  const playerSectionRef = useRef<HTMLDivElement | null>(null);

  const movie = useMemo(() => movies.find((m) => m.id === movieId), [movies, movieId]);
  const chapters = useMemo(() => (movie ? getMovieChapters(movie) : []), [movie]);
  const playableSources = useMemo(() => (movie ? resolvePlayableSources(movie) : []), [movie]);
  const subTracks = useMemo(() => (movie ? getSubtitleTracks(movie) : {}), [movie]);
  const availableLangsLabel = useMemo(() => {
    const langs: string[] = [];
    if (subTracks.uz) langs.push('UZ');
    if (subTracks.en) langs.push('EN');
    if (subTracks.ru) langs.push('RU');
    return langs.length > 0 ? langs.join(' / ') : formatLanguageLabel(movie?.language || '');
  }, [movie?.language, subTracks.en, subTracks.ru, subTracks.uz]);

  useEffect(() => {
    setPosterFailed(false);
    setSeekToRequest(null);
  }, [movieId]);

  const relatedMovies = useMemo(() => {
    if (!movie) return [];
    const sameGenre = movies.filter((m) => m.id !== movie.id && m.genre === movie.genre);
    const others = movies.filter((m) => m.id !== movie.id && m.genre !== movie.genre);
    return [...sameGenre, ...others].slice(0, 4);
  }, [movies, movie]);

  if (loading && !movie) {
    return (
      <div className="mx-auto min-h-screen max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl bg-[#111320]" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 pt-20 text-center">
        <Film className="mb-4 h-12 w-12 text-slate-500" />
        <h1 className="font-display text-2xl font-bold text-white">Kino topilmadi</h1>
        <p className="mt-2 text-sm text-slate-400">
          Bu kino o‘chirilgan bo‘lishi yoki havola noto‘g‘ri kiritilgan bo‘lishi mumkin.
        </p>
        <button
          type="button"
          onClick={() => navigate('/search')}
          className="mt-6 rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 cursor-pointer"
        >
          Qidiruv sahifasiga o‘tish
        </button>
      </div>
    );
  }

  const fav = isFavorite(movie.id);
  const canDirectDownload = movie.videoType === 'mp4' && !movie.drmProtected && playableSources.length > 0;
  const primaryDownload = playableSources[0];

  const handleScrollToPlayer = () => {
    playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleJumpToChapter = (seconds: number) => {
    setSeekToRequest({ seconds, nonce: Date.now() });
    window.setTimeout(() => {
      playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  return (
    <div className="min-h-screen bg-[#07070D]">
      {/* Portal Movie Header (freekino.net / okay.uz style) */}
      <div className="relative overflow-hidden pb-10 pt-24">
        <div className="absolute inset-0">
          <img
            src={movie.backdropUrl || movie.posterUrl}
            alt={movie.uzTitle}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-25 blur-sm scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#07070D]/80 via-[#07070D]/90 to-[#07070D]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Barcha kinolar
          </button>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-[260px_1fr] lg:grid-cols-[290px_1fr] md:items-start">
            {/* Poster */}
            <div className="mx-auto w-full max-w-[280px] overflow-hidden rounded-2xl border border-white/12 bg-[#0E0F1A] shadow-2xl shadow-black/65">
              {!posterFailed ? (
                <img
                  src={movie.posterUrl}
                  alt={movie.uzTitle}
                  referrerPolicy="no-referrer"
                  onError={() => setPosterFailed(true)}
                  className="aspect-[3/4] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[3/4] w-full flex-col items-center justify-center bg-gradient-to-br from-violet-950/80 to-blue-950/70 p-6 text-center">
                  <Film className="mb-3 h-12 w-12 text-violet-400/70" />
                  <span className="font-display text-base font-semibold text-white">
                    {movie.uzTitle}
                  </span>
                </div>
              )}
            </div>

            {/* Structured Portal Info Block */}
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                {movie.uzTitle}
              </h1>
              <p className="mt-1.5 text-sm font-medium text-slate-400">{movie.title}</p>

              {/* Key Specs Table (okay.uz / freekino.net style) */}
              <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 rounded-2xl border border-white/10 bg-[#0E0F1A]/85 p-4 text-sm sm:grid-cols-3">
                <div>
                  <span className="block text-xs text-slate-400">Reyting</span>
                  <span className="mt-0.5 inline-flex items-center gap-1 font-semibold text-white tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {movie.rating.toFixed(1)} / 10
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-400">Chiqqan yili</span>
                  <span className="mt-0.5 block font-semibold text-white tabular-nums">
                    {movie.year}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-400">Davomiyligi</span>
                  <span className="mt-0.5 block font-semibold text-white tabular-nums">
                    {formatDuration(movie.durationMinutes)}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-400">Janri</span>
                  <button
                    type="button"
                    onClick={() => navigate(`/search?genre=${encodeURIComponent(movie.genre)}`)}
                    className="mt-0.5 block font-semibold text-violet-300 transition hover:text-violet-200 cursor-pointer"
                  >
                    {formatGenreLabel(movie.genre)}
                  </button>
                </div>
                <div>
                  <span className="block text-xs text-slate-400">Tillar (Subtitr)</span>
                  <span className="mt-0.5 block font-semibold text-white">
                    {availableLangsLabel}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-400">Sifat</span>
                  <span className="mt-0.5 block font-semibold text-white">
                    {playableSources[0]?.label || 'HD'}
                  </span>
                </div>
              </div>

              <p className="mt-5 max-w-2xl text-sm text-slate-300 leading-relaxed sm:text-base">
                {movie.description}
              </p>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleScrollToPlayer}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 text-sm font-semibold text-white shadow-lg shadow-violet-600/35 transition hover:from-violet-500 hover:to-blue-500 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                >
                  <Play className="h-4 w-4 fill-white" />
                  Onlayn ko‘rish
                </button>

                {canDirectDownload && primaryDownload && (
                  <a
                    href={primaryDownload.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/20 whitespace-nowrap"
                  >
                    <Download className="h-4 w-4" />
                    Yuklab olish ({primaryDownload.label})
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => void toggleFavorite(movie.id)}
                  className={`inline-flex h-11 items-center gap-2 rounded-xl border px-5 text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                    fav
                      ? 'border-rose-500/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                      : 'border-white/15 bg-white/5 text-white hover:bg-white/12'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${fav ? 'fill-rose-400 text-rose-400' : ''}`} />
                  {fav ? 'Sevimlilarda' : 'Saqlash'}
                </button>
              </div>

              {/* Legal license notice */}
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/10 bg-[#0E0F1A]/85 p-3.5 max-w-2xl">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong className="text-slate-200">Qonuniy manba:</strong> {movie.licenseInfo}
                  {movie.drmProtected ? ' · DRM himoyasi faollashtirilgan.' : ''}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Always-Ready Inline Video Player (freekino.net / okay.uz style) */}
      <section ref={playerSectionRef} className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-white">
            Onlayn pleyer
          </h2>
          {movie.videoType === 'mp4' ? (
            <span className="text-xs text-slate-400">
              Subtitr menyusi: O‘zbek / English / Русский / UZ+EN / UZ+RU (yoki C tugmasi)
            </span>
          ) : (
            <span className="text-xs text-slate-400">
              Subtitr uchun YouTube pleyeridagi CC tugmasini yoqing
            </span>
          )}
        </div>
        <VideoPlayer movie={movie} seekToRequest={seekToRequest} />

        {/* Download quality links row for legal MP4/WebM sources */}
        {canDirectDownload && playableSources.length > 1 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0E0F1A] px-4 py-3">
            <span className="mr-1 text-xs font-semibold text-slate-300">
              Yuklab olish (ochiq litsenziya):
            </span>
            {playableSources.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-400/50 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                {src.label}
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Bilingual Chapter Timeline */}
      {chapters.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-white">
              Film syujeti: boshidan oxirigacha (UZ / EN)
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Istalgan daqiqani bosing — video darhol o‘sha sahnadan boshlanadi.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {chapters.map((ch) => (
              <button
                key={ch.timeSec}
                type="button"
                onClick={() => handleJumpToChapter(ch.timeSec)}
                className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-[#0E0F1A] p-4 text-left transition hover:border-violet-400/55 hover:bg-[#141625] cursor-pointer"
              >
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-violet-600/20 px-2.5 py-1.5 text-xs font-semibold text-violet-300 tabular-nums transition group-hover:bg-violet-600 group-hover:text-white">
                  <Play className="h-3 w-3 fill-current" />
                  {ch.label}
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-medium text-white leading-snug">{ch.uz}</p>
                  <p className="text-xs text-sky-200/85 leading-snug">{ch.en}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Related Movies */}
      {relatedMovies.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="mb-7 font-display text-2xl font-bold tracking-tight text-white">
            O‘xshash kinolar
          </h2>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {relatedMovies.map((item) => (
              <MovieCard
                key={item.id}
                movie={item}
                onSelect={(id) => {
                  setSeekToRequest(null);
                  navigate(`/movie/${id}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
