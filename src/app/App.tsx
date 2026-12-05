import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { LegacyMigrationBanner } from '@/features/auth/components/LegacyMigrationBanner';
import { ProtectedRoute, PublicOnlyRoute } from '@/features/auth/components/ProtectedRoute';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { ProfilePage } from '@/features/auth/pages/ProfilePage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { ExerciseDetailPage } from '@/features/exercises/pages/ExerciseDetailPage';
import { HomePage } from '@/features/exercises/pages/HomePage';
import { SafetyDisclaimerModal } from '@/features/onboarding/SafetyDisclaimerModal';
import {
  hasAcceptedSafetyNotice,
  markSafetyNoticeAccepted,
} from '@/features/onboarding/safetyStorage';
import { PersonalizedPlanPage } from '@/features/planner/pages/PersonalizedPlanPage';
import { ActiveWorkoutPage } from '@/features/workouts/pages/ActiveWorkoutPage';
import { MyWorkoutsPage } from '@/features/workouts/pages/MyWorkoutsPage';
import { AppErrorBoundary } from '@/shared/components/AppErrorBoundary';
import { BottomNav } from '@/shared/components/BottomNav';
import { OfflineBanner } from '@/shared/components/OfflineBanner';
import { getSupabaseClient, isSupabaseConfigured } from '@/shared/platform/supabaseClient';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // window.scrollTo(0, 0) evita TypeError do valor 'instant' em Safari iOS < 15.4
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  const authStatus = useAuthStore((s) => s.status);
  const profile = useAuthStore((s) => s.profile);
  const initializeSession = useAuthStore((s) => s.initializeSession);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [reviewSafetyOpen, setReviewSafetyOpen] = useState(false);
  const [localSafetyDismissed, setLocalSafetyDismissed] = useState(false);

  // Restaura sessão real com o servidor/Supabase na inicialização
  useEffect(() => {
    if (useAuthStore.getState().status === 'loading') {
      void initializeSession();
    }

    if (isSupabaseConfigured()) {
      const client = getSupabaseClient();
      if (!client) return;
      const { data: sub } = client.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') {
          void useAuthStore.getState().logout();
        } else if (event === 'TOKEN_REFRESHED') {
          void useAuthStore.getState().refreshAccountData();
        }
      });
      return () => sub.subscription.unsubscribe();
    }
  }, [initializeSession]);

  // Reinicia flag efêmera ao trocar de conta
  useEffect(() => {
    setLocalSafetyDismissed(false);
  }, [profile?.userId]);

  const safetyAlreadyAccepted = Boolean(
    profile?.preferences.safetyNoticeAccepted || hasAcceptedSafetyNotice(),
  );
  const firstAccessOpen =
    authStatus === 'authenticated' && !safetyAlreadyAccepted && !localSafetyDismissed;

  const handleAcceptFirstAccess = () => {
    markSafetyNoticeAccepted();
    setLocalSafetyDismissed(true);
    void updateProfile({ preferences: { safetyNoticeAccepted: true } }).catch(() => {});
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-app)] text-[var(--text-primary)]">
      <ScrollToTop />
      <OfflineBanner />
      {authStatus === 'authenticated' && <LegacyMigrationBanner />}

      <main>
        <Routes>
          {/* Rotas públicas de autenticação */}
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/cadastro"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/recuperar-senha"
            element={
              <PublicOnlyRoute>
                <ForgotPasswordPage />
              </PublicOnlyRoute>
            }
          />
          <Route path="/redefinir-senha" element={<ResetPasswordPage />} />

          {/* Rotas privadas protegidas por sessão real */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomePage onOpenSafetyInfo={() => setReviewSafetyOpen(true)} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/exercicio/:slug"
            element={
              <ProtectedRoute>
                <ExerciseDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/plano"
            element={
              <ProtectedRoute>
                <PersonalizedPlanPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/treinos"
            element={
              <ProtectedRoute>
                <MyWorkoutsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/treino/:workoutId/ativo"
            element={
              <ProtectedRoute>
                <ActiveWorkoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <ProfilePage onOpenSafetyInfo={() => setReviewSafetyOpen(true)} />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={
              <Navigate to={authStatus === 'authenticated' ? '/' : '/login'} replace />
            }
          />
        </Routes>
      </main>

      <BottomNav />

      {/* Aviso discreto obrigatório no 1º acesso da conta */}
      <SafetyDisclaimerModal open={firstAccessOpen} onAccept={handleAcceptFirstAccess} />

      {/* Consulta manual posterior pelo ícone de informação */}
      <SafetyDisclaimerModal
        open={reviewSafetyOpen}
        onAccept={() => setReviewSafetyOpen(false)}
        readOnlyReview
      />
    </div>
  );
}

export function App() {
  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ThemeProvider>
    </AppErrorBoundary>
  );
}

export default App;
