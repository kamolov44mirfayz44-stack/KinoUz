import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  ShieldCheck,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getSubtitleTracks, resolvePlayableSources, type Movie } from '../types/movie';

export type SubtitleMode = 'uz' | 'en' | 'ru' | 'uz+en' | 'uz+ru' | 'off';

interface VideoPlayerProps {
  movie: Movie;
  onClose?: () => void;
  seekToRequest?: { seconds: number; nonce: number } | null;
}

interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

function parseTimestamp(raw: string): number {
  const parts = raw.trim().split(':');
  if (parts.length === 3) {
    return Number(parts[0]) * 3600 + Number(parts[1]) * 60 + Number(parts[2].replace(',', '.'));
  }
  if (parts.length === 2) {
    return Number(parts[0]) * 60 + Number(parts[1].replace(',', '.'));
  }
  return 0;
}

function parseWebVTT(vttText: string): SubtitleCue[] {
  const cues: SubtitleCue[] = [];
  const blocks = vttText.replace(/\r/g, '').split(/\n\n+/);
  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0 || lines[0] === 'WEBVTT') continue;
    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx === -1) continue;
    const [startStr, endStr] = lines[timeLineIdx].split('-->');
    const start = parseTimestamp(startStr);
    const end = parseTimestamp((endStr || '').split(' ')[0]);
    const text = lines.slice(timeLineIdx + 1).join('\n').trim();
    if (text && Number.isFinite(start) && Number.isFinite(end) && end > start) {
      cues.push({ start, end, text });
    }
  }
  return cues;
}

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2];

export function VideoPlayer({ movie, onClose, seekToRequest }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const sources = useMemo(() => resolvePlayableSources(movie), [movie]);
  const tracks = useMemo(() => getSubtitleTracks(movie), [movie]);

  const [selectedSourceIdx, setSelectedSourceIdx] = useState(0);
  const [failedIndices, setFailedIndices] = useState<number[]>([]);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [subMenuOpen, setSubMenuOpen] = useState(false);
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>(() =>
    tracks.uz && tracks.en ? 'uz+en' : tracks.uz ? 'uz' : tracks.en ? 'en' : tracks.ru ? 'ru' : 'off',
  );
  const [uzCues, setUzCues] = useState<SubtitleCue[]>([]);
  const [enCues, setEnCues] = useState<SubtitleCue[]>([]);
  const [ruCues, setRuCues] = useState<SubtitleCue[]>([]);

  const activeSource = sources[selectedSourceIdx] || sources[0];

  // Reset source state when movie changes
  useEffect(() => {
    setSelectedSourceIdx(0);
    setFailedIndices([]);
    setCurrentTime(0);
    setDuration(0);
    setBufferedEnd(0);
    setErrorMsg(null);
    setBuffering(false);
    setPlaying(false);
    setSubMenuOpen(false);
    setSubtitleMode(
      tracks.uz && tracks.en ? 'uz+en' : tracks.uz ? 'uz' : tracks.en ? 'en' : tracks.ru ? 'ru' : 'off',
    );
  }, [movie.id, tracks.en, tracks.ru, tracks.uz]);

  // Fetch same-origin UZ & EN WebVTT subtitle cues
  useEffect(() => {
    let cancelled = false;
    if (tracks.uz) {
      fetch(tracks.uz)
        .then((res) => (res.ok ? res.text() : ''))
        .then((text) => {
          if (!cancelled) setUzCues(text ? parseWebVTT(text) : []);
        })
        .catch(() => {
          if (!cancelled) setUzCues([]);
        });
    } else {
      setUzCues([]);
    }

    if (tracks.en) {
      fetch(tracks.en)
        .then((res) => (res.ok ? res.text() : ''))
        .then((text) => {
          if (!cancelled) setEnCues(text ? parseWebVTT(text) : []);
        })
        .catch(() => {
          if (!cancelled) setEnCues([]);
        });
    } else {
      setEnCues([]);
    }

    if (tracks.ru) {
      fetch(tracks.ru)
        .then((res) => (res.ok ? res.text() : ''))
        .then((text) => {
          if (!cancelled) setRuCues(text ? parseWebVTT(text) : []);
        })
        .catch(() => {
          if (!cancelled) setRuCues([]);
        });
    } else {
      setRuCues([]);
    }

    return () => {
      cancelled = true;
    };
  }, [tracks.uz, tracks.en, tracks.ru]);

  // Jump to requested chapter timestamp
  useEffect(() => {
    if (!seekToRequest) return;
    const video = videoRef.current;
    if (!video) return;
    const applySeek = () => {
      video.currentTime = seekToRequest.seconds;
      setCurrentTime(seekToRequest.seconds);
      void video.play().catch(() => {});
    };
    if (video.readyState >= 1) {
      applySeek();
    } else {
      const onLoaded = () => {
        applySeek();
        video.removeEventListener('loadedmetadata', onLoaded);
      };
      video.addEventListener('loadedmetadata', onLoaded);
      video.load();
    }
  }, [seekToRequest]);

  const activeUzText = useMemo(() => {
    if (
      subtitleMode !== 'uz' &&
      subtitleMode !== 'uz+en' &&
      subtitleMode !== 'uz+ru'
    ) {
      return '';
    }
    return uzCues.find((c) => currentTime >= c.start && currentTime <= c.end)?.text || '';
  }, [uzCues, currentTime, subtitleMode]);

  const activeEnText = useMemo(() => {
    if (subtitleMode !== 'en' && subtitleMode !== 'uz+en') return '';
    return enCues.find((c) => currentTime >= c.start && currentTime <= c.end)?.text || '';
  }, [enCues, currentTime, subtitleMode]);

  const activeRuText = useMemo(() => {
    if (subtitleMode !== 'ru' && subtitleMode !== 'uz+ru') return '';
    return ruCues.find((c) => currentTime >= c.start && currentTime <= c.end)?.text || '';
  }, [ruCues, currentTime, subtitleMode]);

  const availableModes = useMemo<SubtitleMode[]>(() => {
    const list: SubtitleMode[] = [];
    if (uzCues.length > 0 && enCues.length > 0) list.push('uz+en');
    if (uzCues.length > 0 && ruCues.length > 0) list.push('uz+ru');
    if (uzCues.length > 0) list.push('uz');
    if (enCues.length > 0) list.push('en');
    if (ruCues.length > 0) list.push('ru');
    list.push('off');
    return list;
  }, [uzCues.length, enCues.length, ruCues.length]);

  const cycleSubtitleMode = useCallback(() => {
    if (availableModes.length <= 1) return;
    const idx = availableModes.indexOf(subtitleMode);
    setSubtitleMode(availableModes[(idx + 1) % availableModes.length]);
  }, [availableModes, subtitleMode]);

  const getModeLabel = (mode: SubtitleMode): string => {
    switch (mode) {
      case 'uz+en':
        return 'UZ + EN';
      case 'uz+ru':
        return 'UZ + RU';
      case 'uz':
        return 'O‘zbekcha';
      case 'en':
        return 'English';
      case 'ru':
        return 'Русский';
      case 'off':
        return 'O‘chirish';
    }
  };

  const subtitleLabel =
    subtitleMode === 'uz+en'
      ? 'UZ+EN'
      : subtitleMode === 'uz+ru'
        ? 'UZ+RU'
        : subtitleMode === 'uz'
          ? 'UZ'
          : subtitleMode === 'en'
            ? 'EN'
            : subtitleMode === 'ru'
              ? 'RU'
              : 'O‘ch';

  const scheduleHideControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      if (playing && !settingsOpen && !subMenuOpen) setControlsVisible(false);
    }, 3000);
  }, [playing, settingsOpen, subMenuOpen]);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setBuffering(true);
      try {
        await video.play();
      } catch (err) {
        setBuffering(false);
        console.warn('Playback start prevented:', err);
      }
    } else {
      video.pause();
      setBuffering(false);
    }
    scheduleHideControls();
  }, [scheduleHideControls]);

  const seekBy = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video) return;
      const target = Math.max(0, Math.min(video.duration || 0, video.currentTime + delta));
      video.currentTime = target;
      setCurrentTime(target);
      scheduleHideControls();
    },
    [scheduleHideControls],
  );

  const handleSeekChange = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = value;
    setCurrentTime(value);
  };

  const handleVolumeChange = (value: number) => {
    const video = videoRef.current;
    setVolume(value);
    setMuted(value === 0);
    if (video) {
      video.volume = value;
      video.muted = value === 0;
    }
  };

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const next = !muted;
    setMuted(next);
    video.muted = next;
    if (!next && volume === 0) {
      setVolume(0.7);
      video.volume = 0.7;
    }
  }, [muted, volume]);

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    if (!container) return;
    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn('Fullscreen error:', err);
    }
  }, []);

  const togglePiP = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch (err) {
      console.warn('PiP error:', err);
    }
  };

  const handleQualitySwitch = (index: number) => {
    if (index === selectedSourceIdx) {
      setSettingsOpen(false);
      return;
    }
    const video = videoRef.current;
    const resumeAt = video?.currentTime || 0;
    const wasPlaying = video ? !video.paused : false;
    setErrorMsg(null);
    setBuffering(true);
    setSelectedSourceIdx(index);
    setSettingsOpen(false);

    window.setTimeout(() => {
      const v = videoRef.current;
      if (!v) return;
      v.currentTime = resumeAt;
      v.playbackRate = playbackRate;
      if (wasPlaying) {
        void v.play().catch(() => {});
      }
    }, 80);
  };

  const handleSpeedSwitch = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
    setSettingsOpen(false);
  };

  const handleVideoError = () => {
    const updatedFailed = failedIndices.includes(selectedSourceIdx)
      ? failedIndices
      : [...failedIndices, selectedSourceIdx];
    setFailedIndices(updatedFailed);

    const nextIdx = sources.findIndex((_, i) => !updatedFailed.includes(i));
    if (nextIdx !== -1) {
      setSelectedSourceIdx(nextIdx);
      setBuffering(true);
      setErrorMsg(null);
      return;
    }

    setBuffering(false);
    setErrorMsg(
      "Video oqimini hozircha yuklab bo‘lmadi. Internet aloqangizni tekshiring yoki qayta urinib ko‘ring.",
    );
  };

  useEffect(() => {
    if (movie.videoType !== 'mp4') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === ' ' || e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        void togglePlay();
      } else if (e.key === 'ArrowRight' || e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        seekBy(10);
      } else if (e.key === 'ArrowLeft' || e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        seekBy(-10);
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        void toggleFullscreen();
      } else if (e.key === 'c' || e.key === 'C') {
        if (availableModes.length > 1) {
          e.preventDefault();
          cycleSubtitleMode();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [availableModes.length, cycleSubtitleMode, movie.videoType, seekBy, toggleFullscreen, toggleMute, togglePlay]);

  if (!activeSource) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0A0B14] p-8 text-center">
        <AlertCircle className="mb-3 h-10 w-10 text-rose-400" />
        <p className="font-display text-lg font-semibold text-white">Video manbasi mavjud emas</p>
        <p className="mt-1 text-sm text-slate-400">
          Admin panel orqali qonuniy HTTPS video havolasini ulang.
        </p>
      </div>
    );
  }

  if (movie.videoType === 'embed') {
    let embedUrl = activeSource.url;
    if (seekToRequest && embedUrl.includes('youtube.com/embed/')) {
      try {
        const parsed = new URL(embedUrl);
        parsed.searchParams.set('start', String(Math.floor(seekToRequest.seconds)));
        parsed.searchParams.set('autoplay', '1');
        embedUrl = parsed.toString();
      } catch {
        // leave embedUrl untouched if malformed
      }
    }

    return (
      <div className="space-y-3">
        {sources.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {sources.map((src, idx) => (
              <button
                key={`${src.label}-${idx}`}
                type="button"
                onClick={() => setSelectedSourceIdx(idx)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  idx === selectedSourceIdx
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/25'
                    : 'border border-white/12 bg-[#0E0F1A] text-slate-300 hover:border-violet-400/50 hover:text-white'
                }`}
              >
                {src.label}
              </button>
            ))}
          </div>
        )}
        <div
          ref={containerRef}
          className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/12 bg-black shadow-2xl"
        >
          <iframe
            key={seekToRequest ? `${embedUrl}-${seekToRequest.nonce}` : embedUrl}
            src={embedUrl}
            title={movie.uzTitle}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
          />
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Pleyerni yopish"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-md transition hover:bg-black cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const bufferPct = duration > 0 ? Math.min(100, (bufferedEnd / duration) * 100) : 0;
  const hasAnySub =
    activeUzText.length > 0 || activeEnText.length > 0 || activeRuText.length > 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={scheduleHideControls}
      onMouseLeave={() => {
        if (playing && !settingsOpen) setControlsVisible(false);
      }}
      className="group relative aspect-video w-full select-none overflow-hidden rounded-2xl border border-white/12 bg-black shadow-2xl shadow-black/70"
    >
      <video
        key={activeSource.url}
        ref={videoRef}
        src={activeSource.url}
        poster={movie.backdropUrl || movie.posterUrl}
        playsInline
        preload="metadata"
        onClick={() => void togglePlay()}
        onDoubleClick={() => void toggleFullscreen()}
        onPlay={() => {
          setPlaying(true);
          scheduleHideControls();
        }}
        onPlaying={() => {
          setPlaying(true);
          setBuffering(false);
          setErrorMsg(null);
        }}
        onPause={() => {
          setPlaying(false);
          setBuffering(false);
          setControlsVisible(true);
        }}
        onWaiting={() => {
          if (playing) setBuffering(true);
        }}
        onLoadedData={() => setBuffering(false)}
        onCanPlay={() => {
          setBuffering(false);
          setErrorMsg(null);
        }}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          setBuffering(false);
          setErrorMsg(null);
          e.currentTarget.volume = volume;
          e.currentTarget.muted = muted;
          e.currentTarget.playbackRate = playbackRate;
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          setCurrentTime(v.currentTime);
          setBuffering(false);
          if (v.buffered.length > 0) {
            setBufferedEnd(v.buffered.end(v.buffered.length - 1));
          }
        }}
        onError={handleVideoError}
        className="h-full w-full cursor-pointer object-contain bg-black"
      />

      {/* Top overlay bar */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between bg-gradient-to-b from-black/85 via-black/40 to-transparent p-4 sm:p-5 transition-opacity duration-200 ${
          controlsVisible || !playing ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="min-w-0 pr-4">
          <h3 className="truncate font-display text-base font-bold text-white sm:text-lg">
            {movie.uzTitle}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span>{activeSource.label}</span>
            {availableModes.length > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-violet-300">Subtitr: {subtitleLabel}</span>
              </>
            )}
            {movie.drmProtected && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-violet-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Himoyalangan oqim (DRM)
                </span>
              </>
            )}
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Pleyerni yopish"
            className="pointer-events-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/85 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Trilingual UZ / EN / RU Subtitle Overlay */}
      {hasAnySub && !errorMsg && (
        <div
          className={`pointer-events-none absolute inset-x-4 z-10 flex justify-center transition-[bottom] duration-200 ${
            controlsVisible || !playing ? 'bottom-20 sm:bottom-24' : 'bottom-6 sm:bottom-8'
          }`}
        >
          <div className="max-w-3xl space-y-1 rounded-xl bg-black/82 px-4 py-2.5 text-center shadow-xl backdrop-blur-sm">
            {activeUzText && (
              <p className="whitespace-pre-line text-sm font-semibold text-white sm:text-base sm:leading-snug">
                {activeUzText}
              </p>
            )}
            {activeEnText && (
              <p className="whitespace-pre-line text-xs font-medium text-sky-200 sm:text-sm sm:leading-snug">
                {activeEnText}
              </p>
            )}
            {activeRuText && (
              <p className="whitespace-pre-line text-xs font-medium text-amber-200 sm:text-sm sm:leading-snug">
                {activeRuText}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Buffering spinner */}
      {buffering && !errorMsg && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
          <Loader2 className="h-12 w-12 animate-spin text-violet-400" />
        </div>
      )}

      {/* Center play button when paused */}
      {!playing && !buffering && !errorMsg && (
        <button
          type="button"
          onClick={() => void togglePlay()}
          aria-label="Ijro etish"
          className="absolute inset-0 flex items-center justify-center bg-black/25 transition hover:bg-black/35 cursor-pointer"
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-2xl shadow-violet-600/50 transition-transform duration-200 hover:scale-105">
            <Play className="h-8 w-8 translate-x-0.5 fill-white" />
          </span>
        </button>
      )}

      {/* Error state */}
      {errorMsg && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/88 p-6 text-center">
          <AlertCircle className="mb-3 h-10 w-10 text-rose-400" />
          <p className="max-w-sm text-sm text-slate-200">{errorMsg}</p>
          <button
            type="button"
            onClick={() => {
              setFailedIndices([]);
              setSelectedSourceIdx(0);
              setErrorMsg(null);
              setBuffering(true);
              const v = videoRef.current;
              if (v) {
                v.load();
                void v.play().catch(() => {});
              }
            }}
            className="mt-4 rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-violet-500 cursor-pointer"
          >
            Qayta urinish
          </button>
        </div>
      )}

      {/* Bottom controls */}
      <div
        className={`absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-4 pb-3 pt-10 sm:px-5 sm:pb-4 transition-opacity duration-200 ${
          controlsVisible || !playing ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Seek progress bar */}
        <div className="relative mb-3 flex h-4 items-center">
          <div className="pointer-events-none absolute inset-x-0 h-1 overflow-hidden rounded-full bg-white/20">
            <div className="h-full bg-white/30" style={{ width: `${bufferPct}%` }} />
          </div>
          <div
            className="pointer-events-none absolute left-0 h-1 rounded-full bg-gradient-to-r from-violet-500 to-blue-400"
            style={{ width: `${progressPct}%` }}
          />
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            onChange={(e) => handleSeekChange(Number(e.target.value))}
            aria-label="Video vaqtini tanlash"
            className="kinouz-range relative z-10 w-full"
          />
        </div>

        {/* Control buttons row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => void togglePlay()}
              aria-label={playing ? "To‘xtatish" : 'Ijro etish'}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-white transition hover:bg-white/12 cursor-pointer"
            >
              {playing ? (
                <Pause className="h-5 w-5 fill-white" />
              ) : (
                <Play className="h-5 w-5 translate-x-0.5 fill-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => seekBy(-10)}
              aria-label="10 soniya orqaga"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/12 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => seekBy(10)}
              aria-label="10 soniya oldinga"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/12 hover:text-white cursor-pointer"
            >
              <RotateCw className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Ovozni yoqish' : "Ovozni o‘chirish"}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/12 hover:text-white cursor-pointer"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Ovoz balandligi"
                className="kinouz-range hidden w-20 sm:block"
              />
            </div>

            <span className="ml-1 text-xs font-medium text-slate-200 tabular-nums whitespace-nowrap">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="relative flex items-center gap-1.5">
            {/* Pro Trilingual UZ / EN / RU Subtitle Switcher */}
            {availableModes.length > 1 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSubMenuOpen((prev) => !prev);
                    setSettingsOpen(false);
                  }}
                  aria-label="Subtitr tilini tanlash (UZ / EN / RU)"
                  className={`flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    subtitleMode !== 'off'
                      ? 'bg-violet-600/40 text-violet-100 hover:bg-violet-600/55'
                      : 'text-slate-300 hover:bg-white/12 hover:text-white'
                  }`}
                >
                  <Subtitles className="h-4 w-4" />
                  <span>{subtitleLabel}</span>
                </button>

                {subMenuOpen && (
                  <div className="absolute bottom-12 right-0 z-30 w-44 rounded-xl border border-white/12 bg-[#0E0F1A]/95 p-2 shadow-2xl backdrop-blur-md">
                    <p className="mb-1.5 px-2 text-xs font-semibold text-slate-400">
                      Subtitr tili
                    </p>
                    <div className="flex flex-col gap-1">
                      {availableModes.map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => {
                            setSubtitleMode(mode);
                            setSubMenuOpen(false);
                          }}
                          className={`rounded-lg px-3 py-1.5 text-left text-xs font-medium transition cursor-pointer ${
                            subtitleMode === mode
                              ? 'bg-violet-600 text-white'
                              : 'text-slate-300 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {getModeLabel(mode)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSettingsOpen((prev) => !prev);
                setSubMenuOpen(false);
              }}
              aria-label="Sifat va tezlik sozlamalari"
              className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/12 hover:text-white cursor-pointer whitespace-nowrap"
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">{activeSource.label}</span>
            </button>

            {settingsOpen && (
              <div className="absolute bottom-12 right-0 z-30 w-52 rounded-xl border border-white/12 bg-[#0E0F1A]/95 p-3 shadow-2xl backdrop-blur-md">
                {sources.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-slate-400">Video sifati</p>
                    <div className="flex flex-col gap-1">
                      {sources.map((src, idx) => (
                        <button
                          key={`${src.label}-${idx}`}
                          type="button"
                          onClick={() => handleQualitySwitch(idx)}
                          className={`rounded-lg px-3 py-1.5 text-left text-xs font-medium transition cursor-pointer ${
                            idx === selectedSourceIdx
                              ? 'bg-violet-600 text-white'
                              : 'text-slate-300 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {src.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-3 border-t border-white/10 pt-2.5">
                  <p className="mb-1.5 text-xs font-semibold text-slate-400">Ijro tezligi</p>
                  <div className="flex flex-wrap gap-1">
                    {PLAYBACK_RATES.map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => handleSpeedSwitch(rate)}
                        className={`rounded-md px-2 py-1 text-xs font-medium tabular-nums transition cursor-pointer ${
                          playbackRate === rate
                            ? 'bg-blue-600 text-white'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => void togglePiP()}
              aria-label="Kichik oynada ko‘rish"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/12 hover:text-white cursor-pointer"
            >
              <PictureInPicture2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? "To‘liq ekrandan chiqish" : "To‘liq ekran"}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/12 hover:text-white cursor-pointer"
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
