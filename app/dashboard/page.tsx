'use client'
import { useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { AuditForm } from '@/components/audit/AuditForm'
import { AuditResults } from '@/components/audit/AuditResults'
import { Button } from '@/components/ui/Button'
import type { FullAuditResult, HistoryItem } from '@/types'

type View = 'home' | 'form' | 'result'

export default function DashboardPage() {
  const [view, setView] = useState<View>('home')
  const [result, setResult] = useState<FullAuditResult | null>(null)
  const [activeBrand, setActiveBrand] = useState('')
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null)

  function handleNewAudit() {
    setView('form')
    setActiveHistoryId(null)
    setResult(null)
  }

  function handleResult(r: FullAuditResult, brand: string) {
    setResult(r)
    setActiveBrand(brand)
    setView('result')
    setActiveHistoryId(null)
  }

  function handleSelectHistory(item: HistoryItem) {
    setResult(item.result)
    setActiveBrand(item.brand_name)
    setActiveHistoryId(item.id)
    setView('result')
  }

  return (
    <AppShell
      onNewAudit={handleNewAudit}
      onSelectHistory={handleSelectHistory}
      activeHistoryId={activeHistoryId}
    >
      <div className="max-w-[860px] mx-auto px-7 py-8 sm:px-4 sm:py-5">
        {view === 'home' && <HomeView onNewAudit={handleNewAudit} />}
        {view === 'form' && <AuditForm onResult={handleResult} />}
        {view === 'result' && result && (
          <ResultView brand={activeBrand} result={result} onNewAudit={handleNewAudit} />
        )}
      </div>
    </AppShell>
  )
}

function HomeView({ onNewAudit }: { onNewAudit: () => void }) {
  return (
    <div className="animate-geo-fade flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
      <div className="text-5xl opacity-15">⬡</div>
      <h2 className="text-2xl font-bold text-text-primary">Welcome to GEO Audit</h2>
      <p className="text-sm text-text-muted max-w-[400px] leading-relaxed">
        Click <strong className="text-accent-secondary">+ New Audit</strong> in the sidebar to check
        your brand&apos;s visibility in AI search results, or select a past audit from your history.
      </p>
      <Button size="lg" onClick={onNewAudit} className="mt-2">
        + New Audit
      </Button>
    </div>
  )
}

function ResultView({
  brand,
  result,
  onNewAudit,
}: {
  brand: string
  result: FullAuditResult
  onNewAudit: () => void
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-text-muted">
          Audit for <span className="text-accent-secondary">{brand}</span>
        </p>
        <Button variant="ghost" size="sm" onClick={onNewAudit}>
          + New Audit
        </Button>
      </div>
      <AuditResults result={result} brandName={brand} />
    </div>
  )
}
