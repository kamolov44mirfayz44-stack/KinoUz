interface FooterProps {
  navigate: (path: string) => void;
}

export function Footer({ navigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#05050A]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-display text-2xl font-extrabold tracking-tight text-white cursor-pointer"
          >
            Kino<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-blue-400">Uz</span>
          </button>
          <p className="mt-2 max-w-md text-sm text-slate-400 leading-relaxed">
            O‘zbek tilidagi qonuniy va ochiq litsenziyali kinolarni qulay qidirish, saqlash va
            yuqori sifatda tomosha qilish platformasi.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="transition hover:text-white cursor-pointer"
          >
            Bosh sahifa
          </button>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="transition hover:text-white cursor-pointer"
          >
            Qidirish
          </button>
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="transition hover:text-white cursor-pointer"
          >
            Kategoriyalar
          </button>
          <button
            type="button"
            onClick={() => navigate('/favorites')}
            className="transition hover:text-white cursor-pointer"
          >
            Sevimlilar
          </button>
        </nav>
      </div>

      <div className="border-t border-white/5 px-4 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} KinoUz. Faqat qonuniy va ochiq litsenziyaga ega video
        manbalar qo‘llab-quvvatlanadi.
      </div>
    </footer>
  );
}
