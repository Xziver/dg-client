# DIGITAL GHOST // 电子幽灵

> 用户交互面板 — A cyberpunk-themed TRPG client for the DigitalGhost system.

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v20+ (recommended: use [fnm](https://github.com/Schniz/fnm))
- [Rust](https://www.rust-lang.org/tools/install) (for Tauri desktop builds)
- [dg-core](../dg-core) backend running locally

### Setup

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env

# Start development (web only)
npm run dev

# Start development (Tauri desktop)
npm run tauri dev
```

### Build

```bash
# Production build (web)
npm run build

# Production build (Tauri desktop app)
npm run tauri build
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop | Tauri v2 |
| UI | React 19 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Routing | TanStack Router |
| State | TanStack Query + Zustand |
| Forms | React Hook Form + Zod |
| Animation | Framer Motion |
| Audio | Howler.js |

## Documentation

- [Feature Specification](docs/client_feature.md) — Full feature requirements
- [Design Language](docs/design-language-old.md) — Visual design system
- [Architecture Specs](docs/specs/) — Technical architecture
- [UI Interface Docs](docs/interfaces/) — Per-screen design docs
- [Developer Tutorials](docs/tutorials/) — Setup and contribution guides
