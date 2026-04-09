import type { FullAuditResult } from './common'

export interface Database {
  public: {
    Tables: {
      audit_results: {
        Row: {
          id: string
          created_at: string
          url: string
          keyword: string
          brand_name: string
          overall_score: number
          visibility_score: number
          result: FullAuditResult
          user_id?: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          url: string
          keyword: string
          brand_name: string
          overall_score: number
          visibility_score: number
          result: FullAuditResult
          user_id?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          url?: string
          keyword?: string
          brand_name?: string
          overall_score?: number
          visibility_score?: number
          result?: FullAuditResult
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
