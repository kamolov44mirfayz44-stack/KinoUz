import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { AdminPage } from './pages/AdminPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { MovieDetailPage } from './pages/MovieDetailPage';
import { SearchPage } from './pages/SearchPage';

function getCurrentRoute() {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
  };
}

export default function App() {
  const [route, setRoute] = useState(getCurrentRoute);
  const [showLoader, setShowLoader] = useState(() => {
    try {
      if (sessionStorage.getItem('kinouz_intro_seen') === '1') return false;
      sessionStorage.setItem('kinouz_intro_seen', '1');
      return true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const onPopState = () => setRoute(getCurrentRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (to === window.location.pathname + window.location.search) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState({}, '', to);
    setRoute(getCurrentRoute());
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const renderPage = () => {
    const { pathname, search } = route;
    const normalizedPath = pathname.replace(/\/+$/, '') || '/';

    if (normalizedPath === '/search') {
      const params = new URLSearchParams(search);
      return <SearchPage key={search} navigate={navigate} initialGenre={params.get('genre') || ''} />;
    }

    if (normalizedPath === '/categories') {
      return <CategoriesPage navigate={navigate} />;
    }

    if (normalizedPath === '/favorites') {
      return <FavoritesPage navigate={navigate} />;
    }

    if (normalizedPath === '/adminpanel') {
      return <AdminPage navigate={navigate} />;
    }

    if (normalizedPath.startsWith('/movie/')) {
      const movieId = decodeURIComponent(normalizedPath.replace('/movie/', '').split('/')[0] || '');
      return <MovieDetailPage key={movieId} movieId={movieId} navigate={navigate} />;
    }

    return <HomePage navigate={navigate} />;
  };

  return (
    <div className="min-h-screen bg-[#07070D] text-[#F1F5F9]">
      {showLoader && <LoadingScreen onDone={() => setShowLoader(false)} />}

      <Navbar currentPath={route.pathname} navigate={navigate} />

      <main className="min-h-[80vh]">{renderPage()}</main>

      <Footer navigate={navigate} />
    </div>
  );
}
