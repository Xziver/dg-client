import { create } from "zustand";
import { persist } from "zustand/middleware";

interface GameState {
  activeGameId: string | null;
  setActiveGame: (gameId: string) => void;
  clearActiveGame: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      activeGameId: null,

      setActiveGame(gameId: string) {
        set({ activeGameId: gameId });
      },

      clearActiveGame() {
        set({ activeGameId: null });
      },
    }),
    {
      name: "dg-game",
    },
  ),
);
