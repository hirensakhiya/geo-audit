import {
  buildSearchPrompt,
  buildVisibilityJsonPrompt,
  buildAuditPrompt,
  buildStrategyPrompt,
} from '@/prompts'
import type { VisibilityResult } from '@/types/visibility'
import type { AuditResult } from '@/types/audit'

describe('prompt builders', () => {
  it('buildSearchPrompt includes keyword and top-10 instruction', () => {
    const prompt = buildSearchPrompt('best crm')
    expect(prompt).toContain('"best crm"')
    expect(prompt).toContain('top 10 results')
    expect(prompt).toContain('Number them 1 through 10')
  })

  it('buildVisibilityJsonPrompt embeds key interpolation values', () => {
    const prompt = buildVisibilityJsonPrompt(
      'best crm',
      'HubSpot',
      'https://hubspot.com',
      'search text',
    )
    expect(prompt).toContain('"best crm"')
    expect(prompt).toContain('HubSpot')
    expect(prompt).toContain('https://hubspot.com')
    expect(prompt).toContain('search text')
    expect(prompt).toContain('Return ONLY raw JSON')
  })

  it('buildAuditPrompt includes url, keyword, brand and scoring criteria', () => {
    const prompt = buildAuditPrompt('https://site.com', 'best crm', 'Brand')
    expect(prompt).toContain('https://site.com')
    expect(prompt).toContain('Target Keyword: best crm')
    expect(prompt).toContain('Brand: Brand')
    expect(prompt).toContain('Scoring criteria')
    expect(prompt).toContain('faq: Q&A patterns')
  })

  it('buildStrategyPrompt includes audit and visibility context', () => {
    const visibility: VisibilityResult = {
      keyword: 'best crm',
      brand_name: 'Brand',
      top_results: [],
      brand_in_top10: true,
      brand_position: 2,
      brand_mention_context: 'Found',
      competitor_brands: ['A', 'B'],
      visibility_score: 85,
    }

    const audit: AuditResult = {
      url: 'https://site.com',
      overall_score: 70,
      summary: 'summary',
      categories: {
        structure: { score: 60, findings: [], improvements: [] },
        authority: { score: 50, findings: [], improvements: [] },
        extractability: { score: 40, findings: [], improvements: [] },
        freshness: { score: 30, findings: [], improvements: [] },
        definitions: { score: 20, findings: [], improvements: [] },
        faq: { score: 10, findings: [], improvements: [] },
      },
      top_actions: [],
    }

    const prompt = buildStrategyPrompt('Brand', 'https://site.com', 'best crm', visibility, audit)
    expect(prompt).toContain('BRAND: Brand')
    expect(prompt).toContain('URL: https://site.com')
    expect(prompt).toContain('VISIBILITY SCORE: 85/100')
    expect(prompt).toContain('AUDIT SCORE: 70/100')
    expect(prompt).toContain('WEAKEST CATEGORIES: faq=10, definitions=20, freshness=30')
  })
})
