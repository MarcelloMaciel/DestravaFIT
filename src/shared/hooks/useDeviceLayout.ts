import { useEffect, useState } from 'react';

export type ViewportBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type LayoutExperience = 'mobile' | 'desktop';
export type ViewportOrientation = 'portrait' | 'landscape';

export interface DeviceLayoutState {
  width: number;
  height: number;
  breakpoint: ViewportBreakpoint;
  /** 'desktop' em telas de computador/notebook (>= 1024px e altura suficiente); 'mobile' em iPhone, smartphones e tablets compactos */
  experience: LayoutExperience;
  isDesktop: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isSmallPhone: boolean;
  isIos: boolean;
  isSafari: boolean;
  isTouch: boolean;
  orientation: ViewportOrientation;
  /** iPhone / smartphone na horizontal com altura útil reduzida (<= 500px) */
  isCompactLandscape: boolean;
  /** Detecta abertura do teclado virtual no iOS/mobile via visualViewport */
  keyboardOpen: boolean;
}

export const DESKTOP_MIN_WIDTH = 1024;

export function detectIsIos(ua?: string, platform?: string, maxTouchPoints?: number): boolean {
  if (typeof navigator === 'undefined' && !ua) return false;
  const resolvedUa = ua ?? navigator.userAgent ?? '';
  const resolvedPlatform = platform ?? navigator.platform ?? '';
  const resolvedTouch = maxTouchPoints ?? navigator.maxTouchPoints ?? 0;

  if (/iPhone|iPad|iPod/i.test(resolvedUa)) return true;
  // iPadOS 13+ se identifica como MacIntel com suporte multi-toque
  if (resolvedPlatform === 'MacIntel' && resolvedTouch > 1) return true;
  return false;
}

export function detectIsSafari(ua?: string): boolean {
  if (typeof navigator === 'undefined' && !ua) return false;
  const resolvedUa = ua ?? navigator.userAgent ?? '';
  return (
    /Safari/i.test(resolvedUa) &&
    !/Chrome|CriOS|FxiOS|EdgiOS|Edg|OPR|OPiOS|Android/i.test(resolvedUa)
  );
}

export function detectIsTouch(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const touchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints ?? 0 : 0;
  return coarsePointer || touchPoints > 0 || 'ontouchstart' in window;
}

export function resolveBreakpoint(width: number): ViewportBreakpoint {
  if (width < 375) return 'xs';
  if (width < 640) return 'sm';
  if (width < 1024) return 'md';
  if (width < 1280) return 'lg';
  if (width < 1536) return 'xl';
  return '2xl';
}

export function computeDeviceLayout(overrides?: {
  width?: number;
  height?: number;
  visualHeight?: number;
  ua?: string;
  platform?: string;
  maxTouchPoints?: number;
  isTouch?: boolean;
}): DeviceLayoutState {
  const width =
    overrides?.width ?? (typeof window !== 'undefined' ? window.innerWidth : DESKTOP_MIN_WIDTH);
  const height =
    overrides?.height ?? (typeof window !== 'undefined' ? window.innerHeight : 768);
  const visualHeight =
    overrides?.visualHeight ??
    (typeof window !== 'undefined' && window.visualViewport
      ? window.visualViewport.height
      : height);

  const isIos = detectIsIos(overrides?.ua, overrides?.platform, overrides?.maxTouchPoints);
  const isSafari = detectIsSafari(overrides?.ua);
  const isTouch = overrides?.isTouch ?? (isIos || detectIsTouch());

  const orientation: ViewportOrientation = width > height ? 'landscape' : 'portrait';
  const breakpoint = resolveBreakpoint(width);

  // Dispositivos móveis em paisagem (ex.: iPhone 15 Pro Max horizontal 932x430)
  // mantêm o modo mobile otimizado para toque mesmo em larguras intermediárias.
  const isCompactLandscape = orientation === 'landscape' && height <= 500 && width < 1024;
  const isTouchPhoneLandscape = isTouch && orientation === 'landscape' && height < 520;

  const isDesktop = width >= DESKTOP_MIN_WIDTH && !isTouchPhoneLandscape;
  const experience: LayoutExperience = isDesktop ? 'desktop' : 'mobile';
  const isSmallPhone = width < 380;
  const isTablet = !isDesktop && width >= 640 && height >= 500;

  // Detecta teclado virtual aberto em dispositivos touch quando a viewport visual encolhe > 140px
  const keyboardOpen =
    !isDesktop && isTouch && height > 0 && height - visualHeight > 140;

  return {
    width,
    height,
    breakpoint,
    experience,
    isDesktop,
    isMobile: !isDesktop,
    isTablet,
    isSmallPhone,
    isIos,
    isSafari,
    isTouch,
    orientation,
    isCompactLandscape,
    keyboardOpen,
  };
}

/**
 * Hook reativo que identifica automaticamente o dispositivo (Desktop vs iPhone/Mobile),
 * orientação (vertical/horizontal), características do Safari iOS e abertura do teclado virtual.
 * Reage em tempo real ao redimensionar a janela ou girar o aparelho.
 */
export function useDeviceLayout(): DeviceLayoutState {
  const [state, setState] = useState<DeviceLayoutState>(() => computeDeviceLayout());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleUpdate = () => {
      const next = computeDeviceLayout();
      setState((prev) => {
        if (
          prev.width === next.width &&
          prev.height === next.height &&
          prev.experience === next.experience &&
          prev.breakpoint === next.breakpoint &&
          prev.orientation === next.orientation &&
          prev.isCompactLandscape === next.isCompactLandscape &&
          prev.keyboardOpen === next.keyboardOpen &&
          prev.isIos === next.isIos &&
          prev.isSafari === next.isSafari
        ) {
          return prev;
        }
        return next;
      });
    };

    handleUpdate();
    window.addEventListener('resize', handleUpdate, { passive: true });
    window.addEventListener('orientationchange', handleUpdate, { passive: true });

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', handleUpdate, { passive: true });
    }

    return () => {
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('orientationchange', handleUpdate);
      if (vv) {
        vv.removeEventListener('resize', handleUpdate);
      }
    };
  }, []);

  return state;
}

/**
 * Sincroniza atributos semânticos no elemento <html> (data-experience, data-orientation,
 * data-ios, data-compact-landscape) para coordenação entre CSS responsivo e React.
 */
export function useSyncDocumentDeviceAttributes(layout: DeviceLayoutState): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset.experience = layout.experience;
    root.dataset.breakpoint = layout.breakpoint;
    root.dataset.orientation = layout.orientation;
    root.dataset.ios = String(layout.isIos);
    root.dataset.safari = String(layout.isSafari);
    root.dataset.compactLandscape = String(layout.isCompactLandscape);
  }, [
    layout.experience,
    layout.breakpoint,
    layout.orientation,
    layout.isIos,
    layout.isSafari,
    layout.isCompactLandscape,
  ]);
}
