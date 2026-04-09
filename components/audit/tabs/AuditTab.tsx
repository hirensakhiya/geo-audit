import { ScoreRing } from '@/components/ui/ScoreRing'
import { CategoryCard } from '@/components/audit/CategoryCard'
import { cn } from '@/lib/utils'
import type { AuditResult } from '@/types/audit'

const AUDIT_CATEGORIES = [
  {
    id: 'structure' as const,
    label: 'Content Structure',
    icon: '⊞',
    description: 'How well content is organized for AI extraction',
  },
  {
    id: 'authority' as const,
    label: 'Authority Signals',
    icon: '◈',
    description: 'Citations, statistics, and expertise indicators',
  },
  {
    id: 'extractability' as const,
    label: 'AI Extractability',
    icon: '⬡',
    description: 'How easily AI engines can parse and cite your content',
  },
  {
    id: 'freshness' as const,
    label: 'Content Freshness',
    icon: '◉',
    description: 'Recency signals and update frequency indicators',
  },
  {
    id: 'definitions' as const,
    label: 'Definitional Clarity',
    icon: '◫',
    description: 'Clear definitions and entity-first statements',
  },
  {
    id: 'faq' as const,
    label: 'FAQ & Q/A Patterns',
    icon: '◬',
    description: 'Question-answer patterns matching user prompts',
  },
]

interface AuditTabProps {
  data: AuditResult
  isMobile: boolean
}

export function AuditTab({ data, isMobile }: AuditTabProps) {
  return (
    <div className="animate-geo-fade">
      {/* Score overview */}
      <div
        className={cn(
          'flex gap-7 p-6 bg-bg-surface border border-border rounded-2xl mb-4',
          isMobile ? 'flex-col' : 'items-center',
        )}
      >
        <ScoreRing score={data.overall_score} size={120} strokeWidth={9} label="GEO Score" />
        <div className="flex-1">
          <p className="text-[11px] text-text-muted mb-1.5 break-all">{data.url}</p>
          <p className="text-sm text-text-secondary leading-relaxed mb-3">{data.summary}</p>
          {data.top_actions?.length > 0 && (
            <div className="p-3.5 bg-accent-surface rounded-lg border border-accent-border-subtle">
              <p className="text-[10px] uppercase tracking-[0.1em] text-accent-secondary mb-2 font-semibold">
                Top Actions
              </p>
              {data.top_actions.map((a, i) => (
                <div key={i} className="text-xs text-text-secondary py-1.5 flex gap-2 leading-snug">
                  <span className="text-accent-secondary font-bold min-w-[18px]">{i + 1}.</span>
                  {a}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Category cards */}
      <div className="flex flex-col gap-2">
        {AUDIT_CATEGORIES.map((cat) => {
          const categoryData = data.categories?.[cat.id]
          if (!categoryData) return null
          return <CategoryCard key={cat.id} category={cat} data={categoryData} />
        })}
      </div>
    </div>
  )
}
