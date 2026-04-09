/**
 * Prompt for Step 1b: Convert search text to structured visibility JSON.
 * No grounding tool — pure JSON conversion from the search text.
 */
export function buildVisibilityJsonPrompt(
  keyword: string,
  brandName: string,
  url: string,
  searchText: string,
): string {
  return `Here are search results for "${keyword}":

${searchText}

Convert these into a JSON object. Return ONLY raw JSON — no markdown fences, no explanation.

{
  "keyword": "${keyword}",
  "brand_name": "${brandName}",
  "top_results": [
    {
      "rank": 1,
      "title": "<company/website name from result>",
      "url": "<website URL if mentioned, otherwise best guess based on company name>",
      "snippet": "<one-sentence description from the result, max 120 chars>",
      "brand_found": false,
      "relevance": "high"
    }
  ],
  "brand_in_top10": false,
  "brand_position": null,
  "brand_mention_context": "<how ${brandName} appears, or 'Not found in top results'>",
  "competitor_brands": ["<brand1>", "<brand2>", "<brand3>"],
  "visibility_score": 0
}

Rules:
- Include ALL results from the search text above (should be 10)
- brand_found = true ONLY if "${brandName}" or domain from "${url}" matches that result
- relevance: "high" if directly about the keyword, "medium" if related, "low" if tangential
- visibility_score: 0=not found, 30=found positions 7-10, 60=positions 4-6, 85=top 3, 100=rank 1
- competitor_brands: 3-5 other brands from the results`
}
