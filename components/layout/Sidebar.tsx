'use client'
import Image from 'next/image'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { SidebarHistoryItem } from './SidebarHistoryItem'
import { useAuth } from '@/hooks/useAuth'
import { useGetHistoryQuery } from '@/store/api/geoApi'
import type { HistoryItem } from '@/types'

interface SidebarProps {
  onNewAudit: () => void
  onSelectHistory: (item: HistoryItem) => void
  activeHistoryId?: string | null
  isDrawerMode?: boolean
  onClose?: () => void
}

export function Sidebar({
  onNewAudit,
  onSelectHistory,
  activeHistoryId,
  isDrawerMode,
  onClose,
}: SidebarProps) {
  const { user, signOut } = useAuth()
  const { data: history = [], isLoading } = useGetHistoryQuery()

  function handleNewAudit() {
    onNewAudit()
    onClose?.()
  }

  function handleSelectHistory(item: HistoryItem) {
    onSelectHistory(item)
    onClose?.()
  }

  return (
    <div className="w-[260px] h-screen shrink-0 flex flex-col bg-bg-panel border-r border-border font-outfit">
      {/* Logo */}
      <div className="px-4 pt-5 pb-3.5 border-b border-border-subtle">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[15px] font-extrabold text-text-on-accent [background:var(--gradient-accent)] shrink-0">
            G
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-extrabold text-text-primary tracking-tight">
              GEO Audit
            </div>
            <div className="text-[10px] text-text-disabled tracking-wide">
              AI Visibility Tracker
            </div>
          </div>
          {isDrawerMode && onClose && (
            <button
              onClick={onClose}
              aria-label="Close menu"
              className="w-7 h-7 flex items-center justify-center rounded-md bg-bg-surface-hover border border-border text-text-muted text-sm cursor-pointer shrink-0"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* New Audit */}
      <div className="px-3.5 py-3.5">
        <Button fullWidth onClick={handleNewAudit} className="gap-1.5">
          <span className="text-base leading-none">+</span>
          New Audit
        </Button>
      </div>

      {/* History */}
      <div className="flex-1 overflow-y-auto px-2">
        <div className="text-[9px] uppercase tracking-[0.15em] text-text-disabled font-semibold px-2 pt-2 pb-1.5">
          Recent Audits
        </div>

        {isLoading && (
          <div className="flex justify-center py-6">
            <LoadingSpinner size="sm" />
          </div>
        )}

        {!isLoading && history.length === 0 && (
          <p className="px-2.5 py-5 text-xs text-text-disabled text-center leading-relaxed">
            No audits yet.
            <br />
            Click &ldquo;New Audit&rdquo; to start.
          </p>
        )}

        {!isLoading &&
          history.map((item) => (
            <SidebarHistoryItem
              key={item.id}
              item={item}
              isActive={item.id === activeHistoryId}
              onClick={handleSelectHistory}
            />
          ))}
      </div>

      {/* User Footer */}
      {user && (
        <div className="px-3.5 py-3 border-t border-border-subtle flex items-center gap-2.5">
          {user.user_metadata?.avatar_url && (
            <Image
              src={user.user_metadata.avatar_url as string}
              alt=""
              width={28}
              height={28}
              className="rounded-full border border-border shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-text-secondary truncate">
              {(user.user_metadata?.name as string) ?? user.email}
            </div>
          </div>
          <button
            onClick={signOut}
            title="Sign out"
            className="px-2 py-1 text-[11px] font-semibold text-text-disabled bg-bg-surface border border-border rounded-md cursor-pointer hover:text-text-primary hover:bg-bg-surface-hover shrink-0 transition-colors"
          >
            Out
          </button>
        </div>
      )}
    </div>
  )
}
