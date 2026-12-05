import { useEffect, useState, type ReactNode } from 'react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { syncNativeStatusBar } from '@/shared/platform/nativeBridge';
import { ThemeContext, type ThemeMode } from './themeContext';

const STORAGE_KEY = 'destravafit.theme.v1';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Fallback para claro de alto contraste (ideal sob luz forte de academia)
  }
  return 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const profileTheme = useAuthStore((s) => s.profile?.preferences.theme);
  const authStatus = useAuthStore((s) => s.status);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  // Aplica a preferência individual de tema da conta autenticada ao fazer login/trocar de conta
  useEffect(() => {
    if (authStatus === 'authenticated' && (profileTheme === 'light' || profileTheme === 'dark')) {
      setThemeState(profileTheme);
    }
  }, [authStatus, profileTheme]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Sincroniza cor da barra de status no Safari iOS e Chrome Android com o tema escolhido manualmente
    const themeColor = theme === 'dark' ? '#0B1120' : '#F8FAFC';
    let meta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"][data-dynamic="true"]',
    );
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.setAttribute('data-dynamic', 'true');
      document.head.appendChild(meta);
    }
    meta.content = themeColor;

    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignorado em modo privado restrito
    }

    void syncNativeStatusBar(theme);
  }, [theme]);

  const setTheme = (next: ThemeMode) => {
    setThemeState(next);
    if (useAuthStore.getState().status === 'authenticated') {
      void updateProfile({ preferences: { theme: next } }).catch(() => {});
    }
  };

  const toggleTheme = () => {
    const next: ThemeMode = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
