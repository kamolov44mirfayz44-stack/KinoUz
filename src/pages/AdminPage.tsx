import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Database,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Flame,
  KeyRound,
  Lock,
  Plus,
  ShieldAlert,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCatalog } from '../contexts/CatalogContext';
import {
  createMovie,
  deleteMovie,
  seedOpenLicenseMovies,
  toggleMovieFlag,
  updateMovie,
} from '../lib/movieService';
import {
  formatDuration,
  formatGenreLabel,
  formatLanguageLabel,
  GENRES,
  HERO_DEFAULT_BACKDROP,
  LANGUAGES,
  MOVIE_LIMITS,
  type Genre,
  type Movie,
  type MovieFormData,
  type MovieLanguage,
  type VideoSource,
  type VideoType,
} from '../types/movie';

interface AdminPageProps {
  navigate: (path: string) => void;
}

const POSTER_PRESETS = [
  { label: 'Fantastika (Sintel)', url: '/src/assets/images/poster_sintel_1798116765246.jpg' },
  { label: 'Ilmiy-fantastika (Tears)', url: '/src/assets/images/poster_tears_of_steel_1798116767417.jpg' },
  { label: 'Animatsiya (Forest)', url: '/src/assets/images/poster_big_buck_bunny_1798116767447.jpg' },
  { label: 'Drama (Clockwork)', url: '/src/assets/images/poster_elephants_dream_1798116766142.jpg' },
  { label: 'Sarguzasht (Cosmos)', url: '/src/assets/images/poster_cosmos_1798116767961.jpg' },
];

const EMPTY_FORM: MovieFormData = {
  title: '',
  uzTitle: '',
  description: '',
  genre: 'Fantastika',
  year: new Date().getFullYear(),
  durationMinutes: 90,
  rating: 8.0,
  popularity: 500,
  language: "O'zbekcha dublyaj",
  posterUrl: POSTER_PRESETS[0].url,
  backdropUrl: HERO_DEFAULT_BACKDROP,
  videoUrl: '',
  videoType: 'mp4',
  videoSources: [],
  licenseInfo: 'Rasmiy ruxsat etilgan / Ochiq litsenziya',
  drmProtected: false,
  isFeatured: false,
  isPopular: true,
};

const ADMIN_UNLOCK_KEY = 'kinouz_admin_unlocked';
const ADMIN_PASS_HASH = '7f643910c55cf6911a642e07e7f0c757997be149d07be186c276df27b9a4074c';

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function AdminPage({ navigate }: AdminPageProps) {
  const { user, authReady, isAdmin, adminChecking, signIn } = useAuth();
  const { movies, firestoreCount, usingFallbackCatalog, refreshMovies } = useCatalog();

  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [passError, setPassError] = useState('');
  const [checkingPass, setCheckingPass] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MovieFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = passcode.trim();
    if (!cleaned) {
      setPassError('Iltimos, parolni kiriting.');
      return;
    }
    setCheckingPass(true);
    setPassError('');
    try {
      const hash = await sha256Hex(cleaned);
      if (hash === ADMIN_PASS_HASH) {
        try {
          sessionStorage.setItem(ADMIN_UNLOCK_KEY, '1');
        } catch {
          // ignore storage errors
        }
        setUnlocked(true);
        setPasscode('');
      } else {
        setPassError('Parol noto‘g‘ri. Qaytadan urinib ko‘ring.');
      }
    } catch {
      setPassError('Parolni tekshirib bo‘lmadi.');
    } finally {
      setCheckingPass(false);
    }
  };

  const handleLock = () => {
    try {
      sessionStorage.removeItem(ADMIN_UNLOCK_KEY);
    } catch {
      // ignore storage errors
    }
    setUnlocked(false);
    setPasscode('');
    setPassError('');
  };

  const firestoreMovies = useMemo(
    () => movies.filter((m) => m.source === 'firestore'),
    [movies],
  );

  const featuredCount = useMemo(
    () => firestoreMovies.filter((m) => m.isFeatured).length,
    [firestoreMovies],
  );
  const popularCount = useMemo(
    () => firestoreMovies.filter((m) => m.isPopular).length,
    [firestoreMovies],
  );

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 4500);
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEditForm = (movie: Movie) => {
    setEditingId(movie.id);
    setForm({
      title: movie.title,
      uzTitle: movie.uzTitle,
      description: movie.description,
      genre: movie.genre,
      year: movie.year,
      durationMinutes: movie.durationMinutes,
      rating: movie.rating,
      popularity: movie.popularity,
      language: movie.language,
      posterUrl: movie.posterUrl,
      backdropUrl: movie.backdropUrl,
      videoUrl: movie.videoUrl,
      videoType: movie.videoType,
      videoSources: movie.videoSources ? [...movie.videoSources] : [],
      licenseInfo: movie.licenseInfo,
      drmProtected: movie.drmProtected,
      isFeatured: movie.isFeatured,
      isPopular: movie.isPopular,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setNotice(null);
    try {
      if (editingId) {
        await updateMovie(editingId, form);
        showNotice('ok', 'Kino ma’lumotlari muvaffaqiyatli yangilandi.');
      } else {
        await createMovie(form, user.uid);
        showNotice('ok', 'Yangi kino muvaffaqiyatli qo‘shildi.');
      }
      setFormOpen(false);
      await refreshMovies();
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Saqlashda xatolik yuz berdi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (movieId: string) => {
    try {
      await deleteMovie(movieId);
      setDeleteConfirmId(null);
      showNotice('ok', 'Kino bazadan o‘chirildi.');
      await refreshMovies();
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'O‘chirishda xatolik yuz berdi.');
    }
  };

  const handleToggle = async (movie: Movie, field: 'isFeatured' | 'isPopular') => {
    try {
      await toggleMovieFlag(movie.id, field, !movie[field]);
      await refreshMovies();
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Yangilashda xatolik yuz berdi.');
    }
  };

  const handleSeed = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const added = await seedOpenLicenseMovies(user.uid);
      await refreshMovies();
      showNotice(
        'ok',
        added > 0
          ? `${added} ta ochiq litsenziyali film ma’lumotlar bazasiga qo‘shildi.`
          : 'Barcha ochiq litsenziyali filmlar allaqachon bazada mavjud.',
      );
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Yuklashda xatolik yuz berdi.');
    } finally {
      setSeeding(false);
    }
  };

  const addVideoSource = () => {
    if (form.videoSources.length >= MOVIE_LIMITS.videoSourcesMax) return;
    setForm((prev) => ({
      ...prev,
      videoSources: [...prev.videoSources, { label: '720p HD', url: '' }],
    }));
  };

  const updateVideoSource = (idx: number, patch: Partial<VideoSource>) => {
    setForm((prev) => ({
      ...prev,
      videoSources: prev.videoSources.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const removeVideoSource = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      videoSources: prev.videoSources.filter((_, i) => i !== idx),
    }));
  };

  // Password gate before showing admin panel / Google sign-in
  if (!unlocked) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center justify-center px-4 pt-20">
        <form
          onSubmit={(e) => void handleUnlock(e)}
          className="w-full rounded-2xl border border-white/12 bg-[#0E0F1A] p-8 text-center"
        >
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-300">
            <KeyRound className="h-7 w-7" />
          </span>
          <h1 className="font-display text-2xl font-bold text-white">Admin panel</h1>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Boshqaruv panelini ochish uchun maxfiy parolni kiriting.
          </p>

          <div className="relative mt-6 text-left">
            <input
              type={showPasscode ? 'text' : 'password'}
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (passError) setPassError('');
              }}
              autoComplete="off"
              autoFocus
              placeholder="Parolni kiriting..."
              aria-label="Admin paroli"
              className="h-12 w-full rounded-xl border border-white/15 bg-[#07070D] pl-4 pr-12 text-sm text-white placeholder:text-slate-500 transition focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
            />
            <button
              type="button"
              onClick={() => setShowPasscode((prev) => !prev)}
              aria-label={showPasscode ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:text-white cursor-pointer"
            >
              {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {passError && (
            <p className="mt-3 text-left text-xs font-medium text-rose-400">{passError}</p>
          )}

          <button
            type="submit"
            disabled={checkingPass}
            className="mt-5 w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-blue-500 disabled:opacity-60 cursor-pointer"
          >
            {checkingPass ? 'Tekshirilmoqda...' : 'Kirish'}
          </button>
        </form>
      </div>
    );
  }

  // Auth / loading gate
  if (!authReady || adminChecking) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg items-center justify-center px-4 pt-20">
        <p className="text-sm text-slate-400">Tekshirilmoqda...</p>
      </div>
    );
  }

  // Unauthenticated gate
  if (!user) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg items-center justify-center px-4 pt-20">
        <div className="w-full rounded-2xl border border-white/12 bg-[#0E0F1A] p-8 text-center">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-300">
            <Lock className="h-7 w-7" />
          </span>
          <h1 className="font-display text-2xl font-bold text-white">Admin panel</h1>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            KinoUz boshqaruv paneliga kirish uchun tasdiqlangan Google akkauntingiz orqali
            tizimga kiring.
          </p>
          <button
            type="button"
            onClick={() => void signIn()}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-blue-500 cursor-pointer"
          >
            Google bilan kirish
          </button>
        </div>
      </div>
    );
  }

  // Signed in but not admin
  if (!isAdmin) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg items-center justify-center px-4 pt-20">
        <div className="w-full rounded-2xl border border-rose-500/25 bg-[#0E0F1A] p-8 text-center">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
            <ShieldAlert className="h-7 w-7" />
          </span>
          <h1 className="font-display text-2xl font-bold text-white">Ruxsat berilmagan</h1>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            <strong className="text-slate-200">{user.email}</strong> akkauntida admin huquqi
            mavjud emas. Ushbu bo‘lim faqat tasdiqlangan administratorlar uchun ochiq.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 rounded-xl border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/12 cursor-pointer"
          >
            Bosh sahifaga qaytish
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Admin boshqaruv paneli
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Kinolarni qo‘shing, tahrirlang, qonuniy video manbalarini ulang va bosh sahifani
            boshqaring.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleLock}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/10 cursor-pointer whitespace-nowrap"
          >
            <Lock className="h-4 w-4" />
            Qulflash
          </button>
          {usingFallbackCatalog && (
            <button
              type="button"
              disabled={seeding}
              onClick={() => void handleSeed()}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/12 px-5 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/22 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Database className="h-4 w-4" />
              {seeding ? 'Yuklanmoqda...' : 'Ochiq filmlarni bazaga yuklash'}
            </button>
          )}
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-blue-500 cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Yangi kino qo‘shish
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {notice && (
        <div
          className={`mt-6 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
            notice.type === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-200'
              : 'border-rose-500/30 bg-rose-500/12 text-rose-200'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice.text}</span>
        </div>
      )}

      {/* Metrics Strip */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#0E0F1A] p-5">
          <p className="text-xs font-medium text-slate-400">Bazada saqlangan kinolar</p>
          <p className="mt-2 font-display text-3xl font-bold text-white tabular-nums">
            {firestoreCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0E0F1A] p-5">
          <p className="text-xs font-medium text-slate-400">Bosh sahifada (tavsiya)</p>
          <p className="mt-2 font-display text-3xl font-bold text-violet-300 tabular-nums">
            {featuredCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0E0F1A] p-5">
          <p className="text-xs font-medium text-slate-400">Mashhur deb belgilangan</p>
          <p className="mt-2 font-display text-3xl font-bold text-blue-300 tabular-nums">
            {popularCount}
          </p>
        </div>
      </div>

      {/* Movie Form Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm sm:p-8">
          <div className="relative my-6 w-full max-w-3xl rounded-2xl border border-white/12 bg-[#0E0F1A] p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-xl font-bold text-white">
                {editingId ? 'Kinoni tahrirlash' : 'Yangi kino qo‘shish'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Oynani yopish"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    O‘zbekcha nomi *
                  </span>
                  <input
                    required
                    maxLength={MOVIE_LIMITS.uzTitleMax}
                    value={form.uzTitle}
                    onChange={(e) => setForm({ ...form, uzTitle: e.target.value })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    placeholder="Masalan: Sintel: Ajdarho izidan"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Asl nomi *
                  </span>
                  <input
                    required
                    maxLength={MOVIE_LIMITS.titleMax}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    placeholder="Masalan: Sintel"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-300">
                  Kino tavsifi (qisqacha mazmuni) *
                </span>
                <textarea
                  required
                  rows={3}
                  maxLength={MOVIE_LIMITS.descriptionMax}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#07070D] p-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                  placeholder="Kino haqida qisqacha ma’lumot..."
                />
              </label>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">Janr *</span>
                  <select
                    value={form.genre}
                    onChange={(e) => setForm({ ...form, genre: e.target.value as Genre })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3 text-sm text-white focus:border-violet-500 focus:outline-none"
                  >
                    {GENRES.map((g) => (
                      <option key={g} value={g}>
                        {formatGenreLabel(g)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">Yil *</span>
                  <input
                    type="number"
                    required
                    min={MOVIE_LIMITS.yearMin}
                    max={MOVIE_LIMITS.yearMax}
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3.5 text-sm text-white tabular-nums focus:border-violet-500 focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Davomiyligi (daq) *
                  </span>
                  <input
                    type="number"
                    required
                    min={MOVIE_LIMITS.durationMin}
                    max={MOVIE_LIMITS.durationMax}
                    value={form.durationMinutes}
                    onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3.5 text-sm text-white tabular-nums focus:border-violet-500 focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Reyting (0–10) *
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    required
                    min={MOVIE_LIMITS.ratingMin}
                    max={MOVIE_LIMITS.ratingMax}
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3.5 text-sm text-white tabular-nums focus:border-violet-500 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    O‘zbekcha til holati *
                  </span>
                  <select
                    value={form.language}
                    onChange={(e) => setForm({ ...form, language: e.target.value as MovieLanguage })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3 text-sm text-white focus:border-violet-500 focus:outline-none"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l} value={l}>
                        {formatLanguageLabel(l)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Mashhurlik bali
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={MOVIE_LIMITS.popularityMax}
                    value={form.popularity}
                    onChange={(e) => setForm({ ...form, popularity: Number(e.target.value) })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3.5 text-sm text-white tabular-nums focus:border-violet-500 focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Video turi *
                  </span>
                  <select
                    value={form.videoType}
                    onChange={(e) => setForm({ ...form, videoType: e.target.value as VideoType })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3 text-sm text-white focus:border-violet-500 focus:outline-none"
                  >
                    <option value="mp4">To‘g‘ridan-to‘g‘ri MP4 / HTML5</option>
                    <option value="embed">Ruxsat etilgan HTTPS Embed</option>
                  </select>
                </label>
              </div>

              {/* Poster & Backdrop URLs + quick preset buttons */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Poster rasm havolasi *
                  </span>
                  <input
                    required
                    value={form.posterUrl}
                    onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    placeholder="https://... yoki /src/assets/..."
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Fon rasm havolasi (ixtiyoriy)
                  </span>
                  <input
                    value={form.backdropUrl}
                    onChange={(e) => setForm({ ...form, backdropUrl: e.target.value })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    placeholder="https://... yoki /src/assets/..."
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400">Tayyor posterlar:</span>
                {POSTER_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setForm({ ...form, posterUrl: preset.url })}
                    className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:bg-white/12 hover:text-white cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Primary Video URL & License */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Qonuniy video manba (HTTPS) *
                  </span>
                  <input
                    required
                    value={form.videoUrl}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    placeholder="https://.../film.mp4"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Litsenziya / huquqiy ma’lumot *
                  </span>
                  <input
                    required
                    maxLength={MOVIE_LIMITS.licenseInfoMax}
                    value={form.licenseInfo}
                    onChange={(e) => setForm({ ...form, licenseInfo: e.target.value })}
                    className="h-11 w-full rounded-xl border border-white/12 bg-[#07070D] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    placeholder="Creative Commons BY 3.0 / Rasmiy litsenziya"
                  />
                </label>
              </div>

              {/* Optional multi-quality sources */}
              <div className="rounded-xl border border-white/10 bg-[#07070D]/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">
                    Qo‘shimcha video sifat variantlari (maks. 4 ta)
                  </span>
                  {form.videoSources.length < MOVIE_LIMITS.videoSourcesMax && (
                    <button
                      type="button"
                      onClick={addVideoSource}
                      className="text-xs font-semibold text-violet-300 hover:text-violet-200 cursor-pointer"
                    >
                      + Sifat qo‘shish
                    </button>
                  )}
                </div>

                {form.videoSources.length > 0 && (
                  <div className="mt-3 space-y-2.5">
                    {form.videoSources.map((src, idx) => (
                      <div key={idx} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                        <input
                          value={src.label}
                          maxLength={MOVIE_LIMITS.videoSourceLabelMax}
                          onChange={(e) => updateVideoSource(idx, { label: e.target.value })}
                          placeholder="1080p HD"
                          className="h-10 w-28 shrink-0 rounded-lg border border-white/12 bg-[#0E0F1A] px-3 text-xs text-white focus:border-violet-500 focus:outline-none"
                        />
                        <input
                          value={src.url}
                          onChange={(e) => updateVideoSource(idx, { url: e.target.value })}
                          placeholder="https://.../video-720p.mp4"
                          className="h-10 min-w-0 flex-1 rounded-lg border border-white/12 bg-[#0E0F1A] px-3 text-xs text-white focus:border-violet-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeVideoSource(idx)}
                          aria-label="Sifatni olib tashlash"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Flags */}
              <div className="flex flex-wrap items-center gap-6 pt-1 text-sm text-slate-200">
                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="h-4 w-4 accent-violet-500"
                  />
                  Bosh sahifada namoyish qilish
                </label>

                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPopular}
                    onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
                    className="h-4 w-4 accent-blue-500"
                  />
                  Mashhur kino
                </label>

                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.drmProtected}
                    onChange={(e) => setForm({ ...form, drmProtected: e.target.checked })}
                    className="h-4 w-4 accent-violet-500"
                  />
                  DRM himoyalangan oqim
                </label>
              </div>

              {/* Submit */}
              <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saqlanmoqda...' : editingId ? 'O‘zgarishlarni saqlash' : 'Kinoni qo‘shish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Movies Management Table */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-[#0E0F1A]">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 className="font-display text-lg font-bold text-white">Kinolar ro‘yxati</h2>
          {usingFallbackCatalog && (
            <span className="text-xs text-slate-400">
              Baza bo‘sh — yuqoridagi tugma bilan ochiq filmlarni saqlashingiz mumkin
            </span>
          )}
        </div>

        {firestoreMovies.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Film className="mx-auto mb-3 h-10 w-10 text-slate-500" />
            <p className="font-display text-base font-semibold text-white">
              Ma’lumotlar bazasida hali kino yo‘q
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Yangi kino qo‘shing yoki ochiq litsenziyali filmlarni bir bosishda bazaga yuklang.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.02] text-xs font-semibold text-slate-400">
                <tr>
                  <th className="px-6 py-3.5">Kino</th>
                  <th className="px-4 py-3.5">Janr / Yil</th>
                  <th className="px-4 py-3.5">Til</th>
                  <th className="px-4 py-3.5 text-center">Bosh sahifa</th>
                  <th className="px-4 py-3.5 text-center">Mashhur</th>
                  <th className="px-6 py-3.5 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {firestoreMovies.map((movie) => (
                  <tr key={movie.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={movie.posterUrl}
                          alt={movie.uzTitle}
                          referrerPolicy="no-referrer"
                          className="h-14 w-10 rounded-lg object-cover bg-[#141625]"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-white">{movie.uzTitle}</p>
                          <p className="truncate text-xs text-slate-400 tabular-nums">
                            {movie.title} · {formatDuration(movie.durationMinutes)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-300 whitespace-nowrap tabular-nums">
                      {formatGenreLabel(movie.genre)} · {movie.year}
                    </td>
                    <td className="px-4 py-4 text-slate-300 whitespace-nowrap">
                      {formatLanguageLabel(movie.language)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => void handleToggle(movie, 'isFeatured')}
                        aria-label="Bosh sahifada ko‘rsatish"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer ${
                          movie.isFeatured
                            ? 'bg-violet-600/25 text-violet-300'
                            : 'bg-white/5 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${movie.isFeatured ? 'fill-violet-400' : ''}`} />
                      </button>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => void handleToggle(movie, 'isPopular')}
                        aria-label="Mashhur deb belgilash"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer ${
                          movie.isPopular
                            ? 'bg-blue-600/25 text-blue-300'
                            : 'bg-white/5 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <Flame className={`h-4 w-4 ${movie.isPopular ? 'fill-blue-400' : ''}`} />
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/movie/${movie.id}`)}
                          aria-label="Ko‘rish"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditForm(movie)}
                          aria-label="Tahrirlash"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-violet-300 transition hover:bg-violet-500/15 cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>

                        {deleteConfirmId === movie.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDelete(movie.id)}
                              className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
                            >
                              Tasdiqlash
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(null)}
                              className="rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                            >
                              Yo‘q
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(movie.id)}
                            aria-label="O‘chirish"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-rose-400 transition hover:bg-rose-500/15 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
