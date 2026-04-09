import {
  cn,
  scoreColorClass,
  scoreColor,
  extractHostname,
  formatShortDate,
  normaliseUrl,
} from '@/lib/utils'

describe('lib/utils', () => {
  it('cn joins truthy class names', () => {
    expect(cn('a', undefined, 'b', null, false, 0, 'c')).toBe('a b c')
  })

  it('scoreColorClass returns expected class at boundaries', () => {
    expect(scoreColorClass(90)).toBe('text-score-high')
    expect(scoreColorClass(75)).toBe('text-score-high')
    expect(scoreColorClass(74)).toBe('text-score-medium')
    expect(scoreColorClass(50)).toBe('text-score-medium')
    expect(scoreColorClass(49)).toBe('text-score-low')
    expect(scoreColorClass(25)).toBe('text-score-low')
    expect(scoreColorClass(24)).toBe('text-score-critical')
  })

  it('scoreColor returns expected css variable at boundaries', () => {
    expect(scoreColor(100)).toBe('var(--color-score-high)')
    expect(scoreColor(75)).toBe('var(--color-score-high)')
    expect(scoreColor(50)).toBe('var(--color-score-medium)')
    expect(scoreColor(25)).toBe('var(--color-score-low)')
    expect(scoreColor(0)).toBe('var(--color-score-critical)')
  })

  it('extractHostname returns hostname for valid URLs', () => {
    expect(extractHostname('https://sub.example.com/path')).toBe('sub.example.com')
  })

  it('extractHostname returns original input for invalid urls', () => {
    expect(extractHostname('not-a-url')).toBe('not-a-url')
  })

  it('formatShortDate formats dates in en-US short format', () => {
    expect(formatShortDate('2026-04-08T10:30:00.000Z')).toMatch(/Apr\s+8/)
  })

  it('normaliseUrl trims and adds https when missing scheme', () => {
    expect(normaliseUrl(' example.com ')).toBe('https://example.com')
  })

  it('normaliseUrl keeps existing http/https schemes', () => {
    expect(normaliseUrl('http://example.com')).toBe('http://example.com')
    expect(normaliseUrl('https://example.com')).toBe('https://example.com')
  })
})
