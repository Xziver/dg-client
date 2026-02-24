import { create } from "zustand";

export type ConnectionState = "disconnected" | "connecting" | "connected" | "reconnecting";

interface WsState {
  connectionState: ConnectionState;
  gameId: string | null;
  reconnectAttempt: number;

  setConnectionState: (state: ConnectionState) => void;
  setGameId: (gameId: string | null) => void;
  setReconnectAttempt: (n: number) => void;
}

export const useWsStore = create<WsState>()((set) => ({
  connectionState: "disconnected",
  gameId: null,
  reconnectAttempt: 0,

  setConnectionState: (connectionState) => set({ connectionState }),
  setGameId: (gameId) => set({ gameId }),
  setReconnectAttempt: (reconnectAttempt) => set({ reconnectAttempt }),
}));
