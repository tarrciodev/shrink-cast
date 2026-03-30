// import { EventEmitter } from 'events'
import type { JobStatus, JobResult, ProgressEvent } from '@shrinkcast/shared'
import { Job, ProfileName, PROFILES } from '@shrinkcast/shared'
import { Worker } from 'worker_threads'
import path from 'path'
import os from 'os'
import { fileURLToPath } from 'url'
import EventEmitter from 'events'

export class ShrinkQueue extends EventEmitter {
  private queue: Job[] = []
  private activeJobs: Map<string, Worker> = new Map()
  private concurrency: number
  private isPaused: boolean = false

  constructor(concurrency = os.cpus().length - 1) {
    super()
    this.concurrency = Math.max(1, concurrency)
  }

  add(files: string[], profileName: ProfileName, outputDir: string): void {
    const profile = PROFILES[profileName]
    const newJobs: Job[] = files.map(file => ({
      id: Math.random().toString(36).substring(7),
      inputFile: file,
      outputFile: path.join(outputDir, `shrink_${path.basename(file)}`),
      profile,
      status: 'waiting',
      attempts: 0
    }))

    this.queue.push(...newJobs)
    this.process()
  }

  async process(): Promise<void> {
    if (this.isPaused || this.activeJobs.size >= this.concurrency) return

    const nextJob = this.queue.find(j => j.status === 'waiting')
    if (!nextJob) {
      if (this.activeJobs.size === 0) this.emit('queue:empty')
      return
    }

    nextJob.status = 'compressing'

    // Worker path relative to the built index.js/cli.js in dist/
    // Worker path relative to the built index.js/cli.js in dist/
    const workerPath = new URL('./workers/encode.worker.js', import.meta.url)
    const worker = new Worker(workerPath, {
      workerData: nextJob
    })

    this.activeJobs.set(nextJob.id, worker)
    this.emit('job:start', nextJob)

    worker.on('message', (msg:
      | { type: 'progress'; payload: ProgressEvent }
      | { type: 'done'; result: JobResult }
      | { type: 'error'; error: string }
    ) => {
      if (msg.type === 'progress') {
        this.emit('job:progress', msg.payload)
      } else if (msg.type === 'done') {
        nextJob.status = 'done'
        nextJob.result = msg.result
        this.activeJobs.delete(nextJob.id)
        this.emit('job:done', msg.result)
        this.process()
      } else if (msg.type === 'error') {
        this.handleError(nextJob, msg.error)
      }
    })

    worker.on('error', (err) => {
      this.handleError(nextJob, err.message)
    })

    worker.on('exit', (code) => {
      if (code !== 0 && nextJob.status === 'compressing') {
        this.handleError(nextJob, `Worker exited with code ${code}`)
      }
    })
  }

  private handleError(job: Job, reason: string) {
    job.attempts++
    this.activeJobs.delete(job.id)

    if (job.attempts < 2) {
      job.status = 'waiting'
    } else {
      job.status = 'failed'
      job.error = reason
      this.emit('job:failed', {
        jobId: job.id,
        file: job.inputFile,
        reason,
        ffmpegLog: ''
      })
    }
    this.process()
  }

  pause(): void {
    this.isPaused = true
  }

  resume(): void {
    this.isPaused = false
    this.process()
  }

  cancel(jobId?: string): void {
    if (jobId) {
      const worker = this.activeJobs.get(jobId)
      worker?.terminate()
      this.activeJobs.delete(jobId)
      const job = this.queue.find(j => j.id === jobId)
      if (job) job.status = 'cancelled'
    } else {
      for (const worker of this.activeJobs.values()) {
        worker.terminate()
      }
      this.activeJobs.clear()
      this.queue.forEach(j => j.status = 'cancelled')
    }
  }

  getJobs(): Job[] {
    return this.queue
  }
}
