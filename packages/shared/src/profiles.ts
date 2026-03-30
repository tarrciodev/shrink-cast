import { CompressionProfile, ProfileName } from './types.js'

export const PROFILES: Record<ProfileName, CompressionProfile> = {
  high: {
    name: 'high',
    crf: 20,
    codec: 'h264',
    resolution: 'original',
    maxFps: 'original',
    preset: 'fast'
  },
  balanced: {
    name: 'balanced',
    crf: 26,
    codec: 'h264',
    resolution: '1080p',
    maxFps: 30,
    preset: 'fast'
  },
  small: {
    name: 'small',
    crf: 32,
    codec: 'h265',
    resolution: '720p',
    maxFps: 30,
    preset: 'fast'
  }
}
