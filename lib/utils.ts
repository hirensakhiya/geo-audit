/** Merge class names, filtering out falsy values. */
export function cn(...classes: (string | undefined | null | false | 0)[]): string {
  return classes.filter(Boolean).join(' ')
}

/** Return the Tailwind text-color class for a 0-100 score. */
export function scoreColorClass(score: number): string {
  if (score >= 75) return 'text-score-high'
  if (score >= 50) return 'text-score-medium'
  if (score >= 25) return 'text-score-low'
  return 'text-score-critical'
}

/** Return a CSS hex/var color string for a score (used in SVG where classes can't apply). */
export function scoreColor(score: number): string {
  if (score >= 75) return 'var(--color-score-high)'
  if (score >= 50) return 'var(--color-score-medium)'
  if (score >= 25) return 'var(--color-score-low)'
  return 'var(--color-score-critical)'
}

/** Safely extract the hostname from a URL string. */
export function extractHostname(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

/** Format a date string as "Jan 5" etc. */
export function formatShortDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

/** Normalise a URL — prepend https:// if scheme is missing. */
export function normaliseUrl(raw: string): string {
  const trimmed = raw.trim()
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}
