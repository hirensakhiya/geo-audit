import { act, renderHook, waitFor } from '@testing-library/react'
import { useWindowSize } from '@/hooks/useWindowSize'

describe('useWindowSize', () => {
  it('returns current window dimensions and updates on resize', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 900 })
    Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: 700 })

    const { result } = renderHook(() => useWindowSize())

    await waitFor(() => {
      expect(result.current).toEqual({ width: 900, height: 700 })
    })

    act(() => {
      window.innerWidth = 640
      window.innerHeight = 480
      window.dispatchEvent(new Event('resize'))
    })

    expect(result.current).toEqual({ width: 640, height: 480 })
  })

  it('removes resize listener on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useWindowSize())

    unmount()

    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function))
  })
})
