'use client'
import { useState } from 'react'
import { VisibilityTab } from './tabs/VisibilityTab'
import { AuditTab } from './tabs/AuditTab'
import { StrategyTab } from './tabs/StrategyTab'
import { cn } from '@/lib/utils'
import { useWindowSize } from '@/hooks/useWindowSize'
import type { FullAuditResult } from '@/types'

const TABS = [
  { id: 'visibility', label: 'AI Visibility', icon: '✦' },
  { id: 'audit', label: 'Site Audit', icon: '⊞' },
  { id: 'strategy', label: 'GEO Strategy', icon: '◈' },
] as const

type TabId = (typeof TABS)[number]['id']

interface AuditResultsProps {
  result: FullAuditResult
  brandName: string
}

export function AuditResults({ result, brandName }: AuditResultsProps) {
  const [activeTab, setActiveTab] = useState<TabId>('visibility')
  const { width } = useWindowSize()
  const isMobile = width < 640

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1 mb-5 bg-bg-surface p-1 rounded-xl">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 py-2.5 text-sm font-semibold rounded-lg border-none cursor-pointer transition-all duration-200',
              activeTab === tab.id
                ? 'bg-accent-surface text-accent-light'
                : 'bg-transparent text-text-muted hover:text-text-secondary',
            )}
          >
            {!isMobile && <span className="mr-1.5">{tab.icon}</span>}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'visibility' && (
        <VisibilityTab data={result.visibility} brandName={brandName} isMobile={isMobile} />
      )}
      {activeTab === 'audit' && <AuditTab data={result.audit} isMobile={isMobile} />}
      {activeTab === 'strategy' && <StrategyTab data={result.strategy} isMobile={isMobile} />}
    </div>
  )
}
