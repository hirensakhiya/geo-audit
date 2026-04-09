import type { VisibilityResult } from '@/types/visibility'
import type { AuditResult } from '@/types/audit'

/**
 * Prompt for Step 3: GEO improvement strategy.
 * Pure reasoning — no tools. Based on visibility + audit data.
 */
export function buildStrategyPrompt(
  brandName: string,
  url: string,
  keyword: string,
  visibility: VisibilityResult,
  audit: AuditResult,
): string {
  const weakestCats = Object.entries(audit.categories)
    .sort((a, b) => a[1].score - b[1].score)
    .slice(0, 3)
    .map(([k, v]) => `${k}=${v.score}`)
    .join(', ')

  return `Create a GEO improvement strategy based on this analysis.

BRAND: ${brandName}
URL: ${url}
KEYWORD: ${keyword}
BRAND IN TOP 10: ${visibility.brand_in_top10 ? `Yes at position #${visibility.brand_position}` : 'No — NOT FOUND'}
COMPETITORS: ${JSON.stringify(visibility.competitor_brands)}
VISIBILITY SCORE: ${visibility.visibility_score}/100
AUDIT SCORE: ${audit.overall_score}/100
WEAKEST CATEGORIES: ${weakestCats}

Return ONLY valid JSON — no markdown fences, no explanation.
Keep ALL string values concise (under 150 characters each). Do NOT write multi-sentence paragraphs.

{
  "brand_found": ${visibility.brand_in_top10},
  "current_position": ${visibility.brand_position ?? null},
  "target_position": 5,
  "difficulty": "moderate",
  "timeline_weeks": 12,
  "immediate_wins": [
    {"action": "short title", "impact": "high", "effort": "low", "description": "one sentence max"},
    {"action": "short title", "impact": "high", "effort": "medium", "description": "one sentence max"},
    {"action": "short title", "impact": "medium", "effort": "low", "description": "one sentence max"}
  ],
  "content_strategy": [
    {"recommendation": "short title", "reason": "one sentence", "example": "one sentence"},
    {"recommendation": "short title", "reason": "one sentence", "example": "one sentence"},
    {"recommendation": "short title", "reason": "one sentence", "example": "one sentence"}
  ],
  "technical_fixes": [
    {"fix": "short title", "priority": "high", "description": "one sentence"},
    {"fix": "short title", "priority": "medium", "description": "one sentence"}
  ],
  "competitor_analysis": "2-3 sentences max about what top competitors do right",
  "how_to_rank": "Step 1: ...\\nStep 2: ...\\nStep 3: ...\\nStep 4: ...\\nStep 5: ..."
}`
}
