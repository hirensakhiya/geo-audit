interface MobileHeaderProps {
  onMenuOpen: () => void
}

export function MobileHeader({ onMenuOpen }: MobileHeaderProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border bg-bg-base sticky top-0 z-10">
      <button
        onClick={onMenuOpen}
        aria-label="Open menu"
        className="w-9 h-9 flex flex-col items-center justify-center gap-[5px] p-2 rounded-lg bg-bg-surface border border-border cursor-pointer"
      >
        {[0, 1, 2].map((i) => (
          <span key={i} className="block w-4 h-[1.5px] rounded-sm bg-text-secondary" />
        ))}
      </button>

      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-md flex items-center justify-center text-[13px] font-extrabold text-text-on-accent [background:var(--gradient-accent)]">
          G
        </div>
        <span className="text-sm font-extrabold text-text-primary tracking-tight">GEO Audit</span>
      </div>
    </div>
  )
}
