import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  isSafeMediaUrl,
  isSafeVideoUrl,
  MOVIE_LIMITS,
  OPEN_LICENSE_MOVIES,
  type Movie,
  type MovieFormData,
} from '../types/movie';
import { db, handleFirestoreError, OperationType } from './firebase';

const MOVIES_COLLECTION = 'movies';
const ADMINS_COLLECTION = 'admins';
const LOCAL_FAVORITES_KEY = 'kinouz_favorites_v1';

export function slugifyMovieId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'movie'}-${suffix}`;
}

export function sanitizeMoviePayload(form: MovieFormData) {
  const title = form.title.trim().slice(0, MOVIE_LIMITS.titleMax);
  const uzTitle = form.uzTitle.trim().slice(0, MOVIE_LIMITS.uzTitleMax);
  const description = form.description.trim().slice(0, MOVIE_LIMITS.descriptionMax);
  const licenseInfo = form.licenseInfo.trim().slice(0, MOVIE_LIMITS.licenseInfoMax);
  const posterUrl = form.posterUrl.trim();
  const backdropUrl = (form.backdropUrl || form.posterUrl).trim();
  const videoUrl = form.videoUrl.trim();

  if (!title || !uzTitle || !description || !licenseInfo) {
    throw new Error("Barcha majburiy matn maydonlarini to'ldiring.");
  }
  if (!isSafeMediaUrl(posterUrl) || !isSafeMediaUrl(backdropUrl)) {
    throw new Error("Rasm havolasi faqat https:// yoki /src/assets/ bilan boshlanishi kerak.");
  }
  if (!isSafeVideoUrl(videoUrl)) {
    throw new Error("Video havolasi faqat xavfsiz https:// manzili bo'lishi kerak.");
  }

  const cleanSources = form.videoSources
    .map((s) => ({
      label: s.label.trim().slice(0, MOVIE_LIMITS.videoSourceLabelMax),
      url: s.url.trim(),
    }))
    .filter((s) => s.label.length > 0 && isSafeVideoUrl(s.url))
    .slice(0, MOVIE_LIMITS.videoSourcesMax);

  const year = Math.min(MOVIE_LIMITS.yearMax, Math.max(MOVIE_LIMITS.yearMin, Math.round(Number(form.year) || 2024)));
  const durationMinutes = Math.min(
    MOVIE_LIMITS.durationMax,
    Math.max(MOVIE_LIMITS.durationMin, Math.round(Number(form.durationMinutes) || 90)),
  );
  const rating = Math.min(
    MOVIE_LIMITS.ratingMax,
    Math.max(MOVIE_LIMITS.ratingMin, Math.round((Number(form.rating) || 0) * 10) / 10),
  );
  const popularity = Math.min(
    MOVIE_LIMITS.popularityMax,
    Math.max(MOVIE_LIMITS.popularityMin, Math.round(Number(form.popularity) || 100)),
  );

  return {
    title,
    uzTitle,
    description,
    genre: form.genre,
    year,
    durationMinutes,
    rating,
    popularity,
    language: form.language,
    posterUrl,
    backdropUrl,
    videoUrl,
    videoType: form.videoType,
    videoSources: cleanSources,
    licenseInfo,
    drmProtected: Boolean(form.drmProtected),
    isFeatured: Boolean(form.isFeatured),
    isPopular: Boolean(form.isPopular),
  };
}

export async function fetchMovies(): Promise<Movie[]> {
  try {
    const q = query(collection(db, MOVIES_COLLECTION), limit(200));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => ({
      ...(docSnap.data() as Omit<Movie, 'id'>),
      id: docSnap.id,
      source: 'firestore' as const,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, MOVIES_COLLECTION);
  }
}

export async function createMovie(form: MovieFormData, ownerId: string): Promise<string> {
  const movieId = slugifyMovieId(form.title);
  const payload = sanitizeMoviePayload(form);
  const docPath = `${MOVIES_COLLECTION}/${movieId}`;

  try {
    await setDoc(doc(db, MOVIES_COLLECTION, movieId), {
      ...payload,
      ownerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return movieId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateMovie(movieId: string, form: MovieFormData): Promise<void> {
  const payload = sanitizeMoviePayload(form);
  const docPath = `${MOVIES_COLLECTION}/${movieId}`;

  try {
    await updateDoc(doc(db, MOVIES_COLLECTION, movieId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function toggleMovieFlag(
  movieId: string,
  field: 'isFeatured' | 'isPopular',
  value: boolean,
): Promise<void> {
  const docPath = `${MOVIES_COLLECTION}/${movieId}`;
  try {
    await updateDoc(doc(db, MOVIES_COLLECTION, movieId), {
      [field]: value,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteMovie(movieId: string): Promise<void> {
  const docPath = `${MOVIES_COLLECTION}/${movieId}`;
  try {
    await deleteDoc(doc(db, MOVIES_COLLECTION, movieId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function seedOpenLicenseMovies(ownerId: string): Promise<number> {
  try {
    const batch = writeBatch(db);
    let count = 0;
    for (const movie of OPEN_LICENSE_MOVIES) {
      const ref = doc(db, MOVIES_COLLECTION, movie.id);
      const existing = await getDoc(ref);
      if (existing.exists()) continue;
      batch.set(ref, {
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
        videoSources: movie.videoSources,
        licenseInfo: movie.licenseInfo,
        drmProtected: movie.drmProtected,
        isFeatured: movie.isFeatured,
        isPopular: movie.isPopular,
        ownerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count += 1;
    }
    if (count > 0) {
      await batch.commit();
    }
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, MOVIES_COLLECTION);
  }
}

export async function checkIsAdminUser(
  uid: string,
  email: string | null,
  emailVerified: boolean,
): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, ADMINS_COLLECTION, uid));
    return snap.exists();
  } catch (error) {
    console.warn('Admin check failed:', error);
    return false;
  }
}

// --- Favorites (Firestore for signed-in users, localStorage fallback for guests) ---
export function loadLocalFavorites(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveLocalFavorites(ids: string[]): void {
  try {
    localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchUserFavorites(uid: string): Promise<string[]> {
  const favPath = `users/${uid}/favorites`;
  try {
    const q = query(collection(db, favPath), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, favPath);
  }
}

export async function addUserFavorite(uid: string, movieId: string): Promise<void> {
  const favPath = `users/${uid}/favorites/${movieId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'favorites', movieId), {
      userId: uid,
      movieId,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, favPath);
  }
}

export async function removeUserFavorite(uid: string, movieId: string): Promise<void> {
  const favPath = `users/${uid}/favorites/${movieId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'favorites', movieId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, favPath);
  }
}
