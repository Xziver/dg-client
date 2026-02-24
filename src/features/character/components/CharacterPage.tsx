import { useSearch, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { PageContainer, AnimatedPage, AnimatedSection } from "@/shared/components/layout";
import { GlitchText, CmykBadge, SkewedLabel } from "@/shared/components/decorative";
import { useGameStore } from "@/features/profile/stores/game-store";
import {
  useActiveCharacter,
  useCharacterDetail,
  useGameDetail,
} from "@/features/profile/hooks/use-queries";
import type { PatientBrief, PatientFull, GhostDetail, PrintAbilityInfo, BuffInfo } from "@/shared/types";
import {
  Heart,
  Zap,
  Shield,
  Swords,
  MapPin,
  User,
  Edit,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function CharacterPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/protected/character" });
  const storeGameId = useGameStore((s) => s.activeGameId);
  const gameId = search.gameId ?? storeGameId;

  // If a specific patient is requested, load that; otherwise load active
  const {
    data: activeData,
    isLoading: activeLoading,
    error: activeError,
  } = useActiveCharacter(
    !search.patientId ? gameId : null,
  );
  const {
    data: detailData,
    isLoading: detailLoading,
  } = useCharacterDetail(
    search.patientId ? gameId : null,
    search.patientId ?? null,
  );
  const { data: gameDetail } = useGameDetail(gameId);

  const isLoading = activeLoading || detailLoading;
  const patient = search.patientId
    ? detailData?.patient
    : activeData?.patient;
  const ghost = search.patientId
    ? detailData?.ghost
    : activeData?.ghost;

  if (!gameId) {
    return (
      <PageContainer>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <AlertTriangle className="w-8 h-8 text-muted-foreground mb-4" />
          <p className="font-sc text-sm text-muted-foreground">
            请先在 PROFILE 页面选择游戏
          </p>
          <button
            onClick={() => navigate({ to: "/profile" })}
            className="mt-4 border-2 border-accent px-4 py-2 font-tech text-xs uppercase tracking-widest text-accent hover:bg-accent hover:text-accent-foreground transition-all"
          >
            GO TO PROFILE
          </button>
        </div>
      </PageContainer>
    );
  }

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
          <span className="ml-3 font-tech text-xs uppercase tracking-widest text-muted-foreground">
            LOADING CHARACTER DATA...
          </span>
        </div>
      </PageContainer>
    );
  }

  if (activeError || !patient) {
    return (
      <PageContainer>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <AlertTriangle className="w-8 h-8 text-muted-foreground mb-4" />
          <p className="font-sc text-sm text-muted-foreground">
            {activeError ? "加载角色数据失败" : "没有活跃角色"}
          </p>
          <p className="mt-1 font-tech text-xs text-muted-foreground">
            {activeError
              ? "FAILED TO LOAD CHARACTER"
              : "NO ACTIVE CHARACTER — SELECT ONE IN PROFILE"}
          </p>
          <button
            onClick={() => navigate({ to: "/profile" })}
            className="mt-4 border-2 border-accent px-4 py-2 font-tech text-xs uppercase tracking-widest text-accent hover:bg-accent hover:text-accent-foreground transition-all"
          >
            GO TO PROFILE
          </button>
        </div>
      </PageContainer>
    );
  }

  return (
    <AnimatedPage>
      <PageContainer wide>
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <GlitchText
              text="CHARACTER"
              as="h1"
              className="text-3xl font-tech tracking-widest"
            />
            <p className="mt-2 font-tech text-xs text-muted-foreground tracking-widest">
              角色信息 // REAL-TIME DATA
            </p>
          </div>
          <button
            onClick={() =>
              navigate({
                to: "/profile/new",
                search: { gameId, patientId: patient.id },
              })
            }
            className="flex items-center gap-1.5 border border-border px-3 py-1.5 font-tech text-xs uppercase tracking-widest text-muted-foreground transition-all hover:border-accent hover:text-accent"
          >
            <Edit className="w-3.5 h-3.5" />
            EDIT
          </button>
        </div>

        {/* Game Info */}
        {gameDetail && (
          <AnimatedSection delay={0.05}>
            <div className="mb-6 border-2 border-border bg-card p-4">
              <h2 className="font-tech text-xs uppercase tracking-widest text-muted-foreground mb-2">
                GAME INFO // 游戏信息
              </h2>
              <div className="flex items-center gap-4">
                <span className="font-tech text-sm text-card-foreground">
                  {gameDetail.name}
                </span>
                <span className="font-tech text-xs text-muted-foreground uppercase">
                  [{gameDetail.status}]
                </span>
              </div>
            </div>
          </AnimatedSection>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Patient Section */}
          <AnimatedSection delay={0.1}>
            <PatientSection patient={patient} />
          </AnimatedSection>

          {/* Ghost Section */}
          <AnimatedSection delay={0.15}>
            {ghost ? (
              <GhostSection ghost={ghost} />
            ) : (
              <div className="border-2 border-dashed border-border p-8 flex flex-col items-center justify-center text-center">
                <Shield className="w-8 h-8 text-muted-foreground mb-3" />
                <p className="font-sc text-sm text-muted-foreground">
                  未分配幽灵
                </p>
                <p className="font-tech text-xs text-muted-foreground mt-1">
                  NO COMPANION GHOST ASSIGNED
                </p>
              </div>
            )}
          </AnimatedSection>
        </div>
      </PageContainer>
    </AnimatedPage>
  );
}

function PatientSection({ patient }: { patient: PatientBrief | PatientFull }) {
  // Normalize: PatientFull uses current_region_id/current_location_id
  const regionId = "region_id" in patient
    ? patient.region_id
    : (patient as PatientFull).current_region_id;
  const locationId = "location_id" in patient
    ? patient.location_id
    : (patient as PatientFull).current_location_id;
  return (
    <div className="border-2 border-border bg-card">
      <div className="border-b-2 border-border px-4 py-3">
        <SkewedLabel>PATIENT // 患者信息</SkewedLabel>
      </div>
      <div className="p-4 space-y-4">
        {/* Name + Soul Color */}
        <div className="flex items-center gap-3">
          <CmykBadge
            color={patient.soul_color as "C" | "M" | "Y" | "K"}
            showLabel
          />
          <h3 className="font-tech text-lg uppercase tracking-widest">
            {patient.name}
          </h3>
        </div>

        {/* Demographics */}
        <div className="grid grid-cols-2 gap-3">
          <InfoField label="GENDER" value={patient.gender} icon={<User className="w-3.5 h-3.5" />} />
          <InfoField label="AGE" value={patient.age?.toString()} />
          <InfoField label="HEIGHT" value={patient.height} />
          <InfoField label="WEIGHT" value={patient.weight} />
          <InfoField
            label="IDENTITY"
            value={patient.identity}
            className="col-span-2"
          />
        </div>

        {/* Location */}
        {(regionId || locationId) && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-3.5 h-3.5" />
            <span className="font-tech text-xs uppercase tracking-widest">
              LOCATION: {regionId ?? "?"} / {locationId ?? "?"}
            </span>
          </div>
        )}

        {/* Appearance */}
        {patient.appearance && (
          <div>
            <label className="block font-tech text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
              APPEARANCE
            </label>
            <p className="font-sc text-sm text-card-foreground leading-relaxed">
              {patient.appearance}
            </p>
          </div>
        )}

        {/* Statement */}
        {patient.statement && (
          <div className="border-2 border-border bg-black p-3">
            <label className="block font-tech text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
              PERSONAL STATEMENT
            </label>
            <p className="font-sc text-sm text-foreground leading-relaxed">
              {patient.statement}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function GhostSection({ ghost }: { ghost: GhostDetail }) {
  return (
    <div className="border-2 border-border bg-card">
      <div className="border-b-2 border-border px-4 py-3">
        <SkewedLabel color="accent">
          GHOST // 幽灵
        </SkewedLabel>
      </div>
      <div className="p-4 space-y-4">
        {/* Ghost Name */}
        <h3 className="font-tech text-lg uppercase tracking-widest">
          {ghost.name}
        </h3>

        {/* VITALS MONITOR */}
        <div>
          <label className="block font-tech text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
            VITALS MONITOR
          </label>
          <div className="space-y-2">
            <VitalBar
              label="HP"
              current={ghost.hp}
              max={ghost.hp_max}
              icon={<Heart className="w-3.5 h-3.5" />}
              colorClass="bg-soul-m"
            />
            <VitalBar
              label="MP"
              current={ghost.mp}
              max={ghost.mp_max}
              icon={<Zap className="w-3.5 h-3.5" />}
              colorClass="bg-soul-c"
            />
          </div>
        </div>

        {/* CMYK Attributes */}
        <div>
          <label className="block font-tech text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
            CMYK ATTRIBUTES
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(["C", "M", "Y", "K"] as const).map((key) => (
              <div
                key={key}
                className="border border-border p-2 text-center"
              >
                <CmykBadge color={key} className="justify-center mb-1" />
                <span className="block font-tech text-lg font-bold">
                  {ghost.cmyk[key]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Ghost description */}
        {ghost.appearance && (
          <div>
            <label className="block font-tech text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
              APPEARANCE
            </label>
            <p className="font-sc text-sm text-card-foreground leading-relaxed">
              {ghost.appearance}
            </p>
          </div>
        )}
        {ghost.personality && (
          <div>
            <label className="block font-tech text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
              PERSONALITY
            </label>
            <p className="font-sc text-sm text-card-foreground leading-relaxed">
              {ghost.personality}
            </p>
          </div>
        )}

        {/* Print Abilities */}
        {ghost.print_abilities.length > 0 && (
          <div>
            <label className="block font-tech text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
              <Swords className="w-3 h-3 inline mr-1" />
              PRINT ABILITIES
            </label>
            <div className="space-y-2">
              {ghost.print_abilities.map((ability) => (
                <AbilityCard key={ability.id} ability={ability} />
              ))}
            </div>
          </div>
        )}

        {/* Buffs */}
        {ghost.buffs.length > 0 && (
          <div>
            <label className="block font-tech text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
              ACTIVE BUFFS
            </label>
            <div className="space-y-1">
              {ghost.buffs.map((buff) => (
                <BuffCard key={buff.id} buff={buff} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function VitalBar({
  label,
  current,
  max,
  icon,
  colorClass,
}: {
  label: string;
  current: number;
  max: number;
  icon: React.ReactNode;
  colorClass: string;
}) {
  const percent = max > 0 ? (current / max) * 100 : 0;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 w-12 shrink-0 text-muted-foreground">
        {icon}
        <span className="font-tech text-xs">{label}</span>
      </div>
      <div className="flex-1 h-4 border border-border bg-secondary/50 relative overflow-hidden">
        <motion.div
          className={cn("h-full", colorClass)}
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        />
        <span className="absolute inset-0 flex items-center justify-center font-tech text-[10px] text-foreground">
          {current}/{max}
        </span>
      </div>
    </div>
  );
}

function AbilityCard({ ability }: { ability: PrintAbilityInfo }) {
  return (
    <div className="border border-border p-2 flex items-center gap-2">
      <CmykBadge
        color={ability.color as "C" | "M" | "Y" | "K"}
        className="shrink-0"
      />
      <div className="flex-1 min-w-0">
        <span className="font-tech text-xs uppercase tracking-widest">
          {ability.name}
        </span>
        {ability.description && (
          <p className="font-sc text-xs text-muted-foreground truncate">
            {ability.description}
          </p>
        )}
      </div>
      <span className="font-tech text-xs text-muted-foreground shrink-0">
        x{ability.ability_count}
      </span>
    </div>
  );
}

function BuffCard({ buff }: { buff: BuffInfo }) {
  return (
    <div className="flex items-center gap-2 border border-border/50 px-2 py-1">
      <Shield className="w-3 h-3 text-accent shrink-0" />
      <span className="font-tech text-xs uppercase tracking-widest flex-1 truncate">
        {buff.name}
      </span>
      <span className="font-tech text-[10px] text-muted-foreground shrink-0">
        {buff.expression}
      </span>
      {buff.remaining_rounds > 0 && (
        <span className="font-tech text-[10px] text-accent shrink-0">
          {buff.remaining_rounds}R
        </span>
      )}
    </div>
  );
}

function InfoField({
  label,
  value,
  icon,
  className,
}: {
  label: string;
  value: string | null | undefined;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="flex items-center gap-1 font-tech text-[10px] uppercase tracking-widest text-muted-foreground mb-0.5">
        {icon}
        {label}
      </label>
      <span className="font-sc text-sm text-card-foreground">
        {value || "—"}
      </span>
    </div>
  );
}
