/**
 * Single source of truth for the app theme.
 * Extend this to add new themes for whitelabelling.
 * CSS custom properties are applied by ThemeContext at runtime.
 */

export interface AppTheme {
  name: string
  colors: {
    bgBase: string
    bgPanel: string
    bgSurface: string
    bgSubtle: string
    bgSurfaceHover: string
    bgInput: string
    bgOverlay: string
    accentPrimary: string
    accentSecondary: string
    accentLight: string
    accentSurface: string
    accentSurfaceStrong: string
    accentBorder: string
    accentBorderSubtle: string
    accentGlow: string
    whiteButtonText: string
    whiteButtonBorder: string
    textPrimary: string
    textOnAccent: string
    textSecondary: string
    textMuted: string
    textDisabled: string
    border: string
    borderSubtle: string
    borderHover: string
    scoreHigh: string
    scoreMedium: string
    scoreLow: string
    scoreCritical: string
    successSurface: string
    successBorder: string
    warningSurface: string
    warningBorder: string
    dangerSurface: string
    dangerBorder: string
  }
  gradients: {
    accentPrimary: string
    headingText: string
    heroBg: string
    successCard: string
    failCard: string
    strategyCard: string
  }
  fonts: {
    sans: string
    mono: string
  }
  radii: {
    sm: string
    md: string
    lg: string
    xl: string
    full: string
  }
}

export const darkTheme: AppTheme = {
  name: 'dark',
  colors: {
    bgBase: '#08080e',
    bgPanel: '#0d0d18',
    bgSurface: 'rgba(255,255,255,0.045)',
    bgSurfaceHover: 'rgba(255,255,255,0.07)',
    bgInput: 'rgba(0,0,0,0.4)',
    bgOverlay: 'rgba(0,0,0,0.6)',
    accentPrimary: '#4f46e5',
    accentSecondary: '#818cf8',
    accentLight: '#c7d2fe',
    accentSurface: 'rgba(99,102,241,0.12)',
    accentSurfaceStrong: 'rgba(99,102,241,0.22)',
    accentBorder: 'rgba(99,102,241,0.25)',
    accentBorderSubtle: 'rgba(99,102,241,0.12)',
    accentGlow: 'rgba(99,102,241,0.40)',
    whiteButtonText: '#111827',
    whiteButtonBorder: 'rgba(0,0,0,0.08)',
    bgSubtle: 'rgba(255,255,255,0.025)',
    textPrimary: '#e0e7ff',
    textOnAccent: '#ffffff',
    textSecondary: 'rgba(255,255,255,0.6)',
    textMuted: 'rgba(255,255,255,0.50)',
    textDisabled: 'rgba(255,255,255,0.32)',
    border: 'rgba(255,255,255,0.09)',
    borderSubtle: 'rgba(255,255,255,0.06)',
    borderHover: 'rgba(255,255,255,0.16)',
    scoreHigh: '#34d399',
    scoreMedium: '#fbbf24',
    scoreLow: '#fb923c',
    scoreCritical: '#f87171',
    successSurface: 'rgba(34,197,94,0.10)',
    successBorder: 'rgba(34,197,94,0.20)',
    warningSurface: 'rgba(234,179,8,0.10)',
    warningBorder: 'rgba(234,179,8,0.20)',
    dangerSurface: 'rgba(239,68,68,0.10)',
    dangerBorder: 'rgba(239,68,68,0.18)',
  },
  gradients: {
    accentPrimary: 'linear-gradient(135deg, #4f46e5 0%, #818cf8 100%)',
    headingText: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.55) 100%)',
    heroBg:
      'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(99,102,241,0.12) 0%, transparent 70%)',
    successCard: 'linear-gradient(135deg, rgba(34,197,94,0.08) 0%, rgba(34,197,94,0.03) 100%)',
    failCard: 'linear-gradient(135deg, rgba(239,68,68,0.08) 0%, rgba(239,68,68,0.03) 100%)',
    strategyCard: 'linear-gradient(135deg, rgba(99,102,241,0.07) 0%, rgba(99,102,241,0.02) 100%)',
  },
  fonts: {
    sans: "'Outfit', 'Segoe UI', system-ui, sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  radii: {
    sm: '6px',
    md: '9px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },
}

/** Map theme tokens to CSS custom property names */
export function themeToCssVars(theme: AppTheme): Record<string, string> {
  const c = theme.colors
  const g = theme.gradients
  return {
    '--color-bg-base': c.bgBase,
    '--color-bg-panel': c.bgPanel,
    '--color-bg-surface': c.bgSurface,
    '--color-bg-subtle': c.bgSubtle,
    '--color-bg-surface-hover': c.bgSurfaceHover,
    '--color-bg-input': c.bgInput,
    '--color-bg-overlay': c.bgOverlay,
    '--color-accent': c.accentPrimary,
    '--color-accent-secondary': c.accentSecondary,
    '--color-accent-light': c.accentLight,
    '--color-accent-surface': c.accentSurface,
    '--color-accent-surface-strong': c.accentSurfaceStrong,
    '--color-accent-border': c.accentBorder,
    '--color-accent-border-subtle': c.accentBorderSubtle,
    '--color-accent-glow': c.accentGlow,
    '--color-white-button-text': c.whiteButtonText,
    '--color-white-button-border': c.whiteButtonBorder,
    '--color-text-primary': c.textPrimary,
    '--color-text-on-accent': c.textOnAccent,
    '--color-text-secondary': c.textSecondary,
    '--color-text-muted': c.textMuted,
    '--color-text-disabled': c.textDisabled,
    '--color-border': c.border,
    '--color-border-subtle': c.borderSubtle,
    '--color-border-hover': c.borderHover,
    '--color-score-high': c.scoreHigh,
    '--color-score-medium': c.scoreMedium,
    '--color-score-low': c.scoreLow,
    '--color-score-critical': c.scoreCritical,
    '--color-success-surface': c.successSurface,
    '--color-success-border': c.successBorder,
    '--color-warning-surface': c.warningSurface,
    '--color-warning-border': c.warningBorder,
    '--color-danger-surface': c.dangerSurface,
    '--color-danger-border': c.dangerBorder,
    '--gradient-accent': g.accentPrimary,
    '--gradient-heading-text': g.headingText,
    '--gradient-hero-bg': g.heroBg,
    '--gradient-success-card': g.successCard,
    '--gradient-fail-card': g.failCard,
    '--gradient-strategy-card': g.strategyCard,
  }
}

export const themes = { dark: darkTheme }
export type ThemeName = keyof typeof themes
export { darkTheme as defaultTheme }
