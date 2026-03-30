import { parentPort, workerData } from 'worker_threads'
import { compress, CompressEmitter } from '../compress.js'
import { Job } from '@shrinkcast/shared'

if (!parentPort) throw new Error('Worker must be spawned from a parent thread')

async function run() {
  const job = workerData as Job
  const emitter = new CompressEmitter()

  emitter.on('progress', (payload) => {
    parentPort?.postMessage({ type: 'progress', payload })
  })

  try {
    const result = await compress(job, undefined, emitter)
    parentPort?.postMessage({ type: 'done', result })
  } catch (err: any) {
    parentPort?.postMessage({ type: 'error', error: err.message })
  }
}

run()
