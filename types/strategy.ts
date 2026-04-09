export type ImpactLevel = 'high' | 'medium'
export type EffortLevel = 'low' | 'medium' | 'high'
export type DifficultyLevel = 'easy' | 'moderate' | 'hard'
export type PriorityLevel = 'high' | 'medium' | 'low'

export interface ImmediateWin {
  action: string
  impact: ImpactLevel
  effort: EffortLevel
  description: string
}

export interface ContentStrategyItem {
  recommendation: string
  reason: string
  example: string
}

export interface TechnicalFix {
  fix: string
  priority: PriorityLevel
  description: string
}

export interface StrategyResult {
  brand_found: boolean
  current_position: number | null
  target_position: number
  difficulty: DifficultyLevel
  timeline_weeks: number
  immediate_wins: ImmediateWin[]
  content_strategy: ContentStrategyItem[]
  technical_fixes: TechnicalFix[]
  competitor_analysis: string
  how_to_rank: string
}
