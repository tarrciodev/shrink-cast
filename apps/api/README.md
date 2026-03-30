# ⚙️ ShrinkCast API

The backend for **ShrinkCast**, built with **Fastify**, **TypeScript**, and **FFmpeg**.

## 🚀 Features

- **Multipart Upload**: Fast and secure video file uploads.
- **WebSocket Streaming**: Real-time progress events for video compression.
- **Job Queue**: Robust management of compression tasks.
- **FFmpeg Integration**: High-performance video processing via `fluent-ffmpeg`.
- **Validation**: Strict schema validation with **Zod**.

## 🛠️ Tech Stack

- **Framework**: [Fastify](https://www.fastify.io/)
- **Runtime**: Node.js
- **Tooling**: `tsx` (Dev), `tsup` (Build), TypeScript
- **Video Engine**: FFmpeg (`ffmpeg-static`, `ffprobe-static`)
- **Type Safety**: Zod

## 📚 Endpoints

### Jobs Management

- `POST /upload`: Upload video and enfileur compression job.
- `GET /jobs`: List all active and completed jobs.
- `GET /jobs/:id`: Fetch detailed status for a specific job.
- `DELETE /jobs/:id`: Cancel a running job.
- `GET /jobs/:id/download`: Download the compressed file.
- `WS /jobs/:id/progress`: Real-time WebSocket stream of compression progress.

### Utility

- `POST /probe`: Analyze a video file without compressing.
- `GET /profiles`: List available compression profiles.

## 📁 Structure

- `src/index.ts`: The main Fastify server, including routes, WebSocket handlers, and integration with `@shrinkcast/core`.
- `dist/`: Build output (ESM).

## 🚀 Getting Started

### Development

```bash
# From the root of the monorepo
pnpm --filter @shrinkcast/api dev
```

### Production

```bash
# From the root of the monorepo
pnpm --filter @shrinkcast/api build
pnpm --filter @shrinkcast/api start
```

## 🔐 Core Integration

The API consumes `@shrinkcast/core` for:
- FFmpeg wrapping and command generation.
- Job queue management with `worker_threads`.
- Hardware acceleration detection.

---

Part of the [ShrinkCast](/) monorepo.
