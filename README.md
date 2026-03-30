# 🌀 ShrinkCast

**ShrinkCast** is a high-performance, full-stack video compression platform. Built with a modern monorepo architecture, it provides a seamless experience for compressing videos through a sleek web interface or a robust API, powered by FFmpeg.

## 🚀 Overview

ShrinkCast is designed for maximum throughput and responsiveness. It leverages Node.js `worker_threads` to handle heavy CPU tasks without blocking the event loop, ensuring real-time feedback and high performance.

### 🏗️ Architecture

The project is managed as a **pnpm monorepo** orchestrated by **Turborepo**:

- **`apps/web`**: A modern React frontend built with Vite.
- **`apps/api`**: A high-performance Fastify backend.
- **`packages/core`**: The compression engine (FFmpeg wrapper, queue management, hardware acceleration).
- **`packages/shared`**: Common types, constants, and compression profiles.

## 🛠️ Tech Stack

- **Core**: TypeScript (Strict mode)
- **Frontend**: React, Vite, CSS (Vanilla/Modern)
- **Backend**: Fastify, WebSockets, Zod
- **Compression**: FFmpeg (`fluent-ffmpeg`), `ffmpeg-static`
- **Orchestration**: pnpm Workspaces, Turborepo

## 🚦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [pnpm](https://pnpm.io/) (v8+)
- FFmpeg (Optionally installed, though `ffmpeg-static` is bundle-included)

### Installation

```bash
# Clone the repository
git clone https://github.com/user/shrinkcast.git
cd shrinkcast

# Install dependencies
pnpm install
```

### Development

Run all applications and packages in development mode:

```bash
pnpm dev
```

Alternatively, run specific apps:

```bash
# Run API only
pnpm --filter @shrinkcast/api dev

# Run Web only
pnpm --filter @shrinkcast/web dev
```

### Build

Build all packages and applications:

```bash
pnpm build
```

## 📁 Project Structure

```text
shrinkcast/
├── apps/
│   ├── web/              # React + Vite Frontend
│   └── api/              # Fastify Backend
├── packages/
│   ├── core/             # Compression engine & Logic
│   └── shared/           # Shared types & constants
├── turbo.json            # Turborepo configuration
├── pnpm-workspace.yaml   # pnpm workspace definition
└── package.json          # Root dependencies & scripts
```

## 📜 Commands

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Starts all apps in development mode with Turborepo |
| `pnpm build` | Builds all apps and packages |
| `pnpm lint` | Runs linter across the entire project |
| `pnpm typecheck` | Validates TypeScript types across all packages |

---

Developed with ❤️ by Tarcisio Sapalo.
