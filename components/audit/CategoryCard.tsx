'use client'
import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { cn, scoreColorClass } from '@/lib/utils'
import type { CategoryResult } from '@/types/audit'

export interface AuditCategory {
  id: string
  label: string
  icon: string
  description: string
}

interface CategoryCardProps {
  category: AuditCategory
  data: CategoryResult
}

export function CategoryCard({ category, data }: CategoryCardProps) {
  const [expanded, setExpanded] = useState(false)
  const { score, findings, improvements } = data

  return (
    <div className="bg-bg-surface border border-border rounded-xl overflow-hidden">
      {/* Header */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => e.key === 'Enter' && setExpanded((v) => !v)}
        className="px-5 py-4 flex items-center gap-3.5 cursor-pointer select-none"
      >
        <span className="text-xl opacity-60">{category.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-text-primary">{category.label}</div>
          <div className="text-[11px] text-text-muted">{category.description}</div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Progress bar */}
          <div className="w-[70px] h-[5px] bg-bg-surface rounded-full">
            <div
              className={cn(
                'h-full rounded-full transition-[width] duration-1000',
                scoreColorClass(score).replace('text-', 'bg-'),
              )}
              style={{ width: `${score}%` }}
            />
          </div>
          <span className={cn('text-[15px] font-bold w-7 text-right', scoreColorClass(score))}>
            {score}
          </span>
          <span
            className="text-base text-text-muted transition-transform duration-300"
            style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            ▾
          </span>
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="px-5 pb-4 pt-1 border-t border-border-subtle">
          {findings?.length > 0 && (
            <div className="mt-3.5">
              <p className="text-[10px] uppercase tracking-[0.12em] text-text-disabled mb-2">
                Findings
              </p>
              {findings.map((f, i) => (
                <div
                  key={i}
                  className="text-xs text-text-secondary px-3 py-1.5 mb-1.5 rounded-md bg-bg-surface border-l-[3px] leading-relaxed"
                  style={{
                    borderLeftColor: `var(--color-${scoreColorClass(score).replace('text-', '')})`,
                  }}
                >
                  {f}
                </div>
              ))}
            </div>
          )}

          {improvements?.length > 0 && (
            <div className="mt-3.5">
              <p className="text-[10px] uppercase tracking-[0.12em] text-text-disabled mb-2">
                Improvements
              </p>
              {improvements.map((imp, i) => (
                <div
                  key={i}
                  className={cn(
                    'text-xs px-3 py-2.5 mb-1.5 rounded-md border leading-relaxed text-text-secondary',
                    imp.priority === 'high'
                      ? 'bg-danger-surface border-danger-border'
                      : imp.priority === 'medium'
                        ? 'bg-warning-surface border-warning-border'
                        : 'bg-success-surface border-success-border',
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      variant={
                        imp.priority === 'high'
                          ? 'danger'
                          : imp.priority === 'medium'
                            ? 'warning'
                            : 'success'
                      }
                    >
                      {imp.priority}
                    </Badge>
                    <span className="font-semibold text-text-primary text-xs">{imp.title}</span>
                  </div>
                  <p className="text-text-muted">{imp.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
