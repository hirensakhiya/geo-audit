'use client'
import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { Drawer } from './Drawer'
import { MobileHeader } from './MobileHeader'
import { useWindowSize } from '@/hooks/useWindowSize'
import type { HistoryItem } from '@/types'
import type { ReactNode } from 'react'

interface AppShellProps {
  children: ReactNode
  onNewAudit: () => void
  onSelectHistory: (item: HistoryItem) => void
  activeHistoryId?: string | null
}

export function AppShell({
  children,
  onNewAudit,
  onSelectHistory,
  activeHistoryId,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { width } = useWindowSize()
  const isMobile = width < 1024

  return (
    <>
      {/* Desktop sidebar */}
      {!isMobile && (
        <Sidebar
          onNewAudit={onNewAudit}
          onSelectHistory={onSelectHistory}
          activeHistoryId={activeHistoryId}
        />
      )}

      {/* Mobile drawer */}
      {isMobile && (
        <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          <Sidebar
            onNewAudit={onNewAudit}
            onSelectHistory={onSelectHistory}
            activeHistoryId={activeHistoryId}
            isDrawerMode
            onClose={() => setDrawerOpen(false)}
          />
        </Drawer>
      )}

      {/* Main */}
      <main className="flex-1 overflow-y-auto text-text-primary font-outfit">
        {isMobile && <MobileHeader onMenuOpen={() => setDrawerOpen(true)} />}
        {children}
      </main>
    </>
  )
}
