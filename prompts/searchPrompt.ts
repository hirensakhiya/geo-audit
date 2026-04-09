/**
 * Prompt for Step 1a: Google-grounded keyword search.
 * Returns natural text (not JSON) — grounding works best without JSON output.
 */
export function buildSearchPrompt(keyword: string): string {
  return `Find the top 10 results for "${keyword}".

List all 10 results. For each result include:
- The company/website name
- What they do (one sentence)
- Key services or highlights

Number them 1 through 10. Be thorough — include all 10.`
}
