const FILTERS = [
  { id: 'all',      label: 'All Objects', icon: '⊞' },
  { id: 'image',    label: 'Images',      icon: '🖼' },
  { id: 'document', label: 'Documents',   icon: '📄' },
  { id: 'video',    label: 'Videos',      icon: '🎬' },
  { id: 'other',    label: 'Other',       icon: '📦' },
]

export function Sidebar({ activeFilter, onFilterChange, stats }) {
  return (
    <aside className="w-56 flex-shrink-0 flex flex-col h-full bg-[#f0f4ff] border-r border-[#dde3f0]">
      <div className="px-4 py-5 border-b border-[#dde3f0]">
        <span className="text-[10px] font-bold tracking-widest uppercase text-[#94a3b8]">
          R2 Manager
        </span>
      </div>

      <nav className="flex-1 p-2 space-y-0.5 overflow-auto">
        {FILTERS.map(f => (
          <button
            key={f.id}
            onClick={() => onFilterChange(f.id)}
            className={`w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeFilter === f.id
                ? 'bg-[#e0e7ff] text-[#4f46e5]'
                : 'text-[#1e293b] hover:bg-[#e0e7ff]/60'
            }`}
          >
            <span className="text-base leading-none">{f.icon}</span>
            {f.label}
          </button>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-[#dde3f0]">
        <p className="text-xs font-semibold text-[#1e293b] truncate">
          {stats?.bucket ?? '—'}
        </p>
        <p className="text-xs text-[#94a3b8] mt-0.5">
          {stats?.count ?? 0} objects · {stats?.totalSize ?? '0 B'}
        </p>
      </div>
    </aside>
  )
}
