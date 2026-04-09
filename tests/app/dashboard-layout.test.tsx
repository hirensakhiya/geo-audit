import { render, screen } from '@testing-library/react'
import DashboardLayout, { metadata } from '@/app/dashboard/layout'

describe('dashboard layout', () => {
  it('exports dashboard metadata title', () => {
    expect(metadata.title).toBe('Dashboard — GEO Audit')
  })

  it('renders children inside layout wrapper', () => {
    render(
      <DashboardLayout>
        <div>Dashboard Content</div>
      </DashboardLayout>,
    )

    expect(screen.getByText('Dashboard Content')).toBeInTheDocument()
  })
})
