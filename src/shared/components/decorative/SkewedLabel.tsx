import { cn } from "@/lib/utils";

interface SkewedLabelProps {
  children: React.ReactNode;
  color?: "soul-c" | "soul-m" | "soul-y" | "soul-k" | "primary" | "accent";
  className?: string;
}

const colorClasses: Record<string, string> = {
  "soul-c": "bg-soul-c text-white",
  "soul-m": "bg-soul-m text-white",
  "soul-y": "bg-soul-y text-black",
  "soul-k": "bg-soul-k text-white border border-foreground/20",
  primary: "bg-primary text-primary-foreground",
  accent: "bg-accent text-accent-foreground",
};

export function SkewedLabel({
  children,
  color = "primary",
  className,
}: SkewedLabelProps) {
  return (
    <div
      className={cn(
        "inline-block skew-x-[-10deg] px-3 py-1 font-tech text-xs uppercase tracking-widest",
        colorClasses[color],
        className,
      )}
    >
      <span className="skew-x-[10deg] inline-block">{children}</span>
    </div>
  );
}
