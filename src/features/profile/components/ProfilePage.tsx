import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { PageContainer, AnimatedPage, AnimatedSection } from "@/shared/components/layout";
import { GlitchText } from "@/shared/components/decorative";
import { CmykBadge } from "@/shared/components/decorative";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import { useGameStore } from "@/features/profile/stores/game-store";
import {
  useGames,
  useCharacters,
  useGameDetail,
  useSwitchCharacter,
  useDeleteCharacter,
} from "@/features/profile/hooks/use-queries";
import type { PatientSummary, GamePlayerInfo } from "@/shared/types";
import {
  Plus,
  ChevronRight,
  Star,
  Trash2,
  Loader2,
  AlertTriangle,
  Gamepad2,
} from "lucide-react";

export function ProfilePage() {
  const navigate = useNavigate();
  const userId = useAuthStore((s) => s.user?.id);
  const { activeGameId, setActiveGame } = useGameStore();
  const { data: gamesData, isLoading: gamesLoading } = useGames();
  const { data: gameDetail } = useGameDetail(activeGameId);
  const { data: charsData, isLoading: charsLoading } =
    useCharacters(activeGameId);
  const switchMutation = useSwitchCharacter(activeGameId ?? "");
  const deleteMutation = useDeleteCharacter(activeGameId ?? "");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const games = gamesData?.games ?? [];
  const characters = charsData?.characters ?? [];

  // Find current user's active_patient_id from the game detail
  const currentPlayer = gameDetail?.players?.find(
    (p: GamePlayerInfo) => p.user_id === userId,
  );
  const activePatientId = currentPlayer?.active_patient_id ?? null;

  return (
    <AnimatedPage>
      <PageContainer>
        <div className="mb-8">
          <GlitchText
            text="PROFILE"
            as="h1"
            className="text-3xl font-tech tracking-widest"
          />
          <p className="mt-2 font-tech text-xs text-muted-foreground tracking-widest">
            角色档案管理 // CHARACTER ARCHIVE
          </p>
        </div>

        {/* Game Selector */}
        <AnimatedSection delay={0.05}>
          <section className="mb-6">
            <h2 className="font-tech text-xs uppercase tracking-widest text-muted-foreground mb-3">
              SELECT GAME // 选择游戏
            </h2>
            {gamesLoading ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="font-tech text-xs">LOADING...</span>
              </div>
            ) : games.length === 0 ? (
              <div className="border-2 border-dashed border-border p-8 text-center">
                <Gamepad2 className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="font-sc text-sm text-muted-foreground">
                  你还没有加入任何游戏
                </p>
                <p className="font-tech text-xs text-muted-foreground mt-1">
                  NO GAMES FOUND
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {games.map((game) => (
                  <button
                    key={game.game_id}
                    onClick={() => setActiveGame(game.game_id)}
                    className={`border-2 px-4 py-2 font-tech text-sm uppercase tracking-wider transition-all ${
                      activeGameId === game.game_id
                        ? "border-accent bg-accent/10 text-accent shadow-hard-sm"
                        : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
                    }`}
                  >
                    {game.name}
                    <span className="ml-2 text-xs opacity-50">
                      [{game.status}]
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </AnimatedSection>

        {/* Character List */}
        {activeGameId && (
          <AnimatedSection delay={0.1}>
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-tech text-xs uppercase tracking-widest text-muted-foreground">
                  CHARACTERS // 角色列表
                </h2>
                <button
                  onClick={() =>
                    navigate({ to: "/profile/new", search: { gameId: activeGameId } })
                  }
                  className="flex items-center gap-1.5 border-2 border-accent px-3 py-1.5 font-tech text-xs uppercase tracking-widest text-accent transition-all hover:bg-accent hover:text-accent-foreground hover:shadow-hard-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  NEW PROFILE
                </button>
              </div>

              {charsLoading ? (
                <div className="flex items-center gap-2 text-muted-foreground py-8">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="font-tech text-xs">LOADING CHARACTERS...</span>
                </div>
              ) : characters.length === 0 ? (
                <div className="border-2 border-dashed border-border p-8 text-center">
                  <p className="font-sc text-sm text-muted-foreground">
                    该游戏中还没有角色
                  </p>
                  <p className="font-tech text-xs text-muted-foreground mt-1">
                    NO CHARACTERS IN THIS GAME
                  </p>
                </div>
              ) : (
                <div className="grid gap-3">
                  <AnimatePresence>
                    {characters.map((char) => (
                      <motion.div
                        key={char.patient_id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                      >
                        <CharacterCard
                          character={char}
                          isActive={char.patient_id === activePatientId}
                          isDeleting={deleteMutation.isPending}
                          isSwitching={switchMutation.isPending}
                          showDeleteConfirm={deleteConfirm === char.patient_id}
                          onSwitch={() =>
                            switchMutation.mutate(char.patient_id)
                          }
                          onViewDetail={() =>
                            navigate({
                              to: "/character",
                              search: {
                                gameId: activeGameId,
                                patientId: char.patient_id,
                              },
                            })
                          }
                          onDelete={() => setDeleteConfirm(char.patient_id)}
                          onDeleteConfirm={() => {
                            deleteMutation.mutate(char.patient_id);
                            setDeleteConfirm(null);
                          }}
                          onDeleteCancel={() => setDeleteConfirm(null)}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>
          </AnimatedSection>
        )}
      </PageContainer>
    </AnimatedPage>
  );
}

interface CharacterCardProps {
  character: PatientSummary;
  isActive: boolean;
  isDeleting: boolean;
  isSwitching: boolean;
  showDeleteConfirm: boolean;
  onSwitch: () => void;
  onViewDetail: () => void;
  onDelete: () => void;
  onDeleteConfirm: () => void;
  onDeleteCancel: () => void;
}

function CharacterCard({
  character,
  isActive,
  isDeleting,
  isSwitching,
  showDeleteConfirm,
  onSwitch,
  onViewDetail,
  onDelete,
  onDeleteConfirm,
  onDeleteCancel,
}: CharacterCardProps) {
  return (
    <div
      className={`relative border-2 bg-card p-4 transition-all ${
        isActive
          ? "border-accent shadow-hard-sm"
          : "border-border hover:border-foreground/50"
      }`}
    >
      <div className="flex items-center gap-4">
        {/* Soul Color Badge */}
        <CmykBadge
          color={character.soul_color as "C" | "M" | "Y" | "K"}
          className="shrink-0"
        />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-tech text-base uppercase tracking-widest text-card-foreground truncate">
              {character.name}
            </h3>
            {isActive && (
              <span className="flex items-center gap-1 font-tech text-[10px] uppercase tracking-widest text-accent">
                <Star className="w-3 h-3 fill-current" />
                ACTIVE
              </span>
            )}
          </div>
          <p className="font-tech text-xs text-muted-foreground mt-0.5">
            ID: {character.patient_id.slice(0, 8)}...
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {!isActive && (
            <button
              onClick={onSwitch}
              disabled={isSwitching}
              className="border border-border px-2.5 py-1 font-tech text-[10px] uppercase tracking-widest text-muted-foreground transition-all hover:border-accent hover:text-accent disabled:opacity-50"
            >
              {isSwitching ? "..." : "SWITCH"}
            </button>
          )}
          <button
            onClick={onViewDetail}
            className="flex items-center gap-1 border border-border px-2.5 py-1 font-tech text-[10px] uppercase tracking-widest text-muted-foreground transition-all hover:border-foreground hover:text-foreground"
          >
            DETAIL
            <ChevronRight className="w-3 h-3" />
          </button>
          <button
            onClick={onDelete}
            className="border border-border p-1 text-muted-foreground transition-all hover:border-destructive hover:text-destructive"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Delete Confirmation Overlay */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 flex items-center justify-center bg-background/90 border-2 border-destructive"
          >
            <div className="flex items-center gap-4">
              <AlertTriangle className="w-5 h-5 text-destructive shrink-0" />
              <p className="font-sc text-sm text-foreground">
                确认删除此角色？
              </p>
              <div className="flex gap-2">
                <button
                  onClick={onDeleteConfirm}
                  disabled={isDeleting}
                  className="border-2 border-destructive bg-destructive/10 px-3 py-1 font-tech text-xs uppercase text-destructive hover:bg-destructive hover:text-white disabled:opacity-50"
                >
                  {isDeleting ? "..." : "DELETE"}
                </button>
                <button
                  onClick={onDeleteCancel}
                  className="border-2 border-border px-3 py-1 font-tech text-xs uppercase text-muted-foreground hover:border-foreground hover:text-foreground"
                >
                  CANCEL
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
