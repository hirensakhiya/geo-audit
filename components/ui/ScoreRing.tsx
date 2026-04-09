'use client'
import { useState, useEffect } from 'react'
import { scoreColor } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface ScoreRingProps {
  score: number
  size?: number
  strokeWidth?: number
  label?: string
  delay?: number
  className?: string
}

export function ScoreRing({
  score,
  size = 110,
  strokeWidth = 9,
  label,
  delay = 0,
  className,
}: ScoreRingProps) {
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), delay + 100)
    return () => clearTimeout(t)
  }, [delay])

  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = animated ? circumference - (score / 100) * circumference : circumference
  const color = scoreColor(score)

  return (
    <div className={cn('flex flex-col items-center gap-1.5', className)}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-border-subtle)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)' }}
        />
        <text
          x={size / 2}
          y={size / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--color-text-primary)"
          fontSize={size * 0.26}
          fontWeight="700"
          style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }}
        >
          {animated ? score : 0}
        </text>
      </svg>
      {label && (
        <span className="text-[10px] text-text-muted uppercase tracking-[0.1em] font-semibold">
          {label}
        </span>
      )}
    </div>
  )
}
