export type RelevanceLevel = 'high' | 'medium' | 'low'

export interface TopResult {
  rank: number
  title: string
  url: string
  snippet: string
  brand_found: boolean
  relevance: RelevanceLevel
}

export interface VisibilityResult {
  keyword: string
  brand_name: string
  top_results: TopResult[]
  brand_in_top10: boolean
  brand_position: number | null
  brand_mention_context: string
  competitor_brands: string[]
  visibility_score: number
}
