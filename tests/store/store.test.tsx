import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import { geoApi } from '@/store/api/geoApi'
import { store } from '@/store'
import { ReduxProvider } from '@/store/provider'

function createApiStore() {
  return configureStore({
    reducer: { [geoApi.reducerPath]: geoApi.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(geoApi.middleware),
  })
}

describe('store and RTK query api', () => {
  it('store is configured with geoApi reducer path', () => {
    const state = store.getState()
    expect(state).toHaveProperty('geoApi')
  })

  it('runAudit mutation posts to /api/audit', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    vi.stubGlobal('fetch', fetchMock)

    const apiStore = createApiStore()
    const action = apiStore.dispatch(
      geoApi.endpoints.runAudit.initiate({
        url: 'https://example.com',
        keyword: 'crm',
        brandName: 'Brand',
      }),
    )

    await action

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const req = fetchMock.mock.calls[0]?.[0] as Request
    expect(req.url).toContain('/api/audit')
    expect(req.method).toBe('POST')
  })

  it('getHistory query requests limit with default fallback', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    vi.stubGlobal('fetch', fetchMock)

    const apiStore = createApiStore()
    const action = apiStore.dispatch(geoApi.endpoints.getHistory.initiate())

    await action

    const req = fetchMock.mock.calls[0]?.[0] as Request
    expect(req.url).toContain('/api/history?limit=20')
    expect(req.method).toBe('GET')
  })

  it('ReduxProvider renders children', () => {
    render(
      <ReduxProvider>
        <div>child content</div>
      </ReduxProvider>,
    )

    expect(screen.getByText('child content')).toBeInTheDocument()
  })
})
