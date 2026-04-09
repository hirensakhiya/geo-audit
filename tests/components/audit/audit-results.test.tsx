import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import type { FullAuditResult } from '@/types'

const { useWindowSizeMock } = vi.hoisted(() => ({
  useWindowSizeMock: vi.fn(),
}))

vi.mock('@/hooks/useWindowSize', () => ({
  useWindowSize: useWindowSizeMock,
}))

vi.mock('@/components/audit/tabs/VisibilityTab', () => ({
  VisibilityTab: ({ brandName }: { brandName: string }) => <div>Visibility for {brandName}</div>,
}))

vi.mock('@/components/audit/tabs/AuditTab', () => ({
  AuditTab: () => <div>Audit Tab Content</div>,
}))

vi.mock('@/components/audit/tabs/StrategyTab', () => ({
  StrategyTab: () => <div>Strategy Tab Content</div>,
}))

import { AuditResults } from '@/components/audit/AuditResults'

const result: FullAuditResult = {
  visibility: {
    keyword: 'k',
    brand_name: 'Brand',
    top_results: [],
    brand_in_top10: false,
    brand_position: null,
    brand_mention_context: 'none',
    competitor_brands: [],
    visibility_score: 20,
  },
  audit: {
    url: 'https://example.com',
    overall_score: 70,
    summary: 'summary',
    categories: {
      structure: { score: 10, findings: [], improvements: [] },
      authority: { score: 10, findings: [], improvements: [] },
      extractability: { score: 10, findings: [], improvements: [] },
      freshness: { score: 10, findings: [], improvements: [] },
      definitions: { score: 10, findings: [], improvements: [] },
      faq: { score: 10, findings: [], improvements: [] },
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
}

describe('AuditResults', () => {
  it('shows visibility tab by default and switches tabs', async () => {
    const user = userEvent.setup()
    useWindowSizeMock.mockReturnValue({ width: 1200, height: 900 })

    render(<AuditResults result={result} brandName="Brand" />)

    expect(screen.getByText('Visibility for Brand')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /site audit/i }))
    expect(screen.getByText('Audit Tab Content')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /geo strategy/i }))
    expect(screen.getByText('Strategy Tab Content')).toBeInTheDocument()
  })
})
