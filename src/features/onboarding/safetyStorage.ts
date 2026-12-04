export const SAFETY_DISCLAIMER_KEY = 'destravafit.safety_accepted.v1';

export function hasAcceptedSafetyNotice(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(SAFETY_DISCLAIMER_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markSafetyNoticeAccepted(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAFETY_DISCLAIMER_KEY, 'true');
  } catch {
    // Ignorado
  }
}
