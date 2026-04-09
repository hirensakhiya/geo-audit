import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import type { AuditResult } from '@/types'

const { categoryCardMock } = vi.hoisted(() => ({
  categoryCardMock: vi.fn(),
}))

vi.mock('@/components/audit/CategoryCard', () => ({
  CategoryCard: (props: { category: { id: string } }) => {
    categoryCardMock(props)
    return <div data-testid={`cat-${props.category.id}`}>Category {props.category.id}</div>
  },
}))

import { AuditTab } from '@/components/audit/tabs/AuditTab'

const data: AuditResult = {
  url: 'https://example.com',
  overall_score: 72,
  summary: 'Good overall.',
  categories: {
    structure: { score: 60, findings: [], improvements: [] },
    authority: { score: 55, findings: [], improvements: [] },
    extractability: { score: 50, findings: [], improvements: [] },
    freshness: { score: 40, findings: [], improvements: [] },
    definitions: { score: 35, findings: [], improvements: [] },
    faq: { score: 30, findings: [], improvements: [] },
  },
  top_actions: ['Action 1', 'Action 2'],
}

describe('AuditTab', () => {
  it('renders score overview, actions and category cards', () => {
    render(<AuditTab data={data} isMobile={false} />)

    expect(screen.getByText('https://example.com')).toBeInTheDocument()
    expect(screen.getByText('Good overall.')).toBeInTheDocument()
    expect(screen.getByText('Action 1')).toBeInTheDocument()
    expect(screen.getByTestId('cat-structure')).toBeInTheDocument()
    expect(categoryCardMock).toHaveBeenCalledTimes(6)
  })

  it('handles mobile layout and missing categories without rendering null entries', () => {
    categoryCardMock.mockClear()
    render(
      <AuditTab
        data={{
          ...data,
          top_actions: [],
          categories: {
            ...data.categories,
            faq: undefined as never,
          },
        }}
        isMobile
      />,
    )

    expect(screen.queryByText('Top Actions')).not.toBeInTheDocument()
    expect(screen.queryByTestId('cat-faq')).not.toBeInTheDocument()
    expect(categoryCardMock).toHaveBeenCalledTimes(5)
  })
})
