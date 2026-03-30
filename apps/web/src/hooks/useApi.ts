const API_BASE = 'http://localhost:3000'

export async function uploadFile(file: File, profile: string): Promise<{ jobId: string }> {
  const formData = new FormData()
  formData.append('file', file)
  
  const res = await fetch(`${API_BASE}/upload?profile=${profile}`, {
    method: 'POST',
    body: formData
  })
  return res.json()
}

export async function fetchJobs(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/jobs`)
  return res.json()
}

export async function fetchJob(id: string): Promise<any> {
  const res = await fetch(`${API_BASE}/jobs/${id}`)
  return res.json()
}

export async function cancelJob(id: string): Promise<void> {
  await fetch(`${API_BASE}/jobs/${id}`, { method: 'DELETE' })
}

export async function fetchProfiles(): Promise<any> {
  const res = await fetch(`${API_BASE}/profiles`)
  return res.json()
}

export function createProgressSocket(jobId: string, onMessage: (data: any) => void): WebSocket {
  const ws = new WebSocket(`ws://localhost:3000/jobs/${jobId}/progress`)
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data)
    onMessage(data)
  }
  return ws
}

export async function openJobFolder(id: string): Promise<void> {
  await fetch(`${API_BASE}/jobs/${id}/open`)
}
