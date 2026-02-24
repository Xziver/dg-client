import { getWsBaseUrl } from "@/lib/api/client";
import { useWsStore, type ConnectionState } from "./store";
import type { EngineResult } from "@/shared/types";

const MIN_RECONNECT_DELAY = 1000;
const MAX_RECONNECT_DELAY = 30000;
const BACKOFF_FACTOR = 2;

type MessageHandler = (result: EngineResult) => void;

/**
 * WebSocket manager with exponential backoff reconnection.
 *
 * Usage:
 *   wsManager.connect(gameId, token);
 *   wsManager.onMessage(handler);
 *   wsManager.disconnect();
 */
class WsManager {
  private ws: WebSocket | null = null;
  private gameId: string | null = null;
  private token: string | null = null;
  private handlers: Set<MessageHandler> = new Set();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private intentionalClose = false;

  /**
   * Open a WebSocket connection to the game channel.
   */
  connect(gameId: string, token: string): void {
    // If already connected to the same game, skip
    if (this.gameId === gameId && this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    // Close any existing connection first
    this.disconnectInternal(false);

    this.gameId = gameId;
    this.token = token;
    this.intentionalClose = false;

    this.setState("connecting");
    useWsStore.getState().setGameId(gameId);
    useWsStore.getState().setReconnectAttempt(0);

    this.openSocket();
  }

  /**
   * Intentionally close the WebSocket (no reconnection).
   */
  disconnect(): void {
    this.disconnectInternal(true);
    useWsStore.getState().setGameId(null);
    useWsStore.getState().setReconnectAttempt(0);
  }

  /**
   * Register a handler for incoming EngineResult messages.
   * Returns an unsubscribe function.
   */
  onMessage(handler: MessageHandler): () => void {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  /**
   * Send a JSON payload through the WebSocket.
   */
  send(data: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  // --- Private ---

  private openSocket(): void {
    const wsBase = getWsBaseUrl();
    const url = `${wsBase}/api/ws/${this.gameId}?token=${this.token}`;

    try {
      this.ws = new WebSocket(url);
    } catch {
      this.scheduleReconnect();
      return;
    }

    this.ws.onopen = () => {
      this.setState("connected");
      useWsStore.getState().setReconnectAttempt(0);
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as EngineResult;
        for (const handler of this.handlers) {
          handler(data);
        }
      } catch {
        // Ignore malformed messages
      }
    };

    this.ws.onclose = (event) => {
      if (this.intentionalClose) {
        this.setState("disconnected");
        return;
      }

      // 4001 = auth failure — don't reconnect
      if (event.code === 4001) {
        this.setState("disconnected");
        window.dispatchEvent(new CustomEvent("auth:expired"));
        return;
      }

      this.scheduleReconnect();
    };

    this.ws.onerror = () => {
      // onclose will fire after onerror, which handles reconnection
    };
  }

  private scheduleReconnect(): void {
    const attempt = useWsStore.getState().reconnectAttempt;
    const delay = Math.min(
      MIN_RECONNECT_DELAY * Math.pow(BACKOFF_FACTOR, attempt),
      MAX_RECONNECT_DELAY,
    );

    this.setState("reconnecting");
    useWsStore.getState().setReconnectAttempt(attempt + 1);

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (!this.intentionalClose && this.gameId && this.token) {
        this.openSocket();
      }
    }, delay);
  }

  private disconnectInternal(intentional: boolean): void {
    this.intentionalClose = intentional;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onclose = null;
      this.ws.onerror = null;

      if (
        this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING
      ) {
        this.ws.close(1000, "Client disconnect");
      }
      this.ws = null;
    }

    if (intentional) {
      this.gameId = null;
      this.token = null;
      this.setState("disconnected");
    }
  }

  private setState(state: ConnectionState): void {
    useWsStore.getState().setConnectionState(state);
  }
}

/** Module-level singleton */
export const wsManager = new WsManager();
