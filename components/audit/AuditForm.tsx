'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { LoadingState } from './LoadingState'
import { useRunAuditMutation } from '@/store/api/geoApi'
import { useWindowSize } from '@/hooks/useWindowSize'
import { normaliseUrl } from '@/lib/utils'
import type { FullAuditResult } from '@/types'

const CHECKLIST_ITEMS = [
  'Search AI for your keyword',
  'Track brand in top 10 results',
  'Audit site GEO readiness',
  'Score 6 GEO dimensions',
  'Identify competitors',
  'Build improvement strategy',
]

interface AuditFormProps {
  onResult: (result: FullAuditResult, brandName: string) => void
}

const inputClass = [
  'w-full px-4 py-3 text-sm rounded-lg text-text-primary',
  'bg-bg-input border border-border outline-none',
  'focus:border-accent-border transition-colors',
].join(' ')

export function AuditForm({ onResult }: AuditFormProps) {
  const [url, setUrl] = useState('')
  const [keyword, setKeyword] = useState('')
  const [brandName, setBrandName] = useState('')
  const { width } = useWindowSize()
  const isMobile = width < 640

  const [runAudit, { isLoading, error }] = useRunAuditMutation()
  const canRun = url.trim() && keyword.trim() && brandName.trim()

  async function handleSubmit() {
    if (!canRun) return
    const result = await runAudit({
      url: normaliseUrl(url),
      keyword: keyword.trim(),
      brandName: brandName.trim(),
    })
    if ('data' in result && result.data) {
      onResult(result.data as FullAuditResult, brandName.trim())
    }
  }

  if (isLoading) return <LoadingState />

  const errorMessage =
    error && 'data' in error
      ? (error.data as { error?: string })?.error
      : error
        ? 'Network error — please try again'
        : null

  return (
    <div
      className="animate-geo-fade bg-bg-surface border border-border rounded-2xl"
      style={{ padding: isMobile ? '18px 16px' : '28px' }}
    >
      <h2 className="text-lg font-bold text-text-primary mb-1.5">New GEO Audit</h2>
      <p className="text-sm text-text-muted mb-6">
        Check your brand visibility in AI search and get a full GEO strategy.
      </p>

      {/* Keyword + Brand Name */}
      <div
        className="mb-4"
        style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}
      >
        <div>
          <label className="block text-[10px] uppercase tracking-[0.12em] text-text-muted mb-2 font-semibold">
            Keyword to Search
          </label>
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. best CRM for startups"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-[10px] uppercase tracking-[0.12em] text-text-muted mb-2 font-semibold">
            Brand Name
          </label>
          <input
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="e.g. HubSpot"
            className={inputClass}
          />
        </div>
      </div>

      {/* URL */}
      <div className="mb-5">
        <label className="block text-[10px] uppercase tracking-[0.12em] text-text-muted mb-2 font-semibold">
          Website URL
        </label>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="example.com or https://example.com/page"
          className={`${inputClass} font-mono`}
        />
      </div>

      <Button
        fullWidth
        disabled={!canRun}
        onClick={handleSubmit}
        size="lg"
        className="mb-0 tracking-wide"
      >
        Run Full GEO Audit
      </Button>

      {errorMessage && (
        <div className="mt-3.5 px-4 py-3 bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.18)] rounded-lg text-score-critical text-xs">
          {errorMessage}
        </div>
      )}

      {/* Feature checklist */}
      <div className="mt-5 p-4 bg-accent-surface rounded-xl border border-accent-border-subtle">
        <p className="text-[11px] font-semibold text-text-muted mb-2.5">This tool will:</p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gap: '6px 12px',
          }}
        >
          {CHECKLIST_ITEMS.map((t) => (
            <div key={t} className="text-[11px] text-text-muted flex items-center gap-1.5">
              <span className="text-accent-secondary text-xs">✓</span>
              {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
