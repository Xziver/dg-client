import { cn } from "@/lib/utils";

interface ScanlineOverlayProps {
  className?: string;
}

export function ScanlineOverlay({ className }: ScanlineOverlayProps) {
  return (
    <div
      className={cn("pointer-events-none fixed inset-0 z-50", className)}
      aria-hidden="true"
      style={{
        background: `repeating-linear-gradient(
          0deg,
          transparent,
          transparent 1px,
          rgba(0, 0, 0, 0.08) 1px,
          rgba(0, 0, 0, 0.08) 4px
        )`,
      }}
    />
  );
}
