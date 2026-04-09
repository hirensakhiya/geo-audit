import type { Config } from 'tailwindcss'

export default {
  content: [
    // App Router — pages, layouts, API routes
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    // Shared components
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    // React contexts
    './context/**/*.{js,ts,jsx,tsx,mdx}',
  ],

  // Enable class-based dark mode for future theme switching
  darkMode: 'class',

  theme: {
    extend: {
      colors: {
        // ─── Background ───────────────────────────────────────────
        'bg-base': 'var(--color-bg-base)',
        'bg-panel': 'var(--color-bg-panel)',
        'bg-subtle': 'var(--color-bg-subtle)',
        'bg-surface': 'var(--color-bg-surface)',
        'bg-surface-hover': 'var(--color-bg-surface-hover)',
        'bg-input': 'var(--color-bg-input)',
        'bg-overlay': 'var(--color-bg-overlay)',
        // ─── Accent ───────────────────────────────────────────────
        accent: 'var(--color-accent)',
        'accent-secondary': 'var(--color-accent-secondary)',
        'accent-light': 'var(--color-accent-light)',
        'accent-surface': 'var(--color-accent-surface)',
        'accent-surface-strong': 'var(--color-accent-surface-strong)',
        'accent-border': 'var(--color-accent-border)',
        'accent-border-subtle': 'var(--color-accent-border-subtle)',
        'white-button-text': 'var(--color-white-button-text)',
        'white-button-border': 'var(--color-white-button-border)',
        // ─── Text ─────────────────────────────────────────────────
        'text-primary': 'var(--color-text-primary)',
        'text-on-accent': 'var(--color-text-on-accent)',
        'text-secondary': 'var(--color-text-secondary)',
        'text-muted': 'var(--color-text-muted)',
        'text-disabled': 'var(--color-text-disabled)',
        // ─── Border ───────────────────────────────────────────────
        border: 'var(--color-border)',
        'border-default': 'var(--color-border)',
        'border-subtle': 'var(--color-border-subtle)',
        'border-hover': 'var(--color-border-hover)',
        // ─── Score ────────────────────────────────────────────────
        'score-high': 'var(--color-score-high)',
        'score-medium': 'var(--color-score-medium)',
        'score-low': 'var(--color-score-low)',
        'score-critical': 'var(--color-score-critical)',
        'success-surface': 'var(--color-success-surface)',
        'success-border': 'var(--color-success-border)',
        'warning-surface': 'var(--color-warning-surface)',
        'warning-border': 'var(--color-warning-border)',
        'danger-surface': 'var(--color-danger-surface)',
        'danger-border': 'var(--color-danger-border)',
      },
      fontFamily: {
        outfit: ['var(--font-outfit)', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'geo-spin': 'geo-spin 1s linear infinite',
        'geo-fade': 'geo-fade 0.5s ease both',
        'geo-pulse': 'geo-pulse 3s ease infinite',
      },
      keyframes: {
        'geo-spin': { to: { transform: 'rotate(360deg)' } },
        'geo-fade': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'geo-pulse': {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
