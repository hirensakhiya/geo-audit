export interface Improvement {
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
}

export interface CategoryResult {
  score: number
  findings: string[]
  improvements: Improvement[]
}

export type AuditCategoryId =
  | 'structure'
  | 'authority'
  | 'extractability'
  | 'freshness'
  | 'definitions'
  | 'faq'

export interface AuditCategories {
  structure: CategoryResult
  authority: CategoryResult
  extractability: CategoryResult
  freshness: CategoryResult
  definitions: CategoryResult
  faq: CategoryResult
}

export interface AuditResult {
  url: string
  overall_score: number
  summary: string
  categories: AuditCategories
  top_actions: string[]
}
