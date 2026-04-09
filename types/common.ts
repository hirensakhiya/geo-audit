import type { AuditResult } from './audit'
import type { VisibilityResult } from './visibility'
import type { StrategyResult } from './strategy'

export interface FullAuditResult {
  visibility: VisibilityResult
  audit: AuditResult
  strategy: StrategyResult
}

export interface AuditRequest {
  url: string
  keyword: string
  brandName: string
}

export type AuditErrorCode =
  | 'INVALID_URL'
  | 'INVALID_INPUT'
  | 'FETCH_FAILED'
  | 'GEMINI_RESOURCE_EXHAUSTED'
  | 'GEMINI_UNAVAILABLE'
  | 'GEMINI_ERROR'
  | 'UNAUTHORIZED'

export interface AuditError {
  error: string
  code: AuditErrorCode
}

export interface HistoryItem {
  id: string
  created_at: string
  url: string
  keyword: string
  brand_name: string
  overall_score: number
  visibility_score: number
  result: FullAuditResult
}
