import ffmpeg from 'fluent-ffmpeg'
import ffmpegPathModule from 'ffmpeg-static'

const ffmpegPath = typeof ffmpegPathModule === 'string' 
  ? ffmpegPathModule 
  : (ffmpegPathModule as any).default

if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath)
}

let cachedEncoder: string | null = null

export async function detectHardwareEncoder(): Promise<string | null> {
  if (cachedEncoder) return cachedEncoder

  return new Promise((resolve) => {
    ffmpeg.getAvailableCodecs((err: Error | null, codecs: any) => {
      if (err) return resolve(null)

      // Prioritize common PC hardware encoders, exclude v4l2m2m which is often unreliable in static builds
      const encoders = ['h264_nvenc', 'h264_qsv', 'h264_vaapi']
      for (const encoder of encoders) {
        if (codecs[encoder] && codecs[encoder].canEncode) {
          cachedEncoder = encoder
          return resolve(encoder)
        }
      }
      resolve(null)
    })
  })
}
