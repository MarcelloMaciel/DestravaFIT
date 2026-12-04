import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';

let wakeLockSentinel: WakeLockSentinel | null = null;

export function isNativeIos(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios';
}

export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

/**
 * Feedback tátil seguro: usa Capacitor Haptics no iOS nativo e navigator.vibrate na Web/Android.
 */
export async function triggerHapticTap(): Promise<void> {
  try {
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style: ImpactStyle.Light });
      return;
    }
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
  } catch {
    // Falha silenciosa em plataformas sem suporte tátil
  }
}

export async function triggerHapticSuccess(): Promise<void> {
  try {
    if (Capacitor.isNativePlatform()) {
      await Haptics.notification({ type: NotificationType.Success });
      return;
    }
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([40, 60, 40]);
    }
  } catch {
    // Falha silenciosa
  }
}

export async function syncNativeStatusBar(theme: 'light' | 'dark'): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setStyle({
      style: theme === 'dark' ? Style.Dark : Style.Light,
    });
  } catch {
    // Ignorado fora do container nativo
  }
}

/**
 * Mantém a tela acesa durante o Modo Treino (Screen Wake Lock API) com liberação segura.
 */
export async function requestScreenWakeLock(): Promise<boolean> {
  try {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
      return false;
    }
    if (wakeLockSentinel && !wakeLockSentinel.released) {
      return true;
    }
    wakeLockSentinel = await navigator.wakeLock.request('screen');
    return true;
  } catch {
    return false;
  }
}

export async function releaseScreenWakeLock(): Promise<void> {
  try {
    if (wakeLockSentinel && !wakeLockSentinel.released) {
      await wakeLockSentinel.release();
    }
  } catch {
    // Ignorado
  } finally {
    wakeLockSentinel = null;
  }
}

/**
 * Detecta se o usuário está no Safari do iOS fora do modo PWA standalone,
 * para exibir a dica discreta de "Adicionar à Tela de Início".
 */
export function isIosSafariNotInstalled(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (Capacitor.isNativePlatform()) return false;

  const ua = navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  return isIos && isSafari && !isStandalone;
}
