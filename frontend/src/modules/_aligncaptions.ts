// One-off: OCR'd video captions -> the second each lesson sentence starts. Writes videoTimings.ts.
import fs from "fs";
import path from "path";
import { getAllChapters } from "./curriculum";
import { splitSentences } from "./sentences";

const CAPS = process.argv[2];
const STEP = 0.5; // one caption sample every half second

const words = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length >= 3);
const near = (a: string, b: string) => a === b || (a.length >= 4 && b.length >= 4 && (a.startsWith(b.slice(0, 4)) && b.startsWith(a.slice(0, 4))));
// how well the caption reads as the sentence: how much of the sentence it shows and how
// much of what was read belongs to the sentence (each word counted once, both ways)
function score(ocr: string[], sentence: string[]): number {
  if (!ocr.length || !sentence.length) return 0;
  const shown = sentence.filter((s) => ocr.some((w) => near(w, s))).length / sentence.length;
  const belongs = ocr.filter((w) => sentence.some((s) => near(w, s))).length / ocr.length;
  if (belongs < 0.4 || shown === 0) return 0;
  return (2 * shown * belongs) / (shown + belongs);
}

const lessons = new Map(getAllChapters().flatMap(({ chapter }) => chapter.lessons.map((l) => [l.id!, l] as const)));
const out: Record<string, (number | null)[]> = {};
const report: string[] = [];

for (const file of fs.readdirSync(CAPS).filter((f) => f.endsWith(".tsv")).sort()) {
  const id = path.basename(file, ".tsv");
  const lesson = lessons.get(id);
  if (!lesson) continue;
  const sents = splitSentences(lesson.say).map(words);
  // (the crop holds the caption lines only, not the small part title under them)
  const samples = fs.readFileSync(path.join(CAPS, file), "utf8").replace(/^﻿/, "").split(/\r?\n/).filter(Boolean)
    .map((line) => words(line.split("\t")[1] ?? ""));
  const K = samples.length, N = sents.length;
  // emission: how well sample k reads as sentence i (0 when the caption is blank or unreadable)
  // a caption counts only for the sentence it matches best ("The water level rises…" also
  // shares words with "Dropping a stone into water makes the water level rise")
  const e = samples.map((o) => {
    const v = sents.map((s) => score(o, s));
    const best = Math.max(...v);
    return v.map((x) => (x >= 0.3 && x >= best * 0.9 ? x : 0));
  });
  // best forward-only path through the sentences
  const SKIP = 0.6;
  const V: number[][] = [], B: number[][] = [];
  for (let k = 0; k < K; k++) {
    V.push(new Array(N).fill(-Infinity));
    B.push(new Array(N).fill(-1));
    for (let i = 0; i < N; i++) {
      if (k === 0) {
        V[0][i] = e[0][i] - SKIP * i;
        continue;
      }
      for (let j = 0; j <= i; j++) {
        const v = V[k - 1][j] - (i - j > 1 ? SKIP * (i - j - 1) : 0);
        if (v > V[k][i]) {
          V[k][i] = v;
          B[k][i] = j;
        }
      }
      V[k][i] += e[k][i];
    }
  }
  let i = V[K - 1].indexOf(Math.max(...V[K - 1]));
  const pathIdx = new Array(K);
  for (let k = K - 1; k >= 0; k--) {
    pathIdx[k] = i;
    i = B[k][i];
  }
  // a sentence starts at its first caption actually read as it
  const starts: (number | null)[] = new Array(N).fill(null);
  for (let k = 0; k < K; k++) {
    const s = pathIdx[k];
    if (starts[s] === null && e[k][s] > 0) starts[s] = +(k * STEP).toFixed(1);
  }
  // a sentence whose caption never shows stays null: it is not in this clip, so it is never highlighted
  const seen = starts.filter((s) => s !== null).length;
  out[id] = starts;
  report.push(`${id}: ${seen}/${N} sentences read from captions -> ${out[id].join(", ")}`);
}

const body = Object.entries(out).map(([id, s]) => `  "${id}": [${s.map((x) => (x === null ? "null" : x)).join(", ")}],`).join("\n");
fs.writeFileSync(
  path.join(__dirname, "videoTimings.ts"),
  `/**
 * When each sentence of a lesson starts in its clip, in seconds (index = the
 * sentence's place in the lesson paragraph; null when the clip never shows that
 * sentence). Read from the clips' own captions (OCR of the burned-in subtitle),
 * so the sentence highlighted under the video changes exactly when the clip's
 * caption does. Regenerate when a clip changes.
 */
export const VIDEO_SENTENCE_STARTS: Record<string, (number | null)[]> = {
${body}
};
`,
);
console.log(report.join("\n"));
