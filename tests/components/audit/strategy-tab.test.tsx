import { render, screen } from '@testing-library/react'
import { StrategyTab } from '@/components/audit/tabs/StrategyTab'
import type { StrategyResult } from '@/types'

const data: StrategyResult = {
  brand_found: false,
  current_position: null,
  target_position: 5,
  difficulty: 'moderate',
  timeline_weeks: 12,
  immediate_wins: [
    {
      action: 'Rewrite homepage intro',
      impact: 'high',
      effort: 'low',
      description: 'Clarify value quickly.',
    },
  ],
  content_strategy: [
    {
      recommendation: 'Publish glossary page',
      reason: 'Improves definitions',
      example: 'What is GEO?',
    },
  ],
  technical_fixes: [
    { fix: 'Add FAQ schema', priority: 'high', description: 'Improve answer extraction.' },
  ],
  competitor_analysis: '**Competitor A** uses clearer intent mapping.',
  how_to_rank: '**Phase 1**\n- **Fix structure** first\nPlain line',
}

describe('StrategyTab', () => {
  it('renders stats and conditional sections', () => {
    render(<StrategyTab data={data} isMobile={false} />)

    expect(screen.getByText('Difficulty')).toBeInTheDocument()
    expect(screen.getByText('moderate')).toBeInTheDocument()
    expect(screen.getByText('12 weeks')).toBeInTheDocument()
    expect(screen.getByText('#5')).toBeInTheDocument()
    expect(screen.getByText('Immediate Wins')).toBeInTheDocument()
    expect(screen.getByText('Content Strategy')).toBeInTheDocument()
    expect(screen.getByText('Technical Fixes')).toBeInTheDocument()
  })

  it('renders markdown-like helper output from how_to_rank and competitor analysis', () => {
    render(<StrategyTab data={data} isMobile />)

    expect(screen.getByText('Phase 1')).toBeInTheDocument()
    expect(screen.getByText('Fix structure')).toBeInTheDocument()
    expect(screen.getByText('Plain line')).toBeInTheDocument()
    expect(screen.getByText('Competitor A')).toBeInTheDocument()
  })

  it('renders brand-found heading and hides optional sections when absent', () => {
    render(
      <StrategyTab
        data={{
          ...data,
          brand_found: true,
          difficulty: 'easy',
          competitor_analysis: '',
          immediate_wins: [],
          content_strategy: [],
          technical_fixes: [],
        }}
        isMobile={false}
      />,
    )

    expect(screen.getByText('↑ How to Improve Your Position')).toBeInTheDocument()
    expect(screen.queryByText('Competitor Analysis')).not.toBeInTheDocument()
    expect(screen.queryByText('Immediate Wins')).not.toBeInTheDocument()
    expect(screen.queryByText('Content Strategy')).not.toBeInTheDocument()
    expect(screen.queryByText('Technical Fixes')).not.toBeInTheDocument()
  })
})
