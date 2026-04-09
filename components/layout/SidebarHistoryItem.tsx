import { cn, scoreColorClass, extractHostname, formatShortDate } from '@/lib/utils'
import type { HistoryItem } from '@/types'

interface SidebarHistoryItemProps {
  item: HistoryItem
  isActive: boolean
  onClick: (item: HistoryItem) => void
}

export function SidebarHistoryItem({ item, isActive, onClick }: SidebarHistoryItemProps) {
  const domain = extractHostname(item.url)
  const date = formatShortDate(item.created_at)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onClick(item)}
      onKeyDown={(e) => e.key === 'Enter' && onClick(item)}
      className={cn(
        'px-2.5 py-2.5 rounded-lg cursor-pointer mb-0.5 border transition-all duration-150',
        isActive
          ? 'bg-accent-surface border-accent-border'
          : 'bg-transparent border-transparent hover:bg-bg-surface-hover',
      )}
    >
      <div className="flex items-center justify-between mb-0.5">
        <span
          className={cn(
            'text-xs font-semibold truncate max-w-[160px]',
            isActive ? 'text-accent-light' : 'text-text-secondary',
          )}
        >
          {domain}
        </span>
        <span className={cn('text-[13px] font-bold shrink-0', scoreColorClass(item.overall_score))}>
          {item.overall_score}
        </span>
      </div>
      <div className="text-[11px] text-text-muted truncate mb-0.5">{item.keyword}</div>
      <div className="text-[10px] text-text-disabled">{date}</div>
    </div>
  )
}
