import { useNavigate, useMatches } from "@tanstack/react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { ConnectionIndicator } from "@/shared/components/feedback";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import { useWsStore } from "@/lib/ws";
import { audioEngine, useAudioStore } from "@/lib/audio";
import { ChevronRight, User, LogOut, Volume2, VolumeX } from "lucide-react";

const routeLabels: Record<string, string> = {
  "/": "MAIN MENU",
  "/profile": "PROFILE",
  "/profile/new": "NEW PROFILE",
  "/character": "CHARACTER",
  "/background": "BACKGROUND",
  "/timeline": "TIMELINE",
  "/credits": "CREDITS",
};

export function Navbar() {
  const navigate = useNavigate();
  const matches = useMatches();
  const { user, logout } = useAuthStore();
  const wsState = useWsStore((s) => s.connectionState);
  const muted = useAudioStore((s) => s.muted);

  // Map ws store state to ConnectionIndicator state
  const indicatorState: "connected" | "reconnecting" | "disconnected" =
    wsState === "connected"
      ? "connected"
      : wsState === "reconnecting" || wsState === "connecting"
        ? "reconnecting"
        : "disconnected";

  const currentPath =
    matches.length > 0 ? matches[matches.length - 1]!.pathname : "/";
  const currentLabel = routeLabels[currentPath] ?? "UNKNOWN";

  const handleLogout = () => {
    logout();
    navigate({ to: "/login" });
  };

  const handleToggleMute = () => {
    audioEngine.setMuted(!muted);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 h-14 border-b-2 border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4">
        {/* Left: Logo + Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate({ to: "/" })}
            className="font-tech text-sm uppercase tracking-widest text-foreground hover:text-accent transition-colors"
          >
            DG://
          </button>
          <ChevronRight className="h-3 w-3 text-muted-foreground" />
          <span className="font-tech text-xs uppercase tracking-widest text-muted-foreground">
            {currentLabel}
          </span>
        </div>

        {/* Right: Audio + Connection + User */}
        <div className="flex items-center gap-4">
          {/* Audio Toggle */}
          <button
            onClick={handleToggleMute}
            className={`transition-colors ${
              muted
                ? "text-destructive hover:text-foreground"
                : "text-muted-foreground hover:text-accent"
            }`}
            title={muted ? "UNMUTE" : "MUTE"}
          >
            {muted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>

          <ConnectionIndicator state={indicatorState} />

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 font-tech text-xs uppercase tracking-widest text-foreground hover:text-accent transition-colors">
                  <User className="h-3.5 w-3.5" />
                  {user.username}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem className="font-tech text-xs uppercase tracking-widest">
                  PROFILE // 个人信息
                </DropdownMenuItem>
                <DropdownMenuItem className="font-tech text-xs uppercase tracking-widest">
                  SETTINGS // 设置
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="font-tech text-xs uppercase tracking-widest text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-3.5 w-3.5" />
                  LOGOUT // 退出登录
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </nav>
  );
}
