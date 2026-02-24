import { cn } from "@/lib/utils";

type SoulColor = "C" | "M" | "Y" | "K";

const colorMap: Record<SoulColor, string> = {
  C: "bg-soul-c",
  M: "bg-soul-m",
  Y: "bg-soul-y",
  K: "bg-soul-k border border-foreground/20",
};

const labelMap: Record<SoulColor, string> = {
  C: "CYAN",
  M: "MAGENTA",
  Y: "YELLOW",
  K: "KEY",
};

interface CmykBadgeProps {
  color: SoulColor;
  showLabel?: boolean;
  className?: string;
}

export function CmykBadge({
  color,
  showLabel = false,
  className,
}: CmykBadgeProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 font-tech", className)}
    >
      <span
        className={cn("inline-block w-3 h-3 shrink-0", colorMap[color])}
        aria-label={labelMap[color]}
      />
      {showLabel && (
        <span className="text-xs uppercase tracking-widest">
          {labelMap[color]}
        </span>
      )}
    </span>
  );
}
