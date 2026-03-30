# 🌐 ShrinkCast Web

The frontend for **ShrinkCast**, built with **React**, **Vite**, and **TypeScript**.

## ✨ Features

- **File Upload**: Simple drag-and-drop or file selection for video uploads.
- **Real-time Progress**: Live updates on compression progress via WebSockets.
- **Compression Profiles**: Select between `High Quality`, `Balanced`, and `Small Size` profiles.
- **Job History**: Track and manage your current and past compression jobs.
- **Responsive Design**: Optimized for both desktop and mobile use.

## 🛠️ Tech Stack

- **Framework**: [React 18](https://react.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: TailwindCSS
- **Routing**: React Router
- **Type Safety**: TypeScript (Strict)

## 🚀 Getting Started

### Development

The web app is configured to proxy API requests to `http://localhost:3000` by default.

```bash
# From the root of the monorepo
pnpm --filter @shrinkcast/web dev
```

### Build

```bash
pnpm --filter @shrinkcast/web build
```

## 📁 Structure

- `src/components`: Reusable UI components.
- `src/pages`: Main application views (Home, Jobs, etc.).
- `src/hooks`: Custom React hooks for API interaction and state.
- `src/services`: API client and WebSocket handlers.

## 🔗 API Integration

This app interacts with the `@shrinkcast/api` package. It uses:
- `POST /upload` for sending video files.
- `GET /jobs` to retrieve job status.
- `WS /jobs/:id/progress` for real-time progress events.

---

Part of the [ShrinkCast](/) monorepo.
