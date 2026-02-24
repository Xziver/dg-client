import { get, post, put, del } from "./client";
import type {
  ListGamesResponse,
  GameDetailResponse,
} from "@/shared/types";

export const gamesApi = {
  listGames(): Promise<ListGamesResponse> {
    return get<ListGamesResponse>("/api/games");
  },

  getGame(gameId: string): Promise<GameDetailResponse> {
    return get<GameDetailResponse>(`/api/games/${gameId}`);
  },

  createGame(name: string): Promise<GameDetailResponse> {
    return post<GameDetailResponse>("/api/games", { name });
  },

  updateGame(
    gameId: string,
    data: { name?: string; status?: string },
  ): Promise<GameDetailResponse> {
    return put<GameDetailResponse>(`/api/games/${gameId}`, data);
  },

  addPlayer(gameId: string, userId: string, role: string): Promise<unknown> {
    return post(`/api/games/${gameId}/players`, { user_id: userId, role });
  },

  getTimeline(gameId: string, limit?: number): Promise<unknown> {
    const params = limit ? `?limit=${limit}` : "";
    return get(`/api/games/${gameId}/timeline${params}`);
  },
};

export const sessionsApi = {
  getSession(sessionId: string): Promise<unknown> {
    return get(`/api/sessions/${sessionId}`);
  },

  getTimeline(sessionId: string, limit?: number): Promise<unknown> {
    const params = limit ? `?limit=${limit}` : "";
    return get(`/api/sessions/${sessionId}/timeline${params}`);
  },
};

export const charactersApi = {
  listCharacters(
    gameId: string,
    options?: { name?: string; all?: boolean },
  ): Promise<unknown> {
    const params = new URLSearchParams();
    if (options?.name) params.set("name", options.name);
    if (options?.all) params.set("all", "true");
    const qs = params.toString() ? `?${params.toString()}` : "";
    return get(`/api/games/${gameId}/characters${qs}`);
  },

  getActiveCharacter(gameId: string): Promise<unknown> {
    return get(`/api/games/${gameId}/characters/active`);
  },

  getCharacter(characterId: string): Promise<unknown> {
    return get(`/api/characters/${characterId}`);
  },

  createPatient(gameId: string, data: Record<string, unknown>): Promise<unknown> {
    return post(`/api/games/${gameId}/characters/patients`, data);
  },

  switchActive(gameId: string, patientId: string): Promise<unknown> {
    return put(`/api/games/${gameId}/characters/active`, {
      patient_id: patientId,
    });
  },

  deletePatient(characterId: string): Promise<unknown> {
    return del(`/api/characters/${characterId}`);
  },
};

export const regionsApi = {
  listRegions(gameId: string): Promise<unknown> {
    return get(`/api/games/${gameId}/regions`);
  },

  listLocations(gameId: string, regionId: string): Promise<unknown> {
    return get(`/api/games/${gameId}/regions/${regionId}/locations`);
  },
};

export const itemsApi = {
  listDefinitions(gameId: string): Promise<unknown> {
    return get(`/api/games/${gameId}/items`);
  },

  listInventory(gameId: string): Promise<unknown> {
    return get(`/api/games/${gameId}/items/inventory`);
  },
};

export const communicationsApi = {
  listPending(gameId: string): Promise<unknown> {
    return get(`/api/games/${gameId}/communications/pending`);
  },
};

export const eventsApi = {
  submit(event: Record<string, unknown>): Promise<unknown> {
    return post("/api/events", event);
  },
};
