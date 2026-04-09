/**
 * Prompt for Step 2: GEO site audit with urlContext tool.
 * Fetches and analyzes the given URL across 6 GEO dimensions.
 */
export function buildAuditPrompt(url: string, keyword: string, brandName: string): string {
  return `Fetch and analyze this website for GEO (Generative Engine Optimization) readiness: ${url}

Brand: ${brandName}
Target Keyword: ${keyword}

Return ONLY valid JSON — no markdown fences, no explanation:

{
  "overall_score": 0,
  "summary": "<2-3 sentence assessment>",
  "categories": {
    "structure": {
      "score": 0,
      "findings": ["finding1", "finding2", "finding3"],
      "improvements": [
        {"title": "title", "description": "actionable suggestion", "priority": "high"},
        {"title": "title", "description": "actionable suggestion", "priority": "medium"}
      ]
    },
    "authority": {
      "score": 0,
      "findings": ["finding1", "finding2"],
      "improvements": [
        {"title": "title", "description": "actionable suggestion", "priority": "high"},
        {"title": "title", "description": "actionable suggestion", "priority": "medium"}
      ]
    },
    "extractability": {
      "score": 0,
      "findings": ["finding1", "finding2"],
      "improvements": [
        {"title": "title", "description": "actionable suggestion", "priority": "high"},
        {"title": "title", "description": "actionable suggestion", "priority": "medium"}
      ]
    },
    "freshness": {
      "score": 0,
      "findings": ["finding1", "finding2"],
      "improvements": [
        {"title": "title", "description": "actionable suggestion", "priority": "high"},
        {"title": "title", "description": "actionable suggestion", "priority": "medium"}
      ]
    },
    "definitions": {
      "score": 0,
      "findings": ["finding1", "finding2"],
      "improvements": [
        {"title": "title", "description": "actionable suggestion", "priority": "high"},
        {"title": "title", "description": "actionable suggestion", "priority": "medium"}
      ]
    },
    "faq": {
      "score": 0,
      "findings": ["finding1", "finding2"],
      "improvements": [
        {"title": "title", "description": "actionable suggestion", "priority": "high"},
        {"title": "title", "description": "actionable suggestion", "priority": "medium"}
      ]
    }
  },
  "top_actions": ["most impactful action 1", "most impactful action 2", "most impactful action 3"]
}

Scoring criteria:
- structure: heading hierarchy, logical sections, scannable layout, paragraph length
- authority: statistics, citations, expert quotes, author credentials, credible sources
- extractability: clear topic sentences, entity-first definitions, concise answer blocks, tables/lists
- freshness: last updated dates, recency of data/statistics, temporal relevance signals
- definitions: clear "[Entity] is a [category] that [differentiator]" patterns, explicit explanations
- faq: Q&A patterns, questions matching user intent, conversational query coverage

Be specific — reference actual content observed on the page.`
}
