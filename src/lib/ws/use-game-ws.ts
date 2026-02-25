import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { wsManager } from "./manager";
import { useWsStore } from "./store";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import { useGameStore } from "@/features/profile/stores/game-store";
import { queryKeys } from "@/features/profile/hooks/use-queries";
import type { EngineResult, StateChange } from "@/shared/types";

/**
 * Entity type → query key mapping for cache invalidation.
 */
function getInvalidationKeys(
  gameId: string,
  change: StateChange,
): readonly (readonly unknown[])[] {
  switch (change.entity_type) {
    case "ghost":
    case "patient":
      return [
        queryKeys.activeCharacter(gameId),
        queryKeys.characters(gameId),
      ];
    case "game":
      return [queryKeys.gameDetail(gameId)];
    case "game_player":
      return [
        queryKeys.gameDetail(gameId),
        queryKeys.activeCharacter(gameId),
      ];
    default:
      return [];
  }
}

/**
 * Event type → query key fallback mapping.
 * Used when state_changes is empty to still invalidate relevant caches.
 */
const EVENT_TYPE_INVALIDATION: Record<string, readonly string[]> = {
  attribute_set: ["ghost"],
  buff_add: ["ghost"],
  buff_remove: ["ghost"],
  ability_add: ["ghost"],
  item_grant: ["patient"],
};

function getEventTypeFallbackKeys(
  gameId: string,
  eventType: string,
): readonly (readonly unknown[])[] {
  const entityTypes = EVENT_TYPE_INVALIDATION[eventType];
  if (!entityTypes) return [];

  const keys: (readonly unknown[])[] = [];
  for (const entityType of entityTypes) {
    if (entityType === "ghost" || entityType === "patient") {
      keys.push(queryKeys.activeCharacter(gameId));
      keys.push(queryKeys.characters(gameId));
    }
  }
  return keys;
}

/**
 * Hook: connect WebSocket when a game is active, disconnect on cleanup.
 * Automatically invalidates TanStack Query caches based on state_changes.
 *
 * Place this once in ProtectedLayout or a top-level provider.
 */
export function useGameWebSocket(): void {
  const queryClient = useQueryClient();
  const token = useAuthStore((s) => s.token);
  const gameId = useGameStore((s) => s.activeGameId);
  const connectionState = useWsStore((s) => s.connectionState);
  const prevConnectionState = useRef(connectionState);

  // Connect / disconnect when gameId or token changes
  useEffect(() => {
    if (gameId && token) {
      wsManager.connect(gameId, token);
    } else {
      wsManager.disconnect();
    }

    return () => {
      wsManager.disconnect();
    };
  }, [gameId, token]);

  // Register message handler for cache invalidation
  useEffect(() => {
    if (!gameId) return;

    const unsubscribe = wsManager.onMessage((result: EngineResult) => {
      if (!result.success) return;

      // Collect unique query keys to invalidate
      const keysToInvalidate = new Set<string>();

      if (result.state_changes?.length) {
        for (const change of result.state_changes) {
          const keys = getInvalidationKeys(gameId, change);
          for (const key of keys) {
            keysToInvalidate.add(JSON.stringify(key));
          }
        }
      } else {
        // Fallback: infer from event_type when state_changes is absent
        const keys = getEventTypeFallbackKeys(gameId, result.event_type);
        for (const key of keys) {
          keysToInvalidate.add(JSON.stringify(key));
        }
      }

      // Invalidate all collected keys
      for (const keyStr of keysToInvalidate) {
        const queryKey = JSON.parse(keyStr) as readonly unknown[];
        queryClient.invalidateQueries({ queryKey });
      }
    });

    return unsubscribe;
  }, [gameId, queryClient]);

  // On reconnection: invalidate all game queries to resync
  useEffect(() => {
    if (
      prevConnectionState.current === "reconnecting" &&
      connectionState === "connected" &&
      gameId
    ) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.gameDetail(gameId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.characters(gameId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.activeCharacter(gameId),
      });
    }
    prevConnectionState.current = connectionState;
  }, [connectionState, gameId, queryClient]);
}
