const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "have", "will", "your", "about", "into", "when", "where", "what", "which", "than", "they", "them", "their", "then", "there", "been", "were", "also", "such", "while", "over", "under", "just", "more", "less", "http", "https"
]);

export function extractTitle(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return "Untitled";
  return normalizeText(match[1]);
}

export function stripHtml(html: string): string {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");

  return normalizeText(withoutScripts.replace(/<[^>]+>/g, " "));
}

export function summarizeText(text: string, maxSentences = 3): string {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);

  if (sentences.length === 0) {
    return text.slice(0, 280);
  }

  return sentences.slice(0, maxSentences).join(" ");
}

export function extractKeywords(text: string, limit = 8): string[] {
  const counts = new Map<string, number>();
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOP_WORDS.has(word));

  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

function normalizeText(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}
