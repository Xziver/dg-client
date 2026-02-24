import { get, post, put, del } from "./client";
import type {
  ListGamesResponse,
  GameDetailResponse,
  ListCharactersResponse,
  PatientDetailResponse,
  ActiveCharacterResponse,
  CreatePatientResponse,
  UpdatePatientResponse,
  SwitchCharacterResponse,
  DeletePatientResponse,
  ListSessionsResponse,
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

  listSessions(gameId: string): Promise<ListSessionsResponse> {
    return get<ListSessionsResponse>(`/api/games/${gameId}/sessions`);
  },
};

export const charactersApi = {
  listCharacters(
    gameId: string,
    options?: { name?: string; all?: boolean },
  ): Promise<ListCharactersResponse> {
    const params = new URLSearchParams();
    if (options?.name) params.set("name", options.name);
    if (options?.all) params.set("all", "true");
    const qs = params.toString() ? `?${params.toString()}` : "";
    return get<ListCharactersResponse>(
      `/api/games/${gameId}/characters${qs}`,
    );
  },

  getActiveCharacter(gameId: string): Promise<ActiveCharacterResponse> {
    return get<ActiveCharacterResponse>(
      `/api/games/${gameId}/characters/active`,
    );
  },

  getCharacter(
    gameId: string,
    patientId: string,
  ): Promise<PatientDetailResponse> {
    return get<PatientDetailResponse>(
      `/api/games/${gameId}/characters/${patientId}`,
    );
  },

  createPatient(
    gameId: string,
    data: Record<string, unknown>,
  ): Promise<CreatePatientResponse> {
    return post<CreatePatientResponse>(
      `/api/games/${gameId}/characters/patients`,
      data,
    );
  },

  updatePatient(
    gameId: string,
    patientId: string,
    data: Record<string, unknown>,
  ): Promise<UpdatePatientResponse> {
    return put<UpdatePatientResponse>(
      `/api/games/${gameId}/characters/${patientId}`,
      data,
    );
  },

  switchActive(
    gameId: string,
    patientId: string,
  ): Promise<SwitchCharacterResponse> {
    return put<SwitchCharacterResponse>(
      `/api/games/${gameId}/characters/active`,
      { patient_id: patientId },
    );
  },

  deletePatient(
    gameId: string,
    patientId: string,
  ): Promise<DeletePatientResponse> {
    return del<DeletePatientResponse>(
      `/api/games/${gameId}/characters/${patientId}`,
    );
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
  listInventory(gameId: string, patientId: string): Promise<unknown> {
    return get(`/api/games/${gameId}/items/inventory/${patientId}`);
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
