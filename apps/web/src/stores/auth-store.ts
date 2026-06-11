import type { AuthUser } from '@gadgethub/shared';
import { create } from 'zustand';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  /** True once the initial silent-refresh attempt has completed. */
  ready: boolean;
  setAuth: (user: AuthUser, accessToken: string) => void;
  clear: () => void;
  setReady: () => void;
}

/** Access token lives in memory only; sessions restore via the httpOnly refresh cookie. */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  ready: false,
  setAuth: (user, accessToken) => set({ user, accessToken, ready: true }),
  clear: () => set({ user: null, accessToken: null, ready: true }),
  setReady: () => set({ ready: true }),
}));
