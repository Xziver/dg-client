import { describe, it, expect, vi, beforeEach } from "vitest";
import { useAuthStore } from "./auth-store";

// Mock the authApi module
vi.mock("@/lib/api", () => ({
  authApi: {
    loginByPassword: vi.fn(),
    getMe: vi.fn(),
  },
}));

// Mock localStorage for zustand persist
const store: Record<string, string> = {};
vi.stubGlobal("localStorage", {
  getItem: (key: string) => store[key] ?? null,
  setItem: (key: string, value: string) => {
    store[key] = value;
  },
  removeItem: (key: string) => {
    delete store[key];
  },
});

vi.stubGlobal("CustomEvent", class CustomEvent extends Event {
  detail: unknown;
  constructor(type: string, opts?: { detail?: unknown }) {
    super(type);
    this.detail = opts?.detail;
  }
});

describe("Auth Store", () => {
  beforeEach(() => {
    // Reset store state
    useAuthStore.setState({
      token: null,
      user: null,
      isAuthenticated: false,
    });
    Object.keys(store).forEach((k) => delete store[k]);
  });

  describe("initial state", () => {
    it("starts unauthenticated", () => {
      const state = useAuthStore.getState();
      expect(state.token).toBeNull();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe("logout", () => {
    it("clears all auth state", () => {
      useAuthStore.setState({
        token: "test-token",
        user: { id: "1", username: "test", role: "player" },
        isAuthenticated: true,
      });

      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.token).toBeNull();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe("checkExpiry", () => {
    it("returns false when no token", () => {
      const result = useAuthStore.getState().checkExpiry();
      expect(result).toBe(false);
    });

    it("returns true for valid unexpired token", () => {
      // Create a JWT with expiry 1 hour from now
      const payload = { exp: Math.floor(Date.now() / 1000) + 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const fakeToken = `header.${encodedPayload}.signature`;

      useAuthStore.setState({
        token: fakeToken,
        isAuthenticated: true,
      });

      const result = useAuthStore.getState().checkExpiry();
      expect(result).toBe(true);
    });

    it("returns false and logs out for expired token", () => {
      // Create a JWT that expired 1 hour ago
      const payload = { exp: Math.floor(Date.now() / 1000) - 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const fakeToken = `header.${encodedPayload}.signature`;

      useAuthStore.setState({
        token: fakeToken,
        isAuthenticated: true,
        user: { id: "1", username: "test", role: "player" },
      });

      const result = useAuthStore.getState().checkExpiry();
      expect(result).toBe(false);

      // Should have logged out
      const state = useAuthStore.getState();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });

    it("returns false for malformed token", () => {
      useAuthStore.setState({
        token: "not-a-jwt",
        isAuthenticated: true,
      });

      const result = useAuthStore.getState().checkExpiry();
      expect(result).toBe(false);
    });
  });
});
