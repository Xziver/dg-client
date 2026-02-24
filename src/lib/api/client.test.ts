import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { request, ApiError, getBaseUrl, setBaseUrl } from "./client";

// Mock fetch globally
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

// Mock localStorage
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

// Mock CustomEvent + dispatchEvent
vi.stubGlobal("CustomEvent", class CustomEvent extends Event {
  detail: unknown;
  constructor(type: string, opts?: { detail?: unknown }) {
    super(type);
    this.detail = opts?.detail;
  }
});
const dispatchSpy = vi.fn();
vi.stubGlobal("dispatchEvent", dispatchSpy);
window.dispatchEvent = dispatchSpy;

describe("API Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.keys(store).forEach((k) => delete store[k]);
    setBaseUrl("http://localhost:8000");
  });

  afterEach(() => {
    setBaseUrl("http://localhost:8000");
  });

  describe("getBaseUrl / setBaseUrl", () => {
    it("returns default base URL", () => {
      expect(getBaseUrl()).toBe("http://localhost:8000");
    });

    it("returns runtime override when set", () => {
      setBaseUrl("http://192.168.1.100:8080");
      expect(getBaseUrl()).toBe("http://192.168.1.100:8080");
    });
  });

  describe("request()", () => {
    it("sends GET request with correct headers", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: "test" }),
      });

      const result = await request<{ data: string }>("/api/test");

      expect(mockFetch).toHaveBeenCalledWith("http://localhost:8000/api/test", {
        headers: { "Content-Type": "application/json" },
      });
      expect(result).toEqual({ data: "test" });
    });

    it("injects Authorization header when token exists", async () => {
      // Simulate stored auth token
      store["dg-auth"] = JSON.stringify({
        state: { token: "my-jwt-token" },
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
      });

      await request("/api/test");

      const calledHeaders = mockFetch.mock.calls[0]![1].headers;
      expect(calledHeaders["Authorization"]).toBe("Bearer my-jwt-token");
    });

    it("does not inject Authorization when no token", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
      });

      await request("/api/test");

      const calledHeaders = mockFetch.mock.calls[0]![1].headers;
      expect(calledHeaders["Authorization"]).toBeUndefined();
    });

    it("throws ApiError on non-ok responses", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: "Not Found",
        json: () => Promise.resolve({ detail: "Not found" }),
      });

      try {
        await request("/api/missing");
        expect.fail("Should have thrown");
      } catch (err) {
        expect(err).toBeInstanceOf(ApiError);
        expect((err as ApiError).status).toBe(404);
        expect((err as ApiError).statusText).toBe("Not Found");
      }
    });

    it("clears auth and dispatches event on 401", async () => {
      store["dg-auth"] = JSON.stringify({ state: { token: "expired" } });

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: "Unauthorized",
        json: () => Promise.resolve({ detail: "Token expired" }),
      });

      await expect(request("/api/protected")).rejects.toThrow(ApiError);
      expect(store["dg-auth"]).toBeUndefined();
      expect(dispatchSpy).toHaveBeenCalledWith(expect.any(CustomEvent));
    });

    it("handles 204 No Content", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
      });

      const result = await request("/api/delete");
      expect(result).toBeUndefined();
    });
  });
});
