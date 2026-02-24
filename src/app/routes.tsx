import {
  createRouter,
  createRoute,
  createRootRoute,
  redirect,
  Outlet,
} from "@tanstack/react-router";
import { z } from "zod";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import { ProtectedLayout } from "@/app/ProtectedLayout";
import { PlaceholderPage } from "@/app/PlaceholderPage";
import { LoginTerminal } from "@/features/auth/components/LoginTerminal";
import { MainMenu } from "@/features/menu/components/MainMenu";
import { ProfilePage } from "@/features/profile/components/ProfilePage";
import { PatientFormPage } from "@/features/patient-form/components/PatientFormPage";
import { CharacterPage } from "@/features/character/components/CharacterPage";

// Root layout
const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

// Public: Login terminal
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginTerminal,
});

// Auth guard for all protected routes
function requireAuth() {
  const { isAuthenticated, checkExpiry } = useAuthStore.getState();
  if (!isAuthenticated || !checkExpiry()) {
    throw redirect({ to: "/login" });
  }
}

// Protected layout (with navbar)
const protectedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "protected",
  beforeLoad: requireAuth,
  component: ProtectedLayout,
});

// Main menu
const menuRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/",
  component: MainMenu,
});

// Profile list
const profileRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/profile",
  component: ProfilePage,
});

// Create / edit patient form
const profileNewSearchSchema = z.object({
  gameId: z.string().optional(),
  patientId: z.string().optional(),
});

const profileNewRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/profile/new",
  component: PatientFormPage,
  validateSearch: profileNewSearchSchema,
});

// Character info
const characterSearchSchema = z.object({
  gameId: z.string().optional(),
  patientId: z.string().optional(),
});

const characterRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/character",
  component: CharacterPage,
  validateSearch: characterSearchSchema,
});

// Placeholder routes
const backgroundRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/background",
  component: () => (
    <PlaceholderPage title="BACKGROUND" subtitle="背景知识" comingSoon />
  ),
});

const timelineRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/timeline",
  component: () => (
    <PlaceholderPage title="TIMELINE" subtitle="跑团历史" comingSoon />
  ),
});

const creditsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/credits",
  component: () => (
    <PlaceholderPage title="CREDITS" subtitle="制作人员" comingSoon />
  ),
});

// Route tree
const routeTree = rootRoute.addChildren([
  loginRoute,
  protectedRoute.addChildren([
    menuRoute,
    profileRoute,
    profileNewRoute,
    characterRoute,
    backgroundRoute,
    timelineRoute,
    creditsRoute,
  ]),
]);

// Router instance
export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

// Type registration
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
