import { Outlet } from "@tanstack/react-router";
import { Navbar } from "@/shared/components/layout/Navbar";

export function ProtectedLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-14">
        <Outlet />
      </div>
    </div>
  );
}
