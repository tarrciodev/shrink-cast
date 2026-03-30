Aqui está o prompt atualizado com TypeScript:

---

> Construa o backend completo do **ShrinkCast**, um motor de compressão de vídeo em Node.js com **TypeScript** focado em alta performance. O objetivo é máximo throughput e responsividade — nunca bloquear o event loop, nunca desperdiçar ciclos de CPU, nunca deixar o usuário sem feedback.
>
> **Stack de tecnologia:**
> - Node.js + **TypeScript** com `tsconfig` estrito (`strict: true`, `noUncheckedIndexedAccess: true`)
> - `fluent-ffmpeg` com tipos via `@types/fluent-ffmpeg`
> - `ffmpeg-static` e `ffprobe-static` para empacotar os binários (sem dependência externa)
> - `worker_threads` para tarefas pesadas de CPU e gerenciamento de fila
> - `EventEmitter` tipado com generics para streaming de progresso em tempo real
> - `chalk` + `ora` para feedback no terminal
> - `commander` para parsing de argumentos CLI
> - `zod` para validação e inferência de tipos de configurações
> - `tsx` para executar TypeScript diretamente em desenvolvimento
> - `tsup` para build de produção
>
> **Tipos globais — criar em `src/types.ts`:**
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
> **Módulos principais:**
>
> `probe.ts` — Antes de qualquer compressão, analisa o arquivo de entrada com ffprobe. Retorna um `Promise<ProbeResult>`. Tipado completamente, sem `any`.
>
> `profiles.ts` — Define os 3 perfis como `Record<ProfileName, CompressionProfile>`:
> - **high**: CRF 20, H.264, resolução original, fps original, preset `fast`
> - **balanced**: CRF 26, H.264, limite de 1080p, limite de 30fps, preset `fast`
> - **small**: CRF 32, H.265 (HEVC), limite de 720p, limite de 30fps, preset `fast`
>
> `compress.ts` — Função principal `compress(job: Job, signal: AbortSignal): Promise<JobResult>`. Deve:
> - Usar `fluent-ffmpeg` com tipos corretos
> - Emitir eventos tipados via `EventEmitter` com generics: `emitter.emit('progress', payload: ProgressEvent)`
> - Suportar cancelamento via AbortSignal
> - Nunca carregar o vídeo na memória — sempre processar via stream
> - Deletar o arquivo de saída incompleto em caso de erro ou cancelamento
>
> `queue.ts` — Classe `ShrinkQueue` que estende `EventEmitter` com eventos tipados. Deve:
> - Aceitar múltiplos arquivos e enfileirar como `Job[]`
> - Processar N jobs em paralelo via `worker_threads` (N = `os.cpus().length - 1`, mínimo 1)
> - Expor métodos: `add(files: string[], profile: ProfileName): void`, `pause(): void`, `resume(): void`, `cancel(jobId?: string): void`
> - Emitir: `job:start`, `job:progress`, `job:done`, `job:failed`, `queue:empty`
>
> `watcher.ts` — Função `watchFolder(inputDir: string, outputDir: string, profile: ProfileName): FSWatcher`. Usa `chokidar` com tipos. Mantém cache em `.shrinkcast-cache.json` com tipo `Record<string, string>` (hash → filename).
>
> `report.ts` — Função `printReport(result: JobResult): void`. Exibe resumo formatado no terminal com `chalk`. Percentual de redução em verde se > 30%, amarelo se 10–30%, vermelho se < 10%.
>
> `hardware.ts` — Módulo que detecta aceleração por hardware disponível. Retorna `Promise<HardwareEncoder | null>` onde `HardwareEncoder = 'h264_videotoolbox' | 'h264_nvenc' | 'h264_amf'`. Faz fallback automático para software se nenhum encoder for encontrado.
>
> `index.ts` — Entry point CLI com `commander`. Totalmente tipado. Comandos:
> - `shrinkcast compress <arquivo|glob>`
> - `shrinkcast batch <pasta>`
> - `shrinkcast watch <pasta>`
> - `shrinkcast probe <arquivo>`
> Flags globais: `--profile`, `--crf`, `--codec`, `--resolution`, `--output`, `--concurrency`, `--dry-run`
>
> **Requisitos de performance:**
> - Usar `worker_threads` — nunca executar FFmpeg de forma síncrona nem bloquear o event loop
> - Detectar cores da CPU com `os.cpus().length` e definir concorrência automaticamente
> - Habilitar aceleração por hardware via `hardware.ts` com fallback transparente
> - Usar `-movflags +faststart` em todos os outputs MP4
> - Progresso via parsing do `stderr` — nunca fazer polling no sistema de arquivos
> - Evitar recodificação se o arquivo já estiver dentro das specs do perfil (probe primeiro)
>
> **Tratamento de erros:**
> - Deletar arquivo de saída incompleto se o FFmpeg falhar ou for cancelado
> - Tentar novamente até 2 vezes antes de marcar o job como `failed`
> - Emitir `JobError` estruturado com `{ jobId, file, reason, ffmpegLog }`
> - Nunca usar `any` — usar `unknown` e fazer narrowing explícito
>
> **Estrutura de pastas:**
> ```
> shrinkcast/
> ├── src/
> │   ├── types.ts
> │   ├── compress.ts
> │   ├── probe.ts
> │   ├── profiles.ts
> │   ├── queue.ts
> │   ├── watcher.ts
> │   ├── hardware.ts
> │   └── report.ts
> ├── workers/
> │   └── encode.worker.ts
> ├── index.ts
> ├── tsconfig.json
> ├── tsup.config.ts
> └── package.json
> ```
>
> **Scripts no `package.json`:**
> ```json
> "dev": "tsx watch index.ts",
> "build": "tsup",
> "start": "node dist/index.js",
> "typecheck": "tsc --noEmit"
> ```

---

A principal adição em relação ao prompt anterior é o arquivo `src/types.ts` com todas as interfaces centralizadas, o uso de `EventEmitter` com generics para eventos 100% tipados, `zod` para validar e inferir tipos de configs vindas da CLI, e a regra de nunca usar `any`.