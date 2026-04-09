import React from 'react'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'

const GUARD_PREFIX = '[TEST_GUARD]'

vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    constructor() {
      throw new Error(
        `${GUARD_PREFIX} Real @google/genai is blocked in unit tests. Mock '@google/genai' in this test file.`,
      )
    }
  },
}))

vi.mock('@supabase/ssr', () => ({
  createBrowserClient: () => {
    throw new Error(
      `${GUARD_PREFIX} Real @supabase/ssr createBrowserClient is blocked in unit tests. Mock '@supabase/ssr' in this test file.`,
    )
  },
  createServerClient: () => {
    throw new Error(
      `${GUARD_PREFIX} Real @supabase/ssr createServerClient is blocked in unit tests. Mock '@supabase/ssr' in this test file.`,
    )
  },
}))

vi.mock('next/image', () => ({
  default: (
    props: React.ImgHTMLAttributes<HTMLImageElement> & { src: string | { src: string } },
  ) => {
    const { src, alt, ...rest } = props
    const resolvedSrc = typeof src === 'string' ? src : src?.src
    return React.createElement('img', { src: resolvedSrc, alt: alt ?? '', ...rest })
  },
}))

vi.mock('next/font/google', () => {
  const fontLoader = () => ({ className: 'mock-font', variable: '--mock-font' })
  return { Outfit: fontLoader }
})

const NativeRequest = globalThis.Request
class RequestWithBase extends NativeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    const normalized =
      typeof input === 'string' && input.startsWith('/') ? `http://localhost${input}` : input
    super(normalized, init)
  }
}

beforeEach(() => {
  vi.stubGlobal('Request', RequestWithBase as unknown as typeof Request)
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const target =
        typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      throw new Error(
        `${GUARD_PREFIX} Unexpected network call to "${target}". Unit tests must mock fetch explicitly.`,
      )
    }) as unknown as typeof fetch,
  )
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY = 'public-anon-key'
  process.env.GEMINI_API_KEY = 'test-gemini-key'
  process.env.GEMINI_MODEL = 'gemini-2.5-flash'
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})
