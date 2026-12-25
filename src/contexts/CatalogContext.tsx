import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { EXTENDED_OPEN_CATALOG } from '../data/extendedCatalog';
import {
  addUserFavorite,
  fetchMovies,
  fetchUserFavorites,
  loadLocalFavorites,
  removeUserFavorite,
  saveLocalFavorites,
} from '../lib/movieService';
import { OPEN_LICENSE_MOVIES, type Movie } from '../types/movie';
import { useAuth } from './AuthContext';

const ALL_OPEN_CATALOG: Movie[] = [...OPEN_LICENSE_MOVIES, ...EXTENDED_OPEN_CATALOG];

interface CatalogContextValue {
  movies: Movie[];
  firestoreCount: number;
  loading: boolean;
  error: string | null;
  favorites: string[];
  usingFallbackCatalog: boolean;
  refreshMovies: () => Promise<void>;
  toggleFavorite: (movieId: string) => Promise<void>;
  isFavorite: (movieId: string) => boolean;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { user, authReady } = useAuth();
  const [firestoreMovies, setFirestoreMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => loadLocalFavorites());

  const refreshMovies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchMovies();
      setFirestoreMovies(list);
    } catch (err) {
      console.warn('Firestore movie fetch fallback active:', err);
      setError("Ma'lumotlar bazasidan kinolarni yuklashda muammo yuz berdi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMovies();
  }, [refreshMovies]);

  // Sync favorites from Firestore once signed in
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setFavorites(loadLocalFavorites());
      return;
    }

    let cancelled = false;
    fetchUserFavorites(user.uid)
      .then((cloudIds) => {
        if (!cancelled) {
          setFavorites(cloudIds);
          saveLocalFavorites(cloudIds);
        }
      })
      .catch((err) => {
        console.warn('Favorites sync fallback:', err);
        if (!cancelled) {
          setFavorites(loadLocalFavorites());
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Firestore entries remain authoritative when present.
  // Any open-license film not yet saved in Firestore is merged in (deduped by id, videoUrl, and normalized title)
  // so every one of the 10 genres always contains 10+ distinct legal films.
  const usingFallbackCatalog = firestoreMovies.length === 0;
  const movies = useMemo(() => {
    if (usingFallbackCatalog) {
      return [...ALL_OPEN_CATALOG].sort((a, b) => b.popularity - a.popularity);
    }
    const existingIds = new Set(firestoreMovies.map((m) => m.id));
    const existingTitles = new Set(firestoreMovies.map((m) => m.title.trim().toLowerCase()));
    const existingUrls = new Set(firestoreMovies.map((m) => m.videoUrl));
    const missingOpen = ALL_OPEN_CATALOG.filter(
      (m) =>
        !existingIds.has(m.id) &&
        !existingTitles.has(m.title.trim().toLowerCase()) &&
        !existingUrls.has(m.videoUrl),
    );
    return [...firestoreMovies, ...missingOpen].sort((a, b) => b.popularity - a.popularity);
  }, [firestoreMovies, usingFallbackCatalog]);

  const toggleFavorite = useCallback(
    async (movieId: string) => {
      const exists = favorites.includes(movieId);
      const next = exists ? favorites.filter((id) => id !== movieId) : [...favorites, movieId];
      setFavorites(next);
      saveLocalFavorites(next);

      // Sync to Firestore only when user is authenticated and movie exists in Firestore
      const existsInFirestore = firestoreMovies.some((m) => m.id === movieId);
      if (user && user.emailVerified && existsInFirestore) {
        try {
          if (exists) {
            await removeUserFavorite(user.uid, movieId);
          } else {
            await addUserFavorite(user.uid, movieId);
          }
        } catch (err) {
          console.warn('Failed to persist favorite to cloud:', err);
        }
      }
    },
    [favorites, firestoreMovies, user],
  );

  const isFavorite = useCallback((movieId: string) => favorites.includes(movieId), [favorites]);

  return (
    <CatalogContext.Provider
      value={{
        movies,
        firestoreCount: firestoreMovies.length,
        loading,
        error,
        favorites,
        usingFallbackCatalog,
        refreshMovies,
        toggleFavorite,
        isFavorite,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
