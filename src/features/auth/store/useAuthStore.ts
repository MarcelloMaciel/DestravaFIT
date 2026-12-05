import { create } from 'zustand';
import type { AuthUser, UserPreferences, UserProfile } from '@/domain/models/user';
import {
  changeAccountPassword,
  checkCurrentSession,
  confirmPasswordReset,
  fetchUserAccountSnapshot,
  getActiveBackendMode,
  loginAccount,
  logoutAccount,
  persistLegacyMigration,
  persistProfilePatch,
  registerAccount,
  requestPasswordResetEmail,
  type AuthBackendMode,
  type ForgotPasswordResult,
} from '@/features/auth/services/authService';
import {
  clearLegacyLocalData,
  detectLegacyLocalDataSummary,
  readLegacyLocalData,
  type LegacyDataSummary,
} from '@/features/auth/utils/legacyLocalData';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthStoreState {
  status: AuthStatus;
  user: AuthUser | null;
  profile: UserProfile | null;
  backendMode: AuthBackendMode;
  syncError: string | null;
  legacyDataSummary: LegacyDataSummary | null;
  legacyBannerDismissed: boolean;

  initializeSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    fullName: string;
    email: string;
    password: string;
    acceptedTerms: boolean;
  }) => Promise<{ requiresEmailConfirmation: boolean }>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<ForgotPasswordResult>;
  resetPassword: (input: { token?: string; newPassword: string }) => Promise<string>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<string>;
  updateProfile: (
    patch: Partial<{
      fullName: string;
      fitnessGoal: string;
      experienceLevel: UserProfile['experienceLevel'];
      priorityMuscles: UserProfile['priorityMuscles'];
      preferences: Partial<UserPreferences>;
    }>,
  ) => Promise<void>;
  refreshAccountData: () => Promise<void>;
  importLegacyDataToCurrentAccount: () => Promise<string>;
  dismissLegacyBanner: (discardLocalData?: boolean) => void;
}

async function hydrateAuthenticatedAccount(user: AuthUser, fallbackProfile: UserProfile | null) {
  const snapshot = await fetchUserAccountSnapshot(user);
  useWorkoutStore.getState().hydrateForUser(user.id, snapshot);
  const legacy = detectLegacyLocalDataSummary();
  return {
    profile: snapshot.profile ?? fallbackProfile,
    legacyDataSummary: legacy,
  };
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  status: 'loading',
  user: null,
  profile: null,
  backendMode: getActiveBackendMode(),
  syncError: null,
  legacyDataSummary: null,
  legacyBannerDismissed: false,

  initializeSession: async () => {
    set({ status: 'loading', backendMode: getActiveBackendMode(), syncError: null });
    try {
      const session = await checkCurrentSession();
      if (!session) {
        useWorkoutStore.getState().resetForLogout();
        set({
          status: 'unauthenticated',
          user: null,
          profile: null,
          legacyDataSummary: null,
        });
        return;
      }

      const { profile, legacyDataSummary } = await hydrateAuthenticatedAccount(
        session.user,
        session.profile,
      );

      set({
        status: 'authenticated',
        user: {
          ...session.user,
          fullName: profile?.fullName || session.user.fullName,
        },
        profile,
        legacyDataSummary,
        legacyBannerDismissed: false,
      });
    } catch (err) {
      useWorkoutStore.getState().resetForLogout();
      set({
        status: 'unauthenticated',
        user: null,
        profile: null,
        syncError: err instanceof Error ? err.message : 'Erro ao restaurar sessão.',
      });
    }
  },

  login: async (email, password) => {
    // Limpa qualquer resquício em memória antes de autenticar nova conta
    useWorkoutStore.getState().resetForLogout();
    const res = await loginAccount(email, password);
    const { profile, legacyDataSummary } = await hydrateAuthenticatedAccount(
      res.user,
      res.profile,
    );
    set({
      status: 'authenticated',
      user: {
        ...res.user,
        fullName: profile?.fullName || res.user.fullName,
      },
      profile,
      syncError: null,
      legacyDataSummary,
      legacyBannerDismissed: false,
    });
  },

  register: async (input) => {
    useWorkoutStore.getState().resetForLogout();
    const res = await registerAccount(input);
    if (res.requiresEmailConfirmation) {
      set({ status: 'unauthenticated', user: null, profile: null });
      return { requiresEmailConfirmation: true };
    }

    const { profile, legacyDataSummary } = await hydrateAuthenticatedAccount(
      res.user,
      res.profile,
    );
    set({
      status: 'authenticated',
      user: {
        ...res.user,
        fullName: profile?.fullName || res.user.fullName,
      },
      profile,
      syncError: null,
      legacyDataSummary,
      legacyBannerDismissed: false,
    });
    return { requiresEmailConfirmation: false };
  },

  logout: async () => {
    try {
      await logoutAccount();
    } finally {
      // Isolamento absoluto: limpa 100% dos dados da conta atual da memória imediatamente
      useWorkoutStore.getState().resetForLogout();
      set({
        status: 'unauthenticated',
        user: null,
        profile: null,
        syncError: null,
        legacyDataSummary: null,
        legacyBannerDismissed: false,
      });
    }
  },

  requestPasswordReset: async (email) => {
    return requestPasswordResetEmail(email);
  },

  resetPassword: async (input) => {
    const res = await confirmPasswordReset(input);
    return res.message;
  },

  changePassword: async (currentPassword, newPassword) => {
    const res = await changeAccountPassword(currentPassword, newPassword);
    return res.message;
  },

  updateProfile: async (patch) => {
    const user = get().user;
    if (!user) return;
    const updated = await persistProfilePatch(user.id, patch);
    if (updated) {
      set({
        profile: updated,
        user: {
          ...user,
          fullName: updated.fullName,
        },
      });
    }
  },

  refreshAccountData: async () => {
    const user = get().user;
    if (!user) return;
    const { profile } = await hydrateAuthenticatedAccount(user, get().profile);
    set({
      profile,
      user: {
        ...user,
        fullName: profile?.fullName || user.fullName,
      },
    });
  },

  importLegacyDataToCurrentAccount: async () => {
    const user = get().user;
    if (!user) throw new Error('Faça login para importar dados.');
    const payload = readLegacyLocalData();
    const res = await persistLegacyMigration(user, payload);
    clearLegacyLocalData();
    useWorkoutStore.getState().hydrateForUser(user.id, res.snapshot);
    set({
      profile: res.snapshot.profile ?? get().profile,
      legacyDataSummary: null,
      legacyBannerDismissed: true,
    });
    return `Importação concluída: ${res.importedWorkouts} ficha(s), ${res.importedHistory} treino(s) no histórico, ${res.importedFavorites} favorito(s)${res.importedPlan ? ' e 1 plano personalizado' : ''}.`;
  },

  dismissLegacyBanner: (discardLocalData = false) => {
    if (discardLocalData) {
      clearLegacyLocalData();
      set({ legacyDataSummary: null, legacyBannerDismissed: true });
      return;
    }
    set({ legacyBannerDismissed: true });
  },
}));
