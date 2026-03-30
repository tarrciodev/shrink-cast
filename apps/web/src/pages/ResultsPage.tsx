import { useParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchJob, openJobFolder } from '../hooks/useApi'
import { Job } from '@shrinkcast/shared'

export default function ResultsPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!jobId) return

    fetchJob(jobId)
      .then(data => {
        setJob(data)
        setLoading(false)
      })
      .catch(err => {
        setError('Failed to load job details')
        setLoading(false)
      })
  }, [jobId])

  const handleOpenFolder = () => {
    if (jobId) openJobFolder(jobId)
  }

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    return [hrs, mins, secs]
      .map(v => v < 10 ? '0' + v : v)
      .filter((v, i) => v !== '00' || i > 0)
      .join(':')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-surface">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-12 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Job Not Found</h2>
        <p className="text-on-surface-variant max-w-md mb-8">
          We couldn't find the results for this job. It might have been deleted or the server restarted.
        </p>
        <Link to="/" className="px-6 py-3 bg-primary text-on-primary rounded-xl font-bold">
          Back to Home
        </Link>
      </div>
    )
  }

  const isFailed = job.status === 'failed'
  const isDone = job.status === 'done'
  const isCompressing = job.status === 'compressing'

  if (isFailed || (isDone && !job.result)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-12 text-center">
        <h2 className="text-2xl font-bold text-red-400 mb-4">Optimization Failed</h2>
        <p className="text-on-surface-variant max-w-md mb-8">
          {`Error: ${job.error || 'Unknown error occurred during compression.'}`}
        </p>
        <div className="flex gap-4">
          <Link to="/" className="px-6 py-3 bg-primary text-on-primary rounded-xl font-bold hover:brightness-110 transition-all">
            Try Again
          </Link>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-3 bg-surface-container text-white rounded-xl font-bold border border-outline-variant/20 hover:bg-surface-container-high transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (isCompressing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-12 text-center bg-surface relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] animate-pulse" />
        
        <div className="relative z-10 w-full max-w-md">
          <div className="mb-12">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-primary/20">
              <span className="material-symbols-outlined text-primary text-3xl animate-spin">sync</span>
            </div>
            <h2 className="text-3xl font-headline font-bold text-white mb-4">Optimizing your video...</h2>
            <p className="text-on-surface-variant font-body">
              This might take a few minutes depending on the file size.
            </p>
          </div>
          
          <div className="bg-surface-container p-8 rounded-2xl border border-outline-variant/10">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-mono text-on-surface-variant uppercase tracking-widest">
                <span>Current Status</span>
                <span className="text-primary">In Gear</span>
              </div>
              <div className="h-2 w-full bg-surface-container-low rounded-full overflow-hidden">
                <div className="h-full bg-primary animate-[shimmer_2s_infinite] w-[60%]" />
              </div>
            </div>
          </div>

          <p className="mt-8 text-[10px] font-mono text-on-surface-variant uppercase tracking-[0.3em] opacity-40">
            KINETIC ENGINE v1.0
          </p>
        </div>
      </div>
    )
  }

  const result = job.result as NonNullable<typeof job.result>
  const circumference = 2 * Math.PI * 70
  const offset = circumference - (result.reductionPercent / 100) * circumference

  return (
    <div className="pt-16 flex flex-col items-center justify-center p-12 relative overflow-hidden min-h-[calc(100vh-4rem)]">
      {/* Blurred background accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-container/5 rounded-full blur-[120px] pointer-events-none" />

      <section className="relative z-10 w-full max-w-2xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h2 className="font-headline text-4xl font-bold tracking-tight text-white mb-2">
            Compression Complete
          </h2>
          <p className="text-on-surface-variant font-body flex items-center justify-center gap-2">
            Your file has been optimized with kinetic precision.
            {result.hwAccelUsed && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                <span className="material-symbols-outlined text-[12px] mr-1 uppercase">bolt</span>
                HARDWARE_ACCEL
              </span>
            )}
          </p>
        </div>

        {/* Results Card */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[8px] p-10 relative overflow-hidden group">
          {/* Glowing corner accent */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[40px] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Left: Stats */}
            <div className="space-y-8">
              <div>
                <p className="text-[10px] font-mono text-on-surface-variant uppercase tracking-[0.2em] mb-3">
                  Input Metadata
                </p>
                <div className="flex justify-between items-end border-b border-outline-variant/30 pb-2">
                  <span className="text-on-surface font-body text-sm">Original Size</span>
                  <span className="font-mono text-lg text-white font-medium">{formatSize(result.inputSize)}</span>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-mono text-on-surface-variant uppercase tracking-[0.2em] mb-3">
                  Output Result
                </p>
                <div className="flex justify-between items-end border-b border-primary/30 pb-2">
                  <span className="text-on-surface font-body text-sm">Compressed Size</span>
                  <span className="font-mono text-lg text-primary font-bold">{formatSize(result.outputSize)}</span>
                </div>
              </div>
              <div className="pt-4">
                <button 
                  onClick={handleOpenFolder}
                  className="w-full h-12 bg-primary-container text-on-primary-container rounded-xl font-body font-bold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition-all active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined text-[20px]">folder_open</span>
                  Open output folder
                </button>
              </div>
            </div>

            {/* Right: SVG Ring */}
            <div className="flex flex-col items-center justify-center p-6 bg-surface-container-low rounded-xl border border-outline-variant/10">
              <p className="text-[10px] font-mono text-on-surface-variant uppercase tracking-[0.2em] mb-4">
                Space Saved
              </p>
              <div className="relative flex items-center justify-center">
                <svg className="w-40 h-40 transform -rotate-90">
                  <circle
                    className="text-outline-variant/20"
                    cx="80" cy="80" r="70"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <circle
                    className="text-primary-container"
                    cx="80" cy="80" r="70"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    style={{ filter: 'drop-shadow(0 0 8px rgba(0, 253, 135, 0.3))' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-5xl font-bold text-primary-container">
                    +{Math.round(result.reductionPercent)}%
                  </span>
                </div>
              </div>
              <div className="mt-6 flex flex-col items-center">
                <span className="text-[11px] font-mono text-on-surface-variant">
                  OPTIMIZATION_LEVEL: {result.profile.toUpperCase()}
                </span>
                <div className="flex gap-1 mt-2">
                  <div className="w-1.5 h-1.5 bg-primary" />
                  <div className={`w-1.5 h-1.5 ${result.profile !== 'high' ? 'bg-primary' : 'bg-outline-variant/30'}`} />
                  <div className={`w-1.5 h-1.5 ${result.profile === 'small' ? 'bg-primary' : 'bg-outline-variant/30'}`} />
                  <div className="w-1.5 h-1.5 bg-outline-variant/30" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Tagline */}
        <div className="mt-12 text-center">
          <p className="text-on-surface-variant/40 font-mono text-[10px] uppercase tracking-[0.3em]">
            Compressed by ShrinkCast
          </p>
        </div>
      </section>

      {/* Secondary Stats */}
      <div className="mt-12 w-full max-w-4xl grid grid-cols-3 gap-6 opacity-60 hover:opacity-100 transition-opacity duration-500">
        <div className="bg-surface-container p-5 rounded-lg border border-outline-variant/10 flex flex-col gap-3">
          <span className="material-symbols-outlined text-primary">speed</span>
          <div>
            <p className="text-xs font-mono text-on-surface-variant uppercase">Time Elapsed</p>
            <p className="font-mono text-white">{formatTime(result.elapsed)}</p>
          </div>
        </div>
        <div className="bg-surface-container p-5 rounded-lg border border-outline-variant/10 flex flex-col gap-3">
          <span className="material-symbols-outlined text-primary">high_quality</span>
          <div>
            <p className="text-xs font-mono text-on-surface-variant uppercase">Codec</p>
            <p className="font-mono text-white">{result.codec.toUpperCase()}</p>
          </div>
        </div>
        <div className={`p-5 rounded-lg border flex flex-col gap-3 transition-colors ${result.hwAccelUsed ? 'bg-primary/5 border-primary/20' : 'bg-surface-container border-outline-variant/10'}`}>
          <span className={`material-symbols-outlined ${result.hwAccelUsed ? 'text-primary' : 'text-on-surface-variant'}`}>{result.hwAccelUsed ? 'bolt' : 'speed_low'}</span>
          <div>
            <p className="text-xs font-mono text-on-surface-variant uppercase">Engine Mode</p>
            <p className={`font-mono font-bold ${result.hwAccelUsed ? 'text-primary' : 'text-white'}`}>{result.hwAccelUsed ? 'GPU_ACCELERATED' : 'CPU_ONLY'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
