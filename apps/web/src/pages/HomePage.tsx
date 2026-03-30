import { useState, useCallback, useRef } from 'react'
import { uploadFile } from '../hooks/useApi'
import { ProfileName } from '@shrinkcast/shared'
import { useNavigate } from 'react-router-dom'

type Preset = 'high' | 'balanced' | 'small'

interface ProgressState {
  fileName: string
  percent: number
  eta: string
  inputSize: string
  estimatedSize: string
  ratio: string
  isActive: boolean
}

export default function HomePage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [preset, setPreset] = useState<Preset>('balanced')
  const [crf, setCrf] = useState(23)
  const [encoder, setEncoder] = useState<'h264' | 'h265'>('h265')
  const [resolution, setResolution] = useState('1080p')
  const [isDragging, setIsDragging] = useState(false)
  const [progress, setProgress] = useState<ProgressState>({
    fileName: '',
    percent: 0,
    eta: '',
    inputSize: '',
    estimatedSize: '',
    ratio: '',
    isActive: false,
  })

  const profileMap: Record<Preset, ProfileName> = {
    high: 'high',
    balanced: 'balanced',
    small: 'small',
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFiles = Array.from(e.dataTransfer.files).filter(f =>
      /\.(mp4|mkv|mov|avi|webm)$/i.test(f.name)
    )
    if (droppedFiles.length > 0) setFiles(droppedFiles)
  }, [])

  const handleFileSelect = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (selectedFiles.length > 0) setFiles(selectedFiles)
  }, [])

  const handleCompress = async () => {
    if (files.length === 0) return

    setProgress({
      fileName: files[0].name,
      percent: 0,
      eta: 'Calculating...',
      inputSize: formatBytes(files[0].size),
      estimatedSize: '...',
      ratio: '...',
      isActive: true,
    })

    try {
      const data = await uploadFile(files[0], profileMap[preset])

      // Simulate progress for demo
      let p = 0
      const interval = setInterval(() => {
        p += Math.random() * 15
        if (p >= 100) {
          p = 100
          clearInterval(interval)
          setTimeout(() => {
            navigate(`/results/${data.jobId || 'demo'}`)
          }, 500)
        }
        setProgress(prev => ({
          ...prev,
          percent: Math.min(p, 100),
          eta: p >= 100 ? 'Complete' : `${Math.ceil((100 - p) / 12)}m ${Math.ceil(Math.random() * 59)}s remaining`,
          estimatedSize: `${(files[0].size * 0.35 / (1024 * 1024)).toFixed(1)} MB`,
          ratio: `-${(65 + Math.random() * 10).toFixed(1)}%`,
        }))
      }, 800)
    } catch (err) {
      console.error('Upload failed:', err)
      setProgress(prev => ({ ...prev, isActive: false }))
    }
  }

  const handleAbort = () => {
    setProgress(prev => ({ ...prev, isActive: false }))
  }

  return (
    <div className="flex-1 p-10 max-w-7xl mx-auto w-full">
      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Left Panel: Drag & Drop Zone */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <h2 className="font-headline text-2xl text-on-surface tracking-tight">Input Source</h2>
          <div
            className={`flex-1 min-h-[400px] flex flex-col items-center justify-center p-12 group cursor-pointer transition-colors duration-300 ${
              isDragging ? 'dashed-border-active bg-primary-container/5' : 'dashed-border hover:bg-surface-container-low'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleFileSelect}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              multiple
              onChange={handleInputChange}
              className="hidden"
            />

            {files.length > 0 ? (
              <div className="text-center space-y-4">
                <div className="w-20 h-20 rounded-full bg-primary-container/10 flex items-center justify-center mx-auto border border-primary-container/30">
                  <span className="material-symbols-outlined text-4xl text-primary-container">movie</span>
                </div>
                {files.map((f, i) => (
                  <div key={i} className="space-y-1">
                    <p className="font-mono text-sm text-on-surface font-bold">{f.name}</p>
                    <p className="font-mono text-xs text-on-surface-variant">{formatBytes(f.size)}</p>
                  </div>
                ))}
                <p className="text-xs text-on-surface-variant mt-4">Click to change file</p>
              </div>
            ) : (
              <>
                <div className="w-20 h-20 rounded-full bg-surface-container-high flex items-center justify-center mb-6 border border-outline-variant group-hover:border-primary-container/50 transition-colors">
                  <span className="material-symbols-outlined text-4xl text-on-surface-variant group-hover:text-primary-container transition-colors">
                    folder_open
                  </span>
                </div>
                <p className="font-body text-on-surface text-center font-medium mb-2">
                  Drag and drop video files here
                </p>
                <p className="font-mono text-xs text-on-surface-variant">(.mkv, .mp4, .mov)</p>
              </>
            )}
          </div>
        </div>

        {/* Right Panel: Compression Settings */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <h2 className="font-headline text-2xl text-on-surface tracking-tight">Compression Settings</h2>
          <div className="bg-surface-container rounded-xl p-8 flex flex-col gap-8 border border-outline-variant/10 shadow-2xl">
            {/* Preset Selector */}
            <div className="space-y-3">
              <label className="text-[0.6875rem] font-label uppercase tracking-widest text-on-surface-variant">
                Quality Preset
              </label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { key: 'high' as Preset, label: 'High Quality', icon: 'high_quality' },
                  { key: 'balanced' as Preset, label: 'Balanced', icon: 'balance' },
                  { key: 'small' as Preset, label: 'Small Size', icon: 'compress' },
                ]).map(p => (
                  <button
                    key={p.key}
                    onClick={() => setPreset(p.key)}
                    className={`flex flex-col items-center p-3 rounded-lg transition-all ${
                      preset === p.key
                        ? 'border-2 border-primary-container bg-primary-container/5 text-primary-container shadow-[0_0_10px_rgba(0,253,135,0.1)]'
                        : 'border border-outline-variant hover:border-primary-container text-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm mb-1">{p.icon}</span>
                    <span className={`text-[10px] ${preset === p.key ? 'font-bold' : 'font-medium'}`}>{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* CRF Slider */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-[0.6875rem] font-label uppercase tracking-widest text-on-surface-variant">
                  Quantization (CRF)
                </label>
                <span className="font-mono text-xs font-bold text-primary-container bg-primary-container/10 px-2 py-0.5 rounded">
                  CRF: {crf}
                </span>
              </div>
              <input
                type="range"
                min={18}
                max={35}
                value={crf}
                onChange={e => setCrf(Number(e.target.value))}
                className="w-full h-1.5 cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-on-surface-variant">
                <span>18 (Lossless)</span>
                <span>35 (Low)</span>
              </div>
            </div>

            {/* Codec & Resolution */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                <label className="text-[0.6875rem] font-label uppercase tracking-widest text-on-surface-variant">
                  Encoder
                </label>
                <div className="flex bg-surface-container-highest p-1 rounded-lg">
                  <button
                    onClick={() => setEncoder('h264')}
                    className={`flex-1 py-1.5 text-[11px] font-mono rounded transition-all ${
                      encoder === 'h264'
                        ? 'bg-primary-container text-on-primary-container font-bold'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    H.264
                  </button>
                  <button
                    onClick={() => setEncoder('h265')}
                    className={`flex-1 py-1.5 text-[11px] font-mono rounded transition-all ${
                      encoder === 'h265'
                        ? 'bg-primary-container text-on-primary-container font-bold'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    H.265
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[0.6875rem] font-label uppercase tracking-widest text-on-surface-variant">
                  Resolution
                </label>
                <div className="relative">
                  <select
                    value={resolution}
                    onChange={e => setResolution(e.target.value)}
                    className="w-full bg-surface-container-highest border-none text-[11px] py-2 pl-3 pr-8 rounded-lg appearance-none focus:ring-1 focus:ring-primary-container text-on-surface font-mono"
                  >
                    <option value="original">Original</option>
                    <option value="1080p">1080p (FHD)</option>
                    <option value="720p">720p (HD)</option>
                    <option value="480p">480p (SD)</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-sm pointer-events-none text-on-surface-variant">
                    expand_more
                  </span>
                </div>
              </div>
            </div>

            {/* Compress Button */}
            <button
              onClick={handleCompress}
              disabled={files.length === 0 || progress.isActive}
              className="mt-4 w-full h-14 bg-primary-fixed text-on-primary-container font-headline font-bold text-sm tracking-tight rounded-xl hover:shadow-[0_0_20px_rgba(0,253,135,0.3)] transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
              Compress with ShrinkCast
            </button>
          </div>
        </div>
      </div>

      {/* Progress Section */}
      {progress.isActive && (
        <div className="mt-16 bg-surface-container-low rounded-2xl p-8 border border-outline-variant/5 animate-[fadeIn_0.3s_ease]">
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary-container text-sm animate-spin">sync</span>
                  <span className="font-mono text-xs font-bold text-on-surface">{progress.fileName}</span>
                </div>
                <p className="text-[0.6875rem] text-on-surface-variant font-body">Processing video streams...</p>
              </div>
              <div className="text-right space-y-1">
                <div className="font-mono text-2xl font-bold text-primary-container">
                  {Math.round(progress.percent)}%
                </div>
                <p className="text-[0.625rem] font-mono text-on-surface-variant uppercase tracking-tighter">
                  ETA: {progress.eta}
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="relative h-3 w-full bg-surface-container-highest rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-primary-container electric-glow transition-all duration-500 rounded-full"
                style={{ width: `${progress.percent}%` }}
              />
              <div className="absolute inset-0 w-full h-full opacity-10 stripe-overlay" />
            </div>

            {/* Stats Row */}
            <div className="flex justify-between items-center px-1">
              <div className="flex gap-8">
                <div className="flex flex-col">
                  <span className="text-[10px] font-label text-on-surface-variant uppercase">Input Size</span>
                  <span className="font-mono text-xs text-white">{progress.inputSize}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-label text-on-surface-variant uppercase">Estimated Size</span>
                  <span className="font-mono text-xs text-primary-container">{progress.estimatedSize}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-label text-on-surface-variant uppercase">Ratio</span>
                  <span className="font-mono text-xs text-primary-container">{progress.ratio}</span>
                </div>
              </div>
              <button
                onClick={handleAbort}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-error/30 text-error hover:bg-error/10 transition-colors text-[11px] font-bold uppercase tracking-wider"
              >
                <span className="material-symbols-outlined text-sm">cancel</span>
                Abort Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dashboard Stats */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface-container rounded-xl p-6 flex flex-col gap-4 border border-outline-variant/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-tertiary/10 flex items-center justify-center text-tertiary">
              <span className="material-symbols-outlined text-lg">hard_drive</span>
            </div>
            <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Total Space Saved</span>
          </div>
          <div className="font-mono text-3xl font-bold text-on-surface">
            142.8<span className="text-lg text-on-surface-variant ml-1">GB</span>
          </div>
        </div>

        <div className="bg-surface-container rounded-xl p-6 flex flex-col gap-4 border border-outline-variant/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-container/10 flex items-center justify-center text-primary-container">
              <span className="material-symbols-outlined text-lg">movie</span>
            </div>
            <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Files Optimized</span>
          </div>
          <div className="font-mono text-3xl font-bold text-on-surface">1,024</div>
        </div>

        <div className="bg-surface-container-high rounded-xl p-6 flex flex-col gap-4 border border-primary-container/20 relative overflow-hidden">
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container">
              <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                workspace_premium
              </span>
            </div>
            <span className="font-label text-[10px] uppercase tracking-widest text-primary-container font-bold">Pro Status</span>
          </div>
          <div className="font-headline text-lg font-bold text-white relative z-10">Lifetime License Active</div>
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <span className="material-symbols-outlined text-8xl">shield</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}
