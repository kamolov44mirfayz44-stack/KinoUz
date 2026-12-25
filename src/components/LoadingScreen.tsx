import { useEffect, useState } from 'react';
import { Film } from 'lucide-react';

interface LoadingScreenProps {
  onDone: () => void;
}

export function LoadingScreen({ onDone }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 380;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setExiting(true);
        window.setTimeout(onDone, 180);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onDone]);

  return (
    <div
      onClick={() => {
        setExiting(true);
        window.setTimeout(onDone, 120);
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07070D] transition-opacity duration-200 cursor-pointer ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="KinoUz yuklanmoqda"
    >
      {/* Subtle violet/blue atmospheric glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(139, 92, 246, 0.22), rgba(59, 130, 246, 0.08) 38%, transparent 68%)',
        }}
      />

      {/* Film aperture rings */}
      <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
        <div className="animate-reel-spin absolute inset-0 rounded-full border border-dashed border-violet-400/45" />
        <div className="absolute inset-2 rounded-full border border-blue-400/25" />
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-600/35">
          <Film className="h-7 w-7 text-white" strokeWidth={2} />
        </div>
      </div>

      {/* KinoUz Wordmark */}
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-white">
        Kino<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-blue-400">Uz</span>
      </h1>
      <p className="mt-2 text-sm text-slate-400 tracking-wide">
        Eng sara kinolar olami
      </p>

      {/* Progress Bar */}
      <div className="mt-8 w-64 max-w-[80vw]">
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-400 to-blue-500 transition-[width] duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
          <div className="animate-shimmer pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-400 tabular-nums">
          <span>Yuklanmoqda...</span>
          <span>{progress}%</span>
        </div>
      </div>
    </div>
  );
}
