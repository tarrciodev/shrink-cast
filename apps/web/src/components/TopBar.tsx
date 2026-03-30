export default function TopBar() {
  return (
    <header className="flex justify-between items-center w-full px-8 h-16 bg-background/60 backdrop-blur-md sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <span className="font-mono text-2xl font-bold text-white tracking-tighter">
          Shrink<span className="text-primary-container">Cast</span>
        </span>
      </div>
      <div className="flex items-center gap-6">
        <button className="text-on-surface-variant hover:text-white transition-colors active:opacity-80">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        <button className="text-on-surface-variant hover:text-white transition-colors active:opacity-80">
          <span className="material-symbols-outlined">account_circle</span>
        </button>
      </div>
    </header>
  )
}
