import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SEED_EXERCISES } from '@/data/seedExercises';
import type { Exercise } from '@/domain/models/exercise';
import { ExercisePlayer } from '@/features/exercises/components/ExercisePlayer';

describe('ExercisePlayer (Requisitos iOS + 3 cenários de mídia)', () => {
  it('renderiza vídeo com autoplay, loop, muted e playsinline e alterna câmera lenta 0.5x', () => {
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
});
