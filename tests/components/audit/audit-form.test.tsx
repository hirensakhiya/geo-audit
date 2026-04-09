import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import type { FullAuditResult } from '@/types'

const { useRunAuditMutationMock, useWindowSizeMock } = vi.hoisted(() => ({
  useRunAuditMutationMock: vi.fn(),
  useWindowSizeMock: vi.fn(),
}))

vi.mock('@/store/api/geoApi', () => ({
  useRunAuditMutation: useRunAuditMutationMock,
}))

vi.mock('@/hooks/useWindowSize', () => ({
  useWindowSize: useWindowSizeMock,
}))

import { AuditForm } from '@/components/audit/AuditForm'

const resultPayload: FullAuditResult = {
  visibility: {
    keyword: 'crm',
    brand_name: 'Brand',
    top_results: [],
    brand_in_top10: false,
    brand_position: null,
    brand_mention_context: 'n/a',
    competitor_brands: [],
    visibility_score: 20,
  },
  audit: {
    url: 'https://example.com',
    overall_score: 50,
    summary: 'summary',
    categories: {
      structure: { score: 50, findings: [], improvements: [] },
      authority: { score: 50, findings: [], improvements: [] },
      extractability: { score: 50, findings: [], improvements: [] },
      freshness: { score: 50, findings: [], improvements: [] },
      definitions: { score: 50, findings: [], improvements: [] },
      faq: { score: 50, findings: [], improvements: [] },
    },
    top_actions: [],
  },
  strategy: {
    brand_found: false,
    current_position: null,
    target_position: 5,
    difficulty: 'moderate',
    timeline_weeks: 10,
    immediate_wins: [],
    content_strategy: [],
    technical_fixes: [],
    competitor_analysis: 'analysis',
    how_to_rank: 'steps',
  },
}

describe('AuditForm', () => {
  beforeEach(() => {
    useWindowSizeMock.mockReturnValue({ width: 1200, height: 900 })
  })

  it('submits normalized data and calls onResult on success', async () => {
    const user = userEvent.setup()
    const runAudit = vi.fn().mockResolvedValue({ data: resultPayload })
    useRunAuditMutationMock.mockReturnValue([runAudit, { isLoading: false, error: null }])
    const onResult = vi.fn()

    render(<AuditForm onResult={onResult} />)

    const submitButton = screen.getByRole('button', { name: /run full geo audit/i })
    expect(submitButton).toBeDisabled()

    await user.type(screen.getByPlaceholderText('e.g. best CRM for startups'), ' crm keyword ')
    await user.type(screen.getByPlaceholderText('e.g. HubSpot'), ' Brand X ')
    await user.type(
      screen.getByPlaceholderText('example.com or https://example.com/page'),
      ' example.com ',
    )

    expect(submitButton).not.toBeDisabled()

    await user.click(submitButton)

    expect(runAudit).toHaveBeenCalledWith({
      url: 'https://example.com',
      keyword: 'crm keyword',
      brandName: 'Brand X',
    })
    expect(onResult).toHaveBeenCalledWith(resultPayload, 'Brand X')
  })

  it('submits when Enter is pressed in url input', async () => {
    const user = userEvent.setup()
    const runAudit = vi.fn().mockResolvedValue({ data: resultPayload })
    useRunAuditMutationMock.mockReturnValue([runAudit, { isLoading: false, error: null }])

    render(<AuditForm onResult={vi.fn()} />)

    await user.type(screen.getByPlaceholderText('e.g. best CRM for startups'), 'k')
    await user.type(screen.getByPlaceholderText('e.g. HubSpot'), 'b')
    const urlInput = screen.getByPlaceholderText('example.com or https://example.com/page')

    await user.type(urlInput, 'example.com{enter}')

    expect(runAudit).toHaveBeenCalledTimes(1)
  })

  it('does not submit when required fields are empty', async () => {
    const user = userEvent.setup()
    const runAudit = vi.fn()
    useRunAuditMutationMock.mockReturnValue([runAudit, { isLoading: false, error: null }])

    render(<AuditForm onResult={vi.fn()} />)

    await user.type(
      screen.getByPlaceholderText('example.com or https://example.com/page'),
      '{enter}',
    )
    expect(runAudit).not.toHaveBeenCalled()
  })

  it('does not call onResult when mutation response has no data field', async () => {
    const user = userEvent.setup()
    const runAudit = vi.fn().mockResolvedValue({ error: { status: 500 } })
    const onResult = vi.fn()
    useRunAuditMutationMock.mockReturnValue([runAudit, { isLoading: false, error: null }])

    render(<AuditForm onResult={onResult} />)

    await user.type(screen.getByPlaceholderText('e.g. best CRM for startups'), 'k')
    await user.type(screen.getByPlaceholderText('e.g. HubSpot'), 'b')
    await user.type(screen.getByPlaceholderText('example.com or https://example.com/page'), 'x.com')
    await user.click(screen.getByRole('button', { name: /run full geo audit/i }))

    expect(runAudit).toHaveBeenCalledTimes(1)
    expect(onResult).not.toHaveBeenCalled()
  })

  it('shows api error message when request fails', () => {
    useRunAuditMutationMock.mockReturnValue([
      vi.fn(),
      { isLoading: false, error: { data: { error: 'Request failed' } } },
    ])

    render(<AuditForm onResult={vi.fn()} />)
    expect(screen.getByText('Request failed')).toBeInTheDocument()
  })

  it('shows generic network error fallback when error has no data payload', () => {
    useRunAuditMutationMock.mockReturnValue([
      vi.fn(),
      { isLoading: false, error: { status: 'FETCH_ERROR' } },
    ])

    render(<AuditForm onResult={vi.fn()} />)
    expect(screen.getByText('Network error — please try again')).toBeInTheDocument()
  })

  it('shows loading state when mutation is in progress', () => {
    useRunAuditMutationMock.mockReturnValue([vi.fn(), { isLoading: true, error: null }])

    render(<AuditForm onResult={vi.fn()} />)
    expect(screen.getByText(/This may take 30.*60 seconds/i)).toBeInTheDocument()
  })
})
