export default function SettingsPage() {
  return (
    <div className="flex-1 p-10 max-w-4xl mx-auto w-full">
      <h2 className="font-headline text-2xl text-on-surface tracking-tight mb-8">Settings</h2>

      <div className="space-y-6">
        {/* Output Directory */}
        <div className="bg-surface-container rounded-xl p-8 border border-outline-variant/10">
          <label className="text-[0.6875rem] font-label uppercase tracking-widest text-on-surface-variant block mb-4">
            Output Directory
          </label>
          <div className="flex gap-3">
            <input
              type="text"
              defaultValue="~/Videos/compressed"
              className="flex-1 bg-surface-container-highest border-none text-sm py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary-container text-on-surface font-mono"
            />
            <button className="px-4 py-3 rounded-lg border border-outline-variant text-on-surface-variant hover:text-white hover:border-primary-container transition-colors text-sm font-body">
              Browse
            </button>
          </div>
        </div>

        {/* Hardware Acceleration */}
        <div className="bg-surface-container rounded-xl p-8 border border-outline-variant/10">
          <label className="text-[0.6875rem] font-label uppercase tracking-widest text-on-surface-variant block mb-4">
            Hardware Acceleration
          </label>
          <div className="flex bg-surface-container-highest p-1 rounded-lg w-fit">
            <button className="px-4 py-2 text-[11px] font-mono rounded bg-primary-container text-on-primary-container font-bold">
              Auto Detect
            </button>
            <button className="px-4 py-2 text-[11px] font-mono rounded text-on-surface-variant">
              NVENC
            </button>
            <button className="px-4 py-2 text-[11px] font-mono rounded text-on-surface-variant">
              VAAPI
            </button>
            <button className="px-4 py-2 text-[11px] font-mono rounded text-on-surface-variant">
              Software
            </button>
          </div>
        </div>

        {/* Concurrency */}
        <div className="bg-surface-container rounded-xl p-8 border border-outline-variant/10">
          <div className="flex justify-between items-center mb-4">
            <label className="text-[0.6875rem] font-label uppercase tracking-widest text-on-surface-variant">
              Worker Threads
            </label>
            <span className="font-mono text-xs font-bold text-primary-container bg-primary-container/10 px-2 py-0.5 rounded">
              4 threads
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={16}
            defaultValue={4}
            className="w-full h-1.5 cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[10px] text-on-surface-variant mt-2">
            <span>1 (Safe)</span>
            <span>16 (Max)</span>
          </div>
        </div>

        {/* About */}
        <div className="bg-surface-container rounded-xl p-8 border border-outline-variant/10">
          <label className="text-[0.6875rem] font-label uppercase tracking-widest text-on-surface-variant block mb-4">
            About
          </label>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-on-surface-variant">Version</span>
              <span className="font-mono text-sm text-on-surface">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-on-surface-variant">Engine</span>
              <span className="font-mono text-sm text-on-surface">FFmpeg 7.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-on-surface-variant">License</span>
              <span className="font-mono text-sm text-primary-container">Lifetime Pro</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
