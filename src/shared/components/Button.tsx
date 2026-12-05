import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'md' | 'lg' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  haptic?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] border border-transparent shadow-sm font-semibold',
  secondary:
    'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:opacity-90 border border-[var(--border-subtle)] font-semibold',
  outline:
    'bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] font-semibold',
  ghost:
    'bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] border border-transparent font-medium',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 border border-transparent font-semibold',
};

// Todos os tamanhos respeitam o mínimo de 44x44px da Apple HIG
const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-[44px] min-w-[44px] px-4 py-2.5 text-sm leading-snug rounded-xl',
  lg: 'min-h-[50px] min-w-[44px] px-5 py-3 text-base leading-snug rounded-2xl',
  icon: 'h-[44px] w-[44px] p-0 rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  haptic = false,
  className = '',
  onClick,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={(e) => {
        if (haptic) void triggerHapticTap();
        onClick?.(e);
      }}
      className={`inline-flex items-center justify-center gap-2 text-center select-none transition-[transform,opacity,background-color,border-color] duration-150 active:scale-[0.98] active:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
