'use client'
import { useState, useEffect } from 'react'

interface WindowSize {
  width: number
  height: number
}

/** Returns current window dimensions, updating on resize. SSR-safe (defaults to desktop). */
export function useWindowSize(): WindowSize {
  const [size, setSize] = useState<WindowSize>({ width: 1200, height: 800 })

  useEffect(() => {
    function update() {
      setSize({ width: window.innerWidth, height: window.innerHeight })
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return size
}
