import { UseFormWatch, UseFormSetValue } from "react-hook-form";
import type { PatientFormData } from "../schema";
import { SkewedLabel } from "@/shared/components/decorative";
import { cn } from "@/lib/utils";

type SoulColor = "C" | "M" | "Y" | "K";

const colors: {
  key: SoulColor;
  label: string;
  sub: string;
  emotion: string;
  bg: string;
  border: string;
  ring: string;
}[] = [
  {
    key: "C",
    label: "CYAN",
    sub: "认知",
    emotion: "忧郁",
    bg: "bg-soul-c",
    border: "border-soul-c",
    ring: "ring-soul-c",
  },
  {
    key: "M",
    label: "MAGENTA",
    sub: "力量",
    emotion: "愤怒",
    bg: "bg-soul-m",
    border: "border-soul-m",
    ring: "ring-soul-m",
  },
  {
    key: "Y",
    label: "YELLOW",
    sub: "和谐",
    emotion: "高兴",
    bg: "bg-soul-y",
    border: "border-soul-y",
    ring: "ring-soul-y",
  },
  {
    key: "K",
    label: "KEY",
    sub: "意志",
    emotion: "痛苦",
    bg: "bg-soul-k",
    border: "border-soul-k",
    ring: "ring-foreground/50",
  },
];

interface SoulColorSelectorProps {
  watch: UseFormWatch<PatientFormData>;
  setValue: UseFormSetValue<PatientFormData>;
  error?: string;
}

export function SoulColorSelector({
  watch,
  setValue,
  error,
}: SoulColorSelectorProps) {
  const selected = watch("soul_color");

  return (
    <section>
      <SkewedLabel color="accent">
        PART 02 — RESTRICTED AREA
      </SkewedLabel>
      <p className="mt-1 mb-4 font-tech text-xs text-muted-foreground tracking-widest">
        灵魂底色 // SOUL BASE COLOR
      </p>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {colors.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setValue("soul_color", c.key)}
            className={cn(
              "relative border-2 p-3 text-left transition-all",
              selected === c.key
                ? `${c.border} shadow-hard-sm`
                : "border-border hover:border-foreground/50",
            )}
          >
            <div className="flex items-center gap-2 mb-1">
              <span
                className={cn("inline-block w-4 h-4 shrink-0", c.bg, c.key === "K" && "border border-foreground/20")}
              />
              <span className="font-tech text-xs uppercase tracking-widest">
                {c.label}
              </span>
            </div>
            <p className="font-sc text-xs text-muted-foreground">
              {c.sub} — {c.emotion}
            </p>
            {selected === c.key && (
              <div
                className={cn(
                  "absolute top-1 right-1 w-2 h-2 animate-pulse",
                  c.bg,
                  c.key === "K" && "border border-foreground/20",
                )}
              />
            )}
          </button>
        ))}
      </div>
      {error && (
        <p className="mt-2 font-tech text-xs text-destructive">{error}</p>
      )}
    </section>
  );
}
