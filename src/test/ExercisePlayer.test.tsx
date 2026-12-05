import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SEED_EXERCISES } from '@/data/seedExercises';
import type { Exercise } from '@/domain/models/exercise';
import { ExercisePlayer } from '@/features/exercises/components/ExercisePlayer';
import {
  ALL_EXERCISE_SCENES,
  EXERCISE_SCENE_BY_SLUG,
  getAvailablePerspectives,
  hasVerifiedVisualDemonstration,
  renderExerciseFrameSvg,
} from '@/features/exercises/visuals/exerciseVisualRegistry';

describe('ExercisePlayer (Requisitos iOS + Controles + Multi-Perspectiva + Indisponibilidade)', () => {
  it('renderiza vídeo com autoplay, loop, muted e playsinline e alterna velocidades 0.5x, 1x e 1.5x', () => {
    const videoExercise = SEED_EXERCISES[0];
    const { container } = render(<ExercisePlayer exercise={videoExercise} />);

    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video).toBeInTheDocument();
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('loop');
    expect(video.muted).toBe(true);
    expect(video.playbackRate).toBe(1);

    const slowBtn = screen.getByRole('button', { name: /Câmera Lenta/i });
    fireEvent.click(slowBtn);

    expect(video.playbackRate).toBe(0.5);
    expect(screen.getByText(/0\.5x Lento/i)).toBeInTheDocument();

    const fastBtn = screen.getByRole('button', { name: /Velocidade Acelerada/i });
    fireEvent.click(fastBtn);

    expect(video.playbackRate).toBe(1.5);
    expect(screen.getByText(/1\.5x Rápido/i)).toBeInTheDocument();

    const normalBtn = screen.getByRole('button', { name: /Velocidade Normal/i });
    fireEvent.click(normalBtn);
    expect(video.playbackRate).toBe(1);
  });

  it('reinicia a execução ao clicar em Repetir e exibe legenda anatômica e guias visuais', () => {
    const supino = SEED_EXERCISES.find((e) => e.slug === 'supino-reto-barra') ?? SEED_EXERCISES[0];
    const { container } = render(<ExercisePlayer exercise={supino} />);

    const video = container.querySelector('video') as HTMLVideoElement;
    video.currentTime = 2.4;

    fireEvent.click(screen.getByRole('button', { name: /Repetir demonstração/i }));
    expect(video.currentTime).toBe(0);

    // Legenda cromática de músculos principais e auxiliares
    expect(screen.getByText(/Principal:/i)).toBeInTheDocument();
    expect(screen.getByText(/Auxiliares:/i)).toBeInTheDocument();

    // Guias visuais complementares opcionais
    fireEvent.click(screen.getByRole('button', { name: /Guias visuais/i }));
    expect(screen.getByText(/Direção do movimento/i)).toBeInTheDocument();
    expect(screen.getByText(/Amplitude ideal/i)).toBeInTheDocument();
  });

  it('alterna entre ângulo principal, vista ortogonal complementar e mapa da Região Muscular', () => {
    const supino = SEED_EXERCISES.find((e) => e.slug === 'supino-reto-barra') ?? SEED_EXERCISES[0];
    render(<ExercisePlayer exercise={supino} />);

    const frontTab = screen.getByRole('tab', { name: /Vista Frontal/i });
    fireEvent.click(frontTab);
    expect(frontTab).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('region', { name: /Vista Frontal anatômica/i }),
    ).toBeInTheDocument();

    const muscleTab = screen.getByRole('tab', { name: /Região Muscular/i });
    fireEvent.click(muscleTab);
    expect(muscleTab).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('region', { name: /Região Muscular anatômica/i }),
    ).toBeInTheDocument();
  });

  it('exibe botão de fallback quando Safari iOS (Modo Pouca Energia) bloqueia autoplay', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValueOnce(
      new Error('NotAllowedError'),
    );

    render(<ExercisePlayer exercise={SEED_EXERCISES[0]} />);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Tocar demonstração/i }),
      ).toBeInTheDocument();
    });
  });

  it('suporta mediaType gif (com pausa para thumbnail) e image (ilustração estática)', () => {
    const gifExercise: Exercise = {
      ...SEED_EXERCISES[0],
      id: 'gif-demo',
      mediaType: 'gif',
      mediaUrl: '/media/demo.gif',
    };

    const { rerender } = render(<ExercisePlayer exercise={gifExercise} />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', '/media/demo.gif');

    fireEvent.click(screen.getByRole('button', { name: /Pausar demonstração/i }));
    expect(img).toHaveAttribute('src', gifExercise.thumbnailUrl);

    const imageExercise: Exercise = {
      ...SEED_EXERCISES[0],
      id: 'img-demo',
      mediaType: 'image',
      mediaUrl: '/media/thumbs/agachamento-livre.webp',
    };

    rerender(<ExercisePlayer exercise={imageExercise} />);
    expect(screen.getByText(/Ilustração/i)).toBeInTheDocument();
  });

  it('sinaliza explicitamente ausência quando exercício não possui demonstração específica verificada', () => {
    const unknownExercise: Exercise = {
      ...SEED_EXERCISES[0],
      id: 'ex-inexistente',
      slug: 'exercicio-nao-cadastrado-visual',
      name: 'Exercício Experimental',
      mediaUrl: '',
      thumbnailUrl: '',
    };

    render(<ExercisePlayer exercise={unknownExercise} />);
    expect(
      screen.getByText(/Demonstração visual específica indisponível para este exercício/i),
    ).toBeInTheDocument();
  });
});

describe('Cobertura Anatômica e Integridade Visual dos 90 Exercícios', () => {
  it('cobre exatamente todos os 90 exercícios do catálogo sem reutilizar vídeos ou miniaturas', () => {
    expect(SEED_EXERCISES).toHaveLength(90);
    expect(ALL_EXERCISE_SCENES).toHaveLength(90);

    const mediaUrls = new Set<string>();
    const thumbUrls = new Set<string>();

    for (const ex of SEED_EXERCISES) {
      expect(hasVerifiedVisualDemonstration(ex.slug)).toBe(true);
      const spec = EXERCISE_SCENE_BY_SLUG[ex.slug];
      expect(spec).toBeDefined();
      expect(spec.muscles.primary.length).toBeGreaterThan(0);

      const perspectives = getAvailablePerspectives(ex.slug);
      expect(perspectives.length).toBe(3);
      expect(perspectives).toContain('anatomical');

      expect(mediaUrls.has(ex.mediaUrl)).toBe(false);
      expect(thumbUrls.has(ex.thumbnailUrl)).toBe(false);
      mediaUrls.add(ex.mediaUrl);
      thumbUrls.add(ex.thumbnailUrl);

      // Valida renderização nas 5 fases e na perspectiva anatômica
      const peak = renderExerciseFrameSvg(ex.slug, spec.primaryPerspective, 0.44);
      expect(peak?.svg).toContain('<svg');
      expect(peak?.phase.phaseIndex).toBe(3);

      const sec = renderExerciseFrameSvg(ex.slug, spec.secondaryPerspective, 0.25);
      expect(sec?.svg).toContain('<svg');

      const map = renderExerciseFrameSvg(ex.slug, 'anatomical', 0.44);
      expect(map?.svg).toContain('<svg');
    }
  });

  it('possui arquivos reais .mp4 e .webp exclusivos em public/media para todos os 90 exercícios', () => {
    const root = process.cwd();
    for (const ex of SEED_EXERCISES) {
      const mp4Path = path.join(root, 'public', ex.mediaUrl.replace(/^\//, ''));
      const webpPath = path.join(root, 'public', ex.thumbnailUrl.replace(/^\//, ''));

      expect(fs.existsSync(mp4Path), `MP4 ausente: ${mp4Path}`).toBe(true);
      expect(fs.existsSync(webpPath), `WebP ausente: ${webpPath}`).toBe(true);
      expect(fs.statSync(mp4Path).size).toBeGreaterThan(2048);
      expect(fs.statSync(webpPath).size).toBeGreaterThan(1024);
    }
  });
});
