import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      utilisateur: null,

      connecter: (token, utilisateur) => set({ token, utilisateur }),

      deconnecter: () => set({ token: null, utilisateur: null }),

      estConnecte: () => {
        const state = useAuthStore.getState();
        return !!state.token;
      },
    }),
    {
      name: 'taskcanvas-auth', // clé utilisée dans le localStorage
    }
  )
);