import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AudioState {
  muted: boolean;
  volume: number;
  currentTrack: string | null;
  setMuted: (muted: boolean) => void;
  toggleMute: () => void;
  setVolume: (volume: number) => void;
  setCurrentTrack: (track: string | null) => void;
}

export const useAudioStore = create<AudioState>()(
  persist(
    (set) => ({
      muted: false,
      volume: 0.5,
      currentTrack: null,
      setMuted: (muted) => set({ muted }),
      toggleMute: () => set((s) => ({ muted: !s.muted })),
      setVolume: (volume) => set({ volume }),
      setCurrentTrack: (currentTrack) => set({ currentTrack }),
    }),
    {
      name: "dg-audio",
      partialize: (s) => ({ muted: s.muted, volume: s.volume }),
    },
  ),
);
