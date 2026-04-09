import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('@/components/layout/AppShell', () => ({
  AppShell: ({
    children,
    onSelectHistory,
  }: {
    children: React.ReactNode
    onSelectHistory: (item: {
      id: string
      brand_name: string
      result: unknown
      created_at: string
      url: string
      keyword: string
      overall_score: number
      visibility_score: number
    }) => void
  }) => (
    <div>
      <button
        onClick={() =>
          onSelectHistory({
            id: 'h1',
            brand_name: 'HistoryBrand',
            result: {
              visibility: {
                keyword: 'k',
                brand_name: 'HistoryBrand',
                top_results: [],
                brand_in_top10: false,
                brand_position: null,
                brand_mention_context: 'n/a',
                competitor_brands: [],
                visibility_score: 30,
              },
              audit: {
                url: 'https://history.com',
                overall_score: 70,
                summary: 'summary',
                categories: {
                  structure: { score: 1, findings: [], improvements: [] },
                  authority: { score: 1, findings: [], improvements: [] },
                  extractability: { score: 1, findings: [], improvements: [] },
                  freshness: { score: 1, findings: [], improvements: [] },
                  definitions: { score: 1, findings: [], improvements: [] },
                  faq: { score: 1, findings: [], improvements: [] },
                },
                top_actions: [],
              },
              strategy: {
                brand_found: false,
                current_position: null,
                target_position: 10,
                difficulty: 'hard',
                timeline_weeks: 10,
                immediate_wins: [],
                content_strategy: [],
                technical_fixes: [],
                competitor_analysis: 'n/a',
                how_to_rank: 'n/a',
              },
            },
            created_at: '2026-04-08T00:00:00.000Z',
            url: 'https://history.com',
            keyword: 'k',
            overall_score: 70,
            visibility_score: 30,
          })
        }
      >
        Pick History
      </button>
      {children}
    </div>
  ),
}))

vi.mock('@/components/audit/AuditForm', () => ({
  AuditForm: ({
    onResult,
  }: {
    onResult: (
      result: {
        visibility: {
          keyword: string
          brand_name: string
          top_results: unknown[]
          brand_in_top10: boolean
          brand_position: number | null
          brand_mention_context: string
          competitor_brands: string[]
          visibility_score: number
        }
        audit: {
          url: string
          overall_score: number
          summary: string
          categories: {
            structure: { score: number; findings: unknown[]; improvements: unknown[] }
            authority: { score: number; findings: unknown[]; improvements: unknown[] }
            extractability: { score: number; findings: unknown[]; improvements: unknown[] }
            freshness: { score: number; findings: unknown[]; improvements: unknown[] }
            definitions: { score: number; findings: unknown[]; improvements: unknown[] }
            faq: { score: number; findings: unknown[]; improvements: unknown[] }
          }
          top_actions: unknown[]
        }
        strategy: {
          brand_found: boolean
          current_position: number | null
          target_position: number
          difficulty: 'easy' | 'moderate' | 'hard'
          timeline_weeks: number
          immediate_wins: unknown[]
          content_strategy: unknown[]
          technical_fixes: unknown[]
          competitor_analysis: string
          how_to_rank: string
        }
      },
      brand: string,
    ) => void
  }) => (
    <button
      onClick={() =>
        onResult(
          {
            visibility: {
              keyword: 'k',
              brand_name: 'BrandX',
              top_results: [],
              brand_in_top10: false,
              brand_position: null,
              brand_mention_context: 'n/a',
              competitor_brands: [],
              visibility_score: 40,
            },
            audit: {
              url: 'https://new.com',
              overall_score: 60,
              summary: 'summary',
              categories: {
                structure: { score: 1, findings: [], improvements: [] },
                authority: { score: 1, findings: [], improvements: [] },
                extractability: { score: 1, findings: [], improvements: [] },
                freshness: { score: 1, findings: [], improvements: [] },
                definitions: { score: 1, findings: [], improvements: [] },
                faq: { score: 1, findings: [], improvements: [] },
              },
              top_actions: [],
            },
            strategy: {
              brand_found: false,
              current_position: null,
              target_position: 10,
              difficulty: 'moderate',
              timeline_weeks: 8,
              immediate_wins: [],
              content_strategy: [],
              technical_fixes: [],
              competitor_analysis: 'n/a',
              how_to_rank: 'n/a',
            },
          },
          'BrandX',
        )
      }
    >
      Complete Audit
    </button>
  ),
}))

vi.mock('@/components/audit/AuditResults', () => ({
  AuditResults: ({ brandName }: { brandName: string }) => <div>Results for {brandName}</div>,
}))

import DashboardPage from '@/app/dashboard/page'

describe('DashboardPage', () => {
  it('moves from home to form to result and supports history selection', async () => {
    const user = userEvent.setup()

    render(<DashboardPage />)

    expect(screen.getByText('Welcome to GEO Audit')).toBeInTheDocument()

    const [newAuditButton] = screen.getAllByRole('button', { name: '+ New Audit' })
    if (!newAuditButton) {
      throw new Error('Expected a "+ New Audit" button to be present')
    }
    await user.click(newAuditButton)
    expect(screen.getByRole('button', { name: 'Complete Audit' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Complete Audit' }))
    expect(screen.getByText('Results for BrandX')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Pick History' }))
    expect(screen.getByText('Results for HistoryBrand')).toBeInTheDocument()
  })
})
