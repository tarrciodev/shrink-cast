import ffmpeg from 'fluent-ffmpeg'
import { EventEmitter } from 'events'
import fs from 'fs'
import { 
  Job, 
  JobResult, 
  ProgressEvent, 
  Codec, 
  Resolution,
  PROFILES
} from '@shrinkcast/shared'
import { detectHardwareEncoder } from './hardware.js'

export class CompressEmitter extends EventEmitter {
  on(event: 'progress', listener: (payload: ProgressEvent) => void): this {
    return super.on(event, listener)
  }
  emit(event: 'progress', payload: ProgressEvent): boolean {
    return super.emit(event, payload)
  }
}

export async function compress(
  job: Job, 
  signal?: AbortSignal,
  emitter?: CompressEmitter
): Promise<JobResult> {
  const startTime = Date.now()
  let hwEncoder = await detectHardwareEncoder()
  let retryWithSoftware = false

  const runEncode = (encoder: string | null): Promise<JobResult> => {
    return new Promise((resolve, reject) => {
      const { profile, inputFile, outputFile } = job
      const command = ffmpeg(inputFile)
      const isSoftware = !encoder || encoder.startsWith('libx')

      if (encoder) {
        command.videoCodec(encoder)
      } else {
        command.videoCodec(profile.codec === 'h265' ? 'libx265' : 'libx264')
      }

      const options = ['-movflags +faststart']
      if (isSoftware) {
        options.push(`-crf ${profile.crf}`)
        options.push(`-preset ${profile.preset}`)
      } else {
        // Hardware encoders usually need different quality controls
        // For now using safe defaults, could be expanded per encoder type
        if (encoder === 'h264_nvenc') {
          options.push('-rc vbr', '-cq 24', '-preset p4')
        } else if (encoder === 'h264_qsv') {
          options.push('-global_quality 24', '-preset fast')
        } else if (encoder === 'h264_vaapi') {
          options.push('-qp 24')
        }
      }

      command.outputOptions(options)

      if (profile.resolution !== 'original') {
        const scale = profile.resolution === '1080p' ? '1920x1080' : 
                      profile.resolution === '720p' ? '1280x720' : '854x480'
        command.size(scale)
      }

      if (profile.maxFps !== 'original') {
        command.fps(profile.maxFps)
      }

      command
        .on('progress', (progress: { percent?: number; timemark?: string; currentFps?: number }) => {
          if (emitter) {
            const currentTime = progress.timemark ? 
              progress.timemark.split(':').reduce((acc: number, time: string) => (acc * 60) + +time, 0) : 0
              
            emitter.emit('progress', {
              jobId: job.id,
              percent: Math.min(100, Math.max(0, progress.percent || 0)),
              currentTime,
              fps: progress.currentFps || 0,
              eta: 0 
            })
          }
        })
        .on('error', (err, stdout, stderr) => {
          if (fs.existsSync(outputFile)) {
            fs.unlinkSync(outputFile)
          }

          // Detect if error is hardware encoder related
          const isHwError = stderr && (
            stderr.includes('Could not find a valid device') ||
            stderr.includes('Error while opening encoder') ||
            stderr.includes('can\'t configure encoder') ||
            stderr.includes('Unknown encoder')
          )

          if (isHwError && encoder && !retryWithSoftware) {
            retryWithSoftware = true
            console.log(`Hardware encoder ${encoder} failed, falling back to software...`)
          }

          const errorMessage = stderr ? `${err.message}\nFFMPEG Output:\n${stderr}` : err.message
          reject(new Error(errorMessage))
        })
        .on('end', () => {
          const statsIn = fs.statSync(inputFile)
          const statsOut = fs.statSync(outputFile)
          const elapsed = (Date.now() - startTime) / 1000

          resolve({
            jobId: job.id,
            inputFile,
            outputFile,
            inputSize: statsIn.size,
            outputSize: statsOut.size,
            reductionPercent: ((statsIn.size - statsOut.size) / statsIn.size) * 100,
            elapsed,
            codec: profile.codec,
            profile: profile.name,
            hwAccelUsed: !!encoder && !isSoftware
          })
        })
        .save(outputFile)

      if (signal) {
        signal.addEventListener('abort', () => {
          command.kill('SIGKILL')
          if (fs.existsSync(outputFile)) {
            fs.unlinkSync(outputFile)
          }
          reject(new Error('Job cancelled'))
        })
      }
    })
  }

  try {
    return await runEncode(hwEncoder)
  } catch (err) {
    if (retryWithSoftware) {
      return await runEncode(null)
    }
    throw err
  }
}
