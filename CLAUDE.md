# DIGITAL GHOST Client (dg-client)

## What

用户交互面板 for the DigitalGhost (电子幽灵) TRPG system. A Tauri v2 desktop application built with React, TypeScript, and a cyberpunk terminal aesthetic.

## Why

Replaces the old offline-only Electron client (`dg-client-old`) with a connected client that integrates with the FastAPI backend (`dg-core`) for authentication, real-time game data, and multi-user collaboration.

## Tech Stack

- **Desktop**: Tauri v2
- **UI**: React 19 + TypeScript 5
- **Build**: Vite 6
- **Routing**: TanStack Router (type-safe, Zod search params)
- **Server State**: TanStack Query v5 (caching, background refetch)
- **Client State**: Zustand (auth, game, audio, ws connection)
- **Components**: shadcn/ui (customized cyberpunk theme)
- **CSS**: Tailwind CSS v4 (OKLCH colors, CSS-first config)
- **Forms**: React Hook Form + Zod
- **Animation**: Framer Motion (page transitions, staggered reveals)
- **Audio**: Howler.js (BGM per route, crossfade, mute toggle)
- **PDF**: jsPDF + html2canvas (multi-page A4 export)
- **HTTP**: Native fetch wrapper with JWT injection

## Project Structure

```
src/
├── app/                    # Application shell
│   ├── App.tsx             # Root: QueryClient + RouterProvider + Toaster
│   ├── routes.tsx          # TanStack Router tree with auth guard
│   ├── ProtectedLayout.tsx # Navbar + WebSocket + route BGM
│   └── PlaceholderPage.tsx # Coming-soon pages
├── features/               # Domain-driven feature modules
│   ├── auth/               # Login terminal, JWT auth store
│   ├── menu/               # Main menu card navigation
│   ├── profile/            # Game selector, character list, switch/delete
│   ├── patient-form/       # Medical application form (6 sections + Zod schema)
│   └── character/          # Real-time character info (patient + ghost)
├── shared/
│   ├── components/
│   │   ├── ui/             # shadcn/ui primitives (Button, Input, Dialog, etc.)
│   │   ├── layout/         # Navbar, PageContainer, AnimatedPage, AnimatedSection
│   │   ├── decorative/     # GlitchText, ScanlineOverlay, CmykBadge, SkewedLabel
│   │   ├── feedback/       # ConnectionIndicator
│   │   └── forms/          # AutoResizeTextarea, ImageUpload
│   ├── hooks/              # Shared React hooks
│   └── types/              # api.ts (mirrors dg-core response models)
├── lib/
│   ├── api/                # Typed fetch wrapper + per-resource modules
│   │   ├── client.ts       # request<T>() with JWT, 401 handling, error normalization
│   │   ├── auth.ts         # /api/auth/* (login, register, getMe)
│   │   ├── games.ts        # /api/games/* + characters, sessions
│   │   └── client.test.ts  # Tests: auth injection, error handling
│   ├── ws/                 # WebSocket manager + reconnection + Query invalidation
│   ├── audio/              # Howler.js engine + route BGM + Zustand audio store
│   ├── pdf/                # jsPDF + html2canvas export utility
│   └── storage/            # Typed localStorage wrapper
├── styles/
│   └── globals.css         # Tailwind v4 @theme, CMYK colors, scanlines, print styles
└── main.tsx                # Vite entry point
```

## Commands

```bash
npm run dev          # Start Vite dev server (port 1420)
npm run build        # TypeScript check + production build
npm run preview      # Preview production build
npm run tauri dev    # Start Tauri dev (includes Vite)
npm run tauri build  # Build Tauri desktop app
npm run test         # Run Vitest tests
npm run test:watch   # Run tests in watch mode
```

## Architecture

### State Management

- **Zustand stores** (persisted to localStorage):
  - `auth-store`: token, user info, login/logout, JWT expiry check
  - `game-store`: active game ID selection
  - `audio-store`: muted state, volume
  - `ws-store`: connection state, reconnect attempt count
- **TanStack Query**: all server data (games, characters, sessions)
  - Query key factory: `queryKeys.games()`, `queryKeys.characters(gameId)`, etc.
  - WebSocket `state_changes` → automatic cache invalidation

### API Client

- `lib/api/client.ts`: core `request<T>()` wrapping native fetch
  - Auto-injects JWT from Zustand auth store
  - 401 → clears auth, dispatches `auth:expired` CustomEvent
  - Per-resource modules mirror dg-core router structure

### WebSocket

- `lib/ws/manager.ts`: singleton with exponential backoff (1s→30s)
- `lib/ws/use-game-ws.ts`: hook connects when `gameId + token` available
  - Parses `EngineResult.state_changes` → invalidates relevant Query keys
  - On reconnection: full cache resync

### Routing

- Public: `/login` (terminal UI)
- Protected (auth guard via `beforeLoad`):
  - `/` — Main menu
  - `/profile` — Game selector + character list
  - `/profile/new?gameId&patientId` — Patient form (create/edit)
  - `/character?gameId&patientId` — Character info
  - `/background`, `/timeline`, `/credits` — Placeholders

## Conventions

- **Feature-based modules**: Each feature in `src/features/` owns its components, hooks, stores, and types
- **API client mirrors backend**: `lib/api/auth.ts` → `dg-core/app/api/auth.py`, etc.
- **Bilingual labels**: English uppercase for tech labels (`VITALS MONITOR`), Chinese for content text
- **Design language**: No border-radius, hard shadows, Share Tech Mono font for labels, Noto Sans SC for body
- **CMYK Soul Colors**: C (Cyan/认知), M (Magenta/力量), Y (Yellow/和谐), K (Key/意志) — used for character identity
- **Git**: One commit per logical task on main branch
- **Path aliases**: `@/` maps to `src/`
- **Tests**: Vitest + jsdom, test files colocated (`.test.ts` next to source)
