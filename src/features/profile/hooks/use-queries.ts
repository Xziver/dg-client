import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gamesApi, charactersApi } from "@/lib/api";

export const queryKeys = {
  games: ["games"] as const,
  gameDetail: (gameId: string) => ["games", gameId] as const,
  characters: (gameId: string) => ["games", gameId, "characters"] as const,
  activeCharacter: (gameId: string) =>
    ["games", gameId, "activeCharacter"] as const,
  characterDetail: (gameId: string, patientId: string) =>
    ["games", gameId, "characters", patientId] as const,
};

export function useGames() {
  return useQuery({
    queryKey: queryKeys.games,
    queryFn: () => gamesApi.listGames(),
  });
}

export function useGameDetail(gameId: string | null) {
  return useQuery({
    queryKey: queryKeys.gameDetail(gameId!),
    queryFn: () => gamesApi.getGame(gameId!),
    enabled: !!gameId,
  });
}

export function useCharacters(gameId: string | null) {
  return useQuery({
    queryKey: queryKeys.characters(gameId!),
    queryFn: () => charactersApi.listCharacters(gameId!),
    enabled: !!gameId,
  });
}

export function useActiveCharacter(gameId: string | null) {
  return useQuery({
    queryKey: queryKeys.activeCharacter(gameId!),
    queryFn: () => charactersApi.getActiveCharacter(gameId!),
    enabled: !!gameId,
  });
}

export function useCharacterDetail(
  gameId: string | null,
  patientId: string | null,
) {
  return useQuery({
    queryKey: queryKeys.characterDetail(gameId!, patientId!),
    queryFn: () => charactersApi.getCharacter(gameId!, patientId!),
    enabled: !!gameId && !!patientId,
  });
}

export function useSwitchCharacter(gameId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patientId: string) =>
      charactersApi.switchActive(gameId, patientId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.activeCharacter(gameId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.gameDetail(gameId),
      });
    },
  });
}

export function useDeleteCharacter(gameId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patientId: string) =>
      charactersApi.deletePatient(gameId, patientId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.characters(gameId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.activeCharacter(gameId),
      });
    },
  });
}
