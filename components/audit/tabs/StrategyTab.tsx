import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'
import type { StrategyResult } from '@/types/strategy'

function renderMarkdownText(text: string) {
  return text.split('\n').map((line, i) => {
    const phaseMatch = line.match(/^(\d+\.\s*)?\*\*(.+?)\*\*\s*$/)
    if (phaseMatch) {
      return (
        <div
          key={i}
          className={cn('text-sm font-bold text-accent-light', i > 0 ? 'mt-4 mb-1.5' : 'mb-1.5')}
        >
          {phaseMatch[1] ?? ''}
          {phaseMatch[2]}
        </div>
      )
    }
    if (line.startsWith('- ')) {
      const parts = line.slice(2).split(/\*\*(.+?)\*\*/g)
      return (
        <div key={i} className="flex gap-2 pl-1 mb-1.5">
          <span className="text-accent-secondary shrink-0">-</span>
          <span className="text-sm text-text-secondary">
            {parts.map((p, j) =>
              j % 2 === 1 ? (
                <strong key={j} className="text-text-primary font-semibold">
                  {p}
                </strong>
              ) : (
                <span key={j}>{p}</span>
              ),
            )}
          </span>
        </div>
      )
    }
    if (line.trim() === '') return <div key={i} className="h-2" />
    const parts = line.split(/\*\*(.+?)\*\*/g)
    return (
      <div key={i} className="text-sm text-text-secondary mb-1 leading-relaxed">
        {parts.map((p, j) =>
          j % 2 === 1 ? (
            <strong key={j} className="text-text-primary font-semibold">
              {p}
            </strong>
          ) : (
            <span key={j}>{p}</span>
          ),
        )}
      </div>
    )
  })
}

interface StrategyTabProps {
  data: StrategyResult
  isMobile: boolean
}

export function StrategyTab({ data, isMobile }: StrategyTabProps) {
  const statsCards = [
    {
      label: 'Difficulty',
      value: data.difficulty,
      colorClass:
        data.difficulty === 'easy'
          ? 'text-score-high'
          : data.difficulty === 'moderate'
            ? 'text-score-medium'
            : 'text-score-critical',
    },
    {
      label: 'Timeline',
      value: `${data.timeline_weeks} weeks`,
      colorClass: 'text-accent-secondary',
    },
    {
      label: 'Target Position',
      value: data.target_position ? `#${data.target_position}` : 'Top 10',
      colorClass: 'text-accent-light',
    },
  ]

  return (
    <div className="animate-geo-fade">
      {/* Stats row */}
      <div className={cn('grid gap-3 mb-4', isMobile ? 'grid-cols-1' : 'grid-cols-3')}>
        {statsCards.map((card, i) => (
          <div key={i} className="p-4 bg-bg-surface border border-border rounded-xl text-center">
            <p className="text-[10px] uppercase tracking-[0.1em] text-text-muted mb-2 font-semibold">
              {card.label}
            </p>
            <p className={cn('text-[22px] font-extrabold capitalize', card.colorClass)}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* How to rank */}
      <div
        className="p-5 rounded-2xl border mb-4"
        style={{
          background: 'var(--gradient-strategy-card)',
          borderColor: 'var(--color-accent-border-subtle)',
        }}
      >
        <p className="text-[11px] uppercase tracking-[0.1em] text-accent-secondary mb-2.5 font-bold">
          {data.brand_found ? '↑ How to Improve Your Position' : '→ How to Break Into Top 10'}
        </p>
        <div className="text-sm text-text-secondary leading-relaxed">
          {renderMarkdownText(data.how_to_rank)}
        </div>
      </div>

      {/* Competitor analysis */}
      {data.competitor_analysis && (
        <div className="p-5 bg-bg-surface border border-border rounded-xl mb-4">
          <p className="text-[10px] uppercase tracking-[0.1em] text-text-muted mb-2 font-semibold">
            Competitor Analysis
          </p>
          <div className="text-sm text-text-secondary leading-relaxed">
            {renderMarkdownText(data.competitor_analysis)}
          </div>
        </div>
      )}

      {/* Immediate wins */}
      {data.immediate_wins?.length > 0 && (
        <div className="mb-4">
          <p className="text-[11px] uppercase tracking-[0.1em] text-text-muted mb-2.5 font-semibold">
            Immediate Wins
          </p>
          {data.immediate_wins.map((w, i) => (
            <div key={i} className="p-4 bg-bg-surface border border-border rounded-xl mb-2">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="text-sm font-bold text-accent-light">{w.action}</span>
                <Badge variant={w.impact === 'high' ? 'success' : 'warning'}>
                  {w.impact} impact
                </Badge>
                <Badge variant="neutral">{w.effort} effort</Badge>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">{w.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* Content strategy */}
      {data.content_strategy?.length > 0 && (
        <div className="mb-4">
          <p className="text-[11px] uppercase tracking-[0.1em] text-text-muted mb-2.5 font-semibold">
            Content Strategy
          </p>
          {data.content_strategy.map((s, i) => (
            <div key={i} className="p-3.5 bg-bg-subtle border border-border-subtle rounded-xl mb-2">
              <p className="text-sm font-semibold text-text-primary mb-1">{s.recommendation}</p>
              <p className="text-xs text-text-muted mb-1.5 leading-relaxed">{s.reason}</p>
              {s.example && (
                <p className="text-[11px] text-accent-secondary italic px-3 py-2 bg-accent-surface rounded-lg">
                  Example: {s.example}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Technical fixes */}
      {data.technical_fixes?.length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.1em] text-text-muted mb-2.5 font-semibold">
            Technical Fixes
          </p>
          {data.technical_fixes.map((f, i) => (
            <div
              key={i}
              className="p-3 bg-bg-subtle border border-border-subtle rounded-xl mb-1.5 flex gap-3 items-start"
            >
              <Badge
                variant={
                  f.priority === 'high' ? 'danger' : f.priority === 'medium' ? 'warning' : 'success'
                }
              >
                {f.priority}
              </Badge>
              <div>
                <p className="text-sm font-semibold text-text-primary mb-0.5">{f.fix}</p>
                <p className="text-xs text-text-muted leading-relaxed">{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
