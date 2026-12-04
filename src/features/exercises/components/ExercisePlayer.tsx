import { useEffect, useRef, useState } from 'react';
import { Gauge, Image as ImageIcon, Pause, Play } from 'lucide-react';
import type { Exercise } from '@/domain/models/exercise';
import { Button } from '@/shared/components/Button';
import { resolveMediaUrl } from '@/shared/platform/supabaseClient';

interface ExercisePlayerProps {
  exercise: Exercise;
  /** Compacto quando usado dentro do Bottom Sheet no Modo Treino */
  compact?: boolean;
}

export function ExercisePlayer({ exercise, compact = false }: ExercisePlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pausedByObserverRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isSlowMotion, setIsSlowMotion] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [mediaError, setMediaError] = useState(false);

  const mediaUrl = resolveMediaUrl(exercise.mediaUrl);
  const thumbUrl = resolveMediaUrl(exercise.thumbnailUrl);

  // Reinicia estados ao trocar de exercício
  useEffect(() => {
    setIsPlaying(true);
    setIsSlowMotion(false);
    setAutoplayBlocked(false);
    setMediaError(false);
  }, [exercise.id]);

  // Configura atributos críticos iOS + respeita prefers-reduced-motion + trata Low Power Mode
  useEffect(() => {
    if (exercise.mediaType !== 'video') return;
    const video = videoRef.current;
    if (!video) return;

    // Garante compatibilidade máxima em Safari iOS 13–18 e WKWebView (Capacitor)
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('muted', '');
    video.defaultMuted = true;
    video.muted = true;
    video.playbackRate = isSlowMotion ? 0.5 : 1.0;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      video.pause();
      setIsPlaying(false);
      return;
    }

    if (isPlaying) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise
          .then(() => setAutoplayBlocked(false))
          .catch(() => {
            // Safari iOS em Modo Pouca Energia bloqueia autoplay silencioso
            setAutoplayBlocked(true);
            setIsPlaying(false);
          });
      }
    }
  }, [exercise.id, exercise.mediaType]); // eslint-disable-line react-hooks/exhaustive-deps

  // Aplica velocidade 0.5x ou 1.0x sempre que alternada
  useEffect(() => {
    if (exercise.mediaType !== 'video') return;
    const video = videoRef.current;
    if (video) {
      video.playbackRate = isSlowMotion ? 0.5 : 1.0;
    }
  }, [isSlowMotion, exercise.mediaType]);

  // Pausa automaticamente se sair da viewport (economiza bateria e GPU em celulares antigos)
  // e retoma suavemente ao voltar para a tela se não foi pausado pelo usuário.
  useEffect(() => {
    if (exercise.mediaType !== 'video' || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const video = videoRef.current;
        if (!video) return;
        if (!entry.isIntersecting && !video.paused) {
          pausedByObserverRef.current = true;
          video.pause();
        } else if (entry.isIntersecting && isPlaying && !autoplayBlocked) {
          pausedByObserverRef.current = false;
          void video.play().catch(() => {});
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [exercise.mediaType, isPlaying, autoplayBlocked]);

  const handleTogglePlay = () => {
    if (exercise.mediaType === 'video') {
      const video = videoRef.current;
      if (!video) return;

      if (video.paused) {
        video.playbackRate = isSlowMotion ? 0.5 : 1.0;
        const p = video.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          }).catch(() => {
            setAutoplayBlocked(true);
            setIsPlaying(false);
          });
        } else {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        }
      } else {
        video.pause();
        setIsPlaying(false);
      }
      return;
    }

    if (exercise.mediaType === 'gif') {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleToggleSlowMotion = () => {
    setIsSlowMotion((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.playbackRate = next ? 0.5 : 1.0;
      }
      return next;
    });
  };

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
    >
      {/* Área visual (Above the fold com proporção travada 4:3 para zero layout shift) */}
      <div
        className={`relative w-full overflow-hidden bg-slate-200 dark:bg-slate-900 ${
          compact ? 'aspect-[16/10] max-h-[220px]' : 'aspect-[4/3] max-h-[300px]'
        }`}
      >
        {exercise.mediaType === 'video' && !mediaError ? (
          <video
            ref={videoRef}
            key={mediaUrl}
            src={mediaUrl}
            poster={thumbUrl}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-label={`Demonstração em vídeo de ${exercise.name}`}
            onError={() => setMediaError(true)}
            onPlay={() => {
              pausedByObserverRef.current = false;
              setIsPlaying(true);
              setAutoplayBlocked(false);
            }}
            onPause={() => {
              if (!pausedByObserverRef.current) {
                setIsPlaying(false);
              }
            }}
            className="h-full w-full object-contain bg-[#EEF2F6]"
          />
        ) : exercise.mediaType === 'gif' && !mediaError ? (
          <img
            src={isPlaying ? mediaUrl : thumbUrl}
            alt={`Demonstração animada de ${exercise.name}`}
            onError={() => setMediaError(true)}
            className="h-full w-full object-contain bg-[#EEF2F6]"
          />
        ) : (
          <img
            src={exercise.mediaType === 'image' ? mediaUrl : thumbUrl}
            alt={`Ilustração de ${exercise.name}`}
            className="h-full w-full object-contain bg-[#EEF2F6]"
          />
        )}

        {/* Badge de velocidade ativa no canto superior direito */}
        {exercise.mediaType === 'video' && !mediaError && isSlowMotion && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-md">
            <Gauge className="h-3.5 w-3.5" />
            0.5x Lento
          </span>
        )}

        {/* Badge para imagem estática ou fallback de rede */}
        {(exercise.mediaType === 'image' || mediaError) && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
            <ImageIcon className="h-3.5 w-3.5" />
            {mediaError ? 'Prévia estática' : 'Ilustração'}
          </span>
        )}

        {/* Overlay amigável caso o Modo Pouca Energia do iPhone bloqueie autoplay */}
        {autoplayBlocked && exercise.mediaType === 'video' && !mediaError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35">
            <Button
              variant="primary"
              size="lg"
              haptic
              onClick={handleTogglePlay}
              className="shadow-xl"
            >
              <Play className="h-5 w-5 fill-current" />
              Tocar demonstração
            </Button>
          </div>
        )}
      </div>

      {/* Controles simples e grandes (Apple HIG >= 44px) */}
      {exercise.mediaType !== 'image' && !mediaError && (
        <div className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
          <Button
            variant="secondary"
            size="md"
            haptic
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pausar demonstração' : 'Reproduzir demonstração'}
            className="flex-1 whitespace-nowrap"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4 shrink-0" />
                <span>Pausar</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 shrink-0 fill-current" />
                <span>Reproduzir</span>
              </>
            )}
          </Button>

          {exercise.mediaType === 'video' ? (
            <Button
              variant={isSlowMotion ? 'primary' : 'outline'}
              size="md"
              haptic
              aria-pressed={isSlowMotion}
              aria-label="Câmera Lenta (0.5x)"
              onClick={handleToggleSlowMotion}
              className="flex-1 whitespace-nowrap"
            >
              <Gauge className="h-4 w-4 shrink-0" />
              <span>{isSlowMotion ? '0.5x Ativo' : 'Lento (0.5x)'}</span>
            </Button>
          ) : (
            <span className="flex-1 text-center text-xs font-medium text-[var(--text-muted)]">
              Animação GIF em loop
            </span>
          )}
        </div>
      )}
    </div>
  );
}
