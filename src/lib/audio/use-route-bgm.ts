import { useEffect } from "react";
import { useMatches } from "@tanstack/react-router";
import { audioEngine } from "./engine";

/**
 * Hook: automatically switch BGM track based on the current route.
 * Place once in the App root or ProtectedLayout.
 */
export function useRouteBgm(): void {
  const matches = useMatches();
  const currentPath =
    matches.length > 0 ? matches[matches.length - 1]!.pathname : "/";

  useEffect(() => {
    audioEngine.switchToRoute(currentPath);
  }, [currentPath]);
}
