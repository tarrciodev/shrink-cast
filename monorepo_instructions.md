Aqui está o prompt completo e atualizado:

---

> Configure um monorepo completo para o **ShrinkCast**, uma aplicação web de compressão de vídeo. Use **pnpm workspaces** + **Turborepo** como orquestrador de builds. Todo o projeto deve ser em **TypeScript** com `strict: true`.
>
> **Estrutura de pastas:**
> ```
> shrinkcast/
> ├── apps/
> │   ├── web/              # frontend Vite + React
> │   └── api/              # backend HTTP (Fastify)
> ├── packages/
> │   ├── core/             # lógica de compressão (compress, probe, queue...)
> │   └── shared/           # types.ts, profiles.ts, constants compartilhados
> ├── workers/
> │   └── encode.worker.ts
> ├── package.json
> ├── tsconfig.base.json
> ├── turbo.json
> └── .npmrc
> ```
>
> **`package.json` raiz:**
> ```json
> {
>   "name": "shrinkcast",
>   "private": true,
>   "scripts": {
>     "dev": "turbo run dev",
>     "build": "turbo run build",
>     "typecheck": "turbo run typecheck",
>     "lint": "turbo run lint"
>   },
>   "workspaces": ["apps/*", "packages/*"]
> }
> ```
>
> **`.npmrc` na raiz:**
> ```
> shamefully-hoist=false
> strict-peer-dependencies=false
> ```
>
> **`turbo.json` na raiz:**
> ```json
> {
>   "$schema": "https://turbo.build/schema.json",
>   "pipeline": {
>     "build": {
>       "dependsOn": ["^build"],
>       "outputs": ["dist/**"]
>     },
>     "dev": {
>       "cache": false,
>       "persistent": true
>     },
>     "typecheck": {
>       "dependsOn": ["^build"]
>     },
>     "lint": {}
>   }
> }
> ```
>
> **`tsconfig.base.json` na raiz:**
> ```json
> {
>   "compilerOptions": {
>     "target": "ES2022",
>     "module": "NodeNext",
>     "moduleResolution": "NodeNext",
>     "strict": true,
>     "noUncheckedIndexedAccess": true,
>     "esModuleInterop": true,
>     "skipLibCheck": true,
>     "declaration": true,
>     "declarationMap": true,
>     "sourceMap": true
>   }
> }
> ```
>
> Cada pacote herda com seu próprio `tsconfig.json`:
> ```json
> {
>   "extends": "../../tsconfig.base.json",
>   "compilerOptions": {
>     "outDir": "./dist",
>     "rootDir": "./src"
>   },
>   "include": ["src"]
> }
> ```
>
> ---
>
> **`packages/shared` — tipos e constantes compartilhados**
>
> `packages/shared/package.json`:
> ```json
> {
>   "name": "@shrinkcast/shared",
>   "version": "0.0.0",
>   "main": "./dist/index.js",
>   "types": "./dist/index.d.ts",
>   "exports": {
>     ".": {
>       "import": "./dist/index.js",
>       "types": "./dist/index.d.ts"
>     }
>   },
>   "scripts": {
>     "build": "tsup src/index.ts --format esm,cjs --dts",
>     "typecheck": "tsc --noEmit"
>   }
> }
> ```
>
> Contém: `types.ts`, `profiles.ts`, `constants.ts`. Tudo que é compartilhado entre `core`, `web` e `api` vive aqui. Tipos obrigatórios:
> ```ts
> export type Codec = 'h264' | 'h265'
> export type Resolution = 'original' | '1080p' | '720p' | '480p'
> export type ProfileName = 'high' | 'balanced' | 'small'
> export type JobStatus = 'waiting' | 'compressing' | 'done' | 'failed' | 'cancelled'
>
> export interface CompressionProfile {
>   name: ProfileName
>   crf: number
>   codec: Codec
>   resolution: Resolution
>   maxFps: number | 'original'
>   preset: string
> }
>
> export interface ProbeResult {
>   filename: string
>   codec: string
>   resolution: { width: number; height: number }
>   bitrate: number
>   duration: number
>   fps: number
>   size: number
> }
>
> export interface ProgressEvent {
>   jobId: string
>   percent: number
>   currentTime: number
>   fps: number
>   eta: number
> }
>
> export interface JobResult {
>   jobId: string
>   inputFile: string
>   outputFile: string
>   inputSize: number
>   outputSize: number
>   reductionPercent: number
>   elapsed: number
>   codec: Codec
>   profile: ProfileName
> }
>
> export interface JobError {
>   jobId: string
>   file: string
>   reason: string
>   ffmpegLog: string
> }
>
> export interface Job {
>   id: string
>   inputFile: string
>   outputFile: string
>   profile: CompressionProfile
>   status: JobStatus
>   attempts: number
> }
> ```
>
> ---
>
> **`packages/core` — lógica de compressão**
>
> `packages/core/package.json`:
> ```json
> {
>   "name": "@shrinkcast/core",
>   "version": "0.0.0",
>   "main": "./dist/index.js",
>   "types": "./dist/index.d.ts",
>   "exports": {
>     ".": {
>       "import": "./dist/index.js",
>       "types": "./dist/index.d.ts"
>     }
>   },
>   "dependencies": {
>     "@shrinkcast/shared": "workspace:*",
>     "fluent-ffmpeg": "^2.1.3",
>     "ffmpeg-static": "^5.2.0",
>     "ffprobe-static": "^3.1.0",
>     "chokidar": "^3.6.0",
>     "chalk": "^5.3.0",
>     "ora": "^8.0.1"
>   },
>   "scripts": {
>     "build": "tsup src/index.ts --format esm,cjs --dts",
>     "dev": "tsup src/index.ts --watch",
>     "typecheck": "tsc --noEmit"
>   }
> }
> ```
>
> Módulos internos do core: `compress.ts`, `probe.ts`, `profiles.ts`, `queue.ts`, `watcher.ts`, `hardware.ts`, `report.ts`. Todos exportados via `src/index.ts`.
>
> ---
>
> **`apps/api` — servidor HTTP com Fastify**
>
> `apps/api/package.json`:
> ```json
> {
>   "name": "@shrinkcast/api",
>   "version": "0.0.0",
>   "dependencies": {
>     "@shrinkcast/core": "workspace:*",
>     "@shrinkcast/shared": "workspace:*",
>     "fastify": "^4.27.0",
>     "@fastify/multipart": "^8.3.0",
>     "@fastify/websocket": "^10.0.0",
>     "@fastify/cors": "^9.0.0",
>     "@fastify/static": "^7.0.0",
>     "zod": "^3.23.0"
>   },
>   "scripts": {
>     "dev": "tsx watch src/index.ts",
>     "build": "tsup src/index.ts --format esm --dts",
>     "start": "node dist/index.js",
>     "typecheck": "tsc --noEmit"
>   }
> }
> ```
>
> Rotas obrigatórias:
> ```
> POST   /upload              → recebe arquivo via multipart, enfileira no ShrinkQueue, retorna jobId
> GET    /jobs                → lista todos os jobs
> GET    /jobs/:id            → status de um job específico
> DELETE /jobs/:id            → cancela um job
> GET    /jobs/:id/download   → baixa o arquivo comprimido
> WS     /jobs/:id/progress   → stream de progresso em tempo real via WebSocket
> POST   /probe               → analisa um arquivo sem comprimir
> GET    /profiles            → retorna os perfis disponíveis
> ```
>
> ---
>
> **`apps/web` — frontend Vite + React**
>
> Criar com:
> ```bash
> cd apps && pnpm create vite web --template react-ts
> ```
>
> `apps/web/package.json`:
> ```json
> {
>   "name": "@shrinkcast/web",
>   "dependencies": {
>     "@shrinkcast/shared": "workspace:*",
>     "react": "^18.3.0",
>     "react-dom": "^18.3.0"
>   },
>   "devDependencies": {
>     "vite": "^5.0.0",
>     "@vitejs/plugin-react": "^4.0.0"
>   },
>   "scripts": {
>     "dev": "vite",
>     "build": "vite build",
>     "typecheck": "tsc --noEmit"
>   }
> }
> ```
>
> `apps/web/vite.config.ts`:
> ```ts
> import { defineConfig } from 'vite'
> import react from '@vitejs/plugin-react'
> import path from 'path'
>
> export default defineConfig({
>   plugins: [react()],
>   resolve: {
>     alias: {
>       '@shrinkcast/shared': path.resolve(__dirname, '../../packages/shared/src')
>     }
>   },
>   server: {
>     proxy: {
>       '/upload': 'http://localhost:3000',
>       '/jobs': 'http://localhost:3000',
>       '/profiles': 'http://localhost:3000',
>       '/probe': 'http://localhost:3000',
>       '/ws': {
>         target: 'ws://localhost:3000',
>         ws: true
>       }
>     }
>   }
> })
> ```
>
> ---
>
> **Ordem de dependências entre pacotes:**
> ```
> shared
>   └── core  (depende de shared)
>   └── api   (depende de core + shared)
>   └── web   (depende de shared)
> ```
>
> ---
>
> **Comandos do dia a dia:**
> ```bash
> # instalar tudo
> pnpm install
>
> # rodar tudo em dev
> pnpm dev
>
> # rodar separado
> pnpm --filter @shrinkcast/api dev
> pnpm --filter @shrinkcast/web dev
>
> # build completo na ordem correta
> pnpm build
>
> # adicionar dependência em um pacote específico
> pnpm --filter @shrinkcast/api add fastify
> pnpm --filter @shrinkcast/web add react-query
>
> # adicionar dependência de dev na raiz
> pnpm add typescript -D -w
> ```

---

Pode colar direto no **Bolt**, **Lovable**, **ChatGPT** ou qualquer agente de código.