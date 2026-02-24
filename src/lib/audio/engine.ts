import { Howl } from "howler";
import { useAudioStore } from "./store";

/**
 * Route → audio track mapping.
 * Audio files must exist in public/audio/.
 */
const TRACK_MAP: Record<string, string> = {
  "/login": "/audio/Initial.wav",
  "/": "/audio/Initial.wav",
  "/profile": "/audio/Initial.wav",
  "/profile/new": "/audio/Medical.wav",
  "/character": "/audio/Ghost.wav",
  "/background": "/audio/Initial.wav",
  "/timeline": "/audio/Initial.wav",
  "/credits": "/audio/Initial.wav",
};

const FADE_DURATION = 800;

class AudioEngine {
  private current: Howl | null = null;
  private currentSrc: string | null = null;

  /**
   * Get the track URL for a given route path.
   */
  getTrackForRoute(path: string): string | null {
    // Exact match first, then prefix match
    if (TRACK_MAP[path]) return TRACK_MAP[path]!;
    // Check prefix matches (e.g. /profile/new → /profile)
    const sorted = Object.keys(TRACK_MAP).sort(
      (a, b) => b.length - a.length,
    );
    for (const key of sorted) {
      if (path.startsWith(key)) return TRACK_MAP[key]!;
    }
    return null;
  }

  /**
   * Play a track with crossfade. If the same track is already playing, do nothing.
   */
  play(src: string): void {
    if (this.currentSrc === src && this.current?.playing()) {
      return;
    }

    const { muted, volume } = useAudioStore.getState();

    // Fade out current
    if (this.current) {
      const old = this.current;
      old.fade(old.volume(), 0, FADE_DURATION);
      old.once("fade", () => {
        old.stop();
        old.unload();
      });
    }

    // Create new track
    const howl = new Howl({
      src: [src],
      loop: true,
      volume: 0,
      html5: true,
    });

    howl.mute(muted);
    howl.play();
    howl.fade(0, volume, FADE_DURATION);

    this.current = howl;
    this.currentSrc = src;
    useAudioStore.getState().setCurrentTrack(src);
  }

  /**
   * Stop playback and unload.
   */
  stop(): void {
    if (this.current) {
      this.current.fade(this.current.volume(), 0, FADE_DURATION / 2);
      this.current.once("fade", () => {
        this.current?.stop();
        this.current?.unload();
        this.current = null;
        this.currentSrc = null;
        useAudioStore.getState().setCurrentTrack(null);
      });
    }
  }

  /**
   * Set muted state.
   */
  setMuted(muted: boolean): void {
    this.current?.mute(muted);
    useAudioStore.getState().setMuted(muted);
  }

  /**
   * Set volume (0–1).
   */
  setVolume(volume: number): void {
    this.current?.volume(volume);
    useAudioStore.getState().setVolume(volume);
  }

  /**
   * Switch track based on current route.
   */
  switchToRoute(path: string): void {
    const track = this.getTrackForRoute(path);
    if (track) {
      this.play(track);
    } else {
      this.stop();
    }
  }
}

/** Module-level singleton */
export const audioEngine = new AudioEngine();
