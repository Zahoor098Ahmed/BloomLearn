/**
 * A lesson paragraph split into its sentences, so the one being read (by a
 * lesson clip or by read-aloud) can be highlighted under the picture.
 */

// a full stop after these is not the end of a sentence ("Ms. Noura")
const ABBREVIATIONS = /\b(Ms|Mr|Mrs|Dr|St|e\.g|i\.e)\.$/i;

export function splitSentences(text: string): string[] {
  const out: string[] = [];
  let start = 0;
  const end = /[.!?]+["']?(\s+|$)/g;
  let m: RegExpExecArray | null;
  while ((m = end.exec(text))) {
    const upto = m.index + m[0].trimEnd().length;
    const piece = text.slice(start, upto);
    if (ABBREVIATIONS.test(piece.trimEnd())) continue;
    if (piece.trim()) out.push(piece.trim());
    start = m.index + m[0].length;
  }
  if (text.slice(start).trim()) out.push(text.slice(start).trim());
  return out;
}

/**
 * The sentence being read at `fraction` (0–1) of a clip that reads all of
 * them at an even pace: longer sentences get a longer share of the time.
 */
export function sentenceAt(sentences: string[], fraction: number): number {
  if (!sentences.length) return -1;
  const total = sentences.reduce((n, s) => n + s.length, 0);
  let passed = 0;
  const at = Math.min(Math.max(fraction, 0), 0.9999) * total;
  for (let i = 0; i < sentences.length; i++) {
    passed += sentences[i].length;
    if (at < passed) return i;
  }
  return sentences.length - 1;
}
