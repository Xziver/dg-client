import {
  createRouter,
  createRoute,
  createRootRoute,
  redirect,
  Outlet,
} from "@tanstack/react-router";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import { ProtectedLayout } from "@/app/ProtectedLayout";
import { PlaceholderPage } from "@/app/PlaceholderPage";
import { LoginTerminal } from "@/features/auth/components/LoginTerminal";
import { MainMenu } from "@/features/menu/components/MainMenu";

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
  component: () => <PlaceholderPage title="PROFILE" subtitle="角色档案管理" />,
});

// Create new profile (patient form)
const profileNewRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/profile/new",
  component: () => (
    <PlaceholderPage title="NEW PROFILE" subtitle="患者信息录入" />
  ),
});

// Character info
const characterRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/character",
  component: () => <PlaceholderPage title="CHARACTER" subtitle="角色信息" />,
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
