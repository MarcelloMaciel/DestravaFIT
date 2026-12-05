import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Compass,
  Eye,
  Gauge,
  Image as ImageIcon,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { Exercise } from '@/domain/models/exercise';
import { Button } from '@/shared/components/Button';
import { resolveMediaUrl } from '@/shared/platform/supabaseClient';
import { sanitizeSvgMarkup } from '@/shared/utils/sanitize';
import {
  ANATOMICAL_MUSCLE_LABELS,
  PERSPECTIVE_META,
  PRIMARY_MUSCLE_HEX,
  SECONDARY_MUSCLE_HEX,
  computeMovementPhase,
  getAvailablePerspectives,
  getExerciseVisualSpec,
  renderExerciseFrameSvg,
  type PerspectiveId,
} from '@/features/exercises/visuals/exerciseVisualRegistry';

interface ExercisePlayerProps {
  exercise: Exercise;
  /** Compacto quando usado dentro do Bottom Sheet no Modo Treino */
  compact?: boolean;
}

type PlaybackSpeed = 0.5 | 1 | 1.5;

const SPEED_OPTIONS: Array<{
  value: PlaybackSpeed;
  label: string;
  ariaLabel: string;
}> = [
  { value: 0.5, label: '0,5x', ariaLabel: 'Câmera Lenta (0.5x)' },
  { value: 1, label: '1x', ariaLabel: 'Velocidade Normal (1x)' },
  { value: 1.5, label: '1,5x', ariaLabel: 'Velocidade Acelerada (1.5x)' },
];

const CYCLE_DURATION_SECONDS = 4.0;

export function ExercisePlayer({ exercise, compact = false }: ExercisePlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pausedByObserverRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);

  const visualSpec = useMemo(() => getExerciseVisualSpec(exercise.slug), [exercise.slug]);
  const perspectives = useMemo(
    () => getAvailablePerspectives(exercise.slug),
    [exercise.slug],
  );
  const defaultPerspective: PerspectiveId = visualSpec?.primaryPerspective ?? 'lateral';

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [activePerspective, setActivePerspective] = useState<PerspectiveId>(defaultPerspective);
  const [showCues, setShowCues] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const [cycleT, setCycleT] = useState(0.44);

  const mediaUrl = resolveMediaUrl(exercise.mediaUrl);
  const thumbUrl = resolveMediaUrl(exercise.thumbnailUrl);

  const hasMediaSource = Boolean(exercise.mediaUrl && exercise.mediaUrl.trim().length > 0);
  const isUnverifiedUnavailable = !visualSpec && (!hasMediaSource || mediaError);
  const isPrimaryView = activePerspective === defaultPerspective;
  const useInteractiveSvgStage =
    Boolean(visualSpec) && (!isPrimaryView || (exercise.mediaType === 'video' && (mediaError || !hasMediaSource)));

  // Reinicia estados ao trocar de exercício
  useEffect(() => {
    setIsPlaying(true);
    setSpeed(1);
    setActivePerspective(visualSpec?.primaryPerspective ?? 'lateral');
    setShowCues(false);
    setAutoplayBlocked(false);
    setMediaError(false);
    setCycleT(0);
    lastFrameTimeRef.current = null;
  }, [exercise.id, visualSpec?.primaryPerspective]);

  // Configura atributos críticos iOS + respeita prefers-reduced-motion + trata Low Power Mode
  useEffect(() => {
    if (exercise.mediaType !== 'video' || useInteractiveSvgStage || isUnverifiedUnavailable) {
      return;
    }
    const video = videoRef.current;
    if (!video) return;

    // Garante compatibilidade máxima em Safari iOS 13–18 e WKWebView (Capacitor)
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('muted', '');
    video.defaultMuted = true;
    video.muted = true;
    video.playbackRate = speed;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      video.pause();
      setIsPlaying(false);
      return;
    }

    let mounted = true;

    if (isPlaying) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise
          .then(() => {
            if (mounted) {
              setAutoplayBlocked((prev) => (prev ? false : prev));
            }
          })
          .catch(() => {
            // Safari iOS em Modo Pouca Energia bloqueia autoplay silencioso
            if (mounted) {
              setAutoplayBlocked(true);
              setIsPlaying(false);
            }
          });
      }
    }

    return () => {
      mounted = false;
    };
  }, [exercise.id, exercise.mediaType, useInteractiveSvgStage, isUnverifiedUnavailable]); // eslint-disable-line react-hooks/exhaustive-deps

  // Aplica velocidade (0.5x / 1x / 1.5x) sempre que alternada
  useEffect(() => {
    if (exercise.mediaType !== 'video' || useInteractiveSvgStage) return;
    const video = videoRef.current;
    if (video) {
      video.playbackRate = speed;
    }
  }, [speed, exercise.mediaType, useInteractiveSvgStage]);

  // Loop suave via requestAnimationFrame para perspectivas ortogonais / mapa anatômico
  useEffect(() => {
    if (!useInteractiveSvgStage) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameTimeRef.current = null;
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isPlaying || prefersReducedMotion) {
      lastFrameTimeRef.current = null;
      return;
    }

    const step = (now: number) => {
      if (lastFrameTimeRef.current !== null) {
        const dtSec = Math.min((now - lastFrameTimeRef.current) / 1000, 0.1);
        setCycleT((prev) => (prev + (dtSec * speed) / CYCLE_DURATION_SECONDS) % 1);
      }
      lastFrameTimeRef.current = now;
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameTimeRef.current = null;
    };
  }, [useInteractiveSvgStage, isPlaying, speed]);

  // Pausa automaticamente o vídeo se sair da viewport (economiza bateria e GPU)
  useEffect(() => {
    if (
      exercise.mediaType !== 'video' ||
      useInteractiveSvgStage ||
      typeof IntersectionObserver === 'undefined'
    ) {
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
  }, [exercise.mediaType, useInteractiveSvgStage, isPlaying, autoplayBlocked]);

  const handleTogglePlay = useCallback(() => {
    if (useInteractiveSvgStage) {
      setIsPlaying((prev) => !prev);
      return;
    }

    if (exercise.mediaType === 'video') {
      const video = videoRef.current;
      if (!video) return;

      if (video.paused) {
        video.playbackRate = speed;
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
  }, [exercise.mediaType, speed, useInteractiveSvgStage]);

  const handleReplay = useCallback(() => {
    setCycleT(0);
    lastFrameTimeRef.current = null;

    if (useInteractiveSvgStage) {
      setIsPlaying(true);
      return;
    }

    if (exercise.mediaType === 'video' && videoRef.current) {
      const video = videoRef.current;
      video.currentTime = 0;
      video.playbackRate = speed;
      const p = video.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        }).catch(() => {});
      } else {
        setIsPlaying(true);
      }
      return;
    }

    if (exercise.mediaType === 'gif') {
      setIsPlaying(true);
    }
  }, [exercise.mediaType, speed, useInteractiveSvgStage]);

  const handleSelectSpeed = useCallback(
    (nextSpeed: PlaybackSpeed) => {
      // Ao clicar novamente em 0.5x, permite alternar de volta para 1x (compatibilidade intuitiva)
      const resolved: PlaybackSpeed = nextSpeed === 0.5 && speed === 0.5 ? 1 : nextSpeed;
      setSpeed(resolved);
      if (videoRef.current) {
        videoRef.current.playbackRate = resolved;
      }
    },
    [speed],
  );

  const handleVideoTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.duration || !Number.isFinite(video.duration)) return;
    setCycleT((video.currentTime % video.duration) / video.duration);
  }, []);

  const interactiveFrame = useMemo(() => {
    if (!useInteractiveSvgStage || !visualSpec) return null;
    return renderExerciseFrameSvg(exercise.slug, activePerspective, cycleT, {
      width: 720,
      height: 540,
    });
  }, [useInteractiveSvgStage, visualSpec, exercise.slug, activePerspective, cycleT]);

  const currentPhase = useMemo(
    () =>
      interactiveFrame?.phase ??
      computeMovementPhase(cycleT, { isometricHold: visualSpec?.isometricHold }),
    [interactiveFrame?.phase, cycleT, visualSpec?.isometricHold],
  );

  const primaryMuscleNames = useMemo(() => {
    if (visualSpec && visualSpec.muscles.primary.length > 0) {
      return visualSpec.muscles.primary.map((id) => ANATOMICAL_MUSCLE_LABELS[id]);
    }
    return [exercise.primaryMuscle];
  }, [visualSpec, exercise.primaryMuscle]);

  const secondaryMuscleNames = useMemo(() => {
    if (visualSpec && visualSpec.muscles.secondary.length > 0) {
      return visualSpec.muscles.secondary.map((id) => ANATOMICAL_MUSCLE_LABELS[id]);
    }
    return exercise.secondaryMuscles;
  }, [visualSpec, exercise.secondaryMuscles]);

  const showControls =
    !isUnverifiedUnavailable && (exercise.mediaType !== 'image' || useInteractiveSvgStage);

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
    >
      {/* Palco visual principal (proporção travada 4:3 para zero layout shift) */}
      <div
        className={`relative w-full overflow-hidden bg-[#EEF3F8] dark:bg-slate-900 ${
          compact
            ? 'aspect-[16/10] max-h-[220px] sm:max-h-[280px]'
            : 'aspect-[4/3] max-h-[300px] sm:max-h-[380px] lg:max-h-[460px]'
        }`}
      >
        {isUnverifiedUnavailable ? (
          <div
            role="status"
            className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-slate-100 p-6 text-center dark:bg-slate-900"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-6 w-6" />
            </span>
            <p className="text-sm font-extrabold text-[var(--text-primary)]">
              Demonstração visual específica indisponível para este exercício
            </p>
            <p className="max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
              Não exibimos animações genéricas ou de outros movimentos. Consulte o guia passo a
              passo e os alertas biomecânicos abaixo.
            </p>
          </div>
        ) : useInteractiveSvgStage && interactiveFrame ? (
          <div
            role="region"
            aria-label={`${PERSPECTIVE_META[activePerspective].label} anatômica de ${exercise.name}`}
            className="flex h-full w-full items-center justify-center bg-[#EEF3F8] [&>svg]:h-full [&>svg]:w-full [&>svg]:object-contain"
            dangerouslySetInnerHTML={{ __html: sanitizeSvgMarkup(interactiveFrame.svg) }}
          />
        ) : exercise.mediaType === 'video' && !mediaError ? (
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
            onTimeUpdate={handleVideoTimeUpdate}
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
            className="h-full w-full object-contain bg-[#EEF3F8]"
          />
        ) : exercise.mediaType === 'gif' && !mediaError ? (
          <img
            src={isPlaying ? mediaUrl : thumbUrl}
            alt={`Demonstração animada de ${exercise.name}`}
            onError={() => setMediaError(true)}
            className="h-full w-full object-contain bg-[#EEF3F8]"
          />
        ) : (
          <img
            src={exercise.mediaType === 'image' ? mediaUrl : thumbUrl}
            alt={`Ilustração de ${exercise.name}`}
            onError={() => setMediaError(true)}
            className="h-full w-full object-contain bg-[#EEF3F8]"
          />
        )}

        {/* Indicador dinâmico das 5 fases do movimento (canto superior esquerdo) */}
        {!isUnverifiedUnavailable &&
          (exercise.mediaType === 'video' || useInteractiveSvgStage) && (
            <span
              data-testid="movement-phase-badge"
              className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-slate-900/78 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs shadow-xs"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: currentPhase.isConcentric
                    ? PRIMARY_MUSCLE_HEX
                    : SECONDARY_MUSCLE_HEX,
                }}
              />
              <span>
                Fase {currentPhase.phaseIndex}/5 · {currentPhase.phaseLabel.replace(/^\d+\.\s*/, '')}
              </span>
            </span>
          )}

        {/* Badge de velocidade ativa no canto superior direito */}
        {!isUnverifiedUnavailable &&
          (exercise.mediaType === 'video' || useInteractiveSvgStage) &&
          speed !== 1 && (
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-extrabold text-slate-950 shadow-md">
              <Gauge className="h-3.5 w-3.5" />
              {speed === 0.5 ? '0.5x Lento' : '1.5x Rápido'}
            </span>
          )}

        {/* Badge discreto de ângulo secundário / modo anatômico offline */}
        {!isUnverifiedUnavailable && useInteractiveSvgStage && speed === 1 && (
          <span className="pointer-events-none absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-sky-600/90 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
            <Compass className="h-3 w-3" />
            {mediaError && isPrimaryView
              ? 'Modo anatômico offline'
              : PERSPECTIVE_META[activePerspective].label}
          </span>
        )}

        {/* Badge para imagem estática */}
        {!isUnverifiedUnavailable && !useInteractiveSvgStage && exercise.mediaType === 'image' && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
            <ImageIcon className="h-3.5 w-3.5" />
            Ilustração
          </span>
        )}

        {/* Overlay amigável caso o Modo Pouca Energia do iPhone bloqueie autoplay */}
        {autoplayBlocked &&
          exercise.mediaType === 'video' &&
          !useInteractiveSvgStage &&
          !mediaError && (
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

      {/* Seletor de Ângulos e Perspectivas (Lateral / Frontal / Posterior / Região Muscular) */}
      {visualSpec && perspectives.length > 1 && (
        <div
          role="tablist"
          aria-label="Ângulos de visualização do exercício"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 px-2.5 py-2"
        >
          {perspectives.map((persp) => {
            const meta = PERSPECTIVE_META[persp];
            const selected = activePerspective === persp;
            return (
              <button
                key={persp}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActivePerspective(persp)}
                className={`df-chip inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-bold cursor-pointer ${
                  selected
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                {persp === 'anatomical' ? (
                  <Layers className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Compass className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{compact ? meta.shortLabel : meta.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Controles de Reprodução: Pausar/Reproduzir + Repetir + Velocidade (0,5x / 1x / 1,5x) */}
      {showControls && (
        <div className="flex flex-col gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-1.5">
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

            <Button
              variant="outline"
              size="md"
              haptic
              onClick={handleReplay}
              aria-label="Repetir demonstração"
              title="Repetir do início"
              className="shrink-0 px-3.5"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              {!compact && <span className="hidden sm:inline">Repetir</span>}
            </Button>
          </div>

          {exercise.mediaType === 'video' || useInteractiveSvgStage ? (
            <div
              role="group"
              aria-label="Velocidade da demonstração"
              className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-1 sm:flex sm:items-center"
            >
              {SPEED_OPTIONS.map((opt) => {
                const active = speed === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    aria-label={opt.ariaLabel}
                    onClick={() => handleSelectSpeed(opt.value)}
                    className={`df-chip min-h-[40px] min-w-[48px] rounded-lg px-2.5 text-xs font-extrabold cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="text-center text-xs font-medium text-[var(--text-muted)]">
              Animação GIF em loop
            </span>
          )}
        </div>
      )}

      {/* Legenda Anatômica dos Músculos (Duas cores distintas) + Guias Visuais opcionais */}
      {!isUnverifiedUnavailable && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/40 px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-rose-500/25"
                  style={{ backgroundColor: PRIMARY_MUSCLE_HEX }}
                />
                <span className="font-extrabold text-[var(--text-primary)]">Principal:</span>
                <span className="font-medium text-[var(--text-secondary)]">
                  {primaryMuscleNames.join(', ')}
                </span>
              </div>

              {secondaryMuscleNames.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-amber-500/25"
                    style={{ backgroundColor: SECONDARY_MUSCLE_HEX }}
                  />
                  <span className="font-extrabold text-[var(--text-primary)]">Auxiliares:</span>
                  <span className="font-medium text-[var(--text-secondary)]">
                    {secondaryMuscleNames.join(', ')}
                  </span>
                </div>
              )}
            </div>

            {!compact && visualSpec?.cues && (
              <button
                type="button"
                aria-expanded={showCues}
                onClick={() => setShowCues((prev) => !prev)}
                className="df-chip inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{showCues ? 'Ocultar guias' : 'Guias visuais'}</span>
              </button>
            )}
          </div>

          {/* Painel didático de informações visuais complementares (sem poluir o vídeo) */}
          {!compact && showCues && visualSpec?.cues && (
            <dl className="mt-2.5 grid gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs sm:grid-cols-2">
              {visualSpec.cues.direction && (
                <div>
                  <dt className="font-extrabold text-sky-700 dark:text-sky-400">
                    Direção do movimento
                  </dt>
                  <dd className="mt-0.5 text-[var(--text-secondary)]">
                    {visualSpec.cues.direction}
                  </dd>
                </div>
              )}
              {visualSpec.cues.amplitude && (
                <div>
                  <dt className="font-extrabold text-emerald-700 dark:text-emerald-400">
                    Amplitude ideal
                  </dt>
                  <dd className="mt-0.5 text-[var(--text-secondary)]">
                    {visualSpec.cues.amplitude}
                  </dd>
                </div>
              )}
              {visualSpec.cues.handsAndFeet && (
                <div>
                  <dt className="font-extrabold text-[var(--text-primary)]">
                    Posicionamento de mãos e pés
                  </dt>
                  <dd className="mt-0.5 text-[var(--text-secondary)]">
                    {visualSpec.cues.handsAndFeet}
                  </dd>
                </div>
              )}
              {visualSpec.cues.jointAndSpine && (
                <div>
                  <dt className="font-extrabold text-[var(--text-primary)]">
                    Alinhamento articular e coluna
                  </dt>
                  <dd className="mt-0.5 text-[var(--text-secondary)]">
                    {visualSpec.cues.jointAndSpine}
                  </dd>
                </div>
              )}
              {visualSpec.cues.commonErrorAlert && (
                <div className="sm:col-span-2 rounded-lg bg-amber-500/10 px-2.5 py-2">
                  <dt className="font-extrabold text-amber-800 dark:text-amber-300">
                    Erro técnico a evitar
                  </dt>
                  <dd className="mt-0.5 text-amber-950/90 dark:text-amber-100/90">
                    {visualSpec.cues.commonErrorAlert}
                  </dd>
                </div>
              )}
            </dl>
          )}
        </div>
      )}
    </div>
  );
}
