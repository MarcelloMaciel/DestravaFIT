import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // window.scrollTo(0, 0) evita TypeError do valor 'instant' em Safari iOS < 15.4
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  const [firstAccessOpen, setFirstAccessOpen] = useState(() => !hasAcceptedSafetyNotice());
  const [reviewSafetyOpen, setReviewSafetyOpen] = useState(false);

  const handleAcceptFirstAccess = () => {
    markSafetyNoticeAccepted();
    setFirstAccessOpen(false);
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-app)] text-[var(--text-primary)]">
      <ScrollToTop />
      <OfflineBanner />

      <main>
        <Routes>
          <Route
            path="/"
            element={<HomePage onOpenSafetyInfo={() => setReviewSafetyOpen(true)} />}
          />
          <Route path="/exercicio/:slug" element={<ExerciseDetailPage />} />
          <Route path="/plano" element={<PersonalizedPlanPage />} />
          <Route path="/treinos" element={<MyWorkoutsPage />} />
          <Route path="/treino/:workoutId/ativo" element={<ActiveWorkoutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <BottomNav />

      {/* Aviso discreto obrigatório no 1º acesso */}
      <SafetyDisclaimerModal
        open={firstAccessOpen}
        onAccept={handleAcceptFirstAccess}
      />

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
