import { Outlet } from "@tanstack/react-router";
import { Navbar } from "@/shared/components/layout/Navbar";
import { useGameWebSocket } from "@/lib/ws";

export function ProtectedLayout() {
  // Connect WebSocket when a game is active
  useGameWebSocket();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-14">
        <Outlet />
      </div>
    </div>
  );
}
