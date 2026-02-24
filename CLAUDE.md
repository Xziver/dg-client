# DIGITAL GHOST Client (dg-client)

## What

用户交互面板 for the DigitalGhost (电子幽灵) TRPG system. A Tauri v2 desktop application built with React, TypeScript, and a cyberpunk terminal aesthetic.

## Why

Replaces the old offline-only Electron client (`dg-client-old`) with a connected client that integrates with the FastAPI backend (`dg-core`) for authentication, real-time game data, and multi-user collaboration.

## Tech Stack

- **Desktop**: Tauri v2
- **UI**: React 19 + TypeScript 5
- **Build**: Vite 6
- **Routing**: TanStack Router
- **Server State**: TanStack Query v5
- **Client State**: Zustand
- **Components**: shadcn/ui (customized cyberpunk theme)
- **CSS**: Tailwind CSS v4
- **Forms**: React Hook Form + Zod
- **Animation**: Framer Motion
- **Audio**: Howler.js
- **HTTP**: Native fetch wrapper

## Project Structure

```
src/
├── app/          # Application shell (App, routes, providers)
├── features/     # Feature modules (auth, profile, patient-form, character, menu, ...)
├── shared/       # Shared components (ui, layout, decorative, feedback, forms), hooks, types
├── lib/          # Infrastructure (api, ws, audio, pdf, storage, theme)
├── styles/       # Global CSS (Tailwind theme, animations)
└── main.tsx      # Entry point
```

## Commands

```bash
npm run dev          # Start Vite dev server
npm run build        # TypeScript check + production build
npm run preview      # Preview production build
npm run tauri dev    # Start Tauri dev (includes Vite)
npm run tauri build  # Build Tauri desktop app
npm run test         # Run Vitest tests
npm run test:watch   # Run tests in watch mode
```

## Conventions

- **Feature-based modules**: Each feature in `src/features/` owns its components, hooks, stores, and types
- **API client mirrors backend**: `lib/api/auth.ts` → `dg-core/app/api/auth.py`, etc.
- **Bilingual labels**: English uppercase for tech labels (`VITALS MONITOR`), Chinese for content text
- **Design language**: No border-radius, hard shadows, Share Tech Mono font for labels, Noto Sans SC for body
- **Git**: One commit per logical task on main branch
- **Path aliases**: `@/` maps to `src/`
