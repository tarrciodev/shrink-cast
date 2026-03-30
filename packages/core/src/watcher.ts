import chokidar from 'chokidar'
import fs from 'fs'
import path from 'path'
import { ProfileName, CACHE_FILE } from '@shrinkcast/shared'
import { ShrinkQueue } from './queue.js'

export function watchFolder(
  inputDir: string, 
  outputDir: string, 
  profile: ProfileName,
  queue: ShrinkQueue
) {
  const cachePath = path.join(inputDir, CACHE_FILE)
  let cache: Record<string, string> = {}

  if (fs.existsSync(cachePath)) {
    try {
      cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'))
    } catch {
      cache = {}
    }
  }

  const watcher = chokidar.watch(inputDir, {
    ignored: [/(^|[\/\\])\../, outputDir], // ignore hidden and output
    persistent: true
  })

  watcher.on('add', (filePath) => {
    const ext = path.extname(filePath).toLowerCase()
    if (['.mp4', '.mkv', '.mov', '.avi'].includes(ext)) {
       const stats = fs.statSync(filePath)
       const key = `${filePath}:${stats.size}:${stats.mtimeMs}`
       
       if (!cache[key]) {
         queue.add([filePath], profile, outputDir)
         cache[key] = 'processed'
         fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2))
       }
    }
  })

  return watcher
}
