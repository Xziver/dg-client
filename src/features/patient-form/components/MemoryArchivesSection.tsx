import { UseFormRegister, UseFormWatch } from "react-hook-form";
import type { PatientFormData } from "../schema";
import { AutoResizeTextarea } from "@/shared/components/forms";
import { cn } from "@/lib/utils";

type SoulColor = "C" | "M" | "Y" | "K";

const archiveConfig: Record<
  SoulColor,
  { label: string; sub: string; bg: string; border: string }
> = {
  C: {
    label: "CYAN ARCHIVE",
    sub: "认知记忆 — 忧郁",
    bg: "bg-soul-c/10",
    border: "border-soul-c/30",
  },
  M: {
    label: "MAGENTA ARCHIVE",
    sub: "力量记忆 — 愤怒",
    bg: "bg-soul-m/10",
    border: "border-soul-m/30",
  },
  Y: {
    label: "YELLOW ARCHIVE",
    sub: "和谐记忆 — 高兴",
    bg: "bg-soul-y/10",
    border: "border-soul-y/30",
  },
  K: {
    label: "KEY ARCHIVE",
    sub: "意志记忆 — 痛苦",
    bg: "bg-soul-k/10",
    border: "border-foreground/10",
  },
};

interface MemoryArchivesSectionProps {
  register: UseFormRegister<PatientFormData>;
  watch: UseFormWatch<PatientFormData>;
}

export function MemoryArchivesSection({
  register,
  watch,
}: MemoryArchivesSectionProps) {
  const soulColor = watch("soul_color");

  return (
    <section>
      <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-3">
        PERSONALITY ARCHIVES // 人格记忆档案
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        {(["C", "M", "Y", "K"] as SoulColor[]).map((color) => {
          const config = archiveConfig[color];
          const isBase = soulColor === color;

          return (
            <div
              key={color}
              className={cn(
                "border-2 p-3 transition-all",
                isBase
                  ? `${config.border} ${config.bg} shadow-hard-sm`
                  : "border-border",
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <label className="font-tech text-xs uppercase tracking-widest text-muted-foreground">
                  {config.label}
                </label>
                {isBase && (
                  <span className="font-tech text-[10px] uppercase tracking-widest text-accent">
                    BASE
                  </span>
                )}
              </div>
              <p className="font-sc text-xs text-muted-foreground mb-2">
                {config.sub}
              </p>
              <AutoResizeTextarea
                {...register(`personality_archives.${color}`)}
                placeholder="输入记忆..."
                minRows={3}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
