import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authApi } from "@/lib/api";

interface AuthUser {
  id: string;
  username: string;
  email: string | null;
  role: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;

  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  checkExpiry: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,

      async login(username: string, password: string) {
        const response = await authApi.loginByPassword(username, password);
        set({
          token: response.access_token,
          isAuthenticated: true,
        });
        // Fetch user profile after login
        await get().fetchUser();
      },

      logout() {
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        });
      },

      async fetchUser() {
        try {
          const profile = await authApi.getMe();
          set({
            user: {
              id: profile.id,
              username: profile.username,
              email: profile.email,
              role: profile.role,
            },
          });
        } catch {
          // If fetching user fails, clear auth
          get().logout();
        }
      },

      checkExpiry() {
        const { token } = get();
        if (!token) return false;
        try {
          // Decode JWT payload to check expiry
          const payload = JSON.parse(atob(token.split(".")[1]!));
          const exp = payload.exp * 1000; // Convert to ms
          if (Date.now() > exp) {
            get().logout();
            return false;
          }
          return true;
        } catch {
          get().logout();
          return false;
        }
      },
    }),
    {
      name: "dg-auth",
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

// Listen for auth:expired events from the API client
if (typeof window !== "undefined") {
  window.addEventListener("auth:expired", () => {
    useAuthStore.getState().logout();
  });
}
