'use client'
import { useState, useEffect } from 'react'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

const MESSAGES = [
  'Searching AI engines for your keyword...',
  'Checking brand visibility in results...',
  'Fetching website content for audit...',
  'Analyzing content structure & authority...',
  'Scoring GEO dimensions...',
  'Building your GEO strategy...',
]

export function LoadingState() {
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    const iv = setInterval(() => setIdx((p) => (p + 1) % MESSAGES.length), 3500)
    return () => clearInterval(iv)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-7">
      <LoadingSpinner size="lg" />
      <p className="text-sm text-text-secondary text-center animate-geo-pulse">{MESSAGES[idx]}</p>
      <p className="text-[11px] text-text-disabled">
        This may take 30–60 seconds — running 3 Gemini analyses…
      </p>
    </div>
  )
}
