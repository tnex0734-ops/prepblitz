// Smart PDF Navigation — local keyword → page matcher.
// Feature flag: defaults ON; disable by setting VITE_SMART_PDF_NAV=false
export const SMART_PDF_ENABLED =
  import.meta.env.VITE_SMART_PDF_NAV !== "false";

export interface PageEntry { page: number; text: string }

const STOPWORDS = new Set([
  "what","is","are","explain","tell","me","about","how","does","define",
  "meaning","of","the","a","an","in","to","and","or","please","can","you",
  "describe","give","example","examples","difference","between","vs",
  "compare","with","for","on","by","this","that","it","be","do","i","my",
  "we","us","our","they","them","their","from","at","as","was","were",
  "will","would","should","could","but","if","then","than","also","into",
]);

export function extractKeywords(message: string): string[] {
  const words = message
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
  return [...new Set(words)].slice(0, 4);
}

export async function buildPageIndex(fileUrl: string): Promise<PageEntry[]> {
  const { pdfjs } = await import("react-pdf");
  const pdf = await pdfjs.getDocument({ url: fileUrl }).promise;
  const index: PageEntry[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const tc = await page.getTextContent();
    const text = tc.items.map((it: any) => it.str).join(" ").toLowerCase();
    index.push({ page: i, text });
  }
  return index;
}

export function findBestPage(
  index: PageEntry[],
  keywords: string[]
): { page: number; keyword: string } | null {
  if (!index.length || !keywords.length) return null;
  let bestPage = 0;
  let bestScore = 0;
  let bestKw = "";
  for (const { page, text } of index) {
    let score = 0;
    let topKw = "";
    let topKwScore = 0;
    for (const kw of keywords) {
      const re = new RegExp(`\\b${kw.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`, "gi");
      const matches = (text.match(re) || []).length;
      score += matches;
      if (matches > topKwScore) { topKwScore = matches; topKw = kw; }
    }
    if (score > bestScore) {
      bestScore = score;
      bestPage = page;
      bestKw = topKw;
    }
  }
  return bestScore >= 2 ? { page: bestPage, keyword: bestKw } : null;
}
