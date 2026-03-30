export type Codec = 'h264' | 'h265'
export type Resolution = 'original' | '1080p' | '720p' | '480p'
export type ProfileName = 'high' | 'balanced' | 'small'
export type JobStatus = 'waiting' | 'compressing' | 'done' | 'failed' | 'cancelled'

export interface CompressionProfile {
  name: ProfileName
  crf: number
  codec: Codec
  resolution: Resolution
  maxFps: number | 'original'
  preset: string
}

export interface ProbeResult {
  filename: string
  codec: string
  resolution: { width: number; height: number }
  bitrate: number
  duration: number
  fps: number
  size: number
}

export interface ProgressEvent {
  jobId: string
  percent: number
  currentTime: number
  fps: number
  eta: number
}

export interface JobResult {
  jobId: string
  inputFile: string
  outputFile: string
  inputSize: number
  outputSize: number
  reductionPercent: number
  elapsed: number
  codec: Codec
  profile: ProfileName
  hwAccelUsed: boolean
}

export interface JobError {
  jobId: string
  file: string
  reason: string
  ffmpegLog: string
}

export interface Job {
  id: string
  inputFile: string
  outputFile: string
  profile: CompressionProfile
  status: JobStatus
  attempts: number
  result?: JobResult
  error?: string
}
