import { GoogleGenAI } from '@google/genai'
import { createBrowserClient, createServerClient } from '@supabase/ssr'

describe('external call safety guards', () => {
  it('blocks unmocked network requests via fetch', async () => {
    await expect(fetch('https://example.com')).rejects.toThrow(
      '[TEST_GUARD] Unexpected network call',
    )
  })

  it('blocks unmocked GoogleGenAI usage', () => {
    expect(() => new GoogleGenAI({ apiKey: 'test' } as never)).toThrow(
      '[TEST_GUARD] Real @google/genai is blocked',
    )
  })

  it('blocks unmocked Supabase SSR client constructors', () => {
    expect(() => createBrowserClient('https://example.supabase.co', 'anon')).toThrow(
      'createBrowserClient is blocked',
    )
    expect(() => createServerClient('https://example.supabase.co', 'anon', {} as never)).toThrow(
      'createServerClient is blocked',
    )
  })
})
