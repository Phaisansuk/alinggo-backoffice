import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface UserState {
  id: string;
  email: string;
  role: string;
}

interface AuthState {
  user: UserState | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: UserState, token: string) => void;
  logout: () => void;
}

// Principal Dev Note: We use Zustand's `persist` middleware to automatically
// save the auth state (user & token) to localStorage. This keeps the user
// logged in even after a page refresh, providing a seamless experience.
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => {
        // When logging out, we also clear localStorage
        set({ user: null, token: null, isAuthenticated: false });
        // Optional: redirect can be handled here or in a component
        // window.location.href = '/login';
      },
    }),
    {
      name: 'auth-storage', // Name for the localStorage item
      storage: createJSONStorage(() => localStorage), // Specify localStorage
    }
  )
);