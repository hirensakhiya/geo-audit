import { ScoreRing } from '@/components/ui/ScoreRing'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'
import type { VisibilityResult } from '@/types/visibility'

interface VisibilityTabProps {
  data: VisibilityResult
  brandName: string
  isMobile: boolean
}

export function VisibilityTab({ data, brandName, isMobile }: VisibilityTabProps) {
  const found = data.brand_in_top10

  return (
    <div className="animate-geo-fade">
      {/* Status card */}
      <div
        className="p-5 rounded-2xl mb-4 border"
        style={{
          background: found ? 'var(--gradient-success-card)' : 'var(--gradient-fail-card)',
          borderColor: found ? 'var(--color-success-border)' : 'var(--color-danger-border)',
        }}
      >
        <div className={cn('flex gap-4', isMobile ? 'flex-col' : 'items-center')}>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
            style={{
              background: found ? 'var(--color-success-surface)' : 'var(--color-danger-surface)',
            }}
          >
            {found ? '✓' : '✗'}
          </div>
          <div className="flex-1">
            <p className="text-lg font-bold text-text-primary mb-1">
              {found
                ? `${brandName} found at position #${data.brand_position}`
                : `${brandName} NOT found in top 10 results`}
            </p>
            <p className="text-sm text-text-secondary leading-relaxed">
              {data.brand_mention_context}
            </p>
          </div>
          <ScoreRing score={data.visibility_score} size={80} strokeWidth={7} label="Visibility" />
        </div>
      </div>

      {/* Keyword + Competitors */}
      <div className={cn('flex gap-3 mb-4', isMobile && 'flex-col')}>
        <div className="flex-1 p-4 bg-bg-surface border border-border rounded-xl">
          <p className="text-[10px] uppercase tracking-[0.1em] text-text-muted mb-2 font-semibold">
            Keyword
          </p>
          <p className="text-[15px] font-semibold text-accent-light">
            &ldquo;{data.keyword}&rdquo;
          </p>
        </div>
        <div className="flex-1 p-4 bg-bg-surface border border-border rounded-xl">
          <p className="text-[10px] uppercase tracking-[0.1em] text-text-muted mb-2 font-semibold">
            Competitors Found
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(data.competitor_brands ?? []).map((c, i) => (
              <Badge key={i} variant="neutral">
                {c}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Top 10 results table */}
      <div className="bg-bg-subtle border border-border rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border-subtle flex items-center justify-between">
          <span className="text-sm font-semibold text-text-secondary">
            Top 10 AI Search Results
          </span>
          <span className="text-[11px] text-text-muted">
            Brand detected: {data.top_results?.filter((r) => r.brand_found).length ?? 0}/10
          </span>
        </div>
        {(data.top_results ?? []).map((r, i) => (
          <div
            key={i}
            className={cn(
              'px-5 py-3.5 flex items-start gap-3.5',
              i < 9 && 'border-b border-border-subtle',
              r.brand_found && 'bg-accent-surface-strong',
            )}
          >
            <div
              className={cn(
                'w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-[13px] font-bold',
                r.brand_found
                  ? 'bg-accent-surface text-accent-light'
                  : 'bg-bg-surface text-text-muted',
              )}
            >
              {r.rank}
            </div>
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  'text-sm font-semibold mb-0.5 truncate',
                  r.brand_found ? 'text-accent-light' : 'text-text-primary',
                )}
              >
                {r.title}
              </p>
              <p className="text-[11px] text-text-muted mb-1 truncate">{r.url}</p>
              <p className="text-xs text-text-secondary leading-relaxed">{r.snippet}</p>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <Badge variant={r.brand_found ? 'success' : 'neutral'}>
                {r.brand_found ? 'Brand Found' : 'Not Found'}
              </Badge>
              <Badge
                variant={
                  r.relevance === 'high'
                    ? 'accent'
                    : r.relevance === 'medium'
                      ? 'warning'
                      : 'neutral'
                }
              >
                {r.relevance}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
