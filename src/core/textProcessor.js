export function splitIntoSentences(rawText) {
  if (!rawText || !rawText.trim()) return [];

  const normalized = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const matches = normalized.match(/[^.!?…]+[.!?…]*/g) || [];
  return matches
    .map((s) => s.trim())
    .filter(Boolean)
    .map((text, idx) => ({
      id: `s${idx + 1}`,
      text,
      wordCount: text.split(/\s+/).filter(Boolean).length,
      startSec: idx * 4,
      endSec: (idx + 1) * 4,
    }));
}

export function findLongSentences(sentences, maxWords = 18) {
  return sentences.filter((s) => s.wordCount > maxWords);
}

export function extractDifficultWords(rawText, baseDictionary = []) {
  if (!rawText) return [];
  const lower = rawText.toLowerCase();
  return baseDictionary.filter((entry) => lower.includes(entry.word.toLowerCase()));
}