import { cn } from "@/lib/utils";

type ConnectionState = "connected" | "reconnecting" | "disconnected";

interface ConnectionIndicatorProps {
  state: ConnectionState;
  className?: string;
}

const stateConfig: Record<
  ConnectionState,
  { label: string; dotClass: string; textClass: string }
> = {
  connected: {
    label: "CONNECTION STABLE",
    dotClass: "bg-online animate-pulse",
    textClass: "text-online",
  },
  reconnecting: {
    label: "RECONNECTING...",
    dotClass: "bg-warning animate-ping",
    textClass: "text-warning",
  },
  disconnected: {
    label: "CONNECTION LOST",
    dotClass: "bg-danger",
    textClass: "text-danger",
  },
};

export function ConnectionIndicator({
  state,
  className,
}: ConnectionIndicatorProps) {
  const config = stateConfig[state];

  return (
    <div
      className={cn(
        "flex items-center gap-2 font-tech text-xs uppercase tracking-widest",
        config.textClass,
        className,
      )}
    >
      <span className="relative flex h-2 w-2">
        {state === "connected" && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-online opacity-75" />
        )}
        <span
          className={cn("relative inline-flex h-2 w-2 rounded-full", config.dotClass)}
        />
      </span>
      <span>{config.label}</span>
    </div>
  );
}
