import ffmpeg from 'fluent-ffmpeg'
import ffprobePathModule from 'ffprobe-static'
import { ProbeResult } from '@shrinkcast/shared'

const ffprobePath = typeof ffprobePathModule === 'string'
  ? ffprobePathModule
  : (ffprobePathModule as any).path || (ffprobePathModule as any).default

ffmpeg.setFfprobePath(ffprobePath)

export async function probe(inputFile: string): Promise<ProbeResult> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(inputFile, (err: Error | null, metadata: any) => {
      if (err) return reject(err)

      const stream = metadata.streams.find((s: any) => s.codec_type === 'video')
      
      if (!stream) {
        return reject(new Error('No video stream found'))
      }

      const { format } = metadata

      const fps = stream.r_frame_rate ? (([num, den]) => +num / (+den || 1))(stream.r_frame_rate.split('/')) : 0

      resolve({
        filename: inputFile,
        codec: stream.codec_name || 'unknown',
        resolution: {
          width: stream.width || 0,
          height: stream.height || 0
        },
        bitrate: parseInt(format.bit_rate || '0', 10),
        duration: parseFloat(format.duration || '0'),
        fps,
        size: parseInt(format.size || '0', 10)
      })
    })
  })
}
