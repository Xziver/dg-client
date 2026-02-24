import { Outlet } from "@tanstack/react-router";
import { Navbar } from "@/shared/components/layout/Navbar";
import { useGameWebSocket } from "@/lib/ws";
import { useRouteBgm } from "@/lib/audio";

export function ProtectedLayout() {
  // Connect WebSocket when a game is active
  useGameWebSocket();
  // Switch BGM based on current route
  useRouteBgm();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-14">
        <Outlet />
      </div>
    </div>
  );
}
