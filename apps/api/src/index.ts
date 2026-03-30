import Fastify from 'fastify'
import multipart from '@fastify/multipart'
import websocket from '@fastify/websocket'
import cors from '@fastify/cors'
import fastifyStatic from '@fastify/static'
import { ShrinkQueue, probe } from '@shrinkcast/core'
import { PROFILES, ProfileName } from '@shrinkcast/shared'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { pipeline } from 'stream/promises'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UPLOAD_DIR = path.join(__dirname, '../uploads')
const OUTPUT_DIR = path.join(__dirname, '../outputs')

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR)
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR)

const fastify = Fastify({ logger: true })
const queue = new ShrinkQueue()

queue.on('job:failed', (payload) => {
  fastify.log.error(payload, 'Job failed')
})

await fastify.register(cors)
await fastify.register(multipart, {
  limits: {
    fileSize: 1024 * 1024 * 1024 // 1GB
  }
})
await fastify.register(websocket)
await fastify.register(fastifyStatic, {
  root: OUTPUT_DIR,
  prefix: '/download/',
})

// Routes
fastify.get('/profiles', async () => {
  return PROFILES
})

fastify.post('/upload', async (req, reply) => {
  const data = await req.file()
  if (!data) return reply.code(400).send({ error: 'No file uploaded' })

  const query = req.query as { profile?: ProfileName }
  const profileName = query.profile || 'high'
  const filePath = path.join(UPLOAD_DIR, data.filename)
  
  await pipeline(data.file, fs.createWriteStream(filePath))
  
  queue.add([filePath], profileName, OUTPUT_DIR)
  const job = queue.getJobs().find((j: any) => j.inputFile === filePath)
  
  return { jobId: job?.id }
})

fastify.get('/jobs', async () => {
  return queue.getJobs()
})

fastify.get('/jobs/:id', async (req, reply) => {
  const { id } = req.params as { id: string }
  const job = queue.getJobs().find((j: any) => j.id === id)
  if (!job) return reply.code(404).send({ error: 'Job not found' })
  return job
})

fastify.delete('/jobs/:id', async (req, reply) => {
  const { id } = req.params as { id: string }
  queue.cancel(id)
  return { success: true }
})

fastify.get('/jobs/:id/open', async (req, reply) => {
  const { id } = req.params as { id: string }
  const job = queue.getJobs().find((j: any) => j.id === id)
  if (!job) return reply.code(404).send({ error: 'Job not found' })
  
  const { exec } = await import('child_process')
  const folder = path.dirname(job.outputFile)
  
  // Use xdg-open for Linux, open for macOS, start for Windows
  const openCommand = process.platform === 'win32' ? 'start' : 
                      process.platform === 'darwin' ? 'open' : 'xdg-open'
  
  exec(`${openCommand} "${folder}"`)
  return { success: true }
})

fastify.post('/probe', async (req, reply) => {
  const data = await req.file()
  if (!data) return reply.code(400).send({ error: 'No file uploaded' })

  const filePath = path.join(UPLOAD_DIR, `probe_${data.filename}`)
  await pipeline(data.file, fs.createWriteStream(filePath))
  
  const result = await probe(filePath)
  fs.unlinkSync(filePath)
  return result
})

// WebSocket for progress
fastify.get('/jobs/:id/progress', { websocket: true }, (connection, req) => {
  const { id } = req.params as { id: string }
  
  const onProgress = (payload: any) => {
    if (payload.jobId === id) {
      connection.socket.send(JSON.stringify(payload))
    }
  }

  queue.on('job:progress', onProgress)
  connection.socket.on('close', () => {
    queue.off('job:progress', onProgress)
  })
})

const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()
