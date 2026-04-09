import { render, screen } from '@testing-library/react'
import { VisibilityTab } from '@/components/audit/tabs/VisibilityTab'
import type { VisibilityResult } from '@/types'

const baseData: VisibilityResult = {
  keyword: 'best crm',
  brand_name: 'Brand',
  top_results: [
    {
      rank: 1,
      title: 'Brand Official',
      url: 'https://brand.com',
      snippet: 'Brand page',
      brand_found: true,
      relevance: 'high',
    },
    {
      rank: 2,
      title: 'Competitor',
      url: 'https://competitor.com',
      snippet: 'Other page',
      brand_found: false,
      relevance: 'medium',
    },
  ],
  brand_in_top10: true,
  brand_position: 1,
  brand_mention_context: 'Mentioned in first result',
  competitor_brands: ['CompA', 'CompB'],
  visibility_score: 85,
}

describe('VisibilityTab', () => {
  it('renders found state, keyword, competitors and result rows', () => {
    render(<VisibilityTab data={baseData} brandName="Brand" isMobile={false} />)

    expect(screen.getByText('Brand found at position #1')).toBeInTheDocument()
    expect(screen.getByText('“best crm”')).toBeInTheDocument()
    expect(screen.getByText('CompA')).toBeInTheDocument()
    expect(screen.getByText('Brand detected: 1/10')).toBeInTheDocument()
    expect(screen.getByText('Brand Found')).toBeInTheDocument()
    expect(screen.getByText('Not Found')).toBeInTheDocument()
  })

  it('renders not-found state', () => {
    render(
      <VisibilityTab
        data={{ ...baseData, brand_in_top10: false, brand_position: null }}
        brandName="Brand"
        isMobile
      />,
    )

    expect(screen.getByText('Brand NOT found in top 10 results')).toBeInTheDocument()
  })
})
